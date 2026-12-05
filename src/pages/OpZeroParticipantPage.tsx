import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ShieldAlert,
  UserCheck,
  ArrowRight,
  CheckCircle2,
  Monitor,
  Settings2,
  Info,
  RotateCcw,
  Trophy,
  BookOpen,
  FlaskConical,
  HelpCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  CASE_001_INFO,
  OP_ZERO_ROLES,
  OP_ZERO_DIFFICULTIES,
  OP_ZERO_QUESTIONS,
  type OpZeroRoleId,
} from '../data/opZeroData';
import { EDUCATION_TOPICS } from '../data/educationData';
import { CYBER_LABS } from '../data/labsCatalog';
import { pickText } from '../i18n/translations';
import {
  clearLocalParticipantToken,
  fetchSessionPublic,
  joinOrResumeParticipant,
  loadLocalParticipantToken,
  submitSequentialAnswer,
  type ParticipantState,
  type PublicSessionSummary,
} from '../services/opZeroClient';
import type { LearningLevel } from '../types/core';

export const OpZeroParticipantPage: React.FC = () => {
  const { lang } = useApp();
  const [searchParams] = useSearchParams();
  const initialSession = (searchParams.get('session') || 'OZ-2026').toUpperCase();

  const [sessionCode, setSessionCode] = useState(initialSession);
  const [displayName, setDisplayName] = useState('');
  const [selectedRole, setSelectedRole] = useState<OpZeroRoleId>('soc');
  const [selectedDifficulty, setSelectedDifficulty] = useState<LearningLevel>('intermediate');
  const [participant, setParticipant] = useState<ParticipantState | null>(null);
  const [sessionInfo, setSessionInfo] = useState<PublicSessionSummary | null>(null);

  const [selectedOption, setSelectedOption] = useState<string>('');
  const [pendingConsequence, setPendingConsequence] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [copiedEval, setCopiedEval] = useState(false);

  const t = (en: string, ar: string, ku: string) => (lang === 'ar' ? ar : lang === 'ku' ? ku : en);

  // Fair leaderboard filters
  const [boardRoleFilter, setBoardRoleFilter] = useState<'all' | OpZeroRoleId>('all');
  const [boardDiffFilter, setBoardDiffFilter] = useState<'all' | LearningLevel>('all');
  const [showLeaderboard, setShowLeaderboard] = useState(false);

  // Auto-resume existing participant on refresh
  useEffect(() => {
    const saved = loadLocalParticipantToken();
    if (saved && saved.sessionCode === initialSession) {
      joinOrResumeParticipant({ sessionCode: saved.sessionCode, participantId: saved.participantId })
        .then((res) => {
          setParticipant(res.participant);
          setSessionInfo(res.session);
        })
        .catch(() => {
          clearLocalParticipantToken();
        });
    } else {
      fetchSessionPublic(initialSession).then(setSessionInfo).catch(() => {});
    }
  }, [initialSession]);

  // Sync public session summary for status and ground-truth reveal
  useEffect(() => {
    const code = participant ? sessionCode : initialSession;
    const timer = setInterval(() => {
      fetchSessionPublic(code).then(setSessionInfo).catch(() => {});
    }, 5000);
    return () => clearInterval(timer);
  }, [participant, sessionCode, initialSession]);

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);
    try {
      const res = await joinOrResumeParticipant({
        sessionCode: sessionCode.trim().toUpperCase(),
        displayName: displayName.trim(),
        role: selectedRole,
        difficulty: selectedDifficulty,
      });
      setParticipant(res.participant);
      setSessionInfo(res.session);
      setBoardRoleFilter(res.participant.role);
      setBoardDiffFilter(res.participant.difficulty);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to join investigation');
    } finally {
      setLoading(false);
    }
  };

  const currentQuestionIndex = participant ? participant.answers.length : 0;
  const roleQuestions = participant ? OP_ZERO_QUESTIONS[participant.role] : [];
  const activeQuestion =
    participant && currentQuestionIndex < roleQuestions.length ? roleQuestions[currentQuestionIndex] : null;
  const activeVariant =
    activeQuestion && participant ? activeQuestion.variants[participant.difficulty || 'intermediate'] : null;

  // Deterministic option permutation so option letters don't follow a predictable vertical position
  const displayedOptions = useMemo(() => {
    if (!activeQuestion || !participant) return [];
    const roleIdx = OP_ZERO_ROLES.findIndex((r) => r.id === participant.role);
    const shift = (roleIdx * 3 + activeQuestion.index * 2 + 1) % 5;
    const opts = activeQuestion.options;
    return [...opts.slice(shift), ...opts.slice(0, shift)];
  }, [activeQuestion, participant]);

  const filteredLeaderboard = useMemo(() => {
    if (!sessionInfo?.leaderboard) return [];
    return sessionInfo.leaderboard.filter((row) => {
      if (boardRoleFilter !== 'all' && row.role !== boardRoleFilter) return false;
      if (boardDiffFilter !== 'all' && row.difficulty !== boardDiffFilter) return false;
      return true;
    });
  }, [sessionInfo, boardRoleFilter, boardDiffFilter]);

  const handleCommitAnswer = async () => {
    if (!participant || !activeQuestion || !selectedOption) return;
    setErrorMsg('');
    setLoading(true);
    try {
      const res = await submitSequentialAnswer({
        sessionCode,
        participantId: participant.id,
        questionIndex: activeQuestion.index,
        choiceId: selectedOption,
      });
      setPendingConsequence(res.consequence);
      setParticipant(res.participant);
      setSessionInfo(res.session);
      setSelectedOption('');
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to submit decision');
    } finally {
      setLoading(false);
    }
  };

  const handleLeaveLocal = () => {
    clearLocalParticipantToken();
    setParticipant(null);
    setPendingConsequence('');
    setSelectedOption('');
  };

  return (
    <div className="mx-auto max-w-[1060px] px-4 sm:px-6 py-8 sm:py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 rounded-full border border-[var(--accent-violet)]/40 bg-[var(--accent-violet-soft)] px-3 py-1 text-xs font-semibold text-[var(--accent-violet)]">
            <ShieldAlert className="h-3.5 w-3.5" />
            {lang === 'ar'
              ? 'عملية زيرو · تحقيق فردي قائم على الأدوار'
              : lang === 'ku'
                ? 'ئۆپەراسیۆنی زیرۆ · لێکۆڵینەوەی تاکەکەسی'
                : 'OPERATION ZERO · INDIVIDUAL ROLE-BASED INVESTIGATION'}
          </div>
          <h1 className="font-display text-2xl sm:text-4xl font-bold text-[var(--text-primary)]">
            {pickText(CASE_001_INFO.title, lang)}
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-muted)]">{CASE_001_INFO.organization}</p>
        </div>

        <div className="flex flex-wrap gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowLeaderboard((v) => !v)}
            className="btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs"
          >
            <Trophy className="h-3.5 w-3.5 text-[var(--accent-cyan)]" />
            {lang === 'ar' ? 'لوحة النتائج' : lang === 'ku' ? 'تەختەی ئەنجامەکان' : 'Results Board'}
          </button>
          <Link to="/operation-zero/display" className="btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs">
            <Monitor className="h-3.5 w-3.5 text-[var(--accent-cyan)]" />
            {lang === 'ar' ? 'شاشة المعرض' : lang === 'ku' ? 'شاشەی پێشانگا' : 'Public Display'}
          </Link>
          <Link to="/operation-zero/facilitator" className="btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs">
            <Settings2 className="h-3.5 w-3.5 text-[var(--accent-violet)]" />
            {lang === 'ar' ? 'لوحة الميسّر' : lang === 'ku' ? 'پانێڵی ڕێکخەر' : 'Facilitator'}
          </Link>
        </div>
      </div>

      {/* Session Status Strip */}
      {sessionInfo && (
        <div className="surface-elevated rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-3">
            <span>
              {lang === 'ar' ? 'الجلسة:' : lang === 'ku' ? 'دانیشتن:' : 'Session:'}{' '}
              <strong className="font-mono text-[var(--accent-cyan)]">{sessionInfo.code}</strong>
            </span>
            <span>
              {lang === 'ar' ? 'الحالة:' : lang === 'ku' ? 'دۆخ:' : 'Status:'}{' '}
              <strong className="uppercase text-[var(--text-primary)]">{sessionInfo.status}</strong>
            </span>
            <span>
              {lang === 'ar' ? 'المشاركون:' : lang === 'ku' ? 'بەشداربووان:' : 'Participants:'}{' '}
              <strong className="text-[var(--text-primary)]">{sessionInfo.participantCount}</strong>
            </span>
          </div>
          <span className="text-[var(--text-muted)]">
            {sessionInfo.mode === 'server'
              ? lang === 'ar'
                ? 'مزامنة الخادم الموثوقة'
                : lang === 'ku'
                  ? 'هاوکاتکردنی سێرڤەر'
                  : 'Server-Authoritative Scoring'
              : lang === 'ar'
                ? 'وضع المحاكاة المحلي'
                : lang === 'ku'
                  ? 'دۆخی ناوخۆیی'
                  : 'Local Demo Mode'}
          </span>
        </div>
      )}

      {errorMsg && (
        <div role="alert" className="rounded-xl border border-[var(--status-danger)]/50 bg-[var(--status-danger)]/10 p-4 text-sm text-[var(--status-danger)]">
          {errorMsg}
        </div>
      )}

      {/* Results Board Drawer (Fairly Filtered by Role & Difficulty) */}
      {(showLeaderboard || participant?.evaluation) && sessionInfo && (
        <section className="surface-card rounded-2xl p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-bold text-[var(--text-primary)] flex items-center gap-2">
                <Trophy className="h-4 w-4 text-[var(--accent-cyan)]" />
                {lang === 'ar'
                  ? 'لوحة الأداء الفردية (مصفاة حسب الدور والمستوى)'
                  : lang === 'ku'
                    ? 'تەختەی ئەنجامی تاکەکەسی (بەپێی ڕۆڵ و ئاست)'
                    : 'Individual Performance Board (Fair Role & Difficulty Filtering)'}
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                {lang === 'ar'
                  ? 'قارن النتائج داخل نفس الدور والمستوى لتقييم عادل. التقارير المفصلة تبقى خاصة بالمشارك.'
                  : lang === 'ku'
                    ? 'ئەنجامەکان لە هەمان ڕۆڵ و ئاستدا بەراورد بکە بۆ دادپەروەری.'
                    : 'Filter by role and difficulty for fair comparison. Detailed personal evaluations remain private.'}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <select
                aria-label="Filter results by role"
                value={boardRoleFilter}
                onChange={(e) => setBoardRoleFilter(e.target.value as 'all' | OpZeroRoleId)}
                className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-primary)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
              >
                <option value="all">{lang === 'ar' ? 'كل الأدوار' : lang === 'ku' ? 'هەموو ڕۆڵەکان' : 'All Roles'}</option>
                {OP_ZERO_ROLES.map((r) => (
                  <option key={r.id} value={r.id}>
                    {pickText(r.title, lang)}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter results by difficulty"
                value={boardDiffFilter}
                onChange={(e) => setBoardDiffFilter(e.target.value as 'all' | LearningLevel)}
                className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-primary)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
              >
                <option value="all">{lang === 'ar' ? 'كل المستويات' : lang === 'ku' ? 'هەموو ئاستەکان' : 'All Difficulties'}</option>
                {OP_ZERO_DIFFICULTIES.map((d) => (
                  <option key={d.id} value={d.id}>
                    {pickText(d.title, lang)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {filteredLeaderboard.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)]">
              {lang === 'ar'
                ? 'لا توجد تقييمات مكتملة ضمن هذه التصفية بعد.'
                : lang === 'ku'
                  ? 'هێشتا هیچ ئەنجامێکی تەواو بۆ ئەم پاڵاوتنە نییە.'
                  : 'No completed investigations match this role/difficulty filter yet.'}
            </p>
          ) : (
            <div className="grid gap-2 sm:grid-cols-2">
              {filteredLeaderboard.slice(0, 12).map((row, idx) => (
                <div
                  key={`${row.alias}-${row.role}-${row.difficulty}-${idx}`}
                  className="surface-elevated rounded-xl px-4 py-2.5 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="min-w-0">
                    <div className="font-semibold text-[var(--text-primary)] truncate">
                      <span className="font-mono text-[var(--accent-cyan)] me-2">#{idx + 1}</span>
                      {row.alias}
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)]">
                      {pickText(OP_ZERO_ROLES.find((r) => r.id === row.role)!.title, lang)} · {row.difficulty}
                    </div>
                  </div>
                  <div className="text-end shrink-0">
                    <div className="font-display text-sm font-bold text-[var(--accent-cyan)]">{row.totalScore}/100</div>
                    <div className="text-[10px] text-[var(--text-muted)]">{row.performanceLevel}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* VIEW 1: Individual Entry Flow */}
      {!participant && (
        <div className="grid gap-8 lg:grid-cols-5">
          <div className="lg:col-span-2 space-y-4">
            <div className="surface-card rounded-2xl p-5 space-y-3">
              <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
                {lang === 'ar' ? 'إحاطة القضية 001' : lang === 'ku' ? 'پوختەی کەیسی 001' : 'Case 001 Briefing'}
              </h2>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                {lang === 'ar'
                  ? 'في الساعة 02:10 UTC، رصدت أنظمة Vanguardia Cloud Systems نشاطاً مشبوهاً لحساب مميّز، وتحويلاً خارجياً بحجم 1.8 GB، وتنبيه MFA لموظف، وفجوات في السجلات المحلية.'
                  : lang === 'ku'
                    ? 'لە کاتژمێر 02:10 UTC، سیستەمی Vanguardia Cloud Systems چالاکی گوماناوی هەژماری باڵا، ناردنی 1.8 GB داتا، ئاگادارکردنەوەی MFA، و بۆشایی لە لۆگەکاندا دۆزییەوە.'
                    : 'At 02:10 UTC, monitoring at Vanguardia Cloud Systems flagged anomalous privileged-account activity, a 1.8 GB outbound upload, an employee MFA push alert, and gaps in local logs.'}
              </p>
              <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                {lang === 'ar'
                  ? 'هذا تحقيق فردي مستقل: اختر دوراً مهنياً ومستوى صعوبة، وأجب عن 7 مراحل متسلسلة من منظور دورك.'
                  : lang === 'ku'
                    ? 'ئەمە لێکۆڵینەوەیەکی تاکەکەسی سەربەخۆیە: ڕۆڵێک و ئاستێک هەڵبژێرە و وەڵامی ٧ قۆناغ بدەرەوە.'
                    : 'This is a self-contained individual investigation: choose your specialist role and difficulty level, then navigate 7 sequential stages from your role’s perspective.'}
              </p>
              <p className="text-[11px] text-[var(--text-muted)] pt-2 border-t border-[var(--border-subtle)]">
                {pickText(CASE_001_INFO.disclaimer, lang)}
              </p>
            </div>

            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-4 text-xs text-[var(--text-muted)] space-y-1.5">
              <div className="font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
                <Info className="h-3.5 w-3.5 text-[var(--accent-cyan)]" />
                {lang === 'ar' ? 'الخصوصية في المعرض' : lang === 'ku' ? 'تایبەتمەندی پێشانگا' : 'Exhibition Privacy Notice'}
              </div>
              <p>
                {lang === 'ar'
                  ? 'لا يلزم إنشاء حساب. يُحفظ الاسم المعروض ودورك ومستواك وإجاباتك لهذه الجلسة فقط.'
                  : lang === 'ku'
                    ? 'پێویست بە تۆمارکردن نییە. تەنها ناوی پیشاندراو و ڕۆڵ و ئاست و وەڵامەکانت هەڵدەگیرێن.'
                    : 'No account registration required. Only your display identifier, selected role, difficulty, and answers are stored for this exhibition session.'}
              </p>
            </div>
          </div>

          <form onSubmit={handleJoin} className="lg:col-span-3 surface-card rounded-2xl p-6 space-y-6">
            <h2 className="font-display text-xl font-bold text-[var(--text-primary)] flex items-center gap-2">
              <UserCheck className="h-5 w-5 text-[var(--accent-cyan)]" />
              {lang === 'ar' ? 'ابدأ تحقيقك الفردي' : lang === 'ku' ? 'دەست بە لێکۆڵینەوە بکە' : 'Start Individual Investigation'}
            </h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-xs font-semibold text-[var(--text-muted)]">
                {lang === 'ar' ? 'رمز الجلسة' : lang === 'ku' ? 'کۆدی دانیشتن' : 'Session Code'}
                <input
                  type="text"
                  required
                  maxLength={16}
                  value={sessionCode}
                  onChange={(e) => setSessionCode(e.target.value.toUpperCase())}
                  className="mt-1.5 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-primary)] px-3.5 py-2.5 text-sm font-mono text-[var(--text-primary)]"
                />
              </label>
              <label className="block text-xs font-semibold text-[var(--text-muted)]">
                {lang === 'ar' ? 'الاسم المعروض أو رمز المشارك' : lang === 'ku' ? 'ناو یان کۆدی بەشداربوو' : 'Display Name or Participant ID'}
                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={32}
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="e.g., Sara / Cyber-14"
                  className="mt-1.5 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-primary)] px-3.5 py-2.5 text-sm text-[var(--text-primary)]"
                />
              </label>
            </div>

            {/* 4 Professional Roles */}
            <div className="space-y-2.5">
              <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                {lang === 'ar'
                  ? '1. اختر دورك المهني (4 أدوار مستقلة)'
                  : lang === 'ku'
                    ? '١. ڕۆڵی پیشەیی هەڵبژێرە (٤ ڕۆڵ)'
                    : '1. Select Your Cybersecurity Role (4 Pathways)'}
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {OP_ZERO_ROLES.map((role) => {
                  const active = selectedRole === role.id;
                  return (
                    <button
                      key={role.id}
                      type="button"
                      onClick={() => setSelectedRole(role.id)}
                      aria-pressed={active}
                      className={`text-start rounded-xl border p-4 transition-colors ${
                        active
                          ? 'border-[var(--accent-cyan)] bg-[var(--accent-cyan-soft)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)]/40 hover:border-[var(--border-strong)]'
                      }`}
                    >
                      <div className="text-[11px] font-mono text-[var(--accent-violet)] font-semibold">
                        {role.badgeCode}
                      </div>
                      <div className="font-display text-sm font-bold text-[var(--text-primary)] mt-0.5">
                        {pickText(role.title, lang)}
                      </div>
                      <p className="text-xs text-[var(--text-muted)] mt-1 leading-relaxed">
                        {pickText(role.primaryResponsibility, lang)}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3 Difficulty Levels */}
            <div className="space-y-2.5">
              <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                {lang === 'ar'
                  ? '2. اختر مستوى الصعوبة (يغيّر الأدلة والتلميحات)'
                  : lang === 'ku'
                    ? '٢. ئاستی سەختی هەڵبژێرە (بەڵگە و ئاماژە دەگۆڕێت)'
                    : '2. Select Investigation Difficulty'}
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                {OP_ZERO_DIFFICULTIES.map((diff) => {
                  const active = selectedDifficulty === diff.id;
                  return (
                    <button
                      key={diff.id}
                      type="button"
                      onClick={() => setSelectedDifficulty(diff.id)}
                      aria-pressed={active}
                      className={`text-start rounded-xl border p-3.5 transition-colors ${
                        active
                          ? 'border-[var(--accent-violet)] bg-[var(--accent-violet-soft)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)]/40 hover:border-[var(--border-strong)]'
                      }`}
                    >
                      <div className="font-display text-sm font-bold text-[var(--text-primary)]">
                        {pickText(diff.title, lang)}
                      </div>
                      <div className="text-[10px] font-semibold text-[var(--accent-cyan)] mt-0.5">
                        {pickText(diff.recommendedFor, lang)}
                      </div>
                      <p className="text-[11px] text-[var(--text-muted)] mt-1.5 leading-relaxed">
                        {pickText(diff.description, lang)}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || displayName.trim().length < 2}
              className="btn-primary w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm disabled:opacity-50"
            >
              {loading
                ? lang === 'ar'
                  ? 'جارٍ الدخول...'
                  : lang === 'ku'
                    ? 'چوونەژوورەوە...'
                    : 'Starting...'
                : lang === 'ar'
                  ? 'ابدأ القضية 001 (7 مراحل)'
                  : lang === 'ku'
                    ? 'دەست بە کەیسی 001 بکە (٧ قۆناغ)'
                    : 'Begin Case 001 (7 Stages)'}
              <ArrowRight className="h-4 w-4 rtl:rotate-180" />
            </button>
          </form>
        </div>
      )}

      {/* VIEW 2: Consequence Interstitial OR Active Sequential Question */}
      {participant && !participant.evaluation && (
        <div className="surface-card rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
            <div className="space-y-2 flex-1 min-w-[220px]">
              <div className="text-xs font-semibold text-[var(--accent-violet)]">
                {participant.displayName} ·{' '}
                {pickText(OP_ZERO_ROLES.find((r) => r.id === participant.role)!.title, lang)} ·{' '}
                <span className="uppercase">{participant.difficulty}</span>
              </div>
              <div className="text-xs text-[var(--text-muted)]">
                {lang === 'ar'
                  ? `التقدم: ${participant.answers.length} / 7 مراحل`
                  : lang === 'ku'
                    ? `پێشکەوتن: ${participant.answers.length} / 7 قۆناغ`
                    : `Progress: ${participant.answers.length} / 7 stages completed`}
              </div>
              <div className="grid grid-cols-7 gap-1.5 max-w-sm" aria-hidden="true">
                {Array.from({ length: 7 }, (_, i) => (
                  <div
                    key={i}
                    className={`h-1.5 rounded-full transition-colors ${
                      i < participant.answers.length
                        ? 'bg-[var(--status-success)]'
                        : i === participant.answers.length
                          ? 'bg-[var(--accent-cyan)]'
                          : 'bg-[var(--bg-elevated)]'
                    }`}
                  />
                ))}
              </div>
            </div>
            <button
              type="button"
              onClick={handleLeaveLocal}
              className="text-xs text-[var(--text-muted)] hover:text-[var(--status-danger)] inline-flex items-center gap-1"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {lang === 'ar' ? 'تبديل المشارك' : lang === 'ku' ? 'گۆڕینی بەشداربوو' : 'New Participant'}
            </button>
          </div>

          {lang !== 'en' && (
            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-3.5 py-2 text-[11px] text-[var(--text-muted)]">
              {t(
                '',
                'ملاحظة لغوية: تحافظ الأدلة التقنية والسجلات على مصطلحاتها الأصلية بالإنجليزية (مثل UTC وSIEM وBUILD-LNX-03) لمحاكاة بيئة العمل الواقعية.',
                'تێبینی زمانەوانی: بەڵگە تەکنیکییەکان و لۆگەکان زاراوە ئینگلیزییەکانی پیشەسازی وەک خۆیان دەهێڵنەوە (وەک UTC و SIEM و BUILD-LNX-03).',
              )}
            </div>
          )}

          {pendingConsequence && (
            <div className="rounded-xl border border-[var(--border-accent)] bg-[var(--accent-cyan-soft)] p-5 space-y-3">
              <div className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-cyan)]">
                {lang === 'ar' ? 'نتيجة القرار المسجلة' : lang === 'ku' ? 'ئەنجامی بڕیارەکەت' : 'Investigation Consequence'}
              </div>
              <p className="text-sm sm:text-base text-[var(--text-primary)] leading-relaxed">{pendingConsequence}</p>
              <button
                type="button"
                onClick={() => setPendingConsequence('')}
                className="btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm"
              >
                {lang === 'ar'
                  ? `المتابعة إلى المرحلة ${participant.answers.length + 1}`
                  : lang === 'ku'
                    ? `بەردەوام بە بۆ قۆناغی ${participant.answers.length + 1}`
                    : `Proceed to Stage ${participant.answers.length + 1}`}
                <ArrowRight className="h-4 w-4 rtl:rotate-180" />
              </button>
            </div>
          )}

          {!pendingConsequence && activeQuestion && activeVariant && (
            <div className="space-y-5">
              <div className="flex items-center justify-between text-xs font-semibold text-[var(--accent-cyan)]">
                <span>{activeQuestion.stageTitle}</span>
                <span>
                  {lang === 'ar'
                    ? `المرحلة ${activeQuestion.index + 1} من 7`
                    : lang === 'ku'
                      ? `قۆناغی ${activeQuestion.index + 1} لە 7`
                      : `Stage ${activeQuestion.index + 1} of 7`}
                </span>
              </div>

              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-4 space-y-3">
                <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  {lang === 'ar' ? 'الأدلة المتاحة لدورك' : lang === 'ku' ? 'بەڵگەکانی بەردەست بۆ ڕۆڵەکەت' : 'Role Evidence Package'}
                </div>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed whitespace-pre-line font-sans">
                  {activeVariant.evidenceBrief}
                </p>

                {activeVariant.terminologyNote && (
                  <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-3 text-xs text-[var(--text-muted)]">
                    <strong className="text-[var(--text-primary)]">
                      {t('Key Terminology:', 'مصطلحات أساسية:', 'زاراوە سەرەکییەکان:')}
                    </strong>{' '}
                    {activeVariant.terminologyNote}
                  </div>
                )}

                {activeVariant.hint && (
                  <div className="rounded-lg border border-[var(--border-accent)] bg-[var(--accent-cyan-soft)] p-3 text-xs text-[var(--text-primary)] flex items-start gap-2">
                    <HelpCircle className="h-4 w-4 text-[var(--accent-cyan)] shrink-0 mt-0.5" />
                    <span>
                      <strong>{t('Guidance Hint:', 'تلميح إرشادي:', 'ئاماژەی ڕێنمایی:')}</strong> {activeVariant.hint}
                    </span>
                  </div>
                )}

                {activeQuestion.conditionalNote && (
                  <div className="rounded-lg border border-[var(--accent-violet)]/35 bg-[var(--accent-violet-soft)] p-3 text-xs text-[var(--text-primary)]">
                    <strong>{t('Case Continuity Update:', 'تحديث مسار القضية:', 'نوێکاری بەردەوامی کەیس:')}</strong>{' '}
                    {participant.caseState[activeQuestion.conditionalNote.flag]
                      ? activeQuestion.conditionalNote.whenTrue
                      : activeQuestion.conditionalNote.whenFalse}
                  </div>
                )}
              </div>

              <h2 className="font-display text-lg sm:text-xl font-bold text-[var(--text-primary)]">
                {activeVariant.prompt}
              </h2>

              <div className="space-y-2.5">
                {displayedOptions.map((opt, idx) => (
                  <label
                    key={opt.id}
                    className={`flex items-start gap-3 rounded-xl border p-4 cursor-pointer transition-colors ${
                      selectedOption === opt.id
                        ? 'border-[var(--accent-cyan)] bg-[var(--accent-cyan-soft)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)]/40 hover:border-[var(--border-strong)]'
                    }`}
                  >
                    <input
                      type="radio"
                      name={`q-${activeQuestion.index}`}
                      checked={selectedOption === opt.id}
                      onChange={() => setSelectedOption(opt.id)}
                      className="mt-1 accent-[var(--accent-cyan)]"
                    />
                    <span className="text-sm text-[var(--text-primary)] leading-relaxed">
                      <span className="font-mono text-xs text-[var(--text-muted)] me-2">[{idx + 1}]</span>
                      {opt.label}
                    </span>
                  </label>
                ))}
              </div>

              <button
                type="button"
                disabled={!selectedOption || loading || sessionInfo?.status === 'paused'}
                onClick={handleCommitAnswer}
                className="btn-primary w-full sm:w-auto rounded-xl px-6 py-3 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {sessionInfo?.status === 'paused'
                  ? lang === 'ar'
                    ? 'متوقفة مؤقتاً من الميسّر'
                    : lang === 'ku'
                      ? 'لەلایەن ڕێکخەرەوە وەستێنراوە'
                      : 'Paused by Facilitator'
                  : loading
                    ? lang === 'ar'
                      ? 'جارٍ التحقق...'
                      : lang === 'ku'
                        ? 'پشکنین...'
                        : 'Evaluating...'
                    : lang === 'ar'
                      ? 'اعتماد القرار'
                      : lang === 'ku'
                        ? 'تۆمارکردنی بڕیار'
                        : 'Commit Decision'}
              </button>
            </div>
          )}
        </div>
      )}

      {/* VIEW 3: Individual Role-Aware Evaluation Report */}
      {participant?.evaluation && (
        <div className="space-y-6">
          {pendingConsequence && (
            <div className="rounded-xl border border-[var(--border-accent)] bg-[var(--accent-cyan-soft)] p-4 text-sm text-[var(--text-primary)]">
              <strong>{t('Stage 7 Consequence:', 'نتيجة المرحلة 7:', 'ئەنجامی قۆناغی ٧:')}</strong> {pendingConsequence}
            </div>
          )}

          <section className="surface-card rounded-2xl p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-6">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--status-success)]">
                  <CheckCircle2 className="h-4 w-4" />
                  {lang === 'ar'
                    ? 'اكتمل التحقيق · التقييم الفردي الخاص'
                    : lang === 'ku'
                      ? 'لێکۆڵینەوە تەواوبوو · هەڵسەنگاندنی تاکەکەسی'
                      : 'Investigation Complete · Private Individual Evaluation'}
                </div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)] mt-1">
                  {participant.evaluation.name} — {participant.evaluation.performanceLevel}
                </h2>
                <p className="text-xs text-[var(--text-muted)] mt-1">
                  {pickText(OP_ZERO_ROLES.find((r) => r.id === participant.role)!.title, lang)} ·{' '}
                  <span className="uppercase font-semibold">{participant.evaluation.difficulty}</span>
                </p>
              </div>
              <div className="rounded-2xl border border-[var(--border-accent)] bg-[var(--accent-cyan-soft)] px-6 py-4 text-center shrink-0">
                <div className="font-display text-4xl font-bold text-[var(--accent-cyan)]">
                  {participant.evaluation.totalScore}
                </div>
                <div className="text-xs text-[var(--text-muted)]">{t('/ 100 Points', '/ 100 نقطة', '/ ١٠٠ خاڵ')}</div>
              </div>
            </div>

            {/* 5 Transparent Scoring Dimensions */}
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {(
                [
                  { key: 'evidence', label: lang === 'ar' ? 'تحديد الأدلة' : lang === 'ku' ? 'ناسینەوەی بەڵگە' : 'Evidence ID' },
                  { key: 'decision', label: lang === 'ar' ? 'اتخاذ القرار' : lang === 'ku' ? 'بڕیاردان' : 'Decision Making' },
                  { key: 'technical', label: lang === 'ar' ? 'الفهم التقني' : lang === 'ku' ? 'تێگەیشتنی تەکنیکی' : 'Technical' },
                  { key: 'response', label: lang === 'ar' ? 'الاستجابة' : lang === 'ku' ? 'وەڵامدانەوە' : 'Incident Response' },
                  { key: 'critical', label: lang === 'ar' ? 'التفكير النقدي' : lang === 'ku' ? 'بیرکردنەوەی ڕەخنەیی' : 'Critical Thinking' },
                ] as const
              ).map((d) => {
                const val = participant.evaluation!.dimensions[d.key];
                const max = participant.evaluation!.dimensionMax[d.key];
                return (
                  <div key={d.key} className="surface-elevated rounded-xl p-3.5 space-y-1">
                    <div className="text-xs text-[var(--text-muted)]">{d.label}</div>
                    <div className="font-display text-xl font-bold text-[var(--text-primary)]">
                      {val} <span className="text-xs font-normal text-[var(--text-muted)]">/ {max}</span>
                    </div>
                  </div>
                );
              })}
            </div>

            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{participant.evaluation.summary}</p>

            <div className="grid gap-4 md:grid-cols-2">
              {participant.evaluation.strongestDecision && (
                <div className="rounded-xl border border-[var(--status-success)]/40 bg-[var(--status-success)]/10 p-4 space-y-1 text-xs sm:text-sm">
                  <div className="font-semibold text-[var(--status-success)]">
                    {t('Strongest Decision', 'أقوى قرار', 'بەهێزترین بڕیار')} ({t('Stage', 'المرحلة', 'قۆناغ')}{' '}
                    {participant.evaluation.strongestDecision.questionIndex} ·{' '}
                    {participant.evaluation.strongestDecision.pct}%)
                  </div>
                  <p className="text-[var(--text-primary)]">{participant.evaluation.strongestDecision.consequence}</p>
                </div>
              )}
              {participant.evaluation.missedOpportunity && (
                <div className="rounded-xl border border-[var(--status-warning)]/40 bg-[var(--status-warning)]/10 p-4 space-y-1 text-xs sm:text-sm">
                  <div className="font-semibold text-[var(--status-warning)]">
                    {t('Weakest Decision / Missed Opportunity', 'أضعف قرار / فرصة فائتة', 'لاوازترین بڕیار / دەرفەتی لەدەستچوو')} ({t('Stage', 'المرحلة', 'قۆناغ')}{' '}
                    {participant.evaluation.missedOpportunity.questionIndex} ·{' '}
                    {participant.evaluation.missedOpportunity.pct}%)
                  </div>
                  <p className="text-[var(--text-primary)]">{participant.evaluation.missedOpportunity.consequence}</p>
                </div>
              )}
            </div>

            {(participant.evaluation.mistakes.length > 0 || participant.evaluation.improvements.length > 0) && (
              <div className="grid gap-4 md:grid-cols-2">
                {participant.evaluation.mistakes.length > 0 && (
                  <div className="surface-elevated rounded-xl p-4 space-y-2">
                    <div className="text-xs font-semibold uppercase tracking-wider text-[var(--status-warning)]">
                      {t('Mistakes & Assumptions to Watch', 'أخطاء وافتراضات يجب الانتباه لها', 'هەڵە و گریمانەکان')}
                    </div>
                    <ul className="list-disc ps-4 space-y-1 text-xs text-[var(--text-secondary)]">
                      {participant.evaluation.mistakes.map((m) => (
                        <li key={m}>{m}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {participant.evaluation.improvements.length > 0 && (
                  <div className="surface-elevated rounded-xl p-4 space-y-2">
                    <div className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-cyan)]">
                      {t('What You Could Have Done Better', 'ما كان يمكنك فعله بشكل أفضل', 'چۆن دەتتوانی باشتر بکەیت')}
                    </div>
                    <ul className="list-disc ps-4 space-y-1 text-xs text-[var(--text-secondary)]">
                      {participant.evaluation.improvements.map((imp) => (
                        <li key={imp}>{imp}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {/* Recommended Cyber Academy Topics + Cyber Labs */}
            <div className="grid gap-4 sm:grid-cols-2 pt-2">
              <div className="space-y-2">
                <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] flex items-center gap-1.5">
                  <BookOpen className="h-3.5 w-3.5 text-[var(--accent-cyan)]" />
                  {t('Recommended Cyber Academy Topics', 'دروس أكاديمية سايبر الموصى بها', 'وانە پێشنیارکراوەکانی ئەکادیمیا')}
                </div>
                <div className="flex flex-wrap gap-2">
                  {participant.evaluation.recommendedLessons.map((id) => {
                    const topic = EDUCATION_TOPICS.find((t) => t.id === id);
                    if (!topic) return null;
                    return (
                      <Link key={id} to={`/academy/${id}`} className="btn-secondary rounded-xl px-3.5 py-2 text-xs">
                        {pickText(topic.title, lang)}
                      </Link>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] flex items-center gap-1.5">
                  <FlaskConical className="h-3.5 w-3.5 text-[var(--accent-violet)]" />
                  {t('Recommended Cyber Lab Exercises', 'تمارين المختبر السيبراني الموصى بها', 'تاقیگە پێشنیارکراوەکان')}
                </div>
                <div className="flex flex-wrap gap-2">
                  {participant.evaluation.recommendedLabs.map((id) => {
                    const lab = CYBER_LABS.find((l) => l.id === id);
                    if (!lab) return null;
                    return (
                      <Link key={id} to={`/lab/${id}`} className="btn-secondary rounded-xl px-3.5 py-2 text-xs">
                        {pickText(lab.title, lang)}
                      </Link>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Revealed Case Ground Truth Explanation */}
            {sessionInfo?.outcomeRevealed && sessionInfo.caseExplanation && (
              <div className="rounded-2xl border border-[var(--accent-violet)]/45 bg-[var(--accent-violet-soft)] p-5 space-y-2">
                <div className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-violet)]">
                  {sessionInfo.caseExplanation.title}
                </div>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{sessionInfo.caseExplanation.summary}</p>
              </div>
            )}

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => {
                  const ev = participant.evaluation!;
                  const summaryText = `CyberZi Operation Zero — ${ev.name}\nRole: ${ev.role} | Difficulty: ${ev.difficulty}\nScore: ${ev.totalScore}/100 (${ev.performanceLevel})\n${ev.summary}`;
                  navigator.clipboard?.writeText(summaryText);
                  setCopiedEval(true);
                  setTimeout(() => setCopiedEval(false), 1800);
                }}
                className="btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs"
              >
                {copiedEval
                  ? t('Copied Private Summary', 'تم نسخ التقرير الخاص', 'پوختە کۆپی کرا')
                  : t('Copy Private Evaluation', 'نسخ التقييم الخاص', 'کۆپیکردنی هەڵسەنگاندن')}
              </button>
              <button
                type="button"
                onClick={handleLeaveLocal}
                className="btn-secondary inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs"
              >
                <RotateCcw className="h-3.5 w-3.5" /> {t('Start New Investigation', 'بدء تحقيق جديد', 'دەستپێکردنی لێکۆڵینەوەی نوێ')}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
