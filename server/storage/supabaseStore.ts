import crypto from 'node:crypto';
import { config } from '../config.js';
import type { OzRoleId } from '../data/operationZeroCase.js';
import type {
  OzAnswerRecord,
  OzParticipantRecord,
  OzSessionRecord,
  OzStore,
  SessionStatus,
} from './sqliteStore.js';

function generateSessionCode(): string {
  const suffix = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `OPZ-${suffix}`;
}

export class SupabaseOzStore implements OzStore {
  private baseUrl: string;
  private serviceKey: string;

  constructor(supabaseUrl: string, serviceRoleKey: string) {
    this.baseUrl = supabaseUrl.replace(/\/+$/, '');
    this.serviceKey = serviceRoleKey;
  }

  private async rest<T>(pathAndQuery: string, init: RequestInit = {}): Promise<T> {
    const authHeaders: Record<string, string> = {
      apikey: this.serviceKey,
      'Content-Type': 'application/json',
      Prefer: 'return=representation',
    };
    // Legacy service_role keys are JWTs (eyJ...) and require Bearer auth;
    // newer sb_secret_* keys authenticate via the apikey header only.
    if (this.serviceKey.startsWith('eyJ')) {
      authHeaders.Authorization = `Bearer ${this.serviceKey}`;
    }

    const res = await fetch(`${this.baseUrl}/rest/v1/${pathAndQuery}`, {
      ...init,
      headers: {
        ...authHeaders,
        ...(init.headers || {}),
      },
    });
    if (!res.ok) {
      const msg = await res.text().catch(() => res.statusText);
      throw new Error(`Supabase REST error (${res.status}): ${msg}`);
    }
    const text = await res.text();
    return (text ? JSON.parse(text) : []) as T;
  }

