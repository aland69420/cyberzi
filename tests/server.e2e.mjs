import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const PORT = 18787;
const BASE = `http://127.0.0.1:${PORT}`;
const PIN = 'test-pin-99';
const tempDbPath = path.join(os.tmpdir(), `cyberzi-e2e-${Date.now()}.db`);

const proc = spawn(process.execPath, [path.join(rootDir, 'server', 'index.mjs')], {
  env: {
    ...process.env,
    PORT: String(PORT),
    CYBERZI_FACILITATOR_PIN: PIN,
    CYBERZI_DB_PATH: tempDbPath,
  },
  stdio: ['ignore', 'inherit', 'inherit'],
});

async function waitForServer() {
  for (let i = 0; i < 30; i++) {
    try {
      const r = await fetch(`${BASE}/api/health`);
      if (r.ok) return;
    } catch {
      // wait
    }
    await new Promise((r) => setTimeout(r, 150));
  }
  throw new Error('Server failed to start');
}

try {
  await waitForServer();

  // 1. Static HTML served cleanly
  const homeRes = await fetch(`${BASE}/`);
  assert.equal(homeRes.status, 200);
  const homeHtml = await homeRes.text();
  assert.ok(homeHtml.includes('CyberZi') || homeHtml.includes('Cyberzi'));

  // 2. Optional user account registration, login, and progress persistence
  const regRes = await fetch(`${BASE}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      username: 'zina_test',
      displayName: 'Zina Q.',
      password: 'StrongTestPassword!99',
      progress: {
        xp: 120,
        level: 'intermediate',
        completedLessons: ['fundamentals-cia'],
        completedLabs: [],
        completedChallenges: [],
        unlockedBadges: ['first-lesson'],
        quizScores: { 'fundamentals-cia': 100 },
        securityScoreResult: null,
      },
    }),
  });
  assert.equal(regRes.status, 201);
  const regData = await regRes.json();
  assert.equal(regData.user.username, 'zina_test');
  assert.ok(regData.token);

  const meRes = await fetch(`${BASE}/api/auth/me`, {
    headers: { Authorization: `Bearer ${regData.token}` },
  });
  assert.equal(meRes.status, 200);
  const meData = await meRes.json();
  assert.equal(meData.progress.xp, 120);

  // 3. Facilitator wrong PIN rejected (401)
  const badPinRes = await fetch(`${BASE}/api/opzero/facilitator/state?session=OZ-2026`, {
    headers: { 'X-Facilitator-Pin': 'wrong' },
  });
  assert.equal(badPinRes.status, 401);

  // 4. Simultaneous 4 participants across all 4 roles & 3 difficulties
  const players = [
    { displayName: 'Noor-TI', role: 'threat-intel', difficulty: 'advanced', answers: ['C', 'B', 'D', 'A', 'E', 'B', 'C'], expectedScore: 100 },
    { displayName: 'Zaid-DF', role: 'forensics', difficulty: 'intermediate', answers: ['C', 'B', 'D', 'A', 'E', 'B', 'C'], expectedScore: 100 },
    { displayName: 'Maya-OL', role: 'ops-lead', difficulty: 'advanced', answers: ['B', 'D', 'A', 'C', 'E', 'B', 'D'], expectedScore: 100 },
    { displayName: 'Alan-SOC', role: 'soc', difficulty: 'beginner', answers: ['C', 'A', 'D', 'B', 'E', 'A', 'C'], expectedScore: 100 },
  ];

  const joined = await Promise.all(
    players.map(async (p) => {
      const r = await fetch(`${BASE}/api/opzero/join`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionCode: 'OZ-2026',
          displayName: p.displayName,
          role: p.role,
          difficulty: p.difficulty,
        }),
      });
      assert.equal(r.status, 201);
      return { ...(await r.json()), spec: p };
    }),
  );

  // 5. Reject out-of-sequence tampering attempt
  const tamperRes = await fetch(`${BASE}/api/opzero/answer`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      sessionCode: 'OZ-2026',
      participantId: joined[0].participant.id,
      questionIndex: 3,
      choiceId: 'B',
    }),
  });
  assert.equal(tamperRes.status, 400);

  // 6. Submit all 7 sequential answers for each participant
  for (const j of joined) {
    let lastPayload;
    for (let idx = 0; idx < 7; idx++) {
      const ansRes = await fetch(`${BASE}/api/opzero/answer`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionCode: 'OZ-2026',
          participantId: j.participant.id,
          questionIndex: idx,
          choiceId: j.spec.answers[idx],
        }),
      });
      assert.equal(ansRes.status, 200);
      lastPayload = await ansRes.json();
      assert.ok(lastPayload.consequence.length > 10);
    }
    assert.equal(lastPayload.participant.evaluation.totalScore, j.spec.expectedScore);
    assert.equal(lastPayload.participant.evaluation.difficulty, j.spec.difficulty);
  }

  // 7. Facilitator reveal, hide, CSV export, and reset
  const revealRes = await fetch(`${BASE}/api/opzero/facilitator/action`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Facilitator-Pin': PIN },
    body: JSON.stringify({ sessionCode: 'OZ-2026', action: 'reveal' }),
  });
  assert.equal(revealRes.status, 200);
  const revealed = await revealRes.json();
  assert.equal(revealed.outcomeRevealed, true);
  assert.equal(revealed.participantCount, 4);
  assert.equal(revealed.completedCount, 4);
  assert.ok(revealed.caseExplanation.summary.includes('BUILD-LNX-03'));

  const hideRes = await fetch(`${BASE}/api/opzero/facilitator/action`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Facilitator-Pin': PIN },
    body: JSON.stringify({ sessionCode: 'OZ-2026', action: 'hide' }),
  });
  assert.equal(hideRes.status, 200);
  const hidden = await hideRes.json();
  assert.equal(hidden.outcomeRevealed, false);

  const csvRes = await fetch(`${BASE}/api/opzero/facilitator/export?session=OZ-2026`, {
    headers: { 'X-Facilitator-Pin': PIN },
  });
  assert.equal(csvRes.status, 200);
  const csvText = await csvRes.text();
  assert.ok(csvText.includes('Difficulty'));
  assert.ok(csvText.includes('Noor-TI'));
  assert.ok(csvText.includes('Maya-OL'));

  const resetRes = await fetch(`${BASE}/api/opzero/facilitator/action`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Facilitator-Pin': PIN },
    body: JSON.stringify({ sessionCode: 'OZ-2026', action: 'reset' }),
  });
  assert.equal(resetRes.status, 200);
  const resetState = await resetRes.json();
  assert.equal(resetState.participantCount, 0);

  console.log('ALL E2E SERVER TESTS PASSED (SQLite persistence, optional accounts, 4 roles x 7 stages, anti-tamper, reveal/hide, CSV, reset)');
} finally {
  proc.kill();
  try {
    if (fs.existsSync(tempDbPath)) fs.unlinkSync(tempDbPath);
  } catch {
    // ignore
  }
}

// 8. Verify Vercel rewrite path + FACILITATOR_PASSCODE/SESSION_SECRET env aliases + pre-parsed req.body
{
  const { createApiHandler } = await import('../server/app.mjs');
  const vercelHandler = createApiHandler({
    VERCEL: '1',
    FACILITATOR_PASSCODE: 'vercel-pin-77',
    SESSION_SECRET: 'vercel-session-secret',
    CYBERZI_DB_PATH: ':memory:',
  });

  async function invokeMock(method, url, headers = {}, body = undefined) {
    let statusCode = 0;
    let respHeaders = {};
    let rawBody = '';
    const req = { method, url, headers, body, socket: { remoteAddress: '127.0.0.1' } };
    const res = {
      writeHead(code, hdrs) {
        statusCode = code;
        respHeaders = hdrs || {};
      },
      end(chunk) {
        rawBody += chunk || '';
      },
    };
    await vercelHandler(req, res);
    return { statusCode, headers: respHeaders, json: JSON.parse(rawBody) };
  }

  const health = await invokeMock('GET', '/api/index?__cyberzi_path=health', { host: 'www.cyberzi.com' });
  assert.equal(health.statusCode, 200);
  assert.equal(health.json.pinSource, 'FACILITATOR_PASSCODE');

  const authMe = await invokeMock('GET', '/api/index?__cyberzi_path=auth/me', { host: 'www.cyberzi.com' });
  assert.equal(authMe.statusCode, 200);
  assert.deepEqual(authMe.json, { user: null, progress: null });

  const badState = await invokeMock(
    'GET',
    '/api/index?__cyberzi_path=opzero/facilitator/state&session=OZ-2026',
    { host: 'www.cyberzi.com', 'x-facilitator-pin': '2026' },
  );
  assert.equal(badState.statusCode, 401);

  const okLogin = await invokeMock(
    'POST',
    '/api/index?__cyberzi_path=opzero/facilitator/login',
    { host: 'www.cyberzi.com', 'content-type': 'application/json' },
    { pin: 'vercel-pin-77' },
  );
  assert.equal(okLogin.statusCode, 200);
  assert.ok(okLogin.json.token);

  const okState = await invokeMock(
    'GET',
    '/api/index?__cyberzi_path=opzero/facilitator/state&session=OZ-2026',
    { host: 'www.cyberzi.com', 'x-facilitator-pin': 'vercel-pin-77' },
  );
  assert.equal(okState.statusCode, 200);
  assert.equal(okState.json.code, 'OZ-2026');

  const okSessions = await invokeMock(
    'GET',
    '/api/index?__cyberzi_path=opzero/facilitator/sessions',
    { host: 'www.cyberzi.com', authorization: `Bearer ${okLogin.json.token}` },
  );
  assert.equal(okSessions.statusCode, 200);
  assert.ok(Array.isArray(okSessions.json.sessions));
  console.log('VERCEL REWRITE & ENV ALIAS TESTS PASSED');
}
