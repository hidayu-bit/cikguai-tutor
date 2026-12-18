import LandingPage from "./pages/LandingPage";
import { useState, useEffect, useRef, lazy, Suspense } from 'react'; import './App.css';
import { supabase } from './supabaseClient';
import { toRichText, createShapeId, AssetRecordType } from 'tldraw';
import 'tldraw/tldraw.css';
import { generateWhiteboardLesson } from './services/aiTutor';
import AuthScreen from './Authscreen';
import { UI_TEXT } from './constants/uiContent';
import AdminDashboard from './pages/AdminDashboard';
import OnboardingPage from './pages/OnboardingPage';
import PricingPage from './pages/PricingPage';
import { getUserProfile, updateUserProfile } from './utils/profileService';
import TopicSelectionPage from './pages/TopicSelectionPage';
import TutorSelectionPage from './pages/TutorSelectionPage';
const WhiteboardPage = lazy(() => import('./pages/WhiteboardPage'));
import {
  generateConciseBoardTitle,
  extractBoardSnapshotJson,
  restoreBoardSnapshotToEditor,
  fetchUserLessonBoards,
  fetchFullLessonBoardById,
} from './utils/boardStorage';
import ErrorBoundary from './components/ErrorBoundary';

const STORAGE_KEY = 'cikguai_user';

const STEP_TO_PATH = {
  0: '/',
  1: '/login',
  2: '/onboarding/name',
  3: '/onboarding/grade',
  4: '/onboarding/language',
  5: '/pricing',
  6: '/topics',
  7: '/tutors',
  8: '/whiteboard',
  99: '/admin',
};

const PATH_TO_STEP = Object.fromEntries(
  Object.entries(STEP_TO_PATH).map(([s, path]) => [path, Number(s)])
);

