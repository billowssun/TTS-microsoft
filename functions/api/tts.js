import { json, methodNotAllowed, isAllowed, speechConfig, publicDb, billableUnits, LIMITS, APP } from '../../lib/pages.mjs';
import { reserve, sameOrigin } from '../../lib/quota.mjs';

const MAX_SSML_LENGTH = 20000;
const OUTPUT_FORMAT = 'audio-24khz-96kbitrate-mono-mp3';

// 输过密码的人平时由浏览器直连微软，连不上才走这里；没输密码的人只走这里，按字数限量
export async function onRequest({ request, env }) {
    if (request.method !== 'POST') return methodNotAllowed('POST');
    const owner = await isAllowed(request, env);
    const db = owner ? null : publicDb(env);
    if (!owner && !db) return json(401, { error: '请刷新页面并输入访问密码。' });
    if (!owner && !sameOrigin(request)) return json(403, { error: '只接受本站页面发来的请求。' });

    const body = await request.json().catch(() => null);
    const ssml = body && body.ssml;
    if (typeof ssml !== 'string' || !ssml) return json(400, { error: '页面已更新，请刷新后重试。' });
    if (ssml.length > MAX_SSML_LENGTH) return json(400, { error: '单段文本过长。' });

    const config = speechConfig(env);
    if (!config) return json(500, { error: '服务端未配置 SPEECH_KEY。' });

    let quota = null;
    if (!owner) {
        const units = billableUnits(ssml);
        if (units > LIMITS.requestUnits) return json(400, { error: '单段文本过长。' });
        try {
            quota = await reserve(request, db, APP, units, LIMITS);
        } catch (error) {
            return json(503, { error: '限量计数暂时不可用，请稍后再试。' });
        }
        if (!quota.ok) {
            return json(429, { limit: quota.reason, error: quota.reason === 'person' ? '你今天的免费字数用完了，明天零点恢复。' : '今天全站的免费字数用完了，明天零点恢复。' });
        }
    }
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
            // 没合成出来微软不收字数，退回去；次数不退，防止反复试错
            if (quota) await quota.refund();
            const detail = await response.text().catch(() => '');
            // 401 和 403 是密钥或区域填错了，不是访客的问题
            const keyProblem = response.status === 401 || response.status === 403;
            const status = keyProblem ? 403 : response.status === 429 ? 429 : (response.status < 500 ? 400 : 502);
            return json(status, { error: detail || ('Azure TTS 请求失败，HTTP ' + response.status) });
        }
        // 音频边收边发，不在内存里攒整段
        return new Response(response.body, { headers: { 'Content-Type': 'audio/mpeg', 'Cache-Control': 'no-store' } });
    } catch (error) {
        if (quota) await quota.refund().catch(() => {});
        return json(502, { error: '语音合成失败。' });
    }
}
