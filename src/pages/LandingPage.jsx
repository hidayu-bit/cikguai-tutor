import React, { useState } from "react";
import "./LandingPage.css";

export default function LandingPage({ onStart, onLogin }) {
    const [lang, setLang] = useState("BM");

    const t = {
        BM: {
            login: "Log Masuk",
            cta: "Mula Belajar",
            headline: "Tutor Papan Visual,\nFaham Lebih Cepat.",
            subtitle:
                "Setiap pelajaran, diterangkan langkah demi langkah secara visual di papan putih interaktif mengikut silibus KPM.",
            heroBtn: "Mula Belajar →",
            boardTitle: "CikguAI — Sesi Papan Putih",
            tutorReply:
                'Syabas Layla! "Tidur" ialah Kata Kerja (perbuatan), manakala "comel" ialah Kata Adjektif. Jelas?',
            cards: [
                {
                    title: "Papan Putih Interaktif",
                    desc: "AI melukis gambar rajah, jalan kerja & peta minda secara langsung.",
                },
                {
                    title: "Tiga Bahasa BM, EN & 中文",
                    desc: "Sesuai untuk Bahasa Melayu, English & Bahasa Cina mengikut keselesaan kamu.",
                },
                {
                    title: "Imbas Nota & Soalan",
                    desc: "Muat naik foto latihan atau nota PDF untuk penerangan visual.",
                },
            ],
        },
        EN: {
            login: "Log In",
            cta: "Start Learning",
            headline: "Visual Board Tutor,\nUnderstand Faster.",
            subtitle:
                "Every lesson explained step-by-step visually on an interactive whiteboard aligned with the KPM syllabus.",
            heroBtn: "Start Learning →",
            boardTitle: "CikguAI — Whiteboard Session",
            tutorReply:
                'Well done Layla! "Tidur" is a Verb (action), while "comel" is an Adjective. Clear?',
            cards: [
                {
                    title: "Interactive Whiteboard",
                    desc: "AI draws diagrams, step-by-step solutions & mind maps live.",
                },
                {
                    title: "BM, EN & 中文 Support",
                    desc: "Switch smoothly between Bahasa Melayu, English, and Chinese anytime.",
                },
                {
                    title: "Scan Notes & Homework",
                    desc: "Snap a photo of any question or upload PDFs for visual help.",
                },
            ],
        },
        ZH: {
            login: "登录",
            cta: "开始学习",
            headline: "视觉白板导师，\n理解得更快。",
            subtitle:
                "根据 KPM 课程大纲，在互动白板上通过可视化方式一步步讲解每堂课。",
            heroBtn: "开始学习 →",
            boardTitle: "CikguAI — 白板课堂",
            tutorReply:
                '做得好 Layla！"Tidur" 是动词（动作），而 "comel" 是形容词。明白了吗？',
            cards: [
                {
                    title: "互动白板",
                    desc: "AI 实时绘制图表、解题步骤和思维导图。",
                },
                {
                    title: "支持 BM、EN 与中文",
                    desc: "随时在马来语、英语和简体中文之间自由切换。",
                },
                {
                    title: "扫描笔记与功课",
                    desc: "拍下题目照片或上传 PDF 笔记，获取视觉化讲解。",
                },
            ],
        },
    }[lang];

    return (
        <div className="lp-root">
            {/* Soft Atmospheric Gradient Blobs */}
            <div className="lp-blob lp-blob-blue" />
            <div className="lp-blob lp-blob-pink" />
            <div className="lp-blob lp-blob-amber" />

            {/* Navbar */}
            <header className="lp-header">
                <a href="#" className="lp-brand">
                    <div className="lp-logo-icon">
                        <span className="lp-logo-letter">c</span>
                        <span className="lp-logo-dot" />
                    </div>
                    <span className="lp-brand-name">CikguAI</span>
                </a>

                <div className="lp-actions">
                    <div
                        className="lp-lang-switch"
                        style={{ borderLeft: "none", paddingLeft: 0 }}
                    >
                        <button
                            onClick={() => setLang("BM")}
                            className={`lp-lang-btn ${lang === "BM" ? "active" : ""}`}
                        >
                            BM
                        </button>
                        <span className="lp-lang-sep">|</span>
                        <button
                            onClick={() => setLang("EN")}
                            className={`lp-lang-btn ${lang === "EN" ? "active" : ""}`}
                        >
                            EN
                        </button>
                        <span className="lp-lang-sep">|</span>
                        <button
                            onClick={() => setLang("ZH")}
                            className={`lp-lang-btn ${lang === "ZH" ? "active" : ""}`}
                        >
                            中文
                        </button>
                    </div>
                    <button onClick={onLogin} className="lp-login-btn">
                        {t.login}
                    </button>
                    <button onClick={onStart} className="lp-btn-gradient lp-cta-nav">
                        {t.cta}
                    </button>
                </div>
            </header>

            {/* Main Hero Section */}
            <main className="lp-main">
                <div className="lp-hero-grid">
                    {/* Left Column */}
                    <div>
                        <h1 className="lp-headline">{t.headline}</h1>
                        <p className="lp-subtitle">{t.subtitle}</p>
                        <div className="lp-hero-btn-wrap">
                            <button onClick={onStart} className="lp-btn-gradient lp-cta-hero">
                                {t.heroBtn}
                            </button>
                        </div>
                    </div>

                    {/* Right Column: Whiteboard Preview */}
                    <div className="lp-board">
                        <div className="lp-board-topbar">
                            <div className="lp-window-dots">
                                <span className="lp-dot lp-dot-red" />
                                <span className="lp-dot lp-dot-amber" />
                                <span className="lp-dot lp-dot-green" />
                            </div>
                            <span className="lp-board-title">{t.boardTitle}</span>
                            <div className="lp-board-spacer" />
                        </div>

                        <div className="lp-board-body">
                            {/* Left Side of Board: Mind Map */}
                            <div>
                                <div className="lp-highlight-title">Malay Word Classes</div>
                                <p className="lp-board-sub">Grammar Foundation</p>

                                <div className="lp-mindmap-row">
                                    <div className="lp-mindmap-box">
                                        Kata Nama
                                        <div className="lp-mindmap-sub">(Nouns)</div>
                                    </div>
                                    <div className="lp-mindmap-box">
                                        Kata Kerja
                                        <div className="lp-mindmap-sub">(Verbs)</div>
                                    </div>
                                    <div className="lp-mindmap-box">
                                        Kata Adjektif
                                        <div className="lp-mindmap-sub">(Adjectives)</div>
                                    </div>
                                </div>

                                <div className="lp-connector-wrap">
                                    <div className="lp-connector-pill">Malay Word Classes</div>
                                </div>

                                <p className="lp-board-desc">
                                    Words in Malay are grouped into three main categories:{" "}
                                    <strong>Kata Nama</strong> (people, places, things),{" "}
                                    <strong>Kata Kerja</strong> (actions), and{" "}
                                    <strong>Kata Adjektif</strong> (descriptions).
                                </p>

                                <div className="lp-tip-box">
                                    Nouns name, verbs act, adjectives describe!
                                </div>
                            </div>

                            {/* Right Side of Board: Example & Tutor Bubble */}
                            <div className="lp-board-right">
                                <div>
                                    <div className="lp-note-caption">
                                        comel = Kata Adjektif (sifat)
                                    </div>
                                    <p className="lp-example-sentence">
                                        “Kucing <span className="lp-pill-rose">comel</span> itu sedang{" "}
                                        <span className="lp-pill-green">tidur</span> di atas sofa.”
                                    </p>
                                    <div className="lp-note-caption">
                                        tidur = Kata Kerja (perbuatan)
                                    </div>

                                    <div className="lp-cat-box">🐈🛋️</div>
                                </div>

                                <div className="lp-tutor-bubble">
                                    <div className="lp-tutor-row">
                                        <div className="lp-tutor-avatar">👩‍🏫</div>
                                        <div>
                                            <div className="lp-tutor-name">Cikgu AI</div>
                                            <p className="lp-tutor-reply">{t.tutorReply}</p>
                                            <div className="lp-waveform">
                                                {[3, 6, 4, 9, 5, 11, 7, 4, 8, 5, 3, 6, 4].map((h, i) => (
                                                    <span
                                                        key={i}
                                                        className="lp-wave-bar"
                                                        style={{ height: `${h}px` }}
                                                    />
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Bottom 3 Feature Cards */}
                <section id="features" className="lp-features">
                    {t.cards.map((card, idx) => (
                        <div key={idx} className="lp-card">
                            <div className="lp-card-icon">
                                {idx === 0 && (
                                    <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536M9 11l6-6 3 3-6 6H9v-3z" />
                                    </svg>
                                )}
                                {idx === 1 && (
                                    <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10" />
                                    </svg>
                                )}
                                {idx === 2 && (
                                    <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                    </svg>
                                )}
                            </div>
                            <h3 className="lp-card-title">{card.title}</h3>
                            <p className="lp-card-desc">{card.desc}</p>
                        </div>
                    ))}
                </section>
            </main>
        </div>
    );
}