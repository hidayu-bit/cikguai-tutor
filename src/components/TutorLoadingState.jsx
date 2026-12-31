import { CatYarnLoader } from './CatYarnLoader';

const LANGUAGE_TO_LOCALE = {
    'Bahasa Melayu': 'ms',
    'English': 'en',
    '中文': 'zh',
    'ms': 'ms',
    'en': 'en',
    'zh': 'zh',
};

export default function TutorLoadingState({
    isOpen,
    preferredLanguage,
    tutorName,
    onCancel,
}) {
    const lang =
        preferredLanguage === "English"
            ? "en"
            : preferredLanguage === "中文"
                ? "zh"
                : "ms";

    return (
        <CatYarnLoader
            isOpen={isOpen}
            lang={lang}
            tutorName={tutorName}
            onCancel={onCancel}
        />
    );
}