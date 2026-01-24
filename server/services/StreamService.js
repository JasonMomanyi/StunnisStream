import axios from 'axios';
import ServerManager from './ServerManager.js';
import { SERVER_CONFIG } from '../config/servers.js';

class StreamService {
    constructor() {
        this.activeStreams = new Map();
    }

    // Get streaming sources for a media item with fallback
    async getStreamingSources(mediaId, mediaType = 'movie', season = 1, episode = 1) {
        const availableServers = ServerManager.getAvailableServers();
        const sources = [];

        // Normalize type
        const type = (mediaType === 'series' || mediaType === 'tv') ? 'tv' : 'movie';

        console.log(`[StreamService] Fetching sources for ${type} ${mediaId} S${season}E${episode}`);

        for (const server of availableServers) {
            if (!server.buildUrl) continue;

            const directUrl = server.buildUrl(mediaId, type, season, episode);

            sources.push({
                serverId: server.id,
                serverName: server.name,
                priority: server.priority,
                url: directUrl,
                quality: 'HD', // Assume HD for embeds
                type: 'embed' // Switching to mostly Embeds/Iframe as they are more reliable for these providers
            });
        }

        if (sources.length === 0) {
            console.error('[StreamService] No sources found.');
            throw new Error('No streaming sources available');
        }

        return {
            mediaId,
            mediaType: type,
            sources: sources.sort((a, b) => a.priority - b.priority),
            fallbackEnabled: true
        };
    }

    // Proxy logic is less needed for Embeds, but we keep it if we ever need to proxy direct streams.
    // For the current "VidSrc" strategy, we typically return the URL for the frontend to put in an <iframe>
    // OR we try to scrape the MP4. Scrapping is unstable. 
    // STRATEGY CHANGE: Return the Embed URL directly for the frontend IframePlayer. 
    // This is 100x more reliable than server-side proxying of pirated streams which often have CAPTCHAs.

    async proxyStream(req, res, sourceUrl, serverId) {
        // Legacy proxy support - mostly unused now with Embed strategy
        // But keeping basic pipe for HLS if we add M3U8 providers later.
        return res.status(501).json({ error: 'Direct Proxy not supported for Embed sources. Use client-side iframe.' });
    }

    getActiveStreamCount() {
        return this.activeStreams.size;
    }
}

export default new StreamService();
