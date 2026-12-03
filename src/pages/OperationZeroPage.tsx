import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Award,
  CheckCircle2,
  FileText,
  Monitor,
  Shield,
  Sliders,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { OzRoleId } from '../types';
import { ProgressBar, StatusNotice } from '../components/ui/Common';

interface OzRoleInfo {
  id: OzRoleId;
  teamNumber: number;
  title: string;
  shortTitle: string;
  primaryResponsibility: string;
  briefing: string;
}

interface OzQuestionPublic {
  id: string;
  role: OzRoleId;
  order: number;
  title: string;
  prompt: string;
  evidence: Array<{ label: string; type: string; content: string }>;
  conditionalNotes: Array<{ label: string; content: string }>;
  choices: Array<{ id: string; label: string }>;
}

interface OzEvaluation {
  totalScore: number;
  performanceLevel: string;
  dimensions: {
    evidenceIdentification: number;
    decisionMaking: number;
    technicalUnderstanding: number;
    incidentResponse: number;
    criticalThinking: number;
  };
  strongestDecision: string;
  missedOpportunity: string;
  summary: string;
  recommendedLinks: Array<{ label: string; path: string }>;
}

interface MePayload {
  session: {
    code: string;
    title: string;
    status: 'waiting' | 'active' | 'paused' | 'ended';
    outcomeRevealed: boolean;
  };
  participant: {
    id: string;
    displayName: string;
    role: OzRoleId;
    currentOrder: number;
    totalScore: number;
    completedAt: string | null;
  };
  answeredHistory: Array<{
    questionId: string;
    questionOrder: number;
    choiceId: string;
    scoreEarned: number;
    consequence: string;
  }>;
  currentQuestion: OzQuestionPublic | null;
  evaluation: OzEvaluation | null;
}

const TOKEN_STORAGE_KEY = 'cyberzi_oz_session';

