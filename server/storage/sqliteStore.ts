import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { config } from '../config.js';
import type { OzRoleId } from '../data/operationZeroCase.js';

export type SessionStatus = 'waiting' | 'active' | 'paused' | 'ended';

export interface OzSessionRecord {
  code: string;
  title: string;
  status: SessionStatus;
  outcomeRevealed: boolean;
  createdAt: string;
  updatedAt: string;
  expiresAt: string;
}

export interface OzParticipantRecord {
  id: string;
  sessionCode: string;
  displayName: string;
  role: OzRoleId;
  flags: string[];
  currentOrder: number; // 1..5, or 6 when finished
  totalScore: number;
  completedAt: string | null;
  joinedAt: string;
}

export interface OzAnswerRecord {
  id: string;
  participantId: string;
  sessionCode: string;
  questionId: string;
  questionOrder: number;
  choiceId: string;
  scoreEarned: number;
  consequence: string;
  answeredAt: string;
}

type MaybePromise<T> = T | Promise<T>;

export interface OzStore {
  ensureDefaultSession(): MaybePromise<OzSessionRecord>;
  getSession(code: string): MaybePromise<OzSessionRecord | null>;
  listSessions(): MaybePromise<OzSessionRecord[]>;
  createSession(title?: string, customCode?: string): MaybePromise<OzSessionRecord>;
  updateSessionStatus(code: string, status: SessionStatus): MaybePromise<OzSessionRecord | null>;
  setOutcomeRevealed(code: string, revealed: boolean): MaybePromise<OzSessionRecord | null>;
  resetSession(code: string): MaybePromise<OzSessionRecord | null>;
  getParticipant(id: string): MaybePromise<OzParticipantRecord | null>;
  findParticipantByName(sessionCode: string, displayName: string, role: OzRoleId): MaybePromise<OzParticipantRecord | null>;
  createParticipant(sessionCode: string, displayName: string, role: OzRoleId): MaybePromise<OzParticipantRecord>;
  listParticipants(sessionCode: string): MaybePromise<OzParticipantRecord[]>;
  listParticipantAnswers(participantId: string): MaybePromise<OzAnswerRecord[]>;
  listSessionAnswers(sessionCode: string): MaybePromise<OzAnswerRecord[]>;
  recordAnswer(params: {
    participantId: string;
    sessionCode: string;
    questionId: string;
    questionOrder: number;
    choiceId: string;
    scoreEarned: number;
    consequence: string;
    newFlags: string[];
    nextOrder: number;
    completedAt: string | null;
    newTotalScore: number;
  }): MaybePromise<OzAnswerRecord>;
}

function generateSessionCode(): string {
  const suffix = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `OPZ-${suffix}`;
}

export class SqliteOzStore implements OzStore {
  private db: DatabaseSync;

  constructor(dbPath = config.sqliteDbPath) {
    if (dbPath !== ':memory:') {
      fs.mkdirSync(path.dirname(dbPath), { recursive: true });
    }
    this.db = new DatabaseSync(dbPath);
    this.initSchema();
  }

  private initSchema() {
    this.db.exec(`
      PRAGMA journal_mode = WAL;
      PRAGMA foreign_keys = ON;

      CREATE TABLE IF NOT EXISTS oz_sessions (
        code TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        status TEXT NOT NULL,
        outcome_revealed INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        expires_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS oz_participants (
        id TEXT PRIMARY KEY,
        session_code TEXT NOT NULL,
        display_name TEXT NOT NULL,
        role TEXT NOT NULL,
        flags_json TEXT NOT NULL DEFAULT '[]',
        current_order INTEGER NOT NULL DEFAULT 1,
        total_score REAL NOT NULL DEFAULT 0,
        completed_at TEXT,
        joined_at TEXT NOT NULL,
        FOREIGN KEY (session_code) REFERENCES oz_sessions(code) ON DELETE CASCADE
      );

      CREATE INDEX IF NOT EXISTS idx_oz_participants_session ON oz_participants(session_code);

      CREATE TABLE IF NOT EXISTS oz_answers (
        id TEXT PRIMARY KEY,
        participant_id TEXT NOT NULL,
        session_code TEXT NOT NULL,
        question_id TEXT NOT NULL,
        question_order INTEGER NOT NULL,
        choice_id TEXT NOT NULL,
        score_earned REAL NOT NULL,
        consequence TEXT NOT NULL,
        answered_at TEXT NOT NULL,
        UNIQUE (participant_id, question_id),
        FOREIGN KEY (participant_id) REFERENCES oz_participants(id) ON DELETE CASCADE,
        FOREIGN KEY (session_code) REFERENCES oz_sessions(code) ON DELETE CASCADE
      );

      CREATE INDEX IF NOT EXISTS idx_oz_answers_session ON oz_answers(session_code);
    `);
  }

