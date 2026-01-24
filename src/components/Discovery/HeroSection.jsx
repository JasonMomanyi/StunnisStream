import React from 'react';
import { Play, Info } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const HeroSection = ({ content }) => {
    const navigate = useNavigate();

    if (!content) return null;

    return (
        <div style={{
            position: 'relative',
            height: '85vh',
            width: '100%',
            marginBottom: '2rem'
        }}>
            {/* Background Image */}
            <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundImage: `url(${content.backdrop})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                filter: 'brightness(0.7)'
            }} />

            {/* Gradient Overlay */}
            <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                background: 'linear-gradient(to top, #000 0%, rgba(0,0,0,0.6) 40%, rgba(0,0,0,0.4) 100%)'
            }} />

            {/* Content */}
            <div style={{
                position: 'absolute',
                bottom: '20%',
                left: '4%',
                maxWidth: '600px',
                color: '#fff',
                zIndex: 10
            }}>
                <h1 style={{
                    fontSize: '4rem',
                    fontWeight: 800,
                    marginBottom: '1rem',
                    fontFamily: 'var(--font-display)',
                    lineHeight: 1.1,
                    textShadow: '0 2px 10px rgba(0,0,0,0.5)'
                }}>
                    {content.title}
                </h1>

                <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', fontSize: '1.1rem', fontWeight: 500 }}>
                    <span style={{ color: 'var(--success)' }}>{content.rating} Match</span>
                    <span>{content.year}</span>
                    <span style={{ border: '1px solid #fff', padding: '0 5px', borderRadius: '3px', fontSize: '0.8rem', display: 'flex', alignItems: 'center' }}>HD</span>
                </div>

                <p style={{
                    fontSize: '1.2rem',
                    marginBottom: '2rem',
                    lineHeight: 1.5,
                    textShadow: '0 1px 4px rgba(0,0,0,0.8)'
                }}>
                    {content.description || "Experience this critically acclaimed masterpiece in stunning 4K resolution on Stunnis Stream."}
                </p>

                <div style={{ display: 'flex', gap: '1rem' }}>
                    <button
                        onClick={() => navigate(`/watch?id=${content.id}&type=${content.type}`)}
                        style={{
                            padding: '0.8rem 2rem',
                            backgroundColor: '#fff',
                            color: '#000',
                            border: 'none',
                            borderRadius: 'var(--radius-sm)',
                            fontSize: '1.1rem',
                            fontWeight: 700,
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            cursor: 'pointer',
                            transition: 'transform 0.2s'
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
                        onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
                    >
                        <Play fill="#000" size={24} /> Play
                    </button>

                    <button style={{
                        padding: '0.8rem 2rem',
                        backgroundColor: 'rgba(109, 109, 110, 0.7)',
                        color: '#fff',
                        border: 'none',
                        borderRadius: 'var(--radius-sm)',
                        fontSize: '1.1rem',
                        fontWeight: 600,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        backdropFilter: 'blur(4px)',
                        cursor: 'pointer',
                        transition: 'background 0.2s'
                    }}
                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(109, 109, 110, 0.9)'}
                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'rgba(109, 109, 110, 0.7)'}
                    >
                        <Info size={24} /> More Info
                    </button>
                </div>
            </div>
        </div>
    );
};

export default HeroSection;
