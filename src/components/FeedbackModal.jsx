import { useState } from 'react';
import { supabase } from '../supabaseClient';

const FEEDBACK_TEXT = {
    English: {
        title: 'Share your feedback',
        subtitle: 'Rate your CikguAI session and let us know what we can improve.',
        success: 'Thank you for your feedback!',
        placeholder: 'Describe your issue, question, or suggestion...',
        submit: 'Submit',
        submitting: 'Submitting...',
        error: 'Failed to send feedback. Please try again.',
    },
    'Bahasa Melayu': {
        title: 'Bagaimana pengalaman anda?',
        subtitle: 'Nilaikan sesi CikguAI anda dan kongsi cadangan anda.',
        success: 'Terima kasih atas maklum balas anda!',
        placeholder: 'Terangkan cadangan, isu, atau maklum balas anda...',
        submit: 'Hantar',
        submitting: 'Menghantar...',
        error: 'Gagal menghantar maklum balas. Sila cuba lagi.',
    },
    '中文': {
        title: '分享你的反馈',
        subtitle: '为你的 CikguAI 学习体验评分，并告诉我们哪里可以改进。',
        success: '感谢你的反馈！',
        placeholder: '请描述你的建议、问题或反馈...',
        submit: '提交',
        submitting: '提交中...',
        error: '提交反馈失败，请重试。',
    },
};

export default function FeedbackModal({ isOpen, onClose, userData, isBM, lang }) {
    const [feedbackRating, setFeedbackRating] = useState(5);
    const [feedbackComment, setFeedbackComment] = useState('');
    const [feedbackSubmitting, setFeedbackSubmitting] = useState(false);
    const [feedbackSentSuccess, setFeedbackSentSuccess] = useState(false);

    if (!isOpen) return null;

    // Supports new `lang` prop while staying backwards-compatible with `isBM`
    const activeLang = lang || userData?.preferred_language || (isBM ? 'Bahasa Melayu' : 'English');
    const txt = FEEDBACK_TEXT[activeLang] || FEEDBACK_TEXT.English;

    const handleSubmitFeedback = async (e) => {
        e.preventDefault();
        if (!feedbackRating || feedbackSubmitting) return;
        setFeedbackSubmitting(true);

        try {
            const { error } = await supabase.from('user_feedback').insert([
                {
                    user_email: (userData?.email || 'student@cikguai.com').toLowerCase().trim(),
                    username: userData?.username || 'Student',
                    rating: feedbackRating,
                    comment: feedbackComment.trim(),
                },
            ]);

            if (error) throw error;

            setFeedbackSentSuccess(true);
            setTimeout(() => {
                onClose();
                setFeedbackSentSuccess(false);
                setFeedbackComment('');
                setFeedbackRating(5);
            }, 1400);
        } catch (err) {
            console.error('Error submitting feedback:', err);
            alert(txt.error);
        } finally {
            setFeedbackSubmitting(false);
        }
    };

    return (
        <div
            style={{
                position: 'fixed',
                inset: 0,
                background: 'rgba(15, 23, 42, 0.45)',
                zIndex: 1200,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '1rem',
            }}
            onClick={onClose}
        >
            <div
                onClick={(e) => e.stopPropagation()}
                style={{
                    background: '#FFFFFF',
                    border: '1px solid #E2E0D8',
                    borderRadius: '12px',
                    padding: '1.75rem',
                    width: '100%',
                    maxWidth: '400px',
                    position: 'relative',
                }}
            >
                <button
                    type="button"
                    onClick={onClose}
                    style={{
                        position: 'absolute',
                        top: '16px',
                        right: '16px',
                        background: 'none',
                        border: 'none',
                        fontSize: '1.1rem',
                        color: '#64748B',
                        cursor: 'pointer',
                    }}
                >
                    ✕
                </button>

                <h2 style={{ margin: '0 0 0.35rem 0', fontSize: '1.25rem', fontWeight: 800, color: '#1E2433' }}>
                    {txt.title}
                </h2>
                <p style={{ margin: '0 0 1.1rem 0', fontSize: '0.86rem', color: '#64748B' }}>
                    {txt.subtitle}
                </p>

                {feedbackSentSuccess ? (
                    <div
                        style={{
                            textAlign: 'center',
                            padding: '1.25rem 1rem',
                            background: '#F0FDF4',
                            border: '1px solid #BBF7D0',
                            borderRadius: '8px',
                            color: '#15803D',
                            fontWeight: 700,
                            fontSize: '0.92rem',
                        }}
                    >
                        {txt.success}
                    </div>
                ) : (
                    <form onSubmit={handleSubmitFeedback}>
                        <div style={{ display: 'flex', gap: '8px', marginBottom: '1rem', justifyContent: 'center' }}>
                            {[1, 2, 3, 4, 5].map((star) => {
                                const isSelected = feedbackRating >= star;
                                return (
                                    <button
                                        key={star}
                                        type="button"
                                        onClick={() => setFeedbackRating(star)}
                                        aria-label={`Rate ${star} stars`}
                                        style={{
                                            background: 'none',
                                            border: 'none',
                                            padding: '4px',
                                            cursor: 'pointer',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            transform: isSelected ? 'scale(1.1)' : 'scale(1)',
                                            transition: 'transform 0.15s ease',
                                        }}
                                    >
                                        <svg
                                            width="32"
                                            height="32"
                                            viewBox="0 0 24 24"
                                            fill={isSelected ? '#F4B41A' : '#E2E8F0'}
                                            stroke={isSelected ? '#D99B0C' : '#CBD5E1'}
                                            strokeWidth="1.6"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                        >
                                            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                                        </svg>
                                    </button>
                                );
                            })}
                        </div>

                        <textarea
                            rows={4}
                            value={feedbackComment}
                            onChange={(e) => setFeedbackComment(e.target.value)}
                            placeholder={txt.placeholder}
                            style={{
                                width: '100%',
                                borderRadius: '8px',
                                border: '1px solid #D8D5CC',
                                padding: '0.8rem',
                                fontSize: '0.86rem',
                                color: '#1E2433',
                                outline: 'none',
                                resize: 'none',
                                boxSizing: 'border-box',
                                marginBottom: '1rem',
                            }}
                        />

                        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                            <button
                                type="submit"
                                disabled={feedbackSubmitting}
                                style={{
                                    background: '#5A7CE2',
                                    color: '#FFFFFF',
                                    border: 'none',
                                    borderRadius: '8px',
                                    padding: '0.6rem 1.35rem',
                                    fontSize: '0.86rem',
                                    fontWeight: 700,
                                    cursor: feedbackSubmitting ? 'not-allowed' : 'pointer',
                                    opacity: feedbackSubmitting ? 0.7 : 1,
                                }}
                            >
                                {feedbackSubmitting ? txt.submitting : txt.submit}
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
}