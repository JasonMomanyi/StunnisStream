import React, { useEffect, useRef, useState, useCallback } from 'react';
import ArtPlayerComponent from './Player/ArtPlayer';
import EmbedPlayer from './Player/EmbedPlayer';
import PersistentSeekBar from './Player/PersistentSeekBar';
import { raceAllSources } from '../utils/race';
import { robustFetch, clearBackendCache } from '../utils/config';
import { getInstantClientSources } from '../services/clientStreamResolver';
import { Zap, ShieldCheck, RefreshCw, AlertTriangle } from 'lucide-react';

const VideoPlayer = ({ mediaId, mediaType = 'movie', season, episode }) => {
    const videoRef = useRef(null);
    const lastPlaybackTimeRef = useRef(0);
    const hasManuallySelectedSource = useRef(false);

    // Source & Playback State
    const [sources, setSources] = useState([]);
    const [currentSourceIndex, setCurrentSourceIndex] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [switchNotice, setSwitchNotice] = useState(null);
    const [racingActive, setRacingActive] = useState(false);

    // Fallback switch helper with time preservation
    const switchToServer = useCallback((nextIndex, reason = 'failover') => {
        setSources(currentSources => {
            if (nextIndex < currentSources.length) {
                const target = currentSources[nextIndex];
                const latencyLabel = target.latency ? ` (${target.latency}ms)` : '';
                setSwitchNotice(`Switching to backup server: ${target.serverName || target.serverId}${latencyLabel}...`);
                setTimeout(() => setSwitchNotice(null), 3500);
                setCurrentSourceIndex(nextIndex);
                setLoading(true);
            } else {
                setError('All available streaming servers exhausted. Please try again in a few moments.');
                setLoading(false);
            }
            return currentSources;
        });
    }, []);

    const handleStreamError = useCallback((serverId, errorType) => {
        console.warn(`[VideoPlayer] Stream failover triggered for ${serverId}:`, errorType);
        setCurrentSourceIndex(prev => {
            const next = prev + 1;
            switchToServer(next, errorType);
            return prev; // State update handled in switchToServer
        });
    }, [switchToServer]);

    // Initialize Sources: Instant 0ms Client Fallback + Background Racing + Cloud Query
    useEffect(() => {
        if (!mediaId) return;

        let isMounted = true;
        hasManuallySelectedSource.current = false;
        setError(null);
        setLoading(true);

        // STEP 1: Instant 0ms Client Synthesis (Video starts immediately)
        const instantPool = getInstantClientSources(mediaId, mediaType, season, episode);
        setSources(instantPool);
        setCurrentSourceIndex(0);

        // STEP 2: Concurrently Race All Servers (Evaluates live ping in background)
        setRacingActive(true);
        raceAllSources(instantPool).then(rankedPool => {
            if (!isMounted) return;
            setRacingActive(false);

            if (rankedPool.length > 0) {
                setSources(rankedPool);

                // If user has not explicitly clicked a different server, promote the fastest ping winner
                if (!hasManuallySelectedSource.current) {
                    const fastest = rankedPool[0];
                    if (fastest.latency) {
                        setSwitchNotice(`Optimized: Connected to nearest server (${fastest.serverName} • ${fastest.latency}ms)`);
                        setTimeout(() => setSwitchNotice(null), 3000);
                    }
                    setCurrentSourceIndex(0);
                }
            }
        }).catch(err => {
            console.warn('[VideoPlayer] Racing non-critical failure:', err);
            setRacingActive(false);
        });

        // STEP 3: Query Backend for Direct Scraped HLS Streams (If backend is awake)
        const params = new URLSearchParams({
            type: mediaType,
            ...(season && { season }),
            ...(episode && { episode })
        });

        robustFetch(`/sources/${mediaId}?${params}`)
            .then(res => res.json())
            .then(data => {
                if (!isMounted) return;
                if (data.success && data.data?.sources?.length > 0) {
                    const hlsDirectStreams = data.data.sources.filter(s => s.hls_url || s.type === 'hls');

                    if (hlsDirectStreams.length > 0) {
                        console.log(`[VideoPlayer] ⚡ Merged ${hlsDirectStreams.length} direct HLS stream(s) from backend!`);
                        setSources(prev => {
                            // Prepend direct HLS streams so they take #1 priority
                            const combined = [...hlsDirectStreams, ...prev.filter(p => p.type !== 'hls')];
                            return combined;
                        });
                    }
                }
            })
            .catch(() => {
                // Completely fine — client-side embeds are already running cleanly!
                console.log('[VideoPlayer] Backend cold/standby — using client embed delivery.');
            });

        return () => {
            isMounted = false;
        };
    }, [mediaId, mediaType, season, episode]);

    const currentSource = sources[currentSourceIndex];

    const handleManualSourceSelect = (index) => {
        hasManuallySelectedSource.current = true;
        setCurrentSourceIndex(index);
        setLoading(true);
    };

    const handleRetry = () => {
        clearBackendCache();
        setCurrentSourceIndex(0);
        setError(null);
        setLoading(true);
        const instantPool = getInstantClientSources(mediaId, mediaType, season, episode);
        setSources(instantPool);
    };

    return (
        <div className="video-player-container" style={{
            width: '100%',
            height: '100%',
            position: 'relative',
            background: '#050505',
            overflow: 'hidden',
            borderRadius: '12px',
            boxShadow: '0 8px 32px rgba(0,0,0,0.8)'
        }}>

            {/* Notification Toast for Seamless Failover & Speed Optimization */}
            {switchNotice && (
                <div style={{
                    position: 'absolute',
                    top: '1rem',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    zIndex: 40,
                    background: 'rgba(10, 20, 15, 0.92)',
                    color: '#00E676',
                    border: '1px solid #00E676',
                    borderRadius: '24px',
                    padding: '0.5rem 1.2rem',
                    fontSize: '0.85rem',
                    fontWeight: 600,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    boxShadow: '0 4px 20px rgba(0, 230, 118, 0.25)',
                    backdropFilter: 'blur(8px)',
                    animation: 'fadeIn 0.3s ease'
                }}>
                    <Zap size={15} color="#00E676" />
                    <span>{switchNotice}</span>
                </div>
            )}

            {/* Loading Overlay */}
            {loading && (
                <div style={{
                    position: 'absolute',
                    inset: 0,
                    zIndex: 20,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: 'rgba(5, 5, 5, 0.85)',
                    backdropFilter: 'blur(4px)',
                    color: '#fff'
                }}>
                    <div style={{
                        width: '44px',
                        height: '44px',
                        border: '3px solid rgba(255, 255, 255, 0.1)',
                        borderTop: '3px solid #00E676',
                        borderRadius: '50%',
                        animation: 'spin 0.8s linear infinite'
                    }} />
                    <p style={{ marginTop: '1.2rem', color: '#e0e0e0', fontSize: '0.95rem', fontWeight: 500 }}>
                        {currentSource ? `Connecting to ${currentSource.serverName || currentSource.serverId}...` : 'Optimizing stream route...'}
                    </p>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginTop: '0.5rem', color: '#888', fontSize: '0.8rem' }}>
                        <ShieldCheck size={14} color="#00E676" />
                        <span>Instant Delivery & AdShield Active</span>
                    </div>
                </div>
            )}

            {/* Playback Error Overlay */}
            {error && !loading && (
                <div style={{
                    position: 'absolute',
                    inset: 0,
                    zIndex: 30,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: 'rgba(8, 8, 8, 0.95)',
                    color: '#ff5252',
                    padding: '2rem'
                }}>
                    <AlertTriangle size={48} color="#ff5252" />
                    <h3 style={{ marginTop: '1rem', color: '#fff', fontSize: '1.4rem' }}>Playback Interrupted</h3>
                    <p style={{ maxWidth: '420px', textAlign: 'center', marginTop: '0.5rem', color: '#aaa', fontSize: '0.95rem' }}>{error}</p>
                    <button
                        onClick={handleRetry}
                        style={{
                            marginTop: '1.5rem',
                            padding: '0.7rem 1.8rem',
                            background: '#00E676',
                            color: '#000',
                            border: 'none',
                            borderRadius: '8px',
                            fontWeight: 700,
                            cursor: 'pointer',
                            fontSize: '0.95rem',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem'
                        }}
                    >
                        <RefreshCw size={16} /> Re-Race All Servers
                    </button>
                </div>
            )}

            {/* Server Selector Bar */}
            {sources.length > 1 && !error && (
                <div style={{
                    position: 'absolute',
                    top: '0.8rem',
                    right: '0.8rem',
                    zIndex: 25,
                    display: 'flex',
                    gap: '0.4rem',
                    flexWrap: 'wrap',
                    justifyContent: 'flex-end',
                    maxWidth: '85%'
                }}>
                    {sources.map((s, i) => {
                        const isCurrent = currentSourceIndex === i;
                        const hasLatency = s.latency !== null && s.latency !== undefined;
                        const isFast = hasLatency && s.latency < 120;

                        return (
                            <button
                                key={s.serverId || s.url || i}
                                onClick={() => handleManualSourceSelect(i)}
                                title={hasLatency ? `Round-trip ping: ${s.latency}ms` : 'Click to switch'}
                                style={{
                                    background: isCurrent
                                        ? '#00E676'
                                        : 'rgba(12, 16, 20, 0.85)',
                                    color: isCurrent ? '#000' : '#fff',
                                    border: '1px solid',
                                    borderColor: isCurrent ? '#00E676' : 'rgba(255, 255, 255, 0.15)',
                                    padding: '0.35rem 0.75rem',
                                    borderRadius: '6px',
                                    fontSize: '0.8rem',
                                    cursor: 'pointer',
                                    fontWeight: isCurrent ? 700 : 500,
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '0.4rem',
                                    backdropFilter: 'blur(8px)',
                                    transition: 'all 0.15s ease'
                                }}
                            >
                                <span style={{
                                    width: '7px',
                                    height: '7px',
                                    borderRadius: '50%',
                                    background: isCurrent
                                        ? '#000'
                                        : isFast
                                            ? '#00E676'
                                            : hasLatency
                                                ? '#ffb300'
                                                : '#888'
                                }} />
                                <span>{s.serverName || s.serverId}</span>
                                {hasLatency && (
                                    <span style={{
                                        fontSize: '0.7rem',
                                        opacity: isCurrent ? 0.8 : 0.6,
                                        marginLeft: '2px'
                                    }}>
                                        {s.latency}ms
                                    </span>
                                )}
                            </button>
                        );
                    })}
                </div>
            )}

            {/* Video Players (ArtPlayer for HLS direct, EmbedPlayer with sandbox for Embeds) */}
            {currentSource?.type === 'embed' ? (
                <EmbedPlayer
                    src={currentSource.url}
                    title={currentSource.serverName || currentSource.domain}
                    onLoad={() => setLoading(false)}
                    onError={(errType) => handleStreamError(currentSource.serverId, errType)}
                />
            ) : currentSource?.type === 'hls' ? (
                <ArtPlayerComponent
                    option={{
                        url: currentSource.hls_url || currentSource.url,
                        title: currentSource.serverName || currentSource.domain,
                        poster: currentSource.poster || '',
                        autoplay: true
                    }}
                    getInstance={(art) => {
                        art.on('error', () => handleStreamError(currentSource?.serverId, 'PLAYER_ERROR'));
                        art.on('video:timeupdate', () => {
                            if (art.currentTime > 0) {
                                lastPlaybackTimeRef.current = art.currentTime;
                            }
                        });
                        setLoading(false);
                    }}
                />
            ) : (
                <>
                    <video
                        ref={videoRef}
                        controls
                        className="video-player"
                        playsInline
                        style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                        onLoadedMetadata={() => setLoading(false)}
                        onError={() => handleStreamError(currentSource?.serverId, 'MP4_ERROR')}
                    />
                    <PersistentSeekBar videoRef={videoRef} />
                </>
            )}
        </div>
    );
};

export default VideoPlayer;
