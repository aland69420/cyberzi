import http from 'node:http';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { openDatabase } from './db.mjs';
import {
  RUBRIC,
  VALID_ROLES,
  VALID_DIFFICULTIES,
  CASE_001_GROUND_TRUTH,
  evaluateParticipant,
} from './opZeroRubric.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.resolve(__dirname, '..', 'dist');
const PORT = Number(process.env.PORT || 8787);
const FACILITATOR_PIN = process.env.CYBERZI_FACILITATOR_PIN || '2026';
const SESSION_SECRET =
  process.env.CYBERZI_SESSION_SECRET ||
  crypto.createHash('sha256').update(`cyberzi-dev-${FACILITATOR_PIN}`).digest('hex');
const SESSION_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours
const AUTH_COOKIE_NAME = 'cyberzi_auth';

if (!process.env.CYBERZI_FACILITATOR_PIN) {
  console.warn(
    '[Cyberzi] CYBERZI_FACILITATOR_PIN is not set; using exhibition demo PIN "2026". Set CYBERZI_FACILITATOR_PIN in production.',
  );
}

const db = openDatabase(process.env.CYBERZI_DB_PATH);
const rateBuckets = new Map();

function safeJsonParse(str, fallback) {
  try {
    return str ? JSON.parse(str) : fallback;
  } catch {
    return fallback;
  }
}

function createOrResetSession(code = 'OZ-2026', status = 'active') {
  const cleanCode = String(code).toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 16) || 'OZ-2026';
  const nowIso = new Date().toISOString();
  const expiresAt = Date.now() + SESSION_TTL_MS;

  db.prepare('DELETE FROM opzero_participants WHERE session_code = ?').run(cleanCode);
  db.prepare(
    `INSERT INTO opzero_sessions (code, case_title, status, outcome_revealed, created_at, expires_at)
     VALUES (?, ?, ?, 0, ?, ?)
     ON CONFLICT(code) DO UPDATE SET
       case_title = excluded.case_title,
       status = excluded.status,
       outcome_revealed = 0,
       created_at = excluded.created_at,
       expires_at = excluded.expires_at`,
  ).run(cleanCode, 'CASE 001: THE SILENT BREACH', status, nowIso, expiresAt);

  return getSessionRow(cleanCode);
}

function getSessionRow(code) {
  const cleanCode = String(code || '').toUpperCase();
  const row = db.prepare('SELECT * FROM opzero_sessions WHERE code = ?').get(cleanCode);
  if (!row) return null;
  if (Date.now() > row.expires_at) {
    db.prepare('DELETE FROM opzero_sessions WHERE code = ?').run(cleanCode);
    return null;
  }
  return row;
}

function ensureDefaultSession() {
  if (!getSessionRow('OZ-2026')) {
    createOrResetSession('OZ-2026', 'active');
  }
}

ensureDefaultSession();

function checkRateLimit(ip, bucketName, limit = 60, windowMs = 60_000) {
  const key = `${ip}:${bucketName}`;
  const now = Date.now();
  const entry = rateBuckets.get(key) || { count: 0, resetAt: now + windowMs };
  if (now > entry.resetAt) {
    entry.count = 0;
    entry.resetAt = now + windowMs;
  }
  entry.count += 1;
  rateBuckets.set(key, entry);
  return entry.count <= limit;
}

