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
        try {
            console.warn(`[ServerManager] Failure reported for ${serverId}`);
            const attempts = (this.failedAttempts.get(serverId) || 0) + 1;
            this.failedAttempts.set(serverId, attempts);

            if (attempts >= SERVER_CONFIG.retryAttempts) {
                console.error(`[ServerManager] Server ${serverId} exceeded failure threshold. Marked as unstable.`);
                const health = this.serverHealth.get(serverId) || {};
                this.serverHealth.set(serverId, { ...health, status: 'unstable', lastFailure: new Date().toISOString() });
            }
        } catch (err) {
            console.error(`[ServerManager] Error in reportFailure: ${err.message}`);
        }
    }

    resetFailures(serverId) {
        try {
            this.failedAttempts.delete(serverId);
            const health = this.serverHealth.get(serverId) || {};
            this.serverHealth.set(serverId, { ...health, status: 'healthy', lastRecovery: new Date().toISOString() });
        } catch (err) {
            console.error(`[ServerManager] Error in resetFailures: ${err.message}`);
        }
    }

    async checkServerHealth(server) {
        try {
            const start = Date.now();
            await axios.head(server.baseUrl, { timeout: SERVER_CONFIG.timeout });
            const latency = Date.now() - start;
            this.serverHealth.set(server.id, { status: 'healthy', latency, lastChecked: new Date().toISOString() });
            this.resetFailures(server.id);
            return true;
        } catch (err) {
            console.error(`[ServerManager] Health check failed for ${server.id}: ${err.message}`);
            this.reportFailure(server.id);
            return false;
        }
    }

    getServerById(serverId) {
        return this.getAvailableServers().find(s => s.id === serverId);
    }
}

export default new ServerManager();
