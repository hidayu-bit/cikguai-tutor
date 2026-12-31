export const CAT_LOADER_COPY = {
    ms: {
        ariaLabel: "Sedang menjana jawapan tutor",
        title: "CikguAI sedang menyusun papan putih...",
        jumps: "Lompatan",
        hint: "Tekan Space atau ketik skrin untuk bantu kucing melompat",
        nearlyDone: "Hampir siap...",
        cancel: "Batal",
    },
    en: {
        ariaLabel: "Generating tutor response",
        title: "CikguAI is preparing the whiteboard...",
        jumps: "Jumps",
        hint: "Press Space or tap anywhere to make the cat jump",
        nearlyDone: "Almost there...",
        cancel: "Cancel",
    },
    zh: {
        ariaLabel: "正在生成导师讲解",
        title: "CikguAI 正在整理白板...",
        jumps: "跳跃",
        hint: "按 Space 或点击屏幕让小猫跳跃",
        nearlyDone: "即将完成...",
        cancel: "取消",
    },
};

export function getCatLoaderCopy(lang = "ms") {
    const normalized = String(lang || "ms").toLowerCase();
    if (normalized.startsWith("zh")) return CAT_LOADER_COPY.zh;
    if (normalized.startsWith("en")) return CAT_LOADER_COPY.en;
    return CAT_LOADER_COPY.ms;
}