function verifyPin(provided) {
  const a = Buffer.from(String(provided || ''), 'utf8');
  const b = Buffer.from(FACILITATOR_PIN, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

// HMAC-signed tokens for user accounts and facilitator dashboard
function signToken(payloadObj, ttlMs = SESSION_TTL_MS) {
  const exp = Date.now() + ttlMs;
  const payload = Buffer.from(JSON.stringify({ ...payloadObj, exp }), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifyToken(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return null;
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return null;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  const a = Buffer.from(sig, 'utf8');
  const b = Buffer.from(expectedSig, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  const decoded = safeJsonParse(Buffer.from(payload, 'base64url').toString('utf8'), null);
  if (!decoded || typeof decoded.exp !== 'number' || Date.now() > decoded.exp) return null;
  return decoded;
}

function parseCookies(req) {
  const header = req.headers.cookie || '';
  const out = {};
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx > 0) {
      out[part.slice(0, idx).trim()] = decodeURIComponent(part.slice(idx + 1).trim());
    }
  }
  return out;
}

function getAuthUser(req) {
  const cookies = parseCookies(req);
  const authHeader = req.headers.authorization;
  const bearer = authHeader?.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;
  const token = bearer || cookies[AUTH_COOKIE_NAME];
  const claims = verifyToken(token);
  if (!claims || claims.scope !== 'user' || !claims.userId) return null;
  const user = db.prepare('SELECT id, username, display_name, created_at FROM users WHERE id = ?').get(claims.userId);
  return user || null;
}

function isFacilitatorAuthorized(req) {
  const pin = req.headers['x-facilitator-pin'];
  if (pin && verifyPin(pin)) return true;
  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith('Bearer ')) {
    const claims = verifyToken(authHeader.slice(7).trim());
    if (claims && claims.scope === 'facilitator') return true;
  }
  return false;
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password, stored) {
  const [salt, expectedHex] = String(stored || '').split(':');
  if (!salt || !expectedHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function sendJson(res, status, data, extraHeaders = {}) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Cache-Control': 'no-store',
    ...extraHeaders,
  });
  res.end(body);
}

function readJsonBody(req, maxBytes = 64 * 1024) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > maxBytes) {
        reject(new Error('Payload too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error('Invalid JSON'));
      }
    });
    req.on('error', reject);
  });
}

function hydrateParticipant(row) {
  return {
    id: row.id,
    displayName: row.display_name,
    role: row.role,
    difficulty: row.difficulty,
    answers: safeJsonParse(row.answers_json, []),
    consequences: safeJsonParse(row.consequences_json, []),
    caseState: safeJsonParse(row.case_state_json, {}),
    evaluation: safeJsonParse(row.evaluation_json, null),
    joinedAt: row.joined_at,
  };
}

function summarizeSessionPublic(sessionRow, includeDetails = false) {
  const participantRows = db
    .prepare('SELECT * FROM opzero_participants WHERE session_code = ? ORDER BY joined_at DESC')
    .all(sessionRow.code);

  const roleStats = {};
  for (const r of VALID_ROLES) {
    roleStats[r] = { participants: 0, completed: 0, avgScore: 0, totalScoreSum: 0, questionsAnswered: 0 };
  }

  const difficultyStats = {};
  for (const d of VALID_DIFFICULTIES) {
    difficultyStats[d] = { participants: 0, completed: 0, avgScore: 0, totalScoreSum: 0 };
  }

  const participantsList = [];
  let completedCount = 0;
  let totalQuestionsAnswered = 0;

  for (const row of participantRows) {
    const p = hydrateParticipant(row);
    const rStat = roleStats[p.role];
    const dStat = difficultyStats[p.difficulty];
    totalQuestionsAnswered += p.answers.length;

    if (rStat) {
      rStat.participants += 1;
      rStat.questionsAnswered += p.answers.length;
      if (p.evaluation) {
        rStat.completed += 1;
        rStat.totalScoreSum += p.evaluation.totalScore;
      }
    }
    if (dStat) {
      dStat.participants += 1;
      if (p.evaluation) {
        dStat.completed += 1;
        dStat.totalScoreSum += p.evaluation.totalScore;
      }
    }
    if (p.evaluation) completedCount += 1;

    participantsList.push({
      id: includeDetails ? p.id : p.id.slice(0, 6),
      displayName: p.displayName,
      role: p.role,
      difficulty: p.difficulty,
      answeredCount: p.answers.length,
      completed: Boolean(p.evaluation),
      totalScore: p.evaluation ? p.evaluation.totalScore : null,
      performanceLevel: p.evaluation ? p.evaluation.performanceLevel : null,
      evaluation: includeDetails ? p.evaluation : undefined,
      joinedAt: p.joinedAt,
    });
  }

  for (const r of VALID_ROLES) {
    const st = roleStats[r];
    st.avgScore = st.completed > 0 ? Math.round(st.totalScoreSum / st.completed) : 0;
    delete st.totalScoreSum;
  }
  for (const d of VALID_DIFFICULTIES) {
    const st = difficultyStats[d];
    st.avgScore = st.completed > 0 ? Math.round(st.totalScoreSum / st.completed) : 0;
    delete st.totalScoreSum;
  }

  // Individual leaderboard entries (fairly filterable by role and difficulty on client)
  const leaderboard = participantsList
    .filter((p) => p.completed && p.totalScore !== null)
    .sort((a, b) => (b.totalScore ?? 0) - (a.totalScore ?? 0))
    .map((p, idx) => ({
      rank: idx + 1,
      alias: p.displayName,
      role: p.role,
      difficulty: p.difficulty,
      totalScore: p.totalScore,
      performanceLevel: p.performanceLevel,
      completed: true,
    }));

  const outcomeRevealed = Boolean(sessionRow.outcome_revealed);

  return {
    code: sessionRow.code,
    caseTitle: sessionRow.case_title,
    status: sessionRow.status,
    outcomeRevealed,
    participantCount: participantsList.length,
    completedCount,
    inProgressCount: participantsList.length - completedCount,
    totalQuestionsAnswered,
    roleStats,
    difficultyStats,
    leaderboard,
    caseExplanation: outcomeRevealed || includeDetails ? CASE_001_GROUND_TRUTH : null,
    participants: includeDetails ? participantsList : undefined,
    expiresAt: sessionRow.expires_at,
  };
}

