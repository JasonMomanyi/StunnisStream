import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import VideoPlayer from '../components/VideoPlayer';
import { contentService } from '../services/contentService';
import { WatchHistoryManager } from '../utils/watchHistory';
import { Play, Calendar, Star } from 'lucide-react';

const Watch = () => {
    const [searchParams] = useSearchParams();
    const contentId = searchParams.get('id');
    const [loading, setLoading] = useState(true);
    const [metadata, setMetadata] = useState(null);
    const [isBrave, setIsBrave] = useState(false);

    // Detect Brave Browser
    useEffect(() => {
        if (navigator.brave && navigator.brave.isBrave) {
            navigator.brave.isBrave().then(result => setIsBrave(result));
        }
    }, []);

    // Keyboard Shortcuts Listener
    useEffect(() => {
        const handleKeyDown = (e) => {
            // Ignore if active element is an input or textarea
            if (['input', 'textarea'].includes(document.activeElement?.tagName?.toLowerCase())) return;

            const video = document.querySelector('video');
            if (!video) return;

            switch (e.key.toLowerCase()) {
                case ' ':
                    e.preventDefault();
                    if (video.paused) video.play();
                    else video.pause();
                    break;
                case 'k':
                    e.preventDefault();
                    video.pause();
                    video.currentTime = 0; // Stop
                    break;
                case 'arrowleft':
                    e.preventDefault();
                    video.currentTime = Math.max(0, video.currentTime - 10);
                    break;
                case 'arrowright':
                    e.preventDefault();
                    video.currentTime = Math.min(video.duration || 0, video.currentTime + 10);
                    break;
                default:
                    break;
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    // Series Specific State
    const [selectedSeasonNumber, setSelectedSeasonNumber] = useState(1);
    const [episodes, setEpisodes] = useState([]);
    const [currentEpisode, setCurrentEpisode] = useState(null); // { number: 1, id: ... }

    // Initial Load: Metadata
    useEffect(() => {
        const loadContent = async () => {
            try {
                setLoading(true);
                const targetId = contentId;
                if (!targetId) return;

                const urlType = searchParams.get('type');
                const details = await contentService.getDetails(targetId, urlType);

                setMetadata(details);

                // Track user history anonymously securely
                WatchHistoryManager.addWatchedItem({
                    id: details.id,
                    title: details.title,
                    type: details.type,
                    poster: details.poster || details.backdrop
                });

                // If Series, load Season 1 Default
                if (details && (details.type === 'series' || details.type === 'tv')) {
                    if (details.seasons && details.seasons.length > 0) {
                        const firstSeason = details.seasons[0].number;
                        setSelectedSeasonNumber(firstSeason);
                        // Fetch episodes for first season
                        const eps = await contentService.getSeasonDetails(details.id, firstSeason);
                        setEpisodes(eps);
                        if (eps.length > 0) setCurrentEpisode(eps[0]);
                    }
                }
            } catch (error) {
                console.error("Failed to load content", error);
            } finally {
                setLoading(false);
            }
        };
        loadContent();
    }, [contentId, searchParams]);

    // Handle Season Change
    const handleSeasonChange = async (seasonNum) => {
        try {
            setSelectedSeasonNumber(seasonNum);
            // Fetch new episodes
            const eps = await contentService.getSeasonDetails(metadata.id, seasonNum);
            setEpisodes(eps);
        } catch (error) {
            console.error('[Watch] Failed to change season:', error);
            // Re-fetch failed or fallback
            setEpisodes([]);
        }
    };

    // Handle Episode Click
    const handleEpisodeClick = (ep) => {
        setCurrentEpisode(ep);
        // Scroll to player
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    if (loading) return <div style={{ height: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center' }}><div className="spinner"></div></div>;
    if (!metadata) return <div style={{ padding: '2rem' }}>Content not found.</div>;

    const isSeries = metadata.type === 'series' || metadata.type === 'tv';

    return (
        <div style={{
            padding: '0',
            minHeight: '100vh',
            display: 'flex',
            flexDirection: 'column',
            background: '#000',
            color: '#fff'
        }}>
            {/* Player Section */}
            <div style={{ width: '100%', maxWidth: '1600px', margin: '0 auto', aspectRatio: '16/9', maxHeight: '85vh', position: 'relative' }}>
                <VideoPlayer
                    key={`${metadata.id}-${isSeries ? selectedSeasonNumber : 'm'}-${isSeries ? (currentEpisode ? currentEpisode.number : 1) : ''}`}
                    mediaId={metadata.id}
                    mediaType={metadata.type}
                    season={isSeries ? selectedSeasonNumber : null}
                    episode={isSeries ? (currentEpisode ? currentEpisode.number : 1) : null}
                />
            </div>

            {/* Keyboard Shortcuts & Tips */}
            <div style={{ maxWidth: '1600px', margin: '0 auto', width: '100%', padding: '1rem 4%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', background: '#050505', borderBottom: '1px solid #111' }}>
                <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center', fontSize: '0.85rem', color: '#888' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <kbd style={{ background: '#222', border: '1px solid #444', borderRadius: '4px', padding: '2px 6px', color: '#fff', fontFamily: 'monospace', fontSize: '0.8rem', boxShadow: '0 2px 0 #111' }}>Space</kbd> Play/Pause
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <kbd style={{ background: '#222', border: '1px solid #444', borderRadius: '4px', padding: '2px 6px', color: '#fff', fontFamily: 'monospace', fontSize: '0.8rem', boxShadow: '0 2px 0 #111' }}>K</kbd> Stop
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <kbd style={{ background: '#222', border: '1px solid #444', borderRadius: '4px', padding: '2px 6px', color: '#fff', fontFamily: 'monospace', fontSize: '0.8rem', boxShadow: '0 2px 0 #111' }}>←</kbd> Seek Back
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <kbd style={{ background: '#222', border: '1px solid #444', borderRadius: '4px', padding: '2px 6px', color: '#fff', fontFamily: 'monospace', fontSize: '0.8rem', boxShadow: '0 2px 0 #111' }}>→</kbd> Seek Forward
                    </span>
                </div>
                
                {!isBrave ? (
                    <div style={{ fontSize: '0.9rem', color: '#ffb86c', display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(255, 184, 108, 0.1)', padding: '0.5rem 1rem', borderRadius: '4px', border: '1px solid rgba(255, 184, 108, 0.2)' }}>
                        <span role="img" aria-label="bulb">💡</span> <strong>Pro tip:</strong> Use Brave Browser for the best viewing experience.
                    </div>
                ) : (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', opacity: 0.6 }} title="Brave Browser Detected">
                        <img src="https://cdn.worldvectorlogo.com/logos/brave.svg" alt="Brave Shield" style={{ width: '16px', height: '16px' }} />
                    </div>
                )}
            </div>

            {/* Info Section */}
            <div style={{ padding: '2rem 4%', maxWidth: '1600px', margin: '0 auto', width: '100%' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '2rem' }}>
                    <div style={{ flex: 1, minWidth: '300px' }}>
                        <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem', fontFamily: 'var(--font-display)' }}>
                            {metadata.title}
                            {isSeries && currentEpisode && (
                                <span style={{ fontSize: '1.5rem', color: 'var(--primary-brand)', marginLeft: '1rem' }}>
                                    S{selectedSeasonNumber}:E{currentEpisode.number} - {currentEpisode.title}
                                </span>
                            )}
                        </h1>
                        <div style={{ display: 'flex', gap: '1rem', color: 'var(--text-secondary)', fontSize: '1rem', marginBottom: '1.5rem', alignItems: 'center' }}>
                            <span style={{ color: 'var(--success)', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                <Star size={16} fill="currentColor" /> {metadata.rating}
                            </span>
                            <span>{metadata.year}</span>
                            <span>{Array.isArray(metadata.genres) ? metadata.genres.join(', ') : (metadata.genres || '')}</span>
                            {isSeries && <span>{metadata.seasons?.length} Seasons</span>}
                        </div>
                        <p style={{ lineHeight: '1.6', color: '#ccc', maxWidth: '800px', marginBottom: '2rem' }}>
                            {metadata.description}
                        </p>
                    </div>
                </div>

                {/* Series: Episodes List (Only for Series/TV) */}
                {isSeries && metadata.seasons && (
                    <div style={{ marginTop: '3rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', marginBottom: '2rem', borderBottom: '1px solid #333', paddingBottom: '1rem' }}>
                            <h3 style={{ margin: 0, fontSize: '1.5rem' }}>Episodes</h3>

                            {/* Season Selector */}
                            <div style={{
                                display: 'flex',
                                gap: '0.8rem',
                                overflowX: 'auto',
                                paddingBottom: '0.5rem',
                                flexWrap: 'nowrap',
                                WebkitOverflowScrolling: 'touch'
                            }}>
                                {metadata.seasons.map((s) => (
                                    <button
                                        key={s.id}
                                        onClick={() => handleSeasonChange(s.number)}
                                        style={{
                                            padding: '0.6rem 1.2rem',
                                            background: selectedSeasonNumber === s.number ? '#00E676' : '#222',
                                            color: selectedSeasonNumber === s.number ? '#000' : '#fff',
                                            border: '1px solid #333',
                                            borderRadius: '6px',
                                            fontSize: '0.95rem',
                                            cursor: 'pointer',
                                            outline: 'none',
                                            whiteSpace: 'nowrap',
                                            fontWeight: selectedSeasonNumber === s.number ? 'bold' : 'normal',
                                            transition: 'all 0.2s ease-in-out'
                                        }}
                                        onFocus={(e) => {
                                            e.currentTarget.style.borderColor = '#00E676';
                                            e.currentTarget.style.boxShadow = '0 0 8px rgba(0, 230, 118, 0.4)';
                                        }}
                                        onBlur={(e) => {
                                            e.currentTarget.style.borderColor = '#333';
                                            e.currentTarget.style.boxShadow = 'none';
                                        }}
                                    >
                                        {s.title} ({s.episode_count} Eps)
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Episodes Grid */}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.5rem' }}>
                            {episodes.map((ep) => (
                                <div key={ep.id} style={{
                                    background: currentEpisode?.id === ep.id ? 'var(--bg-surface-hover)' : 'var(--bg-surface)',
                                    border: currentEpisode?.id === ep.id ? '1px solid var(--primary-brand)' : '1px solid transparent',
                                    borderRadius: 'var(--radius-md)',
                                    overflow: 'hidden',
                                    cursor: 'pointer',
                                    transition: 'transform 0.2s',
                                    display: 'flex',
                                    flexDirection: 'column'
                                }}
                                    onClick={() => handleEpisodeClick(ep)}
                                    onMouseOver={(e) => e.currentTarget.style.transform = 'translateY(-5px)'}
                                    onMouseOut={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                                >
                                    {/* Thumbnail */}
                                    <div style={{ position: 'relative', aspectRatio: '16/9' }}>
                                        <img
                                            src={ep.thumbnail || metadata.backdrop || metadata.poster}
                                            alt={ep.title}
                                            style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.8 }}
                                        />
                                        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.3)' }}>
                                            <div style={{ background: 'rgba(0,0,0,0.6)', padding: '0.8rem', borderRadius: '50%' }}>
                                                <Play size={20} fill="#fff" />
                                            </div>
                                        </div>
                                        <span style={{
                                            position: 'absolute', bottom: '5px', left: '5px',
                                            background: 'rgba(0,0,0,0.7)', padding: '2px 6px',
                                            borderRadius: '4px', fontSize: '0.8rem'
                                        }}>
                                            Episode {ep.number}
                                        </span>
                                    </div>

                                    {/* Details */}
                                    <div style={{ padding: '1rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
                                        <h4 style={{ marginBottom: '0.5rem', color: '#fff', fontSize: '1rem' }}>{ep.title}</h4>
                                        <div style={{ display: 'flex', gap: '0.5rem', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
                                            <Calendar size={14} /> <span>{ep.air_date}</span>
                                        </div>
                                        <p style={{ fontSize: '0.85rem', color: '#aaa', maxHeight: '3em', overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                                            {ep.description}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                        {episodes.length === 0 && (
                            <div style={{ padding: '2rem', textAlign: 'center', color: '#666' }}>No episodes found for this season.</div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Watch;
