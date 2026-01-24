import React from 'react';

const EmbedPlayer = ({ src, title }) => {
    return (
        <div style={{ width: '100%', height: '100%', background: '#000', position: 'relative' }}>
            <iframe
                src={src}
                title={title}
                width="100%"
                height="100%"
                frameBorder="0"
                allowFullScreen
                allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
                style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}
            />
        </div>
    );
};

export default EmbedPlayer;
