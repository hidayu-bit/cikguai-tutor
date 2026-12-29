import { useState } from 'react';
import { supabase } from '../supabaseClient';
import curriculumKB from '../data/curriculum_kb.json';
import { MODE_CONTENT } from '../constants/uiContent';
import { getStudentAnimalAvatar } from '../utils/avatars';
import { processUploadedStudyFile } from '../utils/fileProcessor';
import SettingsModal from '../components/SettingsModal';
import FeedbackModal from '../components/FeedbackModal';

const MODE_ICONS = {
    Topic: (
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
            <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
            <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
        </svg>
    ),
    'Exam Prep': (
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
        </svg>
    ),
    Homework: (
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
            <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" />
        </svg>
    ),
};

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
    const [showHistory, setShowHistory] = useState(false);
    const [historyFilter, setHistoryFilter] = useState('All');
    const [showUrlInput, setShowUrlInput] = useState(false);
    const [showProfileMenu, setShowProfileMenu] = useState(false);
    const [showFeedbackModal, setShowFeedbackModal] = useState(false);

    const isBM = lang === 'Bahasa Melayu';
    const isZH = lang === '中文';
    const studentAnimal = getStudentAnimalAvatar(userData?.email);
    const activeModeData = (MODE_CONTENT[lang] || MODE_CONTENT.English)[learningMode];
    const activeSyllabus =
        curriculumKB[userData.grade_level] ||
        curriculumKB['Bridge & Lower Secondary (Age 12–15 / Std 6 – Form 3)'];

    const bmChips = Object.values(activeSyllabus.categories).flat().slice(0, 8);

    const filteredBoards = recentBoards.filter((board) => {
        if (historyFilter === 'All') return true;
        const mode = typeof board === 'object' ? board.learning_mode || 'Topic' : 'Topic';
        return mode === historyFilter;
    });

    const formatBoardDate = (isoString) => {
        if (!isoString) return '';
        try {
            return new Date(isoString).toLocaleDateString(
                isBM ? 'ms-MY' : isZH ? 'zh-CN' : 'en-GB',
                { day: '2-digit', month: 'short' }
            );
        } catch {
            return '';
        }
    };

    const nextLanguage = isBM ? 'English' : isZH ? 'Bahasa Melayu' : '中文';

    const handleStartTopic = async (e) => {
        e.preventDefault();
        if (!topicInput.trim() && !attachedFileName && !attachedUrl.trim()) {
            setError(
                isBM
                    ? 'Sila masukkan topik, tampal soalan, atau lampirkan bahan belajar.'
                    : isZH
                        ? '请输入主题、粘贴问题或上传学习资料。'
                        : 'Please enter a topic, paste a question, or attach study material.'
            );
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
            const { data, error: insertError } = await supabase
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

            if (insertError) {
                console.error('Error saving board to Supabase:', insertError);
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
            isBM ? 'Tukar nama papan putih:' : isZH ? '重命名白板：' : 'Rename board:',
            oldTitle
        );
        if (!newTitle || !newTitle.trim() || newTitle.trim() === oldTitle) return;

        const cleanNewTitle = newTitle.trim();
        const cleanEmail = (userData?.email || '').toLowerCase().trim();

        setRecentBoards((prev) => {
            const updated = prev.map((item, i) =>
                i === idx
                    ? typeof item === 'string'
                        ? {
                            id: `local_${i}`,
                            title: cleanNewTitle,
                            learning_mode: 'Topic',
                            updated_at: new Date().toISOString(),
                        }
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
                .then(({ error: updateError }) => {
                    if (updateError) console.error('Error renaming board in Supabase:', updateError);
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
            const { error: deleteError } = await supabase
                .from('lesson_boards')
                .delete()
                .eq('id', boardObj.id);

            if (deleteError) {
                console.error('Error deleting board from Supabase:', deleteError);
            }
        }
    };

    const handleOpenBoard = (board, boardTitle, closeSidebar = false) => {
        if (closeSidebar) setIsSidebarOpen(false);
        else setShowHistory(false);

        if (onOpenSavedBoard && board?.id && !String(board.id).startsWith('local_')) {
            onOpenSavedBoard(board);
        } else {
            setTopicInput(boardTitle);
        }
    };

    return (
        <div className="topic-workspace-page">
            {/* Sidebar */}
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
                            style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
                        >
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <line x1="18" y1="6" x2="6" y2="18" />
                                <line x1="6" y1="6" x2="18" y2="18" />
                            </svg>
                        </button>
                    </div>

                    <button
                        type="button"
                        className="sidebar-nav-btn"
                        style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                        onClick={() => {
                            if (onNewBoard) onNewBoard();
                            setShowHistory(false);
                            setIsSidebarOpen(false);
                        }}
                    >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                        </svg>
                        {t.newBoard}
                    </button>

                    <button
                        type="button"
                        className={`sidebar-nav-btn ${showHistory ? 'active' : ''}`}
                        style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                        onClick={() => {
                            setShowHistory(true);
                            setIsSidebarOpen(false);
                        }}
                    >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                            <circle cx="12" cy="12" r="10" />
                            <polyline points="12 6 12 12 16 14" />
                        </svg>
                        {t.allHistory}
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
                            const boardDate =
                                typeof board === 'object' ? formatBoardDate(board.updated_at) : '';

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
                                        onClick={() => handleOpenBoard(board, boardTitle, true)}
                                    >
                                        <span style={{ fontWeight: 600, fontSize: '0.83rem', color: '#1E2433' }}>
                                            {boardTitle}
                                        </span>
                                        <span style={{ fontSize: '0.7rem', color: '#64748B' }}>
                                            {boardMode || 'Topic'}
                                            {boardDate ? ` • ${boardDate}` : ''}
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
                                            padding: '0.35rem',
                                            borderRadius: '6px',
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                        }}
                                    >
                                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" />
                                        </svg>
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
                                            padding: '0.35rem',
                                            borderRadius: '6px',
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                        }}
                                    >
                                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <line x1="18" y1="6" x2="6" y2="18" />
                                            <line x1="6" y1="6" x2="18" y2="18" />
                                        </svg>
                                    </button>
                                </div>
                            );
                        })
                    )}
                </aside>
            )}

            {/* Topbar */}
            <header
                className="topic-topbar"
                style={{
                    position: 'relative',
                    zIndex: 10,
                    background: 'transparent',
                    borderBottom: 'none',
                    boxShadow: 'none',
                }}
            >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    {showHistory ? (
                        <>
                            <button
                                type="button"
                                onClick={() => setShowHistory(false)}
                                title={isBM ? 'Kembali' : isZH ? '返回' : 'Back'}
                                style={{
                                    width: '34px',
                                    height: '34px',
                                    borderRadius: '8px',
                                    border: '1px solid #E2E8F0',
                                    background: '#FFFFFF',
                                    color: '#1E2433',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                }}
                            >
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <polyline points="15 18 9 12 15 6" />
                                </svg>
                            </button>
                            <div style={{ fontSize: '1.15rem', fontWeight: 700, color: '#1E2433' }}>
                                {isBM ? 'Sejarah Pelajaran' : isZH ? '课程记录' : 'Lesson Boards'}
                            </div>
                        </>
                    ) : (
                        <>
                            <button
                                type="button"
                                className="hamburger-btn"
                                onClick={() => setIsSidebarOpen(true)}
                                title="Open boards & history"
                                style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
                            >
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <line x1="3" y1="6" x2="21" y2="6" />
                                    <line x1="3" y1="12" x2="21" y2="12" />
                                    <line x1="3" y1="18" x2="21" y2="18" />
                                </svg>
                            </button>
                            <div className="brand-logo" style={{ marginBottom: 0 }}>
                                CikguAI
                            </div>
                            <span
                                title={
                                    isBM
                                        ? `${stats.streak || 0} Hari Streak`
                                        : isZH
                                            ? `连续学习 ${stats.streak || 0} 天`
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
                                <svg width="14" height="14" viewBox="0 0 24 24" fill={(stats.streak || 0) > 0 ? '#F59E0B' : 'none'} stroke={(stats.streak || 0) > 0 ? '#B45309' : '#64748B'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
                                </svg>
                                {stats.streak || 0}
                            </span>
                        </>
                    )}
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
                        style={{ borderRadius: '8px', display: 'inline-flex', alignItems: 'center', gap: '5px' }}
                        title="Switch Language / Tukar Bahasa / 切换语言"
                        onClick={() =>
                            updateAndSave({
                                preferred_language: nextLanguage,
                            })
                        }
                    >
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                            <circle cx="12" cy="12" r="10" />
                            <line x1="2" y1="12" x2="22" y2="12" />
                            <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                        </svg>
                        {isBM ? 'BM' : isZH ? '中文' : 'EN'}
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
                                    <span>{isBM ? 'Tetapan' : isZH ? '设置' : 'Settings'}</span>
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
                                    <span>{isBM ? 'Hantar Maklum Balas' : isZH ? '发送反馈' : 'Send Feedback'}</span>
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
                                    <span>{isBM ? 'Log Keluar' : isZH ? '退出登录' : 'Log out'}</span>
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </header>

            {/* Main Content: Lesson Boards History vs Topic Selection */}
            {showHistory ? (
                <div
                    style={{
                        position: 'fixed',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        paddingTop: '88px',
                        paddingLeft: '2rem',
                        paddingRight: '2rem',
                        paddingBottom: '2rem',
                        boxSizing: 'border-box',
                        overflowY: 'auto',
                        background:
                            'linear-gradient(135deg, rgba(123, 147, 240, 0.22) 0%, rgba(180, 133, 214, 0.18) 55%, rgba(230, 130, 180, 0.22) 100%)',
                        zIndex: 1,
                    }}
                >
                    <div style={{ maxWidth: '1080px', margin: '0 auto' }}>
                        {/* Bar Filter (Segmented) */}
                        <div
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                flexWrap: 'wrap',
                                gap: '1rem',
                                marginBottom: '1.25rem',
                            }}
                        >
                            <div style={{ fontSize: '0.84rem', color: '#64748B', fontWeight: 500 }}>
                                {isBM
                                    ? `Menunjukkan ${filteredBoards.length} daripada ${recentBoards.length} papan`
                                    : isZH
                                        ? `显示 ${filteredBoards.length} / ${recentBoards.length} 个白板`
                                        : `Showing ${filteredBoards.length} of ${recentBoards.length} boards`}
                            </div>

                            <div
                                style={{
                                    display: 'inline-flex',
                                    gap: '4px',
                                    padding: '4px',
                                    background: '#FFFFFF',
                                    border: '1px solid #E2E8F0',
                                    borderRadius: '10px',
                                    flexWrap: 'wrap',
                                }}
                            >
                                {['All', 'Topic', 'Exam Prep', 'Homework'].map((type) => {
                                    const isActive = historyFilter === type;
                                    return (
                                        <button
                                            key={type}
                                            type="button"
                                            onClick={() => setHistoryFilter(type)}
                                            style={{
                                                padding: '0.35rem 0.85rem',
                                                borderRadius: '7px',
                                                border: 'none',
                                                background: isActive ? '#EEF2FF' : 'transparent',
                                                color: isActive ? '#4F46E5' : '#64748B',
                                                fontSize: '0.8rem',
                                                fontWeight: isActive ? 600 : 500,
                                                cursor: 'pointer',
                                                transition: 'all 0.15s ease',
                                            }}
                                        >
                                            {type}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Kad Jadual */}
                        <div
                            style={{
                                background: '#FFFFFF',
                                borderRadius: '12px',
                                border: '1px solid #E2E8F0',
                                boxShadow: '0 1px 2px rgba(15, 23, 42, 0.03)',
                                overflowX: 'auto',
                            }}
                        >
                            {filteredBoards.length === 0 ? (
                                <div
                                    style={{
                                        padding: '2.5rem 1.25rem',
                                        margin: '1rem 0',
                                        borderRadius: '12px',
                                        border: '1px dashed #CBD5E1',
                                        background: '#F8FAFC',
                                        textAlign: 'center',
                                        color: '#64748B',
                                        fontSize: '0.9rem',
                                        lineHeight: 1.5,
                                    }}
                                >
                                    <svg
                                        width="28"
                                        height="28"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="#94A3B8"
                                        strokeWidth="1.8"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        style={{ marginBottom: '8px' }}
                                    >
                                        <rect x="3" y="4" width="18" height="14" rx="2" />
                                        <path d="M8 20h8M12 18v2" />
                                    </svg>
                                    <div style={{ fontWeight: 600, color: '#475569' }}>
                                        {historyFilter === 'All'
                                            ? t.noBoards
                                            : isBM
                                                ? `Tiada rekod untuk kategori "${historyFilter}".`
                                                : isZH
                                                    ? `分类“${historyFilter}”下暂无记录。`
                                                    : `No lessons found for "${historyFilter}".`}
                                    </div>
                                    <div style={{ fontSize: '0.82rem', marginTop: '4px' }}>
                                        {isBM
                                            ? 'Taip topik di sebelah untuk mula belajar.'
                                            : isZH
                                                ? '输入一个主题即可开始你的第一节课。'
                                                : 'Type a topic to start your first lesson.'}
                                    </div>
                                </div>
                            ) : (
                                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                                    <thead>
                                        <tr
                                            style={{
                                                borderBottom: '1px solid #E2E8F0',
                                                background: '#F8FAFC',
                                                color: '#64748B',
                                                fontSize: '0.75rem',
                                                textTransform: 'uppercase',
                                                letterSpacing: '0.04em',
                                            }}
                                        >
                                            <th style={{ padding: '0.85rem 1.25rem', fontWeight: 600 }}>
                                                {isBM ? 'Pelajaran' : isZH ? '课程' : 'Lessons'}
                                            </th>
                                            <th style={{ padding: '0.85rem 1.25rem', fontWeight: 600, width: '150px' }}>
                                                {isBM ? 'Jenis' : isZH ? '类型' : 'Type'}
                                            </th>
                                            <th style={{ padding: '0.85rem 1.25rem', fontWeight: 600, width: '120px' }}>
                                                {isBM ? 'Tarikh' : isZH ? '日期' : 'Date'}
                                            </th>
                                            <th
                                                style={{
                                                    padding: '0.85rem 1.25rem',
                                                    fontWeight: 600,
                                                    width: '130px',
                                                    textAlign: 'right',
                                                }}
                                            >
                                                {isBM ? 'Tindakan' : isZH ? '操作' : 'Actions'}
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filteredBoards.map((board) => {
                                            const originalIdx = recentBoards.indexOf(board);
                                            const boardTitle =
                                                typeof board === 'string' ? board : board.title;
                                            const boardMode =
                                                typeof board === 'object'
                                                    ? board.learning_mode || 'Topic'
                                                    : 'Topic';
                                            const boardDate =
                                                typeof board === 'object'
                                                    ? formatBoardDate(board.updated_at)
                                                    : '-';

                                            return (
                                                <tr
                                                    key={board?.id || originalIdx}
                                                    style={{ borderBottom: '1px solid #F1F5F9' }}
                                                >
                                                    <td
                                                        style={{
                                                            padding: '0.95rem 1.25rem',
                                                            fontWeight: 600,
                                                            color: '#0F172A',
                                                            fontSize: '0.92rem',
                                                        }}
                                                    >
                                                        {boardTitle}
                                                    </td>
                                                    <td
                                                        style={{
                                                            padding: '0.95rem 1.25rem',
                                                            color: '#475569',
                                                            fontSize: '0.85rem',
                                                            fontWeight: 500,
                                                        }}
                                                    >
                                                        {boardMode}
                                                    </td>
                                                    <td
                                                        style={{
                                                            padding: '0.95rem 1.25rem',
                                                            color: '#64748B',
                                                            fontSize: '0.85rem',
                                                            fontVariantNumeric: 'tabular-nums',
                                                        }}
                                                    >
                                                        {boardDate || '-'}
                                                    </td>
                                                    <td
                                                        style={{
                                                            padding: '0.95rem 1.25rem',
                                                            textAlign: 'right',
                                                            whiteSpace: 'nowrap',
                                                        }}
                                                    >
                                                        <div
                                                            style={{
                                                                display: 'inline-flex',
                                                                alignItems: 'center',
                                                                gap: '4px',
                                                            }}
                                                        >
                                                            <button
                                                                type="button"
                                                                title={isBM ? 'Lihat papan' : isZH ? '查看白板' : 'View board'}
                                                                onClick={() => handleOpenBoard(board, boardTitle)}
                                                                style={{
                                                                    background: 'transparent',
                                                                    border: 'none',
                                                                    color: '#64748B',
                                                                    cursor: 'pointer',
                                                                    padding: '6px',
                                                                    borderRadius: '6px',
                                                                    display: 'flex',
                                                                    alignItems: 'center',
                                                                }}
                                                                onMouseEnter={(e) => {
                                                                    e.currentTarget.style.color = '#0F172A';
                                                                    e.currentTarget.style.background = '#F1F5F9';
                                                                }}
                                                                onMouseLeave={(e) => {
                                                                    e.currentTarget.style.color = '#64748B';
                                                                    e.currentTarget.style.background = 'transparent';
                                                                }}
                                                            >
                                                                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                                                                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                                                                    <circle cx="12" cy="12" r="3" />
                                                                </svg>
                                                            </button>

                                                            <button
                                                                type="button"
                                                                title={isBM ? 'Tukar nama' : isZH ? '重命名' : 'Rename board'}
                                                                onClick={() =>
                                                                    handleRenameBoard(board, originalIdx)
                                                                }
                                                                style={{
                                                                    background: 'transparent',
                                                                    border: 'none',
                                                                    color: '#64748B',
                                                                    cursor: 'pointer',
                                                                    padding: '6px',
                                                                    borderRadius: '6px',
                                                                    display: 'flex',
                                                                    alignItems: 'center',
                                                                }}
                                                                onMouseEnter={(e) => {
                                                                    e.currentTarget.style.color = '#0F172A';
                                                                    e.currentTarget.style.background = '#F1F5F9';
                                                                }}
                                                                onMouseLeave={(e) => {
                                                                    e.currentTarget.style.color = '#64748B';
                                                                    e.currentTarget.style.background = 'transparent';
                                                                }}
                                                            >
                                                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                                                                    <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" />
                                                                </svg>
                                                            </button>

                                                            <button
                                                                type="button"
                                                                title={isBM ? 'Padam papan' : isZH ? '删除白板' : 'Delete board'}
                                                                onClick={() =>
                                                                    handleDeleteBoard(board, originalIdx)
                                                                }
                                                                style={{
                                                                    background: 'transparent',
                                                                    border: 'none',
                                                                    color: '#64748B',
                                                                    cursor: 'pointer',
                                                                    padding: '6px',
                                                                    borderRadius: '6px',
                                                                    display: 'flex',
                                                                    alignItems: 'center',
                                                                }}
                                                                onMouseEnter={(e) => {
                                                                    e.currentTarget.style.color = '#BE3455';
                                                                    e.currentTarget.style.background = '#FFF5F7';
                                                                }}
                                                                onMouseLeave={(e) => {
                                                                    e.currentTarget.style.color = '#64748B';
                                                                    e.currentTarget.style.background = 'transparent';
                                                                }}
                                                            >
                                                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                                                                    <polyline points="3 6 5 6 21 6" />
                                                                    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                                                                    <path d="M10 11v6" />
                                                                    <path d="M14 11v6" />
                                                                    <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
                                                                </svg>
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            )}
                        </div>
                    </div>
                </div>
            ) : (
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
                                <span
                                    className="mode-card-icon"
                                    style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
                                >
                                    {MODE_ICONS[mode]}
                                </span>
                                <span>{t.modes[mode]}</span>
                            </button>
                        ))}
                    </div>

                    <form
                        className="cikgu-prompt-card"
                        style={{ borderRadius: '12px' }}
                        onSubmit={handleStartTopic}
                    >
                        <textarea
                            className="cikgu-textarea"
                            placeholder={`${activeModeData.promptLabel}\n${activeModeData.placeholder}`}
                            value={topicInput}
                            onChange={(e) => setTopicInput(e.target.value)}
                        />

                        {showUrlInput && (
                            <div
                                style={{
                                    marginBottom: '0.75rem',
                                    display: 'flex',
                                    gap: '0.5rem',
                                    alignItems: 'center',
                                }}
                            >
                                <input
                                    type="url"
                                    className="input-field"
                                    style={{
                                        fontSize: '0.88rem',
                                        padding: '0.6rem 0.85rem',
                                        flex: 1,
                                        borderRadius: '8px',
                                    }}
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
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            padding: '4px',
                                        }}
                                    >
                                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                            <line x1="18" y1="6" x2="6" y2="18" />
                                            <line x1="6" y1="6" x2="18" y2="18" />
                                        </svg>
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
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                                    <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48" />
                                </svg>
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
                                        cursor: 'pointer',
                                        padding: '2px',
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                    }}
                                >
                                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                                        <line x1="18" y1="6" x2="6" y2="18" />
                                        <line x1="6" y1="6" x2="18" y2="18" />
                                    </svg>
                                </button>
                            </div>
                        )}

                        {error && (
                            <p
                                className="error-text"
                                style={{ marginBottom: '0.65rem', fontSize: '0.82rem' }}
                            >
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
                                                setError('');
                                                setAttachedFileName(file.name);
                                                const fileObj = await processUploadedStudyFile(file, isBM ? 'ms' : isZH ? 'zh' : 'en');
                                                setAttachedFileData(fileObj);
                                                attachedFileRef.current = fileObj;
                                            } catch (err) {
                                                console.error('Failed to process file:', err);
                                                setAttachedFileName('');
                                                setAttachedFileData(null);
                                                if (attachedFileRef) attachedFileRef.current = null;
                                                e.target.value = '';
                                                setError(
                                                    err?.message ||
                                                    (isBM
                                                        ? 'Gagal membaca fail gambar. Sila cuba fail lain.'
                                                        : isZH
                                                            ? '读取图片文件失败，请尝试其他文件。'
                                                            : 'Failed to read image file. Please try another file.')
                                                );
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
                                className={`cikgu-start-btn ${topicInput.trim() || attachedFileName || attachedUrl.trim()
                                    ? 'ready'
                                    : ''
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
                                {isBM ? activeSyllabus.label_bm : isZH ? activeSyllabus.label_zh : activeSyllabus.label_en}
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
            )}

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
                isBM={isBM}
                lang={lang}
            />

            {subscribedSuccessPlan && (
                <div className="modal-backdrop" style={{ zIndex: 950 }}>
                    <div
                        className="modal-card"
                        style={{ textAlign: 'center', maxWidth: '400px', borderRadius: '12px' }}
                    >
                        <div
                            style={{
                                width: '56px',
                                height: '56px',
                                borderRadius: '50%',
                                background: '#DCFCE7',
                                color: '#16A34A',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                margin: '0 auto 1rem',
                            }}
                        >
                            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
                                <polyline points="20 6 9 17 4 12" />
                            </svg>
                        </div>
                        <div className="step-indicator" style={{ color: '#16A34A' }}>
                            {isBM ? 'Langganan Berjaya' : isZH ? '订阅成功' : 'Subscription Confirmed'}
                        </div>
                        <h2 style={{ marginBottom: '0.45rem' }}>
                            CikguAI {subscribedSuccessPlan} {t.planSuffix}
                        </h2>
                        <p style={{ color: '#64748B', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
                            {isBM
                                ? 'Terima kasih! Pelan anda kini aktif dan semua ciri pembelajaran telah dibuka.'
                                : isZH
                                    ? '谢谢！你的方案已激活，所有无限课程功能已解锁。'
                                    : 'Thank you! Your plan is now active and all unlimited lessons are unlocked.'}
                        </p>
                        <button
                            type="button"
                            className="btn-primary"
                            style={{ borderRadius: '8px' }}
                            onClick={() => setSubscribedSuccessPlan(null)}
                        >
                            {isBM ? 'Mula Belajar' : isZH ? '开始学习' : 'Start Learning'}
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}