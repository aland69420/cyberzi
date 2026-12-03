import { Router, type Request, type Response, type NextFunction, type RequestHandler } from 'express';
import { config } from '../config.js';
import {
  computeParticipantEvaluation,
  computeSharedCaseOutcome,
  getPublicQuestionView,
  getQuestionsForRole,
  OPERATION_ZERO_CASE,
  OZ_ROLES,
  type OzRoleId,
} from '../data/operationZeroCase.js';
import {
  createRateLimiter,
  escapeCsvCell,
  sanitizeDisplayName,
  sanitizeSessionCode,
  signToken,
  verifyPasscodeConstantTime,
  verifySignedToken,
} from '../security.js';
import { getStore, type OzStore } from '../storage/index.js';

const VALID_ROLES = new Set<OzRoleId>(['threat-intel', 'forensics', 'incident-response', 'soc']);

function asyncRoute(fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>): RequestHandler {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

function extractBearerOrCookie(req: Request, cookieName: string): string | null {
  const auth = req.headers.authorization;
  if (auth && auth.startsWith('Bearer ')) {
    return auth.slice(7).trim();
  }
  const cookieVal = req.cookies?.[cookieName];
  return typeof cookieVal === 'string' ? cookieVal : null;
}

function requireFacilitator(req: Request, res: Response, next: NextFunction) {
  const token = extractBearerOrCookie(req, 'cz_oz_fac');
  const claims = verifySignedToken(token);
  if (!claims || claims.role !== 'facilitator') {
    return res.status(401).json({ error: 'Facilitator authentication required.' });
  }
  return next();
}

async function buildTeamStats(store: OzStore, sessionCode: string) {
  const participants = await store.listParticipants(sessionCode);
  const stats: Record<
    OzRoleId,
    {
      role: OzRoleId;
      title: string;
      teamNumber: number;
      count: number;
      completedCount: number;
      averageScore: number;
    }
  > = {
    'threat-intel': {
      role: 'threat-intel',
      title: 'Threat Intelligence Analyst',
      teamNumber: 1,
      count: 0,
      completedCount: 0,
      averageScore: 0,
    },
    forensics: {
      role: 'forensics',
      title: 'Digital Forensics Investigator',
      teamNumber: 2,
      count: 0,
      completedCount: 0,
      averageScore: 0,
    },
    'incident-response': {
      role: 'incident-response',
      title: 'Incident Response Analyst',
      teamNumber: 3,
      count: 0,
      completedCount: 0,
      averageScore: 0,
    },
    soc: {
      role: 'soc',
      title: 'Security Operations Center (SOC) Analyst',
      teamNumber: 4,
      count: 0,
      completedCount: 0,
      averageScore: 0,
    },
  };

  const scoreSums: Record<OzRoleId, number> = {
    'threat-intel': 0,
    forensics: 0,
    'incident-response': 0,
    soc: 0,
  };

  const flagSet = new Set<string>();
  let totalAnsweredSteps = 0;

  for (const p of participants) {
    const bucket = stats[p.role];
    if (!bucket) continue;
    bucket.count += 1;
    if (p.completedAt) {
      bucket.completedCount += 1;
    }
    scoreSums[p.role] += p.totalScore;
    totalAnsweredSteps += Math.min(5, p.currentOrder - 1);
    for (const f of p.flags) flagSet.add(f);
  }

  for (const roleId of Object.keys(stats) as OzRoleId[]) {
    const b = stats[roleId];
    b.averageScore = b.count > 0 ? Math.round(scoreSums[roleId] / b.count) : 0;
  }

  const totalParticipants = participants.length;
  const maxSteps = totalParticipants * 5;
  const overallProgressPercent = maxSteps > 0 ? Math.round((totalAnsweredSteps / maxSteps) * 100) : 0;

  return {
    participants,
    teamStats: stats,
    allFlags: [...flagSet],
    totalParticipants,
    overallProgressPercent,
  };
}

export function createOperationZeroRouter(customStore?: OzStore) {
  const router = Router();
  const store = customStore || getStore();

  const loginLimiter = createRateLimiter({
    windowMs: 15 * 60 * 1000,
    max: 15,
    message: 'Too many facilitator login attempts. Please wait 15 minutes.',
  });

  const participantLimiter = createRateLimiter({
    windowMs: 60 * 1000,
    max: 120,
    message: 'Too many requests from this network. Please slow down briefly.',
  });

  router.get(
    '/case-meta',
    asyncRoute(async (req, res) => {
      const defaultSession = await store.ensureDefaultSession();
      const requestOrigin = `${req.protocol}://${req.get('host')}`;
      return res.json({
        caseInfo: OPERATION_ZERO_CASE,
        roles: OZ_ROLES,
        defaultSessionCode: defaultSession.code,
        suggestedJoinBaseUrl: config.publicBaseUrl || requestOrigin,
      });
    })
  );

  router.get(
    '/sessions/:code/info',
    asyncRoute(async (req, res) => {
      const code = sanitizeSessionCode(req.params.code);
      const session = await store.getSession(code);
      if (!session) {
        return res.status(404).json({ error: 'Session not found. Verify the QR or session code with the facilitator.' });
      }
      const isExpired = new Date(session.expiresAt).getTime() < Date.now();
      return res.json({
        code: session.code,
        title: session.title,
        status: isExpired ? 'ended' : session.status,
        expiresAt: session.expiresAt,
      });
    })
  );

  router.post(
    '/sessions/:code/join',
    participantLimiter,
    asyncRoute(async (req, res) => {
      const code = sanitizeSessionCode(req.params.code);
      let session = await store.getSession(code);
      if (!session && code === 'OPZ-2026') {
        session = await store.ensureDefaultSession();
      }
      if (!session) {
        return res.status(404).json({ error: 'Exhibition session not found.' });
      }
      if (new Date(session.expiresAt).getTime() < Date.now() || session.status === 'ended') {
        return res.status(410).json({ error: 'This exhibition session has ended or expired.' });
      }

      const displayName = sanitizeDisplayName(req.body?.displayName);
      const role = req.body?.role as OzRoleId;

      if (displayName.length < 2) {
        return res.status(400).json({ error: 'Please enter a display name or participant code (2–32 characters).' });
      }
      if (!VALID_ROLES.has(role)) {
        return res.status(400).json({ error: 'Please select one of the four valid cybersecurity roles.' });
      }

      let participant = await store.findParticipantByName(code, displayName, role);
      const resumed = Boolean(participant);
      if (!participant) {
        participant = await store.createParticipant(code, displayName, role);
      }

      const token = signToken(
        {
          sub: participant.id,
          role: 'participant',
          sessionCode: code,
        },
        60 * 60 * 12
      );

      res.cookie('cz_oz_part', token, {
        httpOnly: true,
        sameSite: 'lax',
        secure: config.nodeEnv === 'production',
        maxAge: 12 * 3600 * 1000,
      });

      return res.status(resumed ? 200 : 201).json({
        resumed,
        participantToken: token,
        participant: {
          id: participant.id,
          displayName: participant.displayName,
          role: participant.role,
          sessionCode: participant.sessionCode,
          currentOrder: participant.currentOrder,
          completedAt: participant.completedAt,
        },
      });
    })
  );

  router.get(
    '/sessions/:code/me',
    asyncRoute(async (req, res) => {
      const code = sanitizeSessionCode(req.params.code);
      const session = await store.getSession(code);
      if (!session) {
        return res.status(404).json({ error: 'Session not found.' });
      }

      const token = extractBearerOrCookie(req, 'cz_oz_part');
      const claims = verifySignedToken(token);
      if (!claims || claims.role !== 'participant' || claims.sessionCode !== code) {
        return res.status(401).json({ error: 'Participant session token missing or expired. Please rejoin.' });
      }

      const participant = await store.getParticipant(claims.sub);
      if (!participant || participant.sessionCode !== code) {
        return res.status(404).json({ error: 'Participant record no longer exists (session may have been reset).' });
      }

      const roleQuestions = getQuestionsForRole(participant.role);
      const answers = await store.listParticipantAnswers(participant.id);
      const currentQuestionInternal =
        participant.currentOrder <= 5
          ? roleQuestions.find((q) => q.order === participant.currentOrder) || null
          : null;

      const evaluation =
        participant.currentOrder > 5 || participant.completedAt
          ? computeParticipantEvaluation(participant.role, answers)
          : null;

      return res.json({
        session: {
          code: session.code,
          title: session.title,
          status: session.status,
          outcomeRevealed: session.outcomeRevealed,
        },
        participant: {
          id: participant.id,
          displayName: participant.displayName,
          role: participant.role,
          currentOrder: participant.currentOrder,
          totalScore: participant.totalScore,
          completedAt: participant.completedAt,
        },
        answeredHistory: answers.map((a) => ({
          questionId: a.questionId,
          questionOrder: a.questionOrder,
          choiceId: a.choiceId,
          scoreEarned: a.scoreEarned,
          consequence: a.consequence,
          answeredAt: a.answeredAt,
        })),
        currentQuestion: currentQuestionInternal
          ? getPublicQuestionView(currentQuestionInternal, participant.flags)
          : null,
        evaluation,
      });
    })
  );

  router.post(
    '/sessions/:code/answer',
    participantLimiter,
    asyncRoute(async (req, res) => {
      const code = sanitizeSessionCode(req.params.code);
      const session = await store.getSession(code);
      if (!session) {
        return res.status(404).json({ error: 'Session not found.' });
      }
      if (session.status !== 'active') {
        return res.status(409).json({
          error: `Investigation is currently ${session.status}. Wait for the facilitator to resume/start the session.`,
        });
      }

      const token = extractBearerOrCookie(req, 'cz_oz_part');
      const claims = verifySignedToken(token);
      if (!claims || claims.role !== 'participant' || claims.sessionCode !== code) {
        return res.status(401).json({ error: 'Unauthorized participant session.' });
      }

      const participant = await store.getParticipant(claims.sub);
      if (!participant || participant.sessionCode !== code) {
        return res.status(404).json({ error: 'Participant not found.' });
      }

      if (participant.currentOrder > 5 || participant.completedAt) {
        return res.status(400).json({ error: 'You have already completed all 5 investigation questions.' });
      }

      const { questionId, choiceId } = req.body || {};
      const roleQuestions = getQuestionsForRole(participant.role);
      const expectedQuestion = roleQuestions.find((q) => q.order === participant.currentOrder);

      if (!expectedQuestion || expectedQuestion.id !== questionId) {
        return res.status(409).json({
          error: 'Question sequence mismatch. Refreshing your current investigation stage.',
        });
      }

      const choice = expectedQuestion.choices.find((c) => c.id === choiceId);
      if (!choice) {
        return res.status(400).json({ error: 'Invalid answer choice submitted.' });
      }

      const existingAnswers = await store.listParticipantAnswers(participant.id);
      if (existingAnswers.some((a) => a.questionId === expectedQuestion.id)) {
        return res.status(409).json({ error: 'Answer already submitted for this question.' });
      }

      const scoreEarned = Math.round(20 * choice.scoreRatio);
      const updatedFlags = new Set(participant.flags);
      for (const f of choice.clearsFlags || []) updatedFlags.delete(f);
      for (const f of choice.setsFlags || []) updatedFlags.add(f);

      const nextOrder = participant.currentOrder + 1;
      const isFinished = nextOrder > 5;
      const completedAt = isFinished ? new Date().toISOString() : null;
      const newTotalScore = Math.min(100, Math.round(participant.totalScore + scoreEarned));

      const saved = await store.recordAnswer({
        participantId: participant.id,
        sessionCode: code,
        questionId: expectedQuestion.id,
        questionOrder: expectedQuestion.order,
        choiceId: choice.id,
        scoreEarned,
        consequence: choice.consequence,
        newFlags: [...updatedFlags],
        nextOrder,
        completedAt,
        newTotalScore,
      });

      const allAnswers = [...existingAnswers, saved];
      const evaluation = isFinished
        ? computeParticipantEvaluation(participant.role, allAnswers)
        : null;

      return res.json({
        recorded: {
          questionId: saved.questionId,
          questionOrder: saved.questionOrder,
          choiceId: saved.choiceId,
          scoreEarned: saved.scoreEarned,
          consequence: saved.consequence,
        },
        nextOrder,
        completed: isFinished,
        evaluation,
      });
    })
  );

  router.get(
    '/sessions/:code/public-summary',
    asyncRoute(async (req, res) => {
      const code = sanitizeSessionCode(req.params.code);
      let session = await store.getSession(code);
      if (!session && code === 'OPZ-2026') {
        session = await store.ensureDefaultSession();
      }
      if (!session) {
        return res.status(404).json({ error: 'Session not found.' });
      }

      const { participants, teamStats, allFlags, totalParticipants, overallProgressPercent } =
        await buildTeamStats(store, code);

      const completedParticipants = participants.filter((p) => Boolean(p.completedAt));
      const publicLeaderboard =
        session.outcomeRevealed || completedParticipants.length > 0
          ? completedParticipants
              .slice()
              .sort((a, b) => b.totalScore - a.totalScore)
              .slice(0, 8)
              .map((p, idx) => ({
                rank: idx + 1,
                alias: p.displayName,
                role: p.role,
                score: p.totalScore,
              }))
          : [];

      const sharedOutcome = session.outcomeRevealed
        ? computeSharedCaseOutcome({ teamStats, allFlags })
        : null;

      return res.json({
        session: {
          code: session.code,
          title: session.title,
          status: session.status,
          outcomeRevealed: session.outcomeRevealed,
          updatedAt: session.updatedAt,
        },
        totalParticipants,
        completedCount: completedParticipants.length,
        overallProgressPercent,
        teams: Object.values(teamStats),
        publicLeaderboard,
        sharedOutcome,
      });
    })
  );

  router.post('/facilitator/login', loginLimiter, (req, res) => {
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode : '';
    if (!verifyPasscodeConstantTime(passcode, config.facilitatorPasscode)) {
      return res.status(401).json({ error: 'Invalid facilitator passcode.' });
    }

    const token = signToken(
      {
        sub: 'facilitator',
        role: 'facilitator',
      },
      60 * 60 * 12
    );

    res.cookie('cz_oz_fac', token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: config.nodeEnv === 'production',
      maxAge: 12 * 3600 * 1000,
    });

    return res.json({
      authenticated: true,
      facilitatorToken: token,
      usingDefaultPasscode: config.usingDefaultPasscode,
    });
  });

  router.post('/facilitator/logout', (_req, res) => {
    res.clearCookie('cz_oz_fac');
    return res.json({ authenticated: false });
  });

  router.get(
    '/facilitator/session',
    requireFacilitator,
    asyncRoute(async (req, res) => {
      await store.ensureDefaultSession();
      const sessions = await store.listSessions();
      const requestedCode = req.query.code ? sanitizeSessionCode(req.query.code) : sessions[0]?.code || 'OPZ-2026';
      const active = (await store.getSession(requestedCode)) || sessions[0];

      const { participants, teamStats, allFlags, totalParticipants, overallProgressPercent } =
        await buildTeamStats(store, active.code);
      const sessionAnswers = await store.listSessionAnswers(active.code);

      const participantDetails = participants.map((p) => {
        const pAnswers = sessionAnswers.filter((a) => a.participantId === p.id);
        const evaluation = p.completedAt ? computeParticipantEvaluation(p.role, pAnswers) : null;
        return {
          id: p.id,
          displayName: p.displayName,
          role: p.role,
          currentOrder: p.currentOrder,
          answeredCount: pAnswers.length,
          totalScore: p.totalScore,
          completedAt: p.completedAt,
          joinedAt: p.joinedAt,
          evaluation,
        };
      });

      const sharedOutcomePreview = computeSharedCaseOutcome({ teamStats, allFlags });

      return res.json({
        sessions,
        activeSession: active,
        totalParticipants,
        overallProgressPercent,
        teams: Object.values(teamStats),
        participants: participantDetails,
        sharedOutcomePreview,
        facilitatorReferences: OPERATION_ZERO_CASE.facilitatorReferences,
      });
    })
  );

  router.post(
    '/facilitator/sessions',
    requireFacilitator,
    asyncRoute(async (req, res) => {
      const customTitle = sanitizeDisplayName(req.body?.title) || OPERATION_ZERO_CASE.title;
      const created = await store.createSession(customTitle);
      return res.status(201).json({ session: created });
    })
  );

  router.patch(
    '/facilitator/sessions/:code',
    requireFacilitator,
    asyncRoute(async (req, res) => {
      const code = sanitizeSessionCode(req.params.code);
      let updated = await store.getSession(code);
      if (!updated) {
        return res.status(404).json({ error: 'Session not found.' });
      }

      const { status, outcomeRevealed } = req.body || {};
      if (status && ['waiting', 'active', 'paused', 'ended'].includes(status)) {
        updated = await store.updateSessionStatus(code, status);
      }
      if (typeof outcomeRevealed === 'boolean') {
        updated = await store.setOutcomeRevealed(code, outcomeRevealed);
      }

      return res.json({ session: updated });
    })
  );

  router.post(
    '/facilitator/sessions/:code/reset',
    requireFacilitator,
    asyncRoute(async (req, res) => {
      const code = sanitizeSessionCode(req.params.code);
      const reset = await store.resetSession(code);
      if (!reset) {
        return res.status(404).json({ error: 'Session not found.' });
      }
      return res.json({ session: reset, message: 'Session reset cleanly for a new exhibition round.' });
    })
  );

  router.get(
    '/facilitator/sessions/:code/export.csv',
    requireFacilitator,
    asyncRoute(async (req, res) => {
      const code = sanitizeSessionCode(req.params.code);
      const session = await store.getSession(code);
      if (!session) {
        return res.status(404).json({ error: 'Session not found.' });
      }

      const participants = await store.listParticipants(code);
      const answers = await store.listSessionAnswers(code);

      const headers = [
        'Session Code',
        'Participant',
        'Role',
        'Questions Answered',
        'Total Score (/100)',
        'Performance Level',
        'Evidence ID (/25)',
        'Decision Making (/25)',
        'Technical (/20)',
        'Incident Response (/20)',
        'Critical Thinking (/10)',
        'Joined At',
        'Completed At',
      ];

      const rows = participants.map((p) => {
        const pAnswers = answers.filter((a) => a.participantId === p.id);
        const evalReport = computeParticipantEvaluation(p.role, pAnswers);
        return [
          code,
          p.displayName,
          p.role,
          `${pAnswers.length}/5`,
          p.totalScore,
          p.completedAt ? evalReport.performanceLevel : 'In Progress',
          evalReport.dimensions.evidenceIdentification,
          evalReport.dimensions.decisionMaking,
          evalReport.dimensions.technicalUnderstanding,
          evalReport.dimensions.incidentResponse,
          evalReport.dimensions.criticalThinking,
          p.joinedAt,
          p.completedAt || '',
        ]
          .map(escapeCsvCell)
          .join(',');
      });

      const csv = [headers.map(escapeCsvCell).join(','), ...rows].join('\n');
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename="cyberzi-${code}-results.csv"`);
      return res.send(csv);
    })
  );

  return router;
}
