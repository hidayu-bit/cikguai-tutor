import React, { useState, useEffect } from "react";

const STORAGE_KEY = "cikguai_whiteboard_tutorial_seen";

const getSteps = (isBM) => [
    {
        id: 1,
        badge: isBM ? "Langkah 1 / 2" : "Step 1 of 2",
        title: isBM ? "Ikut & Ulang Bila-bila Masa" : "Follow & Replay Anytime",
        text: isBM
            ? "Guna butang Ikut untuk kekal pada papan cikgu, lihat transkrip suara, atau jeda dan ulang audio bila-bila masa."
            : "Use Follow me to stay on the tutor's board, view the voice transcript, or pause and replay audio anytime.",
        cardPosition: { bottom: "84px", left: "24px" },
        arrowPosition: { bottom: "-7px", left: "44px" },
    },
    {
        id: 2,
        badge: isBM ? "Langkah 2 / 2" : "Step 2 of 2",
        title: isBM ? "Jawab Cikgu dengan Mudah!" : "Answer Tutor Easily!",
        text: isBM
            ? "Tekan mana-mana balasan pantas, tekan mikrofon untuk bercakap, atau taip jawapan anda di bawah."
            : "Click any quick reply chip, tap the mic to speak, or type your answer below.",
        cardPosition: { bottom: "110px", right: "24px" },
        arrowPosition: { bottom: "-7px", right: "64px" },
    },
];

export default function WhiteboardTutorial({ isBM = false, forceShow = false }) {
    const [visible, setVisible] = useState(false);
    const [stepIndex, setStepIndex] = useState(0);

    useEffect(() => {
        try {
            const hasSeen = localStorage.getItem(STORAGE_KEY);
            if (forceShow || !hasSeen) {
                setVisible(true);
            }
        } catch {
            setVisible(true);
        }
    }, [forceShow]);

    if (!visible) return null;

    const steps = getSteps(isBM);
    const currentStep = steps[stepIndex];
    const isLast = stepIndex === steps.length - 1;

    const handleClose = () => {
        try {
            localStorage.setItem(STORAGE_KEY, "true");
        } catch {
            // ignore storage errors
        }
        setVisible(false);
    };

    const handleNext = () => {
        if (isLast) {
            handleClose();
        } else {
            setStepIndex((prev) => prev + 1);
        }
    };

    return (
        <div
            style={{
                position: "fixed",
                inset: 0,
                zIndex: 9999,
                pointerEvents: "none",
            }}
        >
            {/* Dim backdrop */}
            <div
                onClick={handleClose}
                style={{
                    position: "absolute",
                    inset: 0,
                    backgroundColor: "rgba(15, 23, 42, 0.18)",
                    pointerEvents: "auto",
                }}
            />

            {/* Tooltip Card */}
            <div
                style={{
                    position: "absolute",
                    ...currentStep.cardPosition,
                    width: "300px",
                    backgroundColor: "#FFFFFF",
                    borderRadius: "16px",
                    boxShadow: "0 12px 32px rgba(30, 36, 51, 0.18)",
                    border: "1px solid #E2E0D8",
                    padding: "16px",
                    pointerEvents: "auto",
                    fontFamily: "inherit",
                }}
            >
                <div
                    style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        marginBottom: "8px",
                    }}
                >
                    <span
                        style={{
                            fontSize: "11px",
                            fontWeight: 700,
                            textTransform: "uppercase",
                            letterSpacing: "0.03em",
                            color: "#5A7CE2",
                            backgroundColor: "#EEF2FC",
                            padding: "3px 8px",
                            borderRadius: "999px",
                        }}
                    >
                        {currentStep.badge}
                    </span>
                    <button
                        type="button"
                        onClick={handleClose}
                        style={{
                            fontSize: "12px",
                            color: "#94A3B8",
                            background: "transparent",
                            border: "none",
                            cursor: "pointer",
                            padding: "2px 4px",
                        }}
                    >
                        {isBM ? "Langkau" : "Skip"}
                    </button>
                </div>

                <h4
                    style={{
                        margin: "0 0 4px 0",
                        fontSize: "14px",
                        fontWeight: 700,
                        color: "#1E2433",
                    }}
                >
                    {currentStep.title}
                </h4>
                <p
                    style={{
                        margin: "0 0 14px 0",
                        fontSize: "12.5px",
                        color: "#475569",
                        lineHeight: 1.5,
                    }}
                >
                    {currentStep.text}
                </p>

                <div
                    style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                    }}
                >
                    <div style={{ display: "flex", gap: "6px" }}>
                        {steps.map((s, idx) => (
                            <span
                                key={s.id}
                                style={{
                                    height: "6px",
                                    width: idx === stepIndex ? "18px" : "6px",
                                    borderRadius: "999px",
                                    backgroundColor: idx === stepIndex ? "#5A7CE2" : "#E2E8F0",
                                    transition: "all 0.2s ease",
                                }}
                            />
                        ))}
                    </div>
                    <button
                        type="button"
                        onClick={handleNext}
                        style={{
                            padding: "6px 14px",
                            fontSize: "12px",
                            fontWeight: 600,
                            color: "#FFFFFF",
                            backgroundColor: "#5A7CE2",
                            border: "none",
                            borderRadius: "8px",
                            cursor: "pointer",
                        }}
                    >
                        {isLast ? (isBM ? "Faham!" : "Got it!") : isBM ? "Seterusnya →" : "Next →"}
                    </button>
                </div>

                {/* Speech-bubble pointer arrow */}
                <div
                    style={{
                        position: "absolute",
                        ...currentStep.arrowPosition,
                        width: "14px",
                        height: "14px",
                        backgroundColor: "#FFFFFF",
                        borderRight: "1px solid #E2E0D8",
                        borderBottom: "1px solid #E2E0D8",
                        transform: "rotate(45deg)",
                    }}
                />
            </div>
        </div>
    );
}