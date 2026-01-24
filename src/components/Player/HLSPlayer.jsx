import React, { useEffect, useRef, useState } from 'react';
import Hls from 'hls.js';

const HLSPlayer = ({ src, poster, autoPlay = false, onError }) => {
    const videoRef = useRef(null);
    const [error, setError] = useState(null);
    const [isLoaded, setIsLoaded] = useState(false);

    useEffect(() => {
        let hls;

        const initPlayer = () => {
            try {
                const video = videoRef.current;
                if (!video) return;

                setError(null);
                setIsLoaded(false);

                if (Hls.isSupported()) {
                    hls = new Hls({ debug: false });
                    hls.loadSource(src);
                    hls.attachMedia(video);

                    hls.on(Hls.Events.MANIFEST_PARSED, () => {
                        setIsLoaded(true);
                        if (autoPlay) video.play().catch(() => { });
                    });

                    hls.on(Hls.Events.ERROR, (event, data) => {
                        if (data.fatal) {
                            hls.destroy();
                            if (onError) onError();
                            else setError("Stream Error");
                        }
                    });
                } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
                    video.src = src;
                    video.addEventListener('loadedmetadata', () => {
                        setIsLoaded(true);
                        if (autoPlay) video.play().catch(() => { });
                    });
                }
            } catch (err) {
                setError("Player Error");
            }
        };

        if (src) initPlayer();

        return () => {
            if (hls) hls.destroy();
        };
    }, [src, autoPlay, onError]);

    return (
        <div style={{ width: '100%', height: '100%', background: '#000', position: 'relative' }}>
            <video
                ref={videoRef}
                poster={poster}
                controls
                style={{ width: '100%', height: '100%', objectFit: 'contain' }}
            />
        </div>
    );
};

export default HLSPlayer;
