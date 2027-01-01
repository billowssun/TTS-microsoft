const { synthesizeSpeech } = require('../lib/azureTts');
const { isAllowed } = require('../lib/access');

// 备用线路：平时浏览器直连微软，只有连不上时才会用到这里
module.exports = async function handler(req, res) {
    res.setHeader('Cache-Control', 'no-store');

    if (req.method !== 'POST') {
        res.setHeader('Allow', 'POST');
        res.status(405).json({ error: 'Method not allowed' });
        return;
    }

    if (!isAllowed(req)) {
        res.status(401).json({ error: '请刷新页面并输入访问密码。' });
        return;
    }

    try {
        const audio = await synthesizeSpeech(req.body);
        res.setHeader('Content-Type', 'audio/mpeg');
        res.status(200).send(audio);
    } catch (error) {
        res.status(error.statusCode || 502).json({ error: error.message || '语音合成失败。' });
    }
};
