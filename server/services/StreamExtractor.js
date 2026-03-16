import { chromium } from 'playwright';

// Target extraction domains
const VIDSRC_DOMAINS = [
    'https://vidsrc.xyz',
    'https://vidsrc.in',
    'https://vidsrc.pm',
    'https://vidsrc.net'
];

class StreamExtractor {
    constructor() {
        this.timeout = 15000; // 15 seconds max per extraction
    }

    /**
     * Attempts to resolve streams by racing multiple mirrors simultaneously.
     * The first one to return a valid .m3u8 master playlist wins.
     */
    async resolveStreams(tmdbId, type = 'movie', season, episode) {
        console.log(`[Extractor] Resolving direct streams for ${type} ${tmdbId}`);
        const browser = await chromium.launch({
            headless: true,
            args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage']
        });
        
        const results = [];

        try {
            // Race all domains in parallel
            await Promise.allSettled(
                VIDSRC_DOMAINS.map(domain =>
                    this.scrapeSource(browser, domain, tmdbId, type, season, episode)
                        .then(data => {
                            if (data) results.push(data);
                        })
                        .catch(() => {}) // silent failure on dead mirrors
                )
            );
        } finally {
            await browser.close();
        }

        if (results.length === 0) {
            console.error(`[Extractor] No streams resolved for ${tmdbId}`);
            throw new Error('No streams resolved from any sources');
        }

        console.log(`[Extractor] Successfully resolved ${results.length} active streams for ${tmdbId}`);
        return results;
    }

    /**
     * Opens a single mirror and intercepts network requested to find .m3u8 and subtitles.
     */
    async scrapeSource(browser, domain, tmdbId, type, season, episode) {
        const page = await browser.newPage();
        let m3u8Url = null;
        const subtitles = [];

        // Network Interceptor: grab the .m3u8 and subtitles
        page.on('request', req => {
            const url = req.url();
            const resourceType = req.resourceType();
            
            // Look for master playlist
            if (!m3u8Url && url.includes('.m3u8')) {
                m3u8Url = url;
            }

            // Look for subtitles
            if (url.endsWith('.vtt') || url.endsWith('.srt')) {
                subtitles.push(url);
            }
        });

        // Block unnecessary assets to severely speed up page load & extraction
        await page.route('**', route => {
            const url = route.request().url();
            const blockList = [
                'googlesyndication', 'doubleclick', 'adsbygoogle', 
                '.png', '.jpg', '.gif', '.woff', '.ttf', '.css'
            ];
            
            if (blockList.some(b => url.includes(b))) {
                return route.abort();
            }
            route.continue();
        });

        const embedUrl = type === 'movie'
            ? `${domain}/embed/movie/${tmdbId}`
            : `${domain}/embed/tv/${tmdbId}/${season}/${episode}`;

        try {
            await page.goto(embedUrl, { timeout: this.timeout, waitUntil: 'domcontentloaded' });
            
            // Wait up to 5 seconds specifically for the m3u8 to fire
            let checks = 0;
            while (!m3u8Url && checks < 20) {
                await page.waitForTimeout(250); // check every 250ms
                checks++;
            }

            if (!m3u8Url) return null;

            return {
                domain,
                hls_url: m3u8Url,
                subtitles: [...new Set(subtitles)], // Unique subtitles
                provider: 'vidsrc',
                type: 'hls'
            };
        } catch (err) {
            return null; // Silent fail (timeout/navigation err)
        } finally {
            await page.close().catch(() => {});
        }
    }
}

export default new StreamExtractor();
