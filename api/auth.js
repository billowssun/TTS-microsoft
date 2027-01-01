const { isAllowed, checkPassword, buildCookie } = require('../lib/access');

module.exports = function handler(req, res) {
    res.setHeader('Cache-Control', 'no-store');

    if (req.method === 'GET') {
        var ok = isAllowed(req);
        res.status(ok ? 200 : 401).json({ ok: ok });
        return;
    }

    if (req.method !== 'POST') {
        res.setHeader('Allow', 'GET, POST');
        res.status(405).json({ error: 'Method not allowed' });
        return;
    }

    if (!checkPassword(req.body && req.body.password)) {
        res.status(401).json({ error: '密码不正确。' });
        return;
    }

    res.setHeader('Set-Cookie', buildCookie());
    res.status(200).json({ ok: true });
};
