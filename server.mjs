import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer as createViteServer } from 'vite';
import mysql from 'mysql2/promise';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const port = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';
const app = express();
app.use(express.json({ limit: '32kb' }));

const roleByUsername = { rex: 'CHIF OF PL', beta: 'D. CHIEF OF PL' };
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
async function ensureSchema() {
  if (!schemaPromise) {
    schemaPromise = (async () => {
      await pool.query(`CREATE TABLE IF NOT EXISTS lcp_users (
        id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(64) NOT NULL UNIQUE,
        role VARCHAR(64) NOT NULL,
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
        department VARCHAR(128) NOT NULL,
        priority VARCHAR(32) NOT NULL DEFAULT 'normal',
        status VARCHAR(32) NOT NULL DEFAULT 'open',
        created_by VARCHAR(64) NOT NULL,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_lcp_reports_status (status),
        INDEX idx_lcp_reports_created_at (created_at)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);
      const departments = [
        ['command', 'القيادة'], ['patrol', 'الدوريات'], ['investigations', 'التحقيقات'],
        ['operations', 'العمليات'], ['relations', 'العلاقات'], ['support', 'الدعم']
      ];
      for (const [code, name] of departments) {
        await pool.execute('INSERT IGNORE INTO lcp_departments (code, name, status) VALUES (?, ?, \'active\')', [code, name]);
      }
    })().catch((error) => { schemaPromise = undefined; throw error; });
  }
  return schemaPromise;
}

function cleanUsername(value) {
  return String(value || '').trim().toLowerCase().slice(0, 64);
}

app.get('/api/health', async (_req, res) => {
  try {
    await ensureSchema();
    await pool.query('SELECT 1');
    res.json({ ok: true });
  } catch (error) {
    console.error('[health] database unavailable', error.code || error.message);
    res.status(503).json({ ok: false });
  }
});

app.post('/api/session/heartbeat', async (req, res) => {
  const username = cleanUsername(req.body?.username);
  if (!roleByUsername[username]) return res.status(400).json({ error: 'invalid_user' });
  try {
    await ensureSchema();
    await pool.execute(
      `INSERT INTO lcp_users (username, role, last_seen) VALUES (?, ?, UTC_TIMESTAMP())
       ON DUPLICATE KEY UPDATE role = VALUES(role), last_seen = UTC_TIMESTAMP()`,
      [username, roleByUsername[username]]
    );
    res.json({ ok: true });
  } catch (error) {
    console.error('[heartbeat] database error', error.code || error.message);
    res.status(503).json({ error: 'database_unavailable' });
  }
});

app.get('/api/dashboard', async (_req, res) => {
  try {
    await ensureSchema();
    res.set('Cache-Control', 'no-store');
    const [[activeUsers]] = await pool.query("SELECT COUNT(*) AS count FROM lcp_users WHERE last_seen >= UTC_TIMESTAMP() - INTERVAL 5 MINUTE");
    const [[openReports]] = await pool.query("SELECT COUNT(*) AS count FROM lcp_reports WHERE status = 'open'");
    const [[departmentsCount]] = await pool.query("SELECT COUNT(*) AS count FROM lcp_departments WHERE status = 'active'");
    const [online] = await pool.query("SELECT username, role, last_seen AS lastSeen FROM lcp_users WHERE last_seen >= UTC_TIMESTAMP() - INTERVAL 5 MINUTE ORDER BY last_seen DESC");
    const [reports] = await pool.query("SELECT id, title, department, priority, status, created_by AS createdBy, created_at AS createdAt FROM lcp_reports WHERE status = 'open' ORDER BY created_at DESC LIMIT 10");
    const [departments] = await pool.query("SELECT code, name, status FROM lcp_departments WHERE status = 'active' ORDER BY id ASC");
    res.json({
      stats: { activeUsers: Number(activeUsers.count), openReports: Number(openReports.count), departments: Number(departmentsCount.count) },
      online, reports, departments
    });
  } catch (error) {
    console.error('[dashboard] database error', error.code || error.message);
    res.status(503).json({ error: 'database_unavailable' });
  }
});

app.post('/api/reports', async (req, res) => {
  const title = String(req.body?.title || '').trim().slice(0, 160);
  const department = String(req.body?.department || '').trim().slice(0, 128);
  const priority = ['low', 'normal', 'high'].includes(req.body?.priority) ? req.body.priority : 'normal';
  const createdBy = cleanUsername(req.body?.createdBy);
  if (!title || !department || !roleByUsername[createdBy]) return res.status(400).json({ error: 'invalid_report' });
  try {
    await ensureSchema();
    const [result] = await pool.execute('INSERT INTO lcp_reports (title, department, priority, created_by) VALUES (?, ?, ?, ?)', [title, department, priority, createdBy]);
    res.status(201).json({ ok: true, id: result.insertId });
  } catch (error) {
    console.error('[reports] database error', error.code || error.message);
    res.status(503).json({ error: 'database_unavailable' });
  }
});

if (isProduction) {
  app.use(express.static(path.join(__dirname, 'dist')));
  app.use((req, res, next) => {
    if (req.method === 'GET' && !req.path.startsWith('/api/')) {
      return res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    }
    return next();
  });
  app.use((_req, res) => res.status(404).json({ error: 'not_found' }));
} else {
  const vite = await createViteServer({ server: { middlewareMode: true, host: '0.0.0.0' }, appType: 'spa' });
  app.use(vite.middlewares);
}

app.listen(port, '0.0.0.0', () => console.log(`[liberty-city-police] listening on ${port}`));
