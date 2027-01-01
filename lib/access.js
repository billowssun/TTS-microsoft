const crypto = require('crypto');

const COOKIE_NAME = 'tts_access';
const MAX_AGE = 60 * 60 * 24 * 30;

function getPassword() {
    return process.env.APP_ACCESS_PASSWORD || '';
}

function sign(password) {
    return crypto.createHmac('sha256', password).update('tts-access-v1').digest('hex');
}

function safeEqual(a, b) {
    var left = crypto.createHash('sha256').update(String(a)).digest();
    var right = crypto.createHash('sha256').update(String(b)).digest();
    return crypto.timingSafeEqual(left, right);
}

function readCookie(req) {
    var match = (req.headers.cookie || '').match(new RegExp('(?:^|;\\s*)' + COOKIE_NAME + '=([^;]+)'));
    return match ? match[1] : '';
}

// 没配置密码时一律拒绝，避免漏配后变成公开接口
function isAllowed(req) {
    var password = getPassword();
    return Boolean(password) && safeEqual(readCookie(req), sign(password));
}

function checkPassword(input) {
    var password = getPassword();
    return Boolean(password) && typeof input === 'string' && safeEqual(input, password);
}

function buildCookie() {
    return COOKIE_NAME + '=' + sign(getPassword()) + '; Path=/; Max-Age=' + MAX_AGE + '; HttpOnly; Secure; SameSite=Strict';
}

module.exports = { isAllowed: isAllowed, checkPassword: checkPassword, buildCookie: buildCookie };
