import axios from 'axios';
import { STREAMING_SERVERS, SERVER_CONFIG } from '../config/servers.js';

class ServerManager {
    constructor() {
        this.serverHealth = new Map();
        this.failedAttempts = new Map();
    }

    getAvailableServers() {
        // Return all active servers
        // In a real app we would ping them, but for embeds, we assume they are up unless reported down
        // VidSrc is highly reliable
        return [
            ...STREAMING_SERVERS.primary,
            ...STREAMING_SERVERS.secondary
        ].filter(s => s.active);
    }

    reportFailure(serverId) {
        console.warn(`[ServerManager] Failure reported for ${serverId}`);
    }

    resetFailures(serverId) {
        // no-op
    }

    getServerById(serverId) {
        return this.getAvailableServers().find(s => s.id === serverId);
    }
}

export default new ServerManager();
