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

    const fiveStarCount = adminFeedbackList.filter((item) => Number(item.rating) === 5).length;
    const positiveRate =
        totalReviews > 0
            ? Math.round(
                (adminFeedbackList.filter((item) => Number(item.rating) >= 4).length / totalReviews) *
                100
            )
            : 0;

    const latestReviewDate =
        totalReviews > 0 && adminFeedbackList[0]?.created_at
            ? new Date(adminFeedbackList[0].created_at).toLocaleDateString('en-GB', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
            })
            : '—';

    const ratingCounts = [5, 4, 3, 2, 1].map((star) => {
        const count = adminFeedbackList.filter((item) => Number(item.rating) === star).length;
        const pct = totalReviews > 0 ? Math.round((count / totalReviews) * 100) : 0;
        return { star, count, pct };
    });

    const filteredFeedback =
        adminStarFilter === 'all'
            ? adminFeedbackList
            : adminFeedbackList.filter((item) => Number(item.rating) === Number(adminStarFilter));

    const kpiCardStyle = {
        background: 'linear-gradient(135deg, #F5F2FF 0%, #EDE7FF 100%)',
        border: '1px solid #DDD4F8',
        borderRadius: '10px',
        padding: '1.25rem 1.5rem',
        boxShadow: '0 1px 3px rgba(134, 103, 205, 0.06)',
    };

    return (
        <div
            style={{
                minHeight: '100vh',
                display: 'flex',
                flexDirection: 'column',
                background: 'linear-gradient(135deg, #F3F5FE 0%, #F7F4FD 55%, #FDF4F9 100%)',
                color: '#1E293B',
                fontFamily: 'inherit',
            }}
        >
            {/* Crisp White Top Navigation Bar */}
            <div
                style={{
                    background: 'rgba(255, 255, 255, 0.94)',
                    backdropFilter: 'blur(8px)',
                    borderBottom: '1px solid #E2E8F0',
                    padding: '1.05rem clamp(1rem, 4vw, 2.5rem)',
                }}
            >
                <div
                    style={{
                        maxWidth: '100%',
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
                                    background: '#EEF2FF',
                                    color: '#4F46E5',
                                    border: '1px solid #C7D2FE',
                                    fontSize: '0.72rem',
                                    fontWeight: 600,
                                    letterSpacing: '0.01em',
                                    padding: '2px 9px',
                                    borderRadius: '6px',
                                }}
                            >
                                Admin Portal
                            </span>
                        </div>
                        <p style={{ margin: '0.2rem 0 0 0', color: '#64748B', fontSize: '0.85rem' }}>
                            Student Star Ratings & Feedback Log
                        </p>
                    </div>

                    <div style={{ display: 'flex', gap: '0.6rem' }}>
                        <button
                            type="button"
                            onClick={fetchAdminFeedback}
                            style={{
                                background: '#FFFFFF',
                                border: '1px solid #CBD5E1',
                                borderRadius: '8px',
                                padding: '0.45rem 0.95rem',
                                fontSize: '0.82rem',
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
                                fontSize: '0.82rem',
                                fontWeight: 600,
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
            <div
                style={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    maxWidth: '100%',
                    width: '100%',
                    boxSizing: 'border-box',
                    margin: '0 auto',
                    padding: '1.25rem clamp(1rem, 4vw, 2.5rem) 2.25rem',
                }}
            >
                {/* 4 Soft Lavender KPI Cards */}
                <div
                    style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                        gap: '1.1rem',
                        marginBottom: '1.5rem',
                    }}
                >
                    <div style={kpiCardStyle}>
                        <div style={{ fontSize: '0.8rem', fontWeight: 600, color: '#475569' }}>
                            Average Rating
                        </div>
                        <div
                            style={{
                                display: 'flex',
                                alignItems: 'baseline',
                                gap: '6px',
                                marginTop: '0.4rem',
                                fontVariantNumeric: 'tabular-nums',
                            }}
                        >
                            <span style={{ fontSize: '1.9rem', fontWeight: 700, color: '#0F172A' }}>
                                {avgRating}
                            </span>
                            <span style={{ fontSize: '1.15rem', color: '#F59E0B' }}>★</span>
                            <span style={{ fontSize: '0.82rem', color: '#64748B' }}>/ 5.0</span>
                        </div>
                    </div>

                    <div style={kpiCardStyle}>
                        <div style={{ fontSize: '0.8rem', fontWeight: 600, color: '#475569' }}>
                            Total Student Reviews
                        </div>
                        <div
                            style={{
                                fontSize: '1.9rem',
                                fontWeight: 700,
                                color: '#0F172A',
                                marginTop: '0.4rem',
                                fontVariantNumeric: 'tabular-nums',
                            }}
                        >
                            {totalReviews}
                        </div>
                    </div>

                    <div style={kpiCardStyle}>
                        <div style={{ fontSize: '0.8rem', fontWeight: 600, color: '#475569' }}>
                            Positive Satisfaction (4–5 ★)
                        </div>
                        <div
                            style={{
                                display: 'flex',
                                alignItems: 'baseline',
                                gap: '8px',
                                marginTop: '0.4rem',
                                fontVariantNumeric: 'tabular-nums',
                            }}
                        >
                            <span style={{ fontSize: '1.9rem', fontWeight: 700, color: '#0F172A' }}>
                                {positiveRate}%
                            </span>
                            <span style={{ fontSize: '0.8rem', color: '#64748B' }}>
                                ({fiveStarCount} five-star)
                            </span>
                        </div>
                    </div>

                    <div style={kpiCardStyle}>
                        <div style={{ fontSize: '0.8rem', fontWeight: 600, color: '#475569' }}>
                            Latest Review Submitted
                        </div>
                        <div
                            style={{
                                fontSize: '1.55rem',
                                fontWeight: 700,
                                color: '#0F172A',
                                marginTop: '0.55rem',
                                fontVariantNumeric: 'tabular-nums',
                            }}
                        >
                            {latestReviewDate}
                        </div>
                    </div>
                </div>

                {/* 2-Column Workspace Grid */}
                <div
                    style={{
                        flex: 1,
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: '1.25rem',
                        alignItems: 'flex-start',
                        width: '100%',
                    }}
                >
                    {/* Left Column: Clean Rating Breakdown Card */}
                    <div
                        style={{
                            flex: '1 1 280px',
                            maxWidth: '100%',
                            background: '#FFFFFF',
                            borderRadius: '10px',
                            border: '1px solid #E2E8F0',
                            boxShadow: '0 1px 3px rgba(15, 23, 42, 0.03)',
                            padding: '1.35rem',
                            boxSizing: 'border-box',
                        }}
                    >
                        <div
                            style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                marginBottom: '1rem',
                            }}
                        >
                            <h3 style={{ margin: 0, fontSize: '0.94rem', fontWeight: 700, color: '#0F172A' }}>
                                Rating Breakdown
                            </h3>
                            {adminStarFilter !== 'all' && (
                                <button
                                    type="button"
                                    onClick={() => setAdminStarFilter('all')}
                                    style={{
                                        background: 'transparent',
                                        border: 'none',
                                        color: '#6366F1',
                                        fontSize: '0.76rem',
                                        fontWeight: 600,
                                        cursor: 'pointer',
                                        padding: 0,
                                    }}
                                >
                                    Reset
                                </button>
                            )}
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                            {ratingCounts.map(({ star, count, pct }) => {
                                const isSelected = Number(adminStarFilter) === star;
                                return (
                                    <button
                                        key={star}
                                        type="button"
                                        onClick={() => setAdminStarFilter(isSelected ? 'all' : star)}
                                        style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '10px',
                                            width: '100%',
                                            background: isSelected ? '#F5F3FF' : 'transparent',
                                            border: isSelected
                                                ? '1px solid #C4B5FD'
                                                : '1px solid transparent',
                                            borderRadius: '8px',
                                            padding: '6px 8px',
                                            cursor: 'pointer',
                                            textAlign: 'left',
                                            transition: 'background 0.15s ease',
                                        }}
                                    >
                                        <span
                                            style={{
                                                width: '34px',
                                                fontSize: '0.82rem',
                                                fontWeight: 600,
                                                color: '#1E293B',
                                                fontVariantNumeric: 'tabular-nums',
                                            }}
                                        >
                                            {star} <span style={{ color: '#F59E0B' }}>★</span>
                                        </span>
                                        <div
                                            style={{
                                                flex: 1,
                                                height: '8px',
                                                background: '#F1F5F9',
                                                borderRadius: '999px',
                                                overflow: 'hidden',
                                            }}
                                        >
                                            <div
                                                style={{
                                                    width: `${pct}%`,
                                                    height: '100%',
                                                    background: '#7C5CFC',
                                                    borderRadius: '999px',
                                                    transition: 'width 0.3s ease',
                                                }}
                                            />
                                        </div>
                                        <span
                                            style={{
                                                width: '58px',
                                                textAlign: 'right',
                                                fontSize: '0.78rem',
                                                fontWeight: 500,
                                                color: '#64748B',
                                                fontVariantNumeric: 'tabular-nums',
                                                whiteSpace: 'nowrap',
                                            }}
                                        >
                                            {count} ({pct}%)
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Right Column: Student Feedback Feed with Inline Filter Tabs */}
                    <div
                        style={{
                            flex: '999 1 320px',
                            minWidth: 0,
                            maxWidth: '100%',
                            background: '#FFFFFF',
                            borderRadius: '10px',
                            border: '1px solid #E2E8F0',
                            boxShadow: '0 1px 3px rgba(15, 23, 42, 0.03)',
                            display: 'flex',
                            flexDirection: 'column',
                            overflow: 'hidden',
                            minHeight: '420px',
                            boxSizing: 'border-box',
                        }}
                    >
                        <div
                            style={{
                                padding: '0.95rem 1.45rem',
                                borderBottom: '1px solid #E2E8F0',
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                flexWrap: 'wrap',
                                gap: '0.75rem',
                                background: '#FFFFFF',
                            }}
                        >
                            <span style={{ fontSize: '0.94rem', fontWeight: 700, color: '#0F172A' }}>
                                {adminStarFilter === 'all'
                                    ? 'All Student Feedback'
                                    : `${adminStarFilter}-Star Student Feedback`}
                            </span>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem', flexWrap: 'wrap' }}>
                                <span
                                    style={{
                                        fontSize: '0.78rem',
                                        fontWeight: 500,
                                        color: '#64748B',
                                    }}
                                >
                                    Showing {filteredFeedback.length} of {totalReviews}
                                </span>

                                {/* Clean Segmented Quick Filter Bar */}
                                <div
                                    style={{
                                        display: 'inline-flex',
                                        flexWrap: 'wrap',
                                        border: '1px solid #E2E8F0',
                                        borderRadius: '8px',
                                        overflow: 'hidden',
                                        background: '#FFFFFF',
                                    }}
                                >
                                    {['all', 5, 4, 3, 2, 1].map((filterVal, idx, arr) => {
                                        const active = adminStarFilter === filterVal;
                                        return (
                                            <button
                                                key={filterVal}
                                                type="button"
                                                onClick={() => setAdminStarFilter(filterVal)}
                                                style={{
                                                    background: active ? '#F3F0FF' : '#FFFFFF',
                                                    color: active ? '#6D28D9' : '#475569',
                                                    border: 'none',
                                                    borderRight:
                                                        idx !== arr.length - 1 ? '1px solid #E2E8F0' : 'none',
                                                    padding: '0.35rem 0.7rem',
                                                    fontSize: '0.78rem',
                                                    fontWeight: active ? 600 : 500,
                                                    cursor: 'pointer',
                                                    fontVariantNumeric: 'tabular-nums',
                                                    transition: 'background 0.15s ease',
                                                }}
                                            >
                                                {filterVal === 'all' ? `All (${totalReviews})` : `${filterVal}★`}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>

                        {adminFeedbackLoading ? (
                            <p style={{ textAlign: 'center', color: '#64748B', padding: '3rem 0', margin: 0 }}>
                                Loading student feedback...
                            </p>
                        ) : filteredFeedback.length === 0 ? (
                            <div
                                style={{
                                    flex: 1,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    color: '#64748B',
                                    padding: '3rem 1.5rem',
                                    fontSize: '0.88rem',
                                }}
                            >
                                No feedback entries logged under this rating filter.
                            </div>
                        ) : (
                            <div style={{ flex: 1 }}>
                                {filteredFeedback.map((fb, idx) => {
                                    const reviewerAnimal = getStudentAnimalAvatar(fb.user_email);
                                    const tutorUsed = fb.studentProfile?.preferred_tutor;
                                    return (
                                        <div
                                            key={fb.id}
                                            style={{
                                                padding: '1.2rem 1.45rem',
                                                borderBottom:
                                                    idx !== filteredFeedback.length - 1
                                                        ? '1px solid #F1F5F9'
                                                        : 'none',
                                                display: 'flex',
                                                gap: '0.95rem',
                                                alignItems: 'flex-start',
                                            }}
                                        >
                                            {/* Student Animal Avatar */}
                                            <div
                                                style={{
                                                    width: '40px',
                                                    height: '40px',
                                                    borderRadius: '50%',
                                                    border: `2px solid ${reviewerAnimal.border}`,
                                                    background: reviewerAnimal.bg,
                                                    fontSize: '1.2rem',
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
                                                    <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                                                        <span style={{ fontWeight: 600, color: '#0F172A', fontSize: '0.92rem' }}>
                                                            {fb.username || 'Student'}
                                                        </span>
                                                        <span style={{ color: '#64748B', fontSize: '0.8rem' }}>
                                                            {fb.user_email || 'No email'}
                                                        </span>
                                                        {tutorUsed && (
                                                            <span
                                                                style={{
                                                                    background: '#F1F5F9',
                                                                    color: '#475569',
                                                                    fontSize: '0.72rem',
                                                                    fontWeight: 500,
                                                                    padding: '2px 8px',
                                                                    borderRadius: '6px',
                                                                }}
                                                            >
                                                                Tutor: {tutorUsed}
                                                            </span>
                                                        )}
                                                    </div>

                                                    <div
                                                        style={{
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            gap: '10px',
                                                            fontVariantNumeric: 'tabular-nums',
                                                        }}
                                                    >
                                                        <span
                                                            style={{
                                                                color: '#F59E0B',
                                                                fontSize: '0.95rem',
                                                                letterSpacing: '1.5px',
                                                            }}
                                                        >
                                                            {'★'.repeat(Number(fb.rating) || 0)}
                                                            <span style={{ color: '#E2E8F0' }}>
                                                                {'★'.repeat(Math.max(0, 5 - (Number(fb.rating) || 0)))}
                                                            </span>
                                                        </span>
                                                        <span style={{ fontSize: '0.76rem', color: '#64748B' }}>
                                                            {fb.created_at
                                                                ? new Date(fb.created_at).toLocaleDateString()
                                                                : ''}
                                                        </span>
                                                    </div>
                                                </div>

                                                <p
                                                    style={{
                                                        margin: 0,
                                                        color: '#334155',
                                                        fontSize: '0.88rem',
                                                        lineHeight: 1.55,
                                                    }}
                                                >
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
        </div>
    );
}