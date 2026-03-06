import React, { useEffect, useRef, useState } from 'react';
import Hls from 'hls.js';
import PersistentSeekBar from './PersistentSeekBar';

const HLSPlayer = ({ src, poster, autoPlay = false, onError }) => {
    const videoRef = useRef(null);

    useEffect(() => {
        let hls;

        const initPlayer = () => {
            try {
                const video = videoRef.current;
                if (!video) return;

                if (Hls.isSupported()) {
                    hls = new Hls({ debug: false });
                    hls.loadSource(src);
                    hls.attachMedia(video);

                    hls.on(Hls.Events.MANIFEST_PARSED, () => {
                        if (autoPlay) video.play().catch(() => { });
                    });

                    hls.on(Hls.Events.ERROR, (event, data) => {
                        if (data.fatal) {
                            hls.destroy();
                            if (onError) onError();
                        }
                    });
                } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
                    video.src = src;
                    video.addEventListener('loadedmetadata', () => {
                        if (autoPlay) video.play().catch(() => { });
                    });
                }
            } catch (err) {
                if (onError) onError();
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
            <PersistentSeekBar videoRef={videoRef} />
        </div>
    );
};

export default HLSPlayer;
