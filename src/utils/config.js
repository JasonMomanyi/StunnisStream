/**
 * High Availability API Resolver
 */

const PRIMARY_BACKEND = 'https://stunnisstreambackend.onrender.com/api/streaming';
const BACKUP_BACKEND = 'https://stunnisstreambackuup.onrender.com/api/streaming';

// Track the currently active production backend
let activeBackend = PRIMARY_BACKEND;

/**
 * Basic fetch wrapper that automatically retries the backup backend if the primary fails.
 */
export const robustFetch = async (endpoint, options = {}) => {
    // If running locally, ALWAYS use localhost without failover
    const hostname = window.location.hostname;
    if (hostname === 'localhost' || hostname === '127.0.0.1') {
        const localUrl = `http://localhost:5000/api/streaming${endpoint}`;
        return fetch(localUrl, options);
    }

    try {
        const url = `${activeBackend}${endpoint}`;
        const response = await fetch(url, options);
        
        // If primary backend spins down, Render might return a 502/503 HTML page
        if (!response.ok || response.status >= 500) {
            throw new Error(`Backend returned ${response.status}`);
        }
        return response;
    } catch (error) {
        console.warn(`[API] Primary backend (${activeBackend}) failed:`, error.message);
        
        // Swap to the other backend for this and future requests
        activeBackend = activeBackend === PRIMARY_BACKEND ? BACKUP_BACKEND : PRIMARY_BACKEND;
        console.log(`[API] 🔄 Failing over to: ${activeBackend}`);

        // Retry with the new backend
        const url = `${activeBackend}${endpoint}`;
        return fetch(url, options);
    }
};

/**
 * Returns the currently active Base URL (useful for non-fetch operations like absolute links)
 */
export const getApiBaseUrl = () => {
    const hostname = window.location.hostname;
    if (hostname === 'localhost' || hostname === '127.0.0.1') {
        return 'http://localhost:5000/api/streaming';
    }
    return activeBackend;
};
