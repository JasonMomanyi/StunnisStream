import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { WatchHistoryManager } from '../../utils/watchHistory';
import { Sparkles, Play } from 'lucide-react';
import { contentService } from '../../services/contentService';

const AIRecommendationRow = () => {
    const navigate = useNavigate();
    const [recommendations, setRecommendations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // AI requires optional Login status
    const isLoggedIn = !!localStorage.getItem('google_user');
    const watchHistory = WatchHistoryManager.getHistory();

    const fetchAIRecommendations = async () => {
        try {
            setLoading(true);
            const history = watchHistory;
            if (history.length === 0) {
                setLoading(false);
                return; // Nothing to recommend off of
            }

            const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/streaming';
            const aiEndpoint = API_BASE.replace('/streaming', '/ai/recommendations'); // Quick remap

            const response = await fetch(aiEndpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ history })
            });

            const data = await response.json();

            if (data.success && data.data && data.data.length > 0) {
                // We got 6 specific titles from Gemini! Time to resolve them to TMDB IDs and images
                const stringTitles = data.data;
                const tmdbNodes = [];

                for (const title of stringTitles) {
                    // Call the free TMDB search endpoint through our existing contentService
                    const results = await contentService.search(title);
                    if (results && results.length > 0) {
                        // Just take the #1 closest result to display
                        tmdbNodes.push(results[0]);
                    }
                }
                setRecommendations(tmdbNodes.slice(0, 6)); // Ensure we max at 6
            } else {
                setError(data.error || 'AI Failed to compute preferences.');
            }
        } catch (err) {
            console.error('[AI Recommendation Engine]', err);
            setError('Could not connect to Stunnis AI Layer.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (isLoggedIn && watchHistory.length > 0) {
            fetchAIRecommendations();
        } else {
            setLoading(false);
        }
    }, []);

    // If User not logged in or hasn't watched anything yet
    if (!isLoggedIn || watchHistory.length === 0) return null;
    if (loading) return null; // Or a sleek skeleton loader

    if (error) {
        return <div style={{ color: 'var(--text-secondary)', padding: '1rem', fontStyle: 'italic' }}>⚠️ {error}</div>;
    }

    if (recommendations.length === 0) return null;

    return (
        <div className="content-row" style={{ marginTop: '2rem', marginBottom: '2rem' }}>
            <h2 style={{
                color: '#fff',
                fontSize: '1.5rem',
                marginBottom: '1rem',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                textShadow: '0 0 10px rgba(0, 212, 255, 0.5)'
            }}>
                <Sparkles size={24} color="var(--primary-brand, #00d4ff)" />
                AI Recommended For You
            </h2>

            <div className="row-posters" style={{ display: 'flex', gap: '1rem', overflowX: 'auto', paddingBottom: '1rem' }}>
                {recommendations.map(media => {
                    const posterUrl = media.poster || media.backdrop; // Fallback

                    return (
                        <div
                            key={media.id}
                            className="poster-card"
                            onClick={() => navigate(`/watch?id=${media.id}&type=${media.type || 'movie'}`)}
                            style={{
                                flex: '0 0 auto',
                                width: '200px',
                                background: '#111',
                                borderRadius: 'var(--radius-md)',
                                overflow: 'hidden',
                                cursor: 'pointer',
                                transition: 'all 0.3s ease',
                                position: 'relative',
                                border: '1px solid rgba(0, 212, 255, 0.2)',
                                boxShadow: '0 4px 15px rgba(0, 212, 255, 0.1)'
                            }}
                            onMouseOver={(e) => {
                                e.currentTarget.style.transform = 'scale(1.05)';
                                e.currentTarget.style.borderColor = 'rgba(0, 212, 255, 0.8)';
                            }}
                            onMouseOut={(e) => {
                                e.currentTarget.style.transform = 'scale(1)';
                                e.currentTarget.style.borderColor = 'rgba(0, 212, 255, 0.2)';
                            }}
                        >
                            <div style={{ position: 'relative', aspectRatio: '2/3', background: '#222' }}>
                                {posterUrl ? (
                                    <img
                                        src={posterUrl}
                                        alt={media.title}
                                        loading="lazy"
                                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                    />
                                ) : (
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#666', padding: '1rem', textAlign: 'center' }}>
                                        {media.title}
                                    </div>
                                )}
                                <div className="poster-overlay" style={{
                                    position: 'absolute', inset: 0,
                                    background: 'rgba(0,0,0,0.5)', display: 'flex',
                                    alignItems: 'center', justifyContent: 'center', opacity: 0,
                                    transition: 'opacity 0.2s'
                                }}>
                                    <div style={{
                                        background: 'var(--primary-brand, #00d4ff)', borderRadius: '50%',
                                        width: '40px', height: '40px', display: 'flex',
                                        alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 10px #00d4ff'
                                    }}>
                                        <Play size={20} color="#000" style={{ transform: 'translateX(2px)' }} />
                                    </div>
                                </div>
                            </div>
                            <div style={{ padding: '0.8rem' }}>
                                <h3 style={{
                                    color: '#fff', fontSize: '1rem', margin: '0 0 0.25rem 0',
                                    whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'
                                }}>
                                    {media.title}
                                </h3>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default AIRecommendationRow;
