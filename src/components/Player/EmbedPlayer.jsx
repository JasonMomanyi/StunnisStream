import React, { useEffect, useRef, useState } from 'react';

const EmbedPlayer = ({ src, title, onLoad, onError }) => {
    const iframeRef = useRef(null);
    const timeoutTimerRef = useRef(null);
    const hasLoadedRef = useRef(false);

    useEffect(() => {
        hasLoadedRef.current = false;

        // Clear any previous timer
        if (timeoutTimerRef.current) {
            clearTimeout(timeoutTimerRef.current);
        }

        // Connection timeout: only fires if iframe never triggers load within 15 seconds
        timeoutTimerRef.current = setTimeout(() => {
            if (!hasLoadedRef.current) {
                console.warn('[EmbedPlayer] Initial load timeout for:', src);
                if (onError) onError('TIMEOUT');
            }
        }, 15000);

        return () => {
            if (timeoutTimerRef.current) {
                clearTimeout(timeoutTimerRef.current);
            }
        };
    }, [src, onError]);

    const handleLoad = () => {
        hasLoadedRef.current = true;
        // IMPORTANT: Cancel the timeout immediately once loaded so it NEVER interrupts playback!
        if (timeoutTimerRef.current) {
            clearTimeout(timeoutTimerRef.current);
            timeoutTimerRef.current = null;
        }
        if (onLoad) onLoad();
    };

    return (
        <div style={{ width: '100%', height: '100%', background: '#000', position: 'relative', overflow: 'hidden' }}>
            <iframe
                ref={iframeRef}
                key={src}
                src={src}
                title={title || 'Stunnis Video Player'}
                width="100%"
                height="100%"
                frameBorder="0"
                allowFullScreen
                allow="autoplay; encrypted-media; fullscreen; picture-in-picture; clipboard-write"
                referrerPolicy="origin"
                onLoad={handleLoad}
                style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    border: 'none'
                }}
            />
        </div>
    );
};

export default EmbedPlayer;
