/**
 * Universal Server Racer — Pings and races both direct HLS streams and Embed servers.
 * Evaluates real-time TTFB / round-trip ping to pick the fastest, nearest, and cleanest delivery server.
 */

const PING_TIMEOUT_MS = 2500; // Fast ceiling so user doesn't wait

// Ad penalty in ms to prioritize clean, uninterrupted streams
const AD_PENALTIES = {
    clean: 0,
    low: 40,
    moderate: 150,
    high: 350
};

/**
 * Pings a single target URL using no-cors fetch to measure network round-trip time.
 */
async function pingEndpoint(url) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), PING_TIMEOUT_MS);
    const start = performance.now();

    try {
        await fetch(url, {
            method: 'HEAD',
            mode: 'no-cors',
            cache: 'no-store',
            signal: controller.signal
        });
        const latency = Math.round(performance.now() - start);
        return latency;
    } catch {
        // Retry with GET if HEAD is rejected by origin
        try {
            const getController = new AbortController();
            const getTimer = setTimeout(() => getController.abort(), 1200);
            const getStart = performance.now();
            await fetch(url, {
                method: 'GET',
                mode: 'no-cors',
                cache: 'no-store',
                signal: getController.signal
            });
            clearTimeout(getTimer);
            return Math.round(performance.now() - getStart);
        } catch {
            return 9999; // Unreachable / timed out
        }
    } finally {
        clearTimeout(timer);
    }
}

/**
 * Races all candidates and returns the list sorted by effective latency & quality.
 */
export async function raceAllSources(sources) {
    if (!sources || sources.length === 0) return [];
    if (sources.length === 1) return sources;

    console.log(`[Server Racer] 🏎️ Racing ${sources.length} servers concurrently...`);

    const racePromises = sources.map(async (source) => {
        // If source is HLS direct stream, ping the stream directly
        const targetUrl = source.hls_url || source.pingUrl || source.domain || source.url;
        let latency = 9999;

        if (targetUrl) {
            try {
                latency = await pingEndpoint(targetUrl);
            } catch {
                latency = 9999;
            }
        }

        const adPenalty = AD_PENALTIES[source.adLevel] || 50;
        const priorityWeight = (source.priority || 5) * 10;
        // Direct HLS streams receive a 100ms bonus because native video playback is superior to iframes
        const hlsBonus = source.type === 'hls' ? -100 : 0;

        const effectiveScore = latency + adPenalty + priorityWeight + hlsBonus;

        return {
            ...source,
            latency: latency < 9999 ? latency : null,
            effectiveScore
        };
    });

    const results = await Promise.all(racePromises);

    // Sort by effective score ascending (lowest score = fastest & cleanest)
    const sorted = [...results].sort((a, b) => a.effectiveScore - b.effectiveScore);

    console.log('[Server Racer] 🏁 Race Results:', sorted.map(s => 
        `${s.serverName || s.serverId}: ${s.latency ? s.latency + 'ms' : 'timeout'} (score: ${s.effectiveScore})`
    ));

    return sorted;
}

/**
 * Returns the single optimal source immediately after racing.
 */
export async function pickFastestSource(sources) {
    if (!sources || sources.length === 0) return null;
    const ranked = await raceAllSources(sources);
    return ranked[0];
}
