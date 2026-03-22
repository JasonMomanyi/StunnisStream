export const STREAMING_SERVERS = {
    primary: [
        {
            id: 'vidsrcme',
            name: 'VidSrc.me',
            priority: 1,
            baseUrl: 'https://vidsrc.me',
            embedPattern: '/embed/',
            active: false, // Hostile anti-adblock astronaut overlay
            requiresProxy: false,
            streamType: 'embed',
            buildUrl: (id, type, season, episode) => {
                const s = season || 1;
                const e = episode || 1;
                if (type === 'tv') {
                    return `https://vidsrc.me/embed/tv?tmdb=${id}&season=${s}&episode=${e}`;
                }
                return `https://vidsrc.me/embed/movie?tmdb=${id}`;
            }
        },
        {
            id: 'godriveplayer',
            name: 'GoDrivePlayer',
            priority: 2,
            baseUrl: 'https://godriveplayer.com',
            embedPattern: '/embed/',
            active: true,
            requiresProxy: false,
            streamType: 'embed',
            buildUrl: (id, type, season, episode) => {
                const s = season || 1;
                const e = episode || 1;
                if (type === 'tv') {
                    return `https://godriveplayer.com/embed/tv/${id}/${s}/${e}`;
                }
                return `https://godriveplayer.com/embed/movie/${id}`;
            }
        },
        {
            id: 'vidbinge',
            name: 'VidBinge',
            priority: 3,
            baseUrl: 'https://vidbinge.dev',
            embedPattern: '/embed/',
            active: true,
            requiresProxy: false,
            streamType: 'embed',
            buildUrl: (id, type, season, episode) => {
                const s = season || 1;
                const e = episode || 1;
                if (type === 'tv') {
                    return `https://vidbinge.dev/embed/tv/${id}/${s}/${e}`;
                }
                return `https://vidbinge.dev/embed/movie/${id}`;
            }
        },
        {
            id: 'upcloud',
            name: 'UpCloud',
            priority: 4,
            baseUrl: 'https://upcloud.to',
            embedPattern: '/embed/',
            active: true,
            requiresProxy: true,
            streamType: 'embed',
            buildUrl: (id, type, season, episode) => {
                const s = season || 1;
                const e = episode || 1;
                if (type === 'tv') {
                    return `https://multiembed.mov/?video_id=${id}&tmdb=1&s=${s}&e=${e}`;
                }
                return `https://multiembed.mov/?video_id=${id}&tmdb=1`;
            }
        }
    ],
    secondary: [
        {
            id: 'wootly',
            name: 'Wootly',
            priority: 5,
            baseUrl: 'https://wootly.ch',
            embedPattern: '/e/',
            active: false, // Hostile anti-adblock
            requiresProxy: true,
            streamType: 'embed',
            buildUrl: (id, type, season, episode) => {
                const s = season || 1;
                const e = episode || 1;
                if (type === 'tv') {
                    return `https://vidsrc.pro/embed/tv/${id}/${s}/${e}`;
                }
                return `https://vidsrc.pro/embed/movie/${id}`;
            }
        },
        {
            id: 'doodstream',
            name: 'DoodStream',
            priority: 6,
            baseUrl: 'https://dood.re',
            embedPattern: '/e/',
            active: false, // Hostile anti-adblock
            requiresProxy: true,
            streamType: 'embed',
            buildUrl: (id, type, season, episode) => {
                const s = season || 1;
                const e = episode || 1;
                if (type === 'tv') {
                    return `https://vidsrc.cc/v2/embed/tv/${id}/${s}/${e}`;
                }
                return `https://vidsrc.cc/v2/embed/movie/${id}`;
            }
        },
        {
            id: 'luluvdo',
            name: 'Luluvdo',
            priority: 7,
            baseUrl: 'https://luluvdo.com',
            embedPattern: '/e/',
            active: false, // Hostile anti-adblock
            requiresProxy: true,
            streamType: 'embed',
            buildUrl: (id, type, season, episode) => {
                const s = season || 1;
                const e = episode || 1;
                if (type === 'tv') {
                    return `https://autoembed.co/tv/tmdb/${id}-${s}-${e}`;
                }
                return `https://autoembed.co/movie/tmdb/${id}`;
            }
        },
        {
            id: 'megacloud',
            name: 'MegaCloud',
            priority: 8,
            baseUrl: 'https://megacloud.tv',
            embedPattern: '/embed-2/e-1/',
            active: false, // Hostile anti-adblock
            requiresProxy: true,
            streamType: 'embed',
            buildUrl: (id, type, season, episode) => {
                const s = season || 1;
                const e = episode || 1;
                if (type === 'tv') {
                    return `https://vidsrc.net/embed/tv/${id}/${s}/${e}`;
                }
                return `https://vidsrc.net/embed/movie/${id}`;
            }
        },
        {
            id: 'vidscr',
            name: 'Vidscr',
            priority: 9,
            baseUrl: 'https://vidscr.com',
            embedPattern: '/embed/',
            active: false, // Hostile anti-adblock
            requiresProxy: true,
            streamType: 'embed',
            buildUrl: (id, type, season, episode) => {
                const s = season || 1;
                const e = episode || 1;
                if (type === 'tv') {
                    return `https://vidsrc.xyz/embed/tv/${id}/${s}-${e}`;
                }
                return `https://vidsrc.xyz/embed/movie/${id}`;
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
    // Rotating proxy pool
    proxies: [
        {
            id: 'proxy1',
            host: process.env.PROXY_HOST_1 || '0.0.0.0',
            port: process.env.PROXY_PORT_1 || 8080,
            username: process.env.PROXY_USER_1,
            password: process.env.PROXY_PASS_1,
            protocol: 'http',
            active: true
        },
        {
            id: 'proxy2',
            host: process.env.PROXY_HOST_2 || '0.0.0.0',
            port: process.env.PROXY_PORT_2 || 8080,
            username: process.env.PROXY_USER_2,
            password: process.env.PROXY_PASS_2,
            protocol: 'http',
            active: true
        }
    ],
    rotationStrategy: 'round-robin', // 'round-robin' or 'random'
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
        /googlesyndication/i,
        /adservice/i,
        /adsystem/i,
        /adserver/i,
        /clickads/i,
        /popunder/i,
        /prebid/i,
        /outbrain/i,
        /taboola/i,
        /affiliate/i,
        /sponsor/i
    ],
    // Domains to block
    blockedDomains: [
        'doubleclick.net',
        'googlesyndication.com',
        'googleadservices.com',
        'adservice.google.com',
        'facebook.com/tr',
        'connect.facebook.net',
        'analytics.google.com',
        'google-analytics.com',
        'outbrain.com',
        'taboola.com',
        'pubmatic.com',
        'rubiconproject.com',
        'criteo.com',
        'advertising.com'
    ],
    // Script patterns to remove from HTML
    scriptPatterns: [
        /<script[^>]*>([\s\S]*?)(?:ads|advertisement|google_ad|doubleclick)([\s\S]*?)<\/script>/gi,
        /<iframe[^>]*>([\s\S]*?)(?:ads|advertisement|banner)([\s\S]*?)<\/iframe>/gi,
        /<div[^>]*class="[^"]*ad[^"]*"[^>]*>[\s\S]*?<\/div>/gi
    ]
};
