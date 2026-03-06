import { Instagram } from 'lucide-react';
import React, { useState, useEffect } from 'react';

const LordStunnis = () => {
    // --- STATE MANAGEMENT ---
    const [isOffline, setIsOffline] = useState(!navigator.onLine);
    const [gameActive, setGameActive] = useState(false);

    // Fidget Game State
    const [score, setScore] = useState(0);
    const [glitch, setGlitch] = useState(false);
    const [targetPos, setTargetPos] = useState({ top: '50%', left: '50%' });

    // --- EFFECT HOOKS ---
    // Detect Offline Status
    useEffect(() => {
        const handleStatusChange = () => {
            const offline = !navigator.onLine;
            setIsOffline(offline);
            if (offline) setGameActive(true); // Auto-start game if internet cuts
        };
        window.addEventListener('online', handleStatusChange);
        window.addEventListener('offline', handleStatusChange);
        return () => {
            window.removeEventListener('online', handleStatusChange);
            window.removeEventListener('offline', handleStatusChange);
        };
    }, []);

    // --- GAME LOGIC ---
    const handleBreach = () => {
        setScore(prev => prev + 128); // "Bytes" gained
        setGlitch(true);

        // Move target randomly
        const randomTop = Math.floor(Math.random() * 80) + 10 + '%';
        const randomLeft = Math.floor(Math.random() * 80) + 10 + '%';
        setTargetPos({ top: randomTop, left: randomLeft });

        setTimeout(() => setGlitch(false), 150);
    };

    return (
        <div style={styles.wrapper}>
            <div style={styles.glassPanel}>

                {/* --- HEADER --- */}
                <div style={styles.header}>
                    <div style={styles.statusLight(isOffline)}></div>
                    <span style={styles.statusText}>
                        {isOffline ? "CONNECTION LOST // OFFLINE MODE" : "SYSTEM ONLINE // STREAM READY"}
                    </span>
                </div>

                <div style={styles.contentGrid}>
                    {/* --- IDENTITY SECTION --- */}
                    <div style={styles.profileSection}>
                        <h1 style={styles.alias}>LORD<span style={styles.neonText}>STUNNIS</span></h1>
                        <p style={styles.tagline}>LORDSTUNNIS ENTERTAINMENT</p>
                        <p style={styles.tagline}>I DONT HAVE TO DEAL WITH YOU UNCOPING MECHANISM🫴</p>
                        <p style={styles.tagline}>A SMALL PRICE TO PAY FOR SALVATION 🫴</p>
                        <p style={styles.tagline}>GET EMPOLYED YOU WONT COME</p>


                        <div style={styles.socialBar}>
                            {/* Replace # with your actual URLs */}
                            <a href="https://discord.com/users/1092210946547654730" target="_blank" rel="noreferrer" style={styles.socialBtn}>DISCORD</a>
                            <a href="https://jasonmomanyi.co.ke" target="_blank" rel="noreferrer" style={styles.socialBtn}>WEB</a>
                            <a href='https://instagram.com/lord_stunnis' target='_blank' rel="noreferrer" style={{...styles.socialBtn, display: 'flex', alignItems: 'center', gap: '5px'}}>IG <Instagram size={14} /></a>
                        </div>

                        <div style={styles.stats}>
                            <div style={styles.statItem}>
                                <span style={styles.statLabel}>Current Focus</span>
                                <span style={styles.statValue}>Contact Me For Any Issues</span>
                            </div>
                            <div style={styles.statItem}>
                                <span style={styles.statLabel}>Main</span>
                                <span style={styles.statValue}>ENTERTAINMENT</span>
                            </div>
                        </div>

                        <button
                            onClick={() => setGameActive(!gameActive)}
                            style={styles.gameToggleBtn}
                        >
                            {gameActive ? "TERMINATE FIDGET" : "INITIATE FIDGET PROTOCOL"}
                        </button>
                    </div>

                    {/* --- FIDGET / GAME SECTION --- */}
                    <div style={styles.gameContainer}>
                        {gameActive ? (
                            <div style={styles.gameArea}>
                                <div style={styles.scoreBoard}>DATA MINED: {score} MB</div>
                                <button
                                    style={{ ...styles.targetBtn, ...targetPos, transform: glitch ? 'scale(1.1) skewX(10deg)' : 'scale(1)' }}
                                    onClick={handleBreach}
                                >
                                    <div style={styles.targetInner}></div>
                                </button>
                                <p style={styles.gameInstruction}>tap the node to mine data</p>
                                <p style={styles.gameInstruction}>tap the node to mine data</p>
                            </div>
                        ) : (
                            <div style={styles.placeholderArt}>
                                <div style={styles.circle}></div>
                                <p style={styles.placeholderText}>WAITING FOR INPUT...</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

// --- STYLES (Cyberpunk Theme) ---
const styles = {
    wrapper: {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        backgroundColor: '#050505',
        backgroundImage: 'radial-gradient(circle at 50% 50%, #1a1a1a 0%, #000 100%)',
        fontFamily: "'Courier New', Courier, monospace", // Monospace for terminal feel
        color: '#e0e0e0',
        padding: '20px',
    },
    glassPanel: {
        width: '100%',
        maxWidth: '900px',
        background: 'rgba(20, 20, 20, 0.6)', // Glass dark
        backdropFilter: 'blur(12px)',
        border: '1px solid rgba(0, 255, 255, 0.3)',
        boxShadow: '0 0 20px rgba(0, 255, 255, 0.1)',
        borderRadius: '16px',
        overflow: 'hidden',
        position: 'relative',
    },
    header: {
        padding: '10px 20px',
        borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
        display: 'flex',
        alignItems: 'center',
        background: 'rgba(0,0,0,0.3)',
    },
    statusLight: (isOffline) => ({
        width: '10px',
        height: '10px',
        borderRadius: '50%',
        backgroundColor: isOffline ? '#ff0055' : '#00ffaa',
        boxShadow: isOffline ? '0 0 10px #ff0055' : '0 0 10px #00ffaa',
        marginRight: '10px',
    }),
    statusText: {
        fontSize: '0.75rem',
        letterSpacing: '2px',
        opacity: 0.7,
    },
    contentGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        minHeight: '400px',
    },
    profileSection: {
        padding: '40px',
        borderRight: '1px solid rgba(255, 255, 255, 0.05)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
    },
    alias: {
        fontSize: '3.5rem',
        margin: '0',
        lineHeight: '1',
        letterSpacing: '-2px',
        textTransform: 'uppercase',
        color: '#fff',
        textShadow: '2px 2px 0px rgba(0,255,255,0.4)',
    },
    neonText: {
        color: '#00d4ff',
        textShadow: '0 0 15px rgba(0, 212, 255, 0.8)',
    },
    tagline: {
        color: '#ff0055', // Hot pink for contrast
        fontSize: '0.9rem',
        marginTop: '10px',
        textTransform: 'uppercase',
        letterSpacing: '1px',
        marginBottom: '30px',
    },
    socialBar: {
        display: 'flex',
        gap: '15px',
        marginBottom: '40px',
    },
    socialBtn: {
        textDecoration: 'none',
        color: '#00d4ff',
        border: '1px solid #00d4ff',
        padding: '10px 20px',
        fontSize: '0.8rem',
        fontWeight: 'bold',
        textTransform: 'uppercase',
        transition: 'all 0.3s',
        background: 'rgba(0, 212, 255, 0.05)',
        cursor: 'pointer',
        ':hover': {
            background: '#00d4ff',
            color: '#000'
        }
    },
    stats: {
        display: 'flex',
        gap: '30px',
        marginBottom: '40px',
    },
    statItem: {
        display: 'flex',
        flexDirection: 'column',
    },
    statLabel: {
        fontSize: '0.7rem',
        color: '#888',
        marginBottom: '5px',
    },
    statValue: {
        fontSize: '1rem',
        fontWeight: 'bold',
        color: '#e0e0e0',
    },
    gameToggleBtn: {
        background: 'transparent',
        border: '1px dashed #555',
        color: '#888',
        padding: '15px',
        cursor: 'pointer',
        fontFamily: 'inherit',
        fontSize: '0.8rem',
        transition: '0.2s',
        marginTop: 'auto',
    },
    gameContainer: {
        position: 'relative',
        background: '#0a0a0a',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden',
        minHeight: '300px', // Ensure height on mobile
    },
    gameArea: {
        width: '100%',
        height: '100%',
        position: 'relative',
    },
    scoreBoard: {
        position: 'absolute',
        top: '20px',
        left: '20px',
        color: '#00ffaa',
        fontSize: '1.2rem',
        fontWeight: 'bold',
        zIndex: 10,
        textShadow: '0 0 10px rgba(0,255,170,0.5)',
    },
    targetBtn: {
        position: 'absolute',
        width: '60px',
        height: '60px',
        borderRadius: '50%',
        background: 'rgba(255, 0, 85, 0.2)',
        border: '2px solid #ff0055',
        cursor: 'crosshair',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        transition: 'top 0.4s ease, left 0.4s ease', // Smooth movement
        outline: 'none',
        boxShadow: '0 0 20px rgba(255, 0, 85, 0.6)',
    },
    targetInner: {
        width: '20px',
        height: '20px',
        background: '#ff0055',
        borderRadius: '50%',
    },
    gameInstruction: {
        position: 'absolute',
        bottom: '20px',
        width: '100%',
        textAlign: 'center',
        color: '#444',
        fontSize: '0.8rem',
        pointerEvents: 'none',
    },
    placeholderArt: {
        textAlign: 'center',
        opacity: 0.3,
    },
    circle: {
        width: '80px',
        height: '80px',
        border: '2px solid #fff',
        borderRadius: '50%',
        margin: '0 auto 20px auto',
        animation: 'spin 4s linear infinite', // Note: keyframes need external CSS or style injection usually, this is static fallback
    },
    placeholderText: {
        letterSpacing: '3px',
        fontSize: '0.8rem',
    }
};

export default LordStunnis;