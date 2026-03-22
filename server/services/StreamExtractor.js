import { chromium } from 'playwright';

// Target extraction domains
const VIDSRC_DOMAINS = [
    'https://vidsrc.xyz',
    'https://vidsrc.in',
    'https://vidsrc.pm',
    'https://vidsrc.net'
];

/**
 * Singleton Browser Pool
 * Reuses a single Chromium instance across all requests.
 * Limits concurrent pages to MAX_PAGES to prevent OOM on free-tier (512MB).
 */
class StreamExtractor {
    constructor() {
        this.browser = null;
        this.launching = null; // Mutex to prevent double-launch
        this.activePages = 0;
        this.MAX_PAGES = 2;       // Max concurrent scraping tabs
        this.SCRAPE_TIMEOUT = 10000; // 10s hard limit per domain
    }

    /** Get or create the singleton browser instance */
    async getBrowser() {
        if (this.browser?.isConnected()) return this.browser;

        // Mutex: if another request is already launching, wait for it
        if (this.launching) return this.launching;

        this.launching = (async () => {
            let timeoutId;
            try {
                console.log('[Extractor] Launching singleton Chromium...');
                
                const launchPromise = chromium.launch({
                    headless: true,
                    args: [
                        '--no-sandbox',
                        '--disable-setuid-sandbox',
                        '--disable-dev-shm-usage',
                        '--disable-gpu',
                        '--single-process',           // Reduces memory footprint
                        '--disable-extensions',
                        '--disable-background-networking',
                    ]
                });

                const timeoutPromise = new Promise((_, reject) => {
                    timeoutId = setTimeout(() => reject(new Error('Browser launch timeout')), 8000);
                });

                this.browser = await Promise.race([launchPromise, timeoutPromise]);

                // Auto-cleanup if the browser crashes
                this.browser.on('disconnected', () => {
                    console.warn('[Extractor] Browser disconnected. Will re-launch on next request.');
                    this.browser = null;
                });

                return this.browser;
            } catch (err) {
                console.error('[Extractor] Failed to launch browser:', err.message);
                this.browser = null;
                throw err;
            } finally {
                if (timeoutId) clearTimeout(timeoutId);
                this.launching = null;
            }
        })();

        return this.launching;
    }

    /**
     * Resolve streams from VidSrc mirrors.
     * Gracefully returns empty array (never throws) so StreamService always falls through to embeds.
     */
    async resolveStreams(tmdbId, type = 'movie', season, episode) {
        console.log(`[Extractor] Resolving direct streams for ${type} ${tmdbId}`);

        let browser;
        try {
            browser = await this.getBrowser();
        } catch {
            console.warn('[Extractor] Browser unavailable. Skipping extraction.');
            return []; // Graceful fallback — StreamService will use embed sources
        }

        const results = [];

        // Race all domains, but limit concurrent pages
        const domainQueue = [...VIDSRC_DOMAINS];
        const workers = [];

        for (let i = 0; i < Math.min(this.MAX_PAGES, domainQueue.length); i++) {
            workers.push(this._worker(browser, domainQueue, tmdbId, type, season, episode, results));
        }

        await Promise.allSettled(workers);

        if (results.length === 0) {
            console.warn(`[Extractor] No streams resolved for ${tmdbId}. Falling back to embeds.`);
        } else {
            console.log(`[Extractor] ✅ Resolved ${results.length} streams for ${tmdbId}`);
        }

        return results; // May be empty — that's OK
    }

    /** Worker that pulls domains from the queue and scrapes them one at a time */
    async _worker(browser, queue, tmdbId, type, season, episode, results) {
        while (queue.length > 0) {
            const domain = queue.shift();
            try {
                this.activePages++;
                const data = await this.scrapeSource(browser, domain, tmdbId, type, season, episode);
                if (data) results.push(data);
            } catch {
                // Silent fail per domain
            } finally {
                this.activePages--;
            }
        }
    }

    /**
     * Opens a single mirror, intercepts network to find .m3u8 and subtitles.
     */
    async scrapeSource(browser, domain, tmdbId, type, season, episode) {
        let page;
        try {
            page = await browser.newPage();
        } catch {
            return null; // Browser may have crashed
        }

        let m3u8Url = null;
        const subtitles = [];

        // Network Interceptor
        page.on('request', req => {
            const url = req.url();
            if (!m3u8Url && url.includes('.m3u8')) {
                m3u8Url = url;
            }
            if (url.endsWith('.vtt') || url.endsWith('.srt')) {
                subtitles.push(url);
            }
        });

        // Block heavy assets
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
            await page.goto(embedUrl, { timeout: this.SCRAPE_TIMEOUT, waitUntil: 'domcontentloaded' });

            // Poll for m3u8 (max 4 seconds after page load)
            let checks = 0;
            while (!m3u8Url && checks < 16) {
                await page.waitForTimeout(250);
                checks++;
            }

            if (!m3u8Url) return null;

            return {
                domain,
                hls_url: m3u8Url,
                subtitles: [...new Set(subtitles)],
                provider: 'vidsrc',
                type: 'hls'
            };
        } catch {
            return null; // Timeout or navigation error
        } finally {
            await page.close().catch(() => {});
        }
    }
}

export default new StreamExtractor();
