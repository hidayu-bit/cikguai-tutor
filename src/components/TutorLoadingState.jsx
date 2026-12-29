import { useEffect, useState } from 'react';
import { PenTool } from 'lucide-react'; // Pastikan lucide-react dah install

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
        <div className="w-full max-w-2xl mx-auto px-6 py-8 flex flex-col items-center space-y-6">
            {/* Pill Status — Flat & Clean */}
            <div className="flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-sky-50/80 border border-sky-200/70">
                <div className="flex items-center gap-1" aria-hidden="true">
                    <span className="w-1.5 h-1.5 rounded-full bg-sky-500 animate-bounce [animation-delay:-0.3s]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-sky-500 animate-bounce [animation-delay:-0.15s]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-sky-500 animate-bounce" />
                </div>
                <div className="flex flex-col leading-tight">
                    <span className="text-sm font-semibold text-slate-800">{copy.title}</span>
                    <span className="text-xs text-slate-500 transition-opacity duration-300">
                        {copy.sub[step]}
                    </span>
                </div>
            </div>

            {/* Whiteboard Skeleton — Low-contrast & calm */}
            <div className="w-full flex flex-col items-center space-y-4">
                {/* Tajuk */}
                <div className="h-8 w-52 rounded-lg bg-slate-200/60 border border-slate-200 animate-pulse" />

                {/* Mindmap 3-node row + connector putus-putus */}
                <div className="relative w-full max-w-lg pt-3">
                    <div className="grid grid-cols-3 gap-3">
                        <div className="h-10 rounded-xl bg-sky-50 border border-sky-200/70 animate-pulse" />
                        <div className="h-10 rounded-xl bg-amber-50 border border-amber-200/70 animate-pulse" />
                        <div className="h-10 rounded-xl bg-indigo-50 border border-indigo-200/70 animate-pulse" />
                    </div>
                </div>

                {/* Node pusat */}
                <div className="h-10 w-44 rounded-full bg-slate-100 border border-slate-200 animate-pulse" />

                {/* Baris penerangan */}
                <div className="w-full max-w-md space-y-2 pt-2">
                    <div className="h-3.5 w-full rounded bg-slate-200/60 animate-pulse" />
                    <div className="h-3.5 w-4/5 rounded bg-slate-200/60 mx-auto animate-pulse" />
                </div>

                {/* Kotak ilustrasi */}
                <div className="w-full max-w-md h-44 rounded-2xl bg-slate-100/80 border border-dashed border-slate-300 flex flex-col items-center justify-center gap-2 text-slate-400">
                    <PenTool className="w-6 h-6 animate-pulse" strokeWidth={1.5} />
                    <span className="text-xs font-medium">{copy.imgText}</span>
                </div>
            </div>
        </div>
    );
}