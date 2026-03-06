import React, { useEffect, useState } from 'react';

const PersistentSeekBar = ({ videoRef }) => {
    const [progress, setProgress] = useState(0);
    const [isFullscreen, setIsFullscreen] = useState(false);

    useEffect(() => {
        const video = videoRef.current;
        if (!video) return;

        const updateProgress = () => {
            if (video.duration) {
                setProgress((video.currentTime / video.duration) * 100);
            }
        };

        const handleFullscreenChange = () => {
            setIsFullscreen(!!document.fullscreenElement);
        };

        video.addEventListener('timeupdate', updateProgress);
        document.addEventListener('fullscreenchange', handleFullscreenChange);

        return () => {
            video.removeEventListener('timeupdate', updateProgress);
            document.removeEventListener('fullscreenchange', handleFullscreenChange);
        };
    }, [videoRef]);

    const handleSeek = (e) => {
        const video = videoRef.current;
        if (!video || !video.duration) return;
        const rect = e.currentTarget.getBoundingClientRect();
        const pos = (e.clientX - rect.left) / rect.width;
        video.currentTime = pos * video.duration;
    };

    // Hide if the browser is currently full-screening the video element natively
    if (isFullscreen) return null;

    return (
        <div
            className="persistent-seek-bar"
            style={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                right: 0,
                height: '8px',
                background: 'rgba(255, 255, 255, 0.2)',
                cursor: 'pointer',
                zIndex: 20,
            }}
            onClick={handleSeek}
            title="Click to seek"
        >
            <div style={{
                height: '100%',
                background: 'var(--primary-brand, #00d4ff)', // Fallback to cyan
                transition: 'width 0.1s linear',
                width: `${progress}%`
            }} />
        </div>
    );
};

export default PersistentSeekBar;
