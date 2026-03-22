/**
 * High Availability API Resolver v2
 * Parallel probing with TTL cache, circuit breaker, and inline retry.
 */

const BACKENDS = [
    {
        name: 'Koyeb',
        api: 'https://forward-paula-lgufy-2aa64c29.koyeb.app/api/streaming',
        health: 'https://forward-paula-lgufy-2aa64c29.koyeb.app/health',
        priority: 1,
    },
    {
        name: 'Vercel',
        api: 'https://stunnisstream.vercel.app/api/streaming',
        // Vercel only routes /api/* — so we probe a real API route
        health: 'https://stunnisstream.vercel.app/api/streaming/servers/health',
        priority: 2,
    },
    {
        name: 'Render',
        api: 'https://stunnisstreambackend.onrender.com/api/streaming',
        health: 'https://stunnisstreambackend.onrender.com/health',
        priority: 3,
    },
];

// --- Cache with TTL ---
let activeBackend = null;   // { name, api, resolvedAt }
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

function getCachedBackend() {
    if (activeBackend && (Date.now() - activeBackend.resolvedAt < CACHE_TTL)) {
        return activeBackend;
    }
    activeBackend = null; // Expired
    return null;
}

/** Invalidate the cache (called on fetch errors to force re-probe) */
export function clearBackendCache() {
    activeBackend = null;
}

/**
 * Parallel-probe all backends. First healthy response wins.
 * Timeout per probe: 6s. Total worst-case: 6s (not 30s like sequential).
 */
export const resolveBackend = async () => {
    // Localhost override
    const hostname = window.location.hostname;
    if (hostname === 'localhost' || hostname === '127.0.0.1') {
        return { url: 'http://localhost:5000/api/streaming', name: 'localhost' };
    }

    // Check cache
    const cached = getCachedBackend();
    if (cached) {
        console.log(`[API] Using cached backend: ${cached.name}`);
        return { url: cached.api, name: cached.name };
    }

    console.log('[API] Probing all backends in parallel...');
    const PROBE_TIMEOUT = 6000;

    // Fire all probes simultaneously
    const probeResults = await Promise.allSettled(
        BACKENDS.map(async (backend) => {
            const controller = new AbortController();
            const timer = setTimeout(() => controller.abort(), PROBE_TIMEOUT);
            try {
                const res = await fetch(backend.health, {
                    signal: controller.signal,
                    cache: 'no-store',
                });
                clearTimeout(timer);
                if (res.ok) {
                    return backend; // Winner
                }
                throw new Error(`HTTP ${res.status}`);
            } catch (err) {
                clearTimeout(timer);
                throw err; // Mark as rejected
            }
        })
    );

    // Pick the first successful probe, ordered by priority
    const alive = probeResults
        .map((r, i) => ({ result: r, backend: BACKENDS[i] }))
        .filter(({ result }) => result.status === 'fulfilled')
        .sort((a, b) => a.backend.priority - b.backend.priority);

    if (alive.length > 0) {
        const winner = alive[0].backend;
        console.log(`[API] ✅ Backend resolved: ${winner.name}`);
        activeBackend = { ...winner, resolvedAt: Date.now() };
        return { url: winner.api, name: winner.name };
    }

    // ALL backends are down — return best-effort (Koyeb) and let fetch fail gracefully
    console.error('[API] ⚠️ All backends unreachable. Using Koyeb as best-effort.');
    const fallback = BACKENDS[0];
    activeBackend = { ...fallback, resolvedAt: Date.now() };
    return { url: fallback.api, name: fallback.name };
};

/**
 * Simple getter for non-async usage once resolved
 */
export const getApiBaseUrl = () => {
    const hostname = window.location.hostname;
    if (hostname === 'localhost' || hostname === '127.0.0.1') {
        return 'http://localhost:5000/api/streaming';
    }
    return activeBackend?.api || BACKENDS[0].api;
};

/**
 * Fetch wrapper with automatic backend resolution and 1-retry on failure.
 * If the first fetch fails (network error or 5xx), clears cache, re-probes, and retries once.
 */
export const robustFetch = async (endpoint, options = {}) => {
    const { url } = await resolveBackend();
    try {
        const res = await fetch(`${url}${endpoint}`, options);
        if (res.ok || res.status < 500) return res;
        throw new Error(`Server returned ${res.status}`);
    } catch (err) {
        console.warn(`[robustFetch] First attempt failed (${err.message}). Re-probing...`);
        clearBackendCache();
        const { url: retryUrl } = await resolveBackend();
        return fetch(`${retryUrl}${endpoint}`, options);
    }
};
