import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Lock,
  Play,
  Pause,
  Square,
  RotateCcw,
  Eye,
  EyeOff,
  Download,
  Monitor,
  Copy,
  Check,
  Plus,
  FileText,
  Trash2,
  X,
} from 'lucide-react';
import { QrCodeSvg } from '../components/QrCodeSvg';
import { useApp } from '../context/AppContext';
import { pickText } from '../i18n/translations';
import { OP_ZERO_ROLES, OP_ZERO_DIFFICULTIES, type OpZeroRoleId } from '../data/opZeroData';
import {
  deleteFacilitatorSession,
  fetchFacilitatorSessions,
  fetchFacilitatorState,
  runFacilitatorAction,
  type EvaluationReport,
  type FacilitatorSessionMeta,
  type PublicSessionSummary,
} from '../services/opZeroClient';
import type { LearningLevel } from '../types/core';

export const OpZeroFacilitatorPage: React.FC = () => {
  const { lang } = useApp();
  const t = (en: string, ar: string, ku: string) => (lang === 'ar' ? ar : lang === 'ku' ? ku : en);

  const [pin, setPin] = useState('');
  const [authenticatedPin, setAuthenticatedPin] = useState('');
  const [sessionCode, setSessionCode] = useState('OZ-2026');
  const [sessionsList, setSessionsList] = useState<FacilitatorSessionMeta[]>([]);
  const [newSessionCode, setNewSessionCode] = useState('');
  const [baseOrigin, setBaseOrigin] = useState(() =>
    typeof window !== 'undefined' ? window.location.origin : 'https://cyberzi.com',
  );
  const [state, setState] = useState<PublicSessionSummary | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [copied, setCopied] = useState(false);

  const [roleFilter, setRoleFilter] = useState<'all' | OpZeroRoleId>('all');
  const [diffFilter, setDiffFilter] = useState<'all' | LearningLevel>('all');
  const [inspectedEval, setInspectedEval] = useState<EvaluationReport | null>(null);

  const joinUrl = `${baseOrigin.replace(/\/$/, '')}/operation-zero?session=${encodeURIComponent(sessionCode)}`;

  const loadState = async (code: string, activePin: string) => {
    try {
      const [data, list] = await Promise.all([
        fetchFacilitatorState(code, activePin),
        fetchFacilitatorSessions(activePin),
      ]);
      setState(data);
      if (list.length > 0) setSessionsList(list);
      setErrorMsg('');
    } catch (err: any) {
      setErrorMsg(err?.message || t('Unable to authenticate facilitator', 'تعذر التحقق من صلاحية الميسّر', 'دەسەڵاتی ڕێکخەر نەسەلمێندرا'));
      setAuthenticatedPin('');
    }
  };

  useEffect(() => {
    if (!authenticatedPin) return;
    const tmr = setInterval(() => {
      loadState(sessionCode, authenticatedPin);
    }, 3000);
    return () => clearInterval(tmr);
  }, [authenticatedPin, sessionCode]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthenticatedPin(pin);
    await loadState(sessionCode, pin);
  };

  const triggerAction = async (
    action: 'create' | 'start' | 'pause' | 'end' | 'reveal' | 'hide' | 'reset',
    targetCode = sessionCode,
  ) => {
    try {
      const next = await runFacilitatorAction(targetCode, authenticatedPin, action);
      setSessionCode(next.code);
      setState(next);
      const list = await fetchFacilitatorSessions(authenticatedPin);
      if (list.length > 0) setSessionsList(list);
      setErrorMsg('');
    } catch (err: any) {
      setErrorMsg(err?.message || 'Action failed');
    }
  };

  const handleCreateSession = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newSessionCode.trim().toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 16);
    if (!clean) return;
    await triggerAction('create', clean);
    setNewSessionCode('');
  };

  const handleDeleteSession = async (targetCode: string) => {
    try {
      await deleteFacilitatorSession(targetCode, authenticatedPin);
      setSessionCode('OZ-2026');
      await loadState('OZ-2026', authenticatedPin);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to delete session');
    }
  };

  const filteredParticipants = useMemo(() => {
    if (!state?.participants) return [];
    return state.participants.filter((p) => {
      if (roleFilter !== 'all' && p.role !== roleFilter) return false;
      if (diffFilter !== 'all' && p.difficulty !== diffFilter) return false;
      return true;
    });
  }, [state, roleFilter, diffFilter]);

  const handleExportCsv = async () => {
    if (!state) return;
    if (state.mode === 'server') {
      const res = await fetch(`/api/opzero/facilitator/export?session=${encodeURIComponent(sessionCode)}`, {
        headers: { 'X-Facilitator-Pin': authenticatedPin },
      });
      if (!res.ok) return;
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `cyberzi-${sessionCode}-results.csv`;
      a.click();
      URL.revokeObjectURL(url);
      return;
    }

    const rows = [['Session', 'Alias', 'Role', 'Difficulty', 'Answered', 'Score', 'Level']];
    for (const p of state.participants || []) {
      rows.push([
        state.code,
        `"${p.displayName.replace(/"/g, '""')}"`,
        p.role,
        p.difficulty,
        String(p.answeredCount),
        p.totalScore !== null ? String(p.totalScore) : '',
        p.performanceLevel || 'In Progress',
      ]);
    }
    const blob = new Blob([rows.map((r) => r.join(',')).join('\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cyberzi-${sessionCode}-results.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!authenticatedPin || !state) {
    return (
      <div className="mx-auto max-w-[480px] px-4 py-16">
        <form onSubmit={handleLogin} className="surface-card rounded-2xl p-6 sm:p-8 space-y-5">
          <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--accent-violet-soft)] text-[var(--accent-violet)]">
            <Lock className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold text-[var(--text-primary)]">
              {t('Facilitator Dashboard', 'لوحة الميسّر', 'پانێڵی ڕێکخەر')}
            </h1>
            <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1">
              {t(
                'Protected organizer controls for Operation Zero. Enter your organizer PIN (local demo PIN: 2026).',
                'تحكم محمي لمنظمي عملية زيرو. أدخل رمز PIN الخاص بالمنظم (الرمز التجريبي المحلي: 2026).',
                'کۆنترۆڵی پارێزراوی ڕێکخەرانی ئۆپەراسیۆنی زیرۆ. کۆدی PIN بنووسە (کۆدی ناوخۆیی: 2026).',
              )}
            </p>
          </div>
          {errorMsg && (
            <div role="alert" className="rounded-xl border border-[var(--status-danger)]/50 bg-[var(--status-danger)]/10 p-3 text-xs text-[var(--status-danger)]">
              {errorMsg}
            </div>
          )}
          <label className="block text-xs font-semibold text-[var(--text-muted)]">
            {t('Session Code', 'رمز الجلسة', 'کۆدی دانیشتن')}
            <input
              type="text"
              value={sessionCode}
              onChange={(e) => setSessionCode(e.target.value.toUpperCase())}
              className="mt-1.5 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-primary)] px-3.5 py-2.5 text-sm font-mono text-[var(--text-primary)]"
            />
          </label>
          <label className="block text-xs font-semibold text-[var(--text-muted)]">
            {t('Organizer Access PIN', 'رمز وصول المنظم', 'کۆدی PIN ـی ڕێکخەر')}
            <input
              type="password"
              required
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              placeholder={t('Enter PIN', 'أدخل رمز PIN', 'PIN بنووسە')}
              className="mt-1.5 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-primary)] px-3.5 py-2.5 text-sm text-[var(--text-primary)]"
            />
          </label>
          <button type="submit" className="btn-primary w-full rounded-xl py-3 text-sm">
            {t('Unlock Facilitator Dashboard', 'فتح لوحة الميسّر', 'کردنەوەی پانێڵی ڕێکخەر')}
          </button>
        </form>
      </div>
    );
  }

  const maxPossibleQuestions = Math.max(1, state.participantCount * 7);
  const overallProgressPct = state.participantCount
    ? Math.min(100, Math.round((state.totalQuestionsAnswered / maxPossibleQuestions) * 100))
    : 0;

  return (
    <div className="mx-auto max-w-[1200px] px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-violet)]">
            {t('Facilitator Dashboard', 'لوحة الميسّر', 'پانێڵی ڕێکخەر')} ·{' '}
            {state.mode === 'server'
              ? t('Server-Authoritative SQLite', 'خادم SQLite الموثوق', 'سێرڤەری SQLite')
              : t('Local Multi-Tab Demo', 'وضع العرض المحلي', 'دۆخی ناوخۆیی')}
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">{state.caseTitle}</h1>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link to={`/operation-zero/display?session=${encodeURIComponent(state.code)}`} className="btn-secondary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs">
            <Monitor className="h-4 w-4 text-[var(--accent-cyan)]" /> {t('Public Display Mode', 'شاشة المعرض العامة', 'شاشەی پێشانگای گشتی')}
          </Link>
          <button type="button" onClick={handleExportCsv} className="btn-secondary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs">
            <Download className="h-4 w-4 text-[var(--accent-cyan)]" /> {t('Export CSV', 'تصدير CSV', 'هەناردەکردنی CSV')}
          </button>
        </div>
      </div>

      {/* Controls + QR Code */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 surface-card rounded-2xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-sm font-semibold text-[var(--text-primary)]">
              {t('Session', 'الجلسة', 'دانیشتن')} <span className="font-mono text-[var(--accent-cyan)]">{state.code}</span> ·{' '}
              {t('Status:', 'الحالة:', 'دۆخ:')} <span className="uppercase text-[var(--accent-violet)]">{state.status}</span>
            </div>
            <div className="text-xs text-[var(--text-muted)]">
              {t('Total:', 'الإجمالي:', 'کۆ:')} <strong>{state.participantCount}</strong> ·{' '}
              {t('Completed:', 'مكتمل:', 'تەواوبوو:')} <strong>{state.completedCount}</strong> ·{' '}
              {t('In Progress:', 'قيد التنفيذ:', 'بەردەوام:')} <strong>{state.inProgressCount}</strong>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs text-[var(--text-muted)]">
              <span>{t('Overall Participation Progress', 'التقدم العام للمشاركة', 'پێشکەوتنی گشتی بەشداریکردن')}</span>
              <span className="font-mono text-[var(--accent-cyan)]">{overallProgressPct}%</span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-[var(--bg-elevated)] overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[var(--accent-cyan)] to-[var(--accent-violet)] transition-all"
                style={{ width: `${overallProgressPct}%` }}
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => triggerAction('start')} className="btn-primary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs">
              <Play className="h-3.5 w-3.5" /> {t('Start / Open', 'بدء / فتح المشاركة', 'دەستپێکردن / کردنەوە')}
            </button>
            <button type="button" onClick={() => triggerAction('pause')} className="btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs">
              <Pause className="h-3.5 w-3.5" /> {t('Pause', 'إيقاف مؤقت', 'وەستانی کاتی')}
            </button>
            <button type="button" onClick={() => triggerAction('end')} className="btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs">
              <Square className="h-3.5 w-3.5" /> {t('Close Session', 'إغلاق الجلسة', 'داخستنی دانیشتن')}
            </button>
            <button
              type="button"
              onClick={() => triggerAction(state.outcomeRevealed ? 'hide' : 'reveal')}
              className="btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs border-[var(--accent-violet)]/50"
            >
              {state.outcomeRevealed ? (
                <>
                  <EyeOff className="h-3.5 w-3.5 text-[var(--accent-violet)]" />{' '}
                  {t('Hide Case Explanation', 'إخفاء تفسير القضية', 'شاردنەوەی ڕوونکردنەوە')}
                </>
              ) : (
                <>
                  <Eye className="h-3.5 w-3.5 text-[var(--accent-violet)]" />{' '}
                  {t('Reveal Case Explanation', 'إظهار تفسير القضية', 'پیشاندانی ڕوونکردنەوە')}
                </>
              )}
            </button>
            <button type="button" onClick={() => triggerAction('reset')} className="btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs text-[var(--status-danger)]">
              <RotateCcw className="h-3.5 w-3.5" /> {t('Reset Session Data', 'إعادة ضبط بيانات الجلسة', 'سڕینەوەی داتای دانیشتن')}
            </button>
          </div>

          {/* Create / Switch / Manage Sessions */}
          <div className="space-y-3 pt-3 border-t border-[var(--border-subtle)]">
            <form onSubmit={handleCreateSession} className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={newSessionCode}
                onChange={(e) => setNewSessionCode(e.target.value.toUpperCase())}
                placeholder={t('New session code (e.g., UNI-BOOTH-2)', 'رمز جلسة جديدة (مثل UNI-BOOTH-2)', 'کۆدی دانیشتنی نوێ (وەک UNI-BOOTH-2)')}
                maxLength={16}
                className="flex-1 min-w-[200px] rounded-xl border border-[var(--border-strong)] bg-[var(--bg-primary)] px-3 py-2 text-xs font-mono text-[var(--text-primary)]"
              />
              <button type="submit" className="btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs">
                <Plus className="h-3.5 w-3.5" /> {t('Create New Session', 'إنشاء جلسة جديدة', 'دروستکردنی دانیشتنی نوێ')}
              </button>
            </form>

            {sessionsList.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="text-[var(--text-muted)]">{t('Stored Sessions:', 'الجلسات المحفوظة:', 'دانیشتنەکان:')}</span>
                {sessionsList.map((s) => (
                  <div key={s.code} className="inline-flex items-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-primary)] overflow-hidden">
                    <button
                      type="button"
                      onClick={() => {
                        setSessionCode(s.code);
                        loadState(s.code, authenticatedPin);
                      }}
                      className={`px-2.5 py-1 font-mono ${
                        s.code === state.code ? 'bg-[var(--accent-cyan)] text-[#06101f] font-semibold' : 'text-[var(--text-primary)]'
                      }`}
                    >
                      {s.code}
                    </button>
                    {s.code !== 'OZ-2026' && (
                      <button
                        type="button"
                        onClick={() => handleDeleteSession(s.code)}
                        aria-label={`Delete session ${s.code}`}
                        className="px-1.5 py-1 text-[var(--status-danger)] hover:bg-[var(--status-danger)]/10"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Role Breakdown */}
          <div className="grid gap-3 sm:grid-cols-2">
            {OP_ZERO_ROLES.map((r) => {
              const st = state.roleStats[r.id];
              return (
                <div key={r.id} className="surface-elevated rounded-xl p-4 space-y-1">
                  <div className="text-[11px] font-mono text-[var(--accent-violet)] font-semibold">{r.badgeCode}</div>
                  <div className="font-display text-sm font-bold text-[var(--text-primary)]">{pickText(r.title, lang)}</div>
                  <div className="text-xs text-[var(--text-muted)]">
                    {t('Joined:', 'انضم:', 'بەشدار:')} <strong className="text-[var(--text-primary)]">{st?.participants || 0}</strong> ·{' '}
                    {t('Completed:', 'أكمل:', 'تەواو:')} <strong className="text-[var(--text-primary)]">{st?.completed || 0}</strong> ·{' '}
                    {t('Avg:', 'المتوسط:', 'تێکڕا:')} <strong className="text-[var(--accent-cyan)]">{st?.avgScore || 0}/100</strong>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* QR Console */}
        <div className="surface-card rounded-2xl p-6 flex flex-col items-center text-center space-y-3">
          <div className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-cyan)]">
            {t('Exhibition QR Entry', 'رمز QR لدخول المعرض', 'QR بۆ چوونەژوورەوەی پێشانگا')}
          </div>
          <QrCodeSvg value={joinUrl} size={184} />
          <label className="w-full text-start text-[11px] text-[var(--text-muted)]">
            {t('Configurable CyberZi Base URL', 'رابط CyberZi القابل للتخصيص', 'ناونیشانی بنەڕەتی CyberZi')}
            <input
              type="text"
              value={baseOrigin}
              onChange={(e) => setBaseOrigin(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-2.5 py-1.5 text-xs font-mono text-[var(--text-primary)]"
            />
          </label>
          <button
            type="button"
            onClick={() => {
              navigator.clipboard?.writeText(joinUrl);
              setCopied(true);
              setTimeout(() => setCopied(false), 1800);
            }}
            className="btn-secondary w-full inline-flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-[var(--status-success)]" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? t('Copied Join URL', 'تم نسخ الرابط', 'لینک کۆپی کرا') : t('Copy Join URL', 'نسخ رابط الانضمام', 'کۆپیکردنی لینک')}
          </button>
        </div>
      </div>

      {/* Results Board & Individual Evaluation Inspector */}
      <div className="surface-card rounded-2xl p-6 space-y-4 overflow-x-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
            {t('Individual Investigations & Results Board', 'التحقيقات الفردية ولوحة النتائج', 'لێکۆڵینەوە تاکەکەسییەکان و ئەنجامەکان')}
          </h2>
          <div className="flex flex-wrap gap-2">
            <select
              aria-label="Filter participants by role"
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value as 'all' | OpZeroRoleId)}
              className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-primary)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
            >
              <option value="all">{t('All Roles', 'كل الأدوار', 'هەموو ڕۆڵەکان')}</option>
              {OP_ZERO_ROLES.map((r) => (
                <option key={r.id} value={r.id}>
                  {pickText(r.title, lang)}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter participants by difficulty"
              value={diffFilter}
              onChange={(e) => setDiffFilter(e.target.value as 'all' | LearningLevel)}
              className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-primary)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
            >
              <option value="all">{t('All Difficulties', 'كل المستويات', 'هەموو ئاستەکان')}</option>
              {OP_ZERO_DIFFICULTIES.map((d) => (
                <option key={d.id} value={d.id}>
                  {pickText(d.title, lang)}
                </option>
              ))}
            </select>
          </div>
        </div>

        {filteredParticipants.length === 0 ? (
          <p className="text-sm text-[var(--text-muted)]">
            {t(`No participants match the current filters in session ${state.code}.`, `لا يوجد مشاركون ضمن هذه التصفية في الجلسة ${state.code}.`, `هیچ بەشداربوویەک بۆ ئەم پاڵاوتنە لە دانیشتنی ${state.code} نییە.`)}
          </p>
        ) : (
          <table className="w-full text-start text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] text-[var(--text-muted)]">
                <th className="py-2.5 pe-4 text-start">{t('Participant', 'المشارك', 'بەشداربوو')}</th>
                <th className="py-2.5 pe-4 text-start">{t('Role', 'الدور', 'ڕۆڵ')}</th>
                <th className="py-2.5 pe-4 text-start">{t('Difficulty', 'المستوى', 'ئاست')}</th>
                <th className="py-2.5 pe-4 text-start">{t('Progress', 'التقدم', 'پێشکەوتن')}</th>
                <th className="py-2.5 pe-4 text-start">{t('Score', 'النتيجة', 'نمرە')}</th>
                <th className="py-2.5 pe-4 text-start">{t('Level', 'التقدير', 'ئاستی کارایی')}</th>
                <th className="py-2.5 text-start">{t('Evaluation', 'التقييم', 'هەڵسەنگاندن')}</th>
              </tr>
            </thead>
            <tbody>
              {filteredParticipants.map((p) => (
                <tr key={p.id} className="border-b border-[var(--border-subtle)]/50">
                  <td className="py-2.5 pe-4 font-medium text-[var(--text-primary)]">{p.displayName}</td>
                  <td className="py-2.5 pe-4 text-[var(--text-muted)]">{p.role}</td>
                  <td className="py-2.5 pe-4 uppercase font-mono text-xs text-[var(--text-secondary)]">{p.difficulty}</td>
                  <td className="py-2.5 pe-4 font-mono">{p.answeredCount} / 7</td>
                  <td className="py-2.5 pe-4 font-bold text-[var(--accent-cyan)]">
                    {p.totalScore !== null ? `${p.totalScore}/100` : '—'}
                  </td>
                  <td className="py-2.5 pe-4 text-[var(--text-secondary)]">{p.performanceLevel || t('In Progress', 'جاري', 'بەردەوام')}</td>
                  <td className="py-2.5">
                    {p.evaluation ? (
                      <button
                        type="button"
                        onClick={() => setInspectedEval(p.evaluation!)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-cyan)] hover:underline"
                      >
                        <FileText className="h-3.5 w-3.5" /> {t('Inspect', 'عرض', 'بینین')}
                      </button>
                    ) : (
                      <span className="text-xs text-[var(--text-muted)]">{t('Pending', 'قيد الانتظار', 'چاوەڕوان')}</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Individual Evaluation Modal */}
      {inspectedEval && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" role="dialog" aria-modal="true">
          <div className="surface-card max-w-2xl w-full max-h-[85vh] overflow-y-auto rounded-2xl p-6 space-y-4">
            <div className="flex items-start justify-between gap-3 border-b border-[var(--border-subtle)] pb-3">
              <div>
                <h3 className="font-display text-xl font-bold text-[var(--text-primary)]">
                  {inspectedEval.name} — {inspectedEval.totalScore}/100 ({inspectedEval.performanceLevel})
                </h3>
                <p className="text-xs text-[var(--text-muted)]">
                  {t('Role:', 'الدور:', 'ڕۆڵ:')} {inspectedEval.role} · {t('Difficulty:', 'المستوى:', 'ئاست:')} {inspectedEval.difficulty}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInspectedEval(null)}
                className="rounded-lg p-1.5 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                aria-label="Close evaluation dialog"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="text-sm text-[var(--text-secondary)]">{inspectedEval.summary}</p>
            <div className="grid grid-cols-5 gap-2 text-center text-xs">
              <div className="surface-elevated rounded-lg p-2">
                <div className="text-[var(--text-muted)]">{t('Evidence', 'الأدلة', 'بەڵگە')}</div>
                <div className="font-bold">{inspectedEval.dimensions.evidence}/25</div>
              </div>
              <div className="surface-elevated rounded-lg p-2">
                <div className="text-[var(--text-muted)]">{t('Decision', 'القرار', 'بڕیار')}</div>
                <div className="font-bold">{inspectedEval.dimensions.decision}/25</div>
              </div>
              <div className="surface-elevated rounded-lg p-2">
                <div className="text-[var(--text-muted)]">{t('Technical', 'التقني', 'تەکنیکی')}</div>
                <div className="font-bold">{inspectedEval.dimensions.technical}/20</div>
              </div>
              <div className="surface-elevated rounded-lg p-2">
                <div className="text-[var(--text-muted)]">{t('Response', 'الاستجابة', 'وەڵامدانەوە')}</div>
                <div className="font-bold">{inspectedEval.dimensions.response}/20</div>
              </div>
              <div className="surface-elevated rounded-lg p-2">
                <div className="text-[var(--text-muted)]">{t('Critical', 'النقدي', 'ڕەخنەیی')}</div>
                <div className="font-bold">{inspectedEval.dimensions.critical}/10</div>
              </div>
            </div>
            {inspectedEval.strongestDecision && (
              <div className="rounded-xl border border-[var(--status-success)]/40 bg-[var(--status-success)]/10 p-3 text-xs">
                <strong>{t('Strongest', 'أقوى قرار', 'بەهێزترین')} (Stage {inspectedEval.strongestDecision.questionIndex}):</strong>{' '}
                {inspectedEval.strongestDecision.consequence}
              </div>
            )}
            {inspectedEval.missedOpportunity && (
              <div className="rounded-xl border border-[var(--status-warning)]/40 bg-[var(--status-warning)]/10 p-3 text-xs">
                <strong>{t('Missed Opportunity', 'فرصة فائتة', 'دەرفەتی لەدەستچوو')} (Stage {inspectedEval.missedOpportunity.questionIndex}):</strong>{' '}
                {inspectedEval.missedOpportunity.consequence}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Case Ground Truth Reference */}
      {state.caseExplanation && (
        <div className="surface-elevated rounded-2xl p-5 text-xs text-[var(--text-muted)] space-y-1.5">
          <div className="font-semibold text-[var(--text-primary)]">{state.caseExplanation.title}</div>
          <p className="leading-relaxed">{state.caseExplanation.summary}</p>
        </div>
      )}
    </div>
  );
};
