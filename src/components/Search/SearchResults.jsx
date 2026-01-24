import React from 'react';
import { useNavigate } from 'react-router-dom';

const SearchResults = ({ results }) => {
    const navigate = useNavigate();

    if (!results || results.length === 0) {
        return (
            <div style={{ textAlign: 'center', color: 'var(--text-secondary)', marginTop: '3rem' }}>
                <p>No results found.</p>
            </div>
        );
    }

    return (
        <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
            gap: '2rem',
            padding: '1rem'
        }}>
            {results.map(item => (
                <div
                    key={item.id}
                    onClick={() => navigate(`/watch?id=${item.id}&type=${item.type}`)}
                    style={{
                        cursor: 'pointer',
                        transition: 'transform 0.2s',
                        position: 'relative'
                    }}
                    onMouseOver={(e) => e.currentTarget.style.transform = 'translateY(-5px)'}
                    onMouseOut={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                >
                    <div style={{
                        position: 'relative',
                        borderRadius: 'var(--radius-md)',
                        overflow: 'hidden',
                        marginBottom: '0.5rem',
                        aspectRatio: '2/3'
                    }}>
                        <img
                            src={item.poster || item.backdrop}
                            alt={item.title}
                            style={{
                                width: '100%',
                                height: '100%',
                                objectFit: 'cover'
                            }}
                        />
                    </div>

                    <h3 style={{
                        fontSize: '1rem',
                        fontWeight: 600,
                        color: 'var(--text-primary)',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis'
                    }}>
                        {item.title}
                    </h3>
                    <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontSize: '0.85rem',
                        color: 'var(--text-secondary)'
                    }}>
                        <span>{item.year || 'N/A'}</span>
                        <span style={{ color: 'var(--success)' }}>{item.rating ? item.rating : ''}</span>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default SearchResults;
