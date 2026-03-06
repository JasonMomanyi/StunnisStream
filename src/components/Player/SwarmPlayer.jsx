import React, { useEffect, useRef, useState } from 'react';
import Hls from 'hls.js';
import { HlsJsP2PEngine } from 'p2p-media-loader-hlsjs';
import PersistentSeekBar from './PersistentSeekBar';

const SwarmPlayer = ({ streamUrl, onPlaybackError }) => {
    const videoRef = useRef(null);
    const [stats, setStats] = useState({ peers: 0, status: 'INITIALIZING' });

    useEffect(() => {
        const video = videoRef.current;
        if (!video || !streamUrl) return;

        let hls;
        let p2pEngine;

        try {
            // 2. Check if the browser supports HLS and WebRTC
            if (Hls.isSupported()) {

                // 1. Initialize the P2P Engine (The Swarm Tracker)
                p2pEngine = new HlsJsP2PEngine({
                    core: {
                        swarmId: streamUrl
                    }
                });

                // Hook up engine events for stats
                p2pEngine.addEventListener('onPeerConnect', () => {
                    setStats(s => ({ ...s, peers: s.peers + 1, status: 'HYBRID_SWARM_ACTIVE' }));
                });
                p2pEngine.addEventListener('onPeerClose', () => {
                    setStats(s => ({ ...s, peers: Math.max(0, s.peers - 1), status: s.peers <= 1 ? 'DIRECT_HTTP' : 'HYBRID_SWARM_ACTIVE' }));
                });

                // 3. Configure HLS to route through the P2P Engine
                const hlsConfig = {
                    liveSyncDurationCount: 7, // Buffer settings for smooth playback
                    ...p2pEngine.getConfigForHlsJs()
                };

                hls = new Hls(hlsConfig);

                // 4. Bind the P2P engine to the HLS player
                p2pEngine.bindHls(hls);

                // 5. Connect the video and load the stream
                hls.loadSource(streamUrl);
                hls.attachMedia(video);

                hls.on(Hls.Events.MANIFEST_PARSED, () => {
                    console.log("[SwarmPlayer] SYSTEM: Manifest parsed. Ready to stream.");
                    setStats(s => ({ ...s, status: 'DIRECT_HTTP' }));
                    video.play().catch(e => console.warn('[SwarmPlayer] Autoplay prevented', e));
                });

                hls.on(Hls.Events.ERROR, (event, data) => {
                    if (data.fatal) {
                        console.error("[SwarmPlayer] Fatal error:", data);
                        if (onPlaybackError) onPlaybackError(data.type);
                    }
                });

            } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
                // Fallback for native Apple devices (Safari) which don't allow MSE hijacking
                video.src = streamUrl;
                setTimeout(() => setStats(s => ({ ...s, status: 'NATIVE_DIRECT' })), 0);
            }
        } catch (e) {
            console.error("[SwarmPlayer] Initialization failed:", e);
            if (onPlaybackError) onPlaybackError('INIT_ERROR');
        }

        // Cleanup on unmount
        return () => {
            try {
                if (hls) hls.destroy();
                if (p2pEngine) p2pEngine.destroy();
            } catch (e) {
                console.error("[SwarmPlayer] Cleanup error", e);
            }
        };
    }, [streamUrl, onPlaybackError]);

    return (
        <div style={styles.container}>
            <div style={styles.hud}>
                <span style={styles.hudText}>NET_STATUS: {stats.status}</span>
                {stats.peers > 0 && <span style={{ ...styles.hudText, marginLeft: '10px', color: '#0f0' }}>PEERS: {stats.peers}</span>}
            </div>
            <video
                ref={videoRef}
                controls
                style={styles.video}
                poster="https://via.placeholder.com/800x450/050505/00d4ff?text=STUNNIS_STREAM_INITIALIZING"
            />
            <PersistentSeekBar videoRef={videoRef} />
        </div>
    );
};

const styles = {
    container: {
        position: 'relative',
        width: '100%',
        height: '100%',
        background: '#000',
        overflow: 'hidden'
    },
    hud: {
        position: 'absolute',
        top: '10px',
        left: '10px',
        background: 'rgba(0, 0, 0, 0.7)',
        padding: '5px 10px',
        borderLeft: '2px solid #00d4ff',
        zIndex: 10,
        pointerEvents: 'none'
    },
    hudText: {
        color: '#00d4ff',
        fontFamily: "'Courier New', monospace",
        fontSize: '0.8rem',
        textShadow: '0 0 5px #00d4ff'
    },
    video: {
        width: '100%',
        height: '100%',
        objectFit: 'contain',
        display: 'block'
    }
};

export default SwarmPlayer;
