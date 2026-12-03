import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { createApp } from '../server/app.js';
import { SqliteOzStore } from '../server/storage/sqliteStore.js';
import { OZ_QUESTIONS, OZ_ROLES, getQuestionsForRole } from '../server/data/operationZeroCase.js';
import { config } from '../server/config.js';

describe('Operation Zero Case Integrity & Multi-Participant Flow', () => {
  it('has exactly 4 roles, 5 questions per role (20 total), 6 choices each, and 100-pt dimensions', () => {
    expect(OZ_ROLES).toHaveLength(4);
    expect(OZ_QUESTIONS).toHaveLength(20);

    for (const role of OZ_ROLES) {
      const qs = getQuestionsForRole(role.id);
      expect(qs).toHaveLength(5);

      const dimSums = {
        evidenceIdentification: 0,
        decisionMaking: 0,
        technicalUnderstanding: 0,
        incidentResponse: 0,
        criticalThinking: 0,
      };

      for (const q of qs) {
        expect(q.choices).toHaveLength(6);
        const qTotal =
          q.dimensions.evidenceIdentification +
          q.dimensions.decisionMaking +
          q.dimensions.technicalUnderstanding +
          q.dimensions.incidentResponse +
          q.dimensions.criticalThinking;
        expect(qTotal).toBe(20);

        dimSums.evidenceIdentification += q.dimensions.evidenceIdentification;
        dimSums.decisionMaking += q.dimensions.decisionMaking;
        dimSums.technicalUnderstanding += q.dimensions.technicalUnderstanding;
        dimSums.incidentResponse += q.dimensions.incidentResponse;
        dimSums.criticalThinking += q.dimensions.criticalThinking;
      }

      expect(dimSums).toEqual({
        evidenceIdentification: 25,
        decisionMaking: 25,
        technicalUnderstanding: 20,
        incidentResponse: 20,
        criticalThinking: 10,
      });
    }
  });

  it('supports concurrent participants, server-side scoring, conditional intel, facilitator auth, CSV sanitization, and reset', async () => {
    const store = new SqliteOzStore(':memory:');
    store.ensureDefaultSession();
    const app = createApp({ store, serveStatic: false });

    // 1. Two participants join different roles simultaneously (including a formula-like name to test CSV safety)
    const joinFor = await request(app)
      .post('/api/oz/sessions/OPZ-2026/join')
      .send({ displayName: '=SUM(1,2)Sara', role: 'forensics' });
    expect(joinFor.status).toBe(201);
    const forToken = joinFor.body.participantToken as string;

    const joinSoc = await request(app)
      .post('/api/oz/sessions/OPZ-2026/join')
      .send({ displayName: 'Omar-SOC', role: 'soc' });
    expect(joinSoc.status).toBe(201);
    const socToken = joinSoc.body.participantToken as string;

    // 2. Forensics participant fetches Q1 — verify scores/consequences are NOT leaked
    const meFor1 = await request(app)
      .get('/api/oz/sessions/OPZ-2026/me')
      .set('Authorization', `Bearer ${forToken}`);
    expect(meFor1.status).toBe(200);
    expect(meFor1.body.currentQuestion.id).toBe('for-q1');
    expect(meFor1.body.currentQuestion.choices).toHaveLength(6);
    expect(meFor1.body.currentQuestion.choices[0].scoreRatio).toBeUndefined();
    expect(meFor1.body.currentQuestion.choices[0].consequence).toBeUndefined();

    // 3. Submit best Q1 for Forensics (`for-q1-b`), which sets `for_evidence_preserved`
    const ansFor1 = await request(app)
      .post('/api/oz/sessions/OPZ-2026/answer')
      .set('Authorization', `Bearer ${forToken}`)
      .send({ questionId: 'for-q1', choiceId: 'for-q1-b' });
    expect(ansFor1.status).toBe(200);
    expect(ansFor1.body.recorded.scoreEarned).toBe(20);

    // Duplicate submission for same question must fail with 409
    const dupAns = await request(app)
      .post('/api/oz/sessions/OPZ-2026/answer')
      .set('Authorization', `Bearer ${forToken}`)
      .send({ questionId: 'for-q1', choiceId: 'for-q1-b' });
    expect(dupAns.status).toBe(409);

    // Q2 should now include conditional note unlocked by Q1!
    const meFor2 = await request(app)
      .get('/api/oz/sessions/OPZ-2026/me')
      .set('Authorization', `Bearer ${forToken}`);
    expect(meFor2.body.currentQuestion.id).toBe('for-q2');
    expect(meFor2.body.currentQuestion.conditionalNotes.length).toBeGreaterThan(0);

    // Complete remaining Forensics Q2..Q5
    const remainingFor = [
      ['for-q2', 'for-q2-b'],
      ['for-q3', 'for-q3-a'],
      ['for-q4', 'for-q4-b'],
      ['for-q5', 'for-q5-a'],
    ];
    for (const [qId, cId] of remainingFor) {
      const r = await request(app)
        .post('/api/oz/sessions/OPZ-2026/answer')
        .set('Authorization', `Bearer ${forToken}`)
        .send({ questionId: qId, choiceId: cId });
      expect(r.status).toBe(200);
    }

    const meForDone = await request(app)
      .get('/api/oz/sessions/OPZ-2026/me')
      .set('Authorization', `Bearer ${forToken}`);
    expect(meForDone.body.evaluation.totalScore).toBe(100);
    expect(meForDone.body.evaluation.performanceLevel).toBe('Exemplary Lead');

    // 4. Facilitator auth check: unauthenticated access fails
    const unauthFac = await request(app).get('/api/oz/facilitator/session');
    expect(unauthFac.status).toBe(401);

    const badLogin = await request(app)
      .post('/api/oz/facilitator/login')
      .send({ passcode: 'wrong-passcode' });
    expect(badLogin.status).toBe(401);

    const goodLogin = await request(app)
      .post('/api/oz/facilitator/login')
      .send({ passcode: config.facilitatorPasscode });
    expect(goodLogin.status).toBe(200);
    const facToken = goodLogin.body.facilitatorToken as string;

    // 5. Public display hides shared outcome before reveal
    const pubBefore = await request(app).get('/api/oz/sessions/OPZ-2026/public-summary');
    expect(pubBefore.body.sharedOutcome).toBeNull();
    expect(pubBefore.body.totalParticipants).toBe(2);

    // Pause session blocks SOC submission
    await request(app)
      .patch('/api/oz/facilitator/sessions/OPZ-2026')
      .set('Authorization', `Bearer ${facToken}`)
      .send({ status: 'paused' });

    const pausedAns = await request(app)
      .post('/api/oz/sessions/OPZ-2026/answer')
      .set('Authorization', `Bearer ${socToken}`)
      .send({ questionId: 'soc-q1', choiceId: 'soc-q1-b' });
    expect(pausedAns.status).toBe(409);

    // Reveal outcome & verify public-summary shows it
    await request(app)
      .patch('/api/oz/facilitator/sessions/OPZ-2026')
      .set('Authorization', `Bearer ${facToken}`)
      .send({ status: 'active', outcomeRevealed: true });

    const pubAfter = await request(app).get('/api/oz/sessions/OPZ-2026/public-summary');
    expect(pubAfter.body.sharedOutcome).not.toBeNull();

    // 6. Export CSV safely escapes leading `=` formula injection
    const csvRes = await request(app)
      .get('/api/oz/facilitator/sessions/OPZ-2026/export.csv')
      .set('Authorization', `Bearer ${facToken}`);
    expect(csvRes.status).toBe(200);
    expect(csvRes.text).toContain("'=SUM(1,2)Sara");

    // 7. Reset session wipes participants & answers
    const resetRes = await request(app)
      .post('/api/oz/facilitator/sessions/OPZ-2026/reset')
      .set('Authorization', `Bearer ${facToken}`);
    expect(resetRes.status).toBe(200);

    const pubReset = await request(app).get('/api/oz/sessions/OPZ-2026/public-summary');
    expect(pubReset.body.totalParticipants).toBe(0);
    expect(pubReset.body.sharedOutcome).toBeNull();
  });
});
