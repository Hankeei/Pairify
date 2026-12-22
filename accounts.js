const { createHash, randomBytes, scrypt, timingSafeEqual } = require('node:crypto');
const { promisify } = require('node:util');

const deriveKey = promisify(scrypt);
const scryptOptions = { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 };
const sessionLifetime = 7 * 24 * 60 * 60;
const profile = 'id, name, email, phone, privacy, score';

function init(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY,
      name TEXT NOT NULL UNIQUE COLLATE NOCASE,
      email TEXT UNIQUE COLLATE NOCASE,
      phone TEXT,
      password TEXT,
      privacy TEXT NOT NULL DEFAULT '{}',
      score INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS sessions_user ON sessions(user_id);
    CREATE INDEX IF NOT EXISTS sessions_expiry ON sessions(expires);
    DELETE FROM sessions WHERE expires <= unixepoch();
  `);
  const seed = db.prepare(`
    INSERT INTO users (id, name, email, phone, score) VALUES (?, ?, ?, '', ?)
    ON CONFLICT(id) DO NOTHING
  `);
  const people = [
    ['Alex Ho', 11], ['Jamie Lau', 24], ['Chloe Ng', 19], ['Leo Chan', 15],
    ['Kay Wong', 14], ['Sam Ko', 12], ['Mia Lee', 9], ['Ryan Ma', 8],
    ['Grace Yip', 6], ['Ian Li', 5],
  ];
  people.forEach(([name, score], i) => {
    seed.run(i + 1, name, `${name.split(' ')[0].toLowerCase()}@example.test`, score);
  });
}

function fail(status, message) {
  throw Object.assign(new Error(message), { status });
}

function tokenHash(token) {
  return createHash('sha256').update(token).digest('hex');
}

function sessionKey(req) {
  const token = req.headers.cookie?.match(/(?:^|;\s*)pairify_session=([\w-]{43})(?:;|$)/)?.[1];
  return token ? tokenHash(token) : null;
}

function current(db, req) {
  const key = sessionKey(req);
  if (!key) return null;
  return db.prepare(`
    SELECT ${profile} FROM users JOIN sessions ON users.id = sessions.user_id
    WHERE token_hash = ? AND expires > unixepoch()
  `).get(key) ?? null;
}

function setSession(db, req, res, id) {
  db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(sessionKey(req));
  const token = id ? randomBytes(32).toString('base64url') : '';
  if (id) {
    db.exec('DELETE FROM sessions WHERE expires <= unixepoch()');
    db.prepare('INSERT INTO sessions (token_hash, user_id, expires) VALUES (?, ?, unixepoch() + ?)')
      .run(tokenHash(token), id, sessionLifetime);
  }
  const secure = req.socket?.encrypted ? '; Secure' : '';
  res.setHeader('Set-Cookie', `pairify_session=${token}; Path=/; Max-Age=${id ? sessionLifetime : 0}; HttpOnly; SameSite=Strict${secure}`);
  return id ? db.prepare(`SELECT ${profile} FROM users WHERE id = ?`).get(id) : null;
}

async function hashPassword(password) {
  if (typeof password !== 'string' || !password.trim() || [...password].length < 8 || [...password].length > 128) {
    fail(400, 'Use a password of 8 to 128 characters.');
  }
  const salt = randomBytes(16);
  const key = await deriveKey(password, salt, 32, scryptOptions);
  return `scrypt$${salt.toString('base64url')}$${key.toString('base64url')}`;
}

async function matches(password, stored) {
  if (typeof password !== 'string' || password.length > 256) return false;
  // Do the same work when the account is missing or has no sign-in credentials.
  const [, salt, key] = stored?.split('$') ?? [];
  const actual = await deriveKey(password, salt ? Buffer.from(salt, 'base64url') : Buffer.alloc(16), 32, scryptOptions);
  return !!key && timingSafeEqual(actual, Buffer.from(key, 'base64url'));
}

function text(value) {
  return typeof value === 'string' ? value.trim().replace(/ +/g, ' ') : '';
}

async function handle(db, req, res, action, body, user) {
  if (action === 'logout') return setSession(db, req, res, null);
  if (action === 'demo') {
    const demo = db.prepare('SELECT id FROM users WHERE id = 1 AND password IS NULL').get();
    if (!demo) fail(403, 'Demo access is unavailable.');
    return setSession(db, req, res, demo.id);
  }
  if (!body || typeof body !== 'object' || Array.isArray(body)) fail(400, 'Invalid account details.');

  if (action === 'register') {
    const name = text(body.name);
    const email = text(body.email).toLowerCase();
    const phone = text(body.phone);
    if (!/^[\p{L}\p{N} _-]{1,30}$/u.test(name) || !/[\p{L}\p{N}]/u.test(name) || /^you$/i.test(name)) {
      fail(400, 'Choose a name other than You, using up to 30 letters, numbers, spaces, underscores or hyphens.');
    }
    if (email.length > 254 || !/^[a-z0-9_%+.-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/.test(email) || email.includes('..')) {
      fail(400, 'Enter a valid email address.');
    }
    if ((body.phone != null && typeof body.phone !== 'string') ||
        (phone && (!/^\+?[\d ()-]{7,30}$/.test(phone) || !/^\d{7,15}$/.test(phone.replace(/\D/g, ''))))) {
      fail(400, 'Enter a phone number with 7 to 15 digits.');
    }
    const password = await hashPassword(body.password);
    const account = db.prepare(`
      INSERT INTO users (name, email, phone, password) VALUES (?, ?, ?, ?)
      ON CONFLICT DO NOTHING RETURNING id
    `).get(name, email, phone, password);
    if (!account) fail(409, 'That name or email is already in use.');
    return setSession(db, req, res, account.id);
  }

  if (action === 'login') {
    const name = text(body.name) || text(body.email);
    const account = db.prepare('SELECT id, password FROM users WHERE name = ? OR email = ?').get(name, name);
    if (!await matches(body.password, account?.password) ||
        !db.prepare('SELECT id FROM users WHERE id = ? AND password = ?').get(account.id, account.password)) {
      fail(401, 'Incorrect name, email or password.');
    }
    return setSession(db, req, res, account.id);
  }

  if (action === 'password') {
    if (!user) fail(401, 'Sign in to change your password.');
    const { password } = db.prepare('SELECT password FROM users WHERE id = ?').get(user.id);
    if (!password) fail(403, 'The demo account has no password.');
    if (!await matches(body.currentPassword, password)) fail(403, 'Your current password is incorrect.');
    const next = await hashPassword(body.password);
    if (current(db, req)?.id !== user.id) fail(401, 'Please sign in again.');
    db.prepare('UPDATE users SET password = ? WHERE id = ?').run(next, user.id);
    db.prepare('DELETE FROM sessions WHERE user_id = ?').run(user.id);
    return setSession(db, req, res, user.id);
  }
  fail(404, 'Unknown account action.');
}

module.exports = { init, current, handle };
