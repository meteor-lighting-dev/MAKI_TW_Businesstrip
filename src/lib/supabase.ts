import { createClient } from '@supabase/supabase-js';

const rawUrl = import.meta.env.VITE_SUPABASE_URL?.trim() || '';
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim() || '';

export const supabaseUrl = rawUrl
    .replace(/\/rest\/v1\/?$/i, '')
    .replace(/\/+$/, '');

if (!supabaseUrl) throw new Error('VITE_SUPABASE_URL is not defined');
if (!supabaseKey) throw new Error('VITE_SUPABASE_PUBLISHABLE_KEY is not defined');

// Capture the callback before Auth consumes the fragment. Never fall back
// to a previously signed-in account when a recovery link is invalid.
export const isPasswordRecovery = new URLSearchParams(window.location.search).has('password-recovery')
    || new URLSearchParams(window.location.hash.slice(1)).get('type') === 'recovery';

export const supabase = createClient(supabaseUrl, supabaseKey, {
    auth: {
        persistSession: !isPasswordRecovery,
        ...(isPasswordRecovery ? { storageKey: 'maki-recovery' } : {}),
        autoRefreshToken: true,
        detectSessionInUrl: true,
        // This is a client-only GitHub Pages app. The implicit recovery flow
        // lets users open password-reset emails on a different browser/device.
        flowType: 'implicit',
    },
});
