import { supabase } from '../supabaseClient';

// Jana tajuk secara auto (max 48 char), if takde,letak default sesi pembelajaran baharu
// Relation dengan n8n: disimpan dalam title, ditarik sql sebagai last_topic
export const generateConciseBoardTitle = ({ topic, fileName, url }) => {
    if (topic && topic.trim()) {
        const clean = topic.trim().replace(/\s+/g, ' ');
        return clean.length > 48 ? `${clean.slice(0, 45).trim()}...` : clean;
    }
    if (fileName && fileName.trim()) {
        const noExt = fileName.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ').trim();
        return noExt.length > 48 ? `${noExt.slice(0, 45).trim()}...` : noExt;
    }
    if (url && url.trim()) {
        try {
            const slug = decodeURIComponent(url.split('/').filter(Boolean).pop() || '')
                .replace(/[-_]+/g, ' ')
                .replace(/^\d+\s*/, '')
                .trim();
            if (slug) return slug.length > 48 ? `${slug.slice(0, 45).trim()}...` : slug;
        } catch { }
        return 'Bahan Rujukan Pautan';
    }
    return 'Sesi Pembelajaran Baharu';
};

export const extractBoardSnapshotJson = (editorInstance) => {
    if (!editorInstance) return null;

    try {
        // 1. tldraw v2.1+ / v3 editor.getSnapshot()
        if (typeof editorInstance.getSnapshot === 'function') {
            return JSON.parse(JSON.stringify(editorInstance.getSnapshot()));
        }

        // 2. tldraw v2.0 store.serialize()
        if (editorInstance.store && typeof editorInstance.store.serialize === 'function') {
            return JSON.parse(
                JSON.stringify({
                    store: editorInstance.store.serialize(),
                    schema:
                        typeof editorInstance.store.schema?.serialize === 'function'
                            ? editorInstance.store.schema.serialize()
                            : undefined,
                })
            );
        }

        // 3. Universal fallback: grab all records from store
        if (editorInstance.store && typeof editorInstance.store.allRecords === 'function') {
            const records = {};
            for (const rec of editorInstance.store.allRecords()) {
                records[rec.id] = rec;
            }
            return JSON.parse(JSON.stringify({ store: records }));
        }
    } catch (err) {
        console.error('Failed to extract tldraw snapshot:', err);
    }
    return null;
};
export const restoreBoardSnapshotToEditor = (editorInstance, snapshotJson) => {
    if (!editorInstance || !snapshotJson || typeof snapshotJson !== 'object') {
        console.warn('Tiada snapshotJson sah untuk dipulihkan:', snapshotJson);
        return false;
    }

    console.log('Memulihkan snapshot papan putih:', snapshotJson);

    try {
        // 1. Cuba tldraw loadSnapshot rasmi dahulu
        if (typeof editorInstance.loadSnapshot === 'function') {
            try {
                editorInstance.loadSnapshot(snapshotJson);
            } catch (loadErr) {
                console.warn('loadSnapshot gagal, guna sandaran manual:', loadErr);
            }

            if (editorInstance.getCurrentPageShapeIds().size > 0) {
                setTimeout(() => {
                    editorInstance.zoomToFit({ animation: { duration: 300 } });
                }, 100);
                return true;
            }
        }

        // 2. Sandaran selamat: ekstrak hanya rekod 'shape' dan 'asset'
        const rawRecords =
            snapshotJson.document?.store ||
            snapshotJson.store ||
            snapshotJson;

        if (editorInstance.store && typeof editorInstance.store.put === 'function' && rawRecords) {
            const currentPageId = editorInstance.getCurrentPageId();
            const recordsArray = Object.values(rawRecords)
                .filter((rec) => rec && typeof rec === 'object' && rec.id && (rec.typeName === 'shape' || rec.typeName === 'asset'))
                .map((rec) =>
                    rec.typeName === 'shape'
                        ? { ...rec, parentId: currentPageId }
                        : rec
                );

            console.log('Jumlah bentuk (shapes/assets) ditemui untuk dipulihkan:', recordsArray.length);

            if (recordsArray.length > 0) {
                editorInstance.store.mergeRemoteChanges(() => {
                    editorInstance.store.put(recordsArray);
                });
                setTimeout(() => {
                    editorInstance.zoomToFit({ animation: { duration: 300 } });
                }, 100);
                return true;
            }
        }
    } catch (err) {
        console.error('Failed to restore tldraw snapshot:', err);
    }
    return false;
};

// Dari table lesson_boards based on user email, susun paling latest kat atas
// Relation dengan n8n: susunan desc sama logik
export const fetchUserLessonBoards = async (userEmail) => {
    const cleanEmail = (userEmail || '').toLowerCase().trim();
    if (!cleanEmail) return [];

    const { data, error } = await supabase
        .from('lesson_boards')
        .select('id, title, learning_mode, updated_at')
        .eq('user_email', cleanEmail)
        .order('updated_at', { ascending: false });

    if (error) {
        console.error('Error fetching saved lesson boards:', error);
        return [];
    }
    return Array.isArray(data) ? data : [];
};

// Memuatkan data penuh bagi satu sesi pelajaran termasuk lajur chat_history dan board_snapshot
// Relation dengan n8n, lajur chat_history yang ditarik sql oleh n8n sebagai lesson_context supaya gemini dapat hurai topik pendek seperti KG KM menjadi ayat penuh
export const fetchFullLessonBoardById = async (boardId) => {
    if (!boardId) return null;

    const { data, error } = await supabase
        .from('lesson_boards')
        .select('id, title, learning_mode, chat_history, board_snapshot, updated_at')
        .eq('id', boardId)
        .single();

    if (error) {
        console.error('Error fetching full lesson board:', error);
        return null;
    }
    return data;
};

// Summary: boardStorage.js menguruskan penyimpanan dan pengambilan rekod lesson_boards daaripada Supabase, especially to create title (last_topic) dan susun sesi mengikut updated_at terkini bersama chat_history (lesson_context) yang digunakan oleh n8n