  private mapSession(row: Record<string, unknown>): OzSessionRecord {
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

  private mapParticipant(row: Record<string, unknown>): OzParticipantRecord {
    return {
      id: String(row.id),
      sessionCode: String(row.session_code),
      displayName: String(row.display_name),
      role: String(row.role) as OzRoleId,
      flags: Array.isArray(row.flags_json) ? (row.flags_json as string[]) : [],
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

  async ensureDefaultSession(): Promise<OzSessionRecord> {
    const existing = await this.getSession('OPZ-2026');
    if (existing) return existing;
    return this.createSession('CASE 001: THE SILENT BREACH', 'OPZ-2026');
  }

  async getSession(code: string): Promise<OzSessionRecord | null> {
    const rows = await this.rest<Record<string, unknown>[]>(
      `oz_sessions?code=eq.${encodeURIComponent(code)}&limit=1`
    );
    return rows[0] ? this.mapSession(rows[0]) : null;
  }

  async listSessions(): Promise<OzSessionRecord[]> {
    const rows = await this.rest<Record<string, unknown>[]>(
      'oz_sessions?order=created_at.desc&limit=25'
    );
    return rows.map((r) => this.mapSession(r));
  }

  async createSession(
    title = 'CASE 001: THE SILENT BREACH',
    customCode?: string
  ): Promise<OzSessionRecord> {
    const code = customCode || generateSessionCode();
    const now = new Date();
    const expiresAt = new Date(now.getTime() + config.sessionTtlHours * 3600 * 1000);
    const rows = await this.rest<Record<string, unknown>[]>('oz_sessions', {
      method: 'POST',
      body: JSON.stringify({
        code,
        title,
        status: 'active',
        outcome_revealed: false,
        created_at: now.toISOString(),
        updated_at: now.toISOString(),
        expires_at: expiresAt.toISOString(),
      }),
    });
    return this.mapSession(rows[0]);
  }

  async updateSessionStatus(code: string, status: SessionStatus): Promise<OzSessionRecord | null> {
    const rows = await this.rest<Record<string, unknown>[]>(
      `oz_sessions?code=eq.${encodeURIComponent(code)}`,
      {
        method: 'PATCH',
        body: JSON.stringify({ status, updated_at: new Date().toISOString() }),
      }
    );
    return rows[0] ? this.mapSession(rows[0]) : null;
  }

  async setOutcomeRevealed(code: string, revealed: boolean): Promise<OzSessionRecord | null> {
    const rows = await this.rest<Record<string, unknown>[]>(
      `oz_sessions?code=eq.${encodeURIComponent(code)}`,
      {
        method: 'PATCH',
        body: JSON.stringify({ outcome_revealed: revealed, updated_at: new Date().toISOString() }),
      }
    );
    return rows[0] ? this.mapSession(rows[0]) : null;
  }

  async resetSession(code: string): Promise<OzSessionRecord | null> {
    const existing = await this.getSession(code);
    if (!existing) return null;

    await this.rest(`oz_answers?session_code=eq.${encodeURIComponent(code)}`, { method: 'DELETE' });
    await this.rest(`oz_participants?session_code=eq.${encodeURIComponent(code)}`, { method: 'DELETE' });

    const now = new Date();
    const expiresAt = new Date(now.getTime() + config.sessionTtlHours * 3600 * 1000);
    const rows = await this.rest<Record<string, unknown>[]>(
      `oz_sessions?code=eq.${encodeURIComponent(code)}`,
      {
        method: 'PATCH',
        body: JSON.stringify({
          status: 'active',
          outcome_revealed: false,
          updated_at: now.toISOString(),
          expires_at: expiresAt.toISOString(),
        }),
      }
    );
    return rows[0] ? this.mapSession(rows[0]) : null;
  }

  async getParticipant(id: string): Promise<OzParticipantRecord | null> {
    const rows = await this.rest<Record<string, unknown>[]>(
      `oz_participants?id=eq.${encodeURIComponent(id)}&limit=1`
    );
    return rows[0] ? this.mapParticipant(rows[0]) : null;
  }

  async findParticipantByName(
    sessionCode: string,
    displayName: string,
    role: OzRoleId
  ): Promise<OzParticipantRecord | null> {
    const rows = await this.rest<Record<string, unknown>[]>(
      `oz_participants?session_code=eq.${encodeURIComponent(sessionCode)}&display_name=ilike.${encodeURIComponent(
        displayName
      )}&role=eq.${encodeURIComponent(role)}&limit=1`
    );
    return rows[0] ? this.mapParticipant(rows[0]) : null;
  }

  async createParticipant(
    sessionCode: string,
    displayName: string,
    role: OzRoleId
  ): Promise<OzParticipantRecord> {
    const rows = await this.rest<Record<string, unknown>[]>('oz_participants', {
      method: 'POST',
      body: JSON.stringify({
        session_code: sessionCode,
        display_name: displayName,
        role,
        flags_json: [],
        current_order: 1,
        total_score: 0,
      }),
    });
    return this.mapParticipant(rows[0]);
  }

  async listParticipants(sessionCode: string): Promise<OzParticipantRecord[]> {
    const rows = await this.rest<Record<string, unknown>[]>(
      `oz_participants?session_code=eq.${encodeURIComponent(sessionCode)}&order=joined_at.asc`
    );
    return rows.map((r) => this.mapParticipant(r));
  }

  async listParticipantAnswers(participantId: string): Promise<OzAnswerRecord[]> {
    const rows = await this.rest<Record<string, unknown>[]>(
      `oz_answers?participant_id=eq.${encodeURIComponent(participantId)}&order=question_order.asc`
    );
    return rows.map((r) => this.mapAnswer(r));
  }

  async listSessionAnswers(sessionCode: string): Promise<OzAnswerRecord[]> {
    const rows = await this.rest<Record<string, unknown>[]>(
      `oz_answers?session_code=eq.${encodeURIComponent(sessionCode)}&order=answered_at.asc`
    );
    return rows.map((r) => this.mapAnswer(r));
  }

  async recordAnswer(params: {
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
  }): Promise<OzAnswerRecord> {
    const rows = await this.rest<Record<string, unknown>[]>('oz_answers', {
      method: 'POST',
      body: JSON.stringify({
        participant_id: params.participantId,
        session_code: params.sessionCode,
        question_id: params.questionId,
        question_order: params.questionOrder,
        choice_id: params.choiceId,
        score_earned: params.scoreEarned,
        consequence: params.consequence,
      }),
    });

    await this.rest(`oz_participants?id=eq.${encodeURIComponent(params.participantId)}`, {
      method: 'PATCH',
      body: JSON.stringify({
        flags_json: params.newFlags,
        current_order: params.nextOrder,
        total_score: params.newTotalScore,
        completed_at: params.completedAt,
      }),
    });

    return this.mapAnswer(rows[0]);
  }
}
