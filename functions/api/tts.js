import { json, methodNotAllowed, isAllowed, speechConfig } from '../../lib/pages.mjs';

const MAX_SSML_LENGTH = 20000;
const OUTPUT_FORMAT = 'audio-24khz-96kbitrate-mono-mp3';

// 备用线路：平时浏览器直连微软，只有连不上时才会用到这里
export async function onRequest({ request, env }) {
    if (request.method !== 'POST') return methodNotAllowed('POST');
    if (!await isAllowed(request, env)) return json(401, { error: '请刷新页面并输入访问密码。' });

    const body = await request.json().catch(() => null);
    const ssml = body && body.ssml;
    if (typeof ssml !== 'string' || !ssml) return json(400, { error: '页面已更新，请刷新后重试。' });
    if (ssml.length > MAX_SSML_LENGTH) return json(400, { error: '单段文本过长。' });

    const config = speechConfig(env);
    if (!config) return json(500, { error: '服务端未配置 SPEECH_KEY。' });
    try {
        const response = await fetch('https://' + config.region + '.tts.speech.microsoft.com/cognitiveservices/v1', {
            method: 'POST',
            headers: {
                'Ocp-Apim-Subscription-Key': config.key,
                'Content-Type': 'application/ssml+xml',
                'X-Microsoft-OutputFormat': OUTPUT_FORMAT,
                'User-Agent': 'tts-microsoft'
            },
            body: ssml
        });
        if (!response.ok) {
            const detail = await response.text().catch(() => '');
            const status = response.status === 429 ? 429 : (response.status < 500 ? 400 : 502);
            return json(status, { error: detail || ('Azure TTS 请求失败，HTTP ' + response.status) });
        }
        // 音频边收边发，不在内存里攒整段
        return new Response(response.body, { headers: { 'Content-Type': 'audio/mpeg', 'Cache-Control': 'no-store' } });
    } catch (error) {
        return json(502, { error: '语音合成失败。' });
    }
}
