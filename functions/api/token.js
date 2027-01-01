import { json, methodNotAllowed, isAllowed, speechConfig } from '../../lib/pages.mjs';

// 换一张 10 分钟有效的临时令牌，浏览器拿它直连微软，密钥不离开服务端
export async function onRequest({ request, env }) {
    if (request.method !== 'GET') return methodNotAllowed('GET');
    if (!await isAllowed(request, env)) return json(401, { error: '请刷新页面并输入访问密码。' });

    const config = speechConfig(env);
    if (!config) return json(500, { error: '服务端未配置 SPEECH_KEY。' });
    try {
        const response = await fetch('https://' + config.region + '.api.cognitive.microsoft.com/sts/v1.0/issueToken', {
            method: 'POST',
            headers: { 'Ocp-Apim-Subscription-Key': config.key },
            body: ''
        });
        if (!response.ok) return json(502, { error: '获取微软临时令牌失败，HTTP ' + response.status });
        return json(200, { token: await response.text(), region: config.region });
    } catch (error) {
        return json(502, { error: '获取临时令牌失败。' });
    }
}
