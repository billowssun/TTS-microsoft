import { json, methodNotAllowed, isAllowed, checkPassword, buildCookie } from '../../lib/pages.mjs';

export async function onRequest({ request, env }) {
    if (request.method === 'GET') {
        const ok = await isAllowed(request, env);
        return json(ok ? 200 : 401, { ok });
    }
    if (request.method !== 'POST') return methodNotAllowed('GET, POST');

    const body = await request.json().catch(() => null);
    if (!await checkPassword(body && body.password, env)) return json(401, { error: '密码不正确。' });
    return json(200, { ok: true }, { 'Set-Cookie': await buildCookie(env) });
}
