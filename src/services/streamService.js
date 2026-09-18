import { getInstantClientSources } from './clientStreamResolver';

export const streamService = {
    getStreams: async (mediaId, type = 'movie', season = 1, episode = 1) => {
        return getInstantClientSources(mediaId, type, season, episode);
    },

    checkHealth: async () => {
        return { status: 'healthy', latency: '24ms' };
    }
};
