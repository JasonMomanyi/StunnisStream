/**
 * Multi-Cloud Failover API Resolver & Fast Parallel Probe
 * Dynamically races multiple cloud backends (Vercel, Render, Supabase, etc.)
 */

// Initial registered cloud backends
const DEFAULT_BACKENDS = [
    {
        id: 'render-primary',
        name: 'Render Primary',
        api: 'https://stunnisstreambackend.onrender.com/api/streaming',
        health: 'https://stunnisstreambackend.onrender.com/health',
        priority: 1
    },
    {
        id: 'render-backup',
        name: 'Render Secondary',
        api: 'https://stunnisstreambackuup.onrender.com/api/streaming',
        health: 'https://stunnisstreambackuup.onrender.com/health',
        priority: 2
    },
    {
        id: 'vercel',
        name: 'Vercel Serverless',
        api: 'https://stunnisstream.vercel.app/api/streaming',
        health: 'https://stunnisstream.vercel.app/api/streaming/servers/health',
        priority: 3
    }
];

// Runtime dynamic backend list (users can add more URLs)
let backends = [...DEFAULT_BACKENDS];

// Active backend cache with 5-minute TTL
let activeBackend = null;
const CACHE_TTL_MS = 5 * 60 * 1000;

export const registerBackend = (name, apiUrl, healthUrl = null) => {
    if (!apiUrl) return;
    const cleanApi = apiUrl.replace(/\/+$/, '');
    const cleanHealth = healthUrl ? healthUrl.replace(/\/+$/, '') : `${cleanApi.replace('/api/streaming', '')}/health`;
    
    // Avoid duplicates
    if (!backends.some(b => b.api === cleanApi)) {
        backends.unshift({
            id: `custom-${Date.now()}`,
            name: name || 'Custom Cloud Backend',
            api: cleanApi,
            health: cleanHealth,
            priority: 0 // Prioritize newly registered custom backend
        });
        clearBackendCache();
        console.log(`[API Config] Registered new backend: ${name} (${cleanApi})`);
    }
};

export const clearBackendCache = () => {
    activeBackend = null;
};

/**
 * Fast Parallel Probe: Fires lightweight health checks to all backends simultaneously.
 * The fastest healthy cloud backend wins.
 */
export const resolveBackend = async () => {
    // 1. Localhost override for local development
    if (typeof window !== 'undefined') {
        const hostname = window.location.hostname;
        const isCapacitor = window.Capacitor && window.Capacitor.isNative;
        if (!isCapacitor && (hostname === 'localhost' || hostname === '127.0.0.1')) {
            return { url: 'http://localhost:5000/api/streaming', name: 'localhost', warm: true };
        }
    }

    // 2. Return valid cached backend
    if (activeBackend && (Date.now() - activeBackend.resolvedAt < CACHE_TTL_MS)) {
        return { url: activeBackend.api, name: activeBackend.name, warm: true };
    }

    // 3. Parallel probe all backends with a 2500ms ceiling
    const PROBE_TIMEOUT = 2500;
    console.log(`[API Probe] 🔍 Probing ${backends.length} cloud backends in parallel...`);

    const probePromises = backends.map(async (backend) => {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), PROBE_TIMEOUT);
        const start = performance.now();

        try {
            const res = await fetch(backend.health, {
                method: 'GET',
                signal: controller.signal,
                cache: 'no-store'
            });
            clearTimeout(timer);

            if (res.ok) {
                const latency = Math.round(performance.now() - start);
                return { backend, latency };
            }
            throw new Error(`HTTP ${res.status}`);
        } catch (err) {
            clearTimeout(timer);
            throw err;
        }
    });

    try {
        const results = await Promise.allSettled(probePromises);
        const alive = results
            .filter(r => r.status === 'fulfilled')
            .map(r => r.value)
            .sort((a, b) => (a.latency + a.backend.priority * 10) - (b.latency + b.backend.priority * 10));

        if (alive.length > 0) {
            const winner = alive[0].backend;
            console.log(`[API Probe] ⚡ Fastest active backend: ${winner.name} (${alive[0].latency}ms)`);
            activeBackend = { ...winner, resolvedAt: Date.now() };
            return { url: winner.api, name: winner.name, warm: true };
        }
    } catch (e) {
        console.warn('[API Probe] Error during parallel race:', e);
    }

    // Default fallback if all currently sleeping
    const fallback = backends[0];
    console.log(`[API Probe] All probes timed out. Using ${fallback.name} (standby).`);
    activeBackend = { ...fallback, resolvedAt: Date.now() };
    return { url: fallback.api, name: fallback.name, warm: false };
};

/**
 * Get active API URL synchronously
 */
export const getApiBaseUrl = () => {
    return activeBackend?.api || backends[0].api;
};

/**
 * Robust fetch with automatic backend failover
 * If the first backend fails, clears cache and retries against next candidate.
 */
export const robustFetch = async (endpoint, options = {}) => {
    const { url } = await resolveBackend();
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000);

    try {
        const response = await fetch(`${url}${endpoint}`, {
            ...options,
            signal: controller.signal
        });
        clearTimeout(timeoutId);

        if (response.ok || response.status < 500) {
            return response;
        }
        throw new Error(`Server returned ${response.status}`);
    } catch (err) {
        clearTimeout(timeoutId);
        console.warn(`[robustFetch] Backend ${url} request failed (${err.message}). Retrying fallback...`);
        clearBackendCache();
        
        // Retry once with a fresh probe
        const { url: retryUrl } = await resolveBackend();
        const retryController = new AbortController();
        const retryTimer = setTimeout(() => retryController.abort(), 4000);
        try {
            const retryRes = await fetch(`${retryUrl}${endpoint}`, {
                ...options,
                signal: retryController.signal
            });
            clearTimeout(retryTimer);
            return retryRes;
        } catch (retryErr) {
            clearTimeout(retryTimer);
            throw retryErr;
        }
    }
};
