export const STREAMING_SERVERS = {
    primary: [
        {
            id: 'vidsrcto',
            name: 'VidSrc TO',
            priority: 1,
            baseUrl: 'https://vidsrc.to',
            embedPattern: '/embed/',
            active: true,
            requiresProxy: false,
            adLevel: 'clean',
            streamType: 'embed',
            pingUrl: 'https://vidsrc.to/favicon.ico',
            buildUrl: (id, type, season, episode) => {
                const s = season || 1;
                const e = episode || 1;
                if (type === 'tv' || type === 'series') {
                    return `https://vidsrc.to/embed/tv/${id}/${s}/${e}`;
                }
                return `https://vidsrc.to/embed/movie/${id}`;
            }
        },
        {
            id: 'autoembed',
            name: 'AutoEmbed',
            priority: 2,
            baseUrl: 'https://autoembed.co',
            embedPattern: '/embed/',
            active: true,
            requiresProxy: false,
            adLevel: 'clean',
            streamType: 'embed',
            pingUrl: 'https://autoembed.co/favicon.ico',
            buildUrl: (id, type, season, episode) => {
                const s = season || 1;
                const e = episode || 1;
                if (type === 'tv' || type === 'series') {
                    return `https://autoembed.co/tv/tmdb/${id}-${s}-${e}`;
                }
                return `https://autoembed.co/movie/tmdb/${id}`;
            }
        },
        {
            id: 'twoembed',
            name: '2Embed VIP',
            priority: 3,
            baseUrl: 'https://www.2embed.cc',
            embedPattern: '/embed/',
            active: true,
            requiresProxy: false,
            adLevel: 'clean',
            streamType: 'embed',
            pingUrl: 'https://www.2embed.cc/favicon.ico',
            buildUrl: (id, type, season, episode) => {
                const s = season || 1;
                const e = episode || 1;
                if (type === 'tv' || type === 'series') {
                    return `https://www.2embed.cc/embedtv/${id}&s=${s}&e=${e}`;
                }
                return `https://www.2embed.cc/embed/${id}`;
            }
        },
        {
            id: 'superembed',
            name: 'SuperEmbed',
            priority: 4,
            baseUrl: 'https://superembed.stream',
            embedPattern: '/embed/',
            active: true,
            requiresProxy: false,
            adLevel: 'low',
            streamType: 'embed',
            pingUrl: 'https://superembed.stream/favicon.ico',
            buildUrl: (id, type, season, episode) => {
                const s = season || 1;
                const e = episode || 1;
                if (type === 'tv' || type === 'series') {
                    return `https://superembed.stream/embed/tv/${id}/${s}/${e}`;
                }
                return `https://superembed.stream/embed/movie/${id}`;
            }
        }
    ],
    secondary: [
        {
            id: 'vidsrcpm',
            name: 'VidSrc PM',
            priority: 5,
            baseUrl: 'https://vidsrc.pm',
            embedPattern: '/embed/',
            active: true,
            requiresProxy: false,
            adLevel: 'low',
            streamType: 'embed',
            pingUrl: 'https://vidsrc.pm/favicon.ico',
            buildUrl: (id, type, season, episode) => {
                const s = season || 1;
                const e = episode || 1;
                if (type === 'tv' || type === 'series') {
                    return `https://vidsrc.pm/embed/tv/${id}/${s}/${e}`;
                }
                return `https://vidsrc.pm/embed/movie/${id}`;
            }
        },
        {
            id: 'smashystream',
            name: 'SmashyStream',
            priority: 6,
            baseUrl: 'https://embed.smashystream.com',
            embedPattern: '/embed/',
            active: true,
            requiresProxy: false,
            adLevel: 'low',
            streamType: 'embed',
            pingUrl: 'https://embed.smashystream.com/favicon.ico',
            buildUrl: (id, type, season, episode) => {
                const s = season || 1;
                const e = episode || 1;
                if (type === 'tv' || type === 'series') {
                    return `https://embed.smashystream.com/playere.php?tmdb=${id}&season=${s}&episode=${e}`;
                }
                return `https://embed.smashystream.com/playere.php?tmdb=${id}`;
            }
        },
        {
            id: 'godriveplayer',
            name: 'GoDrivePlayer',
            priority: 7,
            baseUrl: 'https://godriveplayer.com',
            embedPattern: '/embed/',
            active: true,
            requiresProxy: false,
            adLevel: 'low',
            streamType: 'embed',
            pingUrl: 'https://godriveplayer.com/favicon.ico',
            buildUrl: (id, type, season, episode) => {
                const s = season || 1;
                const e = episode || 1;
                if (type === 'tv' || type === 'series') {
                    return `https://godriveplayer.com/embed/tv/${id}/${s}/${e}`;
                }
                return `https://godriveplayer.com/embed/movie/${id}`;
            }
        },
        {
            id: 'vidsrcnet',
            name: 'VidSrc Net',
            priority: 8,
            baseUrl: 'https://vidsrc.net',
            embedPattern: '/embed/',
            active: true,
            requiresProxy: false,
            adLevel: 'moderate',
            streamType: 'embed',
            pingUrl: 'https://vidsrc.net/favicon.ico',
            buildUrl: (id, type, season, episode) => {
                const s = season || 1;
                const e = episode || 1;
                if (type === 'tv' || type === 'series') {
                    return `https://vidsrc.net/embed/tv/${id}/${s}/${e}`;
                }
                return `https://vidsrc.net/embed/movie/${id}`;
            }
        },
        {
            id: 'vidbinge',
            name: 'VidBinge',
            priority: 9,
            baseUrl: 'https://vidbinge.dev',
            embedPattern: '/embed/',
            active: true,
            requiresProxy: false,
            adLevel: 'moderate',
            streamType: 'embed',
            pingUrl: 'https://vidbinge.dev/favicon.ico',
            buildUrl: (id, type, season, episode) => {
                const s = season || 1;
                const e = episode || 1;
                if (type === 'tv' || type === 'series') {
                    return `https://vidbinge.dev/embed/tv/${id}/${s}/${e}`;
                }
                return `https://vidbinge.dev/embed/movie/${id}`;
            }
        }
    ]
};

export const SERVER_CONFIG = {
    timeout: 5000,
    retryAttempts: 3,
    retryDelay: 1000,
    healthCheckInterval: 300000,
    bufferSize: 1024 * 1024,
    maxConcurrentStreams: 3
};

export const PROXY_CONFIG = {
    enabled: false,
    proxies: [],
    rotationStrategy: 'round-robin',
    fallbackToDirect: true
};

export const AD_BLOCK_CONFIG = {
    enabled: false,
    blockPatterns: [],
    blockedDomains: [],
    scriptPatterns: []
};
