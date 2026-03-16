/**
 * High Availability API Resolver & Cold-Start Guard
 */

const KOYEB_URL = 'https://forward-paula-lgufy-2aa64c29.koyeb.app/api/streaming'; // Live Koyeb Backend
const VERCEL_URL = 'https://stunnisstream.vercel.app/api/streaming';
const RENDER_URL = 'https://stunnisstreambackend.onrender.com/api/streaming';

// Track the currently active production backend
let activeBackendUrl = null;

/**
 * Step 1: Sequential Probe to determine the fastest available backend.
 * Evaluates Koyeb first (fastest/always-on). If unavailable, falls back to Vercel. If unavailable, falls back to Render.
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

    // Attempt 1: Koyeb (Primary, Always-on)
    try {
        console.log('[API] Probing Primary Backend (Koyeb)...');
        // Playwright extraction takes 5-15s. We must give the backend time to respond!
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 20000); // 20s timeout
        
        // Use a lightweight route to check health instead of a heavy stream scrape!
        const res = await fetch(`${KOYEB_URL.replace('/api/streaming', '')}/health`, { signal: controller.signal });
        clearTimeout(timeoutId);
        
        if (res.ok) {
            console.log('[API] Primary Koyeb Backend is alive.');
            activeBackendUrl = KOYEB_URL;
            return { url: activeBackendUrl, warm: true };
        }
    } catch (err) {
        console.warn('[API] Koyeb probe failed/timed out, falling back to Vercel.', err);
    }

    // Attempt 2: Vercel (Secondary, Serverless)
    try {
        console.log('[API] Probing Secondary Backend (Vercel)...');
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 10000); // 10s timeout
        
        const res = await fetch(`${VERCEL_URL.replace('/api/streaming', '')}/health`, { signal: controller.signal });
        clearTimeout(timeoutId);
        
        if (res.ok) {
            console.log('[API] Secondary Vercel Backend is alive.');
            activeBackendUrl = VERCEL_URL;
            return { url: activeBackendUrl, warm: true };
        }
    } catch (err) {
        console.warn('[API] Vercel probe failed/timed out, falling back to Render.', err);
    }

    // Attempt 3: Render (Tertiary) - it might be cold, so we mark it as NOT warm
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
