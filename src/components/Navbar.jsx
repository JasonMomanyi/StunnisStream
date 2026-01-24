import React, { useState, useEffect } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { Search, Bell, User } from 'lucide-react';

const Navbar = () => {
    const [scrolled, setScrolled] = useState(false);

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
        transition: 'color 0.2s'
    });

    return (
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
            zIndex: 'var(--z-header)',
            background: scrolled ? 'var(--bg-primary)' : 'linear-gradient(to bottom, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0) 100%)',
            transition: 'background 0.3s'
        }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '2.5rem' }}>
                <Link to="/" style={{
                    color: 'var(--primary-brand)',
                    fontWeight: 700,
                    fontSize: '1.8rem',
                    fontFamily: 'var(--font-display)',
                    letterSpacing: '-1px'
                }}>
                    STUNNIS STREAM SS
                </Link>

                <div style={{ display: 'flex', gap: '1.5rem' }}>
                    <NavLink to="/" style={linkStyle}>Home</NavLink>
                    <NavLink to="/movies" style={linkStyle}>Movies</NavLink>
                    <NavLink to="/series" style={linkStyle}>Series</NavLink>
                    <NavLink to="/new" style={linkStyle}>New & Popular</NavLink>
                    <NavLink to="/watchlist" style={linkStyle}>Watchlist</NavLink>
                    <NavLink to="/settings" style={linkStyle}>Settings</NavLink>
                    <NavLink to="/lord_stunnis" style={linkStyle}>LordStunnis</NavLink>
                </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', color: '#fff' }}>
                <Link to="/search" style={{ color: 'inherit' }}><Search size={22} /></Link>
                <Bell size={22} style={{ cursor: 'pointer' }} />
                <div style={{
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
    );
};

export default Navbar;
