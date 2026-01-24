import React, { useState, useEffect } from 'react';
import { Search as SearchIcon, X } from 'lucide-react';

const SearchInput = ({ onSearch, initialQuery = '' }) => {
    const [query, setQuery] = useState(initialQuery);

    // Update local state if parent prop changes
    useEffect(() => {
        setQuery(initialQuery);
    }, [initialQuery]);

    const handleChange = (e) => {
        const val = e.target.value;
        setQuery(val);
        onSearch(val); // Pass up immediately, let parent handle debounce if needed or debounce here.
        // In this architecture, parent page has debounce logic in useEffect, so we pass raw.
    };

    return (
        <div style={{
            position: 'relative',
            maxWidth: '600px',
            margin: '0 auto 2rem',
            width: '100%'
        }}>
            <div style={{
                position: 'absolute',
                left: '1rem',
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--text-secondary)'
            }}>
                <SearchIcon size={20} />
            </div>

            <input
                type="text"
                value={query}
                onChange={handleChange}
                placeholder="Search for movies, series, genres..."
                style={{
                    width: '100%',
                    padding: '1rem 1rem 1rem 3rem',
                    backgroundColor: 'rgba(255,255,255,0.08)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: 'var(--radius-lg)',
                    color: 'var(--text-primary)',
                    fontSize: '1.1rem',
                    outline: 'none',
                    transition: 'all 0.2s',
                    backdropFilter: 'blur(10px)'
                }}
                onFocus={(e) => {
                    e.target.style.backgroundColor = 'rgba(255,255,255,0.12)';
                    e.target.style.borderColor = 'var(--primary-glow)';
                    e.target.style.boxShadow = '0 0 20px rgba(0, 240, 255, 0.15)';
                }}
                onBlur={(e) => {
                    e.target.style.backgroundColor = 'rgba(255,255,255,0.08)';
                    e.target.style.borderColor = 'rgba(255,255,255,0.1)';
                    e.target.style.boxShadow = 'none';
                }}
            />

            {query && (
                <button
                    onClick={() => {
                        setQuery('');
                        onSearch('');
                    }}
                    style={{
                        position: 'absolute',
                        right: '1rem',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        color: 'var(--text-secondary)',
                        padding: '0.2rem',
                        background: 'transparent',
                        border: 'none',
                        cursor: 'pointer'
                    }}
                >
                    <X size={20} />
                </button>
            )}
        </div>
    );
};

export default SearchInput;
