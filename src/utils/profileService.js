import { supabase } from '../supabaseClient'; // Laraskan laluan jika fail supabase anda berada di src/lib/ atau src/utils/

/**
 * Baca profil terkini dari Supabase berdasarkan ID atau email pengguna
 */
export async function getUserProfile({ id, email }) {
    let query = supabase.from('profiles').select('*');

    // Search: It checks id first, if no id is passed, it cleans the email and searches by email
    if (id) {
        query = query.eq('id', id);
    } else if (email) {
        query = query.eq('email', email.trim().toLowerCase());
    } else {
        return { data: null, error: new Error('ID atau email diperlukan') };
    }

    // Function: returns one profile obj (or null if the user is brand new and doesnt have a row yet, without throw error)
    const { data, error } = await query.maybeSingle();
    return { data, error };
}

/**
 * Simpan atau kemas kini profil & tetapan pengguna ke jadual profiles
 */
export async function updateUserProfile(userData) {
    const cleanEmail = (userData.email || '').trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
        return { data: null, error: new Error('Email tidak sah') };
    }

    const payload = {
        email: cleanEmail,
        ...(userData.password ? { password: userData.password } : {}),
        username: userData.username || cleanEmail.split('@')[0],
        grade_level:
            userData.grade_level ||
            'Bridge & Lower Secondary (Age 12–15 / Std 6 – Form 3)',
        preferred_language: userData.preferred_language || 'English',
        tutor_name: userData.preferred_tutor || 'Marcel',
        plan_tier: (userData.subscription_plan || 'Free').toLowerCase(),
        parent_email: (userData.parent_email || '').trim().toLowerCase() || null,
        speech_speed: Number(userData.speech_speed) || 1.0,
        last_active_at: new Date().toISOString(),
        inactivity_notified: false,
    };

    // Jika ID sudah ada, kemas kini terus berdasarkan ID; jika belum, guna upsert email
    if (userData.id) {
        const { data, error } = await supabase
            .from('profiles')
            .update(payload)
            .eq('id', userData.id)
            .select()
            .maybeSingle();
        return { data, error };
    }

    const { data, error } = await supabase
        .from('profiles')
        .upsert(payload, { onConflict: 'email' })
        .select()
        .maybeSingle();

    return { data, error };
}

// Summary:
// profileService.js acts as the bridge between the React app and the profiles table in Supabase using two async functions: getUserProfile (read) and updateUserProfile (create/update).
// Every time updateUserProfile runs, it refreshes last_active_at to the current timestamp and resets inactivity_notified to false so the n8n re-engagement cycle can trigger again in the future.