import assert from 'node:assert/strict';
import test from 'node:test';
import { createServer } from 'vite';

test('password recovery requests only an email link in an isolated session', async () => {
    process.env.VITE_SUPABASE_URL = 'https://example.invalid';
    process.env.VITE_SUPABASE_PUBLISHABLE_KEY = 'test-only';
    globalThis.window = { location: new URL('https://example.org/MAKI_TW_Businesstrip/?password-recovery=1') };
    const calls = [];
    globalThis.fetch = async (url, options) => {
        calls.push([new URL(url), JSON.parse(options.body)]);
        return Response.json({});
    };
    const server = await createServer({
        server: { middlewareMode: true, hmr: false },
        optimizeDeps: { noDiscovery: true },
    });
    try {
        const { sendRequest } = await server.ssrLoadModule('/src/services/api.ts');
        const { supabase, isPasswordRecovery } = await server.ssrLoadModule('/src/lib/supabase.ts');
        assert.equal(isPasswordRecovery, true);
        assert.equal(supabase.auth.persistSession, false);
        assert.equal((await supabase.auth.getSession()).data.session, null);
        await sendRequest('forgotPassword', { identifier: ' test@example.invalid ', newPassword: 'ignored' });
        assert.equal(calls.length, 1);
        const [[url, body]] = calls;
        assert.equal(url.pathname, '/auth/v1/recover');
        assert.equal(url.searchParams.get('redirect_to'), window.location.href);
        assert.equal(body.email, 'test@example.invalid');
        assert.ok(!('password' in body));
    } finally {
        await server.close();
    }
});
