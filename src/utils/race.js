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
                // HEAD request asks server for headers only, no video bytes downloaded
                const response = await fetch(source.hls_url, {
                    method: 'HEAD',
                    signal: controller.signal,
                    headers: { 'Cache-Control': 'no-cache' }
                });

                if (!response.ok) throw new Error(`HTTP ${response.status}`);

                const latency = performance.now() - start;
                return { ...source, latency };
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
