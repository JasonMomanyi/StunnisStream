import React, { useState } from 'react';

const Settings = () => {
    // --- STATE MANAGEMENT ---
    const [activeTab, setActiveTab] = useState('general');

    // Settings State (Mock data for UI)
    const [settings, setSettings] = useState({
        autoplay: true,
        quality: '1080p',
        theme: 'cyber-dark',
        dnsMode: 'custom',
        adBlock: true,
        redirectBlock: true,
        scriptBlock: true,
        miningBlock: true,
        proxyEnabled: true,
        proxyRotation: 'round-robin',
        customDns: '1.1.1.1',
        notifications: true,
        dataSaver: false,
    });

    const handleToggle = (key) => {
        setSettings(prev => ({ ...prev, [key]: !prev[key] }));
    };

    const handleChange = (key, value) => {
        setSettings(prev => ({ ...prev, [key]: value }));
    };

    // --- RENDER HELPERS ---
    const renderToggle = (label, key) => (
        <div style={styles.controlRow}>
            <span style={styles.controlLabel}>{label}</span>
            <button
                style={settings[key] ? styles.toggleOn : styles.toggleOff}
                onClick={() => handleToggle(key)}
            >
                <div style={settings[key] ? styles.knobOn : styles.knobOff} />
            </button>
        </div>
    );

    return (
        <div style={styles.wrapper}>
            <div style={styles.glassPanel}>

                {/* --- HEADER --- */}
                <div style={styles.header}>
                    <h2 style={styles.title}>SYSTEM CONFIG //
                        <br />
                        <span style={styles.neonText}>SETTINGS</span></h2>
                    <br />PRO TIP: USE BRAVE BROWSER FOR BEST EXPERIENCE
                    <br />
                </div>

                {/* --- LAYOUT --- */}
                <div style={styles.layout} className="flex-stack-mobile">

                    {/* SIDEBAR TABS */}
                    <div style={styles.sidebar}>
                        {['general', 'playback', 'network', 'security'].map(tab => (
                            <button
                                key={tab}
                                style={activeTab === tab ? styles.tabActive : styles.tab}
                                onClick={() => setActiveTab(tab)}
                            >
                                {tab.toUpperCase()}
                            </button>
                        ))}
                    </div>

                    {/* CONTENT AREA */}
                    <div style={styles.content}>

                        {/* GENERAL TAB */}
                        {activeTab === 'general' && (
                            <div style={styles.section}>
                                <h3 style={styles.sectionTitle}>Global Interface</h3>
                                {renderToggle('Push Notifications', 'notifications')}
                                {renderToggle('Data Saver Mode', 'dataSaver')}

                                <div style={styles.controlRow}>
                                    <span style={styles.controlLabel}>Interface Theme</span>
                                    <select
                                        style={styles.selectInput}
                                        value={settings.theme}
                                        onChange={(e) => handleChange('theme', e.target.value)}
                                    >
                                        <option value="cyber-dark">Cyber Dark</option>
                                        <option value="neon-glass">Neon Glass</option>
                                        <option value="minimal-void">Minimal Void</option>
                                    </select>
                                </div>
                            </div>
                        )}

                        {/* PLAYBACK TAB */}
                        {activeTab === 'playback' && (
                            <div style={styles.section}>
                                <h3 style={styles.sectionTitle}>Stream Parameters</h3>
                                {renderToggle('Autoplay Next Episode', 'autoplay')}

                                <div style={styles.controlRow}>
                                    <span style={styles.controlLabel}>Default Quality</span>
                                    <select
                                        style={styles.selectInput}
                                        value={settings.quality}
                                        onChange={(e) => handleChange('quality', e.target.value)}
                                    >
                                        <option value="4k">4K Ultra (2160p)</option>
                                        <option value="1080p">High Def (1080p)</option>
                                        <option value="720p">Standard (720p)</option>
                                        <option value="auto">Auto (Adaptive)</option>
                                    </select>
                                </div>
                            </div>
                        )}


                        {/* NETWORK & DNS TAB */}
                        {activeTab === 'network' && (
                            <div style={styles.section}>
                                <h3 style={styles.sectionTitle}>Network & Privacy</h3>

                                <div style={styles.infoBox}>
                                    <strong>VPN-like Protection:</strong> Traffic is routed through rotating residential proxies.
                                </div>

                                {renderToggle('Enable STUNNIS Proxy (VPN)', 'proxyEnabled')}

                                <div style={styles.controlRow}>
                                    <span style={styles.controlLabel}>Proxy Rotation</span>
                                    <select
                                        style={styles.selectInput}
                                        value={settings.proxyRotation}
                                        onChange={(e) => handleChange('proxyRotation', e.target.value)}
                                        disabled={!settings.proxyEnabled}
                                    >
                                        <option value="round-robin">Round Robin (Fastest)</option>
                                        <option value="random">Randomized (Max Privacy)</option>
                                        <option value="sticker">Sticky IP (Session)</option>
                                    </select>
                                </div>

                                <h4 style={{ ...styles.subLabel, marginTop: '20px', color: '#fff' }}>DNS Configuration</h4>
                                <div style={styles.controlRow}>
                                    <span style={styles.controlLabel}>DNS Provider</span>
                                    <select
                                        style={styles.selectInput}
                                        value={settings.dnsMode}
                                        onChange={(e) => handleChange('dnsMode', e.target.value)}
                                    >
                                        <option value="default">ISP Default</option>
                                        <option value="google">Google (8.8.8.8)</option>
                                        <option value="cloudflare">Cloudflare (1.1.1.1)</option>
                                        <option value="adguard">AdGuard (Ads Blocked)</option>
                                        <option value="custom">Custom Configuration</option>
                                    </select>
                                </div>

                                {settings.dnsMode === 'custom' && (
                                    <div style={styles.inputGroup}>
                                        <label style={styles.subLabel}>Primary DNS IP</label>
                                        <input
                                            type="text"
                                            style={styles.textInput}
                                            value={settings.customDns}
                                            onChange={(e) => handleChange('customDns', e.target.value)}
                                            placeholder="e.g. 1.1.1.1"
                                        />
                                    </div>
                                )}
                            </div>
                        )}

                        {/* SECURITY TAB */}
                        {activeTab === 'security' && (
                            <div style={styles.section}>
                                <h3 style={styles.sectionTitle}>Security & Ad Blocking</h3>

                                <div style={styles.statusBox}>
                                    <div style={styles.statusRow}>
                                        <span>🛡️ Ad Shield</span>
                                        <span style={{ color: '#00ff9d' }}>ACTIVE</span>
                                    </div>
                                    <div style={styles.statusRow}>
                                        <span>🚫 Trackers Blocked💀</span>
                                        <span style={{ color: '#00ff9d' }}>14,203 NO CAP😂</span>
                                    </div>
                                </div>

                                {renderToggle('Block Intrusion Ads (Global)', 'adBlock')}
                                {renderToggle('Prevent Auto-Redirects', 'redirectBlock')}
                                {renderToggle('HTML Script Sanitizer', 'scriptBlock')}
                                {renderToggle('Anti-Mining Protection', 'miningBlock')}

                                <div style={styles.divider} />

                                <h4 style={{ ...styles.subLabel, marginTop: '10px', color: '#888' }}>Advanced Headers</h4>
                                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '20px' }}>
                                    {['DNT', 'GPC', 'CORS', 'HELMET'].map(tag => (
                                        <span key={tag} style={styles.tag}>{tag}</span>
                                    ))}
                                </div>

                                <button style={styles.dangerBtn}>
                                    FLUSH DNS & CLEAR CACHE
                                </button>
                            </div>
                        )}

                    </div>
                </div>
            </div>
        </div>
    );
};

