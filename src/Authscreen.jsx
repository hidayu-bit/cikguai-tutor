import React, { useState } from 'react';
import { supabase } from './supabaseClient';
import './App.css';

export default function AuthScreen({ onAuthSuccess, onStartOnboarding }) {
    const [authMode, setAuthMode] = useState('login'); // 'login' | 'signup'
    const [isAdminLogin, setIsAdminLogin] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');
    const [loading, setLoading] = useState(false);

    const validateInputs = () => {
        const cleanEmail = email.trim().toLowerCase();
        const cleanPass = password.trim();

        if (!cleanEmail || !cleanPass) {
            setErrorMsg('Please fill in both Email and Password (required fields).');
            return false;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(cleanEmail)) {
            setErrorMsg(
                isAdminLogin
                    ? 'Invalid email format. Example: admin@cikguai.com'
                    : 'Invalid email format. Example: student@example.com'
            );
            return false;
        }

        if (cleanPass.length < 8) {
            setErrorMsg('Password must be at least 8 digits or characters.');
            return false;
        }

        return true;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrorMsg('');

        if (!validateInputs()) return;

        const cleanEmail = email.trim().toLowerCase();
        const cleanPass = password.trim();
        setLoading(true);

        try {
            // Admin Portal Verification
            if (isAdminLogin) {
                if (cleanEmail === 'admin@cikguai.com' && cleanPass === 'admin1234') {
                    onAuthSuccess({
                        email: 'admin@cikguai.com',
                        username: 'CikguAI Admin',
                        isAdmin: true,
                    });
                } else {
                    setErrorMsg('Invalid Admin credentials. Please check your email and password.');
                }
                setLoading(false);
                return;
            }

            const { data: existingUser, error: fetchError } = await supabase
                .from('profiles')
                .select('*')
                .eq('email', cleanEmail)
                .maybeSingle();

            if (fetchError) throw fetchError;

            if (authMode === 'signup') {
                if (existingUser) {
                    setErrorMsg('This email is already registered. Please switch to the "Log In" tab.');
                    setLoading(false);
                    return;
                }

                // Pass new email & 8-digit password to Onboarding
                onStartOnboarding({
                    email: cleanEmail,
                    password: cleanPass,
                });
            } else {
                // Log In mode
                if (!existingUser) {
                    setErrorMsg('Account not found. Please click the "Sign Up" tab to register.');
                    setLoading(false);
                    return;
                }

                if (existingUser.password && existingUser.password !== cleanPass) {
                    setErrorMsg('Incorrect password. Please try again.');
                    setLoading(false);
                    return;
                }

                // Update last_active_at & reset inactivity_notified on successful login
                await supabase
                    .from('profiles')
                    .update({
                        last_active_at: new Date().toISOString(),
                        inactivity_notified: false,
                        ...(existingUser.password ? {} : { password: cleanPass }),
                    })
                    .eq('email', cleanEmail);

                onAuthSuccess({
                    ...existingUser,
                    password: existingUser.password || cleanPass,
                    isAdmin: false,
                });
            }
        } catch (err) {
            console.error('Auth error:', err);
            setErrorMsg('Database connection error. Please try again shortly.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="split-container">
            {/* Top Left: CikguAI Logo */}
            <div
                className="brand-logo"
                style={{
                    position: 'fixed',
                    top: '24px',
                    left: '32px',
                    marginBottom: 0,
                    zIndex: 20,
                    fontSize: '1.35rem',
                }}
            >
                CikguAI
            </div>

            {/* LEFT PANEL: LOG IN / SIGN UP FORM */}
            <div className="left-panel">
                <div className="auth-box" style={{ textAlign: 'center', maxWidth: '380px', width: '100%' }}>
                    {/* Log In / Sign Up Tab Switcher (Hidden in Admin Mode) */}
                    {!isAdminLogin && (
                        <div
                            style={{
                                display: 'flex',
                                background: '#f1f5f9',
                                padding: '4px',
                                borderRadius: '999px',
                                marginBottom: '1.5rem',
                                border: '1px solid #e2e8f0',
                            }}
                        >
                            <button
                                type="button"
                                onClick={() => {
                                    setAuthMode('login');
                                    setErrorMsg('');
                                }}
                                style={{
                                    flex: 1,
                                    padding: '0.5rem 0.75rem',
                                    borderRadius: '999px',
                                    border: 'none',
                                    fontSize: '0.84rem',
                                    fontWeight: 700,
                                    cursor: 'pointer',
                                    transition: 'all 0.2s ease',
                                    background: authMode === 'login' ? '#ffffff' : 'transparent',
                                    color: authMode === 'login' ? '#2563eb' : '#64748b',
                                    boxShadow: authMode === 'login' ? '0 2px 6px rgba(15,23,42,0.08)' : 'none',
                                }}
                            >
                                Log In
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    setAuthMode('signup');
                                    setErrorMsg('');
                                }}
                                style={{
                                    flex: 1,
                                    padding: '0.5rem 0.75rem',
                                    borderRadius: '999px',
                                    border: 'none',
                                    fontSize: '0.84rem',
                                    fontWeight: 700,
                                    cursor: 'pointer',
                                    transition: 'all 0.2s ease',
                                    background: authMode === 'signup' ? '#ffffff' : 'transparent',
                                    color: authMode === 'signup' ? '#2563eb' : '#64748b',
                                    boxShadow: authMode === 'signup' ? '0 2px 6px rgba(15,23,42,0.08)' : 'none',
                                }}
                            >
                                Sign Up
                            </button>
                        </div>
                    )}

                    <h1 style={{ fontSize: '1.7rem', fontWeight: 800, color: '#0f172a', marginBottom: '0.45rem' }}>
                        {isAdminLogin
                            ? 'CikguAI Admin Portal'
                            : authMode === 'login'
                                ? 'Be a Top Student, today!'
                                : 'Create Student Account'}
                    </h1>
                    <p className="subtitle" style={{ fontSize: '0.88rem', color: '#64748b', marginBottom: '1.4rem' }}>
                        {isAdminLogin
                            ? 'Sign in to review student ratings and platform feedback.'
                            : authMode === 'login'
                                ? 'Join top Malaysian students using CikguAI to stress less and learn faster.'
                                : 'Register your student email and set a password (minimum 8 digits) to get started.'}
                    </p>

                    <form onSubmit={handleSubmit} noValidate style={{ textAlign: 'left' }}>
                        {/* Email Field (Required) */}
                        <div className="form-group" style={{ marginBottom: '0.85rem' }}>
                            <label
                                style={{
                                    display: 'block',
                                    fontSize: '0.8rem',
                                    fontWeight: 700,
                                    color: '#334155',
                                    marginBottom: '0.35rem',
                                }}
                            >
                                {isAdminLogin ? 'Admin Email' : 'Student Email'} <span style={{ color: '#ef4444' }}>*</span>
                            </label>
                            <input
                                type="email"
                                required
                                className="input-field studdy-input"
                                placeholder={isAdminLogin ? 'admin@cikguai.com' : 'student@example.com'}
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                            />
                        </div>

                        {/* Password Field (Required & Min 8 Digits) */}
                        <div className="form-group" style={{ marginBottom: '1rem' }}>
                            <div
                                style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    marginBottom: '0.35rem',
                                }}
                            >
                                <label style={{ fontSize: '0.8rem', fontWeight: 700, color: '#334155' }}>
                                    {isAdminLogin ? 'Admin Password' : 'Password (Min. 8 Digits)'}{' '}
                                    <span style={{ color: '#ef4444' }}>*</span>
                                </label>
                                <span
                                    style={{
                                        fontSize: '0.75rem',
                                        fontWeight: 700,
                                        color: password.length >= 8 ? '#16a34a' : '#94a3b8',
                                    }}
                                >
                                    {password.length}/8 digits
                                </span>
                            </div>

                            <div style={{ position: 'relative' }}>
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    required
                                    minLength={8}
                                    className="input-field studdy-input"
                                    style={{ paddingRight: '4.2rem' }}
                                    placeholder={isAdminLogin ? 'Enter admin password' : 'Enter at least 8 digits'}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    style={{
                                        position: 'absolute',
                                        right: '14px',
                                        top: '50%',
                                        transform: 'translateY(-50%)',
                                        background: 'none',
                                        border: 'none',
                                        color: '#2563eb',
                                        fontSize: '0.78rem',
                                        fontWeight: 700,
                                        cursor: 'pointer',
                                    }}
                                >
                                    {showPassword ? 'Hide' : 'Show'}
                                </button>
                            </div>
                        </div>

                        {errorMsg && (
                            <p
                                className="error-text"
                                style={{
                                    textAlign: 'center',
                                    background: '#fef2f2',
                                    border: '1px solid #fecaca',
                                    padding: '0.55rem 0.75rem',
                                    borderRadius: '10px',
                                    marginBottom: '0.85rem',
                                    fontSize: '0.82rem',
                                }}
                            >
                                ⚠️ {errorMsg}
                            </p>
                        )}

                        <button type="submit" disabled={loading} className="btn-studdy-pill primary">
                            {loading
                                ? 'Checking Account...'
                                : isAdminLogin
                                    ? 'Sign In as Admin'
                                    : authMode === 'login'
                                        ? 'Continue with Email'
                                        : 'Sign Up & Continue →'}
                        </button>
                    </form>

                    <p style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '1.25rem', lineHeight: 1.4 }}>
                        {isAdminLogin ? (
                            <>
                                Student of CikguAI?{' '}
                                <span
                                    onClick={() => {
                                        setIsAdminLogin(false);
                                        setAuthMode('login');
                                        setErrorMsg('');
                                    }}
                                    style={{ color: '#2563eb', cursor: 'pointer', fontWeight: 700 }}
                                >
                                    Back to Student Login
                                </span>
                            </>
                        ) : (
                            <>
                                Admin of CikguAI?{' '}
                                <span
                                    onClick={() => {
                                        setIsAdminLogin(true);
                                        setErrorMsg('');
                                    }}
                                    style={{ color: '#2563eb', cursor: 'pointer', fontWeight: 700 }}
                                >
                                    Click Here
                                </span>
                            </>
                        )}
                    </p>
                </div>
            </div>

            {/* RIGHT PANEL: CikguAI Gradient + Mini Laptop Preview + Floating Feature Cards */}
            <div className="right-panel cikguai-brand-panel">
                <div className="showcase-wrapper">
                    {/* Mini Laptop Whiteboard Preview */}
                    <div className="mini-laptop-frame">
                        <div className="mini-laptop-screen">
                            <div className="mini-board-topbar">
                                <span style={{ fontSize: '0.62rem', fontWeight: 700, color: '#7c98f5', fontFamily: 'system-ui' }}>
                                    ← CikguAI
                                </span>
                                <span style={{ fontSize: '0.6rem', color: '#94a3b8', fontFamily: 'system-ui' }}>
                                    ↻ BM ⚙️
                                </span>
                            </div>

                            <div className="mini-board-grid">
                                <div className="mini-board-visual">
                                    <svg viewBox="0 0 110 115" width="95" height="100">
                                        <circle cx="48" cy="40" r="28" fill="#fef08a" stroke="#0f172a" strokeWidth="2" />
                                        <path d="M48 40 L48 12 A28 28 0 0 1 74 50 Z" fill="#bfdbfe" stroke="#0f172a" strokeWidth="2" />
                                        <path d="M48 40 L74 50 A28 28 0 0 1 32 63 Z" fill="#fbcfe8" stroke="#0f172a" strokeWidth="2" />
                                        <text x="53" y="34" fontSize="8" fontWeight="bold" fill="#0f172a">meN-</text>
                                        <text x="52" y="54" fontSize="8" fontWeight="bold" fill="#0f172a">-kan</text>
                                        <text x="27" y="42" fontSize="8" fontWeight="bold" fill="#0f172a">beR-</text>

                                        <rect x="12" y="78" width="76" height="26" rx="5" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.5" strokeDasharray="3 2" />
                                        <text x="18" y="90" fontSize="7.5" fill="#334155">1. Awalan (meN-)</text>
                                        <text x="18" y="100" fontSize="7.5" fill="#2563eb">2. Apitan (meN-...-kan)</text>
                                    </svg>
                                </div>

                                <div className="mini-board-notes">
                                    <div className="mini-board-title">Imbuhan Bahasa</div>
                                    <div className="mini-board-line">
                                        Kata Dasar: <strong>baca</strong>
                                    </div>
                                    <div className="mini-board-formula">
                                        Subjek + <span className="mini-red-circle">membacakan</span> ✏️
                                    </div>
                                    <div className="mini-board-line" style={{ fontSize: '0.82rem', color: '#475569' }}>
                                        "Ali membacakan adiknya buku."
                                    </div>
                                </div>
                            </div>

                            <div className="mini-board-footer">
                                <span className="mini-avatar-dot">👨🏻‍🏫</span>
                                <span className="mini-input-bar">Taip jawapan atau soalan...</span>
                            </div>
                        </div>
                        <div className="mini-laptop-base"></div>
                    </div>

                    {/* 3 Floating White Feature Cards */}
                    <div className="floating-feature-stack">
                        <div className="floating-white-card">
                            <div className="floating-card-icon" style={{ background: '#eff6ff', color: '#2563eb' }}>
                                📖
                            </div>
                            <div>
                                <h4>Learn any topic</h4>
                                <p>Use your own school notes or just ask</p>
                            </div>
                        </div>

                        <div className="floating-white-card">
                            <div className="floating-card-icon" style={{ background: '#f5f3ff', color: '#7c3aed' }}>
                                ⚡
                            </div>
                            <div>
                                <h4>Prepare for exam</h4>
                                <p>Review syllabus and practice with clues</p>
                            </div>
                        </div>

                        <div className="floating-white-card">
                            <div className="floating-card-icon" style={{ background: '#fdf2f8', color: '#db2777' }}>
                                ✏️
                            </div>
                            <div>
                                <h4>Help with homework</h4>
                                <p>Learn how to solve it step by step</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}