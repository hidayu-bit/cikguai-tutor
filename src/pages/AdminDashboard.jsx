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
                background: '#F8F7F4',
                color: '#1E2433',
                padding: '2.25rem 1.5rem',
                fontFamily: 'inherit',
            }}
        >
            <div style={{ maxWidth: '880px', margin: '0 auto' }}>
                {/* Clean Top Bar */}
                <div
                    style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: '1rem',
                        paddingBottom: '1.25rem',
                        borderBottom: '1px solid #E2E0D8',
                        marginBottom: '1.5rem',
                    }}
                >
                    <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <span
                                style={{
                                    fontSize: '1.5rem',
                                    fontWeight: 900,
                                    letterSpacing: '-0.02em',
                                    color: '#5A7CE2',
                                }}
                            >
                                Cikgu<span style={{ color: '#D96B98' }}>AI</span>
                            </span>
                            <span
                                style={{
                                    background: '#EEF2FC',
                                    color: '#5A7CE2',
                                    border: '1px solid #D5E0FA',
                                    fontSize: '0.72rem',
                                    fontWeight: 700,
                                    letterSpacing: '0.03em',
                                    padding: '3px 8px',
                                    borderRadius: '6px',
                                }}
                            >
                                Admin Portal
                            </span>
                        </div>
                        <p style={{ margin: '0.35rem 0 0 0', color: '#64748B', fontSize: '0.88rem' }}>
                            Student Star Ratings & Feedback Log
                        </p>
                    </div>

                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button
                            type="button"
                            onClick={fetchAdminFeedback}
                            style={{
                                background: '#FFFFFF',
                                border: '1px solid #D8D5CC',
                                borderRadius: '8px',
                                padding: '0.45rem 0.95rem',
                                fontSize: '0.83rem',
                                fontWeight: 600,
                                color: '#1E2433',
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

                {/* Unified Metrics Panel */}
                <div
                    style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                        background: '#FFFFFF',
                        borderRadius: '12px',
                        border: '1px solid #E2E0D8',
                        marginBottom: '1.5rem',
                        overflow: 'hidden',
                    }}
                >
                    <div
                        style={{
                            padding: '1.25rem 1.5rem',
                            borderRight: '1px solid #E2E0D8',
                        }}
                    >
                        <div style={{ fontSize: '0.78rem', fontWeight: 600, color: '#64748B' }}>
                            Average Rating
                        </div>
                        <div
                            style={{
                                display: 'flex',
                                alignItems: 'baseline',
                                gap: '6px',
                                marginTop: '0.35rem',
                                fontVariantNumeric: 'tabular-nums',
                            }}
                        >
                            <span style={{ fontSize: '2rem', fontWeight: 800, color: '#1E2433' }}>
                                {avgRating}
                            </span>
                            <span style={{ fontSize: '1.2rem', color: '#F4B41A' }}>★</span>
                            <span style={{ fontSize: '0.82rem', color: '#94A3B8' }}>/ 5.0</span>
                        </div>
                    </div>

                    <div style={{ padding: '1.25rem 1.5rem' }}>
                        <div style={{ fontSize: '0.78rem', fontWeight: 600, color: '#64748B' }}>
                            Total Student Reviews
                        </div>
                        <div
                            style={{
                                fontSize: '2rem',
                                fontWeight: 800,
                                color: '#1E2433',
                                marginTop: '0.35rem',
                                fontVariantNumeric: 'tabular-nums',
                            }}
                        >
                            {totalReviews}
                        </div>
                    </div>
                </div>

                {/* Segmented Filter Tabs */}
                <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
                    {['all', 5, 4, 3, 2, 1].map((filterVal) => {
                        const active = adminStarFilter === filterVal;
                        return (
                            <button
                                key={filterVal}
                                type="button"
                                onClick={() => setAdminStarFilter(filterVal)}
                                style={{
                                    background: active ? '#5A7CE2' : '#FFFFFF',
                                    color: active ? '#FFFFFF' : '#475569',
                                    border: active ? '1px solid #5A7CE2' : '1px solid #D8D5CC',
                                    borderRadius: '8px',
                                    padding: '0.38rem 0.85rem',
                                    fontSize: '0.82rem',
                                    fontWeight: 600,
                                    cursor: 'pointer',
                                    fontVariantNumeric: 'tabular-nums',
                                }}
                            >
                                {filterVal === 'all' ? `All (${totalReviews})` : `${filterVal} ★`}
                            </button>
                        );
                    })}
                </div>

                {/* Flush Review List */}
                <div
                    style={{
                        background: '#FFFFFF',
                        borderRadius: '12px',
                        border: '1px solid #E2E0D8',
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
                                            padding: '1.1rem 1.4rem',
                                            borderBottom: idx !== filteredFeedback.length - 1 ? '1px solid #EFECE6' : 'none',
                                            display: 'flex',
                                            gap: '0.9rem',
                                            alignItems: 'flex-start',
                                        }}
                                    >
                                        {/* Student Animal Avatar */}
                                        <div
                                            style={{
                                                width: '36px',
                                                height: '36px',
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
                                                    <span style={{ fontWeight: 700, color: '#1E2433', fontSize: '0.92rem' }}>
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
                                                        <span style={{ color: '#E2E0D8' }}>
                                                            {'★'.repeat(Math.max(0, 5 - (Number(fb.rating) || 0)))}
                                                        </span>
                                                    </span>
                                                    <span style={{ fontSize: '0.76rem', color: '#94A3B8' }}>
                                                        {fb.created_at ? new Date(fb.created_at).toLocaleDateString() : ''}
                                                    </span>
                                                </div>
                                            </div>

                                            <p style={{ margin: 0, color: '#334155', fontSize: '0.88rem', lineHeight: 1.5 }}>
                                                {fb.comment ? (
                                                    fb.comment
                                                ) : (
                                                    <span style={{ color: '#94A3B8', fontStyle: 'italic' }}>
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