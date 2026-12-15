import express from 'express';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHmac, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import mysql from 'mysql2/promise';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const port = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';
const app = express();
app.use(express.json({ limit: '64kb' }));

const ADMIN_USERS = new Set(['rex', 'beta']);
const ADMIN_DEFAULTS = {
  rex: { rank: 'قائد الشرطة', position: 'CHIF OF PL' },
  beta: { rank: 'نائب قائد الشرطة', position: 'D. CHIEF OF PL' }
};
const RANKS = ['كاديت', 'شرطي', 'عريف', 'رقيب', 'ملازم', 'نقيب', 'رائد', 'مقدم', 'عقيد', 'عميد', 'قائد الشرطة'];
const DISCORD_GUILD_ID = '1581272534329073719';
const DISCORD_REDIRECT_URI = process.env.DISCORD_REDIRECT_URI || 'https://8328-i22a4a5zkf690tgw93a5a-d7aa8a53.sg1.manus.computer/api/discord/callback';
const discordOAuthStates = new Map();
const pool = mysql.createPool({
  uri: process.env.DATABASE_URL,
  waitForConnections: true,
  connectionLimit: 10,
  maxIdle: 5,
  idleTimeout: 240000,
  enableKeepAlive: true,
  ssl: { rejectUnauthorized: false }
});

