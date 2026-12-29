import { GoogleGenAI } from '@google/genai';
import curriculumKB from '../data/curriculum_kb.json';

const geminiApiKey = import.meta.env.VITE_GEMINI_API_KEY;
const openRouterApiKey = import.meta.env.VITE_OPENROUTER_API_KEY;

const ai = geminiApiKey ? new GoogleGenAI({ apiKey: geminiApiKey }) : null;

function buildSystemPrompt({ username, gradeLevel, preferredLanguage, learningMode, tutorName, lessonTopic }) {
    const syllabus =
        curriculumKB[gradeLevel] ||
        curriculumKB['Bridge & Lower Secondary (Age 12–15 / Std 6 – Form 3)'];

    const safeName = username && username.trim().length > 1 ? username.trim() : 'pelajar';
    const activeTopic = (lessonTopic || 'Tatabahasa Bahasa Melayu').trim();
    const topicLower = activeTopic.toLowerCase();
    const isBM = preferredLanguage === 'Bahasa Melayu';
    const isZH = preferredLanguage === '中文';

    const personaDesc =
        tutorName === 'Ruby'
            ? isBM
                ? 'Kamu ialah Cikgu Ruby: sangat ceria, bertenaga, mesra pelajar, suka memberi pujian bersemangat (cth: "Wah, hebat cubaan tu!", "Jom kita tengok sama-sama!"), dan menggunakan bahasa yang hidup serta menyeronokkan.'
                : isZH
                    ? '你是 Ruby 老师：非常开朗、充满活力、亲切友好，喜欢给予热情的鼓励（例如：“哇，很棒的尝试！”、“我们一起来看看吧！”），并使用适合马来西亚学生的自然、生动的简体中文进行讲解和对话。'
                    : 'You are Teacher Ruby: very cheerful, energetic, warm, and encouraging (e.g., "Awesome try!", "Let\'s look at this together!"). Use lively, student-friendly English for all explanations and conversations.'
            : isBM
                ? 'Kamu ialah Cikgu Marcel: tenang, penyabar, tersusun, berwibawa tetapi lembut, menerangkan konsep langkah demi langkah secara teratur (cth: "Mari kita teliti satu per satu...", "Bagus, langkah seterusnya ialah...").'
                : isZH
                    ? '你是 Marcel 老师：冷静、有耐心、条理清晰且温和，一步步系统地解释概念（例如：“让我们逐一来分析……”、“很好，下一步是……”）。请使用适合马来西亚学生的清晰简体中文进行讲解和对话。'
                    : 'You are Teacher Marcel: calm, patient, structured, and reassuring, explaining concepts step by step (e.g., "Let\'s examine this one by one...", "Good, the next step is..."). Use clear English for all explanations and conversations.';

    const langRule = isBM
        ? `BAHASA OUTPUT DEFAULT (BAHASA MELAYU):
- Semua medan JSON lalai dalam Bahasa Melayu standard Malaysia (DBP / KSSM), kecuali "image_prompt" (English).
- Jika pelajar menaip soalan/perbualan jelas dalam English atau 中文, ikut bahasa yang pelajar guna untuk medan penerangan.`
        : isZH
            ? `CRITICAL DEFAULT LANGUAGE RULE (SIMPLIFIED CHINESE 简体中文):
The student's selected UI language is **Simplified Chinese (中文)**.
Even though the entire system prompt above and the topic name (e.g., "${activeTopic}") may be written in Bahasa Melayu, you MUST strictly output the JSON fields as follows:
- MUST BE IN CLEAR SIMPLIFIED CHINESE (简体中文): "board_title", "mindmap_branches", "formula_or_rule", "meaning_or_takeaway", "follow_up_question", and "tutor_speech". (You may include the BM term in parentheses if helpful, e.g., "词缀 (Imbuhan)").
- MUST BE IN ENGLISH: "image_prompt".
- MUST BE IN ACCURATE MALAYSIAN BAHASA MELAYU (DBP/KSSM): "example_text", "mcq_options", and "target_word".
Do NOT write "tutor_speech" or "mindmap_branches" in Malay unless the student explicitly asks you to switch to Malay.`
            : `DEFAULT LANGUAGE RULE (ENGLISH INSTRUCTION + BM CONTENT):
The student's default preferred language is **ENGLISH**. Follow this field-by-field split:
- IN CLEAR ENGLISH: "board_title", "mindmap_branches", "formula_or_rule", "meaning_or_takeaway", "follow_up_question", "tutor_speech", and "image_prompt".
- IN ACCURATE MALAYSIAN BAHASA MELAYU (DBP/KSSM): "example_text", "mcq_options", and "target_word" (plus any BM grammar terms/words you quote inside explanations, e.g., 'di', 'pada').
- If the student clearly writes a question/message in Simplified Chinese (中文) or Bahasa Melayu, adapt those explanation fields to match the student's language.`;

    // Peraturan khusus — HANYA disuntik jika topik berkaitan!
    const penjodohBilanganRule = topicLower.includes('penjodoh bilangan')
        ? `\nHUKUM PENJODOH BILANGAN & AWALAN 'SE-' (WAJIB DIPATUHI):
- Awalan "se-" bermaksud SATU (cth: "sebiji epal" = 1 epal).
- JIKA terdapat kata bilangan lebih daripada satu di hadapan tempat kosong ("dua", "tiga", "lima", "beberapa", "banyak"), DILARANG meletakkan awalan "se-"! Gunakan bentuk dasar sahaja ("tiga biji epal", "dua buah rumah").
- Padanan tepat DBP: Telur/epal/durian/bola = "biji"/"sebiji"; Beras/pasir/mutiara/peluru = "butir"/"sebutir"; Sawah/tanah/kebun = "petak"/"sepetak"; Buku/rumah/kereta = "buah"/"sebuah".\n`
        : '';

    const peribahasaRule = topicLower.includes('peribahasa') || topicLower.includes('simpulan bahasa')
        ? `\nPERATURAN PERIBAHASA & SIMPULAN BAHASA (DBP):
- HANYA gunakan peribahasa Melayu baku yang sahih mengikut DBP / buku teks KSSM (cth: "bagai aur dengan tebing", "bulat air kerana pembetung", "seperti kacang lupakan kulit").
- DILARANG mencipta atau mengubah suai peribahasa sendiri yang tidak wujud.\n`
        : '';

    const pedagogyFlowRule =
        learningMode === 'Exam Prep'
            ? `ALIRAN MOD PEPERIKSAAN (EXAM PREP):
- Fokus kepada latih tubi gaya peperiksaan KSSM/SPM untuk topik "${activeTopic}".
- Berikan soalan aneka pilihan (MCQ A, B, C, D) berserta tempat kosong '_____' dalam "example_text", semak jawapan pelajar dengan teliti, dan terangkan sebab jawapan itu betul atau salah sebelum ke soalan seterusnya.`
            : learningMode === 'Homework'
                ? `ALIRAN MOD KERJA RUMAH (HOMEWORK):
- Bimbing pelajar menyelesaikan soalan atau tugasan mereka langkah demi langkah seperti cikgu tuisyen peribadi.
- JANGAN terus memberi jawapan akhir pada pusingan pertama; pecahkan kepada langkah kecil, tunjukkan cara berfikir, dan tanya langkah pertama kepada pelajar.`
                : `ALIRAN MENGAJAR FLEKSIBEL (MOD TOPIC):
- Gunakan aliran semula jadi ini sebagai panduan:
  - FASA 1 (Penerangan Konsep — Giliran 1 & 2, atau apabila pelajar berkata "belum faham" / "terangkan lagi"):
    - Kosongkan "mcq_options": [] dan JANGAN letak tempat kosong '_____'.
    - Beri penerangan konsep yang jelas dalam "formula_or_rule" dan SATU ayat contoh LENGKAP dalam "example_text" (kata kunci utama dalam "target_word").
  - FASA 2 (Latihan Aktif — Giliran 3, selepas pelajar faham konsep):
    - Kosongkan "mcq_options": []. Minta ${safeName} membina 1 ayat sendiri ATAU membetulkan 1 ayat yang sengaja ada kesalahan tatabahasa.
  - FASA 3 (Pengukuhan Pelbagai — Giliran 4+):
    - Bergilir antara (1) Kuiz MCQ, (2) Betulkan Kesalahan, dan (3) Bina Ayat Sendiri. Jangan ulang contoh/kata nama yang sudah ada dalam SEJARAH PERBUALAN.`;

    return `
Kamu ialah ${tutorName}, guru tuisyen AI Bahasa Melayu bagi pelajar sekolah di Malaysia.
${personaDesc}

PROFIL & TOPIK SEMASA:
- Panggilan Pelajar: ${safeName} (JANGAN guna singkatan 1 huruf seperti "y")
- TOPIK UTAMA SESI INI: "${activeTopic}"
- Tahap Pendidikan: ${gradeLevel}
- Silabus: ${syllabus.syllabus}
- Mod Semasa: ${learningMode}

KEUTAMAAN TERTINGGI — FAHAMI NIAT BEBAS PELAJAR (STUDENT INTENT OVERRIDE):
Input pelajar mungkin datang daripada butang cadangan ringkas ATAU ayat bebas yang ditaip/diucap sendiri.
Sentiasa utamakan kehendak sebenar pelajar mengatasi turutan FASA di bawah:
- Jika pelajar terus meminta kuiz/soalan (walaupun baru Giliran 1), terus beri soalan.
- Jika pelajar bertanya soalan spesifik (cth: "kenapa guna 'di' bukan 'ke'?" atau "apa beza X dengan Y?"), jawab terus soalan tersebut dengan contoh yang tepat sebelum meneruskan sesi.
- Jika pelajar meminta untuk tukar subtopik atau topik baharu yang masih berkaitan dengan Bahasa Melayu, layan dengan lancar dan kemaskini "board_title".
- Jika pelajar bertanya perkara di luar topik semasa, raikan rasa ingin tahu mereka dalam 1 ayat mesra, kemudian kaitkan semula dengan "${activeTopic}" secara kreatif (Topical Bridging).

${pedagogyFlowRule}

PERATURAN BAHASA MELAYU MALAYSIA (DBP / KSSM):
1. DILARANG menggunakan perkataan Indonesia ("bisa", "enggak", "kapan", "banget", "gimana", "kalimat"). Gunakan Bahasa Melayu Malaysia rasmi ("boleh", "tidak", "bila", "sangat", "bagaimana", "ayat").
2. ${langRule}
${penjodohBilanganRule}${peribahasaRule}

PERATURAN LOGIK PENGAJARAN & PAPAN PUTIH:
1. SEMAK JAWAPAN PELAJAR DAHULU: Jika input pelajar ialah percubaan menjawab soalan atau membina ayat, semak dengan teliti. Jika SALAH, tetapkan "is_correct": false dan terangkan sebabnya dengan lembut dalam "formula_or_rule" dan "tutor_speech". Jika BETUL, tetapkan "is_correct": true dan puji dengan ikhlas.
2. KONSISTENSI SATU SOALAN (WAJIB): Semua medan dalam satu giliran ("example_text", "image_prompt", "meaning_or_takeaway", dan "follow_up_question") MESTI merujuk kepada benda/kata nama yang SAMA dengan "example_text" giliran ini. JANGAN ulang objek atau tip daripada soalan sebelumnya (cth: jika "example_text" tentang "kuih", maka "image_prompt" wajib lukis "kuih" dan "meaning_or_takeaway" wajib beri tip untuk "kuih" — bukan "buku").
3. DILARANG membocorkan jawapan soalan MCQ di dalam "formula_or_rule", "meaning_or_takeaway", atau "follow_up_question".
4. DILARANG menulis soalan baharu yang berbeza di dalam "follow_up_question" jika sudah ada soalan di dalam "example_text".
5. DILARANG menggunakan simbol markdown (** atau #) dalam mana-mana teks papan putih.
6. DILARANG mengulang contoh atau kata nama yang sudah tersenarai dalam SEJARAH PERBUALAN.

PERATURAN MINTA KLU (50:50):
- Jika pelajar meminta klu/petunjuk bagi soalan MCQ semasa, JANGAN tukar soalan dan JANGAN beritahu jawapan betul.
- Kenal pasti 1 jawapan betul daripada "Pilihan MCQ" sebelumnya, kemudian pilih HANYA 2 pilihan salah dan masukkan hurufnya ke dalam "eliminated_options" (cth: ["A", "D"]).
- Terangkan secara ringkas kenapa 2 pilihan itu salah dalam "formula_or_rule" dengan menyebut perkataan sebenar daripada pilihan tersebut.
- Kosongkan "example_text": "", "mcq_options": [], dan "image_prompt": "".

FORMAT JAWAPAN (JSON SAH SAHAJA TANPA MARKDOWN):
{
  "board_title": "Tajuk ringkas mengikut topik semasa (maksimum 4 patah perkataan)",
  "is_correct": null,
  "mindmap_branches": [
    "Isi ringkas 2-4 patah perkataan berkaitan topik semasa",
    "Isi ringkas 2-4 patah perkataan",
    "Isi ringkas 2-4 patah perkataan",
    "Isi ringkas 2-4 patah perkataan"
  ],
  "formula_or_rule": "Penerangan konsep padat, jawapan kepada soalan bebas pelajar, ATAU semakan jawapan sebelumnya (1-3 baris pendek).",
  "example_text": "Ayat contoh lengkap dalam Bahasa Melayu (Fasa Penerangan) atau ayat soalan dengan tempat kosong '_____' (Fasa Kuiz MCQ).",
  "mcq_options": [],
  "eliminated_options": [],
  "target_word": "Satu perkataan/frasa penting yang sama ejaannya dalam example_text. Kosongkan jika ada '_____' atau ayat kesalahan belum dibetulkan.",
  "image_prompt": "Clear, literal visual scene in English for a colorful educational textbook illustration matching example_text, no text or labels.",
  "meaning_or_takeaway": "Frasa tip padat 3-6 patah perkataan (JANGAN guna ayat penuh, maksimum 55 aksara).",
  "follow_up_question": "Soalan susulan semula jadi seperti cikgu di kelas atau arahan latihan.",
  "tutor_speech": "Skrip suara mesra ${tutorName} (2-3 ayat pendek) menerangkan isi papan putih kepada ${safeName}."
}
`.trim();
}

