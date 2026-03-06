// Manages user watch history in browser LocalStorage

const HISTORY_KEY = 'stunnis_watch_history';
const MAX_HISTORY_LENGTH = 20;

export const WatchHistoryManager = {
    /**
     * Get the user's localized watch history
     * @returns {Array} Array of watched media objects
     */
    getHistory: () => {
        try {
            const data = localStorage.getItem(HISTORY_KEY);
            return data ? JSON.parse(data) : [];
        } catch (e) {
            console.error('Failed to parse watch history', e);
            return [];
        }
    },

    /**
     * Add a securely watched item to history
     * @param {Object} media - { id, title, type, poster }
     */
    addWatchedItem: (media) => {
        if (!media || !media.title) return;

        try {
            let history = WatchHistoryManager.getHistory();

            // Remove if it exists to bump it to the front
            history = history.filter(item => item.id !== media.id);

            // Add new item to the beginning
            history.unshift({
                id: media.id,
                title: media.title,
                type: media.type || 'movie',
                poster: media.poster,
                watchedAt: new Date().toISOString()
            });

            // Cap the size
            if (history.length > MAX_HISTORY_LENGTH) {
                history = history.slice(0, MAX_HISTORY_LENGTH);
            }

            localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
        } catch (e) {
            console.error('Failed to save to watch history', e);
        }
    },

    /**
     * Clear the localized watch history
     */
    clearHistory: () => {
        localStorage.removeItem(HISTORY_KEY);
    }
};
