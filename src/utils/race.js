/**
 * Server Racing — picks the fastest HLS source by TTFB.
 * Uses no-cors opaque requests to bypass CDN CORS restrictions.
 */
export async function pickFastestSource(sources) {
    // Only race sources that have a direct HLS URL (from Playwright extraction)
    const racableSources = sources.filter(s => !!s.hls_url);

    // If no direct streams exist, skip racing and return the first embed immediately
    if (racableSources.length === 0) {
        console.log('[Server Racer] No HLS streams to race. Using first available source.');
        return sources[0];
    }

    // If only 1 HLS source, no need to race
    if (racableSources.length === 1) {
        console.log('[Server Racer] Single HLS source, skipping race.');
        return racableSources[0];
    }

    console.log(`[Server Racer] Racing ${racableSources.length} streams...`);
    const TIMEOUT_MS = 5000; // 5s max — users shouldn't wait longer

    const results = await Promise.allSettled(
        racableSources.map(async source => {
            const start = performance.now();
            const controller = new AbortController();
            const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

            try {
                // no-cors: browser gets an opaque response (status 0), but we measure latency
                await fetch(source.hls_url, {
                    method: 'GET',
                    mode: 'no-cors',
                    signal: controller.signal,
                    cache: 'no-store'
                });

                const latency = Math.round(performance.now() - start);
                return { ...source, latency };
            } catch {
                throw new Error('unreachable');
            } finally {
                clearTimeout(timer);
            }
        })
    );

    // Filter to successful pings and sort by latency (TTFB)
    const alive = results
        .filter(r => r.status === 'fulfilled')
        .map(r => r.value)
        .sort((a, b) => a.latency - b.latency);

    if (alive.length === 0) {
        console.warn('[Server Racer] All sources timed out. Blind fallback to first.');
        return racableSources[0];
    }

    console.log('[Server Racer] Latencies:', alive.map(s => `${s.domain || s.serverName}: ${s.latency}ms`));
    return alive[0];
}