let schemaPromise;
function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  const hash = scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}
function verifyPassword(password, stored) {
  if (!stored || !stored.includes(':')) return false;
  const [salt, expectedHex] = stored.split(':');
  const actual = scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHex, 'hex');
  return expected.length === actual.length && timingSafeEqual(actual, expected);
}
function cleanUsername(value) { return String(value || '').trim().toLowerCase().slice(0, 64); }
function cleanText(value, limit) { return String(value || '').trim().slice(0, limit); }
function publicAccount(row) {
  return {
    username: row.username,
    rank: row.rank_name || row.rank || 'كاديت',
    position: row.position || row.rank_name || row.rank || 'كاديت',
    role: row.position || row.rank_name || row.rank || 'كاديت',
    isAdmin: Boolean(row.is_admin),
    status: row.status
  };
}
function discordSessionSecret() { return process.env.DISCORD_CLIENT_SECRET || 'development-session-secret'; }
function signSession(payload) {
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signature = createHmac('sha256', discordSessionSecret()).update(body).digest('base64url');
  return `${body}.${signature}`;
}
function readSession(req) {
  const cookies = Object.fromEntries(String(req.headers.cookie || '').split(';').map((part) => part.trim().split('=').map(decodeURIComponent)).filter(([key, value]) => key && value));
  const token = cookies.lcp_session;
  if (!token) return null;
  const [body, signature] = token.split('.');
  if (!body || !signature) return null;
  const expected = createHmac('sha256', discordSessionSecret()).update(body).digest('base64url');
  if (signature.length !== expected.length || !timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) return null;
  try {
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
    return payload.exp > Math.floor(Date.now() / 1000) ? payload : null;
  } catch { return null; }
}
function cookieHeader(name, value, maxAge) { return `${name}=${encodeURIComponent(value)}; Max-Age=${maxAge}; Path=/; HttpOnly; SameSite=None; Secure`; }
async function discordJson(url, options = {}) {
  const response = await fetch(url, options);
  const body = await response.json().catch(() => ({}));
  if (!response.ok) { const error = new Error(body.message || 'discord_request_failed'); error.status = response.status; throw error; }
  return body;
}
function discordDisplayName(user) { return cleanText(user.global_name || user.username || `Discord ${user.id}`, 128); }
function discordAccountUsername(user) { return `discord_${String(user.id).replace(/[^0-9]/g, '')}`.slice(0, 64); }
function requestCookies(req) { return Object.fromEntries(String(req.headers.cookie || '').split(';').map((part) => part.trim().split('=').map(decodeURIComponent)).filter(([key, value]) => key && value)); }
function isDiscordAdmin(user) {
  const configuredIds = new Set(String(process.env.DISCORD_ADMIN_USER_IDS || '').split(',').map((id) => id.trim()).filter(Boolean));
  return configuredIds.has(String(user.id)) || ['rex', 'beta'].includes(cleanUsername(user.username)) || ['rex', 'beta'].includes(cleanUsername(user.global_name));
}
async function sessionAccount(req) {
  const session = readSession(req);
  if (!session?.username) return null;
  const [[account]] = await pool.query("SELECT * FROM lcp_accounts WHERE username = ? AND status = 'approved'", [session.username]);
  return account || null;
}
function isAdminUsername(username) { return ADMIN_USERS.has(cleanUsername(username)); }
async function requireAdmin(username) {
  const clean = cleanUsername(username);
  const [[admin]] = await pool.query('SELECT * FROM lcp_accounts WHERE username = ? AND status = \'approved\' AND is_admin = 1', [clean]);
  return admin || null;
}
async function addColumnIfMissing(table, column, definition) {
  try {
    await pool.query(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
  } catch (error) {
    if (!['ER_DUP_FIELDNAME', 'ER_DUP_COLUMN_NAME'].includes(error.code)) throw error;
  }
}

async function ensureSchema() {
  if (!schemaPromise) {
    schemaPromise = (async () => {
      await pool.query(`CREATE TABLE IF NOT EXISTS lcp_accounts (
        id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(64) NOT NULL UNIQUE,
        password_hash VARCHAR(180) NULL,
        rank_name VARCHAR(64) NOT NULL DEFAULT 'كاديت',
        position VARCHAR(128) NULL,
        status VARCHAR(24) NOT NULL DEFAULT 'pending',
        is_admin TINYINT(1) NOT NULL DEFAULT 0,
        approved_by VARCHAR(64) NULL,
        approved_at DATETIME NULL,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_lcp_accounts_status (status)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);
      await pool.query(`CREATE TABLE IF NOT EXISTS lcp_users (
        id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(64) NOT NULL UNIQUE,
        role VARCHAR(128) NOT NULL,
        last_seen DATETIME NOT NULL,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_lcp_users_last_seen (last_seen)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);
      await pool.query(`CREATE TABLE IF NOT EXISTS lcp_departments (
        id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
        code VARCHAR(32) NOT NULL UNIQUE,
        name VARCHAR(128) NOT NULL,
        status VARCHAR(32) NOT NULL DEFAULT 'active',
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);
      await pool.query(`CREATE TABLE IF NOT EXISTS lcp_reports (
        id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(160) NOT NULL,
        details TEXT NULL,
        department VARCHAR(128) NOT NULL,
        priority VARCHAR(32) NOT NULL DEFAULT 'normal',
        status VARCHAR(32) NOT NULL DEFAULT 'open',
        created_by VARCHAR(64) NOT NULL,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_lcp_reports_status (status),
        INDEX idx_lcp_reports_created_at (created_at)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);
      await addColumnIfMissing('lcp_reports', 'details', 'TEXT NULL');
      await addColumnIfMissing('lcp_accounts', 'position', 'VARCHAR(128) NULL');
      await addColumnIfMissing('lcp_accounts', 'is_admin', 'TINYINT(1) NOT NULL DEFAULT 0');
      await addColumnIfMissing('lcp_accounts', 'status', "VARCHAR(24) NOT NULL DEFAULT 'pending'");
      for (const [username, values] of Object.entries(ADMIN_DEFAULTS)) {
        await pool.execute(
          `INSERT INTO lcp_accounts (username, password_hash, rank_name, position, status, is_admin)
           VALUES (?, NULL, ?, ?, 'approved', 1)
           ON DUPLICATE KEY UPDATE rank_name = VALUES(rank_name), position = VALUES(position), status = 'approved', is_admin = 1`,
          [username, values.rank, values.position]
        );
      }
      const departments = [
        ['command', 'القيادة'], ['patrol', 'الدوريات'], ['investigations', 'التحقيقات'], ['operations', 'العمليات']
      ];
      for (const [code, name] of departments) {
        await pool.execute('INSERT IGNORE INTO lcp_departments (code, name, status) VALUES (?, ?, \'active\')', [code, name]);
      }
      await pool.query("UPDATE lcp_departments SET status = 'inactive' WHERE code IN ('relations', 'support')");
    })().catch((error) => { schemaPromise = undefined; throw error; });
  }
  return schemaPromise;
}

app.get('/api/health', async (_req, res) => {
  try { await ensureSchema(); await pool.query('SELECT 1'); res.json({ ok: true }); }
  catch (error) { console.error('[health]', error.code || error.message); res.status(503).json({ ok: false }); }
});

app.get('/api/discord/login', (_req, res) => {
  if (!process.env.DISCORD_CLIENT_ID || !process.env.DISCORD_CLIENT_SECRET || !process.env.DISCORD_BOT_TOKEN) return res.status(503).json({ error: 'discord_not_configured' });
  const state = randomBytes(24).toString('hex');
  const nonce = randomBytes(24).toString('hex');
  discordOAuthStates.set(state, { nonce, createdAt: Date.now() });
  for (const [savedState, saved] of discordOAuthStates) if (Date.now() - saved.createdAt > 10 * 60 * 1000) discordOAuthStates.delete(savedState);
  res.setHeader('Set-Cookie', cookieHeader('lcp_oauth_nonce', nonce, 600));
  const params = new URLSearchParams({ client_id: process.env.DISCORD_CLIENT_ID, response_type: 'code', redirect_uri: DISCORD_REDIRECT_URI, scope: 'identify guilds.members.read', state, prompt: 'consent' });
  res.redirect(`https://discord.com/oauth2/authorize?${params}`);
});

app.get('/api/discord/callback', async (req, res) => {
  const state = cleanText(req.query.state, 128);
  const saved = discordOAuthStates.get(state);
  discordOAuthStates.delete(state);
  const cookies = requestCookies(req);
  if (!saved || Date.now() - saved.createdAt > 10 * 60 * 1000 || cookies.lcp_oauth_nonce !== saved.nonce) return res.redirect('/?discord=invalid_state');
  if (req.query.error) return res.redirect('/?discord=cancelled');
  try {
    const tokenBody = new URLSearchParams({ client_id: process.env.DISCORD_CLIENT_ID, client_secret: process.env.DISCORD_CLIENT_SECRET, grant_type: 'authorization_code', code: String(req.query.code || ''), redirect_uri: DISCORD_REDIRECT_URI });
    const token = await discordJson('https://discord.com/api/oauth2/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: tokenBody });
    const user = await discordJson('https://discord.com/api/users/@me', { headers: { Authorization: `Bearer ${token.access_token}` } });
    const member = await discordJson(`https://discord.com/api/users/@me/guilds/${DISCORD_GUILD_ID}/member`, { headers: { Authorization: `Bearer ${token.access_token}` } });
    const roles = await discordJson(`https://discord.com/api/guilds/${DISCORD_GUILD_ID}/roles`, { headers: { Authorization: `Bot ${process.env.DISCORD_BOT_TOKEN}` } });
    const lspdRole = roles.find((role) => cleanText(role.name, 64).toUpperCase() === 'LSPD');
    if (!lspdRole || !Array.isArray(member.roles) || !member.roles.includes(lspdRole.id)) return res.redirect('/?discord=not_lspd');
    await ensureSchema();
    const username = discordAccountUsername(user);
    const admin = isDiscordAdmin(user);
    const displayName = discordDisplayName(user);
    const isRex = cleanUsername(user.username) === 'rex' || cleanUsername(user.global_name) === 'rex';
    await pool.execute(`INSERT INTO lcp_accounts (username, password_hash, rank_name, position, status, is_admin)
      VALUES (?, NULL, ?, ?, 'approved', ?)
      ON DUPLICATE KEY UPDATE position = IF(is_admin = 1, position, VALUES(position)), status = 'approved', is_admin = GREATEST(is_admin, VALUES(is_admin))`,
      [username, admin ? (isRex ? 'قائد الشرطة' : 'نائب قائد الشرطة') : 'كاديت', admin ? (isRex ? 'CHIF OF PL' : 'D. CHIEF OF PL') : displayName, admin ? 1 : 0]);
    const session = signSession({ username, discordId: String(user.id), displayName, exp: Math.floor(Date.now() / 1000) + 60 * 60 * 8 });
    res.setHeader('Set-Cookie', [cookieHeader('lcp_session', session, 60 * 60 * 8), cookieHeader('lcp_oauth_nonce', '', 0)]);
    res.redirect('/');
  } catch (error) {
    console.error('[discord-callback]', error.code || error.message);
    res.redirect(`/?discord=${error.status === 401 || error.status === 403 ? 'not_lspd' : 'unavailable'}`);
  }
});

app.get('/api/auth/me', async (req, res) => {
  try {
    const account = await sessionAccount(req);
    if (!account) return res.status(401).json({ error: 'unauthenticated' });
    await pool.execute('INSERT INTO lcp_users (username, role, last_seen) VALUES (?, ?, UTC_TIMESTAMP()) ON DUPLICATE KEY UPDATE role = VALUES(role), last_seen = UTC_TIMESTAMP()', [account.username, account.position || account.rank_name]);
    res.set('Cache-Control', 'no-store').json({ ok: true, account: publicAccount(account) });
  } catch (error) { console.error('[auth-me]', error.code || error.message); res.status(503).json({ error: 'database_unavailable' }); }
});

app.post('/api/discord/logout', (_req, res) => {
  res.setHeader('Set-Cookie', cookieHeader('lcp_session', '', 0));
  res.json({ ok: true });
});

app.post('/api/auth/register', async (req, res) => {
  if (req.path === '/api/auth/register') return res.status(410).json({ error: 'discord_only' });
  const username = cleanUsername(req.body?.username);
  const password = String(req.body?.password || '');
  if (!/^[a-z0-9_]{3,32}$/.test(username) || ADMIN_USERS.has(username) || password.length < 4) return res.status(400).json({ error: 'invalid_registration' });
  try {
    await ensureSchema();
    const [[existing]] = await pool.query('SELECT status FROM lcp_accounts WHERE username = ?', [username]);
    if (existing) return res.status(existing.status === 'pending' ? 409 : 400).json({ error: existing.status === 'pending' ? 'already_pending' : 'username_unavailable' });
    await pool.execute('INSERT INTO lcp_accounts (username, password_hash, rank_name, status, is_admin) VALUES (?, ?, ?, \'pending\', 0)', [username, hashPassword(password), 'كاديت']);
    res.status(201).json({ ok: true, status: 'pending', username });
  } catch (error) { console.error('[register]', error.code || error.message); res.status(503).json({ error: 'database_unavailable' }); }
});

app.get('/api/auth/status', async (req, res) => {
  const username = cleanUsername(req.query.username);
  if (!username) return res.status(400).json({ error: 'invalid_user' });
  try {
    await ensureSchema();
    const [[account]] = await pool.query('SELECT username, rank_name, position, status, is_admin FROM lcp_accounts WHERE username = ?', [username]);
    if (!account) return res.status(404).json({ error: 'not_found' });
    res.json({ status: account.status, account: account.status === 'approved' ? publicAccount(account) : null });
  } catch (error) { console.error('[auth-status]', error.code || error.message); res.status(503).json({ error: 'database_unavailable' }); }
});

app.post('/api/auth/login', async (req, res) => {
  if (req.path === '/api/auth/login') return res.status(410).json({ error: 'discord_only' });
  const username = cleanUsername(req.body?.username);
  const password = String(req.body?.password || '');
  if (!username || !password) return res.status(400).json({ error: 'invalid_credentials' });
  try {
    await ensureSchema();
    const [[account]] = await pool.query('SELECT * FROM lcp_accounts WHERE username = ?', [username]);
    const legacyAdmin = isAdminUsername(username) && account?.is_admin;
    if (!account || account.status !== 'approved' || (!legacyAdmin && !verifyPassword(password, account.password_hash))) {
      return res.status(account?.status === 'pending' ? 403 : 401).json({ error: account?.status === 'pending' ? 'pending_approval' : 'invalid_credentials' });
    }
    await pool.execute('INSERT INTO lcp_users (username, role, last_seen) VALUES (?, ?, UTC_TIMESTAMP()) ON DUPLICATE KEY UPDATE role = VALUES(role), last_seen = UTC_TIMESTAMP()', [username, account.position || account.rank_name]);
    res.json({ ok: true, account: publicAccount(account) });
  } catch (error) { console.error('[login]', error.code || error.message); res.status(503).json({ error: 'database_unavailable' }); }
});

app.post('/api/session/heartbeat', async (req, res) => {
  try {
    await ensureSchema();
    const viewer = await sessionAccount(req);
    const username = viewer?.username;
    if (!username) return res.status(401).json({ error: 'unauthenticated' });
    const [[account]] = await pool.query('SELECT * FROM lcp_accounts WHERE username = ? AND status = \'approved\'', [username]);
    if (!account) return res.status(403).json({ error: 'not_approved' });
    await pool.execute('INSERT INTO lcp_users (username, role, last_seen) VALUES (?, ?, UTC_TIMESTAMP()) ON DUPLICATE KEY UPDATE role = VALUES(role), last_seen = UTC_TIMESTAMP()', [username, account.position || account.rank_name]);
    res.json({ ok: true, account: publicAccount(account) });
  } catch (error) { console.error('[heartbeat]', error.code || error.message); res.status(503).json({ error: 'database_unavailable' }); }
});

app.get('/api/admin/pending', async (req, res) => {
  try {
    await ensureSchema();
    const viewer = await sessionAccount(req);
    if (!viewer?.is_admin || !await requireAdmin(viewer.username)) return res.status(403).json({ error: 'admin_only' });
    const [accounts] = await pool.query("SELECT username, rank_name, position, status, created_at AS createdAt FROM lcp_accounts WHERE status = 'pending' ORDER BY created_at ASC");
    res.json({ accounts });
  } catch (error) { console.error('[pending]', error.code || error.message); res.status(503).json({ error: 'database_unavailable' }); }
});

app.post('/api/admin/approve', async (req, res) => {
  const username = cleanUsername(req.body?.username);
  const rank = cleanText(req.body?.rank, 64);
  const position = cleanText(req.body?.position, 128);
  if (!username || !RANKS.includes(rank) || !position) return res.status(400).json({ error: 'invalid_approval' });
  try {
    await ensureSchema();
    const viewer = await sessionAccount(req);
    const admin = viewer?.username;
    if (!viewer?.is_admin || !admin || !await requireAdmin(admin)) return res.status(403).json({ error: 'admin_only' });
    const [result] = await pool.execute("UPDATE lcp_accounts SET rank_name = ?, position = ?, status = 'approved', approved_by = ?, approved_at = UTC_TIMESTAMP() WHERE username = ? AND status = 'pending'", [rank, position, admin, username]);
    if (!result.affectedRows) return res.status(404).json({ error: 'pending_account_not_found' });
    const [[account]] = await pool.query('SELECT username, rank_name, position, status, is_admin FROM lcp_accounts WHERE username = ?', [username]);
    res.json({ ok: true, account: publicAccount(account) });
  } catch (error) { console.error('[approve]', error.code || error.message); res.status(503).json({ error: 'database_unavailable' }); }
});

app.get('/api/dashboard', async (req, res) => {
  try {
    await ensureSchema();
    res.set('Cache-Control', 'no-store');
    const viewerAccount = await sessionAccount(req);
    if (!viewerAccount) return res.status(401).json({ error: 'unauthenticated' });
    const viewer = viewerAccount.username;
    const [[activeUsers]] = await pool.query("SELECT COUNT(*) AS count FROM lcp_users WHERE last_seen >= UTC_TIMESTAMP() - INTERVAL 5 MINUTE");
    const [[openReports]] = await pool.query("SELECT COUNT(*) AS count FROM lcp_reports WHERE status = 'open'");
    const [[departmentsCount]] = await pool.query("SELECT COUNT(*) AS count FROM lcp_departments WHERE status = 'active'");
    const [online] = await pool.query("SELECT username, role, last_seen AS lastSeen FROM lcp_users WHERE last_seen >= UTC_TIMESTAMP() - INTERVAL 5 MINUTE ORDER BY last_seen DESC");
    const [reports] = await pool.query("SELECT id, title, details, department, priority, status, created_by AS createdBy, created_at AS createdAt FROM lcp_reports WHERE status = 'open' ORDER BY created_at DESC LIMIT 10");
    const [departments] = await pool.query("SELECT code, name, status FROM lcp_departments WHERE status = 'active' ORDER BY id ASC");
    const admin = await requireAdmin(viewer);
    let pendingAccounts = [];
    if (admin) {
      const [pending] = await pool.query("SELECT username, rank_name, position, status, created_at AS createdAt FROM lcp_accounts WHERE status = 'pending' ORDER BY created_at ASC");
      pendingAccounts = pending;
    }
    res.json({ stats: { activeUsers: Number(activeUsers.count), openReports: Number(openReports.count), departments: Number(departmentsCount.count) }, online, reports, departments, pendingAccounts, viewer: admin ? publicAccount(admin) : null });
  } catch (error) { console.error('[dashboard]', error.code || error.message); res.status(503).json({ error: 'database_unavailable' }); }
});

app.post('/api/reports', async (req, res) => {
  const title = cleanText(req.body?.title, 160);
  const details = cleanText(req.body?.details, 4000);
  const department = cleanText(req.body?.department, 128);
  const priority = ['low', 'normal', 'high'].includes(req.body?.priority) ? req.body.priority : 'normal';
  if (!title || !details || !department) return res.status(400).json({ error: 'invalid_report' });
  try {
    await ensureSchema();
    const viewer = await sessionAccount(req);
    const createdBy = viewer?.username;
    if (!createdBy) return res.status(401).json({ error: 'unauthenticated' });
    const [[account]] = await pool.query("SELECT username FROM lcp_accounts WHERE username = ? AND status = 'approved'", [createdBy]);
    if (!account) return res.status(403).json({ error: 'not_approved' });
    const [result] = await pool.execute('INSERT INTO lcp_reports (title, details, department, priority, created_by) VALUES (?, ?, ?, ?, ?)', [title, details, department, priority, createdBy]);
    res.status(201).json({ ok: true, id: result.insertId });
  } catch (error) { console.error('[reports]', error.code || error.message); res.status(503).json({ error: 'database_unavailable' }); }
});

if (isProduction) {
  app.use(express.static(path.join(__dirname, 'dist')));
  app.use((req, res, next) => {
    if (req.method === 'GET' && !req.path.startsWith('/api/')) return res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    return next();
  });
  app.use((_req, res) => res.status(404).json({ error: 'not_found' }));
} else {
  const { createServer: createViteServer } = await import('vite');
  const vite = await createViteServer({ server: { middlewareMode: true, host: '0.0.0.0', hmr: false }, appType: 'spa' });
  app.get('/', async (req, res, next) => {
    try {
      const source = await readFile(path.join(__dirname, 'index.html'), 'utf8');
      const html = await vite.transformIndexHtml(req.originalUrl, source);
      res.type('html').send(html.replace(/<script type="module" src="\/\@vite\/client"><\/script>\s*/g, ''));
    } catch (error) { next(error); }
  });
  app.get('/@vite/client', (_req, res) => res.type('js').send('export {};'));
  app.use(vite.middlewares);
}

app.listen(port, '0.0.0.0', () => console.log(`[liberty-city-police] listening on ${port}`));
