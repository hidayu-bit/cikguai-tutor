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

    return (
        <div
            style={{
                minHeight: '100vh',
                display: 'flex',
                flexDirection: 'column',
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
                    padding: '1.15rem 2.5rem',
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
                        <p style={{ margin: '0.25rem 0 0 0', color: '#475569', fontSize: '0.88rem' }}>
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
                                padding: '0.5rem 1rem',
                                fontSize: '0.84rem',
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
                                padding: '0.5rem 1rem',
                                fontSize: '0.84rem',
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
            <div
                style={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    maxWidth: '100%',
                    width: '100%',
                    boxSizing: 'border-box',
                    margin: '0 auto',
                    padding: '1.65rem 2.5rem 2.25rem',
                }}
            >
                {/* Cobalt Hero Metric Strip (4 Balanced Columns) */}
                <div
                    style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                        background: '#8667cdd4',
                        borderRadius: '14px',
                        marginBottom: '1.5rem',
                        overflow: 'hidden',
                        boxShadow: '0 4px 16px rgba(36, 84, 184, 0.14)',
                    }}
                >
                    <div
                        style={{
                            padding: '1.35rem 1.65rem',
                            borderRight: '1px solid rgba(255, 255, 255, 0.16)',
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

                    <div
                        style={{
                            padding: '1.35rem 1.65rem',
                            borderRight: '1px solid rgba(255, 255, 255, 0.16)',
                        }}
                    >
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

                    <div
                        style={{
                            padding: '1.35rem 1.65rem',
                            borderRight: '1px solid rgba(255, 255, 255, 0.16)',
                        }}
                    >
                        <div style={{ fontSize: '0.8rem', fontWeight: 600, color: '#DBEAFE' }}>
                            Positive Satisfaction (4–5 ★)
                        </div>
                        <div
                            style={{
                                display: 'flex',
                                alignItems: 'baseline',
                                gap: '8px',
                                marginTop: '0.35rem',
                                fontVariantNumeric: 'tabular-nums',
                            }}
                        >
                            <span style={{ fontSize: '2.15rem', fontWeight: 800, color: '#FFFFFF' }}>
                                {positiveRate}%
                            </span>
                            <span style={{ fontSize: '0.82rem', color: '#BFDBFE' }}>
                                ({fiveStarCount} five-star)
                            </span>
                        </div>
                    </div>

                    <div style={{ padding: '1.35rem 1.65rem' }}>
                        <div style={{ fontSize: '0.8rem', fontWeight: 600, color: '#DBEAFE' }}>
                            Latest Review Submitted
                        </div>
                        <div
                            style={{
                                fontSize: '1.65rem',
                                fontWeight: 800,
                                color: '#FFFFFF',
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
                        display: 'grid',
                        gridTemplateColumns: 'minmax(280px, 340px) 1fr',
                        gap: '1.5rem',
                        alignItems: 'stretch',
                    }}
                >
                    {/* Left Column: Rating Breakdown & Filter Card */}
                    <div
                        style={{
                            background: '#FFFFFF',
                            borderRadius: '14px',
                            border: '1px solid #DCE2F2',
                            boxShadow: '0 2px 10px rgba(90, 124, 226, 0.05)',
                            padding: '1.45rem',
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'space-between',
                            gap: '1.5rem',
                        }}
                    >
                        <div>
                            <div
                                style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    marginBottom: '1.1rem',
                                }}
                            >
                                <h3 style={{ margin: 0, fontSize: '0.96rem', fontWeight: 800, color: '#0F172A' }}>
                                    Rating Breakdown
                                </h3>
                                {adminStarFilter !== 'all' && (
                                    <button
                                        type="button"
                                        onClick={() => setAdminStarFilter('all')}
                                        style={{
                                            background: 'transparent',
                                            border: 'none',
                                            color: '#8667cdd4',
                                            fontSize: '0.78rem',
                                            fontWeight: 700,
                                            cursor: 'pointer',
                                            padding: 0,
                                        }}
                                    >
                                        Reset filter
                                    </button>
                                )}
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                                {ratingCounts.map(({ star, count, pct }) => {
                                    const isSelected = Number(adminStarFilter) === star;
                                    return (
                                        <button
                                            key={star}
                                            type="button"
                                            onClick={() =>
                                                setAdminStarFilter(isSelected ? 'all' : star)
                                            }
                                            style={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '10px',
                                                width: '100%',
                                                background: isSelected ? '#EEF2FC' : 'transparent',
                                                border: isSelected
                                                    ? '1px solid #93B0F5'
                                                    : '1px solid transparent',
                                                borderRadius: '8px',
                                                padding: '6px 8px',
                                                cursor: 'pointer',
                                                textAlign: 'left',
                                            }}
                                        >
                                            <span
                                                style={{
                                                    width: '36px',
                                                    fontSize: '0.84rem',
                                                    fontWeight: 700,
                                                    color: '#1E293B',
                                                    fontVariantNumeric: 'tabular-nums',
                                                }}
                                            >
                                                {star} <span style={{ color: '#F4B41A' }}>★</span>
                                            </span>
                                            <div
                                                style={{
                                                    flex: 1,
                                                    height: '9px',
                                                    background: '#EEF1F8',
                                                    borderRadius: '999px',
                                                    overflow: 'hidden',
                                                }}
                                            >
                                                <div
                                                    style={{
                                                        width: `${pct}%`,
                                                        height: '100%',
                                                        background: '#8667cdd4',
                                                        borderRadius: '999px',
                                                        transition: 'width 0.3s ease',
                                                    }}
                                                />
                                            </div>
                                            <span
                                                style={{
                                                    width: '62px',
                                                    textAlign: 'right',
                                                    fontSize: '0.78rem',
                                                    fontWeight: 600,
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

                            {/* Quick Filter Pills */}
                            <div style={{ marginTop: '1.4rem', paddingTop: '1.2rem', borderTop: '1px solid #EEF1F8' }}>
                                <div
                                    style={{
                                        fontSize: '0.78rem',
                                        fontWeight: 700,
                                        color: '#64748B',
                                        marginBottom: '0.65rem',
                                    }}
                                >
                                    Quick Filter
                                </div>
                                <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                                    {['all', 5, 4, 3, 2, 1].map((filterVal) => {
                                        const active = adminStarFilter === filterVal;
                                        return (
                                            <button
                                                key={filterVal}
                                                type="button"
                                                onClick={() => setAdminStarFilter(filterVal)}
                                                style={{
                                                    background: active ? '#8667cdd4' : '#F8FAFC',
                                                    color: active ? '#FFFFFF' : '#8667cdd4',
                                                    border: active ? '1px solid #8667cdd4' : '1px solid #CBD7F5',
                                                    borderRadius: '8px',
                                                    padding: '0.4rem 0.85rem',
                                                    fontSize: '0.8rem',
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
                            </div>
                        </div>

                        <div
                            style={{
                                background: '#F8FAFC',
                                border: '1px solid #E2E8F0',
                                borderRadius: '10px',
                                padding: '0.9rem 1rem',
                                fontSize: '0.78rem',
                                color: '#64748B',
                                lineHeight: 1.5,
                            }}
                        >
                            💡 Click any star row above to filter student comments by rating.
                        </div>
                    </div>

                    {/* Right Column: Full-Height Student Feedback Feed */}
                    <div
                        style={{
                            background: '#FFFFFF',
                            borderRadius: '14px',
                            border: '1px solid #DCE2F2',
                            boxShadow: '0 2px 10px rgba(90, 124, 226, 0.05)',
                            display: 'flex',
                            flexDirection: 'column',
                            overflow: 'hidden',
                            minHeight: '420px',
                        }}
                    >
                        <div
                            style={{
                                padding: '1.1rem 1.5rem',
                                borderBottom: '1px solid #EEF1F8',
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                background: '#FAFBFD',
                            }}
                        >
                            <span style={{ fontSize: '0.95rem', fontWeight: 800, color: '#0F172A' }}>
                                {adminStarFilter === 'all'
                                    ? 'All Student Feedback'
                                    : `${adminStarFilter}-Star Student Feedback`}
                            </span>
                            <span
                                style={{
                                    fontSize: '0.78rem',
                                    fontWeight: 700,
                                    color: '#5A7CE2',
                                    background: '#EEF2FC',
                                    padding: '3px 10px',
                                    borderRadius: '999px',
                                }}
                            >
                                Showing {filteredFeedback.length} of {totalReviews}
                            </span>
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
                                    fontSize: '0.9rem',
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
                                                padding: '1.3rem 1.55rem',
                                                borderBottom:
                                                    idx !== filteredFeedback.length - 1
                                                        ? '1px solid #EEF1F8'
                                                        : 'none',
                                                display: 'flex',
                                                gap: '1rem',
                                                alignItems: 'flex-start',
                                            }}
                                        >
                                            {/* Student Animal Avatar */}
                                            <div
                                                style={{
                                                    width: '42px',
                                                    height: '42px',
                                                    borderRadius: '50%',
                                                    border: `2px solid ${reviewerAnimal.border}`,
                                                    background: reviewerAnimal.bg,
                                                    fontSize: '1.25rem',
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
                                                        marginBottom: '0.4rem',
                                                    }}
                                                >
                                                    <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                                                        <span style={{ fontWeight: 700, color: '#0F172A', fontSize: '0.95rem' }}>
                                                            {fb.username || 'Student'}
                                                        </span>
                                                        <span style={{ color: '#64748B', fontSize: '0.82rem' }}>
                                                            {fb.user_email || 'No email'}
                                                        </span>
                                                        {tutorUsed && (
                                                            <span
                                                                style={{
                                                                    background: '#F1F5F9',
                                                                    color: '#475569',
                                                                    fontSize: '0.72rem',
                                                                    fontWeight: 600,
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
                                                                color: '#F4B41A',
                                                                fontSize: '1rem',
                                                                letterSpacing: '1.5px',
                                                            }}
                                                        >
                                                            {'★'.repeat(Number(fb.rating) || 0)}
                                                            <span style={{ color: '#CBD5E1' }}>
                                                                {'★'.repeat(Math.max(0, 5 - (Number(fb.rating) || 0)))}
                                                            </span>
                                                        </span>
                                                        <span style={{ fontSize: '0.78rem', color: '#64748B' }}>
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
                                                        fontSize: '0.9rem',
                                                        lineHeight: 1.55,
                                                    }}
                                                >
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
        </div>
    );
}