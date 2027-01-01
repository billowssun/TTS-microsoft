const DEFAULT_REGION = 'southeastasia';
const MAX_SSML_LENGTH = 20000;
const OUTPUT_FORMAT = 'audio-24khz-96kbitrate-mono-mp3';

function fail(statusCode, message) {
    var error = new Error(message);
    error.statusCode = statusCode;
    return error;
}

function getConfig() {
    var key = process.env.SPEECH_KEY;
    if (!key) {
        throw fail(500, '服务端未配置 SPEECH_KEY。');
    }
    return { key: key, region: process.env.SPEECH_REGION || DEFAULT_REGION };
}

// 换一张 10 分钟有效的临时令牌，浏览器拿它直连微软，密钥不离开服务端
async function issueToken() {
    var config = getConfig();
    var response = await fetch('https://' + config.region + '.api.cognitive.microsoft.com/sts/v1.0/issueToken', {
        method: 'POST',
        headers: { 'Ocp-Apim-Subscription-Key': config.key },
        body: ''
    });
    if (!response.ok) {
        throw fail(502, '获取微软临时令牌失败，HTTP ' + response.status);
    }
    return { token: await response.text(), region: config.region };
}

// 备用线路：浏览器连不上微软时，由服务端代为合成一段
async function synthesizeSpeech(payload) {
    var ssml = payload && payload.ssml;
    if (typeof ssml !== 'string' || !ssml) {
        throw fail(400, '页面已更新，请刷新后重试。');
    }
    if (ssml.length > MAX_SSML_LENGTH) {
        throw fail(400, '单段文本过长。');
    }

    var config = getConfig();
    var response = await fetch('https://' + config.region + '.tts.speech.microsoft.com/cognitiveservices/v1', {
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
        var detail = await response.text().catch(function() { return ''; });
        var status = response.status === 429 ? 429 : (response.status < 500 ? 400 : 502);
        throw fail(status, detail || ('Azure TTS 请求失败，HTTP ' + response.status));
    }
    return Buffer.from(await response.arrayBuffer());
}

module.exports = { issueToken: issueToken, synthesizeSpeech: synthesizeSpeech };
