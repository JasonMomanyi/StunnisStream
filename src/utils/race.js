export async function pickFastestSource(sources) {
    // Ensure we are only racing raw hls_url streams (playwright extracted)
    const racableSources = sources.filter(s => !!s.hls_url);
    
    // If no direct streams exist (playwright failed entirely), fallback immediately
    if (racableSources.length === 0) {
        console.warn('[Server Racer] No raw streams to race. Falling back to iframes.');
        return sources[0]; 
    }

    console.log(`[Server Racer] Racing ${racableSources.length} streams...`);
    const TIMEOUT_MS = 5000;

    const results = await Promise.allSettled(
        racableSources.map(async source => {
            const start = performance.now();
            const controller = new AbortController();
            const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

            try {
                // We use 'no-cors' mode because many video CDN domains block standard cross-origin HEAD requests
                // with JavaScript. The browser will return an "opaque" response (status 0).
                // We don't need to read the body/headers, we ONLY care about the network latency it took to resolve.
                const response = await fetch(source.hls_url, {
                    method: 'GET', // GET is safer for opaque requests than HEAD
                    mode: 'no-cors',
                    signal: controller.signal,
                    cache: 'no-store'
                });

                // In 'no-cors' mode, status is always 0 (opaque response). This means the server answered!
                // If it truly failed, fetch() would throw a network error/timeout instead.
                const latency = Math.round(performance.now() - start);
                return { ...source, latency };
            } catch (err) {
                // This catches actual Network Errors (DNS failure, Timeout, Disconnection)
                throw err;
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
        console.warn('[Server Racer] All stream sources timed out. Returning the top priority source as a blind fallback.');
        return racableSources[0] || sources[0];
    }

    console.log('[Server Racer] Source latencies:', alive.map(s => `${s.domain || s.serverName}: ${s.latency.toFixed(0)}ms`));
    return alive[0]; // The fastest source for this specific user
}