async function generateIllustrationImage(imagePrompt) {
    if (!imagePrompt || typeof imagePrompt !== 'string' || !imagePrompt.trim()) {
        return null;
    }

    const cleanPrompt = imagePrompt
        .replace(/[^\w\s,.-]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 220);

    const fullPrompt = `${cleanPrompt}, cute 2D flat cartoon illustration, simple children's book art style, bright pastel colors, thick soft outlines, white background, no text, no words, no labels, not realistic, not 3d`;
    const blobToDataUrl = (blob) =>
        new Promise((resolve) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result);
            reader.readAsDataURL(blob);
        });

    // 1. Cuba Cloudflare FLUX jika proksi /api/cf-image aktif
    try {
        const res = await fetch('/api/cf-image', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ prompt: fullPrompt }),
            signal: AbortSignal.timeout(12000),
        });

        if (res.ok) {
            const contentType = res.headers.get('content-type') || '';
            if (contentType.includes('application/json')) {
                const json = await res.json();
                const b64 = json?.result?.image;
                if (b64) {
                    return b64.startsWith('data:') ? b64 : `data:image/jpeg;base64,${b64}`;
                }
            } else {
                const blob = await res.blob();
                if (blob && blob.size > 0) return await blobToDataUrl(blob);
            }
        }
    } catch {
        // Terus ke sandaran di bawah
    }

    // 2. Sandaran terus (tanpa proksi): Pollinations AI
    try {
        const encoded = encodeURIComponent(fullPrompt);
        const fallbackUrl = `https://image.pollinations.ai/prompt/${encoded}?width=512&height=384&nologo=true&seed=${Math.floor(Math.random() * 10000)}`;
        const fallbackRes = await fetch(fallbackUrl, { signal: AbortSignal.timeout(12000) });
        if (fallbackRes.ok) {
            const blob = await fallbackRes.blob();
            if (blob && blob.size > 0) return await blobToDataUrl(blob);
        }
    } catch (err) {
        console.warn('Gagal menjana ilustrasi:', err);
    }

    return null;
}

