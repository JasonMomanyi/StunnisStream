export const STREAMING_SERVERS = {
    primary: [
        {
            id: 'vidsrc',
            name: 'VidSrc (Main)',
            priority: 1,
            active: true,
            buildUrl: (tmdbId, type, season, episode) => {
                const baseUrl = 'https://vidsrc.xyz/embed';
                if (type === 'series' || type === 'tv') {
                    return `${baseUrl}/tv/${tmdbId}/${season}/${episode}`;
                }
                return `${baseUrl}/movie/${tmdbId}`;
            }
        },
        {
            id: 'vidsrc_to',
            name: 'VidSrc.to',
            priority: 2,
            active: true,
            buildUrl: (tmdbId, type, season, episode) => {
                const baseUrl = 'https://vidsrc.to/embed';
                if (type === 'series' || type === 'tv') {
                    return `${baseUrl}/tv/${tmdbId}/${season}/${episode}`;
                }
                return `${baseUrl}/movie/${tmdbId}`;
            }
        },
        {
            id: 'superembed',
            name: 'SuperEmbed',
            priority: 3,
            active: true,
            buildUrl: (tmdbId, type, season, episode) => {
                // https://multiembed.mov/?video_id=123&tmdb=1&s=1&e=1
                const baseUrl = 'https://multiembed.mov/directstream.php';
                if (type === 'series' || type === 'tv') {
                    return `${baseUrl}?video_id=${tmdbId}&tmdb=1&s=${season}&e=${episode}`;
                }
                return `${baseUrl}?video_id=${tmdbId}&tmdb=1`;
            }
        }
    ],
    secondary: []
};


export const SERVER_CONFIG = {
    timeout: 8000,
    retryAttempts: 2,
    retryDelay: 1000,
    healthCheckInterval: 300000,
    bufferSize: 1024 * 1024,
    maxConcurrentStreams: 5
};
