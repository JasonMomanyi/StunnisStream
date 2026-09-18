export const STREAMING_SERVERS = {
    primary: [
        {
            id: 'vidbinge',
            name: 'VidBinge',
            priority: 1,
            baseUrl: 'https://vidbinge.dev',
            embedPattern: '/embed/',
            active: true,
            requiresProxy: false,
            adLevel: 'clean',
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
            id: 'multiembed',
            name: 'MultiEmbed',
            priority: 3,
            baseUrl: 'https://multiembed.mov',
            embedPattern: '/embed/',
            active: true,
            requiresProxy: false,
            adLevel: 'low',
            streamType: 'embed',
            pingUrl: 'https://multiembed.mov/favicon.ico',
            buildUrl: (id, type, season, episode) => {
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
            name: 'GoDrivePlayer',
            priority: 4,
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
        }
    ],
    secondary: [
        {
            id: 'smashystream',
            name: 'SmashyStream',
            priority: 5,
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
            id: 'moviesapi',
            name: 'MoviesAPI',
            priority: 6,
            baseUrl: 'https://moviesapi.club',
            embedPattern: '/embed/',
            active: true,
            requiresProxy: false,
            adLevel: 'low',
            streamType: 'embed',
            pingUrl: 'https://moviesapi.club/favicon.ico',
            buildUrl: (id, type, season, episode) => {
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
            name: 'VidSrc.cc (v2)',
            priority: 7,
            baseUrl: 'https://vidsrc.cc',
            embedPattern: '/v2/embed/',
            active: true,
            requiresProxy: false,
            adLevel: 'moderate',
            streamType: 'embed',
            pingUrl: 'https://vidsrc.cc/favicon.ico',
            buildUrl: (id, type, season, episode) => {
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
            name: 'VidSrc.xyz',
            priority: 8,
            baseUrl: 'https://vidsrc.xyz',
            embedPattern: '/embed/',
            active: true,
            requiresProxy: false,
            adLevel: 'moderate',
            streamType: 'embed',
            pingUrl: 'https://vidsrc.xyz/favicon.ico',
            buildUrl: (id, type, season, episode) => {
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
            name: 'VidSrc.me (Fallback)',
            priority: 9,
            baseUrl: 'https://vidsrc.me',
            embedPattern: '/embed/',
            active: true,
            requiresProxy: false,
            adLevel: 'high',
            streamType: 'embed',
            pingUrl: 'https://vidsrc.me/favicon.ico',
            buildUrl: (id, type, season, episode) => {
                const s = season || 1;
                const e = episode || 1;
                if (type === 'tv' || type === 'series') {
                    return `https://vidsrc.me/embed/tv?tmdb=${id}&season=${s}&episode=${e}`;
                }
                return `https://vidsrc.me/embed/movie?tmdb=${id}`;
            }
        }
    ],
};

export const SERVER_CONFIG = {
    timeout: 5000,
    retryAttempts: 3,
    retryDelay: 1000,
    healthCheckInterval: 300000,
    bufferSize: 1024 * 1024,
    maxConcurrentStreams: 3
};

// Proxy Configuration
export const PROXY_CONFIG = {
    enabled: false,
    proxies: [
        {
            id: 'proxy1',
            host: process.env.PROXY_HOST_1 || '0.0.0.0',
            port: process.env.PROXY_PORT_1 || 8080,
            username: process.env.PROXY_USER_1,
            password: process.env.PROXY_PASS_1,
            protocol: 'http',
            active: true
        }
    ],
    rotationStrategy: 'round-robin',
    fallbackToDirect: true
};

// Ad Blocking Configuration
export const AD_BLOCK_CONFIG = {
    enabled: false,
    blockPatterns: [
        /ads?\./i,
        /advert/i,
        /banner/i,
        /popup/i,
        /tracking/i,
        /analytics/i,
        /doubleclick/i,
        /googleads/i,
        /googlesyndication/i
    ],
    blockedDomains: [
        'doubleclick.net',
        'googlesyndication.com',
        'googleadservices.com',
        'adservice.google.com',
        'analytics.google.com'
    ],
    scriptPatterns: [
        /<script[^>]*>([\s\S]*?)(?:ads|advertisement|google_ad|doubleclick)([\s\S]*?)<\/script>/gi,
        /<iframe[^>]*>([\s\S]*?)(?:ads|advertisement|banner)([\s\S]*?)<\/iframe>/gi,
        /<div[^>]*class="[^"]*ad[^"]*"[^>]*>[\s\S]*?<\/div>/gi
    ]
};
