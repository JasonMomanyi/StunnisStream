/**
 * High Availability API Resolver & Fast Fallback Configuration
 */

const LOCAL_URL = 'http://localhost:5000/api/streaming';
const RENDER_URL = 'https://stunnisstreambackend.onrender.com/api/streaming';
const VERCEL_URL = 'https://stunnisstream.vercel.app/api/streaming'; // Available when redeployed

// Read environment override if present
const ENV_API_URL = import.meta.env?.VITE_API_URL;

// Track the currently active production backend
let activeBackendUrl = null;

export const clearBackendCache = () => {
    activeBackendUrl = null;
};

/**
 * Fast Concurrent Probe to determine the fastest active backend.
 * Checks local dev environment first, then tests cloud backends with quick timeout.
 */
export const resolveBackend = async () => {
    if (activeBackendUrl) {
        return { url: activeBackendUrl, warm: true };
    }

    // 1. If running locally in development, always use local backend
    if (typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')) {
        activeBackendUrl = LOCAL_URL;
        return { url: activeBackendUrl, warm: true };
    }

    // 2. If an environment variable is explicitly set and not pointing to dead domains
    if (ENV_API_URL && !ENV_API_URL.includes('koyeb')) {
        activeBackendUrl = ENV_API_URL;
        return { url: activeBackendUrl, warm: true };
    }

    // 3. Fast Probe on Render
    try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 2000);
        const res = await fetch(RENDER_URL.replace('/api/streaming', '/health'), {
            signal: controller.signal
        });
        clearTimeout(timeoutId);

        if (res.ok) {
            console.log('[API] Render backend is online & warm.');
            activeBackendUrl = RENDER_URL;
            return { url: activeBackendUrl, warm: true };
        }
    } catch {
        console.warn('[API] Render backend cold or slow, proceeding with fallback.');
    }

    // Default to Render URL (even if spinning up)
    activeBackendUrl = RENDER_URL;
    return { url: activeBackendUrl, warm: false };
};

/**
 * Polling helper for background warming
 */
export const pollBackendReadiness = async (backendUrl, onTick) => {
    const DEADLINE = 30000;
    const startTime = Date.now();
    const healthUrl = backendUrl.replace('/api/streaming', '/health');

    while (Date.now() - startTime < DEADLINE) {
        try {
            const res = await fetch(healthUrl, { method: 'GET' });
            if (res.ok) {
                console.log(`[API Guard] Backend ${backendUrl} is ready!`);
                return true;
            }
        } catch {
            // Expected during sleep spin-up
        }

        const elapsed = Date.now() - startTime;
        if (onTick) onTick(elapsed);
        await new Promise(resolve => setTimeout(resolve, 2000));
    }

    return false;
};

/**
 * Simple getter for non-async usage
 */
export const getApiBaseUrl = () => {
    return activeBackendUrl || RENDER_URL;
};

/**
 * Resilient fetch wrapper with fast 4.5s ceiling to prevent UI stalls
 */
export const robustFetch = async (endpoint, options = {}) => {
    const { url } = await resolveBackend();
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4500);

    try {
        const response = await fetch(`${url}${endpoint}`, {
            ...options,
            signal: controller.signal
        });
        clearTimeout(timeoutId);
        return response;
    } catch (err) {
        clearTimeout(timeoutId);
        throw err;
    }
};
