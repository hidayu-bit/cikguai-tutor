import { useState, useEffect, useRef } from 'react';
import './App.css';
import { supabase } from './supabaseClient';
import { Tldraw, toRichText, createShapeId, AssetRecordType } from 'tldraw';
import 'tldraw/tldraw.css';
import curriculumKB from './data/curriculum_kb.json';
import { generateWhiteboardLesson } from './services/aiTutor';
import AuthScreen from './Authscreen';

const STORAGE_KEY = 'cikguai_user';

const MODE_CONTENT = {
  English: {
    Topic: {
      promptLabel: 'What topic would you like to learn?',
      placeholder: "(e.g., 'Teach me about Kata Ganti Nama')",
      chips: [
        'Kata Ganti Nama',
        'Imbuhan Awalan & Akhiran',
        'Peribahasa & Simpulan Bahasa',
        'Ayat Aktif & Ayat Pasif',
        'Kata Sendi Nama',
      ],
    },
    'Exam Prep': {
      promptLabel: 'What topic would you like to review for your exam?',
      placeholder: 'You can upload notes, a study guide, or an exam outline.',
      chips: [
        'Latihan Tatabahasa',
        'Pemahaman Petikan Umum',
        'Latihan Penjodoh Bilangan',
        'Rumusan Bahasa Melayu',
      ],
    },
    Homework: {
      promptLabel: 'What homework problem would you like to help with?',
      placeholder: 'You can copy and paste it, or upload a photo or file.',
      chips: [
        'Semak Karangan Pendek',
        'Betulkan Kesalahan Ejaan & Imbuhan',
        'Bina Ayat daripada Peribahasa',
      ],
    },
  },
  'Bahasa Melayu': {
    Topic: {
      promptLabel: 'Topik apa yang anda ingin pelajari?',
      placeholder: "(cth., 'Ajarkan saya tentang Kata Ganti Nama')",
      chips: [
        'Kata Ganti Nama',
        'Imbuhan Awalan & Akhiran',
        'Peribahasa & Simpulan Bahasa',
        'Ayat Aktif & Ayat Pasif',
        'Kata Sendi Nama',
      ],
    },
    'Exam Prep': {
      promptLabel: 'Topik apa yang anda mahu ulang kaji untuk peperiksaan?',
      placeholder: 'Anda boleh muat naik nota, panduan belajar, atau rangka peperiksaan.',
      chips: [
        'Latihan Tatabahasa',
        'Pemahaman Petikan Umum',
        'Latihan Penjodoh Bilangan',
        'Rumusan Bahasa Melayu',
      ],
    },
    Homework: {
      promptLabel: 'Soalan kerja rumah mana yang perlukan bantuan?',
      placeholder: 'Anda boleh salin dan tampal, serta muat naik gambar atau fail.',
      chips: [
        'Semak Karangan Pendek',
        'Betulkan Kesalahan Ejaan & Imbuhan',
        'Bina Ayat daripada Peribahasa',
      ],
    },

  },
};