function decodeXmlText(raw) {
  return String(raw || '')
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function parseCisaAdvisoriesRss(xmlText) {
  const items = [];
  const itemMatches = String(xmlText || '').match(/<item\b[\s\S]*?<\/item>/gi) || [];
  for (const block of itemMatches.slice(0, 6)) {
    const titleMatch = block.match(/<title>([\s\S]*?)<\/title>/i);
    const linkMatch = block.match(/<link>([\s\S]*?)<\/link>/i);
    const dateMatch = block.match(/<pubDate>([\s\S]*?)<\/pubDate>/i);
    const descMatch = block.match(/<description>([\s\S]*?)<\/description>/i);
    const title = decodeXmlText(titleMatch?.[1]);
    const link = decodeXmlText(linkMatch?.[1]);
    if (!title || !link) continue;
    const rawDate = decodeXmlText(dateMatch?.[1]);
    const parsedDate = rawDate ? new Date(rawDate) : null;
    const isoDate =
      parsedDate && !Number.isNaN(parsedDate.getTime()) ? parsedDate.toISOString().slice(0, 10) : 'Recent';
    const desc = decodeXmlText(descMatch?.[1]).slice(0, 240);
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 48).replace(/^-|-$/g, '');
    items.push({
      id: `cisa-adv-${slug || items.length}`,
      kind: 'incident',
      title: { en: title, ar: title, ku: title },
      summary: {
        en: desc ? `${desc}${desc.length >= 240 ? '...' : ''}` : 'Official CISA cybersecurity advisory summary.',
        ar: desc ? `${desc}${desc.length >= 240 ? '...' : ''}` : 'ملخص تحذير أمني رسمي من وكالة CISA.',
        ku: desc ? `${desc}${desc.length >= 240 ? '...' : ''}` : 'پوختەی ئاگادارکردنەوەی فەرمیی CISA.',
      },
      whyItMatters: {
        en: 'Official CISA advisory summarizing active defensive guidance and affected technologies.',
        ar: 'تحذير رسمي من CISA يلخص الإجراءات الدفاعية والتقنيات المتأثرة.',
        ku: 'ئاگادارکردنەوەی فەرمیی CISA بۆ ڕێنمایی بەرگری و تەکنەلۆژیای کاریگەر.',
      },
      category: 'CISA Advisory / Alert',
      severity: 'High',
      incidentDate: isoDate,
      disclosureDate: isoDate,
      regionCode: 'NA',
      regionLabel: 'CISA Advisory Feed (US CISA)',
      verificationStatus: 'Confirmed Advisory / Filing',
      sourceName: 'CISA Advisories RSS',
      sourceUrl: link.startsWith('https://') ? link : 'https://www.cisa.gov/news-events/cybersecurity-advisories',
    });
  }
  return items;
}

