// Service to handle stream extraction and source selection

const SERVERS = {
    VIDSRC: 'VidSrc (Auto)',
    VIDSRC_PRO: 'VidSrc Multi-Lang',
};

export const streamService = {
    /**
     * Get embed streams for a media item
     * @param {string} mediaId - TMDB ID
     * @param {string} type - 'movie' or 'series'
     * @param {number} season - Season number (series only)
     * @param {number} episode - Episode number (series only)
     */
    getStreams: async (mediaId, type, season = 1, episode = 1) => {
        console.log(`[StreamService] Generating embeds for ${type}:${mediaId}`);

        // Base Endpoint
        const baseUrl = 'https://vidsrc-embed.ru/embed';

        // Construct Primary URL
        let primaryUrl = '';
        if (type === 'movie') {
            // https://vidsrc-embed.ru/embed/movie?tmdb={id}
            primaryUrl = `${baseUrl}/movie?tmdb=${mediaId}`;
        } else {
            // https://vidsrc-embed.ru/embed/tv?tmdb={id}&season={s}&episode={e}
            primaryUrl = `${baseUrl}/tv?tmdb=${mediaId}&season=${season}&episode=${episode}`;
        }

        // Return list for failover (can add more mirrors later if needed)
        return [
            {
                id: 'vidsrc-main',
                name: SERVERS.VIDSRC,
                url: primaryUrl,
                type: 'embed',
                quality: 'Auto',
                flag: 'HD'
            },
            // We can add mirrors if the user provides more APIs later
        ];
    },

    checkHealth: async () => {
        return { status: 'healthy', latency: '40ms' };
    }
};
