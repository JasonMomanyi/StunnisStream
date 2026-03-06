/**
 * High Availability API Resolver & Cold-Start Guard
 */

const VERCEL_URL = 'https://stunnisstream.vercel.app/api/streaming';
const RENDER_URL = 'https://stunnisstreambackend.onrender.com/api/streaming';

// Track the currently active production backend
let activeBackendUrl = null;

/**
 * Step 1: Sequential Probe to determine the fastest available backend.
 * Evaluates Vercel first (fast). If unavailable, falls back to Render (might be cold).
 */
export const resolveBackend = async () => {
    // If running locally, ALWAYS use localhost without failover
    const hostname = window.location.hostname;
    if (hostname === 'localhost' || hostname === '127.0.0.1') {
        activeBackendUrl = 'http://localhost:5000/api/streaming';
        return { url: activeBackendUrl, warm: true };
    }

    if (activeBackendUrl) {
        return { url: activeBackendUrl, warm: true }; // Already resolved
    }

    try {
        // Probe Vercel with a tight 2000ms timeout
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 2000);
        
        // We ping a lightweight endpoint (e.g., getting genres or just a base path if it exists, but the base / streaming might 404, so we expect any response)
        // Ensure Vercel is at least reachable
        const res = await fetch(VERCEL_URL.replace('/streaming', ''), { signal: controller.signal });
        clearTimeout(timeoutId);
        
        if (res.ok || res.status < 500) {
            console.log('[API] Primary Vercel Backend is active.');
            activeBackendUrl = VERCEL_URL;
            return { url: activeBackendUrl, warm: true };
        }
    } catch {
        console.warn('[API] Vercel probe failed/timed out, falling back to Render.');
    }

    // Fallback to Render - it might be cold, so we mark it as NOT warm
    console.log('[API] Routing to Fallback Render Backend (Requires Warm-Up Guard).');
    activeBackendUrl = RENDER_URL;
    return { url: activeBackendUrl, warm: false }; // Requires polling
};

/**
 * Step 2: Exponential Backoff Mathematical Polling
 * Polling interval formula: interval(n) = min(1000 * 1.5^n, 8000)
 * Hard Deadline: 55000ms (55s)
 */
export const pollBackendReadiness = async (backendUrl, onTick) => {
    const BASE = 1000;
    const FACTOR = 1.5;
    const MAX_INTERVAL = 8000;
    const DEADLINE = 55000;
    
    const startTime = Date.now();
    let n = 0;

    // Use the base URL for health check to avoid 404s on the streaming root
    const healthUrl = backendUrl.replace('/api/streaming', '/health');

    while (Date.now() - startTime < DEADLINE) {
        try {
            const res = await fetch(healthUrl, { method: 'GET' });
            if (res.ok) {
                console.log(`[API Guard] Backend ${backendUrl} is READY! Boot time: ${Date.now() - startTime}ms`);
                return true;
            }
        } catch {
            // Expected during cold start (Connection Refused / Gateway Timeout)
        }

        const elapsed = Date.now() - startTime;
        if (onTick) onTick(elapsed); // Update UI with current wait time

        // Calculate next tick interval
        const interval = Math.min(BASE * Math.pow(FACTOR, n), MAX_INTERVAL);
        n++;
        
        console.log(`[API Guard] Backend cold. Retrying in ${Math.round(interval)}ms...`);
        await new Promise(resolve => setTimeout(resolve, interval));
    }

    console.error(`[API Guard] FATAL: Backend ${backendUrl} failed to wake up after 55 seconds.`);
    throw new Error('Backend Timeout');
};

/**
 * Simple getter for non-async usage once resolved
 */
export const getApiBaseUrl = () => {
    const hostname = window.location.hostname;
    if (hostname === 'localhost' || hostname === '127.0.0.1') {
        return 'http://localhost:5000/api/streaming';
    }
    return activeBackendUrl || VERCEL_URL; // Fallback to Vercel if called synchronously early
};

/**
 * Standard fetch wrapper that inherently waits for backend resolution
 */
export const robustFetch = async (endpoint, options = {}) => {
    const { url } = await resolveBackend();
    return fetch(`${url}${endpoint}`, options);
};
