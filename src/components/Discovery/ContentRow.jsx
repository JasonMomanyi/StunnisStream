import React, { useRef } from 'react';
import { ChevronRight, ChevronLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const ContentRow = ({ title, items = [] }) => {
    const rowRef = useRef(null);
    const navigate = useNavigate();

    const scroll = (direction) => {
        if (rowRef.current) {
            const { current } = rowRef;
            const scrollAmount = direction === 'left' ? -window.innerWidth / 2 : window.innerWidth / 2;
            current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
        }
    };

    return (
        <div style={{ padding: '0 0 2rem 4%', position: 'relative', zIndex: 10 }}>
            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'end',
                paddingRight: '4%'
            }}>
                <h2 style={{
                    fontSize: '1.4rem',
                    fontWeight: 600,
                    marginBottom: '1rem',
                    color: '#e5e5e5'
                }}>
                    {title}
                </h2>
            </div>

            <div style={{ position: 'relative', group: 'row-container' }}>
                {/* Scroll Controls */}
                <button
                    onClick={() => scroll('left')}
                    style={{
                        position: 'absolute', left: 0, top: 0, bottom: 0, width: '3rem',
                        background: 'rgba(0,0,0,0.5)', border: 'none', zIndex: 20,
                        cursor: 'pointer', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
                        opacity: 0, transition: 'opacity 0.2s'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.opacity = 1}
                    onMouseLeave={(e) => e.currentTarget.style.opacity = 0}
                >
                    <ChevronLeft size={30} />
                </button>

                {/* Items Container */}
                <div
                    ref={rowRef}
                    style={{
                        display: 'flex',
                        gap: '0.5rem',
                        overflowX: 'scroll',
                        paddingBottom: '2rem',
                        scrollBehavior: 'smooth',
                        scrollbarWidth: 'none', // Firefox
                        msOverflowStyle: 'none', // IE/Edge
                    }}
                    className="hide-scrollbar"
                >
                    {items.map((item) => (
                        <div
                            key={item.id}
                            onClick={() => navigate(`/watch?id=${item.id}&type=${item.type}`)}
                            style={{
                                flex: '0 0 200px',
                                aspectRatio: '2/3',
                                position: 'relative',
                                cursor: 'pointer',
                                transition: 'transform 0.3s ease',
                                borderRadius: '4px',
                                overflow: 'hidden'
                            }}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.transform = 'scale(1.05)';
                                e.currentTarget.style.zIndex = 10;
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.transform = 'scale(1)';
                                e.currentTarget.style.zIndex = 0;
                            }}
                        >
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

                            {/* Fallback title if image fails or for access */}
                            <div style={{
                                position: 'absolute', bottom: 0, left: 0, right: 0,
                                padding: '2rem 0.5rem 0.5rem',
                                background: 'linear-gradient(to top, rgba(0,0,0,0.9), transparent)',
                                opacity: 0,
                                transition: 'opacity 0.2s',
                            }}
                                onMouseEnter={(e) => e.currentTarget.style.opacity = 1}
                            >
                                <p style={{ fontSize: '0.9rem', fontWeight: 600 }}>{item.title}</p>
                            </div>
                        </div>
                    ))}
                </div>

                <button
                    onClick={() => scroll('right')}
                    style={{
                        position: 'absolute', right: 0, top: 0, bottom: 0, width: '3rem',
                        background: 'rgba(0,0,0,0.5)', border: 'none', zIndex: 20,
                        cursor: 'pointer', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
                        opacity: 0, transition: 'opacity 0.2s'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.opacity = 1}
                    onMouseLeave={(e) => e.currentTarget.style.opacity = 0}
                >
                    <ChevronRight size={30} />
                </button>
            </div>
        </div>
    );
};

export default ContentRow;
