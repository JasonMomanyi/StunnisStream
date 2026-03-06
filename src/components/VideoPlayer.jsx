import React, { useEffect, useRef, useState } from 'react';
import Hls from 'hls.js';
import SwarmPlayer from './Player/SwarmPlayer';
import PersistentSeekBar from './Player/PersistentSeekBar';
import { robustFetch, resolveBackend, pollBackendReadiness } from '../utils/config';

const VideoPlayer = ({ mediaId, mediaType = 'movie', season, episode }) => {
    const videoRef = useRef(null);
    const hlsRef = useRef(null);

    // Source Selection State
    const [sources, setSources] = useState([]);
    const [currentSourceIndex, setCurrentSourceIndex] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Backend Readiness State Machine: UNKNOWN, WARMING, READY, FAILED
    const [kernelState, setKernelState] = useState('UNKNOWN');
    const [warmupTimeElapsed, setWarmupTimeElapsed] = useState(0);

    const MAX_RETRIES = 3;

    const fetchSources = async () => {
        try {
            setLoading(true);
            setError(null);

            // --- COLD START GUARD ---
            if (kernelState !== 'READY') {
                const backend = await resolveBackend();
                if (!backend.warm) {
                    setKernelState('WARMING');
                    try {
                        await pollBackendReadiness(backend.url, (elapsed) => {
                            setWarmupTimeElapsed(elapsed);
                        });
                        setKernelState('READY');
                    } catch (e) {
                        setKernelState('FAILED');
                        setError('Backend failed to wake up. Please try again later. (Error 504)');
                        setLoading(false);
                        return; // Stop execution
                    }
                } else {
                    setKernelState('READY');
                }
            }
            // --- END GUARD ---

            const params = new URLSearchParams({
                type: mediaType,
                ...(season && { season }),
                ...(episode && { episode })
            });

            console.log(`[VideoPlayer] Fetching sources for ${mediaId}...`);
            const response = await robustFetch(`/sources/${mediaId}?${params}`);
            const data = await response.json();

            if (data.success && data.data?.sources?.length > 0) {
                setSources(data.data.sources);
                setCurrentSourceIndex(0);
            } else {
                const errorMsg = data.error || 'No streaming sources available for this title.';
                console.warn('[VideoPlayer] API returned error or empty sources:', errorMsg);
                setError(errorMsg);
                setLoading(false);
            }
        } catch (err) {
            console.error('Error fetching sources:', err);
            setError('Failed to connect to Streaming Server.');
            setLoading(false);
        }
    };

    // Fetch available sources
    useEffect(() => {
        fetchSources();
    }, [mediaId, mediaType, season, episode]);

    const currentSource = sources[currentSourceIndex];

    const loadSource = (source) => {
        setLoading(true);
        console.log(`[VideoPlayer] Loading source: ${source.serverName} (${source.type})`);

        // Reset HLS
        if (hlsRef.current) {
            hlsRef.current.destroy();
            hlsRef.current = null;
        }

        if (source.type === 'embed') {
            // Embed/Iframe Handling
            // We just set loading false, the iframe will load
            // setTimeout to simulate load / or wait for onLoad
            // For iframes, we can't easily detect error, so we assume success.
            setTimeout(() => setLoading(false), 500);
            return;
        }

        // HLS / Proxy Handling
        const video = videoRef.current;
        if (!video && source.type !== 'hls') return; // SwarmPlayer has its own ref

        const proxyUrl = source.url; // url already resolved by backend via getStreamingSources or proxy backend

        if (source.type === 'hls') {
            // Handled by SwarmPlayer in return block
            setLoading(false);
            return;
        } else {
            // Direct MP4
            if (!video) return;
            video.src = proxyUrl;
            video.addEventListener('loadedmetadata', () => {
                setLoading(false);
                video.play().catch(() => console.log('Autoplay prevented'));
            });
            video.addEventListener('error', () => handleStreamError(source.serverId, 'MP4_ERROR'));
        }
    };

    // Effect to load source when it changes
    useEffect(() => {
        if (sources.length > 0 && currentSource) {
            loadSource(currentSource);
        }
    }, [currentSource, sources]);

    const handleStreamError = (serverId, errorType) => {
        console.warn(`[VideoPlayer] Stream error on ${serverId}:`, errorType);
        if (currentSourceIndex < sources.length - 1) {
            setCurrentSourceIndex(prev => prev + 1);
        } else {
            setError('System Error: All content servers failed.');
            setLoading(false);
        }
    };

    return (
        <div className="video-player-container" style={{ width: '100%', height: '100%', position: 'relative', background: '#000' }}>

            {/* Overlay UI */}
            {loading && (
                <div style={{
                    position: 'absolute', inset: 0, zIndex: 10,
                    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                    background: 'rgba(0,0,0,0.8)', color: 'white'
                }}>
                    <div className="spinner" style={{ width: '40px', height: '40px', border: '4px solid rgba(255,255,255,0.3)', borderTop: '4px solid #00E676', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
                    <p style={{ marginTop: '1rem', color: '#ccc', fontWeight: '500' }}>
                        {kernelState === 'WARMING' 
                            ? `Booting Backup Server... ${Math.round(warmupTimeElapsed / 1000)}s / 55s`
                            : 'Connecting to Server...'}
                    </p>
                    {kernelState === 'WARMING' && (
                        <p style={{ marginTop: '0.5rem', fontSize: '0.85rem', color: '#888', maxWidth: '300px', textAlign: 'center' }}>
                            Our primary streams are busy. We're spinning up the backup servers for you. This usually takes ~45 seconds.
                        </p>
                    )}
                </div>
            )}

            {error && !loading && (
                <div style={{
                    position: 'absolute', inset: 0, zIndex: 20,
                    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                    background: 'rgba(0,0,0,0.9)', color: 'var(--error)'
                }}>
                    <h3>Playback Failed</h3>
                    <p>{error}</p>
                    <button onClick={fetchSources} style={{ marginTop: '1rem', padding: '0.5rem 1rem' }}>Retry</button>
                </div>
            )}

            {/* Source Selector */}
            {sources.length > 1 && !error && (
                <div style={{ position: 'absolute', top: '1rem', right: '1rem', zIndex: 30 }}>
                    <select
                        value={currentSourceIndex}
                        onChange={(e) => setCurrentSourceIndex(Number(e.target.value))}
                        style={{ background: 'rgba(0,0,0,0.7)', color: '#fff', border: 'none', padding: '0.5rem' }}
                    >
                        {sources.map((s, i) => (
                            <option key={s.serverId} value={i}>{s.serverName}</option>
                        ))}
                    </select>
                </div>
            )}

            {/* Players */}
            {currentSource?.type === 'embed' ? (
                <iframe
                    src={currentSource.url}
                    style={{ width: '100%', height: '100%', border: 'none' }}
                    allowFullScreen
                    onLoad={() => setLoading(false)}
                />
            ) : currentSource?.type === 'hls' ? (
                <SwarmPlayer
                    streamUrl={currentSource.url}
                    onPlaybackError={(err) => handleStreamError(currentSource?.serverId, err)}
                />
            ) : (
                <>
                    <video
                        ref={videoRef}
                        controls
                        className="video-player"
                        playsInline
                        style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                    />
                    <PersistentSeekBar videoRef={videoRef} />
                </>
            )}
        </div>
    );
};

export default VideoPlayer;