export default function App() {
  const [step, setStep] = useState(0);

  const navigateToStep = (nextStep, replace = false) => {
    setStep(nextStep);
    const path = STEP_TO_PATH[nextStep] || '/login';
    if (window.location.pathname !== path) {
      if (replace) {
        window.history.replaceState({ step: nextStep }, '', path);
      } else {
        window.history.pushState({ step: nextStep }, '', path);
      }
    }
  };

  useEffect(() => {
    const handlePopState = (event) => {
      if (event.state?.step) {
        setStep(event.state.step);
      } else {
        const matchedStep = PATH_TO_STEP[window.location.pathname];
        if (matchedStep) setStep(matchedStep);
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const [error, setError] = useState('');
  const [subscribedSuccessPlan, setSubscribedSuccessPlan] = useState(null);

  // Page 6 & 7 State
  const [learningMode, setLearningMode] = useState('Topic');
  const [topicInput, setTopicInput] = useState('');
  const [attachedFileName, setAttachedFileName] = useState('');
  const [attachedFileData, setAttachedFileData] = useState(null);
  const attachedFileRef = useRef(null);
  const attachedUrlRef = useRef('');
  const [attachedUrl, setAttachedUrl] = useState('');
  const [selectedTutor, setSelectedTutor] = useState('Marcel');
  const [speakingTutor, setSpeakingTutor] = useState(null);
  const [lessonIntroPhase, setLessonIntroPhase] = useState('welcome');
  const [boardEditor, setBoardEditor] = useState(null);
  const activeMcqBoxesRef = useRef({});
  const [hasActiveMcq, setHasActiveMcq] = useState(false);

  const defaultStats = {
    streak: 0,
    lastStudyDate: '',
    lastActiveAt: '',
    parentEmail: '',
    correctCount: 0,
    noHintCorrectCount: 0,
  };

  const [stats, setStats] = useState(defaultStats);

  const recordStudyProgress = () => {
    const nowIso = new Date().toISOString();
    const today = nowIso.slice(0, 10);
    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);

    setStats((prev) => {
      let newStreak = prev.streak || 0;
      if (prev.lastStudyDate !== today) {
        newStreak = prev.lastStudyDate === yesterday ? newStreak + 1 : 1;
      }
      const updated = {
        ...prev,
        streak: newStreak,
        lastStudyDate: today,
        lastActiveAt: nowIso,
      };
      try {
        localStorage.setItem(statsStorageKey, JSON.stringify(updated));
      } catch (e) { }
      return updated;
    });
  };

  const [sessionNotes, setSessionNotes] = useState([]);
  const [showDownloadMenu, setShowDownloadMenu] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);

  const activeColPosRef = useRef({ x: 90, bottomY: 620 });
  const questionNumRef = useRef(1);
  const [penPos, setPenPos] = useState(null);
  const [currentSubtitle, setCurrentSubtitle] = useState('');
  const [showTranscript, setShowTranscript] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [studentReply, setStudentReply] = useState('');
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef(null);
  const spokenTextRef = useRef('');
  const manualStopRef = useRef(false);

  const [chatHistory, setChatHistory] = useState([]);
  const [boardTurnCount, setBoardTurnCount] = useState(0);
  const [hasStartedWriting, setHasStartedWriting] = useState(false);
  const isWritingRef = useRef(false);
  const [isFollowingTutor, setIsFollowingTutor] = useState(true);

  // Page 6 History State
  const [recentBoards, setRecentBoards] = useState([]);
  const [currentBoardId, setCurrentBoardId] = useState(null);
  const pendingRestoreBoardRef = useRef(null);
  const isRestoredSessionRef = useRef(false);
  const lastLessonDataRef = useRef(null);
  const lessonStepsRef = useRef([]);

  const autoSaveBoardToSupabase = async (editorInstance, latestChatHistory) => {
    const cleanEmail = (userData?.email || '').toLowerCase().trim();
    if (!cleanEmail) return;

    const snapshotJson = extractBoardSnapshotJson(editorInstance || boardEditor);
    if (!snapshotJson) return;
    const snapshotWithSteps = {
      ...snapshotJson,
      _lesson_steps: lessonStepsRef.current || [],
    };

    const payload = {
      board_snapshot: snapshotJson,
      chat_history: latestChatHistory,
      updated_at: new Date().toISOString(),
    };

    try {
      if (currentBoardId) {
        const { error } = await supabase
          .from('lesson_boards')
          .update(payload)
          .eq('id', currentBoardId);

        if (error) {
          console.error('Auto-save update error:', error);
        } else {
          await refreshSavedBoards(cleanEmail);
        }
      } else {
        const boardTitle = generateConciseBoardTitle({
          topic: topicInput,
          fileName: attachedFileName,
          url: attachedUrl,
        });

        const { data, error } = await supabase
          .from('lesson_boards')
          .insert([
            {
              user_email: cleanEmail,
              title: boardTitle,
              learning_mode: learningMode,
              ...payload,
            },
          ])
          .select('id')
          .single();

        if (error) {
          console.error('Auto-save insert error:', error);
        } else if (data?.id) {
          setCurrentBoardId(data.id);
          await refreshSavedBoards(cleanEmail);
        }
      }
    } catch (err) {
      console.error('Auto-save exception:', err);
    }
  };

  // Page 9 Settings State
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [settingsDraft, setSettingsDraft] = useState(null);

  const [userData, setUserData] = useState({
    email: '',
    password: '',
    username: '',
    grade_level: '',
    parent_email: '',
    preferred_language: 'English',
    subscription_plan: '',
    speech_speed: 1.0,
    mic_on_default: false,
    preferred_tutor: 'Marcel',
  });

  useEffect(() => {
    const cleanEmail = (userData.email || '').trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@') || !userData.onboarding_complete) {
      return;
    }

    let isMounted = true;
    getUserProfile({ id: userData.id, email: cleanEmail }).then(({ data, error }) => {
      if (!isMounted || error || !data) return;

      const formattedPlan = data.plan_tier
        ? data.plan_tier.charAt(0).toUpperCase() + data.plan_tier.slice(1)
        : 'Free';

      const syncedUser = {
        ...userData,
        id: data.id,
        email: data.email,
        username: data.username || userData.username,
        grade_level: data.grade_level || userData.grade_level,
        preferred_language: data.preferred_language || userData.preferred_language,
        preferred_tutor: data.tutor_name || userData.preferred_tutor,
        subscription_plan: formattedPlan,
        parent_email: data.parent_email || '',
        speech_speed: Number(data.speech_speed) || 1.0,
      };

      setUserData(syncedUser);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(syncedUser));
    });

    return () => {
      isMounted = false;
    };
  }, []);

  const statsStorageKey = `cikguai_stats_${(userData?.email || 'guest').toLowerCase().trim()}`;

  useEffect(() => {
    try {
      const saved = localStorage.getItem(statsStorageKey);
      setStats(saved ? JSON.parse(saved) : defaultStats);
    } catch {
      setStats(defaultStats);
    }
  }, [statsStorageKey]);

  const boardsStorageKey = `cikguai_boards_${(userData?.email || 'guest').toLowerCase().trim()}`;

  const refreshSavedBoards = async (emailOverride) => {
    const cleanEmail = (emailOverride || userData?.email || '').toLowerCase().trim();
    if (!cleanEmail) {
      setRecentBoards([]);
      return;
    }

    const boards = await fetchUserLessonBoards(cleanEmail);
    setRecentBoards(boards);
    try {
      localStorage.setItem(boardsStorageKey, JSON.stringify(boards));
    } catch { }
  };

  useEffect(() => {
    const cleanEmail = (userData?.email || '').toLowerCase().trim();
    if (!cleanEmail) {
      setRecentBoards([]);
      return;
    }

    try {
      const local = localStorage.getItem(boardsStorageKey);
      const parsed = local ? JSON.parse(local) : [];
      const normalized = Array.isArray(parsed)
        ? parsed.map((item, i) =>
          typeof item === 'string'
            ? { id: `local_${i}`, title: item, learning_mode: 'Topic', updated_at: null }
            : item
        )
        : [];
      setRecentBoards(normalized);
    } catch {
      setRecentBoards([]);
    }

    refreshSavedBoards(cleanEmail);
  }, [userData?.email, boardsStorageKey]);

  const handleStartNewBoard = () => {
    pendingRestoreBoardRef.current = null;
    isRestoredSessionRef.current = false;
    lessonStepsRef.current = [];
    lastLessonDataRef.current = null;
    setCurrentBoardId(null);
    setTopicInput('');
    setAttachedFileName('');
    setAttachedFileData(null);
    if (attachedFileRef) attachedFileRef.current = null;
    setAttachedUrl('');
    attachedUrlRef.current = '';
    setLearningMode('Topic');
    setChatHistory([]);
    setSessionNotes([]);
    setBoardTurnCount(0);
    setHasActiveMcq(false);
    setCurrentSubtitle('');
    setHasStartedWriting(false);
  };
  const handleOpenSavedBoard = async (boardSummary) => {
    if (!boardSummary?.id) return;

    const fullBoard = await fetchFullLessonBoardById(boardSummary.id);
    if (!fullBoard) {
      setError(
        userData.preferred_language === 'Bahasa Melayu'
          ? 'Gagal memuatkan papan putih yang disimpan.'
          : 'Failed to load saved whiteboard session.'
      );
      return;
    }

    setCurrentBoardId(fullBoard.id);
    setTopicInput(fullBoard.title || '');
    setLearningMode(fullBoard.learning_mode || 'Topic');
    setAttachedFileName('');
    setAttachedUrl('');

    const restoredHistory = Array.isArray(fullBoard.chat_history) ? fullBoard.chat_history : [];
    setChatHistory(restoredHistory);

    const tutorTurns = restoredHistory.filter((m) => m.sender === 'tutor').length;
    setBoardTurnCount(Math.max(0, tutorTurns - 1));
    setSessionNotes([]);
    setHasActiveMcq(false);

    const lastTutorMsg = [...restoredHistory].reverse().find((m) => m.sender === 'tutor');
    setCurrentSubtitle(
      lastTutorMsg
        ? (lastTutorMsg.text || '').replace(/^\[.*?\]\s*/g, '').trim()
        : ''
    );

    pendingRestoreBoardRef.current = fullBoard.board_snapshot || null;
    isRestoredSessionRef.current = true;
    setHasStartedWriting(false);
    setLessonIntroPhase('board');
    navigateToStep(8);
  };

  const prevSpeakingRef = useRef(null);

  useEffect(() => {
    if (
      step === 8 &&
      lessonIntroPhase === 'board' &&
      userData.mic_on_default &&
      prevSpeakingRef.current &&
      !speakingTutor &&
      !isListening &&
      !isWritingRef.current &&
      !isMuted
    ) {
      const timer = setTimeout(() => {
        toggleMicrophone();
      }, 450);
      return () => clearTimeout(timer);
    }
    prevSpeakingRef.current = speakingTutor;
  }, [speakingTutor, step, lessonIntroPhase, userData.mic_on_default, isListening, isMuted]);

  const FREE_DAILY_LIMIT_SECONDS = 3600;
  const usageStorageKey = `cikguai_daily_usage_${(userData?.email || 'guest').toLowerCase().trim()}`;
  const [dailyUsageSeconds, setDailyUsageSeconds] = useState(0);

  useEffect(() => {
    let isMounted = true;
    const todayKey = new Date().toISOString().slice(0, 10);

    const loadDailyUsage = async () => {
      let localSeconds = 0;
      try {
        const saved = JSON.parse(localStorage.getItem(usageStorageKey) || '{}');
        localSeconds = saved.date === todayKey ? Number(saved.seconds || 0) : 0;
        if (isMounted) setDailyUsageSeconds(localSeconds);
      } catch {
        if (isMounted) setDailyUsageSeconds(0);
      }

      if (userData?.id) {
        try {
          const { data, error } = await supabase
            .from('daily_usage')
            .select('seconds_used')
            .eq('user_id', userData.id)
            .eq('usage_date', todayKey)
            .maybeSingle();

          if (!error && data && isMounted) {
            const dbSeconds = Number(data.seconds_used || 0);
            const syncedSeconds = Math.max(localSeconds, dbSeconds);
            setDailyUsageSeconds(syncedSeconds);
            localStorage.setItem(
              usageStorageKey,
              JSON.stringify({ date: todayKey, seconds: syncedSeconds })
            );
          }
        } catch (err) {
          console.error('Error loading daily usage from Supabase:', err);
        }
      }
    };

    loadDailyUsage();
    return () => {
      isMounted = false;
    };
  }, [usageStorageKey, userData?.id]);

  const isFreePlan = !userData?.subscription_plan || userData.subscription_plan === 'Free';
  const remainingFreeSeconds = Math.max(0, FREE_DAILY_LIMIT_SECONDS - dailyUsageSeconds);
  const isDailyLimitReached = isFreePlan && remainingFreeSeconds <= 0;

  useEffect(() => {
    if (!isFreePlan || !boardEditor || isDailyLimitReached) return;

    let tickCount = 0;
    const interval = setInterval(() => {
      if (document.hidden) return;
      tickCount += 1;

      setDailyUsageSeconds((prev) => {
        const todayKey = new Date().toISOString().slice(0, 10);
        const next = Math.min(FREE_DAILY_LIMIT_SECONDS, prev + 5);

        try {
          localStorage.setItem(
            usageStorageKey,
            JSON.stringify({ date: todayKey, seconds: next })
          );
        } catch { }

        if (userData?.id && (tickCount % 3 === 0 || next >= FREE_DAILY_LIMIT_SECONDS)) {
          supabase
            .from('daily_usage')
            .upsert(
              {
                user_id: userData.id,
                usage_date: todayKey,
                seconds_used: next,
              },
              { onConflict: 'user_id,usage_date' }
            )
            .then(({ error }) => {
              if (error) console.error('Error syncing daily usage:', error);
            });
        }

        return next;
      });
    }, 5000);

    return () => clearInterval(interval);
  }, [isFreePlan, boardEditor, isDailyLimitReached, usageStorageKey, userData?.id]);

  const lang = userData.preferred_language === 'Bahasa Melayu' ? 'Bahasa Melayu' : 'English';
  const t = UI_TEXT[lang];

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      setUserData((prev) => ({ ...prev, ...parsed }));
      if (parsed.preferred_tutor) setSelectedTutor(parsed.preferred_tutor);
      if (parsed.subscription_plan) {
        navigateToStep(6, true);
      } else if (parsed.onboarding_complete) {
        navigateToStep(5, true);
      } else {
        navigateToStep(0, true);
      }
    } else {
      navigateToStep(0, true);
    }
  }, []);

  const updateAndSave = async (updates, nextStep) => {
    const updated = { ...userData, ...updates };
    setUserData(updated);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    setError('');
    if (nextStep) navigateToStep(nextStep);

    const cleanEmail = (updated.email || '').trim().toLowerCase();
    if (cleanEmail && cleanEmail.includes('@')) {
      const { data, error } = await updateUserProfile(updated);
      if (error) {
        console.error('Error syncing profile in Supabase:', error);
        return { success: false, error };
      }
      if (data && !updated.id) {
        const withId = { ...updated, id: data.id };
        setUserData(withId);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(withId));
      }
      return { success: true, data };
    }
    return { success: true };
  };

  const touchStudentActivity = (email) => {
    const cleanEmail = (email || '').trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) return;

    supabase
      .from('profiles')
      .update({
        last_active_at: new Date().toISOString(),
        inactivity_notified: false,
      })
      .eq('email', cleanEmail)
      .then(({ error }) => {
        if (error) console.error('Error syncing student activity:', error);
      });
  };

  // PAGE 2
  const handleNameNext = (e) => {
    e.preventDefault();
    if (!userData.username.trim()) {
      setError('Please enter what we should call you.');
      return;
    }
    updateAndSave({ username: userData.username.trim() }, 3);
  };

  // PAGE 3
  const handleGradeNext = (e) => {
    e.preventDefault();
    if (!userData.grade_level) {
      setError('Please select your grade level.');
      return;
    }
    updateAndSave(
      {
        grade_level: userData.grade_level,
        parent_email: userData.parent_email.trim(),
      },
      4
    );
  };

  // PAGE 4
  const handleLanguageFinish = () => {
    updateAndSave(
      {
        preferred_language: userData.preferred_language,
        onboarding_complete: true,
      },
      5
    );
  };

  // PAGE 5
  const handleSelectFreePlan = () => {
    updateAndSave({ subscription_plan: 'Free' }, 6);
  };

  // PAGE 9 Settings
  const openSettings = () => {
    setSettingsDraft({ ...userData });
    setIsSettingsOpen(true);
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    const res = await updateAndSave(settingsDraft);
    setIsSettingsOpen(false);

    const isMalay = settingsDraft.preferred_language === 'Bahasa Melayu';

    if (res && !res.success) {
      alert(
        isMalay
          ? 'Tetapan disimpan secara tempatan, tetapi gagal disegerakkan ke awan.'
          : 'Settings saved locally, but failed to sync to cloud.'
      );
    } else {
      alert(
        isMalay
          ? 'Tetapan berjaya disimpan ke awan!'
          : 'Settings saved successfully!'
      );
    }
  };

  const handleResetDemo = () => {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem('cikguai_stats');
    setIsSettingsOpen(false);
    handleStartNewBoard();
    setSelectedTutor('Marcel');
    setStats(defaultStats);
    setUserData({
      email: '',
      password: '',
      username: '',
      grade_level: '',
      parent_email: '',
      preferred_language: 'English',
      subscription_plan: '',
      speech_speed: 1.0,
      mic_on_default: false,
      preferred_tutor: 'Marcel',
    });
    navigateToStep(1, true);
  };

  // ==================== PAGE 99: ADMIN FEEDBACK DASHBOARD ====================
  if (step === 99) {
    return <AdminDashboard onLogout={() => navigateToStep(1, true)} />;
  }

  // ==================== PAGE 0: LANDING PAGE ====================
  if (step === 0) {
    return (
      <LandingPage
        onStart={() => navigateToStep(1)}
        onLogin={() => navigateToStep(1)}
      />
    );
  }
  // ==================== PAGE 1: LOGIN / SIGN UP ====================
  if (step === 1) {
    return (
      <AuthScreen
        onStartOnboarding={({ email, password }) => {
          updateAndSave(
            {
              email,
              password,
              onboarding_complete: false,
              subscription_plan: '',
            },
            2
          );
        }}
        onAuthSuccess={(profile) => {
          if (profile.isAdmin) {
            navigateToStep(99);
            return;
          }
          const formattedPlan = profile.plan_tier
            ? profile.plan_tier.charAt(0).toUpperCase() + profile.plan_tier.slice(1)
            : 'Free';

          updateAndSave(
            {
              id: profile.id,
              email: profile.email,
              password: profile.password || '',
              username: profile.username || profile.email.split('@')[0],
              grade_level:
                profile.grade_level ||
                'Bridge & Lower Secondary (Age 12–15 / Std 6 – Form 3)',
              preferred_language: profile.preferred_language || 'English',
              preferred_tutor: profile.tutor_name || 'Marcel',
              subscription_plan: formattedPlan,
              parent_email: profile.parent_email || '',
              speech_speed: Number(profile.speech_speed) || 1.0,
              onboarding_complete: true,
            },
            6
          );
        }}
      />
    );
  }

  // ==================== PAGES 2, 3, 4: ONBOARDING ====================
  if (step === 2 || step === 3 || step === 4) {
    return (
      <OnboardingPage
        step={step}
        setStep={navigateToStep}
        userData={userData}
        setUserData={setUserData}
        error={error}
        onNameNext={handleNameNext}
        onGradeNext={handleGradeNext}
        onLanguageFinish={handleLanguageFinish}
      />
    );
  }

  // ==================== PAGE 5: PRICING & DUMMY CHECKOUT ====================
  if (step === 5) {
    return (
      <PricingPage
        t={t}
        lang={lang}
        userData={userData}
        onBack={() => navigateToStep(4)}
        onSelectFreePlan={handleSelectFreePlan}
        onPlanPurchased={(selectedName) => {
          setSubscribedSuccessPlan(selectedName);
          updateAndSave({ subscription_plan: selectedName }, 6);
        }}
      />
    );
  }

  // ==================== PAGE 6: TOPIC SELECTION ====================
  if (step === 6) {
    return (
      <TopicSelectionPage
        t={t}
        lang={lang}
        userData={userData}
        stats={stats}
        learningMode={learningMode}
        setLearningMode={setLearningMode}
        topicInput={topicInput}
        setTopicInput={setTopicInput}
        attachedFileName={attachedFileName}
        setAttachedFileName={setAttachedFileName}
        setAttachedFileData={setAttachedFileData}
        attachedFileRef={attachedFileRef}
        attachedUrl={attachedUrl}
        setAttachedUrl={setAttachedUrl}
        attachedUrlRef={attachedUrlRef}
        recentBoards={recentBoards}
        setRecentBoards={setRecentBoards}
        boardsStorageKey={boardsStorageKey}
        error={error}
        setError={setError}
        updateAndSave={updateAndSave}
        onStartLesson={() => {
          isRestoredSessionRef.current = false;
          pendingRestoreBoardRef.current = null;
          setHasStartedWriting(false);
          navigateToStep(7);
        }}
        onChangePlan={() => navigateToStep(5)}
        onLogout={handleResetDemo}
        isSettingsOpen={isSettingsOpen}
        setIsSettingsOpen={setIsSettingsOpen}
        settingsDraft={settingsDraft}
        setSettingsDraft={setSettingsDraft}
        openSettings={openSettings}
        handleSaveSettings={handleSaveSettings}
        subscribedSuccessPlan={subscribedSuccessPlan}
        setSubscribedSuccessPlan={setSubscribedSuccessPlan}
        generateConciseBoardTitle={generateConciseBoardTitle}
        setCurrentBoardId={setCurrentBoardId}
        onOpenSavedBoard={handleOpenSavedBoard}
        onNewBoard={handleStartNewBoard}
      />
    );
  }

  // ==================== PAGE 7: CHOOSE TUTOR CHARACTER ====================
  if (step === 7) {
    return (
      <TutorSelectionPage
        t={t}
        lang={lang}
        userData={userData}
        selectedTutor={selectedTutor}
        setSelectedTutor={setSelectedTutor}
        updateAndSave={updateAndSave}
        onBack={() => navigateToStep(6)}
        onContinue={() => {
          const isMidSession =
            chatHistory.length > 0 || Boolean(pendingRestoreBoardRef.current);
          setLessonIntroPhase(isMidSession ? 'board' : 'welcome');
          updateAndSave({ preferred_tutor: selectedTutor }, 8);
        }}
        onChangePlan={() => navigateToStep(5)}
        onLogout={handleResetDemo}
        isSettingsOpen={isSettingsOpen}
        setIsSettingsOpen={setIsSettingsOpen}
        settingsDraft={settingsDraft}
        setSettingsDraft={setSettingsDraft}
        openSettings={openSettings}
        handleSaveSettings={handleSaveSettings}
      />
    );
  }

  // ==================== PAGE 8: CIKGUAI LIVE LECTURE WHITEBOARD ====================
  const isBM = lang === 'Bahasa Melayu';
  const lessonTopic =
    topicInput.trim() ||
    attachedFileName ||
    attachedUrl.trim() ||
    (isBM ? 'Penjodoh Bilangan' : 'Penjodoh Bilangan');

  const handleExportWorksheetPDF = async () => {
    const isBMMode = t.learnHeading?.includes('Apa');
    const studentName = userData?.username || (isBMMode ? 'Pelajar' : 'Student');
    const todayStr = new Date().toLocaleDateString(isBMMode ? 'ms-MY' : 'en-GB', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });

    let boardImageDataUrl = '';
    if (boardEditor) {
      try {
        const shapeIds = [...boardEditor.getCurrentPageShapeIds()];
        if (shapeIds.length > 0) {
          const { blob } = await boardEditor.toImage(shapeIds, {
            format: 'png',
            background: true,
            padding: 24,
            scale: 2,
          });
          boardImageDataUrl = await new Promise((resolve) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result || '');
            reader.readAsDataURL(blob);
          });
        }
      } catch (err) {
        console.error('Gagal menjana imej papan putih untuk PDF:', err);
      }
    }

    const notesHtml =
      sessionNotes.length > 0
        ? sessionNotes
          .map(
            (item, idx) => `
          <div class="note-card">
            <div class="note-header">
              <span class="pill">${isBMMode ? `Nota #${idx + 1}` : `Note #${idx + 1}`}</span>
            </div>
            ${item.rule ? `<div class="rule"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#B45309" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align: -2px; margin-right: 4px;"><path d="M9 18h6"/><path d="M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7c.7.5 1 1.3 1 2.3h6c0-1 .3-1.8 1-2.3A7 7 0 0 0 12 2z"/></svg><strong>${isBMMode ? 'Konsep / Hukum:' : 'Concept / Rule:'}</strong> ${item.rule}</div>` : ''}
            ${item.example ? `<div class="example"><strong>${isBMMode ? 'Contoh Ayat:' : 'Example:'}</strong> ${item.example}</div>` : ''}
          </div>
        `
          )
          .join('')
        : '';

    const printWindow = window.open('', '_blank', 'width=900,height=980');
    if (!printWindow) return;

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8" />
        <title>CikguAI - ${lessonTopic || 'Nota Pembelajaran'}</title>
        <style>
          @page { size: A4; margin: 14mm; }
          * {
            box-sizing: border-box;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          body {
            font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
            color: #1e293b;
            margin: 0;
            padding: 0;
            line-height: 1.5;
          }
          .header {
            background: #5A7CE2;
            color: #ffffff;
            border-radius: 12px;
            padding: 14px 18px;
            margin-bottom: 14px;
            display: flex;
            justify-content: space-between;
            align-items: center;
          }
          .brand { font-size: 20px; font-weight: 800; letter-spacing: -0.3px; }
          .subtitle { font-size: 11.5px; opacity: 0.9; }
          .meta { font-size: 11.5px; text-align: right; line-height: 1.45; }
          .topic-bar {
            background: #EEF2FC;
            border: 1px solid #D5E0FA;
            color: #1E2433;
            border-radius: 10px;
            padding: 9px 14px;
            margin-bottom: 14px;
            font-size: 13.5px;
            font-weight: 600;
          }
          .board-box {
            border: 1.5px solid #E2E0D8;
            border-radius: 12px;
            padding: 10px;
            background: #ffffff;
            margin-bottom: 16px;
            text-align: center;
            page-break-inside: avoid;
          }
          .board-label {
            font-size: 11px;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            color: #64748b;
            margin-bottom: 8px;
            text-align: left;
          }
          .board-img {
            max-width: 100%;
            max-height: 360px;
            object-fit: contain;
            border-radius: 8px;
          }
          .section-title {
            font-size: 13px;
            font-weight: 700;
            color: #334155;
            margin: 0 0 10px 0;
          }
          .note-card {
            background: #F8F7F4;
            border: 1px solid #E2E0D8;
            border-left: 4px solid #5A7CE2;
            border-radius: 10px;
            padding: 10px 14px;
            margin-bottom: 10px;
            page-break-inside: avoid;
          }
          .pill {
            display: inline-block;
            background: #EEF2FC;
            color: #5A7CE2;
            font-size: 10.5px;
            font-weight: 700;
            padding: 2px 8px;
            border-radius: 6px;
            margin-bottom: 5px;
          }
          .rule { font-size: 12.8px; color: #0f172a; margin-bottom: 5px; }
          .example {
            background: #ffffff;
            border: 1px dashed #cbd5e1;
            border-radius: 6px;
            padding: 6px 10px;
            font-size: 12.5px;
            color: #334155;
          }
          .footer {
            margin-top: 14px;
            padding-top: 8px;
            border-top: 1px solid #e2e8f0;
            font-size: 10.5px;
            color: #64748b;
            text-align: center;
          }
        </style>
      </head>
      <body>
        <div class="header">
          <div>
            <div class="brand">CikguAI</div>
            <div class="subtitle">${isBMMode ? 'Nota Visual & Ringkasan Pembelajaran KSSM' : 'KSSM Visual Board & Study Summary'}</div>
          </div>
          <div class="meta">
            <div><strong>${isBMMode ? 'Pelajar:' : 'Student:'}</strong> ${studentName}</div>
            <div><strong>${isBMMode ? 'Tarikh:' : 'Date:'}</strong> ${todayStr}</div>
          </div>
        </div>

        <div class="topic-bar">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#5A7CE2" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" style="vertical-align: -2px; margin-right: 6px;"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
          ${isBMMode ? 'Topik:' : 'Topic:'} ${lessonTopic || '-'}
        </div>

        ${boardImageDataUrl
        ? `<div class="board-box">
                <div class="board-label"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#64748b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align: -2px; margin-right: 4px;"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>${isBMMode ? 'Paparan Papan Putih CikguAI' : 'CikguAI Whiteboard Snapshot'}</div>
                <img class="board-img" src="${boardImageDataUrl}" alt="Whiteboard" />
              </div>`
        : ''
      }

        ${notesHtml
        ? `<div class="section-title"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#334155" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align: -2px; margin-right: 5px;"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>${isBMMode ? 'Ringkasan Konsep & Contoh Ayat' : 'Key Concepts & Examples'}</div>
               ${notesHtml}`
        : ''
      }

        <div class="footer">
          Dijana oleh CikguAI • Standard Kurikulum KSSM & Dewan Bahasa dan Pustaka (DBP)
        </div>

        <script>
          window.onload = function() {
            setTimeout(function() { window.print(); }, 250);
          };
        </script>
      </body>
      </html>
    `);
    printWindow.document.close();
  };

  const getLectureSteps = (topic) => {
    const cleanTopic = topic.toLowerCase();

    if (cleanTopic.includes('ayat aktif') || cleanTopic.includes('ayat pasif')) {
      return isBM
        ? [
          {
            id: 'title',
            x: 90,
            y: 85,
            text: topic,
            size: 'l',
            color: 'black',
            speech: `Hai ${userData.username || 'kawan'}, hari ini kita kuasai ${topic}!`,
          },
          {
            id: 'big-idea',
            x: 90,
            y: 165,
            text: 'Ayat Aktif: Pelaku berada di hadapan ayat\n(menggunakan imbuhan meN-)',
            size: 'm',
            color: 'black',
            speech: 'Dalam Ayat Aktif, pelaku melakukan perbuatan di hadapan ayat, biasanya dengan kata kerja berimbuhan meN.',
          },
          {
            id: 'formula',
            x: 90,
            y: 265,
            text: 'Ali  +  membaca  +  buku itu.',
            size: 'm',
            color: 'blue',
            speech: 'Contohnya: Ali membaca buku itu. Perkataan membaca menunjukkan perbuatan aktif.',
          },
          {
            id: 'example',
            x: 90,
            y: 345,
            text: 'Ayat Pasif: Objek dibawa ke hadapan ayat\n→ Buku itu dibaca oleh Ali.',
            size: 'm',
            color: 'black',
            speech: 'Bila ditukar ke Ayat Pasif, objek dibawa ke depan: Buku itu dibaca oleh Ali.',
          },
          {
            id: 'question',
            x: 90,
            y: 445,
            text: 'Soalan: Cuba tukarkan ayat ini kepada Ayat Pasif:\n"Ibu memasak nasi lemak."',
            size: 'm',
            color: 'violet',
            speech: 'Cuba uji kefahaman anda! Tukarkan ayat "Ibu memasak nasi lemak" kepada Ayat Pasif di kotak mesej bawah.',
          },
        ]
        : [
          {
            id: 'title',
            x: 90,
            y: 85,
            text: topic,
            size: 'l',
            color: 'black',
            speech: `Hey ${userData.username || 'there'}, let's master ${topic} today!`,
          },
          {
            id: 'big-idea',
            x: 90,
            y: 165,
            text: 'Active Voice (Ayat Aktif): Subject does the action\n(usually uses meN- prefix)',
            size: 'm',
            color: 'black',
            speech: 'In Ayat Aktif, the doer comes first in the sentence, usually using the meN- verb prefix.',
          },
          {
            id: 'formula',
            x: 90,
            y: 265,
            text: 'Ali  +  membaca  +  buku itu.',
            size: 'm',
            color: 'blue',
            speech: 'For example: Ali membaca buku itu. Membaca is the active verb.',
          },
          {
            id: 'example',
            x: 90,
            y: 345,
            text: 'Passive Voice (Ayat Pasif): Object moves to the front\n→ Buku itu dibaca oleh Ali.',
            size: 'm',
            color: 'black',
            speech: 'When flipped to Ayat Pasif, the object moves to the front: Buku itu dibaca oleh Ali.',
          },
          {
            id: 'question',
            x: 90,
            y: 445,
            text: 'Question: Convert this sentence to Ayat Pasif:\n"Ibu memasak nasi lemak."',
            size: 'm',
            color: 'violet',
            speech: 'Quick check! Try converting "Ibu memasak nasi lemak" into Ayat Pasif in the message box below.',
          },
        ];
    }

    return isBM
      ? [
        {
          id: 'title',
          x: 90,
          y: 85,
          text: topic,
          size: 'l',
          color: 'black',
          speech: `Hai ${userData.username || 'kawan'}, jom kita pelajari topik ${topic} langkah demi langkah!`,
        },
        {
          id: 'big-idea',
          x: 90,
          y: 165,
          text: `Konsep Utama: Memahami fungsi dan penggunaan\n${topic} dalam pembinaan ayat yang tepat.`,
          size: 'm',
          color: 'black',
          speech: `Pertama sekali, kita fahami konsep utama ${topic} supaya mudah digunakan dalam penulisan.`,
        },
        {
          id: 'formula',
          x: 90,
          y: 265,
          text: `Struktur:  Subjek  +  ${topic}  +  Keterangan`,
          size: 'm',
          color: 'blue',
          speech: `Perhatikan kedudukan ${topic} di bahagian tengah struktur ayat ini.`,
        },
        {
          id: 'example',
          x: 90,
          y: 345,
          text: `Tip Penting: Pastikan konteks ayat sesuai sebelum\nmemilih bentuk ${topic} yang betul.`,
          size: 'm',
          color: 'black',
          speech: `Tip penting: sentiasa semak konteks ayat sebelum memilih bentuk ${topic} yang sesuai.`,
        },
        {
          id: 'question',
          x: 90,
          y: 445,
          text: `Soalan: Pernahkah anda belajar ${topic} sebelum ini,\natau mahu kita mulakan dari contoh paling asas?`,
          size: 'm',
          color: 'violet',
          speech: `Sebelum kita teruskan, pernahkah anda belajar ${topic} sebelum ini, atau mahu mula dari asas?`,
        },
      ]
      : [
        {
          id: 'title',
          x: 90,
          y: 85,
          text: topic,
          size: 'l',
          color: 'black',
          speech: `Hey ${userData.username || 'there'}, let's break down ${topic} step by step!`,
        },
        {
          id: 'big-idea',
          x: 90,
          y: 165,
          text: `Big Idea: Understanding how ${topic} works\nto build clear and accurate sentences.`,
          size: 'm',
          color: 'black',
          speech: `First, let's look at the big idea behind ${topic} so you can use it naturally.`,
        },
        {
          id: 'formula',
          x: 90,
          y: 265,
          text: `Pattern:  Subject  +  ${topic}  +  Object`,
          size: 'm',
          color: 'blue',
          speech: `Notice where ${topic} sits right in the middle of the sentence structure.`,
        },
        {
          id: 'example',
          x: 90,
          y: 345,
          text: `Key Tip: Always check the sentence context before\nchoosing the right form of ${topic}.`,
          size: 'm',
          color: 'black',
          speech: `Key tip: always check the context of the sentence before picking the exact form.`,
        },
        {
          id: 'question',
          x: 90,
          y: 445,
          text: `Question: Have you studied ${topic} in class yet,\nor should we start from the very basics?`,
          size: 'm',
          color: 'violet',
          speech: `Before we go deeper, quick check—have you learned ${topic} in class yet, or is this brand new for you?`,
        },
      ];
  };

  const lectureSteps = getLectureSteps(lessonTopic);

  const pickTutorVoice = (tutorName, isBMMode) => {
    if (!('speechSynthesis' in window)) return null;
    const voices = window.speechSynthesis.getVoices();
    if (!voices || voices.length === 0) return null;

    const targetLang = isBMMode ? 'ms' : 'en';
    const langVoices = voices.filter((v) =>
      v.lang.toLowerCase().startsWith(targetLang)
    );
    const pool = langVoices.length > 0 ? langVoices : voices;

    const femaleHints = ['female', 'woman', 'girl', 'zira', 'samantha', 'victoria', 'google uk english female', 'yasmin', 'siti', 'ruby'];
    const maleHints = ['male', 'man', 'boy', 'david', 'mark', 'daniel', 'google uk english male', 'osman', 'marcel'];

    if (tutorName === 'Ruby') {
      return (
        pool.find((v) => femaleHints.some((h) => v.name.toLowerCase().includes(h))) ||
        pool[pool.length - 1] ||
        null
      );
    }

    return (
      pool.find((v) => maleHints.some((h) => v.name.toLowerCase().includes(h))) ||
      pool[0] ||
      null
    );
  };

  const speakText = async (text) => {
    setCurrentSubtitle(text);
    if (isMuted || !text) return;

    if (window.currentTutorAudio) {
      window.currentTutorAudio.pause();
      window.currentTutorAudio = null;
    }
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }

    setSpeakingTutor(selectedTutor);
    try {
      const res = await fetch('http://localhost:8000/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text,
          tutor: selectedTutor,
          language: userData.preferred_language,
          speed: userData.speech_speed || 1.0,
        }),
      });
      if (!res.ok) throw new Error('TTS server unavailable');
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
        const utterance = new SpeechSynthesisUtterance(text);
        const bmMode = userData.preferred_language === 'Bahasa Melayu';
        utterance.lang = bmMode ? 'ms-MY' : 'en-US';
        utterance.rate = userData.speech_speed || 1.0;
        utterance.pitch = selectedTutor === 'Ruby' ? 1.18 : 0.9;

        const chosenVoice = pickTutorVoice(selectedTutor, bmMode);
        if (chosenVoice) utterance.voice = chosenVoice;

        utterance.onend = () => setSpeakingTutor(null);
        utterance.onerror = () => setSpeakingTutor(null);
        window.speechSynthesis.speak(utterance);
      } else {
        setSpeakingTutor(null);
      }
    }
  };

  const writeAnimatedText = async (ed, { x, y, text, size = 'm', color = 'black', maxWidth = 640 }) => {
    const textShapeId = createShapeId();
    ed.createShape({
      id: textShapeId,
      type: 'text',
      x,
      y,
      props: {
        richText: toRichText(''),
        font: 'draw',
        size,
        color,
        autoSize: false,
        w: maxWidth,
      },
    });

    const lines = text.split('\n');
    let builtText = '';

    for (let lineIdx = 0; lineIdx < lines.length; lineIdx++) {
      const words = lines[lineIdx].split(' ');
      if (lineIdx > 0) builtText += '\n';

      for (let wIdx = 0; wIdx < words.length; wIdx++) {
        builtText += (wIdx > 0 ? ' ' : '') + words[wIdx];

        ed.updateShape({
          id: textShapeId,
          type: 'text',
          props: {
            richText: toRichText(builtText),
          },
        });

        const approxX = Math.min(maxWidth - 20, (builtText.length % 52) * 11);
        const approxRow = Math.floor(builtText.length / 52) + lineIdx;
        const screenPt = ed.pageToScreen({
          x: x + approxX,
          y: y + approxRow * 32 + 14,
        });

        setPenPos({ x: screenPt.x, y: screenPt.y - 22 });
        await new Promise((r) => setTimeout(r, 110));
      }
    }
  };

  const speakAndWait = async (text) => {
    setCurrentSubtitle(text);
    if (isMuted || !text) return;

    if (window.currentTutorAudio) {
      window.currentTutorAudio.pause();
      window.currentTutorAudio = null;
    }
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }

    setSpeakingTutor(selectedTutor);
    try {
      const res = await fetch('http://localhost:8000/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text,
          tutor: selectedTutor,
          language: userData.preferred_language,
          speed: userData.speech_speed || 1.0,
        }),
      });
      if (!res.ok) throw new Error('TTS server unavailable');
      const blob = await res.blob();
      const audioUrl = URL.createObjectURL(blob);
      const audio = new Audio(audioUrl);
      window.currentTutorAudio = audio;

      await new Promise((resolve) => {
        const done = () => {
          setSpeakingTutor(null);
          URL.revokeObjectURL(audioUrl);
          resolve();
        };
        audio.onended = done;
        audio.onerror = done;
        audio.play().catch(done);
      });
    } catch {
      if ('speechSynthesis' in window) {
        await new Promise((resolve) => {
          const utterance = new SpeechSynthesisUtterance(text);
          const bmMode = userData.preferred_language === 'Bahasa Melayu';
          utterance.lang = bmMode ? 'ms-MY' : 'en-US';
          utterance.rate = userData.speech_speed || 1.0;
          utterance.pitch = selectedTutor === 'Ruby' ? 1.25 : 0.92;
          const chosenVoice = pickTutorVoice(selectedTutor, bmMode);
          if (chosenVoice) utterance.voice = chosenVoice;

          const done = () => {
            setSpeakingTutor(null);
            resolve();
          };
          utterance.onend = done;
          utterance.onerror = done;
          window.speechSynthesis.speak(utterance);
        });
      } else {
        setSpeakingTutor(null);
      }
    }
  };

  const renderLessonToBoard = async (ed, lessonData, startX = 90, startY = 80, isFirst = true, questionNum = 1) => {
    if (lessonData && (lessonData.formula_or_rule || lessonData.example_text)) {
      setSessionNotes((prev) => {
        const signature = `${lessonData.formula_or_rule || ''}|${lessonData.example_text || ''}`;
        if (prev.some((item) => item.signature === signature)) return prev;
        return [
          ...prev,
          {
            signature,
            rule: lessonData.formula_or_rule || '',
            example: lessonData.example_text || '',
            mcq: Array.isArray(lessonData.mcq_options) ? lessonData.mcq_options : [],
          },
        ];
      });
    }
    let currentY = startY;

    if (isFollowingTutor) {
      ed.centerOnPoint({ x: startX + 250, y: startY + 215 }, { animation: { duration: 400 } });
      await new Promise((r) => setTimeout(r, 420));
    }

    const drawTitleAndMindmap = async () => {
      if (!isFirst) {
        currentY += 38;
        return;
      }

      const titleText = lessonData.board_title || lessonTopic;
      ed.createShape({
        type: 'geo',
        x: startX - 8,
        y: currentY + 4,
        props: {
          geo: 'rectangle',
          w: Math.min(480, Math.max(190, titleText.length * 14)),
          h: 36,
          color: 'yellow',
          fill: 'solid',
          dash: 'solid',
        },
      });

      await writeAnimatedText(ed, {
        x: startX,
        y: currentY,
        text: titleText,
        size: 'l',
        color: 'black',
        maxWidth: 480,
      });
      currentY += 62;

      if (Array.isArray(lessonData.mindmap_branches) && lessonData.mindmap_branches.length > 0) {
        const branches = lessonData.mindmap_branches.slice(0, 6);
        const colX = [startX - 15, startX + 168, startX + 351];
        const boxW = 165;
        const boxH = 54;

        const row1Y = currentY;
        const centerY = row1Y + boxH + 34;
        const centerX = startX + 135;
        const centerW = 230;
        const centerH = 52;
        const row2Y = centerY + centerH + 34;

        ed.createShape({
          type: 'geo',
          x: centerX,
          y: centerY,
          props: {
            geo: 'oval',
            w: centerW,
            h: centerH,
            color: 'yellow',
            fill: 'solid',
            dash: 'draw',
          },
        });

        ed.createShape({
          type: 'text',
          x: centerX + 14,
          y: centerY + (titleText.length > 18 ? 6 : 14),
          props: {
            richText: toRichText(titleText),
            font: 'draw',
            size: 's',
            color: 'black',
            autoSize: false,
            w: centerW - 28,
          },
        });

        await new Promise((r) => setTimeout(r, 200));

        for (let b = 0; b < branches.length; b++) {
          const isBottomRow = b >= 3;
          const colIdx = b % 3;
          const boxX = colX[colIdx];
          const boxY = isBottomRow ? row2Y : row1Y;

          const startArrowX = centerX + centerW / 2;
          const startArrowY = isBottomRow ? centerY + centerH : centerY;
          const endArrowX = boxX + boxW / 2;
          const endArrowY = isBottomRow ? boxY : boxY + boxH;

          ed.createShape({
            type: 'arrow',
            x: startArrowX,
            y: startArrowY,
            props: {
              start: { x: 0, y: 0 },
              end: {
                x: endArrowX - startArrowX,
                y: endArrowY - startArrowY,
              },
              color: 'blue',
              dash: 'draw',
              size: 's',
            },
          });

          ed.createShape({
            type: 'geo',
            x: boxX,
            y: boxY,
            props: {
              geo: 'rectangle',
              w: boxW,
              h: boxH,
              color: 'light-blue',
              fill: 'solid',
              dash: 'draw',
            },
          });

          ed.createShape({
            type: 'text',
            x: boxX + 8,
            y: boxY + 10,
            props: {
              richText: toRichText(branches[b]),
              font: 'draw',
              size: 's',
              color: 'black',
              autoSize: false,
              w: boxW - 16,
            },
          });

          await new Promise((r) => setTimeout(r, 140));
        }

        currentY = (branches.length > 3 ? row2Y + boxH : centerY + centerH) + 26;
      }
    };

    await Promise.all([
      drawTitleAndMindmap(),
      speakAndWait(lessonData.tutor_speech),
    ]);

    if (lessonData.formula_or_rule) {
      const hasReview = !isFirst && lessonData.is_correct !== null && lessonData.is_correct !== undefined;
      const isAnswerCorrect = lessonData.is_correct === true || lessonData.is_correct === 'true';

      if (hasReview) {
        const reviewLines = Math.max(1, Math.ceil(lessonData.formula_or_rule.length / 46));
        const boxH = reviewLines * 26 + 22;

        ed.createShape({
          type: 'geo',
          x: startX,
          y: currentY - 6,
          props: {
            geo: 'rectangle',
            w: 480,
            h: boxH,
            color: isAnswerCorrect ? 'light-green' : 'orange',
            fill: 'solid',
            dash: 'draw',
          },
        });

        ed.createShape({
          type: 'text',
          x: startX + 12,
          y: currentY + 2,
          props: {
            richText: toRichText(isAnswerCorrect ? '✓' : '✗'),
            font: 'draw',
            size: 'm',
            color: isAnswerCorrect ? 'green' : 'red',
            autoSize: true,
          },
        });

        await Promise.all([
          writeAnimatedText(ed, {
            x: startX + 38,
            y: currentY + 2,
            text: lessonData.formula_or_rule,
            size: 's',
            color: 'black',
            maxWidth: 428,
          }),
          speakAndWait(lessonData.formula_or_rule),
        ]);

        currentY += boxH + 14;
      } else {
        await Promise.all([
          writeAnimatedText(ed, {
            x: startX,
            y: currentY,
            text: lessonData.formula_or_rule,
            size: 's',
            color: 'black',
            maxWidth: 480,
          }),
          speakAndWait(lessonData.formula_or_rule),
        ]);
        const ruleLines = Math.max(1, Math.ceil(lessonData.formula_or_rule.length / 54));
        currentY += ruleLines * 26 + 18;
      }
    }

    if (lessonData.example_text) {
      const writeExample = async () => {
        const isMcqQuestion = Array.isArray(lessonData.mcq_options) && lessonData.mcq_options.length > 0;

        if (isMcqQuestion || lessonData.example_text.includes('_')) {
          const qLabel = isBM ? `Soalan ${questionNum}` : `Question ${questionNum}`;
          const labelW = qLabel.length * 12 + 12;

          ed.createShape({
            type: 'text',
            x: startX,
            y: currentY,
            props: {
              richText: toRichText(qLabel),
              font: 'draw',
              size: 'm',
              color: 'blue',
              autoSize: false,
              w: 220,
            },
          });

          ed.createShape({
            type: 'line',
            x: startX,
            y: currentY + 30,
            props: {
              points: {
                a1: { id: 'a1', index: 'a1', x: 0, y: 0 },
                a2: { id: 'a2', index: 'a2', x: labelW, y: 0 },
              },
              color: 'blue',
              dash: 'draw',
              size: 's',
            },
          });

          currentY += 38;
        }

        const formattedExample = lessonData.example_text.replace(/[-_]{3,}/g, '________');

        await writeAnimatedText(ed, {
          x: startX,
          y: currentY,
          text: formattedExample,
          size: 'm',
          color: 'black',
          maxWidth: 480,
        });

        if (lessonData.target_word && lessonData.example_text && !lessonData.example_text.includes('_____')) {
          const target = lessonData.target_word.trim();
          const fullText = formattedExample;
          const matchIndex = fullText.toLowerCase().indexOf(target.toLowerCase());

          if (matchIndex !== -1) {
            await new Promise((r) => setTimeout(r, 80));

            const allShapes = ed.getCurrentPageShapes();
            const textShape = [...allShapes]
              .reverse()
              .find((s) => s.type === 'text' && Math.abs(s.x - startX) < 10 && Math.abs(s.y - currentY) < 10);

            const shapeEl = textShape ? document.querySelector(`[data-shape-id="${textShape.id}"]`) : null;
            let drewFromDom = false;

            if (shapeEl) {
              const walker = document.createTreeWalker(shapeEl, NodeFilter.SHOW_TEXT);
              const textNodes = [];
              let combined = '';
              let node;
              while ((node = walker.nextNode())) {
                textNodes.push({ node, start: combined.length, end: combined.length + node.textContent.length });
                combined += node.textContent;
              }

              const domIdx = combined.toLowerCase().indexOf(target.toLowerCase());
              if (domIdx !== -1) {
                const endIdx = domIdx + target.length;
                const startEntry = textNodes.find((n) => domIdx >= n.start && domIdx < n.end);
                const endEntry = textNodes.find((n) => endIdx > n.start && endIdx <= n.end);

                if (startEntry && endEntry) {
                  const range = document.createRange();
                  range.setStart(startEntry.node, domIdx - startEntry.start);
                  range.setEnd(endEntry.node, endIdx - endEntry.start);

                  const rects = Array.from(range.getClientRects()).filter((r) => r.width > 4 && r.height > 4);
                  for (const rect of rects) {
                    const topLeft = ed.screenToPage({ x: rect.left, y: rect.top });
                    const bottomRight = ed.screenToPage({ x: rect.right, y: rect.bottom });
                    const w = bottomRight.x - topLeft.x;
                    const h = bottomRight.y - topLeft.y;

                    ed.createShape({
                      type: 'geo',
                      x: topLeft.x - 6,
                      y: topLeft.y - 2,
                      props: {
                        geo: 'ellipse',
                        w: Math.max(34, w + 12),
                        h: Math.max(28, h + 4),
                        color: 'red',
                        fill: 'none',
                        dash: 'draw',
                        size: 's',
                      },
                    });
                    drewFromDom = true;
                  }
                }
              }
            }

            if (!drewFromDom) {
              const bounds = textShape ? ed.getShapePageBounds(textShape.id) : null;
              const boxWidth = bounds ? bounds.width : 480;
              const totalHeight = bounds ? bounds.height : 36;
              const measureCanvas = document.createElement('canvas');
              const ctx = measureCanvas.getContext('2d');
              ctx.font = '24px "Caveat", cursive, sans-serif';

              const words = fullText.split(' ');
              const lines = [];
              let currentLine = '';
              for (const w of words) {
                const testLine = currentLine ? `${currentLine} ${w}` : w;
                if (ctx.measureText(testLine).width > boxWidth - 8 && currentLine) {
                  lines.push(currentLine);
                  currentLine = w;
                } else {
                  currentLine = testLine;
                }
              }
              if (currentLine) lines.push(currentLine);

              let searchFrom = 0;
              let lineIdx = 0;
              let textBeforeTarget = '';
              for (let i = 0; i < lines.length; i++) {
                const lineStart = fullText.indexOf(lines[i], searchFrom);
                const lineEnd = lineStart + lines[i].length;
                if (matchIndex >= lineStart && matchIndex < lineEnd) {
                  lineIdx = i;
                  textBeforeTarget = lines[i].slice(0, matchIndex - lineStart);
                  break;
                }
                searchFrom = lineEnd;
              }

              const lineStr = lines[lineIdx] || fullText;
              const maxFit = Math.max(1, lineStr.length - (matchIndex - fullText.indexOf(lineStr)));
              const visibleTarget = fullText.slice(matchIndex, matchIndex + Math.min(target.length, maxFit));
              const beforePx = ctx.measureText(textBeforeTarget).width;
              const targetPx = ctx.measureText(visibleTarget).width;
              const lineHeight = totalHeight / Math.max(1, lines.length);

              ed.createShape({
                type: 'geo',
                x: startX + beforePx - 6,
                y: currentY + lineIdx * lineHeight - 2,
                props: {
                  geo: 'ellipse',
                  w: Math.max(34, targetPx + 12),
                  h: Math.max(28, lineHeight + 4),
                  color: 'red',
                  fill: 'none',
                  dash: 'draw',
                  size: 's',
                },
              });
            }
          }
        }

        const exampleLines = Math.max(1, Math.ceil(lessonData.example_text.length / 54));
        currentY += exampleLines * 28 + 18;
      };

      await Promise.all([
        writeExample(),
        speakAndWait(lessonData.example_text),
      ]);
    }

    const rawMcq = lessonData.mcq_options;
    const options = Array.isArray(rawMcq)
      ? rawMcq.filter(Boolean).slice(0, 4)
      : rawMcq && typeof rawMcq === 'object'
        ? Object.entries(rawMcq).map(([k, v]) => `${k}. ${v}`).slice(0, 4)
        : [];

    const eliminated = Array.isArray(lessonData.eliminated_options)
      ? lessonData.eliminated_options.map((x) => String(x).trim().toUpperCase().charAt(0))
      : [];

    if (eliminated.length > 0 && activeMcqBoxesRef.current) {
      for (const letter of eliminated) {
        const box = activeMcqBoxesRef.current[letter];
        if (box) {
          ed.createShape({
            type: 'line',
            x: box.x + 8,
            y: box.y + box.h / 2,
            props: {
              points: {
                a1: { id: 'a1', index: 'a1', x: 0, y: 0 },
                a2: { id: 'a2', index: 'a2', x: box.w - 16, y: 0 },
              },
              color: 'red',
              dash: 'draw',
              size: 'm',
            },
          });
        }
      }
    }

    if (eliminated.length === 0) {
      setHasActiveMcq(options.length > 0);
    }
    if (options.length > 0) {
      const colWidths = 232;
      const boxHeight = 40;
      const gapX = 16;
      const gapY = 12;
      const newBoxes = {};

      for (let i = 0; i < options.length; i++) {
        const col = i % 2;
        const row = Math.floor(i / 2);
        const optX = startX + col * (colWidths + gapX);
        const optY = currentY + row * (boxHeight + gapY);
        const letter = ['A', 'B', 'C', 'D'][i];

        newBoxes[letter] = { x: optX, y: optY, w: colWidths, h: boxHeight };

        ed.createShape({
          type: 'geo',
          x: optX,
          y: optY,
          props: {
            geo: 'rectangle',
            w: colWidths,
            h: boxHeight,
            color: 'light-violet',
            fill: 'solid',
            dash: 'draw',
          },
        });

        ed.createShape({
          type: 'text',
          x: optX + 12,
          y: optY + 9,
          props: {
            richText: toRichText(String(options[i])),
            font: 'draw',
            size: 's',
            color: 'black',
            autoSize: false,
            w: colWidths - 24,
          },
        });

        await new Promise((r) => setTimeout(r, 120));
      }

      activeMcqBoxesRef.current = newBoxes;
      activeMcqBoxesRef.current.meta = {
        question: lessonData.example_text || lessonData.check_question || '',
        options: options.map((opt, idx) => `${['A', 'B', 'C', 'D'][idx]}. ${String(opt)}`),
      };

      const totalRows = Math.ceil(options.length / 2);
      currentY += totalRows * (boxHeight + gapY) + 14;
    }

    if (lessonData.imageDataUrl) {
      const assetId = AssetRecordType.createId();
      ed.createAssets([
        {
          id: assetId,
          type: 'image',
          typeName: 'asset',
          props: {
            name: 'lesson_illustration.png',
            src: lessonData.imageDataUrl,
            w: 420,
            h: 220,
            mimeType: 'image/png',
            isAnimated: false,
          },
          meta: {},
        },
      ]);

      ed.createShape({
        type: 'image',
        x: startX,
        y: currentY,
        props: {
          assetId,
          w: 420,
          h: 220,
        },
      });
      currentY += 238;
    }

    if (lessonData.meaning_or_takeaway) {
      const writeTakeaway = async () => {
        const meaningText = lessonData.meaning_or_takeaway;
        const estLines = Math.max(1, Math.ceil(meaningText.length / 46));
        const boxHeight = estLines * 32;

        ed.createShape({
          type: 'geo',
          x: startX - 8,
          y: currentY + 3,
          props: {
            geo: 'rectangle',
            w: Math.min(475, Math.max(200, Math.min(meaningText.length, 46) * 10.5)),
            h: boxHeight,
            color: 'light-blue',
            fill: 'solid',
            dash: 'solid',
          },
        });

        await writeAnimatedText(ed, {
          x: startX,
          y: currentY,
          text: meaningText,
          size: 'm',
          color: 'black',
          maxWidth: 480,
        });
        currentY += boxHeight + 22;
      };

      await Promise.all([
        writeTakeaway(),
        speakAndWait(lessonData.meaning_or_takeaway),
      ]);
    }

    if (lessonData.follow_up_question) {
      await Promise.all([
        writeAnimatedText(ed, {
          x: startX,
          y: currentY,
          text: lessonData.follow_up_question,
          size: 'm',
          color: 'black',
          maxWidth: 480,
        }),
        speakAndWait(lessonData.follow_up_question),
      ]);
    }
    activeColPosRef.current = { x: startX, bottomY: currentY + 24 };
    setPenPos(null);
  };

  const runWhiteboardSequence = async (editorInstance, cachedLessonData = null) => {
    const ed = editorInstance || boardEditor;
    if (!ed || isWritingRef.current) return;

    // Jika sesi ini dipulihkan dari sidebar atau selepas tukar tutor, pulihkan snapshot sahaja (jangan jana baru)
    if (isRestoredSessionRef.current && !cachedLessonData) {
      const snapshotToRestore = pendingRestoreBoardRef.current;
      if (snapshotToRestore && Object.keys(snapshotToRestore).length > 0) {
        if (Array.isArray(snapshotToRestore._lesson_steps) && snapshotToRestore._lesson_steps.length > 0) {
          lessonStepsRef.current = snapshotToRestore._lesson_steps;
        }
        const existingIds = Array.from(ed.getCurrentPageShapeIds());
        if (existingIds.length > 0) ed.deleteShapes(existingIds);

        const restored = restoreBoardSnapshotToEditor(ed, snapshotToRestore);
        if (restored && typeof ed.zoomToFit === 'function') {
          setTimeout(() => {
            try { ed.zoomToFit({ animation: { duration: 350 } }); } catch { }
          }, 120);
        }
      }
      return;
    }

    if (isDailyLimitReached) {
      alert(
        isBM
          ? 'Had pembelajaran percuma 60 minit untuk hari ini telah tamat. Naik taraf ke Pelan yang lain untuk akses tanpa had, atau kembali esok!'
          : 'Your 60-minute free daily learning limit has been reached. Upgrade to other Plan for unlimited access, or come back tomorrow!'
      );
      navigateToStep(5);
      return;
    }
    isWritingRef.current = true;

    try {
      const existingIds = Array.from(ed.getCurrentPageShapeIds());
      if (existingIds.length > 0) ed.deleteShapes(existingIds);
      setBoardTurnCount(0);
      questionNumRef.current = 1;
      setHasActiveMcq(false);
      if (!cachedLessonData) {
        recordStudyProgress();
      }

      setCurrentSubtitle(
        cachedLessonData
          ? isBM
            ? `Mengulang semula nota ${lessonTopic}...`
            : `Replaying notes for ${lessonTopic}...`
          : isBM
            ? `Cikgu ${selectedTutor} sedang menyediakan nota ${lessonTopic}...`
            : `Tutor ${selectedTutor} is preparing notes for ${lessonTopic}...`
      );

      try {
        let aiData = cachedLessonData;

        if (!aiData) {
          const activeFile = attachedFileRef.current;
          const activeUrl = attachedUrlRef.current?.trim() || attachedUrl.trim();

          const studentCallName =
            (userData.username || '').trim() ||
            (userData.email ? userData.email.split('@')[0] : isBM ? 'Pelajar' : 'Student');

          const promptMsg = activeFile
            ? `Sapa dan panggil nama pelajar "${studentCallName}" dalam tutor_speech (jangan guna panggilan generik "pelajar"). Sila baca soalan-soalan dalam gambar kerja rumah "${activeFile.name}"${lessonTopic ? ` (arahan pelajar: "${lessonTopic}")` : ''}. Mulakan dengan Soalan 1 dalam gambar ini, tulis ayat soalan tersebut di papan putih, dan bimbing ${studentCallName} mencari jawapan langkah demi langkah tanpa terus memberi jawapan akhir.`
            : activeUrl
              ? `Sapa dan panggil nama pelajar "${studentCallName}" dalam tutor_speech (jangan guna panggilan generik "pelajar"). Sila rujuk pautan pembelajaran ini: ${activeUrl}${lessonTopic ? ` (fokus pelajar: "${lessonTopic}")` : ''}. Terangkan konsep utama daripada sumber tersebut di papan putih berserta satu contoh jelas.`
              : `Sapa dan panggil nama pelajar "${studentCallName}" dengan mesra dalam tutor_speech (jangan guna panggilan generik "pelajar"), kemudian mulakan pengajaran topik "${lessonTopic}" dengan satu konsep asas dan satu contoh jelas.`;

          const cleanTopicFromUrl = activeUrl
            ? decodeURIComponent(activeUrl.split('/').filter(Boolean).pop() || '')
              .replace(/[-_]+/g, ' ')
              .replace(/^\d+\s*/, '')
              .trim()
            : '';

          const finalTopic =
            lessonTopic && !lessonTopic.startsWith('http')
              ? lessonTopic
              : cleanTopicFromUrl || (isBM ? 'Bahan Rujukan Pautan' : 'Reference Link Lesson');

          if (!navigator.onLine) {
            setCurrentSubtitle(
              isBM
                ? 'Tiada sambungan internet. Memaparkan nota asas secara luar talian...'
                : 'No internet connection. Showing basic offline notes...'
            );
            throw new Error('Offline mode');
          }

          const result = await generateWhiteboardLesson({
            userMessage: promptMsg,
            chatHistory: [],
            username: studentCallName,
            gradeLevel: userData.grade_level,
            preferredLanguage: userData.preferred_language,
            learningMode,
            tutorName: selectedTutor,
            lessonTopic: finalTopic,
            attachedFile: activeFile,
            attachedUrl: activeUrl,
          });
          aiData = result.data;
        }

        const firstMcq =
          Array.isArray(aiData.mcq_options) && aiData.mcq_options.length > 0
            ? ` | Pilihan MCQ: ${aiData.mcq_options.join(' | ')}`
            : '';

        const fullSpokenParts = [
          aiData.tutor_speech,
          aiData.formula_or_rule,
          aiData.example_text,
          aiData.meaning_or_takeaway,
          aiData.follow_up_question,
        ]
          .map((s) => (s || '').trim())
          .filter(Boolean);

        const uniqueSpokenText = fullSpokenParts.filter(
          (part, idx, arr) => !arr.some((other, oIdx) => oIdx !== idx && other.includes(part))
        ).join(' ');

        const initialHistory = [
          {
            sender: 'tutor',
            text: `[Sudah ditulis di papan: ${aiData.example_text}${firstMcq} | ${aiData.meaning_or_takeaway}] ${uniqueSpokenText}`,
          },
        ];
        setChatHistory(initialHistory);
        if (!cachedLessonData) {
          lessonStepsRef.current[0] = { aiData, x: 90, y: 80, isFirst: true, qNum: 1 };
        }
        await renderLessonToBoard(ed, aiData, 90, 80, true, 1);
        if (!cachedLessonData) {
          await autoSaveBoardToSupabase(ed, initialHistory);
        }
      } catch (err) {
        console.error('AI Whiteboard error, guna skrip sandaran:', err);
        ed.createShape({
          type: 'geo',
          x: 82,
          y: 84,
          props: {
            geo: 'rectangle',
            w: Math.min(470, Math.max(200, lessonTopic.length * 14)),
            h: 36,
            color: 'yellow',
            fill: 'solid',
            dash: 'solid',
          },
        });
        for (let i = 0; i < lectureSteps.length; i++) {
          const item = lectureSteps[i];
          speakText(item.speech);
          await writeAnimatedText(ed, {
            x: item.x,
            y: item.y,
            text: item.text,
            size: item.size,
            color: item.color,
          });
        }
        setPenPos(null);
      }
    } finally {
      isWritingRef.current = false;
    }
  };

  const handleStudentSubmit = async (e, overrideText = null) => {
    if (e && e.preventDefault) e.preventDefault();
    const reply = (overrideText !== null ? overrideText : studentReply).trim();
    if (!reply || !boardEditor || isWritingRef.current) return;
    if (isDailyLimitReached) {
      alert(
        isBM
          ? 'Had pembelajran percuma 60 minit untuk hari ini telah tamat. Naik taraf ke Pelan lain untuk akses tanpa had, atau kembali esok!'
          : 'Your 60-minute free daily learning limit has been reached. Upgrade to other Plan for unlimited access, or come back tomorrow!'
      );
      navigateToStep(5);
      return;
    }

    touchStudentActivity(userData?.email);

    isWritingRef.current = true;
    if (overrideText === null) setStudentReply('');
    const nextTurn = boardTurnCount + 1;
    setBoardTurnCount(nextTurn);
    const nextX = 90 + nextTurn * 560;
    const nextY = 80;

    try {
      if (isFollowingTutor) {
        boardEditor.centerOnPoint({ x: nextX + 240, y: nextY + 230 }, { animation: { duration: 450 } });
        await new Promise((r) => setTimeout(r, 460));
      }

      const isHintRequest =
        typeof reply === 'string' &&
        (reply.startsWith('Minta klu 50:50!') || reply.startsWith('50:50 Hint please!'));

      await writeAnimatedText(boardEditor, {
        x: nextX,
        y: nextY,
        text: isHintRequest
          ? isBM
            ? 'Minta Klu (50:50)'
            : '50:50 Hint'
          : isBM
            ? `Jawapan: "${reply}"`
            : `Your turn: "${reply}"`,
        size: 's',
        color: 'blue',
        maxWidth: 480,
      });
      if (!navigator.onLine) {
        setCurrentSubtitle(
          isBM
            ? 'Tiada sambungan internet. Memaparkan nota asas secara luar talian...'
            : 'No internet connection. Showing basic offline notes...'
        );
        throw new Error('Offline mode');
      }
      setCurrentSubtitle(
        isBM
          ? `Cikgu ${selectedTutor} sedang menyemak jawapan anda...`
          : `Tutor ${selectedTutor} is checking your reply...`
      );

      const studentCallName =
        (userData.username || '').trim() ||
        (userData.email ? userData.email.split('@')[0] : isBM ? 'Pelajar' : 'Student');

      const updatedHistory = [...chatHistory, { sender: 'student', text: reply }];
      const result = await generateWhiteboardLesson({
        userMessage: `${reply}\n[Arahan wajib: Panggil nama "${studentCallName}" dalam tutor_speech dan follow_up_question—jangan guna perkataan generik "pelajar".]`,
        chatHistory: updatedHistory,
        username: studentCallName,
        gradeLevel: userData.grade_level,
        preferredLanguage: userData.preferred_language,
        learningMode,
        tutorName: selectedTutor,
        lessonTopic,
        attachedFile: attachedFileRef.current,
        attachedUrl: attachedUrlRef.current?.trim() || attachedUrl.trim(),
      });

      const aiData = result.data;
      lastLessonDataRef.current = aiData;
      const nextMcq =
        Array.isArray(aiData.mcq_options) && aiData.mcq_options.length > 0
          ? ` | Pilihan MCQ: ${aiData.mcq_options.join(' | ')}`
          : '';

      const fullReplyParts = [
        aiData.tutor_speech,
        aiData.formula_or_rule,
        aiData.example_text,
        aiData.meaning_or_takeaway,
        aiData.follow_up_question,
      ]
        .map((s) => (s || '').trim())
        .filter(Boolean);

      const uniqueReplyText = fullReplyParts.filter(
        (part, idx, arr) => !arr.some((other, oIdx) => oIdx !== idx && other.includes(part))
      ).join(' ');

      const nextHistory = [
        ...updatedHistory,
        {
          sender: 'tutor',
          text: `[Sudah ditulis di papan: ${aiData.example_text}${nextMcq} | ${aiData.meaning_or_takeaway}] ${uniqueReplyText}`,
        },
      ];
      setChatHistory(nextHistory);

      lessonStepsRef.current = [
        ...lessonStepsRef.current,
        { aiData, x: nextX, y: nextY, isFirst: false, qNum: nextTurn + 1 },
      ];

      await renderLessonToBoard(boardEditor, aiData, nextX, nextY, false, nextTurn + 1);
      await autoSaveBoardToSupabase(boardEditor, nextHistory);
    } catch (err) {
      console.error('AI Reply Error:', err);
      const fallbackMsg = isBM
        ? `Bagus cubaan anda, "${reply}"! Cuba bina satu lagi ayat contoh.`
        : `Good try, "${reply}"! Try making one more example sentence.`;
      speakText(fallbackMsg);
      await writeAnimatedText(boardEditor, {
        x: nextX,
        y: nextY + 42,
        text: fallbackMsg,
        size: 'm',
        color: 'black',
        maxWidth: 480,
      });
      setPenPos(null);
    } finally {
      isWritingRef.current = false;
    }
  };

  const toggleMicrophone = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert(
        isBM
          ? 'Pelayar anda tidak menyokong pengecaman suara. Sila gunakan Google Chrome atau Microsoft Edge.'
          : 'Your browser does not support speech recognition. Please use Google Chrome or Microsoft Edge.'
      );
      return;
    }

    if (isListening && recognitionRef.current) {
      manualStopRef.current = true;
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    if (window.currentTutorAudio) {
      window.currentTutorAudio.pause();
      window.currentTutorAudio = null;
    }
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    setSpeakingTutor(null);

    const recognition = new SpeechRecognition();
    recognition.lang = userData.preferred_language === 'Bahasa Melayu' ? 'ms-MY' : 'en-US';
    recognition.interimResults = true;
    recognition.continuous = true;

    spokenTextRef.current = studentReply ? studentReply.trim() + ' ' : '';
    manualStopRef.current = false;

    recognition.onstart = () => {
      setIsListening(true);
      setCurrentSubtitle(
        isBM
          ? 'Sedang mendengar... Tekan butang Stop untuk hantar'
          : 'Listening... Press Stop to send'
      );
    };

    recognition.onresult = (event) => {
      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          spokenTextRef.current += transcript + ' ';
        } else {
          interim += transcript;
        }
      }
      setStudentReply((spokenTextRef.current + interim).trim());
    };

    recognition.onerror = (event) => {
      if (event.error !== 'aborted') {
        console.error('Speech recognition error:', event.error);
      }
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
      const finalSpoken = spokenTextRef.current.trim();
      if (manualStopRef.current && finalSpoken) {
        spokenTextRef.current = '';
        manualStopRef.current = false;
        setStudentReply('');
        handleStudentSubmit(null, finalSpoken);
      }
    };

    recognitionRef.current = recognition;
    recognition.start();
  };

  const handleExportBoard = async () => {
    if (!boardEditor) return;
    try {
      const shapeIds = [...boardEditor.getCurrentPageShapeIds()];
      if (shapeIds.length === 0) return;

      const { blob } = await boardEditor.toImage(shapeIds, {
        format: 'png',
        background: true,
        padding: 32,
        scale: 2,
      });

      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      const safeTitle = (lessonTopic || 'Nota_CikguAI').replace(/[^\w\s-]/g, '').trim().replace(/\s+/g, '_');
      link.href = url;
      link.download = `${safeTitle}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Gagal mengeksport nota papan putih:', err);
    }
  };

  const handleRequestHint = async () => {
    if (!boardEditor || isWritingRef.current) return;

    const meta = activeMcqBoxesRef.current?.meta;
    const contextText = meta?.options?.length
      ? `\n[Soalan Semasa: "${meta.question}" | Pilihan MCQ sebenar: ${meta.options.join(' | ')}]`
      : '';

    await handleStudentSubmit(
      null,
      (isBM
        ? 'Minta klu 50:50! Rujuk Pilihan MCQ sebenar di bawah, kenal pasti jawapan betul dahulu (JANGAN potong jawapan betul), kemudian potong 2 jawapan yang SALAH dan terangkan mengapa kedua-duanya salah berdasarkan teks sebenar pilihan tersebut.'
        : '50:50 Hint please! Refer to the exact MCQ options below, identify the correct answer first (DO NOT eliminate it), then eliminate 2 WRONG options and explain why they are wrong using their exact wording.') + contextText
    );
  };
  const rephraseReplaySpeech = (step, index, total) => {
    const rawSpeech = (step.aiData?.tutor_speech || '').trim();
    const followUp = (step.aiData?.follow_up_question || '').trim();
    const takeaway = (step.aiData?.meaning_or_takeaway || '').trim();

    if (isBM) {
      const openers = [
        'Baik, mari kita ulang semula dari mula supaya lebih melekat.',
        'Seterusnya, mari kita teliti semula bahagian kedua ini.',
        'Sekarang kita masuk pula ke bahagian latihan ini.',
        'Dan untuk bahagian terakhir ini, mari kita semak semula jawapan dan konsepnya.',
      ];
      const opener = openers[index] || `Mari kita imbas kembali bahagian ke-${index + 1} ini.`;

      // Kekalkan penerangan penuh asal cikgu + tambah kesimpulan & soalan
      const body = rawSpeech || takeaway;
      const closing =
        followUp && !body.includes(followUp)
          ? followUp
          : index === total - 1
            ? 'Itulah keseluruhan ulangan nota kita. Ada mana-mana bahagian yang masih kurang jelas?'
            : '';

      return [opener, body, closing].filter(Boolean).join(' ');
    }

    const openersEn = [
      "Alright, let's recap from the very beginning so everything clicks.",
      "Next, let's revisit this second part together.",
      "Now let's review this practice question again.",
      "Finally, let's recap how we solved this last part.",
    ];
    const openerEn = openersEn[index] || `Let's review part ${index + 1} again.`;
    const bodyEn = rawSpeech || takeaway;
    const closingEn =
      followUp && !bodyEn.includes(followUp)
        ? followUp
        : index === total - 1
          ? 'That wraps up our recap! Which part would you like to practice next?'
          : '';

    return [openerEn, bodyEn, closingEn].filter(Boolean).join(' ');
  };

  const handleReplayLesson = async () => {
    if (!boardEditor || isWritingRef.current) return;
    if (window.currentTutorAudio) window.currentTutorAudio.pause();
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();

    let steps = lessonStepsRef.current;

    // Jika sesi lama belum mempunyai _lesson_steps, bina semula langkah daripada chatHistory
    // dan selamatkan gambar sedia ada di atas kanvas mengikut posisi X lajur
    if ((!Array.isArray(steps) || steps.length === 0) && Array.isArray(chatHistory)) {
      const existingShapes = boardEditor.getCurrentPageShapes();
      const existingImages = existingShapes
        .filter((s) => s.type === 'image' && s.props?.assetId)
        .map((s) => {
          const asset = boardEditor.getAsset(s.props.assetId);
          return { x: s.x, src: asset?.props?.src || null };
        })
        .filter((img) => img.src);

      // Selamatkan cabang peta minda sedia ada di lajur pertama (jika ada)
      const existingMindmap = existingShapes
        .filter((s) => s.type === 'text' && s.x < 580 && s.y > 130 && s.y < 360)
        .map((s) => {
          const content = s.props?.richText?.content?.[0]?.content?.[0]?.text || '';
          return content.trim();
        })
        .filter((t) => t && t !== lessonTopic);

      const tutorTurns = chatHistory.filter((m) => m.sender === 'tutor');
      if (tutorTurns.length > 0) {
        steps = tutorTurns.map((msg, idx) => {
          const colX = 90 + idx * 540;
          const bracketMatch = msg.text.match(/^\[Sudah ditulis di papan:\s*(.*?)\]\s*(.*)$/s);
          const boardPart = bracketMatch ? bracketMatch[1] : '';
          const speechPart = bracketMatch ? bracketMatch[2] : msg.text;
          const parts = boardPart.split('|').map((s) => s.trim());

          const exampleText = parts[0] || '';
          const takeaway = parts[parts.length - 1] || '';
          const mcqParts = parts.slice(1, -1).map((opt) => opt.replace(/^Pilihan MCQ:\s*/i, '').trim());
          const matchedImg = existingImages.find((img) => Math.abs(img.x - colX) < 200);

          // Ekstrak ayat soalan terakhir daripada speechPart (jika ada tanda '?')
          const sentences = speechPart.split(/(?<=[.!?])\s+/);
          const questionSentence = [...sentences].reverse().find((s) => s.includes('?')) || '';

          return {
            aiData: {
              board_title: idx === 0 ? lessonTopic : undefined,
              mindmap_branches: idx === 0 && existingMindmap.length > 1 ? existingMindmap.slice(0, 6) : undefined,
              example_text: exampleText,
              mcq_options: mcqParts.length > 0 ? mcqParts : undefined,
              imageDataUrl: matchedImg ? matchedImg.src : undefined,
              meaning_or_takeaway: takeaway,
              tutor_speech: speechPart,
              follow_up_question: questionSentence,
            },
            x: colX,
            y: 80,
            isFirst: idx === 0,
            qNum: idx + 1,
          };
        });
        lessonStepsRef.current = steps;
      }
    }

    // Padam papan dan main semula dari Lajur 1 hingga Lajur terakhir
    if (Array.isArray(steps) && steps.length > 0) {
      isWritingRef.current = true;
      try {
        const existingIds = Array.from(boardEditor.getCurrentPageShapeIds());
        if (existingIds.length > 0) boardEditor.deleteShapes(existingIds);

        for (let i = 0; i < steps.length; i++) {
          const step = steps[i];
          const variedData = {
            ...step.aiData,
            tutor_speech: rephraseReplaySpeech(step, i, steps.length),
          };
          await renderLessonToBoard(
            boardEditor,
            variedData,
            step.x,
            step.y,
            step.isFirst,
            step.qNum
          );
        }
      } finally {
        isWritingRef.current = false;
      }
      return;
    }

    // Sandaran jika papan dipulihkan daripada sejarah lama (tiada steps dalam memori)
    const lastTutorMsg = [...(chatHistory || [])]
      .reverse()
      .find((m) => m.sender === 'tutor');

    if (lastTutorMsg) {
      const cleanSpeech = lastTutorMsg.text
        .replace(/^\[Sudah ditulis di papan:.*?\]\s*/i, '')
        .trim();
      setCurrentSubtitle(cleanSpeech);
      speakText(cleanSpeech);
      return;
    }

    isWritingRef.current = false;
    runWhiteboardSequence(boardEditor, lastLessonDataRef?.current || null);
  };
  return (

    <ErrorBoundary name="WhiteboardPage">
      <Suspense
        fallback={
          <div
            style={{
              minHeight: '100vh',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '14px',
              background: '#F8F7F4',
              color: '#334155',
              fontFamily: "'Segoe UI', system-ui, -apple-system, sans-serif",
            }}
          >
            <div
              style={{
                width: '38px',
                height: '38px',
                border: '4px solid #E2E8F0',
                borderTopColor: '#5A7CE2',
                borderRadius: '50%',
                animation: 'cikguai-spin 0.8s linear infinite',
              }}
            />
            <span style={{ fontSize: '14.5px', fontWeight: 600 }}>
              {isBM ? 'Menyediakan papan putih...' : 'Preparing whiteboard...'}
            </span>
          </div>
        }
      >
        <WhiteboardPage
          t={t}
          isBM={isBM}
          userData={userData}
          selectedTutor={selectedTutor}
          speakingTutor={speakingTutor}
          lessonIntroPhase={lessonIntroPhase}
          setLessonIntroPhase={setLessonIntroPhase}
          setHasStartedWriting={setHasStartedWriting}
          hasStartedWriting={hasStartedWriting}
          boardEditor={boardEditor}
          setBoardEditor={setBoardEditor}
          runWhiteboardSequence={runWhiteboardSequence}
          penPos={penPos}
          onBackToTopics={() => {
            if (window.currentTutorAudio) window.currentTutorAudio.pause();
            setSpeakingTutor(null);
            navigateToStep(6);
          }}
          showFeedbackModal={showFeedbackModal}
          setShowFeedbackModal={setShowFeedbackModal}
          isFreePlan={isFreePlan}
          remainingFreeSeconds={remainingFreeSeconds}
          onUpgradePlan={() => navigateToStep(5)}
          showDownloadMenu={showDownloadMenu}
          setShowDownloadMenu={setShowDownloadMenu}
          handleExportBoard={handleExportBoard}
          handleExportWorksheetPDF={handleExportWorksheetPDF}
          sessionNotes={sessionNotes}
          isWritingRef={isWritingRef}
          updateAndSave={updateAndSave}
          showProfileMenu={showProfileMenu}
          setShowProfileMenu={setShowProfileMenu}
          openSettings={openSettings}
          onLogout={handleResetDemo}
          showTranscript={showTranscript}
          setShowTranscript={setShowTranscript}
          chatHistory={chatHistory}
          currentSubtitle={currentSubtitle}
          onSwitchTutor={() => {
            if (window.currentTutorAudio) window.currentTutorAudio.pause();
            setSpeakingTutor(null);
            if (boardEditor) {
              const snap = extractBoardSnapshotJson(boardEditor);
              if (snap) {
                pendingRestoreBoardRef.current = snap;
                isRestoredSessionRef.current = true;
              }
            }
            setHasStartedWriting(false);
            navigateToStep(7);
          }}
          isFollowingTutor={isFollowingTutor}
          setIsFollowingTutor={setIsFollowingTutor}
          isMuted={isMuted}
          setIsMuted={setIsMuted}
          handleStudentSubmit={handleStudentSubmit}
          toggleMicrophone={toggleMicrophone}
          isListening={isListening}
          studentReply={studentReply}
          setStudentReply={setStudentReply}
          hasActiveMcq={hasActiveMcq}
          handleRequestHint={handleRequestHint}
          isSettingsOpen={isSettingsOpen}
          setIsSettingsOpen={setIsSettingsOpen}
          settingsDraft={settingsDraft}
          setSettingsDraft={setSettingsDraft}
          handleSaveSettings={handleSaveSettings}
          lastLessonDataRef={lastLessonDataRef}
          onReplayLesson={handleReplayLesson}
        />
      </Suspense>
    </ErrorBoundary>
  );
}