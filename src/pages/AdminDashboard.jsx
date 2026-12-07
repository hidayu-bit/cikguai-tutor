import { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import { getStudentAnimalAvatar } from '../utils/avatars';

export default function AdminDashboard({ onLogout }) {
    const [adminFeedbackList, setAdminFeedbackList] = useState([]);
    const [adminFeedbackLoading, setAdminFeedbackLoading] = useState(false);
    const [adminStarFilter, setAdminStarFilter] = useState('all'); // 'all' | 5 | 4 | 3 | 2 | 1

    const fetchAdminFeedback = async () => {
        setAdminFeedbackLoading(true);
        try {
            const [{ data: feedbackData, error: fbError }, { data: profilesData }] = await Promise.all([
                supabase.from('user_feedback').select('*').order('created_at', { ascending: false }),
                supabase.from('profiles').select('email, avatar_url, animal_avatar, preferred_tutor'),
            ]);

            if (fbError) throw fbError;

            const profileMap = {};
            (profilesData || []).forEach((p) => {
                if (p.email) profileMap[p.email.toLowerCase()] = p;
            });

            const enriched = (feedbackData || []).map((fb) => ({
                ...fb,
                studentProfile: fb.user_email ? profileMap[fb.user_email.toLowerCase()] || null : null,
            }));

            setAdminFeedbackList(enriched);
        } catch (err) {
            console.error('Error fetching admin feedback:', err);
        } finally {
            setAdminFeedbackLoading(false);
        }
    };

    useEffect(() => {
        fetchAdminFeedback();
    }, []);

    const totalReviews = adminFeedbackList.length;
    const avgRating =
        totalReviews > 0
            ? (
                adminFeedbackList.reduce((acc, item) => acc + (Number(item.rating) || 0), 0) /
                totalReviews
            ).toFixed(1)
            : '0.0';

    const filteredFeedback =
        adminStarFilter === 'all'
            ? adminFeedbackList
            : adminFeedbackList.filter((item) => Number(item.rating) === Number(adminStarFilter));

    return (
        <div
            style={{
                minHeight: '100vh',
                // Latar belakang lembut menggunakan warna gradient logo CikguAI (Periwinkle -> Lavender -> Soft Pink)
                background: 'linear-gradient(135deg, #E8EEFC 0%, #F1EBFA 52%, #FCEBF3 100%)',
                color: '#1E293B',
                fontFamily: 'inherit',
            }}
        >
            {/* Crisp White Top Navigation Bar */}
            <div
                style={{
                    background: 'rgba(255, 255, 255, 0.92)',
                    backdropFilter: 'blur(8px)',
                    borderBottom: '1px solid #E2E6F3',
                    padding: '1.25rem 1.5rem',
                }}
            >
                <div
                    style={{
                        maxWidth: '1360px',
                        width: '100%',
                        margin: '0 auto',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: '1rem',
                    }}
                >
                    <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            {/* Logo CikguAI menggunakan gradient asal */}
                            <span
                                style={{
                                    fontSize: '1.6rem',
                                    fontWeight: 900,
                                    letterSpacing: '-0.02em',
                                    background: 'linear-gradient(90deg, #7B93F0 0%, #B485D6 55%, #E682B4 100%)',
                                    WebkitBackgroundClip: 'text',
                                    WebkitTextFillColor: 'transparent',
                                    display: 'inline-block',
                                }}
                            >
                                CikguAI
                            </span>
                            <span
                                style={{
                                    background: '#EEF2FC',
                                    color: '#5A7CE2',
                                    border: '1px solid #D5E0FA',
                                    fontSize: '0.72rem',
                                    fontWeight: 700,
                                    letterSpacing: '0.02em',
                                    padding: '3px 9px',
                                    borderRadius: '6px',
                                }}
                            >
                                Admin Portal
                            </span>
                        </div>
                        <p style={{ margin: '0.3rem 0 0 0', color: '#475569', fontSize: '0.88rem' }}>
                            Student Star Ratings & Feedback Log
                        </p>
                    </div>

                    <div style={{ display: 'flex', gap: '0.55rem' }}>
                        <button
                            type="button"
                            onClick={fetchAdminFeedback}
                            style={{
                                background: '#FFFFFF',
                                border: '1px solid #CBD5E1',
                                borderRadius: '8px',
                                padding: '0.45rem 0.95rem',
                                fontSize: '0.83rem',
                                fontWeight: 600,
                                color: '#1E293B',
                                cursor: 'pointer',
                            }}
                        >
                            ↻ Refresh
                        </button>
                        <button
                            type="button"
                            onClick={onLogout}
                            style={{
                                background: '#FFF5F7',
                                border: '1px solid #F5C2D1',
                                borderRadius: '8px',
                                padding: '0.45rem 0.95rem',
                                fontSize: '0.83rem',
                                fontWeight: 700,
                                color: '#BE3455',
                                cursor: 'pointer',
                            }}
                        >
                            Log out
                        </button>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div style={{ maxWidth: '1360px', width: '100%', boxSizing: 'border-box', margin: '0 auto', padding: '1.75rem 2.5rem 2.5rem' }}>
                {/* Cobalt Hero Metric Strip */}
                <div
                    style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                        background: '#3158bb',
                        borderRadius: '14px',
                        marginBottom: '1.35rem',
                        overflow: 'hidden',
                        boxShadow: '0 4px 14px rgba(36, 84, 184, 0.14)',
                    }}
                >
                    <div
                        style={{
                            padding: '1.4rem 1.65rem',
                            borderRight: '1px solid rgba(255, 255, 255, 0.18)',
                        }}
                    >
                        <div style={{ fontSize: '0.8rem', fontWeight: 600, color: '#DBEAFE' }}>
                            Average Rating
                        </div>
                        <div
                            style={{
                                display: 'flex',
                                alignItems: 'baseline',
                                gap: '7px',
                                marginTop: '0.35rem',
                                fontVariantNumeric: 'tabular-nums',
                            }}
                        >
                            <span style={{ fontSize: '2.15rem', fontWeight: 800, color: '#FFFFFF' }}>
                                {avgRating}
                            </span>
                            <span style={{ fontSize: '1.25rem', color: '#FACC15' }}>★</span>
                            <span style={{ fontSize: '0.84rem', color: '#BFDBFE' }}>/ 5.0</span>
                        </div>
                    </div>

                    <div style={{ padding: '1.4rem 1.65rem' }}>
                        <div style={{ fontSize: '0.8rem', fontWeight: 600, color: '#DBEAFE' }}>
                            Total Student Reviews
                        </div>
                        <div
                            style={{
                                fontSize: '2.15rem',
                                fontWeight: 800,
                                color: '#FFFFFF',
                                marginTop: '0.35rem',
                                fontVariantNumeric: 'tabular-nums',
                            }}
                        >
                            {totalReviews}
                        </div>
                    </div>
                </div>

                {/* Filter Pills */}
                <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', marginBottom: '1.1rem' }}>
                    {['all', 5, 4, 3, 2, 1].map((filterVal) => {
                        const active = adminStarFilter === filterVal;
                        return (
                            <button
                                key={filterVal}
                                type="button"
                                onClick={() => setAdminStarFilter(filterVal)}
                                style={{
                                    background: active ? '#2454B8' : 'rgba(255, 255, 255, 0.85)',
                                    color: active ? '#FFFFFF' : '#1E3A8A',
                                    border: active ? '1px solid #2454B8' : '1px solid #CBD7F5',
                                    borderRadius: '8px',
                                    padding: '0.4rem 0.9rem',
                                    fontSize: '0.82rem',
                                    fontWeight: 700,
                                    cursor: 'pointer',
                                    fontVariantNumeric: 'tabular-nums',
                                }}
                            >
                                {filterVal === 'all' ? `All (${totalReviews})` : `${filterVal} ★`}
                            </button>
                        );
                    })}
                </div>

                {/* Clean White Feedback Card */}
                <div
                    style={{
                        background: '#FFFFFF',
                        borderRadius: '14px',
                        border: '1px solid #DCE2F2',
                        boxShadow: '0 2px 10px rgba(90, 124, 226, 0.05)',
                        overflow: 'hidden',
                    }}
                >
                    {adminFeedbackLoading ? (
                        <p style={{ textAlign: 'center', color: '#64748B', padding: '2.25rem 0', margin: 0 }}>
                            Loading student feedback...
                        </p>
                    ) : filteredFeedback.length === 0 ? (
                        <p style={{ textAlign: 'center', color: '#64748B', padding: '2.25rem 0', margin: 0 }}>
                            No feedback entries logged under this rating filter.
                        </p>
                    ) : (
                        <div>
                            {filteredFeedback.map((fb, idx) => {
                                const reviewerAnimal = getStudentAnimalAvatar(fb.user_email);
                                return (
                                    <div
                                        key={fb.id}
                                        style={{
                                            padding: '1.15rem 1.45rem',
                                            borderBottom:
                                                idx !== filteredFeedback.length - 1 ? '1px solid #EEF1F8' : 'none',
                                            display: 'flex',
                                            gap: '0.95rem',
                                            alignItems: 'flex-start',
                                        }}
                                    >
                                        {/* Student Animal Avatar */}
                                        <div
                                            style={{
                                                width: '38px',
                                                height: '38px',
                                                borderRadius: '50%',
                                                border: `2px solid ${reviewerAnimal.border}`,
                                                background: reviewerAnimal.bg,
                                                fontSize: '1.15rem',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                flexShrink: 0,
                                                marginTop: '2px',
                                            }}
                                        >
                                            {reviewerAnimal.emoji}
                                        </div>

                                        <div style={{ flex: 1, minWidth: 0 }}>
                                            <div
                                                style={{
                                                    display: 'flex',
                                                    justifyContent: 'space-between',
                                                    alignItems: 'center',
                                                    flexWrap: 'wrap',
                                                    gap: '0.5rem',
                                                    marginBottom: '0.35rem',
                                                }}
                                            >
                                                <div>
                                                    <span style={{ fontWeight: 700, color: '#0F172A', fontSize: '0.92rem' }}>
                                                        {fb.username || 'Student'}
                                                    </span>
                                                    <span style={{ color: '#64748B', fontSize: '0.8rem', marginLeft: '8px' }}>
                                                        {fb.user_email || 'No email'}
                                                    </span>
                                                </div>

                                                <div
                                                    style={{
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        gap: '10px',
                                                        fontVariantNumeric: 'tabular-nums',
                                                    }}
                                                >
                                                    <span style={{ color: '#F4B41A', fontSize: '0.95rem', letterSpacing: '1.5px' }}>
                                                        {'★'.repeat(Number(fb.rating) || 0)}
                                                        <span style={{ color: '#CBD5E1' }}>
                                                            {'★'.repeat(Math.max(0, 5 - (Number(fb.rating) || 0)))}
                                                        </span>
                                                    </span>
                                                    <span style={{ fontSize: '0.76rem', color: '#64748B' }}>
                                                        {fb.created_at ? new Date(fb.created_at).toLocaleDateString() : ''}
                                                    </span>
                                                </div>
                                            </div>

                                            <p style={{ margin: 0, color: '#334155', fontSize: '0.88rem', lineHeight: 1.5 }}>
                                                {fb.comment ? (
                                                    fb.comment
                                                ) : (
                                                    <span style={{ color: '#64748B', fontStyle: 'italic' }}>
                                                        No written comment provided.
                                                    </span>
                                                )}
                                            </p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}