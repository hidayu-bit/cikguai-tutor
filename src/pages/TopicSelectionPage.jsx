import { useState } from 'react';
import { supabase } from '../supabaseClient';
import curriculumKB from '../data/curriculum_kb.json';
import { MODE_CONTENT } from '../constants/uiContent';
import { getStudentAnimalAvatar } from '../utils/avatars';
import { processUploadedStudyFile } from '../utils/fileProcessor';
import SettingsModal from '../components/SettingsModal';
import FeedbackModal from '../components/FeedbackModal';

export default function TopicSelectionPage({
    t,
    lang,
    userData,
    stats,
    learningMode,
    setLearningMode,
    topicInput,
    setTopicInput,
    attachedFileName,
    setAttachedFileName,
    setAttachedFileData,
    attachedFileRef,
    attachedUrl,
    setAttachedUrl,
    attachedUrlRef,
    recentBoards,
    setRecentBoards,
    boardsStorageKey,
    error,
    setError,
    updateAndSave,
    onStartLesson,
    onChangePlan,
    onLogout,
    isSettingsOpen,
    setIsSettingsOpen,
    settingsDraft,
    setSettingsDraft,
    openSettings,
    handleSaveSettings,
    subscribedSuccessPlan,
    setSubscribedSuccessPlan,
    generateConciseBoardTitle,
    setCurrentBoardId,
    onOpenSavedBoard,
    onNewBoard,
}) {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [showUrlInput, setShowUrlInput] = useState(false);
    const [showProfileMenu, setShowProfileMenu] = useState(false);
    const [showFeedbackModal, setShowFeedbackModal] = useState(false);

    const studentAnimal = getStudentAnimalAvatar(userData?.email);
    const activeModeData = MODE_CONTENT[lang][learningMode];
    const activeSyllabus =
        curriculumKB[userData.grade_level] ||
        curriculumKB['Bridge & Lower Secondary (Age 12–15 / Std 6 – Form 3)'];

    const bmChips = Object.values(activeSyllabus.categories).flat().slice(0, 8);

    const handleStartTopic = async (e) => {
        e.preventDefault();
        if (!topicInput.trim() && !attachedFileName && !attachedUrl.trim()) {
            setError('Please enter a topic, paste a question, or attach study material.');
            return;
        }

        const boardTitle = generateConciseBoardTitle
            ? generateConciseBoardTitle({
                topic: topicInput,
                fileName: attachedFileName,
                url: attachedUrl,
            })
            : topicInput.trim() || attachedFileName || attachedUrl.trim();

        const cleanEmail = (userData?.email || '').toLowerCase().trim();
        let insertedBoard = null;

        if (cleanEmail) {
            const { data, error } = await supabase
                .from('lesson_boards')
                .insert([
                    {
                        user_email: cleanEmail,
                        title: boardTitle,
                        learning_mode: learningMode,
                        updated_at: new Date().toISOString(),
                    },
                ])
                .select('id, title, learning_mode, updated_at')
                .single();

            if (error) {
                console.error('Error saving board to Supabase:', error);
            } else if (data) {
                insertedBoard = data;
                if (setCurrentBoardId) setCurrentBoardId(data.id);
            }
        }

        const newBoardEntry = insertedBoard || {
            id: `local_${Date.now()}`,
            title: boardTitle,
            learning_mode: learningMode,
            updated_at: new Date().toISOString(),
        };

        setRecentBoards((prev) => {
            const filtered = prev.filter((b) => b.id !== newBoardEntry.id);
            const updatedBoards = [newBoardEntry, ...filtered];
            localStorage.setItem(boardsStorageKey, JSON.stringify(updatedBoards));
            return updatedBoards;
        });

        setError('');
        onStartLesson();
    };

    const handleRenameBoard = (boardObj, idx) => {
        const oldTitle = typeof boardObj === 'string' ? boardObj : boardObj.title;
        const newTitle = window.prompt(
            lang === 'Bahasa Melayu' ? 'Tukar nama papan putih:' : 'Rename board:',
            oldTitle
        );
        if (!newTitle || !newTitle.trim() || newTitle.trim() === oldTitle) return;

        const cleanNewTitle = newTitle.trim();
        const cleanEmail = (userData?.email || '').toLowerCase().trim();

        setRecentBoards((prev) => {
            const updated = prev.map((item, i) =>
                i === idx
                    ? typeof item === 'string'
                        ? { id: `local_${i}`, title: cleanNewTitle, learning_mode: 'Topic', updated_at: new Date().toISOString() }
                        : { ...item, title: cleanNewTitle }
                    : item
            );
            localStorage.setItem(boardsStorageKey, JSON.stringify(updated));
            return updated;
        });

        if (cleanEmail && boardObj?.id && !String(boardObj.id).startsWith('local_')) {
            supabase
                .from('lesson_boards')
                .update({ title: cleanNewTitle })
                .eq('id', boardObj.id)
                .then(({ error }) => {
                    if (error) console.error('Error renaming board in Supabase:', error);
                });
        }
    };

    const handleDeleteBoard = async (boardObj, idx) => {
        const cleanEmail = (userData?.email || '').toLowerCase().trim();

        setRecentBoards((prev) => {
            const updated = prev.filter((_, i) => i !== idx);
            localStorage.setItem(boardsStorageKey, JSON.stringify(updated));
            return updated;
        });

        if (cleanEmail && boardObj?.id && !String(boardObj.id).startsWith('local_')) {
            const { error } = await supabase
                .from('lesson_boards')
                .delete()
                .eq('id', boardObj.id);

            if (error) {
                console.error('Error deleting board from Supabase:', error);
            }
        }
    };

    const formatBoardDate = (isoString) => {
        if (!isoString) return '';
        try {
            return new Date(isoString).toLocaleDateString(
                lang === 'Bahasa Melayu' ? 'ms-MY' : 'en-GB',
                { day: '2-digit', month: 'short' }
            );
        } catch {
            return '';
        }
    };

    const modeIcons = {
        Topic: '📖',
        'Exam Prep': '⚡',
        Homework: '✏️',
    };

    return (
        <div className="topic-workspace-page">
            {isSidebarOpen && (
                <aside className="history-sidebar">
                    <div className="sidebar-top-row">
                        <span className="brand-logo" style={{ fontSize: '1.35rem', marginBottom: 0 }}>
                            CikguAI
                        </span>
                        <button
                            type="button"
                            className="sidebar-close-btn"
                            onClick={() => setIsSidebarOpen(false)}
                            title="Close menu"
                        >
                            ✕
                        </button>
                    </div>

                    <button
                        type="button"
                        className="sidebar-nav-btn"
                        onClick={() => {
                            if (onNewBoard) onNewBoard();
                            setIsSidebarOpen(false);
                        }}
                    >
                        <span>📝</span> {t.newBoard}
                    </button>

                    <button
                        type="button"
                        className="sidebar-nav-btn"
                        onClick={() => alert(`${t.allHistory}: ${recentBoards.length}`)}
                    >
                        <span>🕒</span> {t.allHistory}
                    </button>

                    <div className="sidebar-section-label">{t.recentBoards}</div>
                    {recentBoards.length === 0 ? (
                        <p style={{ fontSize: '0.8rem', color: '#64748B', padding: '0.4rem 0.75rem' }}>
                            {t.noBoards}
                        </p>
                    ) : (
                        recentBoards.map((board, idx) => {
                            const boardTitle = typeof board === 'string' ? board : board.title;
                            const boardMode = typeof board === 'object' ? board.learning_mode : 'Topic';
                            const boardDate = typeof board === 'object' ? formatBoardDate(board.updated_at) : '';

                            return (
                                <div
                                    key={board?.id || idx}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'space-between',
                                        gap: '0.35rem',
                                        marginBottom: '4px',
                                    }}
                                >
                                    <button
                                        type="button"
                                        className="sidebar-recent-item"
                                        style={{
                                            flex: 1,
                                            marginBottom: 0,
                                            display: 'flex',
                                            flexDirection: 'column',
                                            alignItems: 'flex-start',
                                            gap: '2px',
                                            textAlign: 'left',
                                        }}
                                        title={boardTitle}
                                        onClick={() => {
                                            setIsSidebarOpen(false);
                                            if (onOpenSavedBoard && board?.id && !String(board.id).startsWith('local_')) {
                                                onOpenSavedBoard(board);
                                            } else {
                                                setTopicInput(boardTitle);
                                            }
                                        }}
                                    >
                                        <span style={{ fontWeight: 600, fontSize: '0.83rem', color: '#1E2433' }}>
                                            {boardTitle}
                                        </span>
                                        <span style={{ fontSize: '0.7rem', color: '#64748B' }}>
                                            {boardMode || 'Topic'}{boardDate ? ` • ${boardDate}` : ''}
                                        </span>
                                    </button>
                                    <button
                                        type="button"
                                        title="Rename board"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleRenameBoard(board, idx);
                                        }}
                                        style={{
                                            background: 'none',
                                            border: 'none',
                                            color: '#64748B',
                                            cursor: 'pointer',
                                            padding: '0.35rem 0.35rem',
                                            fontSize: '0.8rem',
                                            borderRadius: '6px',
                                        }}
                                    >
                                        ✏️
                                    </button>
                                    <button
                                        type="button"
                                        title="Delete board"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleDeleteBoard(board, idx);
                                        }}
                                        style={{
                                            background: 'none',
                                            border: 'none',
                                            color: '#94A3B8',
                                            cursor: 'pointer',
                                            padding: '0.35rem 0.5rem',
                                            fontSize: '0.85rem',
                                            borderRadius: '6px',
                                        }}
                                    >
                                        ✕
                                    </button>
                                </div>
                            );
                        })
                    )}
                </aside>
            )}

            <header className="topic-topbar">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <button
                        type="button"
                        className="hamburger-btn"
                        onClick={() => setIsSidebarOpen(true)}
                        title="Open boards & history"
                    >
                        ☰
                    </button>
                    <div className="brand-logo" style={{ marginBottom: 0 }}>
                        CikguAI
                    </div>
                    <span
                        title={
                            t.learnHeading?.includes('Apa')
                                ? `${stats.streak || 0} Hari Streak`
                                : `${stats.streak || 0} Day Streak`
                        }
                        style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            background: (stats.streak || 0) > 0 ? '#FEF7E6' : '#F8F7F4',
                            color: (stats.streak || 0) > 0 ? '#B45309' : '#64748B',
                            border: `1px solid ${(stats.streak || 0) > 0 ? '#F4B41A' : '#E2E0D8'}`,
                            borderRadius: '8px',
                            padding: '3px 10px',
                            fontSize: '0.82rem',
                            fontWeight: 700,
                            fontVariantNumeric: 'tabular-nums',
                            cursor: 'default',
                        }}
                    >
                        🔥 {stats.streak || 0}
                    </span>
                </div>

                <div className="nav-actions">
                    <button
                        type="button"
                        className="plan-pill-badge"
                        style={{ borderRadius: '8px' }}
                        onClick={onChangePlan}
                    >
                        {userData.subscription_plan && userData.subscription_plan !== 'Free'
                            ? `${userData.subscription_plan} ${t.planSuffix}`
                            : t.getPlan}
                    </button>
                    <button
                        type="button"
                        className="icon-btn"
                        style={{ borderRadius: '8px' }}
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
                                    <span>{lang === 'Bahasa Melayu' ? 'Hantar Maklum Balas' : 'Send Feedback'}</span>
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

            <div className="topic-center-wrapper">
                <h1 className="topic-heading">
                    {t.learnHeading}{' '}
                    <strong style={{ textTransform: 'capitalize' }}>
                        {userData.username || 'Student'}?
                    </strong>
                </h1>
                <div className="floating-mode-grid">
                    {['Topic', 'Exam Prep', 'Homework'].map((mode) => (
                        <button
                            type="button"
                            key={mode}
                            className={`floating-mode-card ${learningMode === mode ? 'active' : ''}`}
                            style={{ borderRadius: '10px' }}
                            onClick={() => {
                                setLearningMode(mode);
                                setError('');
                            }}
                        >
                            <span className="mode-card-icon">{modeIcons[mode]}</span>
                            <span>{t.modes[mode]}</span>
                        </button>
                    ))}
                </div>

                <form className="cikgu-prompt-card" style={{ borderRadius: '12px' }} onSubmit={handleStartTopic}>
                    <textarea
                        className="cikgu-textarea"
                        placeholder={`${activeModeData.promptLabel}\n${activeModeData.placeholder}`}
                        value={topicInput}
                        onChange={(e) => setTopicInput(e.target.value)}
                    />

                    {showUrlInput && (
                        <div style={{ marginBottom: '0.75rem', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                            <input
                                type="url"
                                className="input-field"
                                style={{ fontSize: '0.88rem', padding: '0.6rem 0.85rem', flex: 1, borderRadius: '8px' }}
                                placeholder={t.urlPlaceholder}
                                value={attachedUrl}
                                onChange={(e) => {
                                    setAttachedUrl(e.target.value);
                                    attachedUrlRef.current = e.target.value;
                                }}
                            />
                            {attachedUrl && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setAttachedUrl('');
                                        attachedUrlRef.current = '';
                                    }}
                                    style={{
                                        background: 'none',
                                        border: 'none',
                                        color: '#BE3455',
                                        cursor: 'pointer',
                                        fontWeight: 700,
                                    }}
                                >
                                    ✕
                                </button>
                            )}
                        </div>
                    )}

                    {attachedFileName && (
                        <div
                            style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '8px',
                                background: '#EEF2FC',
                                border: '1px solid #D5E0FA',
                                color: '#5A7CE2',
                                borderRadius: '8px',
                                padding: '4px 10px',
                                fontSize: '0.8rem',
                                fontWeight: 600,
                                marginTop: '8px',
                                maxWidth: '100%',
                            }}
                        >
                            <span>📎</span>
                            <span
                                style={{
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                    whiteSpace: 'nowrap',
                                    maxWidth: '240px',
                                }}
                            >
                                {attachedFileName}
                            </span>
                            <button
                                type="button"
                                onClick={() => {
                                    setAttachedFileName('');
                                    setAttachedFileData(null);
                                    if (attachedFileRef) attachedFileRef.current = null;
                                }}
                                title="Remove file"
                                style={{
                                    background: 'transparent',
                                    border: 'none',
                                    color: '#5A7CE2',
                                    fontWeight: 700,
                                    cursor: 'pointer',
                                    padding: '0 2px',
                                    fontSize: '0.85rem',
                                }}
                            >
                                ✕
                            </button>
                        </div>
                    )}

                    {error && (
                        <p className="error-text" style={{ marginBottom: '0.65rem', fontSize: '0.82rem' }}>
                            {error}
                        </p>
                    )}

                    <div className="cikgu-card-footer">
                        <div className="box-left-actions">
                            <label className="cikgu-attach-pill" style={{ borderRadius: '8px' }}>
                                {t.addFile}
                                <input
                                    type="file"
                                    accept="image/*,.pdf"
                                    style={{ display: 'none' }}
                                    onChange={async (e) => {
                                        const file = e.target.files?.[0];
                                        if (!file) return;
                                        try {
                                            setAttachedFileName(file.name);
                                            const fileObj = await processUploadedStudyFile(file);
                                            setAttachedFileData(fileObj);
                                            attachedFileRef.current = fileObj;
                                        } catch (err) {
                                            console.error('Failed to process file:', err);
                                            setError('Failed to read image file. Please try another file.');
                                        }
                                    }}
                                />
                            </label>

                            <button
                                type="button"
                                className="cikgu-attach-pill"
                                style={{ borderRadius: '8px' }}
                                onClick={() => setShowUrlInput(!showUrlInput)}
                            >
                                {t.addUrl}
                            </button>
                        </div>

                        <button
                            type="submit"
                            style={{ borderRadius: '8px' }}
                            className={`cikgu-start-btn ${topicInput.trim() || attachedFileName || attachedUrl.trim() ? 'ready' : ''
                                }`}
                        >
                            {t.startBtn}
                        </button>
                    </div>
                </form>

                <div className="subject-chips-wrap" style={{ width: '100%' }}>
                    <div className="subject-chips-title">
                        {t.quickSuggestions} -{' '}
                        <span style={{ color: '#5A7CE2' }}>
                            {lang === 'Bahasa Melayu' ? activeSyllabus.label_bm : activeSyllabus.label_en}
                        </span>
                    </div>
                    <div className="subject-chips">
                        {bmChips.map((chip) => (
                            <button
                                type="button"
                                key={chip}
                                className="subject-chip"
                                style={{ borderRadius: '8px' }}
                                onClick={() => {
                                    setTopicInput(chip);
                                    setError('');
                                }}
                            >
                                {chip}
                            </button>
                        ))}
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
                    onChangePlan();
                }}
                onLogout={onLogout}
            />

            <FeedbackModal
                isOpen={showFeedbackModal}
                onClose={() => setShowFeedbackModal(false)}
                userData={userData}
                isBM={lang === 'Bahasa Melayu'}
            />

            {subscribedSuccessPlan && (
                <div className="modal-backdrop" style={{ zIndex: 950 }}>
                    <div className="modal-card" style={{ textAlign: 'center', maxWidth: '400px', borderRadius: '12px' }}>
                        <div
                            style={{
                                width: '56px',
                                height: '56px',
                                borderRadius: '50%',
                                background: '#DCFCE7',
                                color: '#16A34A',
                                fontSize: '1.6rem',
                                fontWeight: 800,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                margin: '0 auto 1rem',
                            }}
                        >
                            ✓
                        </div>
                        <div className="step-indicator" style={{ color: '#16A34A' }}>
                            {lang === 'Bahasa Melayu' ? 'Langganan Berjaya' : 'Subscription Confirmed'}
                        </div>
                        <h2 style={{ marginBottom: '0.45rem' }}>
                            CikguAI {subscribedSuccessPlan} {t.planSuffix}
                        </h2>
                        <p style={{ color: '#64748B', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
                            {lang === 'Bahasa Melayu'
                                ? 'Terima kasih! Pelan anda kini aktif dan semua ciri pembelajaran telah dibuka.'
                                : 'Thank you! Your plan is now active and all unlimited lessons are unlocked.'}
                        </p>
                        <button
                            type="button"
                            className="btn-primary"
                            style={{ borderRadius: '8px' }}
                            onClick={() => setSubscribedSuccessPlan(null)}
                        >
                            {lang === 'Bahasa Melayu' ? 'Mula Belajar' : 'Start Learning'}
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}