  private mapSession(row: Record<string, unknown> | undefined): OzSessionRecord | null {
    if (!row) return null;
    return {
      code: String(row.code),
      title: String(row.title),
      status: String(row.status) as SessionStatus,
      outcomeRevealed: Boolean(row.outcome_revealed),
      createdAt: String(row.created_at),
      updatedAt: String(row.updated_at),
      expiresAt: String(row.expires_at),
    };
  }

  private mapParticipant(row: Record<string, unknown> | undefined): OzParticipantRecord | null {
    if (!row) return null;
    let flags: string[] = [];
    try {
      flags = JSON.parse(String(row.flags_json || '[]'));
    } catch {
      flags = [];
    }
    return {
      id: String(row.id),
      sessionCode: String(row.session_code),
      displayName: String(row.display_name),
      role: String(row.role) as OzRoleId,
      flags,
      currentOrder: Number(row.current_order),
      totalScore: Number(row.total_score),
      completedAt: row.completed_at ? String(row.completed_at) : null,
      joinedAt: String(row.joined_at),
    };
  }

  private mapAnswer(row: Record<string, unknown>): OzAnswerRecord {
    return {
      id: String(row.id),
      participantId: String(row.participant_id),
      sessionCode: String(row.session_code),
      questionId: String(row.question_id),
      questionOrder: Number(row.question_order),
      choiceId: String(row.choice_id),
      scoreEarned: Number(row.score_earned),
      consequence: String(row.consequence),
      answeredAt: String(row.answered_at),
    };
  }

  ensureDefaultSession(): OzSessionRecord {
    const existing = this.getSession('OPZ-2026');
    if (existing) return existing;
    return this.createSession('CASE 001: THE SILENT BREACH', 'OPZ-2026', 'active');
  }

  getSession(code: string): OzSessionRecord | null {
    const row = this.db
      .prepare('SELECT * FROM oz_sessions WHERE code = ?')
      .get(code) as Record<string, unknown> | undefined;
    return this.mapSession(row);
  }

  listSessions(): OzSessionRecord[] {
    const rows = this.db
      .prepare('SELECT * FROM oz_sessions ORDER BY created_at DESC LIMIT 25')
      .all() as Record<string, unknown>[];
    return rows.map((r) => this.mapSession(r)!);
  }

  createSession(
    title = 'CASE 001: THE SILENT BREACH',
    customCode?: string,
    initialStatus: SessionStatus = 'active'
  ): OzSessionRecord {
    const code = customCode || generateSessionCode();
    const now = new Date();
    const expiresAt = new Date(now.getTime() + config.sessionTtlHours * 3600 * 1000);
    this.db
      .prepare(
        `INSERT INTO oz_sessions (code, title, status, outcome_revealed, created_at, updated_at, expires_at)
         VALUES (?, ?, ?, 0, ?, ?, ?)`
      )
      .run(code, title, initialStatus, now.toISOString(), now.toISOString(), expiresAt.toISOString());
    return this.getSession(code)!;
  }

  updateSessionStatus(code: string, status: SessionStatus): OzSessionRecord | null {
    const now = new Date().toISOString();
    const res = this.db
      .prepare('UPDATE oz_sessions SET status = ?, updated_at = ? WHERE code = ?')
      .run(status, now, code);
    if (res.changes === 0) return null;
    return this.getSession(code);
  }

  setOutcomeRevealed(code: string, revealed: boolean): OzSessionRecord | null {
    const now = new Date().toISOString();
    const res = this.db
      .prepare('UPDATE oz_sessions SET outcome_revealed = ?, updated_at = ? WHERE code = ?')
      .run(revealed ? 1 : 0, now, code);
    if (res.changes === 0) return null;
    return this.getSession(code);
  }