export function OperationZeroPage() {
  const { sessionCode: urlSessionCode } = useParams();
  const { t } = useApp();

  const [roles, setRoles] = useState<OzRoleInfo[]>([]);
  const [caseInfo, setCaseInfo] = useState<{
    title: string;
    fictionalOrganization: string;
    disclaimer: string;
    executiveBrief: string;
  } | null>(null);

  const [sessionCode, setSessionCode] = useState((urlSessionCode || 'OPZ-2026').toUpperCase());
  const [displayName, setDisplayName] = useState('');
  const [selectedRole, setSelectedRole] = useState<OzRoleId>('soc');
  const [participantToken, setParticipantToken] = useState<string>('');
  const [meData, setMeData] = useState<MePayload | null>(null);

  const [selectedChoiceId, setSelectedChoiceId] = useState('');
  const [lastConsequence, setLastConsequence] = useState<{
    consequence: string;
    scoreEarned: number;
  } | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [busy, setBusy] = useState(false);

  const fetchMe = useCallback(async (code: string, token: string) => {
    try {
      const res = await fetch(`/api/oz/sessions/${encodeURIComponent(code)}/me`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) {
        if (res.status === 401 || res.status === 404) {
          localStorage.removeItem(TOKEN_STORAGE_KEY);
          setParticipantToken('');
          setMeData(null);
        }
        return;
      }
      const data = (await res.json()) as MePayload;
      setMeData(data);
    } catch {
      // Keep UI state on brief offline blip
    }
  }, []);

  useEffect(() => {
    fetch('/api/oz/case-meta')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data) return;
        setCaseInfo(data.caseInfo);
        setRoles(data.roles || []);
        if (!urlSessionCode && data.defaultSessionCode) {
          setSessionCode(data.defaultSessionCode);
        }
      })
      .catch(() => {});
  }, [urlSessionCode]);

  // Restore saved participant token seamlessly on page reload
  useEffect(() => {
    try {
      const raw = localStorage.getItem(TOKEN_STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw) as { code: string; token: string };
      if (saved.token && (!urlSessionCode || saved.code === urlSessionCode.toUpperCase())) {
        setSessionCode(saved.code);
        setParticipantToken(saved.token);
        fetchMe(saved.code, saved.token);
      }
    } catch {
      // ignore
    }
  }, [urlSessionCode, fetchMe]);

  // Refresh session status periodically while active or paused
  useEffect(() => {
    if (!participantToken || !meData) return;
    const timer = setInterval(() => {
      fetchMe(sessionCode, participantToken);
    }, 5000);
    return () => clearInterval(timer);
  }, [participantToken, meData, sessionCode, fetchMe]);

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setBusy(true);
    try {
      const res = await fetch(`/api/oz/sessions/${encodeURIComponent(sessionCode)}/join`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ displayName, role: selectedRole }),
      });
      const json = await res.json();
      if (!res.ok) {
        setErrorMsg(json.error || 'Could not join session.');
        return;
      }
      localStorage.setItem(
        TOKEN_STORAGE_KEY,
        JSON.stringify({ code: sessionCode.toUpperCase(), token: json.participantToken })
      );
      setParticipantToken(json.participantToken);
      setLastConsequence(null);
      await fetchMe(sessionCode.toUpperCase(), json.participantToken);
    } catch {
      setErrorMsg('Network error while joining Operation Zero. Please retry.');
    } finally {
      setBusy(false);
    }
  };

  const handleSubmitDecision = async () => {
    if (!meData?.currentQuestion || !selectedChoiceId) return;
    setErrorMsg('');
    setBusy(true);
    try {
      const res = await fetch(`/api/oz/sessions/${encodeURIComponent(sessionCode)}/answer`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${participantToken}`,
        },
        body: JSON.stringify({
          questionId: meData.currentQuestion.id,
          choiceId: selectedChoiceId,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setErrorMsg(json.error || 'Could not record decision.');
        await fetchMe(sessionCode, participantToken);
        return;
      }
      setLastConsequence({
        consequence: json.recorded.consequence,
        scoreEarned: json.recorded.scoreEarned,
      });
      setSelectedChoiceId('');
      await fetchMe(sessionCode, participantToken);
    } catch {
      setErrorMsg('Connection interrupted. Your previous answers remain safely saved.');
    } finally {
      setBusy(false);
    }
  };

  const leaveLocalView = () => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    setParticipantToken('');
    setMeData(null);
    setLastConsequence(null);
  };

  const roleMeta = roles.find((r) => r.id === (meData?.participant.role || selectedRole));

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      {/* Header + Exhibition Links */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#D2DCEB] pb-6 sm:flex-row sm:items-center dark:border-[#23335E]">
        <div>
          <span className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-[#6D28D9] dark:text-[#C4B5FD]">
            <Activity className="h-3.5 w-3.5" />
            {caseInfo?.title || 'CASE 001: THE SILENT BREACH'}
          </span>
          <h1 className="mt-1 text-2xl font-extrabold text-[#0B132B] dark:text-[#F4F6FC] sm:text-3xl">
            {t.opZero.title}
          </h1>
          <p className="mt-1 text-xs text-[#475569] dark:text-[#A8B2C7]">
            {caseInfo?.fictionalOrganization}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link to={`/operation-zero/display/${sessionCode}`} className="cz-btn-secondary text-xs">
            <Monitor className="h-3.5 w-3.5" />
            {t.opZero.displayNav}
          </Link>
          <Link to="/operation-zero/facilitator" className="cz-btn-secondary text-xs">
            <Sliders className="h-3.5 w-3.5" />
            {t.opZero.facilitatorNav}
          </Link>
        </div>
      </div>

      {errorMsg && (
        <div className="mt-5">
          <StatusNotice variant="warning" title="Operation Zero Notice">
            {errorMsg}
          </StatusNotice>
        </div>
      )}

      {/* JOIN VIEW */}
      {!meData ? (
        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-5">
            <div className="cz-card p-6 space-y-3">
              <h2 className="text-lg font-bold">Executive Incident Brief</h2>
              <p className="text-sm leading-relaxed text-[#475569] dark:text-[#A8B2C7]">
                {caseInfo?.executiveBrief ||
                  'Suspicious privileged activity and outbound HTTPS transfers detected across bastion-eu-01 and cloud telemetry storage.'}
              </p>
              <p className="rounded-xl border border-[#D2DCEB] bg-[#F8FAFC] p-3 text-xs text-[#475569] dark:border-[#23335E] dark:bg-[#0B1328] dark:text-[#A8B2C7]">
                {caseInfo?.disclaimer}
              </p>
            </div>

            <StatusNotice variant="info" title="Exhibition Privacy">
              {t.opZero.privacyShort}
            </StatusNotice>
          </div>

          <form onSubmit={handleJoin} className="cz-card p-6 space-y-5 lg:col-span-7">
            <h2 className="flex items-center gap-2 text-lg font-bold">
              <Users className="h-5 w-5 text-[#0891B2] dark:text-[#35D6F2]" />
              {t.opZero.joinCardTitle}
            </h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-[#475569] dark:text-[#A8B2C7]">
                  {t.opZero.sessionCodeLabel}
                </label>
                <input
                  type="text"
                  required
                  value={sessionCode}
                  onChange={(e) => setSessionCode(e.target.value.toUpperCase())}
                  className="cz-input mt-1.5 font-mono uppercase"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#475569] dark:text-[#A8B2C7]">
                  {t.opZero.displayNameLabel}
                </label>
                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={32}
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder={t.opZero.displayNamePlaceholder}
                  className="cz-input mt-1.5"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#475569] dark:text-[#A8B2C7]">
                {t.opZero.selectRoleLabel}
              </label>
              <div className="mt-2 grid gap-3 sm:grid-cols-2">
                {roles.map((r) => {
                  const active = selectedRole === r.id;
                  return (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => setSelectedRole(r.id)}
                      className={`rounded-2xl border p-4 text-start transition ${
                        active
                          ? 'border-[#0891B2] bg-[#0891B2]/10 dark:border-[#35D6F2] dark:bg-[#35D6F2]/10'
                          : 'border-[#D2DCEB] bg-white hover:border-[#0891B2]/50 dark:border-[#23335E] dark:bg-[#0B1328]'
                      }`}
                    >
                      <div className="text-[11px] font-mono uppercase text-[#0891B2] dark:text-[#35D6F2]">
                        Team {r.teamNumber}
                      </div>
                      <div className="mt-0.5 text-sm font-bold">{r.title}</div>
                      <p className="mt-1 text-xs leading-relaxed text-[#475569] dark:text-[#A8B2C7]">
                        {r.primaryResponsibility}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            <button type="submit" disabled={busy} className="cz-btn-primary w-full">
              {t.opZero.joinBtn}
              <ArrowRight className="h-4 w-4 rtl:rotate-180" />
            </button>
          </form>
        </div>
      ) : (
        /* ACTIVE PARTICIPANT VIEW */
        <div className="mt-6 space-y-6">
          <div className="cz-card flex flex-wrap items-center justify-between gap-4 p-4 sm:p-5">
            <div>
              <div className="text-xs font-mono text-[#0891B2] dark:text-[#35D6F2]">
                {meData.session.code} • {roleMeta?.title || meData.participant.role}
              </div>
              <div className="text-base font-bold">
                Analyst: {meData.participant.displayName}
              </div>
            </div>

            <div className="flex items-center gap-3">
              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold uppercase ${
                  meData.session.status === 'active'
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                    : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                }`}
              >
                Session: {meData.session.status}
              </span>
              <button type="button" onClick={leaveLocalView} className="text-xs font-semibold text-[#475569] hover:underline dark:text-[#A8B2C7]">
                Switch Role / Exit
              </button>
            </div>
          </div>

          {lastConsequence && (
            <StatusNotice variant="info" title={`Decision Recorded (+${lastConsequence.scoreEarned} pts)`}>
              {lastConsequence.consequence}
            </StatusNotice>
          )}

          {meData.session.status !== 'active' && !meData.evaluation && (
            <StatusNotice variant="warning" title="Session Paused / Waiting">
              The facilitator has set the session to <strong>{meData.session.status}</strong>. Your progress is saved and this screen updates automatically when active.
            </StatusNotice>
          )}

          {/* QUESTION VIEW */}
          {meData.currentQuestion && !meData.evaluation && (
            <div className="cz-card p-5 sm:p-8 space-y-6">
              <ProgressBar
                value={meData.currentQuestion.order - 1}
                max={5}
                label={`${t.opZero.questionProgress}: ${meData.currentQuestion.order} / 5`}
              />

              <div>
                <h2 className="text-xl font-extrabold text-[#0B132B] dark:text-[#F4F6FC]">
                  {meData.currentQuestion.order}. {meData.currentQuestion.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#475569] sm:text-base dark:text-[#A8B2C7]">
                  {meData.currentQuestion.prompt}
                </p>
              </div>

              {/* Evidence Artifacts */}
              <div className="space-y-3">
                {meData.currentQuestion.evidence.map((ev) => (
                  <div
                    key={ev.label}
                    className="rounded-2xl border border-[#D2DCEB] bg-[#0B1328] p-4 font-mono text-xs text-[#E2E8F0] dark:border-[#23335E]"
                  >
                    <div className="flex items-center gap-2 text-[#35D6F2] font-semibold">
                      <FileText className="h-3.5 w-3.5" />
                      <span>{ev.label}</span>
                    </div>
                    <pre className="mt-2 whitespace-pre-wrap leading-relaxed opacity-95">
                      {ev.content}
                    </pre>
                  </div>
                ))}

                {meData.currentQuestion.conditionalNotes.map((note) => (
                  <StatusNotice key={note.label} variant="success" title={`Dynamic Case Intel: ${note.label}`}>
                    {note.content}
                  </StatusNotice>
                ))}
              </div>

              {/* 6 Choices */}
              <div className="space-y-2.5">
                <div className="text-xs font-bold uppercase tracking-wider text-[#475569] dark:text-[#A8B2C7]">
                  Select Best Professional Action (6 Options)
                </div>
                {meData.currentQuestion.choices.map((ch, idx) => {
                  const letter = String.fromCharCode(65 + idx);
                  const chosen = selectedChoiceId === ch.id;
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      disabled={meData.session.status !== 'active' || busy}
                      onClick={() => setSelectedChoiceId(ch.id)}
                      className={`flex w-full items-start gap-3 rounded-xl border p-4 text-start text-sm transition ${
                        chosen
                          ? 'border-[#0891B2] bg-[#0891B2]/12 font-semibold dark:border-[#35D6F2] dark:bg-[#35D6F2]/12'
                          : 'border-[#D2DCEB] bg-white hover:border-[#0891B2]/60 dark:border-[#23335E] dark:bg-[#0B1328]'
                      }`}
                    >
                      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-slate-200 font-mono text-xs font-bold text-[#0B132B] dark:bg-[#162244] dark:text-[#35D6F2]">
                        {letter}
                      </span>
                      <span className="leading-relaxed">{ch.label}</span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                disabled={!selectedChoiceId || busy || meData.session.status !== 'active'}
                onClick={handleSubmitDecision}
                className="cz-btn-primary w-full sm:w-auto"
              >
                <Shield className="h-4 w-4" />
                {t.opZero.submitDecision}
              </button>
            </div>
          )}

          {/* INDIVIDUAL EVALUATION REPORT */}
          {meData.evaluation && (
            <div className="space-y-6">
              <div className="cz-card p-6 sm:p-8 text-center">
                <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/15 px-3.5 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                  <CheckCircle2 className="h-4 w-4" />
                  Investigation Complete (5/5 Stages)
                </div>
                <h2 className="mt-3 text-2xl font-extrabold">{t.opZero.yourReport}</h2>
                <p className="mt-1 text-sm text-[#475569] dark:text-[#A8B2C7]">
                  {meData.participant.displayName} — {roleMeta?.title}
                </p>

                <div className="mx-auto mt-5 inline-flex h-28 w-28 flex-col items-center justify-center rounded-full border-4 border-[#35D6F2] bg-[#35D6F2]/10">
                  <span className="font-mono text-3xl font-extrabold text-[#0891B2] dark:text-[#35D6F2]">
                    {meData.evaluation.totalScore}
                  </span>
                  <span className="text-xs text-[#475569] dark:text-[#A8B2C7]">/ 100</span>
                </div>
                <div className="mt-3 flex items-center justify-center gap-2 text-lg font-bold text-[#6D28D9] dark:text-[#C4B5FD]">
                  <Award className="h-5 w-5" />
                  {meData.evaluation.performanceLevel}
                </div>
                <p className="mx-auto mt-2 max-w-2xl text-sm text-[#475569] dark:text-[#A8B2C7]">
                  {meData.evaluation.summary}
                </p>
              </div>

              {/* 5 Dimensions Breakdown */}
              <div className="cz-card p-6 space-y-4">
                <h3 className="text-base font-bold">Role-Aware Performance Dimensions</h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  <ProgressBar value={meData.evaluation.dimensions.evidenceIdentification} max={25} label={`Evidence Identification (${meData.evaluation.dimensions.evidenceIdentification}/25)`} />
                  <ProgressBar value={meData.evaluation.dimensions.decisionMaking} max={25} label={`Decision Making (${meData.evaluation.dimensions.decisionMaking}/25)`} />
                  <ProgressBar value={meData.evaluation.dimensions.technicalUnderstanding} max={20} label={`Technical Understanding (${meData.evaluation.dimensions.technicalUnderstanding}/20)`} />
                  <ProgressBar value={meData.evaluation.dimensions.incidentResponse} max={20} label={`Incident Response (${meData.evaluation.dimensions.incidentResponse}/20)`} />
                  <ProgressBar value={meData.evaluation.dimensions.criticalThinking} max={10} label={`Critical Thinking (${meData.evaluation.dimensions.criticalThinking}/10)`} />
                </div>
              </div>

              <div className="grid gap-6 md:grid-cols-2">
                <div className="cz-card p-5 space-y-2">
                  <h3 className="text-sm font-bold text-emerald-700 dark:text-emerald-300">
                    Strongest Decision
                  </h3>
                  <p className="text-xs leading-relaxed text-[#475569] dark:text-[#A8B2C7]">
                    {meData.evaluation.strongestDecision}
                  </p>
                </div>
                <div className="cz-card p-5 space-y-2">
                  <h3 className="text-sm font-bold text-amber-700 dark:text-amber-300">
                    Most Important Missed Opportunity
                  </h3>
                  <p className="text-xs leading-relaxed text-[#475569] dark:text-[#A8B2C7]">
                    {meData.evaluation.missedOpportunity}
                  </p>
                </div>
              </div>

              <div className="cz-card p-5 space-y-3">
                <h3 className="text-sm font-bold">Recommended Cyberzi Follow-Up</h3>
                <div className="flex flex-wrap gap-3">
                  {meData.evaluation.recommendedLinks.map((lnk) => (
                    <Link key={lnk.path} to={lnk.path} className="cz-btn-secondary text-xs">
                      {lnk.label}
                    </Link>
                  ))}
                  <Link to={`/operation-zero/display/${sessionCode}`} className="cz-btn-primary text-xs">
                    View Live Team Display
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