// Cached CISA KEV + Advisories RSS proxy with SQLite persistence & honest stale-data fallback
async function handleRadar(res) {
  const now = Date.now();
  const cachedRow = db.prepare('SELECT * FROM radar_cache WHERE cache_key = ?').get('cisa_kev');

  if (cachedRow && now - cachedRow.fetched_at < 15 * 60_000) {
    const parsed = safeJsonParse(cachedRow.payload_json, null);
    if (parsed) return sendJson(res, 200, parsed);
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4500);
    const [kevResult, rssResult] = await Promise.allSettled([
      fetch('https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json', {
        signal: controller.signal,
      }),
      fetch('https://www.cisa.gov/cybersecurity-advisories/all.xml', {
        signal: controller.signal,
      }),
    ]);
    clearTimeout(timer);

    let recentKev = [];
    if (kevResult.status === 'fulfilled' && kevResult.value.ok) {
      const raw = await kevResult.value.json();
      recentKev = (raw.vulnerabilities || [])
        .slice(-8)
        .reverse()
        .map((v) => ({
          id: v.cveID.toLowerCase(),
          kind: 'vulnerability',
          title: {
            en: `${v.vendorProject} ${v.product}: ${v.vulnerabilityName}`,
            ar: `${v.vendorProject} ${v.product}: ${v.vulnerabilityName}`,
            ku: `${v.vendorProject} ${v.product}: ${v.vulnerabilityName}`,
          },
          summary: {
            en: v.shortDescription,
            ar: v.shortDescription,
            ku: v.shortDescription,
          },
          whyItMatters: {
            en: `CISA Known Exploited Vulnerability due action: ${v.requiredAction} (Due ${v.dueDate}).`,
            ar: `مدرجة في قائمة CISA KEV. الإجراء المطلوب: ${v.requiredAction} (الموعد: ${v.dueDate}).`,
            ku: `لە لیستی CISA KEV دایە: ${v.requiredAction} (بەروار: ${v.dueDate}).`,
          },
          category: 'CISA KEV Advisory',
          affectedTechnology: `${v.vendorProject} ${v.product}`,
          cveId: v.cveID,
          severity: v.knownRansomwareCampaignUse === 'Known' ? 'Critical' : 'High',
          incidentDate: v.dateAdded,
          disclosureDate: v.dateAdded,
          regionCode: 'NA',
          regionLabel: 'CISA KEV Advisory Feed (US CISA)',
          verificationStatus: 'Confirmed Advisory / Filing',
          sourceName: 'CISA KEV / NVD',
          sourceUrl: `https://nvd.nist.gov/vuln/detail/${encodeURIComponent(v.cveID)}`,
        }));
    }

    let recentAdvisories = [];
    if (rssResult.status === 'fulfilled' && rssResult.value.ok) {
      const xml = await rssResult.value.text();
      recentAdvisories = parseCisaAdvisoriesRss(xml);
    }

    const combined = [...recentAdvisories, ...recentKev];
    if (combined.length === 0) throw new Error('Both upstream CISA feeds returned empty or non-200');

    const timestampStr = new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC';
    const payload = {
      mode: 'live-kev',
      stale: false,
      updatedAt: timestampStr,
      lastSuccessfulAt: timestampStr,
      items: combined,
    };
    db.prepare(
      `INSERT INTO radar_cache (cache_key, payload_json, fetched_at, status)
       VALUES ('cisa_kev', ?, ?, 'ok')
       ON CONFLICT(cache_key) DO UPDATE SET payload_json = excluded.payload_json, fetched_at = excluded.fetched_at, status = 'ok'`,
    ).run(JSON.stringify(payload), now);

    return sendJson(res, 200, payload);
  } catch {
    if (cachedRow) {
      const stalePayload = safeJsonParse(cachedRow.payload_json, null);
      if (stalePayload && Array.isArray(stalePayload.items) && stalePayload.items.length > 0) {
        return sendJson(res, 200, {
          ...stalePayload,
          mode: 'stale-cache',
          stale: true,
        });
      }
    }
    return sendJson(res, 200, {
      mode: 'snapshot',
      stale: false,
      updatedAt: 'Verified Local Snapshot (Offline / Demo Fallback)',
      lastSuccessfulAt: null,
      items: [],
    });
  }
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
};

