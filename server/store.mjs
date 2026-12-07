import os from 'node:os';
import path from 'node:path';
import { openDatabase } from './db.mjs';

function safeJsonParse(value, fallback) {
  if (value === null || value === undefined) return fallback;
  if (typeof value === 'object') return value;
  try {
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function toEpochMs(value) {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  const numeric = Number(value);
  if (Number.isFinite(numeric) && numeric > 0) return numeric;
  const parsed = Date.parse(String(value || ''));
  return Number.isFinite(parsed) ? parsed : 0;
}

function normalizeSessionRow(row) {
  if (!row) return null;
  return {
    code: String(row.code),
    case_title: String(row.case_title || 'CASE 001: THE SILENT BREACH'),
    status: String(row.status || 'active'),
    outcome_revealed: row.outcome_revealed ? 1 : 0,
    created_at: String(row.created_at || new Date().toISOString()),
    expires_at: toEpochMs(row.expires_at),
  };
}

function normalizeParticipantRow(row) {
  if (!row) return null;
  const caseStateParsed = safeJsonParse(row.case_state_json ?? row.case_state, {});
  return {
    id: String(row.id),
    session_code: String(row.session_code),
    display_name: String(row.display_name),
    role: String(row.role),
    difficulty: String(row.difficulty || 'intermediate'),
    answers_json:
      typeof row.answers_json === 'string'
        ? row.answers_json
        : JSON.stringify(row.answers_json || []),
    consequences_json:
      typeof row.consequences_json === 'string'
        ? row.consequences_json
        : JSON.stringify(row.consequences_json || []),
    case_state_json:
      typeof row.case_state_json === 'string'
        ? row.case_state_json
        : JSON.stringify(caseStateParsed),
    evaluation_json:
      row.evaluation_json === null || row.evaluation_json === undefined
        ? null
        : typeof row.evaluation_json === 'string'
          ? row.evaluation_json
          : JSON.stringify(row.evaluation_json),
    joined_at: String(row.joined_at || new Date().toISOString()),
    updated_at: String(row.updated_at || row.joined_at || new Date().toISOString()),
  };
}

class SqliteStore {
  constructor(dbPath, modeLabel = 'sqlite') {
    this.db = openDatabase(dbPath);
    this.modeLabel = modeLabel;
  }

  getStorageInfo() {
    return { backend: this.modeLabel };
  }

  async pruneExpiredSessions(nowMs) {
    this.db.prepare('DELETE FROM opzero_sessions WHERE expires_at < ?').run(nowMs);
  }

  async getSession(code) {
    const row = this.db.prepare('SELECT * FROM opzero_sessions WHERE code = ?').get(code);
    return normalizeSessionRow(row);
  }

  async createOrResetSession(code, status, nowIso, expiresAtMs) {
    this.db.prepare('DELETE FROM opzero_participants WHERE session_code = ?').run(code);
    this.db
      .prepare(
        `INSERT INTO opzero_sessions (code, case_title, status, outcome_revealed, created_at, expires_at)
         VALUES (?, ?, ?, 0, ?, ?)
         ON CONFLICT(code) DO UPDATE SET
           case_title = excluded.case_title,
           status = excluded.status,
           outcome_revealed = 0,
           created_at = excluded.created_at,
           expires_at = excluded.expires_at`,
      )
      .run(code, 'CASE 001: THE SILENT BREACH', status, nowIso, expiresAtMs);
    return this.getSession(code);
  }

  async listSessions() {
    return this.db
      .prepare('SELECT code, status, created_at, expires_at FROM opzero_sessions ORDER BY created_at DESC')
      .all()
      .map((r) => ({
        code: r.code,
        status: r.status,
        created_at: r.created_at,
        expires_at: toEpochMs(r.expires_at),
      }));
  }

  async updateSessionStatus(code, status) {
    this.db.prepare('UPDATE opzero_sessions SET status = ? WHERE code = ?').run(status, code);
    return this.getSession(code);
  }

  async updateSessionReveal(code, revealed) {
    this.db
      .prepare('UPDATE opzero_sessions SET outcome_revealed = ? WHERE code = ?')
      .run(revealed ? 1 : 0, code);
    return this.getSession(code);
  }

  async deleteSession(code) {
    this.db.prepare('DELETE FROM opzero_sessions WHERE code = ?').run(code);
  }

  async listParticipants(sessionCode, order = 'DESC') {
    const dir = order === 'ASC' ? 'ASC' : 'DESC';
    return this.db
      .prepare(`SELECT * FROM opzero_participants WHERE session_code = ? ORDER BY joined_at ${dir}`)
      .all(sessionCode)
      .map(normalizeParticipantRow);
  }

  async getParticipant(id, sessionCode) {
    const row = this.db
      .prepare('SELECT * FROM opzero_participants WHERE id = ? AND session_code = ?')
      .get(id, sessionCode);
    return normalizeParticipantRow(row);
  }

  async createParticipant({ id, sessionCode, displayName, role, difficulty, nowIso }) {
    this.db
      .prepare(
        `INSERT INTO opzero_participants
         (id, session_code, display_name, role, difficulty, answers_json, consequences_json, case_state_json, evaluation_json, joined_at, updated_at)
         VALUES (?, ?, ?, ?, ?, '[]', '[]', '{}', NULL, ?, ?)`,
      )
      .run(id, sessionCode, displayName, role, difficulty, nowIso, nowIso);
    return this.getParticipant(id, sessionCode);
  }

  async updateParticipant(id, { answersJson, consequencesJson, caseStateJson, evaluationJson, updatedAt }) {
    this.db
      .prepare(
        `UPDATE opzero_participants
         SET answers_json = ?, consequences_json = ?, case_state_json = ?, evaluation_json = ?, updated_at = ?
         WHERE id = ?`,
      )
      .run(answersJson, consequencesJson, caseStateJson, evaluationJson, updatedAt, id);
  }

  async getUserByUsername(username) {
    return this.db.prepare('SELECT * FROM users WHERE username = ?').get(username) || null;
  }

  async getUserById(id) {
    return (
      this.db.prepare('SELECT id, username, display_name, created_at FROM users WHERE id = ?').get(id) || null
    );
  }

  async createUser({ id, username, displayName, passwordHash, createdAt }) {
    this.db
      .prepare('INSERT INTO users (id, username, display_name, password_hash, created_at) VALUES (?, ?, ?, ?, ?)')
      .run(id, username, displayName, passwordHash, createdAt);
  }

  async getUserProgress(userId) {
    const row = this.db.prepare('SELECT progress_json FROM user_progress WHERE user_id = ?').get(userId);
    return row ? safeJsonParse(row.progress_json, null) : null;
  }

  async upsertUserProgress(userId, progressObj, updatedAt) {
    this.db
      .prepare(
        `INSERT INTO user_progress (user_id, progress_json, updated_at)
         VALUES (?, ?, ?)
         ON CONFLICT(user_id) DO UPDATE SET progress_json = excluded.progress_json, updated_at = excluded.updated_at`,
      )
      .run(userId, JSON.stringify(progressObj), updatedAt);
  }

  async getRadarCache(cacheKey) {
    return this.db.prepare('SELECT * FROM radar_cache WHERE cache_key = ?').get(cacheKey) || null;
  }

  async upsertRadarCache(cacheKey, payloadJson, fetchedAt, status) {
    this.db
      .prepare(
        `INSERT INTO radar_cache (cache_key, payload_json, fetched_at, status)
         VALUES (?, ?, ?, ?)
         ON CONFLICT(cache_key) DO UPDATE SET payload_json = excluded.payload_json, fetched_at = excluded.fetched_at, status = excluded.status`,
      )
      .run(cacheKey, payloadJson, fetchedAt, status);
  }
}

class SupabaseSchemaError extends Error {
  constructor(message) {
    super(message);
    this.name = 'SupabaseSchemaError';
  }
}

function isSchemaMissingError(status, text) {
  if (status === 404) return true;
  const body = String(text || '');
  return (
    body.includes('PGRST205') ||
    body.includes('PGRST204') ||
    body.includes('42P01') ||
    body.includes('42703') ||
    /could not find the table/i.test(body) ||
    /column .* does not exist/i.test(body)
  );
}

class SupabaseStore {
  constructor(supabaseUrl, serviceRoleKey) {
    const cleanedUrl = String(supabaseUrl || '').trim().replace(/^["']|["']$/g, '');
    try {
      this.baseUrl = new URL(cleanedUrl).origin;
    } catch {
      this.baseUrl = cleanedUrl.replace(/\/+$/, '');
    }
    this.serviceKey = String(serviceRoleKey || '').trim().replace(/^["']|["']$/g, '');
  }

  getStorageInfo() {
    return { backend: 'supabase' };
  }

  async rest(pathAndQuery, init = {}) {
    const headers = {
      apikey: this.serviceKey,
      'Content-Type': 'application/json',
      Prefer: 'return=representation',
      ...(init.headers || {}),
    };
    if (this.serviceKey.startsWith('eyJ')) {
      headers.Authorization = `Bearer ${this.serviceKey}`;
    }

    const res = await fetch(`${this.baseUrl}/rest/v1/${pathAndQuery}`, {
      ...init,
      headers,
    });
    const text = await res.text().catch(() => '');
    if (!res.ok) {
      if (isSchemaMissingError(res.status, text)) {
        throw new SupabaseSchemaError(`Supabase schema missing/outdated (${res.status}): ${text}`);
      }
      throw new Error(`Supabase REST error (${res.status}): ${text || res.statusText}`);
    }
    return text ? JSON.parse(text) : [];
  }

  async probeSchema() {
    // Verify required tables/columns exist before committing to Supabase mode
    await this.rest('opzero_sessions?select=code,case_title,status,outcome_revealed,created_at,expires_at&limit=1');
    await this.rest(
      'opzero_participants?select=id,session_code,display_name,role,difficulty,answers_json,consequences_json,case_state_json,evaluation_json,joined_at,updated_at&limit=1',
    );
    await this.rest('users?select=id,username,display_name,password_hash,created_at&limit=1');
    await this.rest('user_progress?select=user_id,progress_json,updated_at&limit=1');
    await this.rest('radar_cache?select=cache_key,payload_json,fetched_at,status&limit=1');
  }

  async pruneExpiredSessions(nowMs) {
    await this.rest(`opzero_sessions?expires_at=lt.${encodeURIComponent(String(nowMs))}`, {
      method: 'DELETE',
    });
  }

  async getSession(code) {
    const rows = await this.rest(`opzero_sessions?code=eq.${encodeURIComponent(code)}&limit=1`);
    return normalizeSessionRow(rows[0]);
  }

  async createOrResetSession(code, status, nowIso, expiresAtMs) {
    await this.rest(`opzero_participants?session_code=eq.${encodeURIComponent(code)}`, {
      method: 'DELETE',
    });
    const rows = await this.rest('opzero_sessions?on_conflict=code', {
      method: 'POST',
      headers: { Prefer: 'resolution=merge-duplicates,return=representation' },
      body: JSON.stringify({
        code,
        case_title: 'CASE 001: THE SILENT BREACH',
        status,
        outcome_revealed: false,
        created_at: nowIso,
        expires_at: expiresAtMs,
      }),
    });
    return normalizeSessionRow(rows[0]);
  }

  async listSessions() {
    const rows = await this.rest('opzero_sessions?select=code,status,created_at,expires_at&order=created_at.desc');
    return rows.map((r) => ({
      code: String(r.code),
      status: String(r.status),
      created_at: String(r.created_at),
      expires_at: toEpochMs(r.expires_at),
    }));
  }

  async updateSessionStatus(code, status) {
    const rows = await this.rest(`opzero_sessions?code=eq.${encodeURIComponent(code)}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    return normalizeSessionRow(rows[0]);
  }

  async updateSessionReveal(code, revealed) {
    const rows = await this.rest(`opzero_sessions?code=eq.${encodeURIComponent(code)}`, {
      method: 'PATCH',
      body: JSON.stringify({ outcome_revealed: Boolean(revealed) }),
    });
    return normalizeSessionRow(rows[0]);
  }

  async deleteSession(code) {
    await this.rest(`opzero_sessions?code=eq.${encodeURIComponent(code)}`, {
      method: 'DELETE',
    });
  }

  async listParticipants(sessionCode, order = 'DESC') {
    const dir = order === 'ASC' ? 'asc' : 'desc';
    const rows = await this.rest(
      `opzero_participants?session_code=eq.${encodeURIComponent(sessionCode)}&order=joined_at.${dir}`,
    );
    return rows.map(normalizeParticipantRow);
  }

  async getParticipant(id, sessionCode) {
    const rows = await this.rest(
      `opzero_participants?id=eq.${encodeURIComponent(id)}&session_code=eq.${encodeURIComponent(sessionCode)}&limit=1`,
    );
    return normalizeParticipantRow(rows[0]);
  }

  async createParticipant({ id, sessionCode, displayName, role, difficulty, nowIso }) {
    const rows = await this.rest('opzero_participants', {
      method: 'POST',
      body: JSON.stringify({
        id,
        session_code: sessionCode,
        display_name: displayName,
        role,
        difficulty,
        answers_json: '[]',
        consequences_json: '[]',
        case_state_json: '{}',
        evaluation_json: null,
        joined_at: nowIso,
        updated_at: nowIso,
      }),
    });
    return normalizeParticipantRow(rows[0]);
  }

  async updateParticipant(id, { answersJson, consequencesJson, caseStateJson, evaluationJson, updatedAt }) {
    await this.rest(`opzero_participants?id=eq.${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify({
        answers_json: answersJson,
        consequences_json: consequencesJson,
        case_state_json: caseStateJson,
        evaluation_json: evaluationJson,
        updated_at: updatedAt,
      }),
    });
  }

  async getUserByUsername(username) {
    const rows = await this.rest(`users?username=eq.${encodeURIComponent(username)}&limit=1`);
    return rows[0] || null;
  }

  async getUserById(id) {
    const rows = await this.rest(
      `users?id=eq.${encodeURIComponent(id)}&select=id,username,display_name,created_at&limit=1`,
    );
    return rows[0] || null;
  }

  async createUser({ id, username, displayName, passwordHash, createdAt }) {
    await this.rest('users', {
      method: 'POST',
      body: JSON.stringify({
        id,
        username,
        display_name: displayName,
        password_hash: passwordHash,
        created_at: createdAt,
      }),
    });
  }

  async getUserProgress(userId) {
    const rows = await this.rest(`user_progress?user_id=eq.${encodeURIComponent(userId)}&limit=1`);
    return rows[0] ? safeJsonParse(rows[0].progress_json, null) : null;
  }

  async upsertUserProgress(userId, progressObj, updatedAt) {
    await this.rest('user_progress?on_conflict=user_id', {
      method: 'POST',
      headers: { Prefer: 'resolution=merge-duplicates,return=representation' },
      body: JSON.stringify({
        user_id: userId,
        progress_json: JSON.stringify(progressObj),
        updated_at: updatedAt,
      }),
    });
  }

  async getRadarCache(cacheKey) {
    const rows = await this.rest(`radar_cache?cache_key=eq.${encodeURIComponent(cacheKey)}&limit=1`);
    if (!rows[0]) return null;
    return {
      cache_key: String(rows[0].cache_key),
      payload_json:
        typeof rows[0].payload_json === 'string'
          ? rows[0].payload_json
          : JSON.stringify(rows[0].payload_json),
      fetched_at: toEpochMs(rows[0].fetched_at),
      status: String(rows[0].status || 'ok'),
    };
  }

  async upsertRadarCache(cacheKey, payloadJson, fetchedAt, status) {
    await this.rest('radar_cache?on_conflict=cache_key', {
      method: 'POST',
      headers: { Prefer: 'resolution=merge-duplicates,return=representation' },
      body: JSON.stringify({
        cache_key: cacheKey,
        payload_json: payloadJson,
        fetched_at: fetchedAt,
        status,
      }),
    });
  }
}

export async function createStore(config) {
  if (config.supabaseUrl && config.supabaseServiceRoleKey) {
    const supabaseStore = new SupabaseStore(config.supabaseUrl, config.supabaseServiceRoleKey);
    try {
      await supabaseStore.probeSchema();
      return supabaseStore;
    } catch (err) {
      const reason = err instanceof SupabaseSchemaError ? err.message : String(err?.message || err);
      console.warn(`[Cyberzi] Supabase store unavailable (${reason}); falling back to SQLite store.`);
      const fallbackPath = config.dbPath || path.join(os.tmpdir(), 'cyberzi.db');
      return new SqliteStore(fallbackPath, 'sqlite-tmp-fallback');
    }
  }

  const sqlitePath = config.dbPath || (config.isVercel ? path.join(os.tmpdir(), 'cyberzi.db') : undefined);
  return new SqliteStore(sqlitePath, config.isVercel ? 'sqlite-tmp' : 'sqlite');
}
