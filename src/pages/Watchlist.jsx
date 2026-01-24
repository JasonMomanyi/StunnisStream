import React from 'react';
import { Bookmark } from 'lucide-react';

const Watchlist = () => {
    return (
        <div style={{
            height: '100vh',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fff',
            background: 'var(--bg-dark)'
        }}>
            <Bookmark size={64} color="var(--primary-brand)" style={{ marginBottom: '2rem' }} />
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '2.5rem', marginBottom: '1rem' }}>Your Watchlist</h1>
            <p style={{ color: 'var(--text-secondary)' }}>You haven't saved any content yet.</p>
            <p style={{ marginTop: '1rem', color: '#666', fontSize: '0.9rem' }}>Feature coming in next update.</p>
        </div>
    );
};

export default Watchlist;
