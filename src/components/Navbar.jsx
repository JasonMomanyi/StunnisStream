import React, { useState, useEffect } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import { Search, Bell, User, Menu, X } from 'lucide-react';

const Navbar = () => {
    const [scrolled, setScrolled] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const location = useLocation();

    // Close mobile menu on route change
    useEffect(() => {
        setTimeout(() => setIsMobileMenuOpen(false), 0);
    }, [location]);

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 50);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const linkStyle = ({ isActive }) => ({
        color: isActive ? '#fff' : 'var(--text-secondary)',
        fontWeight: isActive ? 600 : 400,
        fontSize: '0.95rem',
        textDecoration: 'none',
        transition: 'color 0.2s'
    });

    const mobileLinkStyle = ({ isActive }) => ({
        color: isActive ? 'var(--primary-brand)' : '#fff',
        fontWeight: 700,
        fontSize: '1.5rem',
        textDecoration: 'none',
        display: 'block',
        marginBottom: '1.5rem'
    });

    return (
        <>
            <nav style={{
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                height: 'var(--header-height)',
                padding: '0 4%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                zIndex: 1000,
                background: scrolled || isMobileMenuOpen ? 'var(--bg-dark)' : 'linear-gradient(to bottom, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0) 100%)',
                transition: 'background 0.3s',
                borderBottom: isMobileMenuOpen ? '1px solid #333' : 'none'
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
                    {/* Mobile Menu Toggle */}
                    <div className="hide-desktop" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} style={{ cursor: 'pointer' }}>
                        {isMobileMenuOpen ? <X size={28} color="#fff" /> : <Menu size={28} color="#fff" />}
                    </div>

                    <Link to="/" style={{
                        color: 'var(--primary-brand)',
                        fontWeight: 700,
                        fontSize: '1.5rem',
                        fontFamily: 'var(--font-display)',
                        letterSpacing: '-1px',
                        textDecoration: 'none'
                    }}>
                        STUNNIS<span className="hide-mobile"> STREAM</span>
                    </Link>

                    {/* Desktop Links */}
                    <div className="hide-mobile" style={{ display: 'flex', gap: '1.5rem' }}>
                        <NavLink to="/" style={linkStyle}>Home</NavLink>
                        <NavLink to="/movies" style={linkStyle}>Movies</NavLink>
                        <NavLink to="/series" style={linkStyle}>Series</NavLink>
                        <NavLink to="/new" style={linkStyle}>New & Popular</NavLink>
                        <NavLink to="/watchlist" style={linkStyle}>Watchlist</NavLink>
                        <NavLink to="/settings" style={linkStyle}>Settings</NavLink>
                        <NavLink to="/lord_stunnis" style={linkStyle}>LS</NavLink>
                    </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', color: '#fff' }}>
                    <Link to="/search" style={{ color: 'inherit' }}><Search size={22} /></Link>
                    <Bell size={22} style={{ cursor: 'pointer' }} />
                    <div className="hide-mobile" style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: '4px',
                        background: 'var(--primary-brand)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer'
                    }}>
                        <User size={20} color="#000" />
                    </div>
                </div>
            </nav>

            {/* Mobile Menu Overlay */}
            {isMobileMenuOpen && (
                <div style={{
                    position: 'fixed',
                    top: 'var(--header-height)',
                    left: 0,
                    right: 0,
                    bottom: 0,
                    background: 'var(--bg-dark)',
                    zIndex: 999,
                    padding: '2rem',
                    animation: 'fadeIn 0.2s ease-out'
                }}>
                    <NavLink to="/" style={mobileLinkStyle}>Home</NavLink>
                    <NavLink to="/movies" style={mobileLinkStyle}>Movies</NavLink>
                    <NavLink to="/series" style={mobileLinkStyle}>Series</NavLink>
                    <NavLink to="/new" style={mobileLinkStyle}>New & Popular</NavLink>
                    <NavLink to="/watchlist" style={mobileLinkStyle}>Watchlist</NavLink>
                    <NavLink to="/settings" style={mobileLinkStyle}>Settings</NavLink>
                    <NavLink to="/lord_stunnis" style={mobileLinkStyle}>LordStunnis</NavLink>

                    <div style={{ marginTop: '2rem', borderTop: '1px solid #333', paddingTop: '2rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', color: '#ccc' }}>
                            <User size={24} />
                            <span>My Profile</span>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default Navbar;
