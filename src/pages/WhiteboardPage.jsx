import { Tldraw } from 'tldraw';
import 'tldraw/tldraw.css';
import { getStudentAnimalAvatar } from '../utils/avatars';
import SettingsModal from '../components/SettingsModal';
import FeedbackModal from '../components/FeedbackModal';
import WhiteboardTutorial from "../components/WhiteboardTutorial";
import ErrorBoundary from '../components/ErrorBoundary';

const VolumeOnIcon = ({ size = 18, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
        <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
        <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
    </svg>
);

const VolumeOffIcon = ({ size = 18, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
        <line x1="23" y1="9" x2="17" y2="15" />
        <line x1="17" y1="9" x2="23" y2="15" />
    </svg>
);

export default function WhiteboardPage({
    t,
    isBM,
    userData,
    selectedTutor,
    speakingTutor,
    lessonIntroPhase,
    setLessonIntroPhase,
    setHasStartedWriting,
    hasStartedWriting,
    boardEditor,
    setBoardEditor,
    runWhiteboardSequence,
    penPos,
    onBackToTopics,
    showFeedbackModal,
    setShowFeedbackModal,
    isFreePlan,
    remainingFreeSeconds,
    onUpgradePlan,
    showDownloadMenu,
    setShowDownloadMenu,
    handleExportBoard,
    handleExportWorksheetPDF,
    sessionNotes,
    isWritingRef,
    updateAndSave,
    showProfileMenu,
    setShowProfileMenu,
    openSettings,
    onLogout,
    showTranscript,
    setShowTranscript,
    chatHistory,
    currentSubtitle,
    onSwitchTutor,
    isFollowingTutor,
    setIsFollowingTutor,
    isMuted,
    setIsMuted,
    handleStudentSubmit,
    toggleMicrophone,
    isListening,
    studentReply,
    setStudentReply,
    hasActiveMcq,
    handleRequestHint,
    isSettingsOpen,
    setIsSettingsOpen,
    settingsDraft,
    setSettingsDraft,
    handleSaveSettings,
    lastLessonDataRef,
    onReplayLesson,
}) {
    const studentAnimal = getStudentAnimalAvatar(userData?.email);

    // FASA 1: Welcome Screen
    if (lessonIntroPhase === 'welcome') {
        return (
            <div
                style={{
                    minHeight: '100vh',
                    width: '100vw',
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    background: '#F8F7F4',
                    padding: '1.5rem',
                    boxSizing: 'border-box',
                }}
            >
                <div
                    style={{
                        width: '100%',
                        maxWidth: '460px',
                        padding: '2rem 1.5rem',
                        textAlign: 'center',
                    }}
                >
                    <div className="brand-logo" style={{ marginBottom: '1rem' }}>
                        CikguAI
                    </div>

                    <h2 style={{ fontSize: '1.55rem', fontWeight: 800, color: '#1E2433', marginBottom: '0.45rem', lineHeight: 1.3 }}>
                        {isBM
                            ? 'Selamat datang ke kelas pertama CikguAI anda!'
                            : 'Welcome to your first CikguAI tutoring lesson!'}
                    </h2>
                    <p style={{ color: '#64748B', fontSize: '0.95rem', marginBottom: '1.75rem' }}>
                        {isBM ? 'Mari kita buat persediaan ringkas' : "Let's quickly set you up"}
                    </p>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem', textAlign: 'left', marginBottom: '2rem' }}>
                        <div
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.9rem',
                                padding: '1rem 1.15rem',
                                borderRadius: '12px',
                                border: '1px solid #E2E0D8',
                                background: '#FFFFFF',
                            }}
                        >
                            <div
                                style={{
                                    width: '40px',
                                    height: '40px',
                                    borderRadius: '10px',
                                    background: '#EEF2FC',
                                    color: '#5A7CE2',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    flexShrink: 0,
                                }}
                            >
                                <VolumeOnIcon size={20} />
                            </div>
                            <div>
                                <div style={{ fontWeight: 700, fontSize: '0.95rem', color: '#1E2433' }}>
                                    {isBM ? 'Hidupkan bunyi anda' : 'Turn your volume on'}
                                </div>
                                <div style={{ fontSize: '0.83rem', color: '#64748B' }}>
                                    {isBM
                                        ? 'Nyahsenyap pembesar suara untuk mendengar suara cikgu'
                                        : 'Unmute your speakers to hear the tutor'}
                                </div>
                            </div>
                        </div>

                        <div
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.9rem',
                                padding: '1rem 1.15rem',
                                borderRadius: '12px',
                                border: '1px solid #E2E0D8',
                                background: '#FFFFFF',
                            }}
                        >
                            <div
                                style={{
                                    width: '40px',
                                    height: '40px',
                                    borderRadius: '10px',
                                    background: '#EEF2FC',
                                    color: '#5A7CE2',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    flexShrink: 0,
                                }}
                            >
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                                </svg>
                            </div>
                            <div>
                                <div style={{ fontWeight: 700, fontSize: '0.95rem', color: '#1E2433' }}>
                                    {isBM ? 'Tanya soalan bila-bila masa' : 'Ask questions anytime'}
                                </div>
                                <div style={{ fontSize: '0.83rem', color: '#64748B' }}>
                                    {isBM
                                        ? 'Cikgu akan menyesuaikan cara mengajar mengikut gaya anda'
                                        : 'The tutor adapts to your learning style'}
                                </div>
                            </div>
                        </div>
                    </div>

                    <button
                        type="button"
                        className="btn-primary"
                        style={{ width: '100%', borderRadius: '8px' }}
                        onClick={() => setLessonIntroPhase('volume')}
                    >
                        {isBM ? 'Jom Mula' : "Let's Start"}
                    </button>
                </div>
            </div>
        );
    }

    // FASA 2: Volume Check
    if (lessonIntroPhase === 'volume') {
        return (
            <div
                style={{
                    minHeight: '100vh',
                    width: '100vw',
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    background: '#F8F7F4',
                    padding: '1.5rem',
                    boxSizing: 'border-box',
                }}
            >
                <div
                    style={{
                        width: '100%',
                        maxWidth: '410px',
                        background: '#FFFFFF',
                        border: '1px solid #E2E0D8',
                        borderRadius: '12px',
                        padding: '2rem 1.75rem',
                        textAlign: 'center',
                    }}
                >
                    <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#1E2433', margin: '0 0 0.4rem' }}>
                        {isBM ? 'Hidupkan bunyi anda' : 'Turn your volume on'}
                    </h3>
                    <p style={{ fontSize: '0.88rem', color: '#64748B', margin: '0 0 1.75rem' }}>
                        {isBM
                            ? 'Nyahsenyap pembesar suara untuk mendengar suara cikgu'
                            : 'Unmute your speakers to hear the tutor'}
                    </p>

                    <div
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '1.25rem',
                            marginBottom: '2rem',
                        }}
                    >
                        <div
                            style={{
                                width: '56px',
                                height: '56px',
                                borderRadius: '50%',
                                border: '1px solid #D8D5CC',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: '#94A3B8',
                            }}
                        >
                            <VolumeOffIcon size={24} />
                        </div>
                        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#1E2433" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                            <line x1="5" y1="12" x2="19" y2="12" />
                            <polyline points="12 5 19 12 12 19" />
                        </svg>
                        <div
                            style={{
                                width: '56px',
                                height: '56px',
                                borderRadius: '50%',
                                border: '1.5px solid #5A7CE2',
                                background: '#EEF2FC',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: '#5A7CE2',
                            }}
                        >
                            <VolumeOnIcon size={24} />
                        </div>
                    </div>

                    <button
                        type="button"
                        className="btn-primary"
                        style={{ width: '100%', borderRadius: '8px' }}
                        onClick={() => {
                            setHasStartedWriting(false);
                            setLessonIntroPhase('board');
                        }}
                    >
                        {isBM ? 'Selesai' : 'Done'}
                    </button>
                </div>
            </div>
        );
    }

    // FASA 3: Kanvas Papan Putih Utama
    return (
        <div
            className="cikguai-board-wrapper"
            style={{ position: 'relative', width: '100vw', height: '100vh', overflow: 'hidden' }}
        >
            <ErrorBoundary name="TldrawCanvas" variant="canvas">
                <Tldraw
                    onMount={(editor) => {
                        setBoardEditor(editor);
                        if (!hasStartedWriting) {
                            setHasStartedWriting(true);
                            runWhiteboardSequence(editor);
                        }
                    }}
                />
            </ErrorBoundary>

            {penPos && (
                <div
                    className="cikguai-writing-pen"
                    style={{
                        left: `${penPos.x}px`,
                        top: `${penPos.y}px`,
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#1E2433',
                        filter: 'drop-shadow(0 2px 4px rgba(15, 23, 42, 0.18))',
                    }}
                >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="#FEF7E6" stroke="#1E2433" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" />
                    </svg>
                </div>
            )}

            {/* Bucu Kiri Atas: Kembali ke Topik */}
            <div
                className="cikguai-icon-pill"
                style={{
                    position: 'absolute',
                    top: '16px',
                    left: '16px',
                    zIndex: 500,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    padding: '4px 12px 4px 6px',
                }}
            >
                <button
                    type="button"
                    className="cikguai-circle-btn"
                    title={isBM ? 'Tukar Topik' : 'Back to Topics'}
                    onClick={onBackToTopics}
                    style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
                >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="19" y1="12" x2="5" y2="12" />
                        <polyline points="12 19 5 12 12 5" />
                    </svg>
                </button>
            </div>

            <FeedbackModal
                isOpen={showFeedbackModal}
                onClose={() => setShowFeedbackModal(false)}
                userData={userData}
                isBM={isBM}
            />

            {/* Bucu Kanan Atas */}
            <div
                className="cikguai-icon-pill"
                style={{
                    position: 'absolute',
                    top: '16px',
                    right: '16px',
                    zIndex: 500,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '2px',
                    padding: '4px 6px',
                }}
            >
                {isFreePlan && (
                    <button
                        type="button"
                        onClick={onUpgradePlan}
                        title={isBM ? 'Had percuma 60 minit sehari — Klik untuk naik taraf' : 'Free 60 min/day limit — Click to upgrade'}
                        style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '5px',
                            padding: '6px 12px',
                            borderRadius: '8px',
                            border: `1px solid ${remainingFreeSeconds <= 600 ? '#F4B41A' : '#D5E0FA'}`,
                            background: remainingFreeSeconds <= 600 ? '#FEF7E6' : '#EEF2FC',
                            color: remainingFreeSeconds <= 600 ? '#B45309' : '#5A7CE2',
                            fontSize: '0.8rem',
                            fontWeight: 700,
                            fontVariantNumeric: 'tabular-nums',
                            cursor: 'pointer',
                            marginRight: '8px',
                            whiteSpace: 'nowrap',
                        }}
                    >
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                            <circle cx="12" cy="12" r="10" />
                            <polyline points="12 6 12 12 16 14" />
                        </svg>
                        <span>
                            {Math.ceil(remainingFreeSeconds / 60)} {isBM ? 'min baki' : 'min left'}
                        </span>
                    </button>
                )}

                <div style={{ position: 'relative', display: 'inline-block' }}>
                    <button
                        type="button"
                        className="cikguai-circle-btn"
                        title={isBM ? 'Muat Turun Nota' : 'Export Notes'}
                        onClick={() => setShowDownloadMenu((prev) => !prev)}
                        style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
                    >
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                            <polyline points="7 10 12 15 17 10" />
                            <line x1="12" y1="15" x2="12" y2="3" />
                        </svg>
                    </button>

                    {showDownloadMenu && (
                        <div
                            style={{
                                position: 'absolute',
                                top: '115%',
                                right: 0,
                                background: '#FFFFFF',
                                border: '1px solid #E2E0D8',
                                borderRadius: '12px',
                                boxShadow: '0 8px 20px rgba(30, 36, 51, 0.1)',
                                padding: '6px',
                                minWidth: '195px',
                                zIndex: 999,
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '4px',
                            }}
                        >
                            <button
                                type="button"
                                onClick={() => {
                                    setShowDownloadMenu(false);
                                    handleExportBoard();
                                }}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '8px',
                                    width: '100%',
                                    textAlign: 'left',
                                    background: 'transparent',
                                    border: 'none',
                                    borderRadius: '8px',
                                    padding: '8px 10px',
                                    fontSize: '0.82rem',
                                    fontWeight: 600,
                                    color: '#1E2433',
                                    cursor: 'pointer',
                                }}
                                onMouseEnter={(e) => (e.currentTarget.style.background = '#F8F7F4')}
                                onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                            >
                                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                                    <circle cx="8.5" cy="8.5" r="1.5" />
                                    <polyline points="21 15 16 10 5 21" />
                                </svg>
                                <span>{isBM ? 'Simpan Papan (PNG)' : 'Save Board (PNG)'}</span>
                            </button>

                            <button
                                type="button"
                                onClick={() => {
                                    setShowDownloadMenu(false);
                                    handleExportWorksheetPDF();
                                }}
                                disabled={sessionNotes.length === 0}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '8px',
                                    width: '100%',
                                    textAlign: 'left',
                                    background: 'transparent',
                                    border: 'none',
                                    borderRadius: '8px',
                                    padding: '8px 10px',
                                    fontSize: '0.82rem',
                                    fontWeight: 600,
                                    color: sessionNotes.length === 0 ? '#94A3B8' : '#5A7CE2',
                                    cursor: sessionNotes.length === 0 ? 'not-allowed' : 'pointer',
                                }}
                                onMouseEnter={(e) => {
                                    if (sessionNotes.length > 0) e.currentTarget.style.background = '#EEF2FC';
                                }}
                                onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                            >
                                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                    <polyline points="14 2 14 8 20 8" />
                                    <line x1="16" y1="13" x2="8" y2="13" />
                                    <line x1="16" y1="17" x2="8" y2="17" />
                                </svg>
                                <span>{isBM ? 'Lembaran Kerja (PDF)' : 'Worksheet (PDF)'}</span>
                            </button>
                        </div>
                    )}
                </div>

                <button
                    type="button"
                    className="cikguai-circle-btn"
                    title={isBM ? 'Ulang Kuliah' : 'Replay Lesson'}
                    onClick={() => {
                        if (typeof onReplayLesson === 'function') {
                            onReplayLesson();
                        }
                    }}
                    style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
                >
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="23 4 23 10 17 10" />
                        <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
                    </svg>
                </button>

                <button
                    type="button"
                    className="cikguai-circle-btn"
                    style={{ width: 'auto', padding: '0 8px', fontSize: '0.75rem', fontWeight: 700 }}
                    onClick={() =>
                        updateAndSave({
                            preferred_language: isBM ? 'English' : 'Bahasa Melayu',
                        })
                    }
                >
                    {isBM ? 'BM' : 'EN'}
                </button>

                <div style={{ position: 'relative', display: 'inline-block', marginLeft: '4px' }}>
                    <button
                        type="button"
                        title={userData?.username || 'Profile'}
                        onClick={() => setShowProfileMenu((prev) => !prev)}
                        style={{
                            width: '34px',
                            height: '34px',
                            borderRadius: '50%',
                            border: `2px solid ${studentAnimal.border}`,
                            background: studentAnimal.bg,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '1.15rem',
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
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '8px 10px', borderBottom: '1px solid #EFECE6', marginBottom: '2px' }}>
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
                                    <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#1E2433', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                        {userData?.username || 'Student'}
                                    </div>
                                    <div style={{ fontSize: '0.72rem', color: '#64748B', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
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
                                <span>{isBM ? 'Tetapan' : 'Settings'}</span>
                            </button>

                            <button
                                type="button"
                                onClick={() => {
                                    setShowProfileMenu(false);
                                    setShowFeedbackModal(true);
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
                                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                                    <line x1="9" y1="9" x2="15" y2="9" />
                                    <line x1="9" y1="13" x2="13" y2="13" />
                                </svg>
                                <span>{isBM ? 'Hantar Maklum Balas' : 'Send Feedback'}</span>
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
                                <span>{isBM ? 'Log Keluar' : 'Log out'}</span>
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* Panel Transkrip Kuliah */}
            {showTranscript && (
                <div
                    style={{
                        position: 'absolute',
                        bottom: '74px',
                        left: '20px',
                        zIndex: 550,
                        width: '300px',
                        maxHeight: '340px',
                        overflowY: 'auto',
                        background: '#FFFFFF',
                        borderRadius: '12px',
                        padding: '1rem',
                        boxShadow: '0 8px 24px rgba(30, 36, 51, 0.1)',
                        border: '1px solid #E2E0D8',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '0.75rem',
                    }}
                >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <strong style={{ fontSize: '0.85rem', color: '#1E2433' }}>
                            {isBM ? 'Transkrip Cikgu' : 'Tutor Transcript'}
                        </strong>
                        <button
                            type="button"
                            onClick={() => setShowTranscript(false)}
                            style={{
                                border: 'none',
                                background: 'transparent',
                                cursor: 'pointer',
                                color: '#64748B',
                                display: 'inline-flex',
                                alignItems: 'center',
                                padding: '2px',
                            }}
                        >
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                <line x1="18" y1="6" x2="6" y2="18" />
                                <line x1="6" y1="6" x2="18" y2="18" />
                            </svg>
                        </button>
                    </div>
                    {chatHistory.filter((msg) => msg.sender === 'tutor').length > 0 ? (
                        chatHistory
                            .filter((msg) => msg.sender === 'tutor')
                            .map((msg, idx) => {
                                const cleanText = (msg.text || '')
                                    .replace(/^\[.*?\]\s*/g, '')
                                    .trim();
                                return (
                                    <p key={idx} style={{ margin: 0, fontSize: '0.8rem', color: '#334155', lineHeight: 1.5, whiteSpace: 'pre-line' }}>
                                        {cleanText}
                                    </p>
                                );
                            })
                    ) : (
                        <p style={{ margin: 0, fontSize: '0.8rem', color: '#334155', lineHeight: 1.45 }}>
                            {currentSubtitle || (isBM ? 'Menunggu penerangan Cikgu..' : 'Waiting for tutor explanation...')}
                        </p>
                    )}
                </div>
            )}

            {/* Subtitle Tengah Bawah */}
            {currentSubtitle && (
                <div
                    style={{
                        position: 'fixed',
                        bottom: '18px',
                        left: '50%',
                        transform: 'translateX(-50%)',
                        zIndex: 40,
                        maxWidth: '620px',
                        width: 'calc(100% - 480px)',
                        minWidth: '280px',
                        textAlign: 'center',
                        pointerEvents: 'none',
                    }}
                >
                    <span
                        style={{
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            fontSize: '0.85rem',
                            fontWeight: 600,
                            color: '#1E2433',
                            background: 'rgba(255,255,255,0.88)',
                            backdropFilter: 'blur(6px)',
                            WebkitBackdropFilter: 'blur(6px)',
                            border: '1px solid rgba(226,224,216,0.9)',
                            boxShadow: '0 4px 14px rgba(30, 36, 51, 0.06)',
                            padding: '0.45rem 1.1rem',
                            borderRadius: '999px',
                            lineHeight: 1.4,
                        }}
                    >
                        {currentSubtitle}
                    </span>
                </div>
            )}

            {/* Bar Bawah */}
            <div
                style={{
                    position: 'absolute',
                    bottom: '18px',
                    left: '18px',
                    right: '18px',
                    zIndex: 500,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.75rem',
                }}
            >
                {/* Kiri Bawah: Avatar + Kawalan Suara */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
                    <div
                        onClick={onSwitchTutor}
                        title={isBM ? 'Tukar Tutor' : 'Switch Tutor'}
                        style={{
                            width: '46px',
                            height: '46px',
                            borderRadius: '50%',
                            background: '#FFFFFF',
                            border: speakingTutor === selectedTutor ? '2.5px solid #5A7CE2' : '2px solid #1E2433',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer',
                            overflow: 'hidden',
                            flexShrink: 0,
                        }}
                    >
                        {selectedTutor === 'Marcel' ? (
                            <svg viewBox="40 35 80 75" width="40" height="40">
                                <path d="M51 62 C51 44, 109 44, 109 62 L109 76 C109 94, 95 103, 80 103 C65 103, 51 94, 51 76 Z" fill="#fff" stroke="#0f172a" strokeWidth="4" />
                                <path d="M49 64 C47 40, 66 28, 92 31 C111 33, 116 46, 111 63 C106 52, 92 50, 76 52 C62 54, 54 57, 49 64 Z" fill="#0f172a" />
                                <circle cx="67" cy="71" r="9.5" fill="#fff" stroke="#0f172a" strokeWidth="3.5" />
                                <circle cx="93" cy="71" r="9.5" fill="#fff" stroke="#0f172a" strokeWidth="3.5" />
                                <line x1="76.5" y1="71" x2="83.5" y2="71" stroke="#0f172a" strokeWidth="3.5" />
                                <circle cx="67" cy="71" r="3" fill="#0f172a" />
                                <circle cx="93" cy="71" r="3" fill="#0f172a" />
                                <path d="M74 89 Q80 94 86 89" fill="none" stroke="#0f172a" strokeWidth="3.5" strokeLinecap="round" />
                            </svg>
                        ) : (
                            <svg viewBox="40 35 80 75" width="40" height="40">
                                <path d="M42 66 C34 86, 30 112, 46 122 L114 122 C130 112, 126 86, 118 66 C115 36, 45 36, 42 66 Z" fill="#0f172a" />
                                <path d="M52 62 C52 44, 108 44, 108 62 L108 77 C108 94, 94 103, 80 103 C66 103, 52 94, 52 77 Z" fill="#fff" stroke="#0f172a" strokeWidth="4" />
                                <path d="M50 68 C50 42, 72 34, 80 44 C73 54, 62 62, 50 68 Z" fill="#0f172a" />
                                <path d="M110 68 C110 42, 88 34, 80 44 C87 54, 98 62, 110 68 Z" fill="#0f172a" />
                                <circle cx="66" cy="71" r="3.5" fill="#0f172a" />
                                <circle cx="94" cy="71" r="3.5" fill="#0f172a" />
                                <path d="M73 87 Q80 95 87 87" fill="none" stroke="#0f172a" strokeWidth="3.5" strokeLinecap="round" />
                            </svg>
                        )}
                    </div>

                    <div
                        className="cikguai-icon-pill"
                        style={{ display: 'flex', alignItems: 'center', gap: '2px', padding: '4px 6px' }}
                    >
                        <button
                            type="button"
                            className="cikguai-circle-btn"
                            title={
                                isFollowingTutor
                                    ? isBM ? 'Mengikuti cikgu (Aktif)' : 'Following tutor (On)'
                                    : isBM ? 'Ikut tulisan cikgu' : 'Follow tutor'
                            }
                            onClick={() => {
                                const nextState = !isFollowingTutor;
                                setIsFollowingTutor(nextState);
                                if (nextState && boardEditor && penPos) {
                                    boardEditor.centerOnPoint(
                                        { x: penPos.x, y: penPos.y },
                                        { animation: { duration: 450 } }
                                    );
                                }
                            }}
                            style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                background: isFollowingTutor ? '#EEF2FC' : 'transparent',
                                color: isFollowingTutor ? '#5A7CE2' : '#475569',
                            }}
                        >
                            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                <circle cx="9" cy="7" r="3.5" />
                                <path d="M3 20v-1a5 5 0 0 1 5-5h2a5 5 0 0 1 5 5v1" />
                                <path d="M17.5 8.5a4.5 4.5 0 0 1 0 6" />
                                <path d="M20 6a8 8 0 0 1 0 11" />
                            </svg>
                        </button>

                        <button
                            type="button"
                            className="cikguai-circle-btn"
                            title={isBM ? 'Transkrip' : 'Transcript'}
                            onClick={() => setShowTranscript((prev) => !prev)}
                            style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
                        >
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                <circle cx="12" cy="12" r="1" />
                                <circle cx="19" cy="12" r="1" />
                                <circle cx="5" cy="12" r="1" />
                            </svg>
                        </button>

                        <button
                            type="button"
                            className="cikguai-circle-btn"
                            title={isBM ? 'Jeda / Main Semula' : 'Pause / Replay'}
                            onClick={() => {
                                const audio = window.currentTutorAudio;
                                if (!audio) return;

                                if (audio.ended) {
                                    // Kalau dah habis, ulang dari saat 0 (tak guna API)
                                    audio.currentTime = 0;
                                    audio.play();
                                } else if (audio.paused) {
                                    audio.play();
                                } else {
                                    audio.pause();
                                }
                            }}
                            style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
                        >
                            {speakingTutor === selectedTutor ? (
                                <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                                    <rect x="6" y="4" width="4" height="16" rx="1" />
                                    <rect x="14" y="4" width="4" height="16" rx="1" />
                                </svg>
                            ) : (
                                <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                                    <polygon points="6 4 20 12 6 20 6 4" />
                                </svg>
                            )}
                        </button>

                        <button
                            type="button"
                            className="cikguai-circle-btn"
                            title={isBM ? 'Bisu Suara' : 'Mute'}
                            onClick={() => {
                                setIsMuted((m) => !m);
                                if (window.currentTutorAudio) window.currentTutorAudio.pause();
                            }}
                            style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: isMuted ? '#94A3B8' : '#475569',
                            }}
                        >
                            {isMuted ? <VolumeOffIcon size={16} /> : <VolumeOnIcon size={16} />}
                        </button>
                    </div>
                </div>

                {/* Kanan Bawah: Quick-Reply + Mikrofon & Input */}
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '8px', flexShrink: 0 }}>
                    {lessonIntroPhase === 'board' && !speakingTutor && (
                        <div
                            style={{
                                display: 'flex',
                                gap: '8px',
                                justifyContent: 'flex-end',
                                flexWrap: 'wrap',
                            }}
                        >
                            {(isBM
                                ? ['Faham, teruskan', 'Beri contoh lain', 'Ulang semula']
                                : ['Understood, continue', 'Give another example', 'Repeat that']
                            ).map((chipText) => (
                                <button
                                    key={chipText}
                                    type="button"
                                    onClick={() => handleStudentSubmit(null, chipText)}
                                    style={{
                                        background: '#FFFFFF',
                                        border: '1px solid #D8D5CC',
                                        borderRadius: '8px',
                                        padding: '6px 12px',
                                        fontSize: '0.82rem',
                                        fontWeight: 600,
                                        color: '#1E2433',
                                        cursor: 'pointer',
                                    }}
                                    onMouseEnter={(e) => {
                                        e.currentTarget.style.background = '#F8F7F4';
                                        e.currentTarget.style.borderColor = '#5A7CE2';
                                    }}
                                    onMouseLeave={(e) => {
                                        e.currentTarget.style.background = '#FFFFFF';
                                        e.currentTarget.style.borderColor = '#D8D5CC';
                                    }}
                                >
                                    {chipText}
                                </button>
                            ))}
                        </div>
                    )}

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
                        <button
                            type="button"
                            onClick={toggleMicrophone}
                            className="cikguai-icon-pill"
                            style={{
                                width: '44px',
                                height: '44px',
                                flexShrink: 0,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                cursor: 'pointer',
                                background: isListening ? '#FFF5F7' : '#FFFFFF',
                                color: isListening ? '#D96B98' : '#475569',
                                border: isListening ? '2px solid #D96B98' : undefined,
                            }}
                            title={
                                isListening
                                    ? isBM ? 'Berhenti mendengar' : 'Stop listening'
                                    : isBM ? 'Tekan untuk bercakap' : 'Click to speak'
                            }
                        >
                            {isListening ? (
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                                    <circle cx="12" cy="12" r="7" />
                                </svg>
                            ) : (
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
                                    <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                                    <line x1="12" y1="19" x2="12" y2="23" />
                                    <line x1="8" y1="23" x2="16" y2="23" />
                                </svg>
                            )}
                        </button>

                        <form
                            onSubmit={handleStudentSubmit}
                            className="cikguai-icon-pill"
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                padding: '4px 6px 4px 16px',
                                gap: '0.4rem',
                            }}
                        >
                            <input
                                type="text"
                                value={studentReply}
                                onChange={(e) => setStudentReply(e.target.value)}
                                placeholder={isBM ? 'Taip jawapan atau soalan...' : 'Type your answer or question...'}
                                style={{
                                    border: 'none',
                                    outline: 'none',
                                    background: 'transparent',
                                    fontSize: '0.86rem',
                                    width: '210px',
                                    color: '#1E2433',
                                }}
                            />
                            {hasActiveMcq && (
                                <button
                                    type="button"
                                    onClick={handleRequestHint}
                                    title={isBM ? 'Minta Klu 50:50 (Potong 2 Jawapan Salah)' : '50:50 Hint (Eliminate 2 Wrong Options)'}
                                    style={{
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '4px',
                                        background: '#FEF7E6',
                                        color: '#B45309',
                                        border: '1px solid #F4B41A',
                                        borderRadius: '8px',
                                        padding: '4px 10px',
                                        fontSize: '0.78rem',
                                        fontWeight: 700,
                                        cursor: 'pointer',
                                        whiteSpace: 'nowrap',
                                    }}
                                >
                                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M9 18h6" />
                                        <path d="M10 22h4" />
                                        <path d="M12 2a7 7 0 0 0-4 12.7c.7.5 1 1.3 1 2.3h6c0-1 .3-1.8 1-2.3A7 7 0 0 0 12 2z" />
                                    </svg>
                                    {isBM ? 'Klu' : 'Hint'}
                                </button>
                            )}
                            <button
                                type="submit"
                                className="cikguai-circle-btn"
                                style={{
                                    background: '#5A7CE2',
                                    color: '#FFFFFF',
                                    width: '32px',
                                    height: '32px',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                }}
                                title={isBM ? 'Hantar' : 'Send'}
                            >
                                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                                    <line x1="5" y1="12" x2="19" y2="12" />
                                    <polyline points="12 5 19 12 12 19" />
                                </svg>
                            </button>
                        </form>
                    </div>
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
                    onUpgradePlan();
                }}
                onLogout={onLogout}
            />
            <WhiteboardTutorial isBM={isBM} />
        </div>
    );
}