/**
 * Client Stream Resolver — Instantaneous 0ms Fallback & Embed Synthesizer
 * Generates direct embed sources for TMDB media immediately without waiting for sleeping backends.
 */

export const STREAM_SERVERS = [
    {
        id: 'vidbinge',
        name: 'VidBinge (Ultra Fast)',
        adLevel: 'clean',
        priority: 1,
        pingUrl: 'https://vidbinge.dev/favicon.ico',
        buildUrl: (id, type, season = 1, episode = 1) => {
            if (type === 'tv' || type === 'series') {
                return `https://vidbinge.dev/embed/tv/${id}/${season}/${episode}`;
            }
            return `https://vidbinge.dev/embed/movie/${id}`;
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
        id: 'multiembed',
        name: 'MultiEmbed VIP',
        adLevel: 'low',
        priority: 3,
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
        id: 'godriveplayer',
        name: 'GoDrive HD',
        adLevel: 'low',
        priority: 4,
        pingUrl: 'https://godriveplayer.com/favicon.ico',
        buildUrl: (id, type, season = 1, episode = 1) => {
            const s = season || 1;
            const e = episode || 1;
            if (type === 'tv' || type === 'series') {
                return `https://godriveplayer.com/embed/tv/${id}/${s}/${e}`;
            }
            return `https://godriveplayer.com/embed/movie/${id}`;
        }
    },
    {
        id: 'smashystream',
        name: 'Smashy Stream',
        adLevel: 'low',
        priority: 5,
        pingUrl: 'https://embed.smashystream.com/favicon.ico',
        buildUrl: (id, type, season = 1, episode = 1) => {
            const s = season || 1;
            const e = episode || 1;
            if (type === 'tv' || type === 'series') {
                return `https://embed.smashystream.com/playere.php?tmdb=${id}&season=${s}&episode=${e}`;
            }
            return `https://embed.smashystream.com/playere.php?tmdb=${id}`;
        }
    },
    {
        id: 'moviesapi',
        name: 'MoviesAPI Club',
        adLevel: 'low',
        priority: 6,
        pingUrl: 'https://moviesapi.club/favicon.ico',
        buildUrl: (id, type, season = 1, episode = 1) => {
            const s = season || 1;
            const e = episode || 1;
            if (type === 'tv' || type === 'series') {
                return `https://moviesapi.club/tv/${id}-${s}-${e}`;
            }
            return `https://moviesapi.club/movie/${id}`;
        }
    },
    {
        id: 'vidsrccc',
        name: 'VidSrc v2',
        adLevel: 'moderate',
        priority: 7,
        pingUrl: 'https://vidsrc.cc/favicon.ico',
        buildUrl: (id, type, season = 1, episode = 1) => {
            const s = season || 1;
            const e = episode || 1;
            if (type === 'tv' || type === 'series') {
                return `https://vidsrc.cc/v2/embed/tv/${id}/${s}/${e}`;
            }
            return `https://vidsrc.cc/v2/embed/movie/${id}`;
        }
    },
    {
        id: 'vidsrcxyz',
        name: 'VidSrc XYZ',
        adLevel: 'moderate',
        priority: 8,
        pingUrl: 'https://vidsrc.xyz/favicon.ico',
        buildUrl: (id, type, season = 1, episode = 1) => {
            const s = season || 1;
            const e = episode || 1;
            if (type === 'tv' || type === 'series') {
                return `https://vidsrc.xyz/embed/tv/${id}/${s}-${e}`;
            }
            return `https://vidsrc.xyz/embed/movie/${id}`;
        }
    },
    {
        id: 'vidsrcme',
        name: 'VidSrc Standard (Fallback)',
        adLevel: 'high',
        priority: 9,
        pingUrl: 'https://vidsrc.me/favicon.ico',
        buildUrl: (id, type, season = 1, episode = 1) => {
            const s = season || 1;
            const e = episode || 1;
            if (type === 'tv' || type === 'series') {
                return `https://vidsrc.me/embed/tv?tmdb=${id}&season=${s}&episode=${e}`;
            }
            return `https://vidsrc.me/embed/movie?tmdb=${id}`;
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
