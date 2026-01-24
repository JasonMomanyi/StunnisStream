import React, { useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';

const InfiniteGrid = ({ items, onLoadMore, hasMore, loading }) => {
    const observer = useRef();
    const navigate = useNavigate();

    const lastElementRef = useCallback(node => {
        if (loading) return;
        if (observer.current) observer.current.disconnect();

        observer.current = new IntersectionObserver(entries => {
            if (entries[0].isIntersecting && hasMore) {
                onLoadMore();
            }
        });

        if (node) observer.current.observe(node);
    }, [loading, hasMore, onLoadMore]);

    return (
        <div style={{ padding: '0 2rem 4rem' }}>
            <h2 style={{ marginBottom: '1.5rem', marginTop: '2rem' }}>Explore All</h2>
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
                gap: '2rem',
            }}>
                {items.map((item, index) => {
                    const isLast = items.length === index + 1;
                    return (
                        <div
                            key={item.id}
                            ref={isLast ? lastElementRef : null}
                            onClick={() => navigate(`/watch?id=${item.id}`)}
                            style={{
                                cursor: 'pointer',
                                transition: 'all 0.3s ease',
                                position: 'relative'
                            }}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.transform = 'scale(1.05)';
                                e.currentTarget.style.zIndex = 10;
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.transform = 'scale(1)';
                                e.currentTarget.style.zIndex = 1;
                            }}
                        >
                            <div style={{
                                position: 'relative',
                                borderRadius: 'var(--radius-md)',
                                overflow: 'hidden',
                                aspectRatio: '2/3',
                                marginBottom: '0.8rem',
                                boxShadow: '0 4px 6px rgba(0,0,0,0.3)'
                            }}>
                                <img
                                    src={item.poster}
                                    alt={item.title}
                                    style={{
                                        width: '100%',
                                        height: '100%',
                                        objectFit: 'cover'
                                    }}
                                    loading="lazy"
                                />
                                <div style={{
                                    position: 'absolute',
                                    top: '10px',
                                    right: '10px',
                                    background: 'rgba(0,0,0,0.7)',
                                    padding: '2px 6px',
                                    borderRadius: '4px',
                                    color: 'var(--success)',
                                    fontWeight: 'bold',
                                    fontSize: '0.85rem',
                                    backdropFilter: 'blur(4px)'
                                }}>
                                    {item.rating}
                                </div>
                            </div>

                            <h3 style={{
                                fontSize: '1rem',
                                fontWeight: 600,
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                color: 'var(--text-primary)'
                            }}>
                                {item.title}
                            </h3>
                            <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                                {item.year} • {item.type === 'movie' ? 'Movie' : 'Series'}
                            </div>
                        </div>
                    );
                })}
            </div>

            {loading && (
                <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
                    Loading more content...
                </div>
            )}
        </div>
    );
};

export default InfiniteGrid;
