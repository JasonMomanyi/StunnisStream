import axios from 'axios';
import { HttpsProxyAgent } from 'https-proxy-agent';
import ServerManager from './ServerManager.js';
import { SERVER_CONFIG, PROXY_CONFIG, AD_BLOCK_CONFIG } from '../config/servers.js';
import StreamExtractor from './StreamExtractor.js';
import NodeCache from 'node-cache';

const cache = new NodeCache({ stdTTL: 3600 }); // Cache streams for 1 hour

// --- AD BLOCKER UTILITY ---
const AdBlocker = {
    shouldBlock: (url) => {
        if (!AD_BLOCK_CONFIG || !AD_BLOCK_CONFIG.enabled) return false;

        // Check blocked domains
        const domainMatch = AD_BLOCK_CONFIG.blockedDomains.some(domain => url.includes(domain));
        if (domainMatch) return true;

        // Check patterns
        return AD_BLOCK_CONFIG.blockPatterns.some(pattern => pattern.test(url));
    },

    cleanHtml: (html) => {
        if (!AD_BLOCK_CONFIG || !AD_BLOCK_CONFIG.enabled) return html;
        let cleaned = html;
        AD_BLOCK_CONFIG.scriptPatterns.forEach(pattern => {
            cleaned = cleaned.replace(pattern, '');
        });
        return cleaned;
    }
};

// --- PROXY MANAGER UTILITY ---
class ProxyManager {
    constructor() {
        this.proxies = (PROXY_CONFIG && PROXY_CONFIG.proxies) ? PROXY_CONFIG.proxies.filter(p => p.active) : [];
        this.currentIndex = 0;
    }

    getAgent() {
        if (!PROXY_CONFIG || !PROXY_CONFIG.enabled || this.proxies.length === 0) return null;

        let proxy;
        if (PROXY_CONFIG.rotationStrategy === 'random') {
            const idx = Math.floor(Math.random() * this.proxies.length);
            proxy = this.proxies[idx];
        } else {
            // Round-robin
            proxy = this.proxies[this.currentIndex];
            this.currentIndex = (this.currentIndex + 1) % this.proxies.length;
        }

        const auth = proxy.username ? `${proxy.username}:${proxy.password}@` : '';
        const proxyUrl = `${proxy.protocol}://${auth}${proxy.host}:${proxy.port}`;

        console.log(`[ProxyManager] 🔄 Routing via ${proxy.id} (${proxy.host})`);
        return new HttpsProxyAgent(proxyUrl);
    }
}

const proxyManager = new ProxyManager();

class StreamService {
    constructor() {
        this.activeStreams = new Map();
    }

    // Get streaming sources for a media item with fallback
    async getStreamingSources(mediaId, mediaType = 'movie', season = 1, episode = 1) {
        const type = (mediaType === 'series' || mediaType === 'tv') ? 'tv' : 'movie';
        const cacheKey = `${mediaId}-${type}-${season}-${episode}`;

        console.log(`[StreamService] 🔍 Fetching sources for ${type} ${mediaId} S${season}E${episode}`);

        // 1. Check Cache
        if (cache.has(cacheKey)) {
            console.log(`[StreamService] ⚡ Returning cached streams for ${cacheKey}`);
            return cache.get(cacheKey);
        }

        const sources = [];

        // 2. Try High Quality Direct Extraction (Playwright)
        try {
            console.log(`[StreamService] 🕷️ Attempting Playwright extraction for ${cacheKey}`);
            const extractedStreams = await StreamExtractor.resolveStreams(mediaId, type, season, episode);
            sources.push(...extractedStreams);
        } catch (err) {
            console.warn(`[StreamService] ⚠️ Playwright extraction failed: ${err.message}`);
        }

        // 3. Fallback to existing embedded/iframe sources
        const availableServers = ServerManager.getAvailableServers();
        for (const server of availableServers) {
            try {
                if (!server.buildUrl) continue;
                // Exclude the ones we already scraped if they match
                const directUrl = server.buildUrl(mediaId, type, season, episode);
                sources.push({
                    serverId: server.id,
                    domain: server.baseUrl,
                    serverName: server.name,
                    priority: server.priority,
                    hls_url: server.streamType === 'hls' ? directUrl : null,
                    url: directUrl, // Fallback embed url
                    quality: 'HD',
                    type: server.streamType || 'embed',
                    requiresProxy: server.requiresProxy
                });
            } catch (err) {
                console.error(`[StreamService] ❌ Failed to build URL for ${server.name}:`, err.message);
            }
        }

        if (sources.length === 0) {
            console.error('[StreamService] ❌ No sources found.');
            throw new Error('No streaming sources available');
        }

        const result = {
            mediaId,
            mediaType: type,
            sources: sources, // Mixing scraped HLS and fallback Embeds
            fallbackEnabled: true,
            proxyEnabled: PROXY_CONFIG ? PROXY_CONFIG.enabled : false
        };

        // Cache the successful result
        cache.set(cacheKey, result);

        return result;
    }

    // Resolve the best direct streaming URL for front-end (HLS preferred)
    async resolveStreamUrl(mediaId, mediaType = 'movie', season = 1, episode = 1) {
        try {
            console.log(`[StreamService] 🔍 Resolving best URL for ${mediaType} ${mediaId}`);
            const sourcesData = await this.getStreamingSources(mediaId, mediaType, season, episode);

            // Prefer HLS over embed
            const hlsSource = sourcesData.sources.find(s => s.type === 'hls');
            if (hlsSource) {
                return hlsSource;
            }

            if (sourcesData.sources.length > 0) {
                return sourcesData.sources[0];
            }

            throw new Error('No sources could be resolved');
        } catch (err) {
            console.error(`[StreamService] ❌ Failed to resolve stream URL: ${err.message}`);
            throw err;
        }
    }

    // Proxy Stream Request (For future direct stream support)
    async proxyStream(req, res, targetUrl) {
        // 1. Security Check
        if (AdBlocker.shouldBlock(targetUrl)) {
            console.warn(`[AdBlock] 🛡️ Blocked request to malicious source: ${targetUrl}`);
            return res.status(403).send('Blocked by Stunnis AdShield');
        }

        try {
            const agent = proxyManager.getAgent();

            console.log(`[StreamProxy] 🚀 Proxying: ${targetUrl}`);

            const response = await axios({
                method: 'get',
                url: targetUrl,
                responseType: 'stream',
                httpsAgent: agent, // Use rotating proxy
                timeout: SERVER_CONFIG.timeout,
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                    'DNT': '1', // Do Not Track
                    'Sec-GPC': '1' // Global Privacy Control
                }
            });

            // Pipe data efficiently
            response.data.pipe(res);

        } catch (error) {
            console.error(`[StreamProxy] ⚠️ Proxy Error:`, error.message);

            // Graceful degradation
            if (PROXY_CONFIG && PROXY_CONFIG.fallbackToDirect) {
                console.log(`[StreamProxy] ⚠️ Falling back to direct connection...`);

                // Reuse axios without agent
                try {
                    const directResponse = await axios({
                        method: 'get',
                        url: targetUrl,
                        responseType: 'stream',
                        timeout: SERVER_CONFIG.timeout
                    });
                    directResponse.data.pipe(res);
                } catch (directErr) {
                    res.status(502).send('Proxy Gateway & Direct Fallback Error');
                }
                return;
            }

            res.status(502).send('Proxy Gateway Error');
        }
    }

    getActiveStreamCount() {
        return this.activeStreams.size;
    }
}

export default new StreamService();
