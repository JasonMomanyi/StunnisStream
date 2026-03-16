import React, { useEffect, useRef, useState } from 'react';
import Artplayer from 'artplayer';
import Hls from 'hls.js';

const ArtPlayerComponent = ({ option, getInstance, ...rest }) => {
    const artRef = useRef();

    useEffect(() => {
        let hls = null;
        let art = null;

        const initPlayer = () => {
            // Setup aggressive HLS buffering configurations
            const customType = {
                m3u8: function (video, url, artInstance) {
                    if (Hls.isSupported()) {
                        if (hls) hls.destroy(); // Clean previous instance
                        
                        // Production-grade buffering setup
                        hls = new Hls({
                            maxBufferLength: 45,       // Pre-load 45s of video ahead
                            maxMaxBufferLength: 90,    // Ceiling during fast network conditions
                            backBufferLength: 30,      // Free played video after 30s to prevent OOM memory leak
                            enableWorker: true,
                            abrEwmaDefaultEstimate: 1000000,
                            abrBandWidthFactor: 0.90,
                            startLevel: -1,
                            fragLoadingMaxRetry: 6,
                            fragLoadingRetryDelay: 500,
                            manifestLoadingMaxRetry: 4,
                            xhrSetup: xhr => { xhr.withCredentials = false; }
                        });

                        hls.loadSource(url);
                        hls.attachMedia(video);
                        
                        // Error recovery
                        hls.on(Hls.Events.ERROR, (_, data) => {
                            if (!data.fatal) return;
                            if (data.type === Hls.ErrorTypes.NETWORK_ERROR) {
                                console.warn('[Player] HLS network error — restarting load');
                                hls.startLoad();
                            } else if (data.type === Hls.ErrorTypes.MEDIA_ERROR) {
                                console.warn('[Player] HLS media error — attempting recovery');
                                hls.recoverMediaError();
                            } else {
                                console.error('[Player] Fatal HLS error — switching source');
                                // EMIT to parent VideoPlayer
                                artInstance.emit('error', data);
                                artInstance.destroy();
                            }
                        });
                        
                        // Expose for destruction
                        artInstance.hls = hls;

                        artInstance.on('destroy', () => {
                            if (hls) hls.destroy();
                        });

                    } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
                        // Native Safari support
                        video.src = url;
                    } else {
                        artInstance.notice.show = 'Unsupported video format';
                    }
                }
            };

            art = new Artplayer({
                ...option,
                container: artRef.current,
                customType,
                pip: true,
                setting: true,
                playbackRate: true,
                aspectRatio: true,
                fullscreen: true,
                fullscreenWeb: true,
                hotkey: true,
                theme: '#00ffaa' // Cyberpunk neon green
            });

            if (getInstance && typeof getInstance === 'function') {
                getInstance(art);
            }
        };

        if (option.url) {
            initPlayer();
        }

        return () => {
            if (art && art.destroy) {
                art.destroy(false);
            }
            if (hls) {
                hls.destroy();
            }
        };
    }, [option.url]); // Re-init when URL changes strictly

    return <div ref={artRef} {...rest} style={{ width: '100%', height: '100%', background: '#000', ...rest.style }} />;
};

export default ArtPlayerComponent;
