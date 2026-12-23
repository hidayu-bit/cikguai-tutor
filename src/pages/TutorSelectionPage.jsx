import { useState, useEffect } from 'react';
import { getStudentAnimalAvatar } from '../utils/avatars';
import SettingsModal from '../components/SettingsModal';

export default function TutorSelectionPage({
    t,
    lang,
    userData,
    selectedTutor,
    setSelectedTutor,
    updateAndSave,
    onBack,
    onContinue,
    onChangePlan,
    onLogout,
    isSettingsOpen,
    setIsSettingsOpen,
    settingsDraft,
    setSettingsDraft,
    openSettings,
    handleSaveSettings,
}) {
    const [speakingTutor, setSpeakingTutor] = useState(null);
    const [showProfileMenu, setShowProfileMenu] = useState(false);
    const studentAnimal = getStudentAnimalAvatar(userData?.email);

    useEffect(() => {
        const isBM = userData.preferred_language === 'Bahasa Melayu';
        const studentName =
            userData.username && userData.username.trim().length > 1
                ? userData.username.trim()
                : isBM
                    ? 'kawan'
                    : 'there';

        ['Marcel', 'Ruby'].forEach((tutorName) => {
            const text =
                tutorName === 'Marcel'
                    ? isBM
                        ? `Hai ${studentName}! Saya Cikgu Marcel. Jom kita belajar bersama hari ini!`
                        : `Hi ${studentName}! I'm Marcel. Let's break this down step by step!`
                    : isBM
                        ? `Helo ${studentName}! Saya Cikgu Ruby! Dah sedia nak kuasai topik hari ini?`
                        : `Hey ${studentName}! I'm Ruby! Ready to ace this topic together?`;

            fetch(import.meta.env.VITE_TTS_API_URL || '/api/tts', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    text,
                    tutor: tutorName,
                    language: userData.preferred_language,
                    speed: userData.speech_speed || 1.0,
                }),
            }).catch(() => { });
        });
    }, [userData.preferred_language, userData.speech_speed, userData.username]);

    const handlePreviewVoice = async (e, tutorName) => {
        e.stopPropagation();
        setSelectedTutor(tutorName);

        if (window.currentTutorAudio) {
            window.currentTutorAudio.pause();
            window.currentTutorAudio = null;
        }
        if ('speechSynthesis' in window) window.speechSynthesis.cancel();

        if (speakingTutor === tutorName) {
            setSpeakingTutor(null);
            return;
        }

        setSpeakingTutor(tutorName);
        const isBM = userData.preferred_language === 'Bahasa Melayu';
        const studentName =
            userData.username && userData.username.trim().length > 1
                ? userData.username.trim()
                : isBM
                    ? 'kawan'
                    : 'there';

        const text =
            tutorName === 'Marcel'
                ? isBM
                    ? `Hai ${studentName}! Saya Cikgu Marcel. Jom kita belajar bersama hari ini!`
                    : `Hi ${studentName}! I'm Marcel. Let's break this down step by step!`
                : isBM
                    ? `Helo ${studentName}! Saya Cikgu Ruby! Dah sedia nak kuasai topik hari ini?`
                    : `Hey ${studentName}! I'm Ruby! Ready to ace this topic together?`;

        try {
            fetch(import.meta.env.VITE_TTS_API_URL || '/api/tts', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    text,
                    tutor: tutorName,
                    language: userData.preferred_language,
                    speed: userData.speech_speed || 1.0,
                }),
            });

            if (!res.ok) throw new Error('TTS server error');

            const blob = await res.blob();
            const audioUrl = URL.createObjectURL(blob);
            const audio = new Audio(audioUrl);
            window.currentTutorAudio = audio;

            audio.onended = () => {
                setSpeakingTutor(null);
                URL.revokeObjectURL(audioUrl);
            };
            audio.onerror = () => {
                setSpeakingTutor(null);
                URL.revokeObjectURL(audioUrl);
            };

            await audio.play();
        } catch {
            if ('speechSynthesis' in window) {
                window.speechSynthesis.cancel();
                const utterance = new SpeechSynthesisUtterance(text);
                utterance.lang = isBM ? 'ms-MY' : 'en-US';
                utterance.rate = userData.speech_speed || 1.0;
                utterance.pitch = tutorName === 'Ruby' ? 1.15 : 0.95;
                utterance.onend = () => setSpeakingTutor(null);
                utterance.onerror = () => setSpeakingTutor(null);
                window.speechSynthesis.speak(utterance);
            } else {
                setSpeakingTutor(null);
            }
        }
    };

    return (
        <div className="topic-workspace-page">
            <header className="topic-topbar">
                <div
                    className="brand-logo"
                    style={{ marginBottom: 0, cursor: 'pointer' }}
                    onClick={onBack}
                >
                    CikguAI
                </div>

                <div className="nav-actions">
                    <button
                        type="button"
                        className="plan-pill-badge"
                        onClick={onChangePlan}
                        title="Change subscription plan"
                    >
                        {userData.subscription_plan || 'Free'} {t.planSuffix}
                    </button>
                    <button
                        type="button"
                        className="icon-btn"
                        title="Switch Language / Tukar Bahasa"
                        onClick={() =>
                            updateAndSave({
                                preferred_language:
                                    lang === 'Bahasa Melayu' ? 'English' : 'Bahasa Melayu',
                            })
                        }
                    >
                        🌐 {lang === 'Bahasa Melayu' ? 'BM' : 'EN'}
                    </button>

                    <div style={{ position: 'relative', display: 'inline-block' }}>
                        <button
                            type="button"
                            title={userData?.username || 'Profile'}
                            onClick={() => setShowProfileMenu((prev) => !prev)}
                            style={{
                                width: '36px',
                                height: '36px',
                                borderRadius: '50%',
                                border: `2px solid ${studentAnimal.border}`,
                                background: studentAnimal.bg,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '1.2rem',
                                cursor: 'pointer',
                                padding: 0,
                            }}
                        >
                            {studentAnimal.emoji}
                        </button>

                        {showProfileMenu && (
                            <div
                                style={{
                                    position: 'absolute',
                                    top: '120%',
                                    right: 0,
                                    background: '#FFFFFF',
                                    border: '1px solid #E2E0D8',
                                    borderRadius: '12px',
                                    boxShadow: '0 8px 24px rgba(30, 36, 51, 0.1)',
                                    padding: '8px',
                                    minWidth: '205px',
                                    zIndex: 999,
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: '4px',
                                }}
                            >
                                <div
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '10px',
                                        padding: '8px 10px',
                                        borderBottom: '1px solid #EFECE6',
                                        marginBottom: '2px',
                                    }}
                                >
                                    <div
                                        style={{
                                            width: '34px',
                                            height: '34px',
                                            borderRadius: '50%',
                                            background: studentAnimal.bg,
                                            border: `1.5px solid ${studentAnimal.border}`,
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            fontSize: '1.1rem',
                                            flexShrink: 0,
                                        }}
                                    >
                                        {studentAnimal.emoji}
                                    </div>
                                    <div style={{ overflow: 'hidden' }}>
                                        <div
                                            style={{
                                                fontSize: '0.84rem',
                                                fontWeight: 700,
                                                color: '#1E2433',
                                                whiteSpace: 'nowrap',
                                                overflow: 'hidden',
                                                textOverflow: 'ellipsis',
                                            }}
                                        >
                                            {userData?.username || 'Student'}
                                        </div>
                                        <div
                                            style={{
                                                fontSize: '0.72rem',
                                                color: '#64748B',
                                                whiteSpace: 'nowrap',
                                                overflow: 'hidden',
                                                textOverflow: 'ellipsis',
                                            }}
                                        >
                                            {userData?.email || ''}
                                        </div>
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowProfileMenu(false);
                                        openSettings();
                                    }}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '10px',
                                        width: '100%',
                                        textAlign: 'left',
                                        background: 'transparent',
                                        border: 'none',
                                        borderRadius: '8px',
                                        padding: '9px 12px',
                                        fontSize: '0.84rem',
                                        fontWeight: 600,
                                        color: '#1E2433',
                                        cursor: 'pointer',
                                    }}
                                    onMouseEnter={(e) => (e.currentTarget.style.background = '#F8F7F4')}
                                    onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                                >
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <circle cx="12" cy="12" r="3" />
                                        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
                                    </svg>
                                    <span>{lang === 'Bahasa Melayu' ? 'Tetapan' : 'Settings'}</span>
                                </button>

                                <div style={{ height: '1px', background: '#EFECE6', margin: '2px 0' }} />

                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowProfileMenu(false);
                                        onLogout();
                                    }}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '10px',
                                        width: '100%',
                                        textAlign: 'left',
                                        background: 'transparent',
                                        border: 'none',
                                        borderRadius: '8px',
                                        padding: '9px 12px',
                                        fontSize: '0.84rem',
                                        fontWeight: 600,
                                        color: '#BE3455',
                                        cursor: 'pointer',
                                    }}
                                    onMouseEnter={(e) => (e.currentTarget.style.background = '#FFF5F7')}
                                    onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                                >
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                                        <polyline points="16 17 21 12 16 7" />
                                        <line x1="21" y1="12" x2="9" y2="12" />
                                    </svg>
                                    <span>{lang === 'Bahasa Melayu' ? 'Log Keluar' : 'Log out'}</span>
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </header>

            <div className="topic-center-wrapper" style={{ maxWidth: '640px' }}>
                <h1 style={{ fontSize: '2rem', fontWeight: 800, color: '#1E2433', marginBottom: '0.4rem' }}>
                    {t.pickTutorTitle}
                </h1>
                <p style={{ color: '#64748B', marginBottom: '1.75rem' }}>{t.pickTutorSub}</p>

                <div className="tutor-grid" style={{ marginTop: 0 }}>
                    {/* MARCEL CARD */}
                    <div
                        className={`tutor-card ${selectedTutor === 'Marcel' ? 'selected' : ''}`}
                        onClick={() => setSelectedTutor('Marcel')}
                    >
                        <h3>Marcel</h3>
                        <p>{t.marcelDesc}</p>
                        <div className="avatar-wrapper" style={{ width: '160px', height: '155px' }}>
                            <svg
                                viewBox="0 0 160 155"
                                width="160"
                                height="155"
                                className={`tutor-avatar-svg ${speakingTutor === 'Marcel' ? 'is-talking' : ''}`}
                            >
                                <circle cx="80" cy="82" r="64" fill="#EEF2FC" />
                                <path d="M36 146 C38 118, 56 112, 80 112 C104 112, 122 118, 124 146 Z" fill="#ffffff" stroke="#0f172a" strokeWidth="3" strokeLinejoin="round" />
                                <path d="M64 113 Q80 124 96 113" fill="none" stroke="#0f172a" strokeWidth="2.8" />
                                <path d="M62 114 L54 132 L66 135 L62 146" fill="none" stroke="#0f172a" strokeWidth="2.6" strokeLinejoin="round" />
                                <path d="M98 114 L106 132 L94 135 L98 146" fill="none" stroke="#0f172a" strokeWidth="2.6" strokeLinejoin="round" />
                                <g className="tutor-head-group">
                                    <rect x="71" y="96" width="18" height="18" rx="6" fill="#ffffff" stroke="#0f172a" strokeWidth="3" />
                                    <circle cx="49" cy="73" r="6.5" fill="#ffffff" stroke="#0f172a" strokeWidth="3" />
                                    <circle cx="111" cy="73" r="6.5" fill="#ffffff" stroke="#0f172a" strokeWidth="3" />
                                    <path d="M51 62 C51 44, 109 44, 109 62 L109 76 C109 94, 95 103, 80 103 C65 103, 51 94, 51 76 Z" fill="#ffffff" stroke="#0f172a" strokeWidth="3" />
                                    <path d="M49 64 C47 40, 66 28, 92 31 C111 33, 116 46, 111 63 C106 52, 92 50, 76 52 C62 54, 54 57, 49 64 Z" fill="#0f172a" />
                                    <path d="M61 61 Q67 58 72 61" fill="none" stroke="#0f172a" strokeWidth="2.5" strokeLinecap="round" />
                                    <path d="M88 61 Q93 58 99 61" fill="none" stroke="#0f172a" strokeWidth="2.5" strokeLinecap="round" />
                                    <circle cx="67" cy="71" r="9.5" fill="#ffffff" stroke="#0f172a" strokeWidth="2.8" />
                                    <circle cx="93" cy="71" r="9.5" fill="#ffffff" stroke="#0f172a" strokeWidth="2.8" />
                                    <line x1="76.5" y1="71" x2="83.5" y2="71" stroke="#0f172a" strokeWidth="2.8" />
                                    <circle className="tutor-eye" cx="67" cy="71" r="2.5" fill="#0f172a" />
                                    <circle className="tutor-eye" cx="93" cy="71" r="2.5" fill="#0f172a" />
                                    <path d="M80 73 L78 80 L82 81" fill="none" stroke="#0f172a" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
                                    <path className="tutor-mouth-closed" d="M74 89 Q80 93 86 89" fill="none" stroke="#0f172a" strokeWidth="2.6" strokeLinecap="round" />
                                    <g className="tutor-mouth-open">
                                        <path d="M73 87 L87 87 C87 94, 73 94, 73 87 Z" fill="#0f172a" stroke="#0f172a" strokeWidth="1.5" strokeLinejoin="round" />
                                        <path d="M76 91 Q80 89.5 84 91 C82 93, 78 93, 76 91 Z" fill="#D96B98" />
                                    </g>
                                </g>
                            </svg>

                            <button
                                type="button"
                                className={`voice-play-btn ${speakingTutor === 'Marcel' ? 'is-talking' : ''}`}
                                title={speakingTutor === 'Marcel' ? 'Stop preview' : "Preview Marcel's voice"}
                                onClick={(e) => handlePreviewVoice(e, 'Marcel')}
                            >
                                {speakingTutor === 'Marcel' ? '❚❚' : '▶'}
                            </button>
                        </div>
                    </div>

                    {/* RUBY CARD */}
                    <div
                        className={`tutor-card ${selectedTutor === 'Ruby' ? 'selected' : ''}`}
                        onClick={() => setSelectedTutor('Ruby')}
                    >
                        <h3>Ruby</h3>
                        <p>{t.rubyDesc}</p>
                        <div className="avatar-wrapper" style={{ width: '160px', height: '155px' }}>
                            <svg
                                viewBox="0 0 160 155"
                                width="160"
                                height="155"
                                className={`tutor-avatar-svg ${speakingTutor === 'Ruby' ? 'is-talking' : ''}`}
                            >
                                <circle cx="80" cy="82" r="64" fill="#FFF5F7" />
                                <path d="M42 66 C34 86, 30 112, 46 122 C56 128, 104 128, 114 122 C130 112, 126 86, 118 66 C115 36, 45 36, 42 66 Z" fill="#0f172a" />
                                <path d="M40 146 C43 120, 60 113, 80 113 C100 113, 117 120, 120 146 Z" fill="#ffffff" stroke="#0f172a" strokeWidth="3" strokeLinejoin="round" />
                                <path d="M64 114 L80 128 L96 114" fill="none" stroke="#0f172a" strokeWidth="2.6" strokeLinejoin="round" />
                                <g className="tutor-head-group">
                                    <rect x="71" y="96" width="18" height="18" rx="6" fill="#ffffff" stroke="#0f172a" strokeWidth="3" />
                                    <circle cx="49" cy="74" r="6" fill="#ffffff" stroke="#0f172a" strokeWidth="3" />
                                    <circle cx="111" cy="74" r="6" fill="#ffffff" stroke="#0f172a" strokeWidth="3" />
                                    <path d="M52 62 C52 44, 108 44, 108 62 L108 77 C108 94, 94 103, 80 103 C66 103, 52 94, 52 77 Z" fill="#ffffff" stroke="#0f172a" strokeWidth="3" />
                                    <path d="M50 68 C50 42, 72 34, 80 44 C73 54, 62 62, 50 68 Z" fill="#0f172a" />
                                    <path d="M110 68 C110 42, 88 34, 80 44 C87 54, 98 62, 110 68 Z" fill="#0f172a" />
                                    <path d="M61 61 Q66 58 71 61" fill="none" stroke="#0f172a" strokeWidth="2.8" strokeLinecap="round" />
                                    <path d="M89 61 Q94 58 99 61" fill="none" stroke="#0f172a" strokeWidth="2.8" strokeLinecap="round" />
                                    <ellipse className="tutor-eye-ruby" cx="66" cy="71" rx="2.8" ry="3.5" fill="#0f172a" />
                                    <ellipse className="tutor-eye-ruby" cx="94" cy="71" rx="2.8" ry="3.5" fill="#0f172a" />
                                    <path d="M80 65 L80 78 Q83 80 85 77" fill="none" stroke="#0f172a" strokeWidth="2.5" strokeLinecap="round" />
                                    <path className="tutor-mouth-closed" d="M73 87 Q80 95 87 87" fill="none" stroke="#0f172a" strokeWidth="2.8" strokeLinecap="round" />
                                    <g className="tutor-mouth-open">
                                        <path d="M72 86 L88 86 C88 94.5, 72 94.5, 72 86 Z" fill="#0f172a" stroke="#0f172a" strokeWidth="1.5" strokeLinejoin="round" />
                                        <path d="M75.5 90.5 Q80 89 84.5 90.5 C82.5 93, 77.5 93, 75.5 90.5 Z" fill="#D96B98" />
                                    </g>
                                </g>
                            </svg>

                            <button
                                type="button"
                                className={`voice-play-btn ${speakingTutor === 'Ruby' ? 'is-talking' : ''}`}
                                title={speakingTutor === 'Ruby' ? 'Stop preview' : "Preview Ruby's voice"}
                                onClick={(e) => handlePreviewVoice(e, 'Ruby')}
                            >
                                {speakingTutor === 'Ruby' ? '❚❚' : '▶'}
                            </button>
                        </div>
                    </div>
                </div>

                <div
                    className="btn-row"
                    style={{ maxWidth: '420px', margin: '0 auto', justifyContent: 'center' }}
                >
                    <button type="button" className="btn-secondary" onClick={onBack}>
                        {t.back}
                    </button>
                    <button
                        type="button"
                        className="btn-primary"
                        onClick={() => {
                            if (window.currentTutorAudio) {
                                window.currentTutorAudio.pause();
                                window.currentTutorAudio = null;
                            }
                            if ('speechSynthesis' in window) window.speechSynthesis.cancel();
                            setSpeakingTutor(null);
                            onContinue();
                        }}
                    >
                        {t.continue}
                    </button>
                </div>
            </div>

            <SettingsModal
                isOpen={isSettingsOpen}
                settingsDraft={settingsDraft}
                setSettingsDraft={setSettingsDraft}
                t={t}
                onClose={() => setIsSettingsOpen(false)}
                onSave={handleSaveSettings}
                onChangePlan={() => {
                    setIsSettingsOpen(false);
                    onChangePlan();
                }}
                onLogout={onLogout}
            />
        </div>
    );
}