// Switch UI Language
const UI_TEXT = {
  English: {
    getPlan: 'Get your plan',
    planSuffix: 'Plan',
    settings: 'Settings',
    back: '← Back',
    continue: 'Continue',
    cancel: 'Cancel',
    save: 'Save',
    pricingTitle: 'Let’s get those grades',
    pricingSub: 'A personal tutor, for less than what you spend on lunch',
    weekly: 'Weekly',
    monthly: 'Monthly',
    annual: 'Annual',
    humanTutor: 'Human Tutor',
    bestDeal: 'Best Deal',
    perWeek: '/ week',
    perMonth: '/ month',
    perYear: '/ year',
    billedWeekly: 'RM9.90 billed weekly',
    billedMonthly: 'RM29.90 billed monthly',
    billedAnnually: 'RM199.90 billed annually',
    save61: 'Save 61%',
    perks: ['☑️ Unlimited Lessons', '☑️ No time limits', '☑️ All features'],
    humanCons: ['❌ Awkward small talk', '❌ Scheduling nightmares', '❌ Can’t help at 2 am', '❌ Cancels on you'],
    goWeekly: 'Go Weekly',
    goMonthly: 'Go Monthly',
    goAnnual: 'Go Annual',
    dontDoThis: "Don't do this",
    continueFree: 'Continue with Free Plan',
    newBoard: 'New Board',
    allHistory: 'All History',
    recentBoards: 'Recent Boards',
    noBoards: 'No saved boards yet',
    learnHeading: 'What do you want to learn,',
    modes: { Topic: 'Topic', 'Exam Prep': 'Exam Prep', Homework: 'Homework' },
    urlPlaceholder: 'Paste YouTube or article link here...',
    attachedLabel: 'Attached:',
    addFile: '📄 Add file',
    addUrl: '🔗 Add URL',
    startBtn: 'Start',
    quickSuggestions: 'Quick Bahasa Melayu Suggestions',
    pickTutorTitle: 'Pick your favorite tutor',
    pickTutorSub: 'You can change this anytime during the lesson',
    marcelDesc: 'Warm and friendly',
    rubyDesc: 'Energetic and fun',
    settingsTitle: 'Settings',
    nameLabel: 'Name',
    nameSub: 'This is how we’ll call you',
    emailLabel: 'Email',
    emailSub: 'Your ID',
    gradeLabel: 'Grade Level',
    gradeSub: 'Used to navigate CikguAI',
    langLabel: 'Preferred Language',
    langSub: 'You speak this language',
    speedLabel: 'Speech Speed',
    speedSub: 'Tutor voice rate',
    micLabel: 'Mic On by Default',
    micSub: 'Auto-listen when tutor finishes speaking',
    currentPlanLabel: 'Current Plan',
    subscribe: 'Subscribe',
    changePlan: 'Change Plan',
    logOut: 'Log Out',
  },
  'Bahasa Melayu': {
    getPlan: 'Pilih pelan',
    planSuffix: 'Pelan',
    settings: 'Tetapan',
    back: '← Kembali',
    continue: 'Teruskan',
    cancel: 'Batal',
    save: 'Simpan',
    pricingTitle: 'Jom tingkatkan gred anda',
    pricingSub: 'Tutor peribadi, lebih murah daripada belanja makan tengah hari',
    weekly: 'Mingguan',
    monthly: 'Bulanan',
    annual: 'Tahunan',
    humanTutor: 'Tutor Manusia',
    bestDeal: 'Paling Berbaloi',
    perWeek: '/ minggu',
    perMonth: '/ bulan',
    perYear: '/ tahun',
    billedWeekly: 'RM9.90 dibilkan setiap minggu',
    billedMonthly: 'RM29.90 dibilkan setiap bulan',
    billedAnnually: 'RM199.90 dibilkan setiap tahun',
    save61: 'Jimat 61%',
    perks: ['☑️ Pelajaran Tanpa Had', '☑️ Tiada had masa', '☑️ Semua ciri dibuka'],
    humanCons: ['❌ Bual kosong yang kekok', '❌ Susah atur jadual', '❌ Tak boleh bantu jam 2 pagi', '❌ Batalkan kelas saat akhir'],
    goWeekly: 'Pilih Mingguan',
    goMonthly: 'Pilih Bulanan',
    goAnnual: 'Pilih Tahunan',
    dontDoThis: 'Jangan pilih ini',
    continueFree: 'Teruskan dengan Pelan Percuma',
    newBoard: 'Papan Baharu',
    allHistory: 'Semua Sejarah',
    recentBoards: 'Papan Terkini',
    noBoards: 'Tiada papan disimpan lagi',
    learnHeading: 'Apa yang anda mahu pelajari,',
    modes: { Topic: 'Topik', 'Exam Prep': 'Ulang Kaji', Homework: 'Kerja Rumah' },
    urlPlaceholder: 'Tampal pautan YouTube atau artikel di sini...',
    attachedLabel: 'Dilampirkan:',
    addFile: '📄 Tambah fail',
    addUrl: '🔗 Tambah pautan',
    startBtn: 'Mula',
    quickSuggestions: 'Cadangan Pantas Bahasa Melayu',
    pickTutorTitle: 'Pilih tutor kegemaran anda',
    pickTutorSub: 'Anda boleh tukar tutor bila-bila masa semasa belajar',
    marcelDesc: 'Mesra dan tenang',
    rubyDesc: 'Ceria dan bertenaga',
    settingsTitle: 'Tetapan',
    nameLabel: 'Nama',
    nameSub: 'Nama panggilan anda',
    emailLabel: 'E-mel',
    emailSub: 'ID akaun anda',
    gradeLabel: 'Tahap Pengajian',
    gradeSub: 'Digunakan untuk menyesuaikan CikguAI',
    langLabel: 'Bahasa Pilihan',
    langSub: 'Bahasa utama anda',
    speedLabel: 'Kelajuan Suara',
    speedSub: 'Kadar percakapan tutor',
    micLabel: 'Mikrofon Aktif Secara Lalai',
    micSub: 'Auto-dengar selepas tutor selesai bercakap',
    currentPlanLabel: 'Pelan Semasa',
    subscribe: 'Langgan',
    changePlan: 'Tukar Pelan',
    logOut: 'Log Keluar',
  },
};
async function processUploadedStudyFile(file) {
  // Jika PDF, terus baca sebagai base64
  if (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        resolve({
          name: file.name,
          mimeType: 'application/pdf',
          base64: reader.result.split(',')[1],
        });
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  // Untuk SEMUA jenis gambar (JPG, PNG, WEBP, GIF, BMP, SVG, AVIF, dll.)
  // Tukar ke JPEG standard melalui Canvas supaya 100% serasi dengan Gemini & OpenRouter
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const MAX_WIDTH = 1400;
        let width = img.width;
        let height = img.height;

        if (width > MAX_WIDTH) {
          height = Math.round((height * MAX_WIDTH) / width);
          width = MAX_WIDTH;
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');

        // Isi latar putih dahulu (supaya gambar PNG/WEBP lutsinar tidak bertukar hitam)
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);

        const dataUrl = canvas.toDataURL('image/jpeg', 0.88);
        resolve({
          name: file.name,
          mimeType: 'image/jpeg',
          base64: dataUrl.split(',')[1],
        });
      };
      img.onerror = () => {
        // Fallback jika pelayar tidak dapat render format tertentu ke canvas
        resolve({
          name: file.name,
          mimeType: file.type || 'image/jpeg',
          base64: event.target.result.split(',')[1],
        });
      };
      img.src = event.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function App() {
  const [step, setStep] = useState(1);
  const [error, setError] = useState('');
  const [checkoutPlan, setCheckoutPlan] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('FPX');
  const [isProcessing, setIsProcessing] = useState(false);
  const [checkoutStep, setCheckoutStep] = useState(1);
  const [subscribedSuccessPlan, setSubscribedSuccessPlan] = useState(null);

  // Page 6 & 7 State
  const [learningMode, setLearningMode] = useState('Topic');
  const [topicInput, setTopicInput] = useState('');
  const [attachedFileName, setAttachedFileName] = useState('');
  const [attachedFileData, setAttachedFileData] = useState(null); // { base64, mimeType, name }
  const attachedFileRef = useRef(null);
  const attachedUrlRef = useRef('');
  const [attachedUrl, setAttachedUrl] = useState('');
  const [showUrlInput, setShowUrlInput] = useState(false);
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
        localStorage.setItem('statsStorageKey', JSON.stringify(updated));
      } catch (e) { }
      return updated;
    });
  };
  const [sessionNotes, setSessionNotes] = useState([]);
  const [showDownloadMenu, setShowDownloadMenu] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [feedbackRating, setFeedbackRating] = useState(5);
  const [feedbackComment, setFeedbackComment] = useState('');
  const [feedbackSubmitting, setFeedbackSubmitting] = useState(false);
  const [feedbackSentSuccess, setFeedbackSentSuccess] = useState(false);

  // Pick a consistent cute flat animal avatar per student email
  const getStudentAnimalAvatar = (emailStr) => {
    const animals = [
      { emoji: '🦊', bg: '#ccfbf1', border: '#5eead4' }, // Fox on teal
      { emoji: '🐼', bg: '#fce7f3', border: '#f9a8d4' }, // Panda on pink
      { emoji: '🐻', bg: '#fbcfe8', border: '#f472b6' }, // Bear on rose
      { emoji: '🦉', bg: '#dbeafe', border: '#93c5fd' }, // Owl on blue
      { emoji: '🐵', bg: '#fef3c7', border: '#fcd34d' }, // Monkey on yellow
      { emoji: '🦌', bg: '#dcfce7', border: '#86efac' }, // Deer on lime
      { emoji: '🐥', bg: '#cffafe', border: '#67e8f9' }, // Duck on cyan
      { emoji: '🐝', bg: '#ecfccb', border: '#bef264' }, // Bee on green
      { emoji: '🐿️', bg: '#f3e8ff', border: '#d8b4fe' }, // Squirrel on purple
    ];
    const clean = (emailStr || 'student').toLowerCase().trim();
    let hash = 0;
    for (let i = 0; i < clean.length; i++) {
      hash = clean.charCodeAt(i) + ((hash << 5) - hash);
    }
    return animals[Math.abs(hash) % animals.length];
  };

  const handleSubmitFeedback = async (e) => {
    e.preventDefault();
    if (!feedbackRating) return;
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
        setShowFeedbackModal(false);
        setFeedbackSentSuccess(false);
        setFeedbackComment('');
        setFeedbackRating(5);
      }, 1400);
    } catch (err) {
      console.error('Error submitting feedback:', err);
      alert('Failed to send feedback. Please try again.');
    } finally {
      setFeedbackSubmitting(false);
    }
  };


  const handleExportWorksheetPDF = async () => {
    const isBMMode = t.learnHeading?.includes('Apa');
    const studentName = userData?.username || (isBMMode ? 'Pelajar' : 'Student');
    const todayStr = new Date().toLocaleDateString(isBMMode ? 'ms-MY' : 'en-GB', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });

    // 1. Tangkap gambar papan putih sebenar (jika ada)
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

    // 2. Susun nota ringkas & contoh ayat sahaja
    const notesHtml =
      sessionNotes.length > 0
        ? sessionNotes
          .map(
            (item, idx) => `
          <div class="note-card">
            <div class="note-header">
              <span class="pill">${isBMMode ? `Nota #${idx + 1}` : `Note #${idx + 1}`}</span>
            </div>
            ${item.rule ? `<div class="rule">💡 <strong>${isBMMode ? 'Konsep / Hukum:' : 'Concept / Rule:'}</strong> ${item.rule}</div>` : ''}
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
            background: linear-gradient(135deg, #2563eb 0%, #4f46e5 100%);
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
            background: #eff6ff;
            border: 1px solid #bfdbfe;
            color: #1e3a8a;
            border-radius: 10px;
            padding: 9px 14px;
            margin-bottom: 14px;
            font-size: 13.5px;
            font-weight: 600;
          }
          .board-box {
            border: 1.5px solid #cbd5e1;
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
            background: #f8fafc;
            border: 1px solid #e2e8f0;
            border-left: 4px solid #2563eb;
            border-radius: 10px;
            padding: 10px 14px;
            margin-bottom: 10px;
            page-break-inside: avoid;
          }
          .pill {
            display: inline-block;
            background: #dbeafe;
            color: #1d4ed8;
            font-size: 10.5px;
            font-weight: 700;
            padding: 2px 8px;
            border-radius: 999px;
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
          📚 ${isBMMode ? 'Topik:' : 'Topic:'} ${lessonTopic || '-'}
        </div>

        ${boardImageDataUrl
        ? `<div class="board-box">
                <div class="board-label">${isBMMode ? '🖼️ Paparan Papan Putih CikguAI' : '🖼️ CikguAI Whiteboard Snapshot'}</div>
                <img class="board-img" src="${boardImageDataUrl}" alt="Whiteboard" />
              </div>`
        : ''
      }

        ${notesHtml
        ? `<div class="section-title">${isBMMode ? '📝 Ringkasan Konsep & Contoh Ayat' : '📝 Key Concepts & Examples'}</div>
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

  // Page 6 Collapsible History Sidebar State
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [recentBoards, setRecentBoards] = useState([]);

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
  const studentAnimal = getStudentAnimalAvatar(userData?.email);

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

  useEffect(() => {
    const cleanEmail = (userData?.email || '').toLowerCase().trim();
    if (!cleanEmail) {
      setRecentBoards([]);
      return;
    }

    try {
      const local = localStorage.getItem(boardsStorageKey);
      setRecentBoards(local ? JSON.parse(local) : []);
    } catch {
      setRecentBoards([]);
    }

    supabase
      .from('lesson_boards')
      .select('title')
      .eq('user_email', cleanEmail)
      .order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (!error && Array.isArray(data)) {
          const titles = data.map((row) => row.title);
          setRecentBoards(titles);
          localStorage.setItem(boardsStorageKey, JSON.stringify(titles));
        }
      });
  }, [userData?.email, boardsStorageKey]);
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

  const FREE_DAILY_LIMIT_SECONDS = 3600; // 1 jam (60 minit) sehari untuk pelan Free
  const usageStorageKey = `cikguai_daily_usage_${(userData?.email || 'guest').toLowerCase().trim()}`;


  const [dailyUsageSeconds, setDailyUsageSeconds] = useState(0);

  // 1. Muat semula baki masa dari Supabase (dan fallback ke localStorage) apabila pengguna bertukar
  useEffect(() => {
    let isMounted = true;
    const todayKey = new Date().toISOString().slice(0, 10);

    const loadDailyUsage = async () => {
      // Baca localStorage dahulu supaya paparan segera muncul
      let localSeconds = 0;
      try {
        const saved = JSON.parse(localStorage.getItem(usageStorageKey) || '{}');
        localSeconds = saved.date === todayKey ? Number(saved.seconds || 0) : 0;
        if (isMounted) setDailyUsageSeconds(localSeconds);
      } catch {
        if (isMounted) setDailyUsageSeconds(0);
      }

      // Jika pengguna mempunyai ID Supabase, semak baki terkini dari jadual daily_usage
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
    return () => { isMounted = false; };
  }, [usageStorageKey, userData?.id]);

  const isFreePlan = !userData?.subscription_plan || userData.subscription_plan === 'Free';
  const remainingFreeSeconds = Math.max(0, FREE_DAILY_LIMIT_SECONDS - dailyUsageSeconds);
  const isDailyLimitReached = isFreePlan && remainingFreeSeconds <= 0;

  // 2. Kira masa setiap 5 saat & simpan ke Supabase setiap 15 saat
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

        // Simpan ke Supabase setiap 15 saat (3 kitaran) atau apabila had tamat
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
        setStep(6);
      } else if (parsed.onboarding_complete) {
        setStep(5);
      }
    }
  }, []);

  useEffect(() => {
    if (step !== 7) return;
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

      fetch('http://localhost:8000/api/tts', {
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
  }, [step, userData.preferred_language, userData.speech_speed, userData.username]);

  const updateAndSave = (updates, nextStep) => {
    const updated = { ...userData, ...updates };
    setUserData(updated);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    setError('');
    if (nextStep) setStep(nextStep);

    const cleanEmail = (updated.email || '').trim().toLowerCase();
    if (cleanEmail && cleanEmail.includes('@')) {
      supabase
        .from('profiles')
        .upsert(
          {
            email: cleanEmail,
            ...(updated.password ? { password: updated.password } : {}),
            username: updated.username || cleanEmail.split('@')[0],
            grade_level:
              updated.grade_level ||
              'Bridge & Lower Secondary (Age 12–15 / Std 6 – Form 3)',
            preferred_language: updated.preferred_language || 'English',
            tutor_name: updated.preferred_tutor || 'Marcel',
            plan_tier: (updated.subscription_plan || 'Free').toLowerCase(),
            parent_email:
              (updated.parent_email || '').trim().toLowerCase() || null,
            last_active_at: new Date().toISOString(),
            inactivity_notified: false,
          },
          { onConflict: 'email' }
        )
        .select()
        .maybeSingle()
        .then(({ data, error }) => {
          if (error) {
            console.error('Error syncing profile in Supabase:', error);
          } else if (data && !updated.id) {
            // Simpan ID pangkalan data Supabase ke state React
            const withId = { ...updated, id: data.id };
            setUserData(withId);
            localStorage.setItem(STORAGE_KEY, JSON.stringify(withId));
          }
        });
    }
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

  }

  // PAGE 1
  const handleEmailLogin = async (e) => {
    e.preventDefault();
    const cleanEmail = userData.email.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }

    try {
      // 1. Semak jika profil sudah wujud dalam Supabase
      let { data: profile, error: fetchError } = await supabase
        .from('profiles')
        .select('*')
        .eq('email', cleanEmail)
        .maybeSingle();

      if (fetchError) throw fetchError;

      // 2. Jika pengguna baru, cipta profil dalam Supabase
      if (!profile) {
        const defaultName = cleanEmail.split('@')[0];
        const { data: newProfile, error: insertError } = await supabase
          .from('profiles')
          .insert([{ email: cleanEmail, username: defaultName }])
          .select()
          .single();

        if (insertError) throw insertError;
        profile = newProfile;
      }

      // 3. Simpan data profil & ID pangkalan data ke state React (sokong Free, Weekly, Monthly, Annual)
      const formattedPlan = profile.plan_tier
        ? profile.plan_tier.charAt(0).toUpperCase() + profile.plan_tier.slice(1)
        : 'Free';

      updateAndSave(
        {
          id: profile.id,
          email: profile.email,
          username: profile.username || userData.username,
          grade_level: profile.grade_level || userData.grade_level,
          preferred_language: profile.preferred_language || userData.preferred_language,
          preferred_tutor: profile.tutor_name || userData.preferred_tutor,
          subscription_plan: formattedPlan,
          parent_email: profile.parent_email || userData.parent_email || '',
        },
        2
      );
    } catch (err) {
      console.error('Supabase login error:', err);
      // Fallback ke localStorage jika sambungan terganggu
      updateAndSave({ email: cleanEmail }, 2);
    }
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

  const handleConfirmDummyPayment = (e) => {
    e.preventDefault();
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      const selectedName = checkoutPlan.name;
      setCheckoutPlan(null);
      setSubscribedSuccessPlan(selectedName);
      updateAndSave({ subscription_plan: selectedName }, 6);
    }, 600);
  };

  // PAGE 7 Voice Preview + Talking Animation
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
      const res = await fetch('http://localhost:8000/api/tts', {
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
        utterance.pitch = selectedTutor === 'Ruby' ? 1.15 : 0.95;
        utterance.onend = () => setSpeakingTutor(null);
        utterance.onerror = () => setSpeakingTutor(null);
        window.speechSynthesis.speak(utterance);
      } else {
        setSpeakingTutor(null);
      }
    }
  };

  // PAGE 9 Settings
  const openSettings = () => {
    setSettingsDraft({ ...userData });
    setIsSettingsOpen(true);
  };

  const handleSaveSettings = (e) => {
    e.preventDefault();
    updateAndSave(settingsDraft);
    setIsSettingsOpen(false);
  };

  const handleResetDemo = () => {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem('cikguai_stats'); // buang rekod lama global jika masih ada
    setIsSettingsOpen(false);
    setTopicInput('');
    setAttachedFileName('');
    setAttachedUrl('');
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
    setStep(1);
  };

  // Page 9 Settings Modal
  const renderSettingsModal = () => {
    if (!isSettingsOpen || !settingsDraft) return null;
    return (
      <div className="modal-backdrop">
        <form className="settings-modal" onSubmit={handleSaveSettings}>
          <div className="settings-header">
            <h2 style={{ fontSize: '1.5rem', fontWeight: 800 }}>{t.settingsTitle}</h2>
            <button
              type="button"
              className="btn-secondary"
              style={{ padding: '0.4rem 0.85rem' }}
              onClick={() => setIsSettingsOpen(false)}
            >
              ✕
            </button>
          </div>

          <div className="settings-row">
            <div className="settings-row-info">
              <h4>{t.nameLabel}</h4>
              <p>{t.nameSub}</p>
            </div>
            <input
              type="text"
              className="input-field settings-control"
              value={settingsDraft.username}
              onChange={(e) => setSettingsDraft({ ...settingsDraft, username: e.target.value })}
              required
            />
          </div>

          <div className="settings-row">
            <div className="settings-row-info">
              <h4>{t.emailLabel}</h4>
              <p>{t.emailSub}</p>
            </div>
            <input
              type="email"
              className="input-field settings-control"
              value={settingsDraft.email}
              onChange={(e) => setSettingsDraft({ ...settingsDraft, email: e.target.value })}
              required
            />
          </div>
          <div className="settings-row">
            <div className="settings-row-info">
              <h4>{t.learnHeading?.includes('Apa') ? 'E-mel Ibu Bapa / Penjaga' : 'Parent / Guardian Email'}</h4>
              <p>
                {t.learnHeading?.includes('Apa')
                  ? 'Untuk laporan kemajuan mingguan & peringatan belajar (pilihan)'
                  : 'For weekly progress reports & study reminders (optional)'}
              </p>
            </div>
            <input
              type="email"
              className="input-field settings-control"
              placeholder={t.learnHeading?.includes('Apa') ? 'cth: ibu.bapa@email.com' : 'e.g. parent@email.com'}
              value={settingsDraft.parent_email || ''}
              onChange={(e) => setSettingsDraft({ ...settingsDraft, parent_email: e.target.value })}
            />
          </div>

          <div className="settings-row">
            <div className="settings-row-info">
              <h4>{t.gradeLabel}</h4>
              <p>{t.gradeSub}</p>
            </div>
            <select
              className="input-field settings-control"
              value={settingsDraft.grade_level}
              onChange={(e) => setSettingsDraft({ ...settingsDraft, grade_level: e.target.value })}
            >
              <option value="Bridge & Lower Secondary (Age 12–15 / Std 6 – Form 3)">
                Bridge & Lower Secondary (Age 12–15 / Std 6 – Form 3)
              </option>
              <option value="Upper Secondary (Age 16–17 / Form 4–5 SPM)">
                Upper Secondary (Age 16–17 / Form 4–5 SPM)
              </option>
            </select>
          </div>

          <div className="settings-row">
            <div className="settings-row-info">
              <h4>{t.langLabel}</h4>
              <p>{t.langSub}</p>
            </div>
            <select
              className="input-field settings-control"
              value={settingsDraft.preferred_language}
              onChange={(e) =>
                setSettingsDraft({ ...settingsDraft, preferred_language: e.target.value })
              }
            >
              <option value="Bahasa Melayu">Bahasa Melayu</option>
              <option value="English">English</option>
            </select>
          </div>

          <div className="settings-row">
            <div className="settings-row-info">
              <h4>{t.speedLabel}</h4>
              <p>
                {t.speedSub} ({settingsDraft.speech_speed}x)
              </p>
            </div>
            <div
              className="settings-control"
              style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}
            >
              <input
                type="range"
                min="0.8"
                max="1.25"
                step="0.05"
                style={{ flex: 1, accentColor: '#2563eb' }}
                value={settingsDraft.speech_speed}
                onChange={(e) =>
                  setSettingsDraft({
                    ...settingsDraft,
                    speech_speed: parseFloat(e.target.value),
                  })
                }
              />
              <span style={{ fontWeight: 700, fontSize: '0.9rem', minWidth: '38px' }}>
                {settingsDraft.speech_speed}x
              </span>
            </div>
          </div>

          <div className="settings-row">
            <div className="settings-row-info">
              <h4>{t.micLabel}</h4>
              <p>{t.micSub}</p>
            </div>
            <label className="switch">
              <input
                type="checkbox"
                checked={settingsDraft.mic_on_default}
                onChange={(e) =>
                  setSettingsDraft({ ...settingsDraft, mic_on_default: e.target.checked })
                }
              />
              <span className="slider-round"></span>
            </label>
          </div>

          <div className="settings-row" style={{ borderBottom: 'none' }}>
            <div className="settings-row-info">
              <h4>{t.currentPlanLabel}</h4>
              <p>
                {settingsDraft.subscription_plan || 'Free'} {t.planSuffix}
              </p>
            </div>
            <button
              type="button"
              className="free-plan-link"
              style={{ marginBottom: 0 }}
              onClick={() => {
                setIsSettingsOpen(false);
                setStep(5);
              }}
            >
              {settingsDraft.subscription_plan === 'Free' ? t.subscribe : t.changePlan}
            </button>
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginTop: '1.75rem',
              gap: '0.75rem',
            }}
          >
            <button
              type="button"
              onClick={handleResetDemo}
              style={{
                background: '#fee2e2',
                color: '#dc2626',
                border: 'none',
                padding: '0.75rem 1.2rem',
                borderRadius: '999px',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              {t.logOut}
            </button>

            <div className="btn-row" style={{ width: 'auto', marginTop: 0 }}>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setIsSettingsOpen(false)}
              >
                {t.cancel}
              </button>
              <button type="submit" className="btn-primary" style={{ width: 'auto' }}>
                {t.save}
              </button>
            </div>
          </div>
        </form>
      </div>
    );
  };

  // ==================== PAGE 1: LOGIN / SIGN UP ====================
  if (step === 1) {
    return (
      <AuthScreen
        onStartOnboarding={({ email, password }) => {
          // Akaun baharu -> simpan email & password 8-digit, terus ke Step 2 (Onboarding Nama)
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
            alert('Log masuk Admin berjaya! Paparan Admin Dashboard akan ditambah pada fasa seterusnya.');
            return;
          }
          // Akaun sedia ada -> muatkan profil Supabase & terus masuk ke Step 6 (Pilih Topik)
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
              onboarding_complete: true,
            },
            6
          );
        }}
      />
    );
  }

  // ==================== PAGE 2: NAME ====================
  if (step === 2) {
    return (
      <div className="onboarding-page">
        <div className="onboarding-topbar">
          <div className="brand-logo" style={{ marginBottom: 0 }}>
            CikguAI
          </div>
        </div>

        <div className="onboarding-center">
          <div className="step-indicator">Step 1 of 3</div>
          <h2>Welcome! What should we call you?</h2>
          <p className="helper">This is the name your AI tutor will use when talking to you.</p>

          <form className="onboarding-form" onSubmit={handleNameNext}>
            <div className="form-group">
              <input
                type="text"
                className="pill-input"
                placeholder="Type here"
                value={userData.username}
                onChange={(e) => setUserData({ ...userData, username: e.target.value })}
                autoFocus
              />
            </div>

            {error && <p className="error-text">{error}</p>}

            <div className="btn-row">
              <button type="button" className="btn-secondary" onClick={() => setStep(1)}>
                Back
              </button>
              <button type="submit" className="btn-primary">
                Continue
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  // ==================== PAGE 3: GRADE & PARENT EMAIL ====================
  if (step === 3) {
    const grades = [
      'Bridge & Lower Secondary (Age 12–15 / Std 6 – Form 3)',
      'Upper Secondary (Age 16–17 / Form 4–5 SPM)',
    ];
    return (
      <div className="onboarding-page">
        <div className="onboarding-topbar">
          <div className="brand-logo" style={{ marginBottom: 0 }}>
            CikguAI
          </div>
        </div>

        <div className="onboarding-center">
          <div className="step-indicator">Step 2 of 3</div>
          <h2>{userData.username}, what grade are you in?</h2>
          <p className="helper">This helps us teach you relevant to your knowledge.</p>

          <form className="onboarding-form" onSubmit={handleGradeNext}>
            <div className="option-list">
              {grades.map((grade) => (
                <button
                  type="button"
                  key={grade}
                  className={`option-pill ${userData.grade_level === grade ? 'selected' : ''}`}
                  onClick={() => setUserData({ ...userData, grade_level: grade })}
                >
                  {grade}
                </button>
              ))}
            </div>

            <div className="form-group">
              <label style={{ textAlign: 'center' }}>
                Parent Email (Optional — for 3-day study reminders)
              </label>
              <input
                type="email"
                className="pill-input"
                placeholder="parent@example.com"
                value={userData.parent_email}
                onChange={(e) => setUserData({ ...userData, parent_email: e.target.value })}
              />
            </div>

            {error && <p className="error-text">{error}</p>}

            <div className="btn-row">
              <button type="button" className="btn-secondary" onClick={() => setStep(2)}>
                Back
              </button>
              <button type="submit" className="btn-primary">
                Continue
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  // ==================== PAGE 4: LANGUAGE ====================
  if (step === 4) {
    const languages = ['Bahasa Melayu', 'English'];
    return (
      <div className="onboarding-page">
        <div className="onboarding-topbar">
          <div className="brand-logo" style={{ marginBottom: 0 }}>
            CikguAI
          </div>
        </div>

        <div className="onboarding-center">
          <div className="step-indicator">Step 3 of 3</div>
          <h2>What language would you speak in?</h2>
          <p className="helper">Pick the language you would like to speak to the whiteboard tutor.</p>

          <div className="option-list">
            {languages.map((langOption) => (
              <button
                type="button"
                key={langOption}
                className={`option-pill ${userData.preferred_language === langOption ? 'selected' : ''}`}
                onClick={() => setUserData({ ...userData, preferred_language: langOption })}
              >
                {langOption}
              </button>
            ))}
          </div>

          <div className="btn-row">
            <button type="button" className="btn-secondary" onClick={() => setStep(3)}>
              Back
            </button>
            <button type="button" className="btn-primary" onClick={handleLanguageFinish}>
              Continue
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ==================== PAGE 5: PRICING & DUMMY CHECKOUT ====================
  if (step === 5) {
    return (
      <div className="pricing-page">
        <div className="pricing-top-left">
          <button type="button" className="icon-btn" onClick={() => setStep(4)}>
            {t.back}
          </button>
        </div>

        <div className="pricing-center-content">
          <div className="pricing-header">
            <h1>{t.pricingTitle}</h1>
            <p>{t.pricingSub}</p>
          </div>

          <div className="pricing-grid">
            {/* WEEKLY */}
            <div className="price-card">
              <div className="plan-title">{t.weekly}</div>
              <div className="plan-price">
                RM9.90 <span>{t.perWeek}</span>
              </div>
              <span className="food-badge">🧋 One bubble tea</span>
              <ul className="perk-list">
                {t.perks.map((perk, idx) => (
                  <li key={idx}>{perk}</li>
                ))}
              </ul>
              <div className="plan-billing-bottom">{t.billedWeekly}</div>
              <button
                type="button"
                className="btn-pill"
                onClick={() => {
                  setCheckoutStep(1);
                  setCheckoutPlan({
                    name: 'Weekly',
                    price: 'RM 9.90',
                    period: lang === 'Bahasa Melayu' ? 'Setiap minggu' : 'Per week',
                    billing: lang === 'Bahasa Melayu' ? 'Dibilkan setiap minggu' : 'Billed weekly',
                  });
                }}
              >
                {t.goWeekly}
              </button>
            </div>

            {/* MONTHLY */}
            <div className="price-card">
              <div className="plan-title">{t.monthly}</div>
              <div className="plan-price">
                RM29.90 <span>{t.perMonth}</span>
              </div>
              <span className="food-badge">🍣 One sushi lunch sets</span>
              <ul className="perk-list">
                {t.perks.map((perk, idx) => (
                  <li key={idx}>{perk}</li>
                ))}
              </ul>
              <div className="plan-billing-bottom">{t.billedMonthly}</div>
              <button
                type="button"
                className="btn-pill"
                onClick={() => {
                  setCheckoutStep(1);
                  setCheckoutPlan({
                    name: 'Monthly',
                    price: 'RM 29.90',
                    period: lang === 'Bahasa Melayu' ? 'Setiap bulan' : 'Per month',
                    billing: lang === 'Bahasa Melayu' ? 'Dibilkan setiap bulan' : 'Billed monthly',
                  });
                }}
              >
                {t.goMonthly}
              </button>
            </div>

            {/* ANNUAL */}
            <div className="price-card best-deal">
              <div className="deal-badge">{t.bestDeal}</div>
              <div className="plan-title">{t.annual}</div>
              <div className="plan-price">
                RM199.90 <span>{t.perYear}</span>
              </div>
              <span className="food-badge">🍚 One lunch set per month</span>
              <ul className="perk-list">
                {t.perks.map((perk, idx) => (
                  <li key={idx}>{perk}</li>
                ))}
              </ul>
              <div className="plan-billing-bottom">
                <span className="save-tag">{t.save61}</span>
                {t.billedAnnually}
              </div>
              <button
                type="button"
                className="btn-pill"
                onClick={() => {
                  setCheckoutStep(1);
                  setCheckoutPlan({
                    name: 'Annual',
                    price: 'RM 199.90',
                    period: lang === 'Bahasa Melayu' ? 'Setiap tahun' : 'Per year',
                    billing: lang === 'Bahasa Melayu' ? 'Dibilkan setiap tahun' : 'Billed annually',
                  });
                }}
              >
                {t.goAnnual}
              </button>
            </div>

            {/* HUMAN TUTOR */}
            <div className="price-card muted-card">
              <div className="plan-title">{t.humanTutor}</div>
              <div className="plan-price strikethrough-main">RM250.00</div>
              <ul className="perk-list">
                {t.humanCons.map((con, idx) => (
                  <li key={idx}>{con}</li>
                ))}
              </ul>
              <button type="button" className="btn-pill-disabled" disabled>
                {t.dontDoThis}
              </button>
            </div>
          </div>

          <button type="button" className="free-plan-link" onClick={handleSelectFreePlan}>
            {t.continueFree}
          </button>
        </div>

        {/* PAPARAN CHECKOUT RESIT 2-LAJUR PENUH SKRIN */}
        {checkoutPlan && (
          <div
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 900,
              display: 'flex',
              flexWrap: 'wrap',
              background: '#ffffff',
              overflowY: 'auto',
            }}
          >
            {/* PANEL KIRI: RESIT RINGKAS */}
            <div
              style={{
                flex: '1 1 380px',
                background: 'linear-gradient(180deg, #f5f3ff 0%, #eff6ff 100%)',
                padding: '3rem 2.5rem',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
              }}
            >
              <div style={{ width: '100%', maxWidth: '360px' }}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.75rem',
                    marginBottom: '2.25rem',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => {
                      if (checkoutStep === 2) {
                        setCheckoutStep(1);
                      } else {
                        setCheckoutPlan(null);
                      }
                    }}
                    disabled={isProcessing}
                    style={{
                      background: 'none',
                      border: 'none',
                      fontSize: '1.25rem',
                      color: '#64748b',
                      cursor: 'pointer',
                      padding: '4px 8px',
                    }}
                  >
                    ←
                  </button>
                  <span className="brand-logo" style={{ marginBottom: 0, fontSize: '1.45rem' }}>
                    CikguAI
                  </span>
                </div>

                <div style={{ fontSize: '0.88rem', fontWeight: 600, color: '#475569', marginBottom: '0.35rem' }}>
                  {lang === 'Bahasa Melayu' ? 'Yuran langganan' : 'Subscription fee'}
                </div>

                <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem', marginBottom: '2rem' }}>
                  <span style={{ fontSize: '2.4rem', fontWeight: 800, color: '#0f172a' }}>
                    {checkoutPlan.price}
                  </span>
                  <span style={{ fontSize: '0.85rem', color: '#64748b' }}>
                    {checkoutPlan.period}
                  </span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', fontSize: '0.9rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: '#0f172a', fontWeight: 600 }}>
                    <span>CikguAI {checkoutPlan.name}</span>
                    <span>{checkoutPlan.price}</span>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748b' }}>
                    <span>{lang === 'Bahasa Melayu' ? 'Cukai (0%)' : 'Tax (0%)'}</span>
                    <span>RM 0.00</span>
                  </div>

                  <div
                    style={{
                      borderTop: '1px solid #cbd5e1',
                      paddingTop: '0.85rem',
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontWeight: 800,
                      fontSize: '1rem',
                      color: '#0f172a',
                    }}
                  >
                    <span>{lang === 'Bahasa Melayu' ? 'Jumlah' : 'Total'}</span>
                    <span>{checkoutPlan.price}</span>
                  </div>

                  <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
                    {checkoutPlan.billing}
                  </div>
                </div>
              </div>
            </div>

            {/* PANEL KANAN: BORANG 2 LANGKAH */}
            <div
              style={{
                flex: '1 1 420px',
                background: '#ffffff',
                padding: '3rem 2.5rem',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              <div style={{ width: '100%', maxWidth: '380px' }}>
                {checkoutStep === 1 ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      setCheckoutStep(2);
                    }}
                  >
                    <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#0f172a', marginBottom: '0.4rem' }}>
                      {lang === 'Bahasa Melayu' ? 'Sila masukkan butiran anda' : 'Please enter your details'}
                    </h3>
                    <p style={{ fontSize: '0.83rem', color: '#64748b', marginBottom: '1.5rem', lineHeight: 1.45 }}>
                      {lang === 'Bahasa Melayu'
                        ? 'Maklumat ini digunakan untuk menghantar resit dan mengaktifkan akaun pembelajaran anda.'
                        : 'We collect this information to issue your receipt and keep your account secure.'}
                    </p>

                    <div className="form-group">
                      <label>{lang === 'Bahasa Melayu' ? 'Alamat e-mel' : 'Email address'}</label>
                      <input
                        type="email"
                        className="input-field"
                        defaultValue={userData.email || 'pelajar@cikguai.my'}
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label>{lang === 'Bahasa Melayu' ? 'Negara' : 'Country'}</label>
                      <select className="input-field" defaultValue="Malaysia">
                        <option value="Malaysia">Malaysia</option>
                        <option value="Singapore">Singapore</option>
                        <option value="Brunei">Brunei</option>
                      </select>
                    </div>

                    <button type="submit" className="btn-pill" style={{ marginTop: '0.75rem', padding: '0.9rem' }}>
                      {lang === 'Bahasa Melayu' ? 'Teruskan »' : 'Continue »'}
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleConfirmDummyPayment}>
                    <div className="payment-tabs" style={{ marginTop: 0 }}>
                      <button
                        type="button"
                        className={`payment-tab ${paymentMethod === 'FPX' ? 'active' : ''}`}
                        onClick={() => setPaymentMethod('FPX')}
                      >
                        🏦 FPX Online Banking
                      </button>
                      <button
                        type="button"
                        className={`payment-tab ${paymentMethod === 'Card' ? 'active' : ''}`}
                        onClick={() => setPaymentMethod('Card')}
                      >
                        💳 Credit / Debit Card
                      </button>
                    </div>

                    {paymentMethod === 'FPX' ? (
                      <div className="form-group">
                        <label>{lang === 'Bahasa Melayu' ? 'Pilih Bank' : 'Select Bank'}</label>
                        <select className="input-field">
                          <option>Maybank2u</option>
                          <option>CIMB Clicks</option>
                          <option>Public Bank</option>
                          <option>RHB Now</option>
                          <option>Bank Islam</option>
                        </select>
                      </div>
                    ) : (
                      <>
                        <div className="form-group">
                          <label>{lang === 'Bahasa Melayu' ? 'Nombor kad' : 'Card number'}</label>
                          <input type="text" className="input-field" defaultValue="4242 •••• •••• 4242" required />
                        </div>
                        <div className="form-group">
                          <label>{lang === 'Bahasa Melayu' ? 'Nama pada kad' : 'Name on card'}</label>
                          <input
                            type="text"
                            className="input-field"
                            defaultValue={userData.username || 'Pelajar CikguAI'}
                            required
                          />
                        </div>
                        <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1rem' }}>
                          <div style={{ flex: 1 }}>
                            <label style={{ fontSize: '0.82rem', fontWeight: 600, display: 'block', marginBottom: '0.35rem' }}>
                              {lang === 'Bahasa Melayu' ? 'Tarikh luput' : 'Expiration date'}
                            </label>
                            <input type="text" className="input-field" defaultValue="08 / 29" required />
                          </div>
                          <div style={{ flex: 1 }}>
                            <label style={{ fontSize: '0.82rem', fontWeight: 600, display: 'block', marginBottom: '0.35rem' }}>
                              {lang === 'Bahasa Melayu' ? 'Kod keselamatan' : 'Security code'}
                            </label>
                            <input type="text" className="input-field" defaultValue="888" required />
                          </div>
                        </div>
                      </>
                    )}

                    <button
                      type="submit"
                      className="btn-pill"
                      disabled={isProcessing}
                      style={{ marginTop: '0.75rem', padding: '0.9rem' }}
                    >
                      {isProcessing
                        ? lang === 'Bahasa Melayu'
                          ? 'Memproses...'
                          : 'Processing...'
                        : lang === 'Bahasa Melayu'
                          ? 'Langgan sekarang'
                          : 'Subscribe now'}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ==================== PAGE 6: TOPIC SELECTION ====================
  if (step === 6) {
    const activeModeData = MODE_CONTENT[lang][learningMode];
    const activeSyllabus =
      curriculumKB[userData.grade_level] ||
      curriculumKB['Bridge & Lower Secondary (Age 12–15 / Std 6 – Form 3)'];

    const bmChips = Object.values(activeSyllabus.categories).flat().slice(0, 8);
    const handleStartTopic = (e) => {
      e.preventDefault();
      if (!topicInput.trim() && !attachedFileName && !attachedUrl.trim()) {
        setError('Please enter a topic, paste a question, or attach study material.');
        return;
      }
      const boardTitle = topicInput.trim() || attachedFileName || attachedUrl.trim();
      const cleanEmail = (userData?.email || '').toLowerCase().trim();

      if (boardTitle && !recentBoards.includes(boardTitle)) {
        const updatedBoards = [boardTitle, ...recentBoards];
        setRecentBoards(updatedBoards);
        localStorage.setItem(boardsStorageKey, JSON.stringify(updatedBoards));

        if (cleanEmail) {
          supabase
            .from('lesson_boards')
            .insert([
              {
                user_email: cleanEmail,
                title: boardTitle,
                learning_mode: learningMode,
              },
            ])
            .then(({ error }) => {
              if (error) console.error('Error saving board to Supabase:', error);
            });
        }
      }
      setError('');
      setStep(7);
    };

    const handleRenameBoard = (oldTitle, idx) => {
      const newTitle = window.prompt(
        lang === 'Bahasa Melayu' ? 'Tukar nama papan putih:' : 'Rename board:',
        oldTitle
      );
      if (!newTitle || !newTitle.trim() || newTitle.trim() === oldTitle) return;

      const cleanNewTitle = newTitle.trim();
      const cleanEmail = (userData?.email || '').toLowerCase().trim();

      setRecentBoards((prev) => {
        const updated = prev.map((item, i) => (i === idx ? cleanNewTitle : item));
        localStorage.setItem(boardsStorageKey, JSON.stringify(updated));
        return updated;
      });

      if (cleanEmail) {
        supabase
          .from('lesson_boards')
          .update({ title: cleanNewTitle })
          .eq('user_email', cleanEmail)
          .eq('title', oldTitle)
          .then(({ error }) => {
            if (error) console.error('Error renaming board in Supabase:', error);
          });
      }
    };
    const handleDeleteBoard = async (boardTitle, idx) => {
      const cleanEmail = (userData?.email || '').toLowerCase().trim();

      setRecentBoards((prev) => {
        const updated = prev.filter((_, i) => i !== idx);
        localStorage.setItem(boardsStorageKey, JSON.stringify(updated));
        return updated;
      });

      if (cleanEmail) {
        const { error } = await supabase
          .from('lesson_boards')
          .delete()
          .eq('user_email', cleanEmail)
          .eq('title', boardTitle);

        if (error) {
          console.error('Error deleting board from Supabase:', error);
        }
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
                setTopicInput('');
                setAttachedFileName('');
                setAttachedUrl('');
                setLearningMode('Topic');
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
              <p style={{ fontSize: '0.8rem', color: '#94a3b8', padding: '0.4rem 0.75rem' }}>
                {t.noBoards}
              </p>
            ) : (
              recentBoards.map((board, idx) => (
                <div
                  key={idx}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.35rem',
                  }}
                >
                  <button
                    type="button"
                    className="sidebar-recent-item"
                    style={{ flex: 1, marginBottom: 0 }}
                    title={board}
                    onClick={() => {
                      setTopicInput(board);
                      setIsSidebarOpen(false);
                    }}
                  >
                    {board}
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
                      color: '#64748b',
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
                    onClick={async (e) => {
                      e.stopPropagation();
                      const cleanEmail = (userData?.email || '').toLowerCase().trim();

                      setRecentBoards((prev) => {
                        const updated = prev.filter((_, i) => i !== idx);
                        localStorage.setItem(boardsStorageKey, JSON.stringify(updated));
                        return updated;
                      });

                      if (cleanEmail) {
                        const { error } = await supabase
                          .from('lesson_boards')
                          .delete()
                          .eq('user_email', cleanEmail)
                          .eq('title', board);

                        if (error) {
                          console.error('Error deleting board from Supabase:', error);
                        }
                      }
                    }}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#94a3b8',
                      cursor: 'pointer',
                      padding: '0.35rem 0.5rem',
                      fontSize: '0.85rem',
                      borderRadius: '6px',
                    }}
                  >
                    X
                  </button>
                </div>
              ))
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
            <div
              className="brand-logo"
              style={{ marginBottom: 0, cursor: 'pointer' }}
              onClick={() => setStep(6)}
            >
              CikguAI
            </div>
            <span
              title={t.learnHeading?.includes('Apa') ? `${stats.streak || 0} Hari Streak` : `${stats.streak || 0} Day Streak`}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                background: (stats.streak || 0) > 0 ? '#fff7ed' : '#f8fafc',
                color: (stats.streak || 0) > 0 ? '#c2410c' : '#64748b',
                border: `1px solid ${(stats.streak || 0) > 0 ? '#fdba74' : '#e2e8f0'}`,
                borderRadius: '999px',
                padding: '3px 10px',
                fontSize: '0.82rem',
                fontWeight: 700,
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
              onClick={() => setStep(5)}
            >
              {userData.subscription_plan && userData.subscription_plan !== 'Free'
                ? `${userData.subscription_plan} ${t.planSuffix}`
                : t.getPlan}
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
            {/* Cute Pastel Animal Profile Avatar + Dropdown Menu */}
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
                  boxShadow: '0 2px 6px rgba(15, 23, 42, 0.08)',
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
                    background: '#ffffff',
                    border: '1px solid #e2e8f0',
                    borderRadius: '18px',
                    boxShadow: '0 12px 28px rgba(15, 23, 42, 0.14)',
                    padding: '8px',
                    minWidth: '205px',
                    zIndex: 999,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '4px',
                  }}
                >
                  {/* Student Profile Header */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '8px 10px', borderBottom: '1px solid #f1f5f9', marginBottom: '2px' }}>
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
                      <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#0f172a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {userData?.username || 'Student'}
                      </div>
                      <div style={{ fontSize: '0.72rem', color: '#64748b', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {userData?.email || ''}
                      </div>
                    </div>
                  </div>

                  {/* Settings */}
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
                      borderRadius: '10px',
                      padding: '9px 12px',
                      fontSize: '0.84rem',
                      fontWeight: 600,
                      color: '#1e293b',
                      cursor: 'pointer',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = '#f8fafc')}
                    onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="12" cy="12" r="3" />
                      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
                    </svg>
                    <span>{lang === 'Bahasa Melayu' ? 'Tetapan' : 'Settings'}</span>
                  </button>

                  {/* Send Feedback */}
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
                      borderRadius: '10px',
                      padding: '9px 12px',
                      fontSize: '0.84rem',
                      fontWeight: 600,
                      color: '#1e293b',
                      cursor: 'pointer',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = '#f8fafc')}
                    onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                      <line x1="9" y1="9" x2="15" y2="9" />
                      <line x1="9" y1="13" x2="13" y2="13" />
                    </svg>
                    <span>{lang === 'Bahasa Melayu' ? 'Hantar Maklum Balas' : 'Send Feedback'}</span>
                  </button>

                  <div style={{ height: '1px', background: '#f1f5f9', margin: '2px 0' }} />

                  {/* Log Out */}
                  <button
                    type="button"
                    onClick={() => {
                      setShowProfileMenu(false);
                      handleResetDemo();
                      setStep(1);
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      width: '100%',
                      textAlign: 'left',
                      background: 'transparent',
                      border: 'none',
                      borderRadius: '10px',
                      padding: '9px 12px',
                      fontSize: '0.84rem',
                      fontWeight: 600,
                      color: '#ef4444',
                      cursor: 'pointer',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = '#fef2f2')}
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

          <form className="cikgu-prompt-card" onSubmit={handleStartTopic}>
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
                  style={{ fontSize: '0.88rem', padding: '0.6rem 0.85rem', flex: 1 }}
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
                      color: '#dc2626',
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
                  background: '#eff6ff',
                  border: '1px solid #bfdbfe',
                  color: '#1d4ed8',
                  borderRadius: '999px',
                  padding: '4px 12px',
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
                  title="Buang fail"
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: '#1d4ed8',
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
                <label className="cikgu-attach-pill">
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
                        console.error('Gagal memproses fail:', err);
                        setError('Gagal membaca fail gambar. Sila cuba fail lain.');
                      }
                    }}
                  />
                </label>

                <button
                  type="button"
                  className="cikgu-attach-pill"
                  onClick={() => setShowUrlInput(!showUrlInput)}
                >
                  {t.addUrl}
                </button>
              </div>

              <button
                type="submit"
                className={`cikgu-start-btn ${topicInput.trim() || attachedFileName || attachedUrl.trim() ? 'ready' : ''
                  }`}
              >
                {t.startBtn}
              </button>
            </div>
          </form>

          <div className="subject-chips-wrap" style={{ width: '100%' }}>
            <div className="subject-chips-title">
              {t.quickSuggestions} -{''}
              <span style={{ color: '#2563eb' }}>
                {lang === 'Bahasa Melayu' ? activeSyllabus.label_bm : activeSyllabus.label_en}
              </span>
            </div>
            <div className="subject-chips">
              {bmChips.map((chip) => (
                <button
                  type="button"
                  key={chip}
                  className="subject-chip"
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

        {renderSettingsModal()}
        {/* Star Rating & Feedback Modal (Page 6) */}
        {showFeedbackModal && (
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
            onClick={() => setShowFeedbackModal(false)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                background: '#ffffff',
                borderRadius: '24px',
                padding: '1.75rem',
                width: '100%',
                maxWidth: '400px',
                boxShadow: '0 20px 45px rgba(15, 23, 42, 0.18)',
                position: 'relative',
              }}
            >
              <button
                type="button"
                onClick={() => setShowFeedbackModal(false)}
                style={{
                  position: 'absolute',
                  top: '18px',
                  right: '18px',
                  background: 'none',
                  border: 'none',
                  fontSize: '1.1rem',
                  color: '#94a3b8',
                  cursor: 'pointer',
                }}
              >
                ✕
              </button>

              <h2 style={{ margin: '0 0 0.35rem 0', fontSize: '1.25rem', fontWeight: 800, color: '#0f172a' }}>
                {lang === 'Bahasa Melayu' ? 'Bagaimana pengalaman anda?' : 'How can we help?'}
              </h2>
              <p style={{ margin: '0 0 1.1rem 0', fontSize: '0.86rem', color: '#64748b' }}>
                {lang === 'Bahasa Melayu'
                  ? 'Nilaikan sesi CikguAI anda dan kongsi cadangan anda.'
                  : 'Rate your CikguAI experience and let us know what is on your mind.'}
              </p>

              {feedbackSentSuccess ? (
                <div
                  style={{
                    textAlign: 'center',
                    padding: '1.5rem 1rem',
                    background: '#f0fdf4',
                    borderRadius: '16px',
                    color: '#15803d',
                    fontWeight: 700,
                    fontSize: '0.92rem',
                  }}
                >
                  🎉 {lang === 'Bahasa Melayu' ? 'Terima kasih atas maklum balas anda!' : 'Thank you for your feedback!'}
                </div>
              ) : (
                <form onSubmit={handleSubmitFeedback}>
                  {/* 5 Clickable SVG Stars */}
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
                            transform: isSelected ? 'scale(1.12)' : 'scale(1)',
                            transition: 'transform 0.15s ease',
                          }}
                        >
                          <svg
                            width="32"
                            height="32"
                            viewBox="0 0 24 24"
                            fill={isSelected ? '#facc15' : '#e2e8f0'}
                            stroke={isSelected ? '#eab308' : '#cbd5e1'}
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
                    placeholder={
                      lang === 'Bahasa Melayu'
                        ? 'Terangkan cadangan, isu, atau maklum balas anda...'
                        : 'Describe your issue, question, or feedback...'
                    }
                    style={{
                      width: '100%',
                      borderRadius: '14px',
                      border: '1.5px solid #e2e8f0',
                      padding: '0.85rem',
                      fontSize: '0.86rem',
                      color: '#0f172a',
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
                        background: '#2563eb',
                        color: '#ffffff',
                        border: 'none',
                        borderRadius: '999px',
                        padding: '0.6rem 1.4rem',
                        fontSize: '0.86rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                        boxShadow: '0 4px 12px rgba(37, 99, 235, 0.25)',
                      }}
                    >
                      {feedbackSubmitting
                        ? lang === 'Bahasa Melayu' ? 'Menghantar...' : 'Submitting...'
                        : lang === 'Bahasa Melayu' ? 'Hantar' : 'Submit'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}

        {subscribedSuccessPlan && (
          <div className="modal-backdrop" style={{ zIndex: 950 }}>
            <div className="modal-card" style={{ textAlign: 'center', maxWidth: '400px' }}>
              <div
                style={{
                  width: '56px',
                  height: '56px',
                  borderRadius: '50%',
                  background: '#dcfce7',
                  color: '#16a34a',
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
              <div className="step-indicator" style={{ color: '#16a34a' }}>
                {lang === 'Bahasa Melayu' ? 'Langganan Berjaya' : 'Subscription Confirmed'}
              </div>
              <h2 style={{ marginBottom: '0.45rem' }}>
                CikguAI {subscribedSuccessPlan} {t.planSuffix}
              </h2>
              <p style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
                {lang === 'Bahasa Melayu'
                  ? 'Terima kasih! Pelan anda kini aktif dan semua ciri pembelajaran telah dibuka.'
                  : 'Thank you! Your plan is now active and all unlimited lessons are unlocked.'}
              </p>
              <button
                type="button"
                className="btn-primary"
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

  // ==================== PAGE 7: CHOOSE TUTOR CHARACTER ====================
  if (step === 7) {
    return (
      <div className="topic-workspace-page">
        <header className="topic-topbar">
          <div
            className="brand-logo"
            style={{ marginBottom: 0, cursor: 'pointer' }}
            onClick={() => setStep(6)}
          >
            CikguAI
          </div>

          <div className="nav-actions">
            <button
              type="button"
              className="plan-pill-badge"
              onClick={() => setStep(5)}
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
            {/* Cute Pastel Animal Profile Avatar + Dropdown Menu */}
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
                  boxShadow: '0 2px 6px rgba(15, 23, 42, 0.08)',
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
                    background: '#ffffff',
                    border: '1px solid #e2e8f0',
                    borderRadius: '18px',
                    boxShadow: '0 12px 28px rgba(15, 23, 42, 0.14)',
                    padding: '8px',
                    minWidth: '205px',
                    zIndex: 999,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '4px',
                  }}
                >
                  {/* Student Profile Header */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '8px 10px', borderBottom: '1px solid #f1f5f9', marginBottom: '2px' }}>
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
                      <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#0f172a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {userData?.username || 'Student'}
                      </div>
                      <div style={{ fontSize: '0.72rem', color: '#64748b', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {userData?.email || ''}
                      </div>
                    </div>
                  </div>

                  {/* Settings */}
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
                      borderRadius: '10px',
                      padding: '9px 12px',
                      fontSize: '0.84rem',
                      fontWeight: 600,
                      color: '#1e293b',
                      cursor: 'pointer',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = '#f8fafc')}
                    onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                  >
                    <span>⚙️</span>
                    <span>{lang === 'Bahasa Melayu' ? 'Tetapan' : 'Settings'}</span>
                  </button>

                  {/* Send Feedback */}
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
                      borderRadius: '10px',
                      padding: '9px 12px',
                      fontSize: '0.84rem',
                      fontWeight: 600,
                      color: '#1e293b',
                      cursor: 'pointer',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = '#f8fafc')}
                    onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                  >
                    <span>⭐</span>
                    <span>{lang === 'Bahasa Melayu' ? 'Hantar Maklum Balas' : 'Send Feedback'}</span>
                  </button>

                  <div style={{ height: '1px', background: '#f1f5f9', margin: '2px 0' }} />

                  {/* Log Out */}
                  <button
                    type="button"
                    onClick={() => {
                      setShowProfileMenu(false);
                      handleResetDemo();
                      setStep(1);
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      width: '100%',
                      textAlign: 'left',
                      background: 'transparent',
                      border: 'none',
                      borderRadius: '10px',
                      padding: '9px 12px',
                      fontSize: '0.84rem',
                      fontWeight: 600,
                      color: '#ef4444',
                      cursor: 'pointer',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = '#fef2f2')}
                    onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                  >
                    <span>🚪</span>
                    <span>{lang === 'Bahasa Melayu' ? 'Log Keluar' : 'Log out'}</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <div className="topic-center-wrapper" style={{ maxWidth: '640px' }}>
          <h1 style={{ fontSize: '2rem', fontWeight: 800, color: '#0f172a', marginBottom: '0.4rem' }}>
            {t.pickTutorTitle}
          </h1>
          <p style={{ color: '#64748b', marginBottom: '1.75rem' }}>
            {t.pickTutorSub}
          </p>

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
                  <circle cx="80" cy="82" r="64" fill="#eff6ff" />
                  <path
                    d="M36 146 C38 118, 56 112, 80 112 C104 112, 122 118, 124 146 Z"
                    fill="#ffffff"
                    stroke="#0f172a"
                    strokeWidth="3"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M64 113 Q80 124 96 113"
                    fill="none"
                    stroke="#0f172a"
                    strokeWidth="2.8"
                  />
                  <path
                    d="M62 114 L54 132 L66 135 L62 146"
                    fill="none"
                    stroke="#0f172a"
                    strokeWidth="2.6"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M98 114 L106 132 L94 135 L98 146"
                    fill="none"
                    stroke="#0f172a"
                    strokeWidth="2.6"
                    strokeLinejoin="round"
                  />
                  <g className="tutor-head-group">
                    <rect
                      x="71"
                      y="96"
                      width="18"
                      height="18"
                      rx="6"
                      fill="#ffffff"
                      stroke="#0f172a"
                      strokeWidth="3"
                    />
                    <circle cx="49" cy="73" r="6.5" fill="#ffffff" stroke="#0f172a" strokeWidth="3" />
                    <circle cx="111" cy="73" r="6.5" fill="#ffffff" stroke="#0f172a" strokeWidth="3" />
                    <path
                      d="M51 62 C51 44, 109 44, 109 62 L109 76 C109 94, 95 103, 80 103 C65 103, 51 94, 51 76 Z"
                      fill="#ffffff"
                      stroke="#0f172a"
                      strokeWidth="3"
                    />
                    <path
                      d="M49 64 C47 40, 66 28, 92 31 C111 33, 116 46, 111 63 C106 52, 92 50, 76 52 C62 54, 54 57, 49 64 Z"
                      fill="#0f172a"
                    />
                    <path
                      d="M61 61 Q67 58 72 61"
                      fill="none"
                      stroke="#0f172a"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    />
                    <path
                      d="M88 61 Q93 58 99 61"
                      fill="none"
                      stroke="#0f172a"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    />
                    <circle cx="67" cy="71" r="9.5" fill="#ffffff" stroke="#0f172a" strokeWidth="2.8" />
                    <circle cx="93" cy="71" r="9.5" fill="#ffffff" stroke="#0f172a" strokeWidth="2.8" />
                    <line x1="76.5" y1="71" x2="83.5" y2="71" stroke="#0f172a" strokeWidth="2.8" />
                    <circle className="tutor-eye" cx="67" cy="71" r="2.5" fill="#0f172a" />
                    <circle className="tutor-eye" cx="93" cy="71" r="2.5" fill="#0f172a" />
                    <path
                      d="M80 73 L78 80 L82 81"
                      fill="none"
                      stroke="#0f172a"
                      strokeWidth="2.3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      className="tutor-mouth-closed"
                      d="M74 89 Q80 93 86 89"
                      fill="none"
                      stroke="#0f172a"
                      strokeWidth="2.6"
                      strokeLinecap="round"
                    />
                    <g className="tutor-mouth-open">
                      <path
                        d="M73 87 L87 87 C87 94, 73 94, 73 87 Z"
                        fill="#0f172a"
                        stroke="#0f172a"
                        strokeWidth="1.5"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M76 91 Q80 89.5 84 91 C82 93, 78 93, 76 91 Z"
                        fill="#f472b6"
                      />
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
                  <circle cx="80" cy="82" r="64" fill="#eff6ff" />
                  <path
                    d="M42 66 C34 86, 30 112, 46 122 C56 128, 104 128, 114 122 C130 112, 126 86, 118 66 C115 36, 45 36, 42 66 Z"
                    fill="#0f172a"
                  />
                  <path
                    d="M40 146 C43 120, 60 113, 80 113 C100 113, 117 120, 120 146 Z"
                    fill="#ffffff"
                    stroke="#0f172a"
                    strokeWidth="3"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M64 114 L80 128 L96 114"
                    fill="none"
                    stroke="#0f172a"
                    strokeWidth="2.6"
                    strokeLinejoin="round"
                  />
                  <g className="tutor-head-group">
                    <rect
                      x="71"
                      y="96"
                      width="18"
                      height="18"
                      rx="6"
                      fill="#ffffff"
                      stroke="#0f172a"
                      strokeWidth="3"
                    />
                    <circle cx="49" cy="74" r="6" fill="#ffffff" stroke="#0f172a" strokeWidth="3" />
                    <circle cx="111" cy="74" r="6" fill="#ffffff" stroke="#0f172a" strokeWidth="3" />
                    <path
                      d="M52 62 C52 44, 108 44, 108 62 L108 77 C108 94, 94 103, 80 103 C66 103, 52 94, 52 77 Z"
                      fill="#ffffff"
                      stroke="#0f172a"
                      strokeWidth="3"
                    />
                    <path
                      d="M50 68 C50 42, 72 34, 80 44 C73 54, 62 62, 50 68 Z"
                      fill="#0f172a"
                    />
                    <path
                      d="M110 68 C110 42, 88 34, 80 44 C87 54, 98 62, 110 68 Z"
                      fill="#0f172a"
                    />
                    <path
                      d="M61 61 Q66 58 71 61"
                      fill="none"
                      stroke="#0f172a"
                      strokeWidth="2.8"
                      strokeLinecap="round"
                    />
                    <path
                      d="M89 61 Q94 58 99 61"
                      fill="none"
                      stroke="#0f172a"
                      strokeWidth="2.8"
                      strokeLinecap="round"
                    />
                    <ellipse className="tutor-eye-ruby" cx="66" cy="71" rx="2.8" ry="3.5" fill="#0f172a" />
                    <ellipse className="tutor-eye-ruby" cx="94" cy="71" rx="2.8" ry="3.5" fill="#0f172a" />
                    <path
                      d="M80 65 L80 78 Q83 80 85 77"
                      fill="none"
                      stroke="#0f172a"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    />
                    <path
                      className="tutor-mouth-closed"
                      d="M73 87 Q80 95 87 87"
                      fill="none"
                      stroke="#0f172a"
                      strokeWidth="2.8"
                      strokeLinecap="round"
                    />
                    <g className="tutor-mouth-open">
                      <path
                        d="M72 86 L88 86 C88 94.5, 72 94.5, 72 86 Z"
                        fill="#0f172a"
                        stroke="#0f172a"
                        strokeWidth="1.5"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M75.5 90.5 Q80 89 84.5 90.5 C82.5 93, 77.5 93, 75.5 90.5 Z"
                        fill="#f472b6"
                      />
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
            <button type="button" className="btn-secondary" onClick={() => setStep(6)}>
              {t.back}
            </button>
            <button
              type="button"
              className="btn-primary"
              onClick={() => {
                if ('speechSynthesis' in window) window.speechSynthesis.cancel();
                setSpeakingTutor(null);
                setLessonIntroPhase('welcome');
                updateAndSave({ preferred_tutor: selectedTutor }, 8);
              }}
            >
              {t.continue}
            </button>
          </div>
        </div>

        {renderSettingsModal()}
      </div>
    );
  }

  // ==================== PAGE 8: CIKGUAI LIVE LECTURE WHITEBOARD ====================
  const isBM = lang === 'Bahasa Melayu';
  const lessonTopic =
    topicInput.trim() ||
    attachedFileName ||
    attachedUrl.trim() ||
    (isBM ? 'Penjodoh Bilangan' : 'Penjodoh Bilangan');

  // FASA 1 (Wireframe Page 10): Welcome to your first CikguAI tutoring lesson!
  if (lessonIntroPhase === 'welcome') {
    return (
      <div
        style={{
          minHeight: '100vh',
          width: '100vw',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          background: '#f8fafc',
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

          <h2 style={{ fontSize: '1.55rem', fontWeight: 800, color: '#0f172a', marginBottom: '0.45rem', lineHeight: 1.3 }}>
            {isBM
              ? 'Selamat datang ke kelas pertama CikguAI anda!'
              : 'Welcome to your first CikguAI tutoring lesson!'}
          </h2>
          <p style={{ color: '#64748b', fontSize: '0.95rem', marginBottom: '1.75rem' }}>
            {isBM ? 'Mari kita buat persediaan ringkas' : "Let's quickly set you up"}
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem', textAlign: 'left', marginBottom: '2rem' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.9rem',
                padding: '1rem 1.15rem',
                borderRadius: '18px',
                border: '1.5px solid #e2e8f0',
                background: '#ffffff',
              }}
            >
              <span style={{ fontSize: '1.5rem' }}>🔊</span>
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.95rem', color: '#0f172a' }}>
                  {isBM ? 'Hidupkan bunyi anda' : 'Turn your volume on'}
                </div>
                <div style={{ fontSize: '0.83rem', color: '#64748b' }}>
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
                borderRadius: '18px',
                border: '1.5px solid #e2e8f0',
                background: '#ffffff',
              }}
            >
              <span style={{ fontSize: '1.5rem' }}>💬</span>
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.95rem', color: '#0f172a' }}>
                  {isBM ? 'Tanya soalan bila-bila masa' : 'Ask questions anytime'}
                </div>
                <div style={{ fontSize: '0.83rem', color: '#64748b' }}>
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
            style={{ width: '100%' }}
            onClick={() => setLessonIntroPhase('volume')}
          >
            {isBM ? 'Jom Mula' : "Let's Start"}
          </button>
        </div>
      </div>
    );
  }

  // FASA 2 (Wireframe Page 11): Turn your volume on -> Done
  if (lessonIntroPhase === 'volume') {
    return (
      <div
        style={{
          minHeight: '100vh',
          width: '100vw',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          background: '#f8fafc',
          padding: '1.5rem',
          boxSizing: 'border-box',
        }}
      >
        <div
          style={{
            width: '100%',
            maxWidth: '410px',
            background: '#ffffff',
            border: '2px solid #0f172a',
            borderRadius: '28px',
            padding: '2rem 1.75rem',
            textAlign: 'center',
            boxShadow: '0 16px 40px rgba(15, 23, 42, 0.08)',
          }}
        >
          <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0f172a', margin: '0 0 0.4rem' }}>
            {isBM ? 'Hidupkan bunyi anda' : 'Turn your volume on'}
          </h3>
          <p style={{ fontSize: '0.88rem', color: '#64748b', margin: '0 0 1.75rem' }}>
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
                border: '1.5px solid #cbd5e1',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.5rem',
                color: '#94a3b8',
              }}
            >
              🔇
            </div>
            <span style={{ fontSize: '1.5rem', fontWeight: 800, color: '#0f172a' }}>→</span>
            <div
              style={{
                width: '56px',
                height: '56px',
                borderRadius: '50%',
                border: '1.5px solid #0f172a',
                background: '#eff6ff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.5rem',
              }}
            >
              🔊
            </div>
          </div>

          <button
            type="button"
            className="btn-primary"
            style={{ width: '100%' }}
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

  // Penjana Skrip Kuliah Dinamik Mengikut Topik yang Dipilih Pengguna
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
            highlight: true,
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
            circleWord: true,
            circleOffset: { x: 48, w: 120 },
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
            highlight: true,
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
            circleWord: true,
            circleOffset: { x: 48, w: 120 },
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
          highlight: true,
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
          circleWord: true,
          circleOffset: { x: 185, w: 145 },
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
          highlight: true,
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
          circleWord: true,
          circleOffset: { x: 175, w: 145 },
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

  const pickTutorVoice = (tutorName, isBM) => {
    if (!('speechSynthesis' in window)) return null;
    const voices = window.speechSynthesis.getVoices();
    if (!voices || voices.length === 0) return null;

    const targetLang = isBM ? 'ms' : 'en';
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
    const speakAndWait = async (text) => {
      setCurrentSubtitle(text);
      if (isMuted || !text) return;

      if (window.currentTutorAudio) {
        window.currentTutorAudio.pause();
        window.currentTutorAudio.src = '';
        window.currentTutorAudio = null;
      }
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }

      setSpeakingTutor(selectedTutor);
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 12000);

        const res = await fetch('http://localhost:8000/api/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            text,
            tutor: selectedTutor,
            language: userData.preferred_language,
            speed: userData.speech_speed || 1.0,
          }),
        });
        clearTimeout(timeoutId);

        if (!res.ok) throw new Error('TTS server error');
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
        // Elakkan suara robot pelayar bercampur ketika rangkaian tergendala seketika
        setSpeakingTutor(null);
      }
    };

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
      // Sandaran Web Speech API (speechSynthesis) dengan suara & kelajuan berbeza bagi Marcel vs Ruby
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

    // ==================== LANGKAH 1: ALUAN + TAJUK & PETA MINDA ====================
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

    // ==================== LANGKAH 2: FORMULA / PENERANGAN + SEMAKAN VISUAL ====================
    if (lessonData.formula_or_rule) {
      const hasReview = !isFirst && lessonData.is_correct !== null && lessonData.is_correct !== undefined;
      const isAnswerCorrect = lessonData.is_correct === true || lessonData.is_correct === 'true';

      if (hasReview) {
        const reviewLines = Math.max(1, Math.ceil(lessonData.formula_or_rule.length / 46));
        const boxH = reviewLines * 26 + 22;

        // Kotak latar belakang lembut (hijau jika betul, oren jika salah)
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

        // Simbol ✓ atau ✗ di penjuru kiri kotak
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

    // ==================== LANGKAH 3: CONTOH + BULATAN MERAH ====================
    if (lessonData.example_text) {
      const writeExample = async () => {
        const isMcqQuestion = Array.isArray(lessonData.mcq_options) && lessonData.mcq_options.length > 0;

        // Lukis tajuk "Soalan 1" / "Question 1" bergaris bawah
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
          const fullText = lessonData.example_text;
          const matchIndex = fullText.toLowerCase().indexOf(target.toLowerCase());

          if (matchIndex !== -1) {
            // Cari shape teks example_text yang baru dilukis pada kedudukan startX, currentY
            const allShapes = ed.getCurrentPageShapes();
            const textShape = [...allShapes]
              .reverse()
              .find((s) => s.type === 'text' && Math.abs(s.x - startX) < 10 && Math.abs(s.y - currentY) < 10);

            const bounds = textShape ? ed.getShapePageBounds(textShape.id) : null;
            const totalRenderedWidth = bounds ? bounds.width : 480;
            const totalRenderedHeight = bounds ? bounds.height : 36;

            // Pecahkan teks kepada baris mengikut nisbah lebar sebenar Tldraw
            const words = fullText.split(' ');
            const lines = [];
            let currentLine = '';
            const maxCharsPerLine = Math.max(25, Math.floor(fullText.length / Math.max(1, Math.round(totalRenderedHeight / 34))));

            for (const w of words) {
              if ((currentLine + ' ' + w).trim().length > maxCharsPerLine && currentLine) {
                lines.push(currentLine);
                currentLine = w;
              } else {
                currentLine = (currentLine + ' ' + w).trim();
              }
            }
            if (currentLine) lines.push(currentLine);

            // Cari di baris mana target_word berada
            let charCount = 0;
            let lineIdx = 0;
            let textBeforeTarget = '';
            for (let i = 0; i < lines.length; i++) {
              const lineStart = fullText.indexOf(lines[i], charCount);
              const lineEnd = lineStart + lines[i].length;
              if (matchIndex >= lineStart && matchIndex < lineEnd) {
                lineIdx = i;
                textBeforeTarget = lines[i].slice(0, matchIndex - lineStart);
                break;
              }
              charCount = lineEnd;
            }

            const lineStr = lines[lineIdx] || fullText;
            const actualLineWidth = Math.min(totalRenderedWidth, lineStr.length * 10.2);
            const beforeRatio = lineStr.length > 0 ? textBeforeTarget.length / lineStr.length : 0;
            const targetRatio = lineStr.length > 0 ? target.length / lineStr.length : 0.2;

            const lineHeight = totalRenderedHeight / Math.max(1, lines.length);
            const circleX = startX + beforeRatio * actualLineWidth - 6;
            const circleY = currentY + lineIdx * lineHeight;
            const circleW = Math.max(44, targetRatio * actualLineWidth + 14);

            ed.createShape({
              type: 'geo',
              x: circleX,
              y: circleY,
              props: {
                geo: 'ellipse',
                w: circleW,
                h: Math.max(34, lineHeight),
                color: 'red',
                fill: 'none',
                dash: 'draw',
                size: 's',
              },
            });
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
    // ==================== LANGKAH 3B: PILIHAN JAWAPAN A, B, C, D ====================
    const rawMcq = lessonData.mcq_options;
    const options = Array.isArray(rawMcq)
      ? rawMcq.filter(Boolean).slice(0, 4)
      : rawMcq && typeof rawMcq === 'object'
        ? Object.entries(rawMcq).map(([k, v]) => `${k}. ${v}`).slice(0, 4)
        : [];

    // Potong 2 jawapan salah (50:50) pada kotak soalan semasa jika pelajar meminta klu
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
    } if (options.length > 0) {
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

    // ==================== LANGKAH 4: GAMBAR ILUSTRASI ====================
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

    // ==================== LANGKAH 5: RUMUSAN / TIP BIRU ====================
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

    // ==================== LANGKAH 6: SOALAN LATIHAN ====================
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
  const studentCallName =
    (userData.username || '').trim() ||
    (userData.email ? userData.email.split('@')[0] : isBM ? 'Pelajar' : 'Student');
  const runWhiteboardSequence = async (editorInstance) => {
    const ed = editorInstance || boardEditor;
    if (!ed || isWritingRef.current) return;
    if (isDailyLimitReached) {
      alert(
        isBM
          ? 'Had pembelajaran percuma 60 minit untuk hari ini telah tamat. Naik taraf ke Pelan yang lain untuk akses tanpa had, atau kembali esok!'
          : 'Your 60-minute free daily learning limit has been reached. Upgrade to other Plan for unlimited access, or come back tomorrow!'
      );
      setStep(5);
      return;
    }
    isWritingRef.current = true;

    try {
      const existingIds = Array.from(ed.getCurrentPageShapeIds());
      if (existingIds.length > 0) ed.deleteShapes(existingIds);
      setBoardTurnCount(0);
      questionNumRef.current = 1;
      setHasActiveMcq(false);
      recordStudyProgress();

      setCurrentSubtitle(
        isBM
          ? `Cikgu ${selectedTutor} sedang menyediakan nota ${lessonTopic}...`
          : `Tutor ${selectedTutor} is preparing notes for ${lessonTopic}...`
      );

      try {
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
        const aiData = result.data;
        const firstMcq =
          Array.isArray(aiData.mcq_options) && aiData.mcq_options.length > 0
            ? ` | Pilihan MCQ: ${aiData.mcq_options.join(' | ')}`
            : '';

        setChatHistory([
          {
            sender: 'tutor',
            text: `[Sudah ditulis di papan: ${aiData.example_text}${firstMcq} | ${aiData.meaning_or_takeaway}] ${aiData.tutor_speech} ${aiData.follow_up_question || ''}`,
          },
        ]);

        await renderLessonToBoard(ed, aiData, 90, 80, true, 1);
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
        isBM ? 'Had pembelajran percuma 60 minit untuk hari ini telah tamat. Naik taraf ke Pelan lain untuk akses tanpa had, atau kembali esok!'
          : 'Your 60-minute free daily learning limit has been reached. Upgrade to other Plan for unlimited access, or come back tomorrow!'
      );
      setStep(5);
      return;
    }
    // Check every valid message updates last_active_at & resets inactivity_notified to false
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
            ? '💡 Minta Klu (50:50)'
            : '💡 50:50 Hint'
          : isBM
            ? `Jawapan: "${reply}"`
            : `Your turn: "${reply}"`,
        size: 's',
        color: 'blue',
        maxWidth: 480,
      });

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
      setChatHistory([
        ...updatedHistory,
        {
          sender: 'tutor',
          text: `[Sudah ditulis di papan: ${aiData.example_text} | ${aiData.meaning_or_takeaway}] ${aiData.tutor_speech} ${aiData.follow_up_question || ''}`,
        },
      ]);

      await renderLessonToBoard(boardEditor, aiData, nextX, nextY, false, nextTurn + 1);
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

    // Jika sedang mendengar -> pengguna tekan butang STOP -> hentikan rakaman & hantar teks
    if (isListening && recognitionRef.current) {
      manualStopRef.current = true;
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    // Hentikan audio cikgu supaya tidak mengganggu mikrofon
    if (window.currentTutorAudio) {
      window.currentTutorAudio.pause();
      window.currentTutorAudio = null;
    }
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    setSpeakingTutor(null);

    const recognition = new SpeechRecognition();
    recognition.lang = userData.preferred_language === 'Bahasa Melayu' ? 'ms-MY' : 'en-US';
    recognition.interimResults = true;
    recognition.continuous = true; // Terus mendengar sehingga butang Stop ditekan

    spokenTextRef.current = studentReply ? studentReply.trim() + ' ' : '';
    manualStopRef.current = false;

    recognition.onstart = () => {
      setIsListening(true);
      setCurrentSubtitle(
        isBM
          ? '🎙️ Sedang mendengar... Tekan butang Stop (⏹️) untuk hantar'
          : '🎙️ Listening... Press Stop (⏹️) to send'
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
      // Hantar HANYA apabila pengguna menekan butang Stop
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

  // Wire continue lesson button
  const handleContinueLesson = async () => {
    if (!boardEditor || isWritingRef.current) return;
    isWritingRef.current = true;

    const nextTurn = boardTurnCount + 1;
    setBoardTurnCount(nextTurn);
    const nextX = 90 + nextTurn * 560;
    const nextY = 80;

    try {
      if (isFollowingTutor) {
        boardEditor.centerOnPoint({ x: nextX + 240, y: nextY + 230 }, { animation: { duration: 450 } });
        await new Promise((r) => setTimeout(r, 460));
      }

      setCurrentSubtitle(
        isBM
          ? `Cikgu ${selectedTutor} sedang menyambung subtopik seterusnya...`
          : `Tutor ${selectedTutor} is moving to the next sub-topic...`
      );

      const continuePrompt = isBM
        ? `Teruskan pengajaran ke subtopik atau tahap seterusnya bagi "${lessonTopic}" dengan satu konsep baharu, satu contoh ayat, dan satu soalan latihan.`
        : `Continue teaching the next sub-topic or level for "${lessonTopic}" with a new concept, an example, and a practice question.`;

      const studentCallName =
        (userData.username || '').trim() ||
        (userData.email ? userData.email.split('@')[0] : isBM ? 'Pelajar' : 'Student');

      const updatedHistory = [...chatHistory, { sender: 'student', text: `[Continue lesson]` }];
      const result = await generateWhiteboardLesson({
        userMessage: `${continuePrompt}\n[Arahan wajib: Panggil nama "${studentCallName}" dalam tutor_speech dan follow_up_question—jangan guna perkataan generik "pelajar".]`,
        chatHistory: updatedHistory,
        username: studentCallName,
        gradeLevel: userData.grade_level,
        preferredLanguage: userData.preferred_language,
        learningMode,
        tutorName: selectedTutor,
        lessonTopic,
      });
      const aiData = result.data;
      const mcqSummary =
        Array.isArray(aiData.mcq_options) && aiData.mcq_options.length > 0
          ? ` | Pilihan MCQ: ${aiData.mcq_options.join(' | ')}`
          : '';

      setChatHistory([
        ...updatedHistory,
        {
          sender: 'tutor',
          text: `[Sudah ditulis di papan: ${aiData.example_text}${mcqSummary} | ${aiData.meaning_or_takeaway}] ${aiData.tutor_speech} ${aiData.follow_up_question || ''}`,
        },
      ]);

      await renderLessonToBoard(boardEditor, aiData, nextX, nextY, false, nextTurn + 1);
    } catch (err) {
      console.error('Continue lesson error:', err);
    } finally {
      isWritingRef.current = false;
    }
  };

  // FASA 3 (Wireframe Page 12): Kanvas Papan Putih Utama CikguAI
  return (
    <div
      className="cikguai-board-wrapper"
      style={{ position: 'relative', width: '100vw', height: '100vh', overflow: 'hidden' }}
    >
      <Tldraw
        onMount={(editor) => {
          setBoardEditor(editor);
          if (!hasStartedWriting) {
            setHasStartedWriting(true);
            runWhiteboardSequence(editor);
          }
        }}
      />

      {penPos && (
        <div
          className="cikguai-writing-pen"
          style={{ left: `${penPos.x}px`, top: `${penPos.y}px` }}
        >
          ✏️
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
          onClick={() => {
            if (window.currentTutorAudio) window.currentTutorAudio.pause();
            setSpeakingTutor(null);
            setStep(6);
          }}
        >
          ←
        </button>
      </div>
      {/* Star Rating & Feedback Modal */}
      {showFeedbackModal && (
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
          onClick={() => setShowFeedbackModal(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: '#ffffff',
              borderRadius: '24px',
              padding: '1.75rem',
              width: '100%',
              maxWidth: '400px',
              boxShadow: '0 20px 45px rgba(15, 23, 42, 0.18)',
              position: 'relative',
            }}
          >
            <button
              type="button"
              onClick={() => setShowFeedbackModal(false)}
              style={{
                position: 'absolute',
                top: '18px',
                right: '18px',
                background: 'none',
                border: 'none',
                fontSize: '1.1rem',
                color: '#94a3b8',
                cursor: 'pointer',
              }}
            >
              ✕
            </button>

            <h2 style={{ margin: '0 0 0.35rem 0', fontSize: '1.25rem', fontWeight: 800, color: '#0f172a' }}>
              {isBM ? 'Bagaimana pengalaman anda?' : 'How can we help?'}
            </h2>
            <p style={{ margin: '0 0 1.1rem 0', fontSize: '0.86rem', color: '#64748b' }}>
              {isBM
                ? 'Nilaikan sesi CikguAI anda dan kongsi cadangan anda.'
                : 'Rate your CikguAI experience and let us know what is on your mind.'}
            </p>

            {feedbackSentSuccess ? (
              <div
                style={{
                  textAlign: 'center',
                  padding: '1.5rem 1rem',
                  background: '#f0fdf4',
                  borderRadius: '16px',
                  color: '#15803d',
                  fontWeight: 700,
                  fontSize: '0.92rem',
                }}
              >
                🎉 {isBM ? 'Terima kasih atas maklum balas anda!' : 'Thank you for your feedback!'}
              </div>
            ) : (
              <form onSubmit={handleSubmitFeedback}>
                {/* 5 Clickable Stars */}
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
                          transform: isSelected ? 'scale(1.12)' : 'scale(1)',
                          transition: 'transform 0.15s ease',
                        }}
                      >
                        <svg
                          width="32"
                          height="32"
                          viewBox="0 0 24 24"
                          fill={isSelected ? '#facc15' : '#e2e8f0'}
                          stroke={isSelected ? '#eab308' : '#cbd5e1'}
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
                  placeholder={
                    isBM
                      ? 'Terangkan cadangan, isu, atau maklum balas anda...'
                      : 'Describe your issue, question, or feedback...'
                  }
                  style={{
                    width: '100%',
                    borderRadius: '14px',
                    border: '1.5px solid #e2e8f0',
                    padding: '0.85rem',
                    fontSize: '0.86rem',
                    color: '#0f172a',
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
                      background: '#2563eb',
                      color: '#ffffff',
                      border: 'none',
                      borderRadius: '999px',
                      padding: '0.6rem 1.4rem',
                      fontSize: '0.86rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                      boxShadow: '0 4px 12px rgba(37, 99, 235, 0.25)',
                    }}
                  >
                    {feedbackSubmitting
                      ? isBM ? 'Menghantar...' : 'Submitting...'
                      : isBM ? 'Hantar' : 'Submit'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
      {/* Bucu Kanan Atas: Simpan Nota, Ulang Kuliah, Bahasa, Tetapan */}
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
            onClick={() => setStep(5)}
            title={isBM ? 'Had percuma 60 minit sehari — Klik untuk naik taraf' : 'Free 60 min/day limit — Click to upgrade'}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              padding: '6px 12px',
              borderRadius: '999px',
              border: `1px solid ${remainingFreeSeconds <= 600 ? '#fdba74' : '#bfdbfe'}`,
              background: remainingFreeSeconds <= 600 ? '#fff7ed' : '#eff6ff',
              color: remainingFreeSeconds <= 600 ? '#c2410c' : '#1d4ed8',
              fontSize: '0.8rem',
              fontWeight: 700,
              cursor: 'pointer',
              marginRight: '8px',
              whiteSpace: 'nowrap',
            }}
          >
            <span>⏳</span>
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
                background: '#ffffff',
                border: '1px solid #e2e8f0',
                borderRadius: '12px',
                boxShadow: '0 8px 20px rgba(15, 23, 42, 0.12)',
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
                  color: '#1e293b',
                  cursor: 'pointer',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.background = '#f1f5f9')}
                onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
              >
                <span>🖼️</span>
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
                  color: sessionNotes.length === 0 ? '#94a3b8' : '#1d4ed8',
                  cursor: sessionNotes.length === 0 ? 'not-allowed' : 'pointer',
                }}
                onMouseEnter={(e) => {
                  if (sessionNotes.length > 0) e.currentTarget.style.background = '#eff6ff';
                }}
                onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
              >
                <span>📄</span>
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
            if (!boardEditor) return;
            if (window.currentTutorAudio) window.currentTutorAudio.pause();
            if ('speechSynthesis' in window) window.speechSynthesis.cancel();
            setSpeakingTutor(null);
            isWritingRef.current = false;
            runWhiteboardSequence(boardEditor);
          }}
        >
          ↻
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
        {/* Cute Pastel Animal Profile Avatar + Dropdown Menu */}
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
              boxShadow: '0 2px 6px rgba(15, 23, 42, 0.08)',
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
                background: '#ffffff',
                border: '1px solid #e2e8f0',
                borderRadius: '18px',
                boxShadow: '0 12px 28px rgba(15, 23, 42, 0.14)',
                padding: '8px',
                minWidth: '205px',
                zIndex: 999,
                display: 'flex',
                flexDirection: 'column',
                gap: '4px',
              }}
            >
              {/* Student Profile Header */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '8px 10px', borderBottom: '1px solid #f1f5f9', marginBottom: '2px' }}>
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
                  <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#0f172a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {userData?.username || 'Student'}
                  </div>
                  <div style={{ fontSize: '0.72rem', color: '#64748b', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {userData?.email || ''}
                  </div>
                </div>
              </div>

              {/* Settings */}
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
                  borderRadius: '10px',
                  padding: '9px 12px',
                  fontSize: '0.84rem',
                  fontWeight: 600,
                  color: '#1e293b',
                  cursor: 'pointer',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.background = '#f8fafc')}
                onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
              >
                <span>⚙️</span>
                <span>{isBM ? 'Tetapan' : 'Settings'}</span>
              </button>

              {/* Send Feedback */}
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
                  borderRadius: '10px',
                  padding: '9px 12px',
                  fontSize: '0.84rem',
                  fontWeight: 600,
                  color: '#1e293b',
                  cursor: 'pointer',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.background = '#f8fafc')}
                onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
              >
                <span>⭐</span>
                <span>{isBM ? 'Hantar Maklum Balas' : 'Send Feedback'}</span>
              </button>

              <div style={{ height: '1px', background: '#f1f5f9', margin: '2px 0' }} />

              {/* Log Out */}
              <button
                type="button"
                onClick={() => {
                  setShowProfileMenu(false);
                  handleResetDemo();
                  setStep(1);
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  width: '100%',
                  textAlign: 'left',
                  background: 'transparent',
                  border: 'none',
                  borderRadius: '10px',
                  padding: '9px 12px',
                  fontSize: '0.84rem',
                  fontWeight: 600,
                  color: '#ef4444',
                  cursor: 'pointer',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.background = '#fef2f2')}
                onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
              >
                <span>🚪</span>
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
            background: '#ffffff',
            borderRadius: '20px',
            padding: '1rem',
            boxShadow: '0 12px 32px rgba(15, 23, 42, 0.12)',
            border: '1.5px solid #cbd5e1',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.75rem',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <strong style={{ fontSize: '0.85rem', color: '#0f172a' }}>
              {isBM ? 'Transkrip Cikgu' : 'Tutor Transcript'}
            </strong>
            <button
              type="button"
              onClick={() => setShowTranscript(false)}
              style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: '#64748b' }}
            >
              ✕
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
              {subtitleText || (isBM ? 'Menunggu penerangan Cikgu..' : 'Waiting for tutor explanation...')}
            </p>
          )}
        </div>
      )}

      {/* Tengah Bawah: Subtitle */}
      {currentSubtitle && (
        <div
          style={{
            position: 'fixed',
            bottom: '12px',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 40,
            maxWidth: '540px',
            width: '85%',
            textAlign: 'center',
            pointerEvents: 'none',
          }}
        >
          <span
            style={{
              display: 'inline-block',
              fontSize: '0.88rem',
              fontWeight: 800,
              color: '#0f172a',
              background: '#ffffff',
              border: '1.5px solid #cbd5e1',
              boxShadow: '0 6px 20px rgba(15, 23, 42, 0.08)',
              padding: '0.55rem 1.25rem',
              borderRadius: '18px',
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
        {/* Kiri Bawah: Avatar Bulat + Kapsul Kawalan */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
          <div
            onClick={() => setStep(7)}
            title={isBM ? 'Tukar Tutor' : 'Switch Tutor'}
            style={{
              width: '46px',
              height: '46px',
              borderRadius: '50%',
              background: '#ffffff',
              border: speakingTutor === selectedTutor ? '2.5px solid #2563eb' : '2px solid #0f172a',
              boxShadow: '0 4px 14px rgba(15, 23, 42, 0.08)',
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
            {/* Butang Follow Me */}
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
                background: isFollowingTutor ? '#eff6ff' : 'transparent',
                color: isFollowingTutor ? '#2563eb' : '#475569',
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
              style={{ fontWeight: 800 }}
              onClick={() => setShowTranscript((prev) => !prev)}
            >
              •••
            </button>
            <button
              type="button"
              className="cikguai-circle-btn"
              title={isBM ? 'Jeda / Main' : 'Pause / Play'}
              onClick={() => {
                if (window.currentTutorAudio) {
                  if (window.currentTutorAudio.paused) {
                    window.currentTutorAudio.play();
                    setSpeakingTutor(selectedTutor);
                  } else {
                    window.currentTutorAudio.pause();
                    setSpeakingTutor(null);
                  }
                }
              }}
            >
              {speakingTutor === selectedTutor ? '❚❚' : '▶'}
            </button>
            <button
              type="button"
              className="cikguai-circle-btn"
              title={isBM ? 'Bisu Suara' : 'Mute'}
              onClick={() => {
                setIsMuted((m) => !m);
                if (window.currentTutorAudio) window.currentTutorAudio.pause();
              }}
            >
              {isMuted ? '🔇' : '🔊'}
            </button>
          </div>
        </div>

        {/* Kanan Bawah: Cip + (Mikrofon + Kotak Mesej) */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '8px', flexShrink: 0 }}>
          {/* Quick-Reply Suggestion Chips */}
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
                    background: '#ffffff',
                    border: '1px solid #cbd5e1',
                    borderRadius: '999px',
                    padding: '6px 14px',
                    fontSize: '0.82rem',
                    fontWeight: 500,
                    color: '#334155',
                    cursor: 'pointer',
                    boxShadow: '0 2px 6px rgba(15, 23, 42, 0.06)',
                    transition: 'all 0.15s ease',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = '#f1f5f9';
                    e.currentTarget.style.borderColor = '#94a3b8';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = '#ffffff';
                    e.currentTarget.style.borderColor = '#cbd5e1';
                  }}
                >
                  {chipText}
                </button>
              ))}
            </div>
          )}

          {/* Baris Bawah: Mikrofon di sebelah kiri kotak input */}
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
                fontSize: '1.05rem',
                background: isListening ? '#fee2e2' : '#ffffff',
                border: isListening ? '2px solid #ef4444' : undefined,
                boxShadow: isListening ? '0 0 0 4px rgba(239, 68, 68, 0.2)' : undefined,
                transition: 'all 0.2s ease',
              }}
              title={
                isListening
                  ? isBM ? 'Berhenti mendengar' : 'Stop listening'
                  : isBM ? 'Tekan untuk bercakap' : 'Click to speak'
              }
            >
              {isListening ? '🔴' : '🎙️'}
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
                  color: '#0f172a',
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
                    background: '#fef9c3',
                    color: '#854d0e',
                    border: '1px solid #fde047',
                    borderRadius: '999px',
                    padding: '4px 10px',
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                  }}
                >
                  💡 {isBM ? 'Klu' : 'Hint'}
                </button>
              )}
              <button
                type="submit"
                className="cikguai-circle-btn"
                style={{
                  background: '#0f172a',
                  color: '#ffffff',
                  width: '32px',
                  height: '32px',
                  fontWeight: 700,
                }}
                title={isBM ? 'Hantar' : 'Send'}
              >
                →
              </button>
            </form>
          </div>
        </div>
      </div>

      {renderSettingsModal()}
    </div>
  );
}
