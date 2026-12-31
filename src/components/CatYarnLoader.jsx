import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";

const COPY = {
    ms: {
        ariaLabel: "Sedang menjana kandungan CikguAI",
        title: "Sedang merangka jawapan...",
        subtitle: "Menyusun langkah penyelesaian...",
        jumps: "Lompatan",
        hint: "Tekan [Space] atau ketik untuk melompat mengejar bola benang",
        nearlyDone: "Hampir selesai",
        tapJump: "Tekan untuk lompat",
        cancel: "Batal",
    },
    en: {
        ariaLabel: "Generating CikguAI content",
        title: "Drafting the answer...",
        subtitle: "Organizing the steps...",
        jumps: "Jumps",
        hint: "Press [Space] or tap to jump after the yarn",
        nearlyDone: "Almost done",
        tapJump: "Tap to jump",
        cancel: "Cancel",
    },
    zh: {
        ariaLabel: "正在生成 CikguAI 内容",
        title: "正在整理作答思路……",
        subtitle: "正在安排解题步骤……",
        jumps: "跳跃",
        hint: "按 [Space] 或点击跳跃追逐毛线球",
        nearlyDone: "即将完成",
        tapJump: "点击跳跃",
        cancel: "取消",
    },
};

export function CatYarnLoader({
    isOpen,
    lang = "ms",
    onCancel,
    tutorName = "Ruby",
}) {
    const t = COPY[lang] || COPY.ms;

    const [jumps, setJumps] = useState(0);
    const [isJumping, setIsJumping] = useState(false);
    const [runFrame, setRunFrame] = useState(0);
    const [progress, setProgress] = useState(12);

    const jumpTimeoutRef = useRef(null);

    const triggerJump = () => {
        setJumps((prev) => prev + 1);
        setIsJumping(true);
        if (jumpTimeoutRef.current) clearTimeout(jumpTimeoutRef.current);
        jumpTimeoutRef.current = setTimeout(() => {
            setIsJumping(false);
        }, 280);
    };

    // Animasi lari kucing (2 frame) + progress simulasi sampai 98%
    useEffect(() => {
        if (!isOpen) {
            setProgress(12);
            setIsJumping(false);
            return;
        }

        const runTimer = setInterval(() => {
            setRunFrame((prev) => (prev === 0 ? 1 : 0));
        }, 200);

        const progTimer = setInterval(() => {
            setProgress((prev) => {
                if (prev >= 98) return 98;
                const step = prev < 60 ? 5 : prev < 85 ? 2 : 1;
                return Math.min(98, prev + step);
            });
        }, 320);

        return () => {
            clearInterval(runTimer);
            clearInterval(progTimer);
        };
    }, [isOpen]);

    // Spacebar untuk lompat
    useEffect(() => {
        if (!isOpen) return;
        const onKeyDown = (e) => {
            if (e.code === "Space" || e.key === " ") {
                e.preventDefault();
                triggerJump();
            }
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [isOpen]);

    // Kunci scroll body bila overlay terbuka
    useEffect(() => {
        if (!isOpen) return;
        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        return () => {
            document.body.style.overflow = prevOverflow;
        };
    }, [isOpen]);

    useEffect(() => {
        return () => {
            if (jumpTimeoutRef.current) clearTimeout(jumpTimeoutRef.current);
        };
    }, []);

    const dotBg = useMemo(
        () => ({
            backgroundImage:
                "radial-gradient(rgba(45, 52, 54, 0.14) 1px, transparent 1px)",
            backgroundSize: "18px 18px",
        }),
        []
    );

    if (!isOpen || typeof document === "undefined") return null;

    return createPortal(
        <div
            role="dialog"
            aria-modal="true"
            aria-label={t.ariaLabel}
            onClick={triggerJump}
            onMouseDown={(e) => e.stopPropagation()}
            style={{
                position: "fixed",
                inset: 0,
                zIndex: 9999,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: "24px",
                backgroundColor: "#FAF9F5",
                ...dotBg,
                cursor: "pointer",
                userSelect: "none",
                fontFamily: "system-ui, -apple-system, 'Segoe UI', sans-serif",
            }}
        >
            <style>{`
                @keyframes yarnSpin {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }

                @keyframes obstacleMove {
                    0% {
                        transform: translateX(260px);
                        opacity: 0;
                    }
                    12% {
                        opacity: 1;
                    }
                    88% {
                        opacity: 1;
                    }
                    100% {
                        transform: translateX(-280px);
                        opacity: 0;
                    }
                }
            `}</style>

            <div
                style={{
                    width: "100%",
                    maxWidth: "620px",
                    display: "flex",
                    flexDirection: "column",
                    gap: "24px",
                    color: "#2D3436",
                }}
            >
                {/* Header: Tajuk + subteks kiri, pil lompatan kanan */}
                <div
                    style={{
                        display: "flex",
                        alignItems: "flex-start",
                        justifyContent: "space-between",
                        gap: "16px",
                    }}
                >
                    <div>
                        <p style={{ margin: 0, fontSize: "20px", fontWeight: 700, letterSpacing: "-0.02em" }}>
                            {t.title}
                        </p>
                        <p style={{ margin: "4px 0 0", fontSize: "13px", color: "rgba(45, 52, 54, 0.65)" }}>
                            {t.subtitle} · {tutorName}
                        </p>
                    </div>

                    <div
                        style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "6px",
                            padding: "6px 12px",
                            borderRadius: "999px",
                            backgroundColor: "#F1EFEA",
                            border: "1px solid rgba(45, 52, 54, 0.12)",
                            fontSize: "12px",
                            fontWeight: 600,
                            fontVariantNumeric: "tabular-nums",
                            whiteSpace: "nowrap",
                        }}
                    >
                        <span
                            style={{
                                width: "10px",
                                height: "10px",
                                borderRadius: "999px",
                                backgroundColor: "#D97706",
                                display: "inline-block",
                            }}
                        />
                        {t.jumps}: {jumps}
                    </div>
                </div>

                {/* Track kucing + bola benang */}
                <div
                    style={{
                        position: "relative",
                        paddingTop: "42px",
                        paddingBottom: "10px",
                        borderBottom: "1px solid rgba(45, 52, 54, 0.22)",
                        overflow: "hidden",
                    }}
                >
                    {/* Halangan bergerak (SEBELUM kucing + bola benang) */}
                    <div
                        aria-hidden="true"
                        style={{
                            position: "absolute",
                            left: "50%",
                            bottom: "0px",
                            pointerEvents: "none",
                            animation: isOpen ? "obstacleMove 2.6s linear infinite" : "none",
                        }}
                    >
                        <div style={{ display: "flex", alignItems: "flex-end", gap: "3px" }}>
                            <div
                                style={{
                                    width: "14px",
                                    height: "20px",
                                    backgroundColor: "#2D3436",
                                    borderRadius: "2px 2px 0 0",
                                }}
                            />
                            <div
                                style={{
                                    width: "10px",
                                    height: "12px",
                                    backgroundColor: "#D97706",
                                    borderRadius: "2px 2px 0 0",
                                }}
                            />
                        </div>
                    </div>

                    <div
                        style={{
                            display: "flex",
                            alignItems: "flex-end",
                            justifyContent: "center",
                            gap: "44px",
                        }}
                    >
                        {/* Kucing pixel */}
                        <div
                            style={{
                                transform: isJumping ? "translateY(-34px)" : "translateY(0px)",
                                transition: "transform 220ms cubic-bezier(0.22, 1, 0.36, 1)",
                            }}
                        >
                            <svg
                                viewBox="0 0 24 14"
                                style={{ width: "84px", height: "49px", display: "block" }}
                                shapeRendering="crispEdges"
                                aria-hidden="true"
                            >
                                {/* Ekor */}
                                <path
                                    fill="#4B5563"
                                    d={
                                        runFrame === 0
                                            ? "M1 4h2v2H1zm0 2h1v3H1z"
                                            : "M0 6h2v2H0zm1 2h2v2H1z"
                                    }
                                />
                                {/* Badan */}
                                <path
                                    fill="#6B7280"
                                    d="M4 6h10v5H4zM13 4h6v5h-6zM14 2h2v2h-2zM17 2h2v2h-2z"
                                />
                                {/* Mata */}
                                <rect x="17" y="5" width="1" height="1" fill="#FAF9F5" />
                                {/* Kaki */}
                                {runFrame === 0 ? (
                                    <>
                                        <rect x="5" y="11" width="2" height="3" fill="#4B5563" />
                                        <rect x="11" y="11" width="2" height="2" fill="#4B5563" />
                                        <rect x="16" y="9" width="2" height="3" fill="#4B5563" />
                                    </>
                                ) : (
                                    <>
                                        <rect x="6" y="11" width="2" height="2" fill="#4B5563" />
                                        <rect x="10" y="11" width="2" height="3" fill="#4B5563" />
                                        <rect x="17" y="9" width="2" height="3" fill="#4B5563" />
                                    </>
                                )}
                            </svg>
                        </div>

                        {/* Bola benang */}
                        <div style={{ display: "flex", alignItems: "flex-end", gap: "2px" }}>
                            <span
                                style={{
                                    width: "18px",
                                    height: "2px",
                                    backgroundColor: "rgba(45, 52, 54, 0.35)",
                                    marginBottom: "2px",
                                }}
                            />
                            <svg
                                viewBox="0 0 24 24"
                                style={{
                                    width: "30px",
                                    height: "30px",
                                    display: "block",
                                    animation: "yarnSpin 2.2s linear infinite",
                                }}
                                aria-hidden="true"
                            >
                                <circle
                                    cx="12"
                                    cy="12"
                                    r="9.5"
                                    fill="#E5E7EB"
                                    stroke="#6B7280"
                                    strokeWidth="1.6"
                                />
                                <path
                                    d="M4.5 9.5c4.5 2.5 10.5 2.5 15 0M5.5 15.5c5-3 8-3 13 0M9.5 3.5c1.5 5.5 1.5 11.5 0 17"
                                    fill="none"
                                    stroke="#6B7280"
                                    strokeWidth="1.2"
                                />
                            </svg>
                        </div>
                    </div>
                </div>

                {/* Hint */}
                <p
                    style={{
                        margin: 0,
                        textAlign: "center",
                        fontSize: "12px",
                        color: "rgba(45, 52, 54, 0.65)",
                    }}
                >
                    {t.hint}
                </p>

                {/* Progress bar */}
                <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                    <div
                        style={{
                            width: "100%",
                            height: "8px",
                            borderRadius: "999px",
                            backgroundColor: "rgba(45, 52, 54, 0.08)",
                            overflow: "hidden",
                        }}
                    >
                        <div
                            style={{
                                width: `${progress}%`,
                                height: "100%",
                                borderRadius: "999px",
                                backgroundColor: "#00B894",
                                transition: "width 240ms ease-out",
                            }}
                        />
                    </div>

                    <div
                        style={{
                            display: "flex",
                            justifyContent: "space-between",
                            fontSize: "12px",
                            color: "rgba(45, 52, 54, 0.72)",
                            fontVariantNumeric: "tabular-nums",
                        }}
                    >
                        <span>
                            {t.title.replace("...", "")} ({progress}%)
                        </span>
                        <span>{progress >= 98 ? t.nearlyDone : ""}</span>
                    </div>
                </div>

                {/* Footer: hint kiri, Batal kanan */}
                <div
                    style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        paddingTop: "4px",
                    }}
                >
                    <span style={{ fontSize: "12px", color: "rgba(45, 52, 54, 0.5)" }}>
                        {t.tapJump}
                    </span>

                    {onCancel && (
                        <button
                            type="button"
                            onClick={(e) => {
                                e.stopPropagation();
                                onCancel();
                            }}
                            style={{
                                padding: "6px 16px",
                                borderRadius: "8px",
                                border: "1px solid rgba(45, 52, 54, 0.18)",
                                backgroundColor: "#FFFFFF",
                                color: "#2D3436",
                                fontSize: "12px",
                                fontWeight: 600,
                                cursor: "pointer",
                            }}
                        >
                            {t.cancel}
                        </button>
                    )}
                </div>
            </div>
        </div>,
        document.body
    );
}