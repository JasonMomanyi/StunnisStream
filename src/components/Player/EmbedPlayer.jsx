import React, { useEffect, useRef, useState } from 'react';

const EmbedPlayer = ({ src, title, onLoad, onError }) => {
    const iframeRef = useRef(null);
    const [timedOut, setTimedOut] = useState(false);

    useEffect(() => {
        setTimedOut(false);
        // Failover watchdog: if stream doesn't respond or load within 12 seconds
        const timer = setTimeout(() => {
            console.warn('[EmbedPlayer] Stream connection timeout for:', src);
            setTimedOut(true);
            if (onError) onError('TIMEOUT');
        }, 12000);

        return () => clearTimeout(timer);
    }, [src, onError]);

    const handleLoad = () => {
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