// --- STYLES (Matching LordStunnis.jsx Cyberpunk Theme) ---
const styles = {
    wrapper: {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        backgroundColor: '#050505',
        backgroundImage: 'radial-gradient(circle at 50% 50%, #111 0%, #000 100%)',
        fontFamily: "'Courier New', Courier, monospace",
        color: '#e0e0e0',
        padding: '20px',
    },
    glassPanel: {
        width: '100%',
        maxWidth: '800px',
        background: 'rgba(20, 20, 20, 0.7)',
        backdropFilter: 'blur(16px)',
        border: '1px solid rgba(0, 212, 255, 0.2)',
        boxShadow: '0 0 30px rgba(0, 0, 0, 0.8)',
        borderRadius: '12px',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        minHeight: '500px',
    },
    header: {
        padding: '20px 30px',
        borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
        background: 'rgba(0,0,0,0.4)',
    },
    title: {
        fontSize: '1.5rem',
        margin: 0,
        letterSpacing: '2px',
        fontWeight: 'normal',
    },
    neonText: {
        color: '#00d4ff',
        textShadow: '0 0 10px rgba(0, 212, 255, 0.6)',
        fontWeight: 'bold',
    },
    layout: {
        display: 'flex',
        flex: 1,
        flexDirection: 'row', // Default row for desktop
    },
    sidebar: {
        width: '200px',
        borderRight: '1px solid rgba(255, 255, 255, 0.08)',
        display: 'flex',
        flexDirection: 'column',
        background: 'rgba(0,0,0,0.2)',
        minWidth: '200px', // Prevent shrinking
    },
    tab: {
        background: 'transparent',
        border: 'none',
        color: '#666',
        padding: '15px 20px',
        textAlign: 'left',
        cursor: 'pointer',
        fontSize: '0.9rem',
        transition: 'all 0.2s',
        borderLeft: '3px solid transparent',
    },
    tabActive: {
        background: 'rgba(0, 212, 255, 0.05)',
        border: 'none',
        color: '#fff',
        padding: '15px 20px',
        textAlign: 'left',
        cursor: 'pointer',
        fontSize: '0.9rem',
        fontWeight: 'bold',
        borderLeft: '3px solid #00d4ff',
        textShadow: '0 0 8px rgba(0, 212, 255, 0.4)',
    },
    content: {
        flex: 1,
        padding: '30px',
    },
    section: {
        animation: 'fadeIn 0.3s ease-in-out',
    },
    sectionTitle: {
        marginTop: 0,
        marginBottom: '25px',
        fontSize: '1.2rem',
        color: '#fff',
        borderBottom: '1px dashed #333',
        paddingBottom: '10px',
    },
    controlRow: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '20px',
    },
    controlLabel: {
        fontSize: '1rem',
        color: '#ccc',
    },
    // Custom Toggle Switch
    toggleOn: {
        width: '50px',
        height: '24px',
        background: 'rgba(0, 212, 255, 0.2)',
        border: '1px solid #00d4ff',
        borderRadius: '12px',
        position: 'relative',
        cursor: 'pointer',
        transition: '0.3s',
    },
    toggleOff: {
        width: '50px',
        height: '24px',
        background: '#333',
        border: '1px solid #555',
        borderRadius: '12px',
        position: 'relative',
        cursor: 'pointer',
        transition: '0.3s',
    },
    knobOn: {
        width: '16px',
        height: '16px',
        background: '#00d4ff',
        borderRadius: '50%',
        position: 'absolute',
        top: '3px',
        left: '28px',
        transition: '0.3s',
        boxShadow: '0 0 10px #00d4ff',
    },
    knobOff: {
        width: '16px',
        height: '16px',
        background: '#888',
        borderRadius: '50%',
        position: 'absolute',
        top: '3px',
        left: '4px',
        transition: '0.3s',
    },
    selectInput: {
        background: '#0a0a0a',
        color: '#fff',
        border: '1px solid #333',
        padding: '8px 12px',
        borderRadius: '4px',
        fontFamily: 'inherit',
        outline: 'none',
        minWidth: '150px',
    },
    textInput: {
        width: '100%',
        background: '#0a0a0a',
        color: '#00d4ff',
        border: '1px solid #333',
        padding: '10px',
        borderRadius: '4px',
        fontFamily: 'inherit',
        marginBottom: '15px',
        outline: 'none',
    },
    inputGroup: {
        marginTop: '15px',
        background: 'rgba(255,255,255,0.03)',
        padding: '15px',
        borderRadius: '6px',
    },
    subLabel: {
        display: 'block',
        fontSize: '0.8rem',
        color: '#888',
        marginBottom: '8px',
    },
    infoBox: {
        background: 'rgba(255, 165, 0, 0.1)',
        borderLeft: '3px solid orange',
        padding: '10px',
        fontSize: '0.85rem',
        color: '#ffcc80',
        marginBottom: '20px',
    },
    dangerBtn: {
        background: 'transparent',
        border: '1px solid #ff0055',
        color: '#ff0055',
        padding: '10px 20px',
        cursor: 'pointer',
        width: '100%',
        marginTop: '20px',
        fontWeight: 'bold',
        transition: '0.3s',
        letterSpacing: '1px',
        ':hover': {
            background: '#ff0055',
            color: '#000',
        }
    },
    divider: {
        height: '1px',
        background: '#333',
        margin: '30px 0',
    },
    statusBox: {
        background: 'rgba(0, 255, 157, 0.05)',
        border: '1px solid rgba(0, 255, 157, 0.2)',
        borderRadius: '8px',
        padding: '15px',
        marginBottom: '20px',
    },
    statusRow: {
        display: 'flex',
        justifyContent: 'space-between',
        marginBottom: '8px',
        fontSize: '0.9rem',
        color: '#ccc',
        fontFamily: 'monospace',
    },
    tag: {
        background: 'rgba(0,0,0,0.5)',
        border: '1px solid #444',
        padding: '4px 8px',
        borderRadius: '4px',
        fontSize: '0.75rem',
        color: '#888',
    }
};

export default Settings;