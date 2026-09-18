import React, { useEffect, useRef, useState } from 'react';

const EmbedPlayer = ({ src, title, onLoad, onError }) => {
    const iframeRef = useRef(null);
    const [timedOut, setTimedOut] = useState(false);

    useEffect(() => {
        setTimedOut(false);
        // If iframe doesn't trigger load within 9 seconds, notify parent for failover
        const timer = setTimeout(() => {
            console.warn('[EmbedPlayer] Iframe load timeout for:', src);
            setTimedOut(true);
            if (onError) onError('TIMEOUT');
        }, 9000);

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
                allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
                sandbox="allow-scripts allow-same-origin allow-presentation allow-forms"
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
