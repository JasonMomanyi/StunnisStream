import React, { useState, useEffect } from 'react';
import SearchInput from '../components/Search/SearchInput';
import SearchResults from '../components/Search/SearchResults';
import { contentService } from '../services/contentService';
import { useSearchParams } from 'react-router-dom';

const Search = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const initialQuery = searchParams.get('q') || '';

    const [searchQuery, setSearchQuery] = useState(initialQuery);
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(false);

    // Sync state with URL param if needed, otherwise just local state is fine 
    // but URL is better for sharing. For now, keeping simple state sync.

    useEffect(() => {
        const fetchResults = async () => {
            if (!searchQuery.trim()) {
                setResults([]);
                return;
            }

            setLoading(true);
            try {
                // If query matches a genre, we could filter specifically or just use text search
                // The service handles both text and genre match
                const data = await contentService.searchContent(searchQuery);
                setResults(data);
            } catch (error) {
                console.error("Search failed", error);
            } finally {
                setLoading(false);
            }
        };

        const timeoutId = setTimeout(() => {
            fetchResults();
        }, 300); // 300ms delay to avoid rapid calls if not using the input's own debounce

        return () => clearTimeout(timeoutId);
    }, [searchQuery]);


    const handleSearch = (q) => {
        setSearchQuery(q);
        // Optional: Update URL
        // setSearchParams({ q });
    };

    return (
        <div style={{ padding: '2rem', minHeight: '100vh', maxWidth: '1400px', margin: '0 auto', paddingTop: '6rem' }}>
            <h1 style={{
                marginBottom: '2rem',
                textAlign: 'center',
                background: 'linear-gradient(to right, #00f0ff, #00ff9d)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                fontFamily: 'var(--font-display)',
                fontSize: '2.5rem'
            }}>
                Discovery
            </h1>

            <SearchInput onSearch={handleSearch} initialQuery={searchQuery} />

            {/* Genre Chips */}
            <div style={{ display: 'flex', gap: '0.8rem', flexWrap: 'wrap', justifyContent: 'center', marginBottom: '3rem' }}>
                {['Action', 'Sci-Fi', 'Animation', 'Drama', 'Adventure', 'Comedy'].map(genre => (
                    <button
                        key={genre}
                        onClick={() => handleSearch(genre)}
                        style={{
                            padding: '0.6rem 1.4rem',
                            backgroundColor: searchQuery === genre ? 'var(--primary-brand)' : 'rgba(255,255,255,0.05)',
                            color: searchQuery === genre ? '#000' : 'var(--text-secondary)',
                            border: '1px solid',
                            borderColor: searchQuery === genre ? 'var(--primary-brand)' : 'rgba(255,255,255,0.1)',
                            borderRadius: '30px',
                            fontSize: '0.95rem',
                            fontWeight: 500,
                            transition: 'all 0.2s',
                            cursor: 'pointer'
                        }}
                    >
                        {genre}
                    </button>
                ))}
            </div>

            <div>
                {loading ? (
                    <div style={{ textAlign: 'center', marginTop: '2rem', color: '#666' }}>Searching...</div>
                ) : (
                    <>
                        <h2 style={{ marginBottom: '1.5rem', fontSize: '1.2rem', color: 'var(--text-muted)' }}>
                            {searchQuery ? `Results for "${searchQuery}" (${results.length})` : 'Start typing to explore...'}
                        </h2>
                        <SearchResults results={results} />
                    </>
                )}
            </div>
        </div>
    );
};

export default Search;
