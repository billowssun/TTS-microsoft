import { json, methodNotAllowed, isAllowed, speechConfig, publicDb } from '../../lib/pages.mjs';

// 没输密码的人拿不到临时令牌，音色列表由这里代取，在 Cloudflare 上缓存一天
export async function onRequest({ request, env, waitUntil }) {
    if (request.method !== 'GET') return methodNotAllowed('GET');
    if (!publicDb(env) && !await isAllowed(request, env)) return json(401, { error: '请刷新页面并输入访问密码。' });

    const cache = caches.default;
    const key = new Request(new URL('/api/voices', request.url));
    const hit = await cache.match(key);
    if (hit) return hit;

    const config = speechConfig(env);
    if (!config) return json(500, { error: '服务端未配置 SPEECH_KEY。' });
    try {
        const response = await fetch('https://' + config.region + '.tts.speech.microsoft.com/cognitiveservices/voices/list', {
            headers: { 'Ocp-Apim-Subscription-Key': config.key }
        });
        if (!response.ok) return json(502, { error: '音色列表读取失败，HTTP ' + response.status });
        const result = new Response(response.body, {
            headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=86400' }
        });
        waitUntil(cache.put(key, result.clone()));
        return result;
    } catch (error) {
        return json(502, { error: '音色列表读取失败。' });
    }
}
