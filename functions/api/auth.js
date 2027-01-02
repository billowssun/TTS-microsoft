import { json, methodNotAllowed, isAllowed, checkPassword, buildCookie, publicDb, LIMITS, APP } from '../../lib/pages.mjs';
import { remaining } from '../../lib/quota.mjs';

export async function onRequest({ request, env }) {
    if (request.method === 'GET') {
        if (await isAllowed(request, env)) return json(200, { ok: true });
        const db = publicDb(env);
        if (!db) return json(401, { ok: false });
        const left = await remaining(request, db, APP, LIMITS).catch(() => null);
        return left === null ? json(401, { ok: false }) : json(200, { ok: true, public: true, left, limit: LIMITS.personUnits });
    }
    if (request.method !== 'POST') return methodNotAllowed('GET, POST');

    const body = await request.json().catch(() => null);
    if (!await checkPassword(body && body.password, env)) return json(401, { error: '密码不正确。' });
    return json(200, { ok: true }, { 'Set-Cookie': await buildCookie(env) });
}
