import React, { useState, useEffect } from 'react';
import { GoogleLogin, googleLogout } from '@react-oauth/google';
import { jwtDecode } from 'jwt-decode';

const LoginButton = () => {
    const [user, setUser] = useState(null);

    useEffect(() => {
        const storedUser = localStorage.getItem('google_user');
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }
    }, []);

    const handleSuccess = (credentialResponse) => {
        const decoded = jwtDecode(credentialResponse.credential);
        setUser(decoded);
        localStorage.setItem('google_user', JSON.stringify(decoded));
        console.log("Logged in gracefully: ", decoded.name);
    };

    const handleError = () => {
        console.error("Google Login Failed");
    };

    const handleLogout = () => {
        googleLogout();
        setUser(null);
        localStorage.removeItem('google_user');
    };

    if (user) {
        return (
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <img
                    src={user.picture}
                    alt="avatar"
                    title={user.name}
                    style={{ width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover' }}
                />
                <button
                    onClick={handleLogout}
                    style={{
                        background: 'transparent',
                        color: 'var(--text-secondary, #ccc)',
                        border: '1px solid #333',
                        padding: '4px 8px',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontSize: '0.8rem'
                    }}
                >
                    Logout
                </button>
            </div>
        );
    }

    return (
        <GoogleLogin
            onSuccess={handleSuccess}
            onError={handleError}
            shape="pill"
            theme="filled_black"
            text="signin_with"
        />
    );
};

export default LoginButton;
