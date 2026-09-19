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
    const isPlaybackActiveRef = useRef(false);
    const activeServerIdRef = useRef(null);

    // Source & Playback State
    const [sources, setSources] = useState([]);
    const [currentSourceIndex, setCurrentSourceIndex] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [switchNotice, setSwitchNotice] = useState(null);
    const [directStreamNotice, setDirectStreamNotice] = useState(false);

    // Safe server switcher
    const switchToServer = useCallback((nextIndex, reason = 'manual') => {
        setSources(currentSources => {
            if (nextIndex >= 0 && nextIndex < currentSources.length) {
                const target = currentSources[nextIndex];
                activeServerIdRef.current = target.serverId;
                const latencyLabel = target.latency ? ` (${target.latency}ms)` : '';
                setSwitchNotice(`${reason === 'failover' ? 'Failing over to' : 'Switching to'}: ${target.serverName || target.serverId}${latencyLabel}...`);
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

    // Failover handler triggered ONLY when a stream actually fails
    const handleStreamError = useCallback((serverId, errorType) => {
        console.warn(`[VideoPlayer] Stream error reported on ${serverId}:`, errorType);
        // Only failover if error is on the active server
        if (serverId && activeServerIdRef.current && serverId !== activeServerIdRef.current) {
            return;
        }

        isPlaybackActiveRef.current = false;
        setCurrentSourceIndex(prev => {
            const next = prev + 1;
            switchToServer(next, 'failover');
            return prev;
        });
    }, [switchToServer]);

    // Handle successful player load
    const handlePlayerLoaded = useCallback(() => {
        setLoading(false);
        isPlaybackActiveRef.current = true;
    }, []);

    // Initialize Sources: Instant 0ms Client Synthesis + Background Racing without disrupting active stream
    useEffect(() => {
        if (!mediaId) return;

        let isMounted = true;
        hasManuallySelectedSource.current = false;
        isPlaybackActiveRef.current = false;
        setError(null);
        setLoading(true);
        setDirectStreamNotice(false);

        // Normalize series season/episode numbers (ensure minimum of 1 for series)
        const isSeries = mediaType === 'series' || mediaType === 'tv';
        const sNum = isSeries ? (season || 1) : null;
        const eNum = isSeries ? (episode || 1) : null;

        // STEP 1: Instant 0ms Client Synthesis (Video starts immediately)
        const instantPool = getInstantClientSources(mediaId, mediaType, sNum, eNum);
        setSources(instantPool);
        setCurrentSourceIndex(0);
        activeServerIdRef.current = instantPool[0]?.serverId;

        // STEP 2: Concurrently Race All Servers (Evaluates live ping in background)
        raceAllSources(instantPool).then(rankedPool => {
            if (!isMounted) return;

            if (rankedPool.length > 0) {
                // If user hasn't actively started watching yet, we can safely pick the fastest winner
                if (!isPlaybackActiveRef.current && !hasManuallySelectedSource.current) {
                    setSources(rankedPool);
                    setCurrentSourceIndex(0);
                    activeServerIdRef.current = rankedPool[0].serverId;
                    const fastest = rankedPool[0];
                    if (fastest.latency) {
                        setSwitchNotice(`Optimized: Connected to nearest server (${fastest.serverName} • ${fastest.latency}ms)`);
                        setTimeout(() => setSwitchNotice(null), 3000);
                    }
                } else {
                    // User IS ALREADY WATCHING: Update latencies on buttons WITHOUT restarting the video!
                    setSources(prevSources => {
                        const updated = prevSources.map(s => {
                            const match = rankedPool.find(r => r.serverId === s.serverId);
                            return match ? { ...s, latency: match.latency, effectiveScore: match.effectiveScore } : s;
                        });
                        return updated;
                    });
                }
            }
        }).catch(err => {
            console.warn('[VideoPlayer] Racing non-critical failure:', err);
        });

        // STEP 3: Query Backend for Direct Scraped HLS Streams (If backend is awake)
        const params = new URLSearchParams({
            type: mediaType,
            ...(sNum && { season: sNum }),
            ...(eNum && { episode: eNum })
        });

        robustFetch(`/sources/${mediaId}?${params}`)
            .then(res => res.json())
            .then(data => {
                if (!isMounted) return;
                if (data.success && data.data?.sources?.length > 0) {
                    const hlsDirectStreams = data.data.sources.filter(s => s.hls_url || s.type === 'hls');

                    if (hlsDirectStreams.length > 0) {
                        console.log(`[VideoPlayer] ⚡ Found ${hlsDirectStreams.length} direct HLS stream(s) from backend.`);
                        // If user hasn't loaded yet, prepend HLS stream
                        if (!isPlaybackActiveRef.current && !hasManuallySelectedSource.current) {
                            setSources(prev => [...hlsDirectStreams, ...prev]);
                            setCurrentSourceIndex(0);
                            activeServerIdRef.current = hlsDirectStreams[0].serverId;
                        } else {
                            // User is already streaming embed smoothly; notify that HD Direct stream is ready
                            setDirectStreamNotice(true);
                            setSources(prev => [...hlsDirectStreams, ...prev]);
                        }
                    }
                }
            })
            .catch(() => {
                // Background backend is cold/standby — client embed continues without interruption
                console.log('[VideoPlayer] Backend standby — client embed streaming active.');
            });

        return () => {
            isMounted = false;
        };
    }, [mediaId, mediaType, season, episode]);

    const currentSource = sources[currentSourceIndex];

    const handleManualSourceSelect = (index) => {
        hasManuallySelectedSource.current = true;
        switchToServer(index, 'manual');
    };

    const handleRetry = () => {
        clearBackendCache();
        hasManuallySelectedSource.current = false;
        isPlaybackActiveRef.current = false;
        setCurrentSourceIndex(0);
        setError(null);
        setLoading(true);
        const sNum = (mediaType === 'series' || mediaType === 'tv') ? (season || 1) : null;
        const eNum = (mediaType === 'series' || mediaType === 'tv') ? (episode || 1) : null;
        const instantPool = getInstantClientSources(mediaId, mediaType, sNum, eNum);
        setSources(instantPool);
        activeServerIdRef.current = instantPool[0]?.serverId;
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

            {/* Notification Toast for Failover / Speed Optimization */}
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

            {/* Direct HLS Stream Available Notification */}
            {directStreamNotice && (
                <div 
                    onClick={() => handleManualSourceSelect(0)}
                    style={{
                        position: 'absolute',
                        bottom: '1rem',
                        left: '1rem',
                        zIndex: 35,
                        background: 'rgba(0, 230, 118, 0.9)',
                        color: '#000',
                        borderRadius: '20px',
                        padding: '0.4rem 1rem',
                        fontSize: '0.8rem',
                        fontWeight: 700,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.4rem',
                        cursor: 'pointer',
                        boxShadow: '0 4px 15px rgba(0, 230, 118, 0.4)',
                        transition: 'transform 0.2s'
                    }}
                >
                    <Zap size={14} /> Switch to Direct HD Stream (Faster & Ad-Free)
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
                        <span>Instant Delivery & Auto-Failover Active</span>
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
                        const isFast = hasLatency && s.latency < 900;

                        return (
                            <button
                                key={s.serverId || s.url || i}
                                onClick={() => handleManualSourceSelect(i)}
                                title={hasLatency ? `Round-trip ping: ${s.latency}ms` : 'Click to switch server'}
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

            {/* Video Players */}
            {currentSource?.type === 'embed' ? (
                <EmbedPlayer
                    src={currentSource.url}
                    title={currentSource.serverName || currentSource.domain}
                    onLoad={handlePlayerLoaded}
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
                        handlePlayerLoaded();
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
                        onLoadedMetadata={handlePlayerLoaded}
                        onError={() => handleStreamError(currentSource?.serverId, 'MP4_ERROR')}
                    />
                    <PersistentSeekBar videoRef={videoRef} />
                </>
            )}
        </div>
    );
};

export default VideoPlayer;
