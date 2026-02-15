import React, { useEffect, useRef, useState } from 'react';
import Hls from 'hls.js';

const VideoPlayer = ({ mediaId, mediaType = 'movie', season, episode }) => {
    const videoRef = useRef(null);
    const hlsRef = useRef(null);

    // Source Selection State
    const [sources, setSources] = useState([]);
    const [currentSourceIndex, setCurrentSourceIndex] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [retryCount, setRetryCount] = useState(0);

    const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/streaming';
    const MAX_RETRIES = 3;

    // Fetch available sources
    useEffect(() => {
        fetchSources();
    }, [mediaId, mediaType, season, episode]);

    const fetchSources = async () => {
        try {
            setLoading(true);
            setError(null);

            const params = new URLSearchParams({
                type: mediaType,
                ...(season && { season }),
                ...(episode && { episode })
            });

            console.log(`[VideoPlayer] Fetching sources for ${mediaId}...`);
            const response = await fetch(`${API_BASE}/sources/${mediaId}?${params}`);
            const data = await response.json();

            if (data.success && data.data.sources.length > 0) {
                setSources(data.data.sources);
                setCurrentSourceIndex(0);
                // Do NOT auto-load here, let the effect or render handle it? 
                // Better to load state, but we need to trigger playback.
                // We can just rely on state.
            } else {
                setError('No streaming sources available for this title.');
                setLoading(false);
            }
        } catch (err) {
            console.error('Error fetching sources:', err);
            setError('Failed to connect to Streaming Server.');
            setLoading(false);
        }
    };

    const currentSource = sources[currentSourceIndex];

    // Effect to load source when it changes
    useEffect(() => {
        if (sources.length > 0 && currentSource) {
            loadSource(currentSource);
        }
    }, [currentSource, sources]);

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
        if (!video) return;

        const proxyUrl = `${API_BASE}/stream/${source.serverId}/${mediaId}?url=${encodeURIComponent(source.url)}`;

        if (source.type === 'hls') {
            if (Hls.isSupported()) {
                const hls = new Hls();
                hlsRef.current = hls;
                hls.loadSource(proxyUrl);
                hls.attachMedia(video);
                hls.on(Hls.Events.MANIFEST_PARSED, () => {
                    setLoading(false);
                    video.play().catch(e => console.log('Autoplay prevented'));
                });
                hls.on(Hls.Events.ERROR, (event, data) => {
                    if (data.fatal) handleStreamError(source.serverId, data.type);
                });
            } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
                video.src = proxyUrl;
                video.addEventListener('loadedmetadata', () => {
                    setLoading(false);
                    video.play();
                });
                video.addEventListener('error', () => handleStreamError(source.serverId, 'NATIVE_ERROR'));
            }
        } else {
            // Direct MP4
            video.src = proxyUrl;
            video.addEventListener('loadedmetadata', () => {
                setLoading(false);
                video.play();
            });
            video.addEventListener('error', () => handleStreamError(source.serverId, 'MP4_ERROR'));
        }
    };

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
                    <div className="spinner"></div>
                    <p style={{ marginTop: '1rem', color: '#ccc' }}>Connecting to Server...</p>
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
            ) : (
                <video
                    ref={videoRef}
                    controls
                    className="video-player"
                    playsInline
                    style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                />
            )}
        </div>
    );
};

export default VideoPlayer;