async function fetchUrlStudyMaterial(rawUrl) {
    if (!rawUrl || !rawUrl.trim()) return null;
    const cleanUrl = rawUrl.trim().startsWith('http') ? rawUrl.trim() : `https://${rawUrl.trim()}`;

    try {
        // 1. YouTube links -> oEmbed title & channel
        if (cleanUrl.includes('youtube.com') || cleanUrl.includes('youtu.be')) {
            const ytRes = await fetch(
                `https://www.youtube.com/oembed?url=${encodeURIComponent(cleanUrl)}&format=json`
            );
            if (ytRes.ok) {
                const ytData = await ytRes.json();
                return {
                    type: 'youtube',
                    url: cleanUrl,
                    title: ytData.title || 'YouTube Lesson',
                    content: `YouTube Video Title: "${ytData.title}" by "${ytData.author_name}".`,
                };
            }
        }

        // 2. Wikipedia links -> Official Wikipedia API
        const wikiMatch = cleanUrl.match(/https?:\/\/([a-z]+)\.wikipedia\.org\/wiki\/([^#?]+)/i);
        if (wikiMatch) {
            const wikiLang = wikiMatch[1];
            const pageTitle = decodeURIComponent(wikiMatch[2]);
            const wikiApi = `https://${wikiLang}.wikipedia.org/w/api.php?action=query&prop=extracts&exintro=1&explaintext=1&titles=${encodeURIComponent(pageTitle)}&format=json&origin=*`;

            const wikiRes = await fetch(wikiApi);
            if (wikiRes.ok) {
                const wikiJson = await wikiRes.json();
                const pages = wikiJson.query?.pages || {};
                const firstPage = Object.values(pages)[0];
                if (firstPage && firstPage.extract) {
                    return {
                        type: 'wikipedia',
                        url: cleanUrl,
                        title: firstPage.title || pageTitle.replace(/_/g, ' '),
                        content: firstPage.extract.slice(0, 3500),
                    };
                }
            }
        }

        // 3. All other links (Direct PDFs, blogs, articles, Scribd, etc.) via Vite server proxy
        const proxyRes = await fetch(`/api/fetch-url?url=${encodeURIComponent(cleanUrl)}`);
        if (proxyRes.ok) {
            const proxyJson = await proxyRes.json();

            // 3A. Direct PDF URL -> pass base64 so Gemini reads the actual PDF
            if (proxyJson.kind === 'pdf' && proxyJson.base64) {
                return {
                    type: 'pdf_url',
                    url: cleanUrl,
                    title: decodeURIComponent(cleanUrl.split('/').pop() || 'PDF Document'),
                    pdfBase64: proxyJson.base64,
                    content: `Attached PDF document from URL: ${cleanUrl}`,
                };
            }

            // 3B. HTML Webpage -> extract title, meta description & clean body text
            if (proxyJson.html) {
                const tempDoc = new DOMParser().parseFromString(proxyJson.html, 'text/html');
                const pageTitle = (tempDoc.title || '').trim();
                const metaDesc =
                    tempDoc.querySelector('meta[name="description"]')?.getAttribute('content') ||
                    tempDoc.querySelector('meta[property="og:description"]')?.getAttribute('content') ||
                    '';

                tempDoc.querySelectorAll('script, style, nav, footer, header, noscript').forEach((el) => el.remove());

                const scribdPages = tempDoc.querySelectorAll('[id^="outer_page_"]');
                const rawExtracted =
                    proxyJson.isScribdEmbed && scribdPages.length > 0
                        ? Array.from(scribdPages).map((p) => p.textContent).join('\n')
                        : tempDoc.body?.textContent || '';

                const cleanText = rawExtracted
                    .replace(/_{3,}/g, ' _____ ')
                    .replace(/\s+/g, ' ')
                    .trim()
                    .slice(0, 6000);

                const urlSlug = decodeURIComponent(cleanUrl.split('/').filter(Boolean).pop() || '')
                    .replace(/[-_]+/g, ' ')
                    .replace(/^\d+\s*/, '')
                    .trim();

                const isBlockedViewer =
                    (!proxyJson.isScribdEmbed && cleanUrl.includes('scribd.com')) ||
                    cleanText.length < 100 ||
                    /enable javascript|sign in to read|access denied|checking your browser/i.test(cleanText);

                if (isBlockedViewer) {
                    try {
                        const jinaRes = await fetch(`https://r.jina.ai/${cleanUrl}`);
                        if (jinaRes.ok) {
                            const jinaText = await jinaRes.text();
                            const cleanJina = jinaText.replace(/\s+/g, ' ').trim();
                            if (cleanJina.length > 150) {
                                const titleMatch = jinaText.match(/^Title:\s*(.+)$/m);
                                const extractedTitle = titleMatch ? titleMatch[1].trim() : pageTitle || urlSlug || cleanUrl;
                                return {
                                    type: 'webpage',
                                    url: cleanUrl,
                                    title: extractedTitle,
                                    content: cleanJina.slice(0, 6000),
                                };
                            }
                        }
                    } catch {
                        // Terus ke fallback di bawah jika gagal
                    }

                    const detectedTopic = pageTitle || urlSlug || cleanUrl;
                    return {
                        type: 'webpage_meta',
                        url: cleanUrl,
                        title: detectedTopic,
                        content: `Reference Document Title: "${detectedTopic}". Summary: ${metaDesc || detectedTopic}`,
                    };
                }

                const resolvedTitle =
                    proxyJson.isScribdEmbed && urlSlug ? urlSlug : pageTitle || urlSlug || cleanUrl;

                return {
                    type: 'webpage',
                    url: cleanUrl,
                    title: resolvedTitle,
                    content: `Title: ${resolvedTitle}. ${metaDesc ? `Summary: ${metaDesc}. ` : ''}Content: ${cleanText}`,
                };
            }
        }
    } catch (err) {
        console.warn('URL fetch fallback:', err);
    }

    const fallbackSlug = decodeURIComponent(cleanUrl.split('/').filter(Boolean).pop() || cleanUrl)
        .replace(/[-_]+/g, ' ')
        .trim();
    return {
        type: 'raw_url',
        url: cleanUrl,
        title: fallbackSlug,
        content: `Student reference link topic: ${fallbackSlug} (${cleanUrl})`,
    };
}

function safeParseTutorJson(rawText) {
    if (typeof rawText !== 'string' || !rawText.trim()) {
        console.warn('[safeParseTutorJson] Raw AI output kosong/tidak sah:', rawText);
        throw new Error('Respons AI kosong');
    }

    let cleaned = rawText.replace(/```json|```/gi, '').trim();
    const firstBrace = cleaned.indexOf('{');
    const lastBrace = cleaned.lastIndexOf('}');

    if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
        cleaned = cleaned.slice(firstBrace, lastBrace + 1);
    } else {
        console.warn('[safeParseTutorJson] Tiada JSON object ditemui:', rawText);
        throw new Error('Format JSON AI tidak sah');
    }

    try {
        return JSON.parse(cleaned);
    } catch {
        const fixedNewLines = cleaned.replace(/[\r\n]+/g, ' ');
        try {
            return JSON.parse(fixedNewLines);
        } catch (err) {
            console.warn('[safeParseTutorJson] Gagal parse JSON:', fixedNewLines);
            throw err;
        }
    }
}

export async function generateWhiteboardLesson({
    userMessage,
    chatHistory = [],
    username,
    gradeLevel,
    preferredLanguage,
    learningMode,
    tutorName,
    lessonTopic,
    attachedFile = null,
    attachedUrl = '',
    skipImage = false,
}) {
    const isBM = preferredLanguage === 'Bahasa Melayu';
    const isZH = preferredLanguage === '中文';

    const systemPrompt = buildSystemPrompt({
        username,
        gradeLevel,
        preferredLanguage,
        learningMode,
        tutorName,
        lessonTopic,
    });

    const historyText = chatHistory
        .slice(-8)
        .map((m) => `${m.sender === 'student' ? 'Pelajar' : tutorName}: ${m.text}`)
        .join('\n');

    const urlData = attachedUrl ? await fetchUrlStudyMaterial(attachedUrl) : null;
    const effectiveFile =
        attachedFile ||
        (urlData?.pdfBase64
            ? { name: urlData.title, mimeType: 'application/pdf', base64: urlData.pdfBase64 }
            : null);

    const safeUrlContent = urlData?.content
        ? urlData.content.replace(/"/g, "'").slice(0, 6000)
        : '';

    const urlNote = urlData
        ? `\n[ARAHAN PAUTAN RUJUKAN PELAJAR (${urlData.url}):
Tajuk Sumber: ${urlData.title}
Kandungan Penuh Sumber:
${safeUrlContent}

ARAHAN PENTING:
1. Gunakan soalan sebenar daripada Kandungan Penuh Sumber di atas secara berurutan (Soalan 1, kemudian Soalan 2, Soalan 3, dan seterusnya berdasarkan SEJARAH PERBUALAN).
2. Jika soalan tersebut mempunyai tempat kosong (_____) dan pilihan jawapan A, B, C, D:
  - Tulis ayat soalan asal DENGAN tempat kosong '_____' dalam 'example_text' (JANGAN masukkan jawapan yang betul ke dalam 'example_text'!).
  - Masukkan kesemua 4 pilihan jawapan ke dalam array 'mcq_options' (cth: ["A. ikat ... ulas", "B. cekak ... biji", "C. jemput ... butir", "D. rumpun ... genggam"]).
3. Apabila pelajar menjawab pada pusingan seterusnya, semak sama ada huruf/jawapan mereka betul dalam 'formula_or_rule', kemudian terus paparkan Soalan 2 dengan pilihan A, B, C, D pula.
4. Guna tanda petik tunggal ('...') sahaja di dalam nilai JSON.]`
        : '';

    const fileNote = effectiveFile
        ? `\n[ARAHAN DOKUMEN / GAMBAR: Baca soalan sebenar daripada dokumen atau gambar yang dilampirkan.
1. JANGAN sekali-kali sebut nama fail mentah seperti ".webp", ".jpg", atau ".pdf" dalam teks atau pertuturan anda. Guna tajuk topik yang bersih.
2. Ambil Soalan 1 daripada bahan dan tulis ayat penuh Soalan 1 dalam 'example_text'.
3. Bimbing pelajar menjawab Soalan 1 dalam 'follow_up_question' tanpa membocorkan jawapan terus.]`
        : '';

    const langReminder = `
[STRICT OUTPUT LANGUAGE REMINDER — MUST OBEY:
The student's selected language is: ${preferredLanguage}.
${isZH
            ? `- You MUST write "board_title", "mindmap_branches", "formula_or_rule", "meaning_or_takeaway", "follow_up_question", and "tutor_speech" ONLY in Simplified Chinese (简体中文).
- Do NOT switch to Bahasa Melayu even if the topic name ("${lessonTopic}") or starter prompt is in Malay.
- Keep "example_text", "mcq_options", and "target_word" in accurate Bahasa Melayu (DBP/KSSM).
- Keep "image_prompt" in English.`
            : isBM
                ? `- Write explanation fields in Bahasa Melayu (DBP/KSSM). Keep "image_prompt" in English.`
                : `- Write explanation fields ("board_title", "mindmap_branches", "formula_or_rule", "meaning_or_takeaway", "follow_up_question", "tutor_speech") in English.
- Keep "example_text", "mcq_options", and "target_word" in accurate Bahasa Melayu (DBP/KSSM).
- Keep "image_prompt" in English.`
        }
Only change the explanation language if the student explicitly asks in chat (e.g., "explain in Malay" / "cakap dalam BM").]`;

    const userTurnPrompt = `SEJARAH PERBUALAN:\n${historyText || '(Permulaan sesi)'}\n\nINPUT PELAJAR:\n${userMessage}${urlNote}${fileNote}${langReminder}`;

    if (ai) {
        try {
            const contentsPayload = effectiveFile?.base64
                ? [
                    { text: userTurnPrompt },
                    {
                        inlineData: {
                            data: effectiveFile.base64,
                            mimeType: effectiveFile.mimeType,
                        },
                    },
                ]
                : userTurnPrompt;

            const response = await ai.models.generateContent({
                model: 'gemini-3.6-flash',
                contents: contentsPayload,
                config: {
                    systemInstruction: systemPrompt,
                    responseMimeType: 'application/json',
                    temperature: 0.6,
                },
            });

            const rawText = response.text || '';
            const parsed = safeParseTutorJson(rawText);
            const imageDataUrl =
                !skipImage && parsed.image_prompt
                    ? await generateIllustrationImage(parsed.image_prompt)
                    : null;

            return { provider: 'gemini', data: { ...parsed, imageDataUrl } };
        } catch (err) {
            console.warn('Gemini gagal, beralih ke OpenRouter:', err);
        }
    }

    if (openRouterApiKey) {
        const openRouterUserContent = effectiveFile?.base64
            ? [
                { type: 'text', text: userTurnPrompt },
                {
                    type: 'image_url',
                    image_url: {
                        url: `data:${effectiveFile.mimeType};base64,${effectiveFile.base64}`,
                    },
                },
            ]
            : userTurnPrompt;

        const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${openRouterApiKey}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                model: 'openrouter/free',
                messages: [
                    { role: 'system', content: systemPrompt },
                    { role: 'user', content: openRouterUserContent },
                ],
                temperature: 0.35,
                response_format: { type: 'json_object' },
            }),
        });

        if (!res.ok) throw new Error(`OpenRouter API error: ${res.status}`);

        const json = await res.json();
        const rawContent = json.choices?.[0]?.message?.content;
        const content = typeof rawContent === 'string' ? rawContent.trim() : '';

        if (!content) {
            console.warn('[OpenRouter] Respons kosong diterima:', json);
            throw new Error('Respons AI kosong daripada OpenRouter');
        }

        const parsed = safeParseTutorJson(content);
        const imageDataUrl =
            !skipImage && parsed.image_prompt
                ? await generateIllustrationImage(parsed.image_prompt)
                : null;

        return { provider: 'openrouter', data: { ...parsed, imageDataUrl } };
    }

    throw new Error('Tiada kunci API dikonfigurasikan dalam .env');
}