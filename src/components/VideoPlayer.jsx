import React, { useEffect, useRef, useState } from 'react';
import Hls from 'hls.js';
import ArtPlayerComponent from './Player/ArtPlayer';
import PersistentSeekBar from './Player/PersistentSeekBar';
import { pickFastestSource } from '../utils/race';
import { robustFetch, clearBackendCache } from '../utils/config';

const VideoPlayer = ({ mediaId, mediaType = 'movie', season, episode }) => {
    const videoRef = useRef(null);
    const hlsRef = useRef(null);

    // Source Selection State
    const [sources, setSources] = useState([]);
    const [currentSourceIndex, setCurrentSourceIndex] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [statusMessage, setStatusMessage] = useState('Connecting to server...');

    const fetchSources = async () => {
        try {
            setLoading(true);
            setError(null);
            setStatusMessage('Connecting to server...');

            const params = new URLSearchParams({
                type: mediaType,
                ...(season && { season }),
                ...(episode && { episode })
            });

            console.log(`[VideoPlayer] Fetching sources for ${mediaId}...`);
            setStatusMessage('Fetching stream sources...');
            const response = await robustFetch(`/sources/${mediaId}?${params}`);
            const data = await response.json();

            if (data.success && data.data?.sources?.length > 0) {
                // RACE THE SERVERS TO FIND THE BEST ONE
                try {
                    setStatusMessage('Racing servers for best quality...');
                    const bestSource = await pickFastestSource(data.data.sources);
                    
                    const otherSources = data.data.sources.filter(s => s !== bestSource);
                    setSources([bestSource, ...otherSources]);
                    setCurrentSourceIndex(0);
                } catch (raceErr) {
                    console.warn('[VideoPlayer] Racing failed, using priority order.', raceErr);
                    setSources(data.data.sources);
                    setCurrentSourceIndex(0);
                }
            } else {
                const errorMsg = data.error || 'No streaming sources available for this title.';
                console.warn('[VideoPlayer] API returned error or empty sources:', errorMsg);
                setError(errorMsg);
                setLoading(false);
            }
        } catch (err) {
            console.error('Error fetching sources:', err);
            setError('Failed to connect to streaming server. Please try again.');
            setLoading(false);
        }
    };

    // Retry handler — clears backend cache so re-probe happens
    const handleRetry = () => {
        clearBackendCache();       // Force re-probe of all backends
        setSources([]);
        setCurrentSourceIndex(0);
        fetchSources();
    };

    // Fetch available sources
    useEffect(() => {
        fetchSources();
    }, [mediaId, mediaType, season, episode]);

    const currentSource = sources[currentSourceIndex];

    const loadSource = (source) => {
        setLoading(true);
        console.log(`[VideoPlayer] Loading source: ${source.serverName || source.domain} (${source.type})`);

        // Reset HLS
        if (hlsRef.current) {
            hlsRef.current.destroy();
            hlsRef.current = null;
        }

        if (source.type === 'embed') {
            setTimeout(() => setLoading(false), 500);
            return;
        }

        if (source.type === 'hls') {
            // Handled by ArtPlayer in the render block
            setLoading(false);
            return;
        }

        // Direct MP4
        const video = videoRef.current;
        if (!video) return;
        video.src = source.url;
        video.addEventListener('loadedmetadata', () => {
            setLoading(false);
            video.play().catch(() => console.log('Autoplay prevented'));
        }, { once: true });
        video.addEventListener('error', () => handleStreamError(source.serverId, 'MP4_ERROR'), { once: true });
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
            setError('All content servers failed. Please try again.');
            setLoading(false);
        }
    };

    return (
        <div className="video-player-container" style={{ width: '100%', height: '100%', position: 'relative', background: '#000' }}>

            {/* Loading Overlay */}
            {loading && (
                <div style={{
                    position: 'absolute', inset: 0, zIndex: 10,
                    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                    background: 'rgba(0,0,0,0.8)', color: 'white'
                }}>
                    <div className="spinner" style={{ width: '40px', height: '40px', border: '4px solid rgba(255,255,255,0.3)', borderTop: '4px solid #00E676', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
                    <p style={{ marginTop: '1rem', color: '#ccc', fontWeight: '500' }}>
                        {statusMessage}
                    </p>
                </div>
            )}

            {/* Error Overlay */}
            {error && !loading && (
                <div style={{
                    position: 'absolute', inset: 0, zIndex: 20,
                    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                    background: 'rgba(0,0,0,0.9)', color: 'var(--error)'
                }}>
                    <h3>Playback Failed</h3>
                    <p style={{ maxWidth: '400px', textAlign: 'center', marginTop: '0.5rem', color: '#ccc' }}>{error}</p>
                    <button 
                        onClick={handleRetry} 
                        style={{ 
                            marginTop: '1rem', padding: '0.6rem 1.5rem', 
                            background: '#00E676', color: '#000', border: 'none', 
                            borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer',
                            fontSize: '0.95rem'
                        }}
                    >
                        Retry
                    </button>
                </div>
            )}

            {/* Source Selector */}
            {sources.length > 1 && !error && (
                <div style={{ position: 'absolute', top: '1rem', right: '1rem', zIndex: 30, display: 'flex', gap: '0.5rem', flexWrap: 'wrap', justifyContent: 'flex-end', maxWidth: '80%' }}>
                    {sources.map((s, i) => (
                        <button
                            key={s.serverId || s.domain || i}
                            onClick={() => setCurrentSourceIndex(i)}
                            style={{
                                background: currentSourceIndex === i ? '#00E676' : 'rgba(0,0,0,0.7)',
                                color: currentSourceIndex === i ? '#000' : '#fff',
                                border: '1px solid',
                                borderColor: currentSourceIndex === i ? '#00E676' : '#444',
                                padding: '0.4rem 0.8rem',
                                borderRadius: '4px',
                                fontSize: '0.85rem',
                                cursor: 'pointer',
                                fontWeight: currentSourceIndex === i ? 'bold' : 'normal',
                                transition: 'all 0.2s',
                                outline: 'none'
                            }}
                            onFocus={(e) => {
                                e.currentTarget.style.borderColor = '#00E676';
                                e.currentTarget.style.boxShadow = '0 0 8px rgba(0, 230, 118, 0.5)';
                            }}
                            onBlur={(e) => {
                                e.currentTarget.style.borderColor = currentSourceIndex === i ? '#00E676' : '#444';
                                e.currentTarget.style.boxShadow = 'none';
                            }}
                        >
                            {s.serverName || s.domain}
                        </button>
                    ))}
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
                <ArtPlayerComponent
                    option={{
                        url: currentSource.hls_url || currentSource.url,
                        title: currentSource.serverName || currentSource.domain,
                        poster: currentSource.poster || '',
                    }}
                    getInstance={(art) => {
                        art.on('error', () => handleStreamError(currentSource?.serverId, 'PLAYER_ERROR'));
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
                    />
                    <PersistentSeekBar videoRef={videoRef} />
                </>
            )}
        </div>
    );
};

export default VideoPlayer;
