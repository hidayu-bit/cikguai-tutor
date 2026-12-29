import { useEffect, useState } from 'react';

const LOADING_STEPS = {
    'Bahasa Melayu': (tutor) => ({
        title: `${tutor} sedang menyusun nota...`,
        sub: [
            'Membentuk peta minda',
            'Menulis contoh ayat',
            'Menyiapkan ilustrasi papan putih',
        ],
        imgText: 'Sedang melukis ilustrasi...',
    }),
    English: (tutor) => ({
        title: `${tutor} is preparing the board...`,
        sub: [
            'Structuring the mindmap',
            'Drafting example sentences',
            'Sketching the illustration',
        ],
        imgText: 'Sketching illustration...',
    }),
    '中文': (tutor) => ({
        title: `${tutor} 老师正在整理白板……`,
        sub: [
            '正在整理思维导图与笔记',
            '正在编写马来文例句',
            '正在绘制白板插图',
        ],
        imgText: '正在绘制白板插图……',
    }),
};

export default function TutorLoadingState({
    preferredLanguage = 'Bahasa Melayu',
    tutorName = 'Ruby',
}) {
    const [step, setStep] = useState(0);
    const copy = (LOADING_STEPS[preferredLanguage] || LOADING_STEPS['Bahasa Melayu'])(tutorName);

    useEffect(() => {
        const timer = setInterval(() => {
            setStep((prev) => (prev + 1) % copy.sub.length);
        }, 2200);
        return () => clearInterval(timer);
    }, [copy.sub.length]);

    return (
        <>
            <style>{`
        @keyframes cikguPulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.45; }
        }
        @keyframes cikguBounce {
          0%, 80%, 100% { transform: translateY(0); }
          40% { transform: translateY(-5px); }
        }
        .ck-pulse {
          animation: cikguPulse 2s ease-in-out infinite;
        }
        .ck-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background-color: #0ea5e9;
          animation: cikguBounce 1.2s infinite ease-in-out;
        }
      `}</style>

            <div
                style={{
                    width: '100%',
                    maxWidth: '640px',
                    margin: '0 auto',
                    padding: '24px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '22px',
                    fontFamily: "'Segoe UI', system-ui, -apple-system, sans-serif",
                }}
            >
                {/* Pill Status */}
                <div
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        padding: '10px 18px',
                        borderRadius: '16px',
                        backgroundColor: '#f0f9ff',
                        border: '1px solid #bae6fd',
                    }}
                >
                    <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }} aria-hidden="true">
                        <span className="ck-dot" style={{ animationDelay: '0s' }} />
                        <span className="ck-dot" style={{ animationDelay: '0.15s' }} />
                        <span className="ck-dot" style={{ animationDelay: '0.3s' }} />
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.35 }}>
                        <span style={{ fontSize: '14px', fontWeight: 600, color: '#1e293b' }}>
                            {copy.title}
                        </span>
                        <span style={{ fontSize: '12px', color: '#64748b' }}>
                            {copy.sub[step]}
                        </span>
                    </div>
                </div>

                {/* Whiteboard Skeleton */}
                <div
                    style={{
                        width: '100%',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: '16px',
                    }}
                >
                    {/* Tajuk */}
                    <div
                        className="ck-pulse"
                        style={{
                            height: '30px',
                            width: '210px',
                            borderRadius: '8px',
                            backgroundColor: '#e2e8f0',
                        }}
                    />

                    {/* Mindmap 3-node row */}
                    <div
                        style={{
                            width: '100%',
                            maxWidth: '500px',
                            display: 'grid',
                            gridTemplateColumns: 'repeat(3, 1fr)',
                            gap: '12px',
                        }}
                    >
                        <div
                            className="ck-pulse"
                            style={{
                                height: '40px',
                                borderRadius: '12px',
                                backgroundColor: '#e0f2fe',
                                border: '1px solid #bae6fd',
                            }}
                        />
                        <div
                            className="ck-pulse"
                            style={{
                                height: '40px',
                                borderRadius: '12px',
                                backgroundColor: '#fef3c7',
                                border: '1px solid #fde68a',
                            }}
                        />
                        <div
                            className="ck-pulse"
                            style={{
                                height: '40px',
                                borderRadius: '12px',
                                backgroundColor: '#e0e7ff',
                                border: '1px solid #c7d2fe',
                            }}
                        />
                    </div>

                    {/* Node pusat */}
                    <div
                        className="ck-pulse"
                        style={{
                            height: '38px',
                            width: '170px',
                            borderRadius: '999px',
                            backgroundColor: '#f1f5f9',
                            border: '1px solid #e2e8f0',
                        }}
                    />

                    {/* Baris penerangan */}
                    <div
                        style={{
                            width: '100%',
                            maxWidth: '440px',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '8px',
                            marginTop: '4px',
                        }}
                    >
                        <div
                            className="ck-pulse"
                            style={{
                                height: '13px',
                                width: '100%',
                                borderRadius: '6px',
                                backgroundColor: '#e2e8f0',
                            }}
                        />
                        <div
                            className="ck-pulse"
                            style={{
                                height: '13px',
                                width: '78%',
                                margin: '0 auto',
                                borderRadius: '6px',
                                backgroundColor: '#e2e8f0',
                            }}
                        />
                    </div>

                    {/* Kotak ilustrasi */}
                    <div
                        style={{
                            width: '100%',
                            maxWidth: '440px',
                            height: '160px',
                            borderRadius: '16px',
                            backgroundColor: '#f1f5f9',
                            border: '1px dashed #cbd5e1',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '8px',
                            color: '#94a3b8',
                        }}
                    >
                        <svg
                            className="ck-pulse"
                            width="24"
                            height="24"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                        >
                            <path d="M12 19l7-7 3 3-7 7-3-3z" />
                            <path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" />
                            <path d="M2 2l7.586 7.586" />
                            <circle cx="11" cy="11" r="2" />
                        </svg>
                        <span style={{ fontSize: '12px', fontWeight: 500 }}>{copy.imgText}</span>
                    </div>
                </div>
            </div>
        </>
    );
}