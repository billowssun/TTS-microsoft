const { issueToken } = require('../lib/azureTts');
const { isAllowed } = require('../lib/access');

module.exports = async function handler(req, res) {
    res.setHeader('Cache-Control', 'no-store');

    if (req.method !== 'GET') {
        res.setHeader('Allow', 'GET');
        res.status(405).json({ error: 'Method not allowed' });
        return;
    }

    if (!isAllowed(req)) {
        res.status(401).json({ error: '请刷新页面并输入访问密码。' });
        return;
    }

    try {
        res.status(200).json(await issueToken());
    } catch (error) {
        res.status(error.statusCode || 502).json({ error: error.message || '获取临时令牌失败。' });
    }
};
