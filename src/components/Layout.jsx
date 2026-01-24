import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';

const Layout = () => {
    return (
        <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            <Navbar />

            <main style={{ flex: 1, paddingTop: 'var(--header-height)', position: 'relative' }}>
                <Outlet />
            </main>
        </div>
    );
};

export default Layout;