function serveStatic(reqPath, res) {
  if (!fs.existsSync(DIST_DIR)) {
    res.writeHead(404);
    res.end('Frontend not built yet. Run npm run build.');
    return;
  }
  const safePath = path.normalize(reqPath === '/' ? '/index.html' : reqPath).replace(/^(\.\.[/\\])+/, '');
  let target = path.join(DIST_DIR, safePath);
  if (!target.startsWith(DIST_DIR) || !fs.existsSync(target) || fs.statSync(target).isDirectory()) {
    target = path.join(DIST_DIR, 'index.html');
  }
  const ext = path.extname(target);
  res.writeHead(200, {
    'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
  });
  fs.createReadStream(target).pipe(res);
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  const ip = req.socket.remoteAddress || 'unknown';

  // Prune expired sessions
  db.prepare('DELETE FROM opzero_sessions WHERE expires_at < ?').run(Date.now());

  try {
    if (url.pathname === '/api/health' && req.method === 'GET') {
      return sendJson(res, 200, { ok: true, mode: 'server-authoritative-sqlite' });
    }

    if (url.pathname === '/api/radar' && req.method === 'GET') {
      return await handleRadar(res);
    }

    // ---------------- OPTIONAL USER ACCOUNTS ----------------
    if (url.pathname === '/api/auth/register' && req.method === 'POST') {
      if (!checkRateLimit(ip, 'auth', 20)) return sendJson(res, 429, { error: 'Too many authentication attempts' });
      const body = await readJsonBody(req);
      const username = String(body.username || '').trim().toLowerCase();
      const displayName = String(body.displayName || '').trim().slice(0, 40);
      const password = String(body.password || '');

      if (!/^[a-z0-9_-]{3,24}$/.test(username)) {
        return sendJson(res, 400, { error: 'Username must be 3-24 characters (a-z, 0-9, _, -)' });
      }
      if (displayName.length < 2) {
        return sendJson(res, 400, { error: 'Display name must be at least 2 characters' });
      }
      if (password.length < 8 || password.length > 128) {
        return sendJson(res, 400, { error: 'Password must be between 8 and 128 characters' });
      }

      const existing = db.prepare('SELECT id FROM users WHERE username = ?').get(username);
      if (existing) {
        return sendJson(res, 409, { error: 'That username is already registered' });
      }

      const userId = crypto.randomUUID();
      const nowIso = new Date().toISOString();
      const passwordHash = hashPassword(password);
      const initialProgress = body.progress && typeof body.progress === 'object' ? body.progress : null;

      db.prepare('INSERT INTO users (id, username, display_name, password_hash, created_at) VALUES (?, ?, ?, ?, ?)').run(
        userId,
        username,
        displayName,
        passwordHash,
        nowIso,
      );
      if (initialProgress) {
        db.prepare('INSERT INTO user_progress (user_id, progress_json, updated_at) VALUES (?, ?, ?)').run(
          userId,
          JSON.stringify(initialProgress),
          nowIso,
        );
      }

      const token = signToken({ scope: 'user', userId });
      return sendJson(
        res,
        201,
        {
          token,
          user: { id: userId, username, displayName },
          progress: initialProgress,
        },
        {
          'Set-Cookie': `${AUTH_COOKIE_NAME}=${encodeURIComponent(token)}; HttpOnly; SameSite=Lax; Path=/; Max-Age=43200`,
        },
      );
    }

    if (url.pathname === '/api/auth/login' && req.method === 'POST') {
      if (!checkRateLimit(ip, 'auth', 20)) return sendJson(res, 429, { error: 'Too many login attempts' });
      const body = await readJsonBody(req);
      const username = String(body.username || '').trim().toLowerCase();
      const password = String(body.password || '');

      const user = db.prepare('SELECT * FROM users WHERE username = ?').get(username);
      if (!user || !verifyPassword(password, user.password_hash)) {
        return sendJson(res, 401, { error: 'Invalid username or password' });
      }

      const progRow = db.prepare('SELECT progress_json FROM user_progress WHERE user_id = ?').get(user.id);
      const progress = progRow ? safeJsonParse(progRow.progress_json, null) : null;
      const token = signToken({ scope: 'user', userId: user.id });

      return sendJson(
        res,
        200,
        {
          token,
          user: { id: user.id, username: user.username, displayName: user.display_name },
          progress,
        },
        {
          'Set-Cookie': `${AUTH_COOKIE_NAME}=${encodeURIComponent(token)}; HttpOnly; SameSite=Lax; Path=/; Max-Age=43200`,
        },
      );
    }

    if (url.pathname === '/api/auth/logout' && req.method === 'POST') {
      return sendJson(
        res,
        200,
        { ok: true },
        {
          'Set-Cookie': `${AUTH_COOKIE_NAME}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0`,
        },
      );
    }

    if (url.pathname === '/api/auth/me' && req.method === 'GET') {
      const user = getAuthUser(req);
      if (!user) return sendJson(res, 200, { user: null, progress: null });
      const progRow = db.prepare('SELECT progress_json FROM user_progress WHERE user_id = ?').get(user.id);
      return sendJson(res, 200, {
        user: { id: user.id, username: user.username, displayName: user.display_name },
        progress: progRow ? safeJsonParse(progRow.progress_json, null) : null,
      });
    }

    if (url.pathname === '/api/progress' && req.method === 'PUT') {
      const user = getAuthUser(req);
      if (!user) return sendJson(res, 401, { error: 'Authentication required' });
      const body = await readJsonBody(req);
      if (!body.progress || typeof body.progress !== 'object') {
        return sendJson(res, 400, { error: 'Invalid progress payload' });
      }
      const nowIso = new Date().toISOString();
      db.prepare(
        `INSERT INTO user_progress (user_id, progress_json, updated_at)
         VALUES (?, ?, ?)
         ON CONFLICT(user_id) DO UPDATE SET progress_json = excluded.progress_json, updated_at = excluded.updated_at`,
      ).run(user.id, JSON.stringify(body.progress), nowIso);

      return sendJson(res, 200, { ok: true, updatedAt: nowIso });
    }

    // ---------------- OPERATION ZERO (PUBLIC & PARTICIPANT) ----------------
    if (url.pathname.startsWith('/api/opzero/session/') && req.method === 'GET') {
      const code = decodeURIComponent(url.pathname.replace('/api/opzero/session/', '')).toUpperCase();
      const session = getSessionRow(code);
      if (!session) return sendJson(res, 404, { error: 'Session not found or expired' });
      return sendJson(res, 200, summarizeSessionPublic(session, false));
    }

    if (url.pathname === '/api/opzero/join' && req.method === 'POST') {
      if (!checkRateLimit(ip, 'join', 60)) return sendJson(res, 429, { error: 'Too many join attempts' });
      const body = await readJsonBody(req);
      const code = String(body.sessionCode || 'OZ-2026').toUpperCase();
      const session = getSessionRow(code);
      if (!session) return sendJson(res, 404, { error: 'Session code not found' });
      if (session.status === 'ended') return sendJson(res, 400, { error: 'This exhibition session has already ended' });

      // Resume existing participant token if valid
      if (body.participantId && !body.displayName) {
        const existingRow = db
          .prepare('SELECT * FROM opzero_participants WHERE id = ? AND session_code = ?')
          .get(String(body.participantId), code);
        if (existingRow) {
          return sendJson(res, 200, {
            participant: hydrateParticipant(existingRow),
            session: summarizeSessionPublic(session, false),
          });
        }
        return sendJson(res, 404, { error: 'Participant session expired or reset' });
      }

      const displayName = String(body.displayName || '').trim().slice(0, 32);
      const role = String(body.role || '');
      const difficulty = String(body.difficulty || 'intermediate');
      if (displayName.length < 2) return sendJson(res, 400, { error: 'Display name must be at least 2 characters' });
      if (!VALID_ROLES.includes(role)) return sendJson(res, 400, { error: 'Invalid specialist role' });
      if (!VALID_DIFFICULTIES.includes(difficulty)) return sendJson(res, 400, { error: 'Invalid difficulty level' });

      const participantId = crypto.randomUUID();
      const nowIso = new Date().toISOString();

      db.prepare(
        `INSERT INTO opzero_participants
         (id, session_code, display_name, role, difficulty, answers_json, consequences_json, case_state_json, evaluation_json, joined_at, updated_at)
         VALUES (?, ?, ?, ?, ?, '[]', '[]', '{}', NULL, ?, ?)`,
      ).run(participantId, code, displayName, role, difficulty, nowIso, nowIso);

      const createdRow = db.prepare('SELECT * FROM opzero_participants WHERE id = ?').get(participantId);
      return sendJson(res, 201, {
        participant: hydrateParticipant(createdRow),
        session: summarizeSessionPublic(session, false),
      });
    }

    if (url.pathname === '/api/opzero/answer' && req.method === 'POST') {
      const body = await readJsonBody(req);
      const code = String(body.sessionCode || 'OZ-2026').toUpperCase();
      const session = getSessionRow(code);
      if (!session) return sendJson(res, 404, { error: 'Session not found' });
      if (session.status === 'paused') return sendJson(res, 409, { error: 'Session is paused by facilitator' });
      if (session.status !== 'active') return sendJson(res, 409, { error: 'Session is not currently accepting answers' });

      const participantRow = db
        .prepare('SELECT * FROM opzero_participants WHERE id = ? AND session_code = ?')
        .get(String(body.participantId || ''), code);
      if (!participantRow) return sendJson(res, 404, { error: 'Participant record not found' });

      const participant = hydrateParticipant(participantRow);
      const qIdx = Number(body.questionIndex);
      const choiceId = String(body.choiceId || '').toUpperCase();
      const roleRubric = RUBRIC[participant.role];

      if (!Number.isInteger(qIdx) || qIdx !== participant.answers.length || qIdx >= roleRubric.length) {
        return sendJson(res, 400, { error: 'Question sequence mismatch or already submitted' });
      }
      const qSpec = roleRubric[qIdx];
      if (!(choiceId in qSpec.tiers)) {
        return sendJson(res, 400, { error: 'Invalid option selection' });
      }

      participant.answers.push(choiceId);
      const consequence = qSpec.consequences[choiceId];
      participant.consequences.push(consequence);

      if (qSpec.setFlagOn && qSpec.setFlagOn[choiceId]) {
        participant.caseState[qSpec.setFlagOn[choiceId]] = true;
      }

      if (participant.answers.length === roleRubric.length) {
        participant.evaluation = evaluateParticipant({
          name: participant.displayName,
          role: participant.role,
          difficulty: participant.difficulty,
          answers: participant.answers,
          caseState: participant.caseState,
        });
      }

      db.prepare(
        `UPDATE opzero_participants
         SET answers_json = ?, consequences_json = ?, case_state_json = ?, evaluation_json = ?, updated_at = ?
         WHERE id = ?`,
      ).run(
        JSON.stringify(participant.answers),
        JSON.stringify(participant.consequences),
        JSON.stringify(participant.caseState),
        participant.evaluation ? JSON.stringify(participant.evaluation) : null,
        new Date().toISOString(),
        participant.id,
      );

      return sendJson(res, 200, {
        consequence,
        participant,
        session: summarizeSessionPublic(session, false),
      });
    }

    // ---------------- OPERATION ZERO (FACILITATOR PROTECTED) ----------------
    if (url.pathname === '/api/opzero/facilitator/login' && req.method === 'POST') {
      if (!checkRateLimit(ip, 'facilitator-login', 20)) {
        return sendJson(res, 429, { error: 'Too many facilitator login attempts' });
      }
      const body = await readJsonBody(req);
      if (!verifyPin(body.pin)) {
        return sendJson(res, 401, { error: 'Invalid organizer access PIN' });
      }
      const token = signToken({ scope: 'facilitator' });
      return sendJson(res, 200, { token });
    }

    if (url.pathname.startsWith('/api/opzero/facilitator')) {
      if (!checkRateLimit(ip, 'facilitator', 45)) {
        return sendJson(res, 429, { error: 'Rate limit exceeded for facilitator endpoint' });
      }
      if (!isFacilitatorAuthorized(req)) {
        return sendJson(res, 401, { error: 'Invalid organizer access credentials' });
      }

      if (url.pathname === '/api/opzero/facilitator/sessions' && req.method === 'GET') {
        const rows = db.prepare('SELECT code, status, created_at, expires_at FROM opzero_sessions ORDER BY created_at DESC').all();
        return sendJson(res, 200, { sessions: rows });
      }

      if (url.pathname === '/api/opzero/facilitator/state' && req.method === 'GET') {
        const code = (url.searchParams.get('session') || 'OZ-2026').toUpperCase();
        const session = getSessionRow(code) || createOrResetSession(code, 'active');
        return sendJson(res, 200, summarizeSessionPublic(session, true));
      }

      if (url.pathname === '/api/opzero/facilitator/action' && req.method === 'POST') {
        const body = await readJsonBody(req);
        const code = String(body.sessionCode || 'OZ-2026').toUpperCase();
        let session = getSessionRow(code);

        if (!session || body.action === 'reset' || body.action === 'create') {
          session = createOrResetSession(code, body.action === 'create' ? 'waiting' : 'active');
          return sendJson(res, 200, summarizeSessionPublic(session, true));
        }

        if (body.action === 'delete') {
          db.prepare('DELETE FROM opzero_sessions WHERE code = ?').run(session.code);
          ensureDefaultSession();
          return sendJson(res, 200, { deleted: true, code: session.code });
        }

        if (body.action === 'start') {
          db.prepare("UPDATE opzero_sessions SET status = 'active' WHERE code = ?").run(session.code);
        } else if (body.action === 'pause') {
          db.prepare("UPDATE opzero_sessions SET status = 'paused' WHERE code = ?").run(session.code);
        } else if (body.action === 'end') {
          db.prepare("UPDATE opzero_sessions SET status = 'ended' WHERE code = ?").run(session.code);
        } else if (body.action === 'reveal') {
          db.prepare('UPDATE opzero_sessions SET outcome_revealed = 1 WHERE code = ?').run(session.code);
        } else if (body.action === 'hide') {
          db.prepare('UPDATE opzero_sessions SET outcome_revealed = 0 WHERE code = ?').run(session.code);
        } else {
          return sendJson(res, 400, { error: 'Unsupported action' });
        }

        const updated = getSessionRow(session.code);
        return sendJson(res, 200, summarizeSessionPublic(updated, true));
      }

      if (url.pathname === '/api/opzero/facilitator/export' && req.method === 'GET') {
        const code = (url.searchParams.get('session') || 'OZ-2026').toUpperCase();
        const session = getSessionRow(code);
        if (!session) return sendJson(res, 404, { error: 'Session not found' });

        const rows = [
          [
            'Session',
            'Alias',
            'Role',
            'Difficulty',
            'QuestionsAnswered',
            'TotalScore',
            'PerformanceLevel',
            'Evidence',
            'Decision',
            'Technical',
            'Response',
            'Critical',
          ],
        ];
        const participantRows = db
          .prepare('SELECT * FROM opzero_participants WHERE session_code = ? ORDER BY joined_at ASC')
          .all(session.code);
        for (const raw of participantRows) {
          const p = hydrateParticipant(raw);
          const ev = p.evaluation;
          rows.push([
            session.code,
            `"${String(p.displayName).replace(/"/g, '""')}"`,
            p.role,
            p.difficulty,
            String(p.answers.length),
            ev ? String(ev.totalScore) : '',
            ev ? ev.performanceLevel : 'In Progress',
            ev ? String(ev.dimensions.evidence) : '',
            ev ? String(ev.dimensions.decision) : '',
            ev ? String(ev.dimensions.technical) : '',
            ev ? String(ev.dimensions.response) : '',
            ev ? String(ev.dimensions.critical) : '',
          ]);
        }
        res.writeHead(200, {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': `attachment; filename="cyberzi-${session.code}-results.csv"`,
          'X-Content-Type-Options': 'nosniff',
        });
        res.end(rows.map((r) => r.join(',')).join('\n'));
        return;
      }
    }

    if (url.pathname.startsWith('/api/')) {
      return sendJson(res, 404, { error: 'API route not found' });
    }

    return serveStatic(url.pathname, res);
  } catch (err) {
    return sendJson(res, 500, { error: 'Internal server error' });
  }
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`[Cyberzi Server] Listening on http://0.0.0.0:${PORT}`);
});
