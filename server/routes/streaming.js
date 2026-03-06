import express from 'express';
import StreamService from '../services/StreamService.js';
import ServerManager from '../services/ServerManager.js';

const router = express.Router();

// Get available streaming sources for a media item
router.get('/sources/:mediaId', async (req, res) => {
    try {
        const { mediaId } = req.params;
        const { type, season, episode } = req.query;

        const sources = await StreamService.getStreamingSources(
            mediaId,
            type || 'movie',
            season ? parseInt(season) : null,
            episode ? parseInt(episode) : null
        );

        res.json({
            success: true,
            data: sources
        });
    } catch (error) {
        console.error('[API] Error fetching sources:', error);
        res.status(500).json({
            success: false,
            error: error.message || 'Failed to fetch sources'
        });
    }
});

// Resolve the best direct streaming URL (Ghost Backend Phonebook lookup)
router.get('/resolve/:mediaId', async (req, res) => {
    try {
        const { mediaId } = req.params;
        const { type, season, episode } = req.query;

        const bestSource = await StreamService.resolveStreamUrl(
            mediaId,
            type || 'movie',
            season ? parseInt(season) : null,
            episode ? parseInt(episode) : null
        );

        res.json({
            success: true,
            data: { source: bestSource }
        });
    } catch (error) {
        console.error('[API] Error resolving stream:', error);
        res.status(500).json({
            success: false,
            error: error.message || 'Failed to resolve stream'
        });
    }
});

// Proxy stream request
router.get('/stream/:serverId/:mediaId', async (req, res) => {
    try {
        const { serverId, mediaId } = req.params;
        const { url } = req.query;

        if (!url) {
            return res.status(400).json({
                success: false,
                error: 'Stream URL required'
            });
        }

        // Decode the URL
        const decodedUrl = decodeURIComponent(url);

        await StreamService.proxyStream(req, res, decodedUrl, serverId);
    } catch (error) {
        console.error('[API] Stream proxy error:', error);
        if (!res.headersSent) {
            res.status(500).json({
                success: false,
                error: error.message
            });
        }
    }
});

// Get server health status
router.get('/servers/health', (req, res) => {
    const availableServers = ServerManager.getAvailableServers();
    const allHealth = Array.from(ServerManager.serverHealth.entries());

    res.json({
        success: true,
        data: {
            availableServers: availableServers.map(s => ({
                id: s.id,
                name: s.name,
                priority: s.priority
            })),
            health: allHealth.map(([id, health]) => ({
                serverId: id,
                ...health
            })),
            activeStreams: StreamService.getActiveStreamCount()
        }
    });
});

// Manually trigger server health check
router.post('/servers/check/:serverId', async (req, res) => {
    try {
        const { serverId } = req.params;
        const server = ServerManager.getServerById(serverId);

        if (!server) {
            return res.status(404).json({
                success: false,
                error: 'Server not found'
            });
        }

        const healthy = await ServerManager.checkServerHealth(server);

        res.json({
            success: true,
            data: {
                serverId,
                healthy,
                health: ServerManager.serverHealth.get(serverId)
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// Report stream playback issue
router.post('/report/playback-issue', (req, res) => {
    try {
        const { serverId, mediaId, errorType } = req.body;

        if (!serverId) {
            return res.status(400).json({
                success: false,
                error: 'Server ID required'
            });
        }

        ServerManager.reportFailure(serverId);

        console.warn('[API] Playback issue reported:', {
            serverId,
            mediaId,
            errorType,
            timestamp: new Date().toISOString()
        });

        res.json({
            success: true,
            message: 'Issue reported successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

export default router;
