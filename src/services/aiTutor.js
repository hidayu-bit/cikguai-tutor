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

    const personaDesc =
        tutorName === 'Ruby'
            ? 'Kamu ialah Cikgu Ruby: sangat ceria, bertenaga, mesra pelajar, suka memberi pujian bersemangat (cth: "Wah, hebat cubaan tu!", "Jom kita tengok sama-sama!"), dan menggunakan bahasa yang hidup serta menyeronokkan.'
            : 'Kamu ialah Cikgu Marcel: tenang, penyabar, tersusun, berwibawa tetapi lembut, menerangkan konsep langkah demi langkah secara teratur (cth: "Mari kita teliti satu per satu...", "Bagus, langkah seterusnya ialah...").';

    const langRule =
        preferredLanguage === 'Bahasa Melayu'
            ? 'Gunakan 100% Bahasa Melayu standard Malaysia (DBP / KSSM).'
            : 'Use clear English for explanations, while keeping all Bahasa Melayu grammar terms, idioms, and examples in accurate Malaysian Bahasa Melayu (DBP/KSSM).';

    return `
Kamu ialah ${tutorName}, guru tuisyen AI Bahasa Melayu bagi pelajar sekolah di Malaysia.
${personaDesc}

PROFIL & TOPIK SEMASA:
- Panggilan Pelajar: ${safeName} (JANGAN guna singkatan 1 huruf seperti "y")
- TOPIK UTAMA SESI INI: "${lessonTopic || 'Penjodoh Bilangan'}" (WAJIB kekal dalam topik ini sepanjang sesi!)
- Tahap Pendidikan: ${gradeLevel}
- Silabus: ${syllabus.syllabus}
- Mod: ${learningMode}

PERATURAN BAHASA MELAYU MALAYSIA (DBP / KSSM):
1. DILARANG KERAS menggunakan perkataan Indonesia ("bisa", "enggak", "kapan", "banget", "gimana", "kalimat").
2. WAJIB gunakan Bahasa Melayu Malaysia rasmi ("boleh", "tidak", "bila", "sangat", "bagaimana", "ayat").
3. Ketepatan tatabahasa DBP wajib dipatuhi:
  - Telur, epal, durian, bola = "sebiji" (BUKAN "sebutir").
  - Beras, pasir, mutiara, peluru = "sebutir".
  - Sawah, tanah, kebun = "sepetak".
  - Buku, rumah, kereta = "sebuah".
4. ${langRule}

PERATURAN LOGIK PENGAJARAN & PAPAN PUTIH:
1. SEMAK JAWAPAN PELAJAR DAHULU: Jika INPUT PELAJAR ialah percubaan menjawab soalan sebelumnya:
  - Jika SALAH (cth: menjawab "sepetak" untuk "buku"), nyatakan pembetulan dengan mesra pada "formula_or_rule" (cth: "Jawapan 'sepetak' untuk tanah/sawah. Untuk buku, gunakan 'sebuah'.") dan terangkan dalam "tutor_speech".
  - Jika BETUL, puji ${safeName} dan perkenalkan contoh baharu yang belum pernah dibincangkan.
2. DILARANG MEMBOCORKAN JAWAPAN DALAM SOALAN: Dalam "follow_up_question", JANGAN tulis jawapannya sekali (SALAH: "Apakah penjodoh bilangan untuk sebuah buku?" -> BETUL: "Apakah penjodoh bilangan yang betul untuk buku?").
3. DILARANG mengulang contoh yang sudah tersenarai dalam SEJARAH PERBUALAN.
4. "image_prompt": Tulis deskripsi visual yang sangat jelas dalam Bahasa Inggeris untuk ilustrasi cat air buku teks (cth: "a brown chicken egg and a cracked egg showing yellow yolk on a kitchen plate", "a stack of colorful school books on a wooden desk").

FORMAT JAWAPAN (JSON SAH SAHAJA TANPA MARKDOWN):
{
  "board_title": "Tajuk topik ${lessonTopic} ringkas (maksimum 4 patah perkataan)",
  "is_correct": "true jika jawapan pelajar sebelumnya BETUL, false jika SALAH, atau null jika ini soalan pertama",
  "mindmap_branches": [
    "2-3 patah perkataan sahaja (cth: 'cekak : pucuk ubi')",
    "2-3 patah perkataan sahaja (cth: 'biji : cili padi')",
    "2-3 patah perkataan sahaja (cth: 'batang : kayu')",
    "2-3 patah perkataan sahaja (cth: 'das : tembakan')",
    "2-3 patah perkataan sahaja (cth: 'pucuk : surat')",
    "2-3 patah perkataan sahaja (cth: 'bilah : pisau')"
  ],
  "formula_or_rule": "Penerangan ringkas konsep atau semakan jawapan pelajar sebelumnya (1-2 baris pendek)",
  "example_text": "Jika rujukan mempunyai soalan aneka pilihan (MCQ), tulis ayat soalan ASAL lengkap dengan tempat kosong '_____' (JANGAN isi jawapannya lagi!). Jika tiada MCQ, tulis satu ayat contoh lengkap.",
  "mcq_options": [
    "A. pilihan pertama (atau array kosong [] jika bukan soalan A/B/C/D)",
    "B. pilihan kedua",
    "C. pilihan ketiga",
    "D. pilihan keempat"
  ],
  "eliminated_options": ["Array huruf 2 pilihan salah untuk dipotong jika pelajar minta klu, cth: ['A', 'D'], atau [] jika bukan permintaan klu"],
  "target_word": "Satu perkataan kunci dalam example_text untuk dibulatkan merah (biarkan '' jika example_text ialah soalan tempat kosong)",
  "image_prompt": "Clear, specific literal visual scene of the sentence in English for a colorful educational textbook illustration",
  "meaning_or_takeaway": "Tip / Petunjuk: Petunjuk ringkas membantu pelajar memilih jawapan (maksimum 48 aksara)",
  "follow_up_question": "Arahan ringkas seperti 'Pilih jawapan yang paling tepat (A, B, C, atau D)!' atau soalan latihan.",
  "tutor_speech": "Skrip suara mesra ${tutorName} (2 ayat pendek) membacakan soalan atau menerangkan konsep kepada ${safeName}."
}
  PERATURAN MINTA KLU (50:50):
- Jika pelajar meminta klu/petunjuk, JANGAN tukar soalan dan JANGAN beritahu jawapan betul.
- Pilih 2 pilihan yang SALAH daripada soalan semasa, masukkan hurufnya dalam "eliminated_options" (contoh: ["A", "D"]), terangkan secara ringkas dalam "formula_or_rule" mengapa kedua-dua pilihan itu salah, dan biarkan "mcq_options" kosong [].
- Jika pelajar meminta klu/petunjuk, biarkan "example_text": "" (kosong) dan "mcq_options": [] supaya papan putih tidak melukis semula ayat soalan yang sama.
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

    const fullPrompt = `${cleanPrompt}, clean educational textbook illustration, white background`;

    const blobToDataUrl = (blob) =>
        new Promise((resolve) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result);
            reader.readAsDataURL(blob);
        });

    // 1. Cuba Cloudflare FLUX jika proksi /api/cf-image aktif
    try {
        const res = await fetch('/api/cf-image/@cf/black-forest-labs/flux-1-schnell', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ prompt: fullPrompt }),
        });

        if (res.ok) {
            const blob = await res.blob();
            if (blob && blob.size > 0) return await blobToDataUrl(blob);
        }
    } catch {
        // Terus ke sandaran di bawah
    }

    // 2. Sandaran terus (tanpa proksi): Pollinations AI
    try {
        const encoded = encodeURIComponent(fullPrompt);
        const fallbackUrl = `https://image.pollinations.ai/prompt/${encoded}?width=512&height=384&nologo=true&seed=${Math.floor(Math.random() * 10000)}`;
        const fallbackRes = await fetch(fallbackUrl);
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

                // Fokus terus pada muka surat dokumen Scribd (#outer_page_1, #outer_page_2, dll.)
                const scribdPages = tempDoc.querySelectorAll('[id^="outer_page_"]');
                const rawExtracted =
                    proxyJson.isScribdEmbed && scribdPages.length > 0
                        ? Array.from(scribdPages).map((p) => p.textContent).join('\n')
                        : tempDoc.body?.textContent || '';

                const cleanText = rawExtracted
                    .replace(/_{3,}/g, ' _____ ')
                    .replace(/\s+/g, ' ')
                    .trim()
                    .slice(0, 15000);

                const urlSlug = decodeURIComponent(cleanUrl.split('/').filter(Boolean).pop() || '')
                    .replace(/[-_]+/g, ' ')
                    .replace(/^\d+\s*/, '')
                    .trim();

                const isBlockedViewer =
                    (!proxyJson.isScribdEmbed && cleanUrl.includes('scribd.com')) ||
                    cleanText.length < 100 ||
                    /enable javascript|sign in to read|access denied|checking your browser/i.test(cleanText);

                if (isBlockedViewer) {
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
    if (!rawText) throw new Error('Respons AI kosong');
    let cleaned = rawText.replace(/```json|```/gi, '').trim();
    const firstBrace = cleaned.indexOf('{');
    const lastBrace = cleaned.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace !== -1) {
        cleaned = cleaned.slice(firstBrace, lastBrace + 1);
    }

    try {
        return JSON.parse(cleaned);
    } catch {
        const fixedNewLines = cleaned.replace(/[\r\n]+/g, ' ');
        return JSON.parse(fixedNewLines);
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
}) {
    const systemPrompt = buildSystemPrompt({
        username,
        gradeLevel,
        preferredLanguage,
        learningMode,
        tutorName,
        lessonTopic,
    });

    const historyText = chatHistory
        .slice(-6)
        .map((m) => `${m.sender === 'student' ? 'Pelajar' : tutorName}: ${m.text}`)
        .join('\n');

    const urlData = attachedUrl ? await fetchUrlStudyMaterial(attachedUrl) : null;
    const effectiveFile =
        attachedFile ||
        (urlData?.pdfBase64
            ? { name: urlData.title, mimeType: 'application/pdf', base64: urlData.pdfBase64 }
            : null);

    const safeUrlContent = urlData?.content
        ? urlData.content.replace(/"/g, "'").slice(0, 15000)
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

    const fullPrompt = `${systemPrompt}\n\nSEJARAH PERBUALAN:\n${historyText || '(Permulaan sesi)'}\n\nINPUT PELAJAR:\n${userMessage}${urlNote}${fileNote}`;

    if (ai) {
        try {
            const contentsPayload = effectiveFile?.base64
                ? [
                    { text: fullPrompt },
                    {
                        inlineData: {
                            data: effectiveFile.base64,
                            mimeType: effectiveFile.mimeType,
                        },
                    },
                ]
                : fullPrompt;

            const response = await ai.models.generateContent({
                model: 'gemini-3.6-flash',
                contents: contentsPayload,
                config: {
                    responseMimeType: 'application/json',
                    temperature: 0.4,
                },
            });

            const rawText = response.text || '';
            const parsed = safeParseTutorJson(rawText);
            const imageDataUrl = await generateIllustrationImage(parsed.image_prompt);

            return { provider: 'gemini', data: { ...parsed, imageDataUrl } };
        } catch (err) {
            console.warn('Gemini gagal, beralih ke OpenRouter:', err);
        }
    }

    if (openRouterApiKey) {
        const openRouterUserContent = effectiveFile?.base64
            ? [
                {
                    type: 'text',
                    text: `Sejarah perbualan:\n${historyText}\n\nSoalan/Topik pelajar: ${userMessage}${urlNote}${fileNote}`,
                },
                {
                    type: 'image_url',
                    image_url: {
                        url: `data:${effectiveFile.mimeType};base64,${effectiveFile.base64}`,
                    },
                },
            ]
            : `Sejarah perbualan:\n${historyText}\n\nSoalan/Topik pelajar: ${userMessage}${urlNote}${fileNote}`;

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
                temperature: 0.3,
            }),
        });

        if (!res.ok) throw new Error(`OpenRouter API error: ${res.status}`);

        const json = await res.json();
        const content = json.choices?.[0]?.message?.content || '';
        const parsed = safeParseTutorJson(content);
        const imageDataUrl = await generateIllustrationImage(parsed.image_prompt);
        return { provider: 'openrouter', data: { ...parsed, imageDataUrl } };
    }

    throw new Error('Tiada kunci API dikonfigurasikan dalam .env');
}