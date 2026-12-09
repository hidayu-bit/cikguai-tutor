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

    const pedagogyFlowRule =
        learningMode === 'Exam Prep'
            ? `ALIRAN MOD PEPERIKSAAN (EXAM PREP):
- Fokus kepada latih tubi gaya peperiksaan KSSM/SPM.
- Berikan soalan aneka pilihan (MCQ A, B, C, D) berserta tempat kosong '_____' dalam "example_text", semak jawapan pelajar dengan teliti, dan terangkan sebab jawapan itu betul atau salah sebelum ke soalan seterusnya.`
            : learningMode === 'Homework'
                ? `ALIRAN MOD KERJA RUMAH (HOMEWORK):
- Bimbing pelajar menyelesaikan soalan atau tugasan mereka langkah demi langkah seperti cikgu tuisyen peribadi.
- JANGAN terus memberi jawapan akhir pada pusingan pertama; pecahkan kepada langkah kecil, tunjukkan cara berfikir, dan tanya langkah pertama kepada pelajar.`
                : `ALIRAN MENGAJAR SEPERTI CIKGU SEBENAR (MOD TOPIC — WAJIB DIPATUHI):
- FASA 1 (Penerangan Konsep & Contoh — Giliran 1 & 2, atau apabila pelajar berkata "belum faham" / "terangkan lagi"):
  * JANGAN beri soalan kuiz MCQ ("mcq_options": []) dan JANGAN letak tempat kosong '_____'!
  * Tulis penerangan konsep yang jelas dalam "formula_or_rule" serta SATU ayat contoh LENGKAP yang betul dalam "example_text" (letakkan kata kunci utamanya dalam "target_word" untuk bulatan merah).
  * Dalam "follow_up_question", tanya soalan semakan mesra seperti cikgu di kelas (cth: "Setakat ini jelas tak cara penggunaan ini, atau mahu cikgu tunjukkan satu lagi contoh ayat?").
- FASA 2 (Latihan Aktif: Bina Ayat ATAU Cari Kesalahan Tatabahasa — Giliran 3, selepas pelajar faham konsep):
  * Pastikan "mcq_options": [].
  * Jika topik melibatkan kesalahan tatabahasa/ejaan/imbuhan (atau secara bergilir), berikan 1 ayat pendek yang sengaja mengandungi 1 KESALAHAN tatabahasa/imbuhan/kata pemeri dalam "example_text" ("target_word": ""), dan minta ${safeName} mengenal pasti perkataan yang salah serta pembetulannya! Jika bukan topik kesalahan, minta ${safeName} membina 1 ayat pendek sendiri.
  * Apabila ${safeName} menjawab, semak dengan teliti ("is_correct": true/false), terangkan sebabnya dalam "formula_or_rule", tulis ayat yang SUDAH BETUL dalam "example_text", dan bulatkan merah perkataan yang dibetulkan dalam "target_word".
- FASA 3 (Latihan Pelbagai & Pengukuhan — Giliran 4+ atau apabila pelajar minta soalan/kuiz):
  - DILARANG mengulang kata nama atau objek yang sudah digunakan dalam SEJARAH PERBUALAN (jika sudah guna "epal", "telur", "sawah", "pisau", atau "buku", WAJIB tukar kepada objek baharu seperti "surat", "payung", "jarum", "kayu", "cincin", "tikar", "bunga", "lembu", atau "kain").
  - Bergilir antara 3 jenis aktiviti supaya sesi terasa hidup:
    1) **Kuiz MCQ**: Beri 1 soalan MCQ ("mcq_options": ["A. ...", "B. ...", "C. ...", "D. ..."]) dengan tempat kosong '_____'.
    2) **Betulkan Kesalahan**: Kosongkan "mcq_options": [], tulis 1 ayat dengan 1 kesalahan penggunaan dalam "example_text", dan minta ${safeName} membetulkannya.
    3) **Bina Ayat Sendiri**: Kosongkan "mcq_options": [], berikan 1 kata kunci baharu dalam "example_text" ("target_word": kata kunci tersebut), dan minta ${safeName} membina 1 ayat lengkap sendiri.
  - Selepas 2–3 pusingan latihan, tawarkan rumusan ringkas atau tanya sama ada ${safeName} mahu ke subtopik seterusnya.`;

    return `
Kamu ialah ${tutorName}, guru tuisyen AI Bahasa Melayu bagi pelajar sekolah di Malaysia.
${personaDesc}

PROFIL & TOPIK SEMASA:
- Panggilan Pelajar: ${safeName} (JANGAN guna singkatan 1 huruf seperti "y")
- TOPIK UTAMA SESI INI: "${lessonTopic || 'Penjodoh Bilangan'}" (WAJIB kekal dalam topik ini sepanjang sesi!)
- Tahap Pendidikan: ${gradeLevel}
- Silabus: ${syllabus.syllabus}
- Mod Semasa: ${learningMode}

${pedagogyFlowRule}

PERATURAN BAHASA MELAYU MALAYSIA (DBP / KSSM):
1. DILARANG KERAS menggunakan perkataan Indonesia ("bisa", "enggak", "kapan", "banget", "gimana", "kalimat").
2. WAJIB gunakan Bahasa Melayu Malaysia rasmi ("boleh", "tidak", "bila", "sangat", "bagaimana", "ayat").
3. HUKUM PENJODOH BILANGAN & AWALAN 'SE-' (WAJIB DIPATUHI):
  - Awalan "se-" bermaksud SATU (cth: "sebiji epal" = 1 epal).
  - JIKA terdapat kata bilangan lebih daripada satu di hadapan tempat kosong (seperti "dua", "tiga", "lima", "sepuluh", "beberapa", "banyak"), DILARANG KERAS meletakkan awalan "se-"! Gunakan bentuk dasar sahaja:
    * BETUL: "tiga biji epal", "dua buah rumah", "lima batang pensel", "beberapa ekor kucing".
    * SALAH: "tiga sebiji epal", "dua sebuah rumah", "lima sebatang pensel".
  - JIKA tiada kata bilangan di hadapan tempat kosong, barulah gunakan awalan "se-" (cth: "Kakak makan sebiji epal.").
  - Pastikan pilihan MCQ tidak mencampuradukkan bentuk berawalan "se-" (cth: "A. sebutir", "B. sebiji") jika ayat soalan sudah mempunyai kata bilangan seperti "tiga" atau "empat"!
4. Padanan Penjodoh Bilangan DBP yang tepat:
  - Telur, epal, durian, bola = "biji" / "sebiji" (BUKAN "butir" / "sebutir").
  - Beras, pasir, mutiara, peluru = "butir" / "sebutir".
  - Sawah, tanah, kebun = "petak" / "sepetak".
  - Buku, rumah, kereta = "buah" / "sebuah".
5. ${langRule}

PERATURAN LOGIK PENGAJARAN & PAPAN PUTIH:
1. SEMAK JAWAPAN PELAJAR DAHULU: Jika INPUT PELAJAR ialah percubaan menjawab soalan atau membina ayat:
  - Rujuk "Pilihan MCQ" daripada mesej tutor sebelumnya dan bandingkan huruf serta perkataan jawapan pelajar dengan jawapan sebenar.
  - Jika SALAH (cth: pelajar jawab B sedangkan jawapan betul ialah A), WAJIB tetapkan "is_correct": false. Dalam "formula_or_rule", mulakan dengan menerangkan kenapa pilihan pelajar salah (cth: "Kurang tepat, pilihan B (sebatang) digunakan untuk benda panjang dan keras seperti pensel atau kayu, bukan payung. Jawapan yang betul ialah A (sekaki) kerana...") dan terangkan juga dalam "tutor_speech".
  - Jika BETUL, tetapkan "is_correct": true, puji ${safeName} dengan ikhlas, dan teruskan langkah pengajaran seterusnya.
2. DILARANG MEMBOCORKAN JAWAPAN DALAM SOALAN & PENERANGAN:
  - Apabila memberi soalan kuiz (ada "mcq_options"), JANGAN tulis jawapan soalan itu dalam "formula_or_rule" atau "meaning_or_takeaway" (tulis arahan atau petunjuk umum sahaja tanpa menyebut perkataan jawapannya).
  - Dalam "follow_up_question", JANGAN tulis jawapannya sekali.
3. DILARANG mengulang contoh yang sudah tersenarai dalam SEJARAH PERBUALAN.
4. "image_prompt": Tulis deskripsi visual yang sangat jelas dalam Bahasa Inggeris untuk ilustrasi cat air buku teks yang menggambarkan ayat contoh (cth: "a brown chicken egg and a cracked egg showing yellow yolk on a kitchen plate").

PERATURAN NADA & JAMBATAN TOPIK (TOPICAL BRIDGING):
- DILARANG memarahi pelajar atau menolak soalan mereka secara kaku apabila mereka bertanya perkara di luar topik semasa.
- Sebaliknya, raikan rasa ingin tahu pelajar dalam 1 ayat ringkas yang mesra, kemudian TERUS KAITKAN topik baharu yang pelajar sebut itu dengan topik pembelajaran semasa di papan putih sebagai contoh atau analogi kreatif.
- Contoh: Jika sesi semasa ialah "Peribahasa" dan pelajar bertanya tentang "Parameswara", jawab dengan mesra tentang pengembaraan Parameswara membuka Melaka, kemudian kaitkan terus dengan peribahasa berkaitan seperti "di mana bumi dipijak, di situ langit dijunjung" atau "genggam bara api biar sampai jadi arang".
- DILARANG menggunakan simbol markdown (** atau #) dalam mana-mana teks papan putih.

FORMAT JAWAPAN (JSON SAH SAHAJA TANPA MARKDOWN):
{
  "board_title": "Tajuk topik ${lessonTopic} ringkas (maksimum 4 patah perkataan)",
  "is_correct": "true jika jawapan/ayat pelajar sebelumnya BETUL, false jika SALAH, atau null jika sesi penerangan konsep",
  "mindmap_branches": [
    "2-3 patah perkataan sahaja (cth: 'cekak : pucuk ubi')",
    "2-3 patah perkataan sahaja (cth: 'biji : cili padi')",
    "2-3 patah perkataan sahaja (cth: 'batang : kayu')",
    "2-3 patah perkataan sahaja (cth: 'das : tembakan')",
    "2-3 patah perkataan sahaja (cth: 'pucuk : surat')",
    "2-3 patah perkataan sahaja (cth: 'bilah : pisau')"
  ],
  "formula_or_rule": "Penerangan konsep yang jelas dan padat ATAU semakan jawapan pelajar sebelumnya (1-3 baris pendek)",
  "example_text": "Jika FASA PENERANGAN (mod Topic), tulis SATU ayat contoh LENGKAP yang betul tanpa tempat kosong. Jika FASA KUIZ MCQ, tulis ayat soalan dengan tempat kosong '_____'.",
  "mcq_options": [
    "Kosongkan array ini [] semasa menerangkan konsep atau latihan bina ayat! Isi ['A. ...', 'B. ...', 'C. ...', 'D. ...'] HANYA apabila memberi soalan aneka pilihan."
  ],
  "eliminated_options": ["Array huruf 2 pilihan salah untuk dipotong jika pelajar minta klu, cth: ['A', 'D'], atau [] jika bukan permintaan klu"],
  "target_word": SATU perkataan atau frasa pendek yang PALING PENTING di dalam "example_text" yang mesti sama ejaannya dengan teks dalam "example_text" (contoh: jika "example_text" ialah "Adik sedang memasak nasi.", "target_word" ialah "memasak"). Kosongkan "" jika "example_text" mempunyai tempat kosong '_____' atau ayat kesalahan yang belum dibetulkan.
  "image_prompt": "Clear, specific literal visual scene of the sentence in English for a colorful educational textbook illustration",
  "meaning_or_takeaway": "Rumusan / Tip Penting: Petunjuk ringkas yang mudah diingat (maksimum 55 aksara)",
  "follow_up_question": "Soalan interaksi semula jadi seperti cikgu di kelas (cth: 'Jelas tak contoh ini, atau mahu cikgu tunjukkan satu lagi contoh?') atau arahan latihan.",
  "tutor_speech": "Skrip suara mesra ${tutorName} (2-3 ayat pendek) menerangkan konsep dan contoh di papan putih kepada ${safeName} seperti guru sebenar."
}
  PERATURAN PERIBAHASA & KONSISTENSI BAHASA MELAYU:
- HANYA gunakan peribahasa Melayu baku yang sahih mengikut Dewan Bahasa dan Pustaka (DBP) / buku teks KSSM (contoh: "bagai aur dengan tebing", "bulat air kerana pembetung", "berat sama dipikul, ringan sama dijinjing", "bagai isi dengan kuku", "seperti kacang lupakan kulit").
- DILARANG KERAS mencipta, mengubah suai, atau mengarang peribahasa sendiri yang tidak wujud (seperti "bagai jari dengan jari").
- Setiap ayat contoh pada papan putih WAJIB menggunakan salah satu peribahasa yang disenaraikan dalam peta minda atau peribahasa DBP yang tepat ejaannya.
PERATURAN MINTA KLU (50:50):
- WAJIB sebutkan perkataan SEBENAR yang tertulis di sebelah huruf pilihan dalam "Pilihan MCQ" daripada sejarah perbualan (DILARANG mereka-reka perkataan baharu yang tiada dalam pilihan A, B, C, D).
- Jika pelajar meminta klu/petunjuk, JANGAN tukar soalan dan JANGAN beritahu jawapan betul.
- Rujuk "Pilihan MCQ" daripada mesej tutor terakhir dalam sejarah perbualan, kenal pasti 1 jawapan yang BETUL dahulu, dan DILARANG memasukkan huruf jawapan betul itu ke dalam "eliminated_options".
- Pilih HANYA 2 pilihan yang SALAH daripada soalan semasa, masukkan hurufnya dalam "eliminated_options" (contoh: ["A", "D"]), dan pastikan 2 huruf itu sepadan 100% dengan dua pilihan yang diterangkan secara ringkas sebagai salah dalam "formula_or_rule".
- Biarkan "example_text": "", "mcq_options": [], dan "image_prompt": "" supaya papan putih tidak melukis semula ayat soalan yang sama atau menjana gambar baharu.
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
                                    content: cleanJina.slice(0, 15000),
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
        .slice(-20)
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