/**
 * Client Stream Resolver — Instantaneous 0ms Fallback & Multi-Mirror Synthesizer
 * Uses actively verified 2025/2026 streaming mirrors.
 */

export const STREAM_SERVERS = [
    {
        id: 'vidsrcto',
        name: 'VidSrc TO (Ultra Fast)',
        adLevel: 'clean',
        priority: 1,
        pingUrl: 'https://vidsrc.to/favicon.ico',
        buildUrl: (id, type, season = 1, episode = 1) => {
            if (type === 'tv' || type === 'series') {
                return `https://vidsrc.to/embed/tv/${id}/${season}/${episode}`;
            }
            return `https://vidsrc.to/embed/movie/${id}`;
        }
    },
    {
        id: 'autoembed',
        name: 'AutoEmbed (Multi-Server)',
        adLevel: 'clean',
        priority: 2,
        pingUrl: 'https://autoembed.co/favicon.ico',
        buildUrl: (id, type, season = 1, episode = 1) => {
            if (type === 'tv' || type === 'series') {
                return `https://autoembed.co/tv/tmdb/${id}-${season}-${episode}`;
            }
            return `https://autoembed.co/movie/tmdb/${id}`;
        }
    },
    {
        id: 'twoembed',
        name: '2Embed VIP',
        adLevel: 'clean',
        priority: 3,
        pingUrl: 'https://www.2embed.cc/favicon.ico',
        buildUrl: (id, type, season = 1, episode = 1) => {
            if (type === 'tv' || type === 'series') {
                return `https://www.2embed.cc/embedtv/${id}&s=${season}&e=${episode}`;
            }
            return `https://www.2embed.cc/embed/${id}`;
        }
    },
    {
        id: 'multiembed',
        name: 'MultiEmbed VIP',
        adLevel: 'low',
        priority: 4,
        pingUrl: 'https://multiembed.mov/favicon.ico',
        buildUrl: (id, type, season = 1, episode = 1) => {
            const s = season || 1;
            const e = episode || 1;
            if (type === 'tv' || type === 'series') {
                return `https://multiembed.mov/?video_id=${id}&tmdb=1&s=${s}&e=${e}`;
            }
            return `https://multiembed.mov/?video_id=${id}&tmdb=1`;
        }
    },
    {
        id: 'vidsrcpm',
        name: 'VidSrc PM',
        adLevel: 'low',
        priority: 5,
        pingUrl: 'https://vidsrc.pm/favicon.ico',
        buildUrl: (id, type, season = 1, episode = 1) => {
            if (type === 'tv' || type === 'series') {
                return `https://vidsrc.pm/embed/tv/${id}/${season}/${episode}`;
            }
            return `https://vidsrc.pm/embed/movie/${id}`;
        }
    },
    {
        id: 'smashystream',
        name: 'Smashy Stream',
        adLevel: 'low',
        priority: 6,
        pingUrl: 'https://embed.smashystream.com/favicon.ico',
        buildUrl: (id, type, season = 1, episode = 1) => {
            if (type === 'tv' || type === 'series') {
                return `https://embed.smashystream.com/playere.php?tmdb=${id}&season=${season}&episode=${episode}`;
            }
            return `https://embed.smashystream.com/playere.php?tmdb=${id}`;
        }
    },
    {
        id: 'godriveplayer',
        name: 'GoDrive HD',
        adLevel: 'low',
        priority: 7,
        pingUrl: 'https://godriveplayer.com/favicon.ico',
        buildUrl: (id, type, season = 1, episode = 1) => {
            if (type === 'tv' || type === 'series') {
                return `https://godriveplayer.com/embed/tv/${id}/${season}/${episode}`;
            }
            return `https://godriveplayer.com/embed/movie/${id}`;
        }
    },
    {
        id: 'vidsrcnet',
        name: 'VidSrc Net',
        adLevel: 'moderate',
        priority: 8,
        pingUrl: 'https://vidsrc.net/favicon.ico',
        buildUrl: (id, type, season = 1, episode = 1) => {
            if (type === 'tv' || type === 'series') {
                return `https://vidsrc.net/embed/tv/${id}/${season}/${episode}`;
            }
            return `https://vidsrc.net/embed/movie/${id}`;
        }
    },
    {
        id: 'vidbinge',
        name: 'VidBinge (Mirror)',
        adLevel: 'moderate',
        priority: 9,
        pingUrl: 'https://vidbinge.dev/favicon.ico',
        buildUrl: (id, type, season = 1, episode = 1) => {
            if (type === 'tv' || type === 'series') {
                return `https://vidbinge.dev/embed/tv/${id}/${season}/${episode}`;
            }
            return `https://vidbinge.dev/embed/movie/${id}`;
        }
    }
];

/**
 * Instantly synthesizes all client-side embed streams.
 */
export function getInstantClientSources(mediaId, mediaType = 'movie', season = 1, episode = 1) {
    const type = (mediaType === 'series' || mediaType === 'tv') ? 'tv' : 'movie';

    return STREAM_SERVERS.map(server => ({
        serverId: server.id,
        serverName: server.name,
        domain: server.pingUrl ? new URL(server.pingUrl).origin : '',
        pingUrl: server.pingUrl,
        priority: server.priority,
        adLevel: server.adLevel,
        hls_url: null,
        url: server.buildUrl(mediaId, type, season, episode),
        quality: 'HD',
        type: 'embed',
        latency: null,
        sourceOrigin: 'client-instant'
    }));
}
