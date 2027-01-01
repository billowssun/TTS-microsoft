// Cloudflare Pages 版的公共部分；Vercel 版在 access.js 和 azureTts.js，两边规则一致
const COOKIE_NAME = 'tts_access';
const MAX_AGE = 60 * 60 * 24 * 30;
const DEFAULT_REGION = 'southeastasia';
const encoder = new TextEncoder();

export function json(status, data, headers) {
    return Response.json(data, { status, headers: { 'Cache-Control': 'no-store', ...headers } });
}

export function methodNotAllowed(allow) {
    return json(405, { error: 'Method not allowed' }, { Allow: allow });
}

async function sign(password) {
    const key = await crypto.subtle.importKey('raw', encoder.encode(password), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
    const mac = new Uint8Array(await crypto.subtle.sign('HMAC', key, encoder.encode('tts-access-v1')));
    return Array.from(mac, byte => byte.toString(16).padStart(2, '0')).join('');
}

// 先各自取摘要再逐位比较，耗时不随内容变化
async function safeEqual(a, b) {
    const [left, right] = (await Promise.all([a, b].map(value => crypto.subtle.digest('SHA-256', encoder.encode(value)))))
        .map(buffer => new Uint8Array(buffer));
    let diff = 0;
    for (let i = 0; i < left.length; i++) diff |= left[i] ^ right[i];
    return diff === 0;
}

// 没配置密码时一律拒绝，避免漏配后变成公开接口
export async function isAllowed(request, env) {
    const password = env.APP_ACCESS_PASSWORD;
    if (!password) return false;
    const match = (request.headers.get('Cookie') || '').match(new RegExp('(?:^|;\\s*)' + COOKIE_NAME + '=([^;]+)'));
    return Boolean(match) && safeEqual(match[1], await sign(password));
}

export async function checkPassword(input, env) {
    const password = env.APP_ACCESS_PASSWORD;
    return Boolean(password) && typeof input === 'string' && safeEqual(input, password);
}

export async function buildCookie(env) {
    return COOKIE_NAME + '=' + await sign(env.APP_ACCESS_PASSWORD) + '; Path=/; Max-Age=' + MAX_AGE + '; HttpOnly; Secure; SameSite=Strict';
}

export function speechConfig(env) {
    return env.SPEECH_KEY ? { key: env.SPEECH_KEY, region: env.SPEECH_REGION || DEFAULT_REGION } : null;
}