  resetSession(code: string): OzSessionRecord | null {
    const existing = this.getSession(code);
    if (!existing) return null;
    const now = new Date();
    const expiresAt = new Date(now.getTime() + config.sessionTtlHours * 3600 * 1000);
    this.db.exec('BEGIN');
    try {
      this.db.prepare('DELETE FROM oz_answers WHERE session_code = ?').run(code);
      this.db.prepare('DELETE FROM oz_participants WHERE session_code = ?').run(code);
      this.db
        .prepare(
          `UPDATE oz_sessions SET status = 'active', outcome_revealed = 0, updated_at = ?, expires_at = ? WHERE code = ?`
        )
        .run(now.toISOString(), expiresAt.toISOString(), code);
      this.db.exec('COMMIT');
    } catch (err) {
      this.db.exec('ROLLBACK');
      throw err;
    }
    return this.getSession(code);
  }

  getParticipant(id: string): OzParticipantRecord | null {
    const row = this.db
      .prepare('SELECT * FROM oz_participants WHERE id = ?')
      .get(id) as Record<string, unknown> | undefined;
    return this.mapParticipant(row);
  }

  findParticipantByName(sessionCode: string, displayName: string, role: OzRoleId): OzParticipantRecord | null {
    const row = this.db
      .prepare(
        'SELECT * FROM oz_participants WHERE session_code = ? AND lower(display_name) = lower(?) AND role = ?'
      )
      .get(sessionCode, displayName, role) as Record<string, unknown> | undefined;
    return this.mapParticipant(row);
  }

  createParticipant(sessionCode: string, displayName: string, role: OzRoleId): OzParticipantRecord {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    this.db
      .prepare(
        `INSERT INTO oz_participants (id, session_code, display_name, role, flags_json, current_order, total_score, joined_at)
         VALUES (?, ?, ?, ?, '[]', 1, 0, ?)`
      )
      .run(id, sessionCode, displayName, role, now);
    return this.getParticipant(id)!;
  }

  listParticipants(sessionCode: string): OzParticipantRecord[] {
    const rows = this.db
      .prepare('SELECT * FROM oz_participants WHERE session_code = ? ORDER BY joined_at ASC')
      .all(sessionCode) as Record<string, unknown>[];
    return rows.map((r) => this.mapParticipant(r)!);
  }

  listParticipantAnswers(participantId: string): OzAnswerRecord[] {
    const rows = this.db
      .prepare('SELECT * FROM oz_answers WHERE participant_id = ? ORDER BY question_order ASC')
      .all(participantId) as Record<string, unknown>[];
    return rows.map((r) => this.mapAnswer(r));
  }

  listSessionAnswers(sessionCode: string): OzAnswerRecord[] {
    const rows = this.db
      .prepare('SELECT * FROM oz_answers WHERE session_code = ? ORDER BY answered_at ASC')
      .all(sessionCode) as Record<string, unknown>[];
    return rows.map((r) => this.mapAnswer(r));
  }

  recordAnswer(params: {
    participantId: string;
    sessionCode: string;
    questionId: string;
    questionOrder: number;
    choiceId: string;
    scoreEarned: number;
    consequence: string;
    newFlags: string[];
    nextOrder: number;
    completedAt: string | null;
    newTotalScore: number;
  }): OzAnswerRecord {
    const answerId = crypto.randomUUID();
    const now = new Date().toISOString();

    this.db.exec('BEGIN');
    try {
      this.db
        .prepare(
          `INSERT INTO oz_answers (id, participant_id, session_code, question_id, question_order, choice_id, score_earned, consequence, answered_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .run(
          answerId,
          params.participantId,
          params.sessionCode,
          params.questionId,
          params.questionOrder,
          params.choiceId,
          params.scoreEarned,
          params.consequence,
          now
        );

      this.db
        .prepare(
          `UPDATE oz_participants
           SET flags_json = ?, current_order = ?, total_score = ?, completed_at = ?
           WHERE id = ?`
        )
        .run(
          JSON.stringify(params.newFlags),
          params.nextOrder,
          params.newTotalScore,
          params.completedAt,
          params.participantId
        );

      this.db.exec('COMMIT');
    } catch (err) {
      this.db.exec('ROLLBACK');
      throw err;
    }

    return {
      id: answerId,
      participantId: params.participantId,
      sessionCode: params.sessionCode,
      questionId: params.questionId,
      questionOrder: params.questionOrder,
      choiceId: params.choiceId,
      scoreEarned: params.scoreEarned,
      consequence: params.consequence,
      answeredAt: now,
    };
  }
}
