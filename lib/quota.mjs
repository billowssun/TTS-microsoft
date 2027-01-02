// 不用密码的限量保护：每人每天、全站每天各有上限，到量就停，第二天零点（北京时间）恢复。
// 计数放在 D1。没有绑定数据库时一律不放行，不会变成无限制的公开接口。
const encoder = new TextEncoder();
const SITE = '*';
let saltCache = null;

const SCHEMA = [
    'CREATE TABLE IF NOT EXISTS usage (app TEXT NOT NULL, day TEXT NOT NULL, who TEXT NOT NULL, units INTEGER NOT NULL, calls INTEGER NOT NULL, PRIMARY KEY (app, day, who)) WITHOUT ROWID',
    'CREATE TABLE IF NOT EXISTS salts (day TEXT PRIMARY KEY, salt TEXT NOT NULL) WITHOUT ROWID'
];

export function today(now = Date.now()) {
    return new Date(now + 8 * 3600 * 1000).toISOString().slice(0, 10);
}

// 每天换一次随机盐，隔天删除，所以库里的记录反推不出访客的 IP
async function dailySalt(db, day) {
    if (saltCache && saltCache.day === day) return saltCache.salt;
    const read = () => db.prepare('SELECT salt FROM salts WHERE day = ?').bind(day).first('salt');
    let salt = await read().catch(() => null);
    if (!salt) {
        await db.batch(SCHEMA.map(sql => db.prepare(sql)));
        await db.batch([
            db.prepare('INSERT OR IGNORE INTO salts (day, salt) VALUES (?, lower(hex(randomblob(16))))').bind(day),
            db.prepare('DELETE FROM salts WHERE day < ?').bind(day),
            db.prepare('DELETE FROM usage WHERE day < ?').bind(day)
        ]);
        salt = await read();
    }
    saltCache = { day, salt };
    return salt;
}

// IPv6 按前 64 位算同一个人，否则换个尾号就能绕过
export function networkOf(ip) {
    if (!ip || !ip.includes(':')) return ip || 'unknown';
    const [head, tail] = ip.split('::');
    const left = head ? head.split(':') : [];
    const right = tail ? tail.split(':') : [];
    const full = ip.includes('::') ? [...left, ...Array(Math.max(0, 8 - left.length - right.length)).fill('0'), ...right] : left;
    return full.slice(0, 4).map(part => part.replace(/^0+(?=.)/, '').toLowerCase()).join(':');
}

async function visitor(request, db, day) {
    const salt = await dailySalt(db, day);
    const data = encoder.encode(salt + '|' + networkOf(request.headers.get('CF-Connecting-IP')));
    const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', data));
    return Array.from(digest.slice(0, 12), byte => byte.toString(16).padStart(2, '0')).join('');
}

export function sameOrigin(request) {
    const origin = request.headers.get('Origin');
    return Boolean(origin) && origin === new URL(request.url).origin;
}

const ADD = 'INSERT INTO usage (app, day, who, units, calls) VALUES (?1, ?2, ?3, ?4, ?5) ' +
    'ON CONFLICT (app, day, who) DO UPDATE SET units = units + ?4, calls = calls + ?5 RETURNING units, calls';

// 先加后查：加法在数据库里是原子的，同时来很多请求也不会一起钻空子
export async function reserve(request, db, app, units, limits) {
    const day = today();
    const who = await visitor(request, db, day);
    const add = (n, calls) => db.batch([SITE, who].map(id => db.prepare(ADD).bind(app, day, id, n, calls)));
    const [site, person] = (await add(units, 1)).map(result => result.results[0]);
    const reason = person.units > limits.personUnits || person.calls > limits.personCalls ? 'person' :
        site.units > limits.siteUnits || site.calls > limits.siteCalls ? 'site' : null;
    const refund = () => add(-units, 0);
    if (reason) await refund();
    return { ok: !reason, reason, refund };
}

export async function remaining(request, db, app, limits) {
    const day = today();
    const who = await visitor(request, db, day);
    const { results } = await db.prepare('SELECT who, units, calls FROM usage WHERE app = ? AND day = ? AND who IN (?, ?)')
        .bind(app, day, SITE, who).all();
    const used = id => results.find(row => row.who === id) || { units: 0, calls: 0 };
    const site = used(SITE), person = used(who);
    if (person.calls >= limits.personCalls || site.calls >= limits.siteCalls) return 0;
    return Math.max(0, Math.min(limits.personUnits - person.units, limits.siteUnits - site.units));
}
