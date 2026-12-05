import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Trophy, Users, ShieldCheck, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { QrCodeSvg } from '../components/QrCodeSvg';
import { useApp } from '../context/AppContext';
import { pickText } from '../i18n/translations';
import { OP_ZERO_ROLES, OP_ZERO_DIFFICULTIES, type OpZeroRoleId } from '../data/opZeroData';
import { fetchSessionPublic, type PublicSessionSummary } from '../services/opZeroClient';
import type { LearningLevel } from '../types/core';

export const OpZeroDisplayPage: React.FC = () => {
  const { lang } = useApp();
  const t = (en: string, ar: string, ku: string) => (lang === 'ar' ? ar : lang === 'ku' ? ku : en);

  const [searchParams] = useSearchParams();
  const sessionCode = (searchParams.get('session') || 'OZ-2026').toUpperCase();
  const [state, setState] = useState<PublicSessionSummary | null>(null);
  const [roleFilter, setRoleFilter] = useState<'all' | OpZeroRoleId>('all');
  const [diffFilter, setDiffFilter] = useState<'all' | LearningLevel>('all');

  const joinUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/operation-zero?session=${encodeURIComponent(sessionCode)}`
      : `https://cyberzi.com/operation-zero?session=${sessionCode}`;

  useEffect(() => {
    const load = () => fetchSessionPublic(sessionCode).then(setState).catch(() => {});
    load();
    const tmr = setInterval(load, 3000);
    return () => clearInterval(tmr);
  }, [sessionCode]);

  const maxPossible = Math.max(1, (state?.participantCount || 0) * 7);
  const overallProgressPct = state?.participantCount
    ? Math.min(100, Math.round(((state.totalQuestionsAnswered || 0) / maxPossible) * 100))
    : 0;

  const filteredLeaderboard = useMemo(() => {
    if (!state?.leaderboard) return [];
    return state.leaderboard.filter((row) => {
      if (roleFilter !== 'all' && row.role !== roleFilter) return false;
      if (diffFilter !== 'all' && row.difficulty !== diffFilter) return false;
      return true;
    });
  }, [state, roleFilter, diffFilter]);

  return (
    <div className="mx-auto max-w-[1280px] px-4 sm:px-6 py-8 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link to="/operation-zero" className="inline-flex items-center gap-1.5 text-xs text-[var(--text-muted)] hover:text-[var(--accent-cyan)] mb-2">
            <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" />{' '}
            {t('Back to Participant Entry', 'العودة لصفحة المشاركين', 'گەڕانەوە بۆ بەشداربووان')}
          </Link>
          <div className="text-xs font-semibold uppercase tracking-widest text-[var(--accent-violet)]">
            {t('PUBLIC EXHIBITION DISPLAY', 'شاشة العرض العامة للمعرض', 'شاشەی گشتی پێشانگا')} · {t('SESSION', 'جلسة', 'دانیشتن')} {sessionCode}
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[var(--text-primary)]">
            {state?.caseTitle || 'CASE 001: THE SILENT BREACH'}
          </h1>
        </div>

        <div className="surface-card rounded-2xl px-5 py-3 flex items-center gap-5">
          <div>
            <div className="text-xs text-[var(--text-muted)]">{t('Status', 'الحالة', 'دۆخ')}</div>
            <div className="font-display text-xl font-bold uppercase text-[var(--accent-cyan)]">
              {state?.status || 'ACTIVE'}
            </div>
          </div>
          <div className="h-9 w-px bg-[var(--border-subtle)]" />
          <div>
            <div className="text-xs text-[var(--text-muted)]">{t('Participants', 'المشاركون', 'بەشداربووان')}</div>
            <div className="font-display text-xl font-bold text-[var(--text-primary)] flex items-center gap-1.5">
              <Users className="h-4 w-4 text-[var(--accent-violet)]" /> {state?.participantCount || 0}
            </div>
          </div>
          <div className="h-9 w-px bg-[var(--border-subtle)]" />
          <div>
            <div className="text-xs text-[var(--text-muted)]">{t('Completed', 'المكتملة', 'تەواوبوو')}</div>
            <div className="font-display text-xl font-bold text-[var(--status-success)] flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4" /> {state?.completedCount || 0}
            </div>
          </div>
        </div>
      </div>

      {/* Overall Participation Progress */}
      <div className="surface-card rounded-2xl p-5 space-y-2">
        <div className="flex items-center justify-between text-xs font-semibold">
          <span className="text-[var(--text-muted)]">
            {t(
              'Overall Exhibition Investigation Progress (7 Stages per Investigator)',
              'التقدم الإجمالي للتحقيقات في المعرض (7 مراحل لكل مشارك)',
              'پێشکەوتنی گشتی لێکۆڵینەوەکان (٧ قۆناغ بۆ هەر بەشداربوویەک)',
            )}
          </span>
          <span className="font-mono text-[var(--accent-cyan)]">{overallProgressPct}%</span>
        </div>
        <div className="h-3.5 w-full rounded-full bg-[var(--bg-elevated)] overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[var(--accent-cyan)] to-[var(--accent-violet)] transition-all"
            style={{ width: `${overallProgressPct}%` }}
          />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-4">
        {/* 4 Role Participation Cards */}
        <div className="lg:col-span-3 grid gap-4 sm:grid-cols-2">
          {OP_ZERO_ROLES.map((r) => {
            const st = state?.roleStats[r.id];
            return (
              <div key={r.id} className="surface-card rounded-2xl p-6 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-semibold text-[var(--accent-violet)]">{r.badgeCode}</span>
                  <span className="text-xs text-[var(--text-muted)]">
                    {st?.participants || 0} {t('joined', 'انضم', 'بەشدار')} · {st?.completed || 0} {t('completed', 'مكتمل', 'تەواو')}
                  </span>
                </div>
                <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">{pickText(r.title, lang)}</h2>
                <div className="flex items-baseline justify-between pt-2 border-t border-[var(--border-subtle)]">
                  <span className="text-xs text-[var(--text-muted)]">{t('Role Avg Score', 'متوسط الدور', 'تێکڕای ڕۆڵ')}</span>
                  <span className="font-display text-3xl font-bold text-[var(--accent-cyan)]">
                    {st?.avgScore || 0}
                    <span className="text-sm font-normal text-[var(--text-muted)]">/100</span>
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Booth QR Scan Panel */}
        <div className="surface-card rounded-2xl p-6 flex flex-col items-center justify-center text-center space-y-3">
          <div className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-cyan)]">
            {t('Scan to Investigate', 'امسح الرمز للتحقيق', 'سکان بکە بۆ لێکۆڵینەوە')}
          </div>
          <QrCodeSvg value={joinUrl} size={200} />
          <div className="text-xs font-mono text-[var(--text-muted)]">
            {t('Session:', 'الجلسة:', 'دانیشتن:')} {sessionCode}
          </div>
        </div>
      </div>

      {/* Fair Public Leaderboard & Difficulty Breakdown (No private individual evaluations exposed) */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="surface-card rounded-2xl p-6 space-y-4">
          <div className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-cyan)]">
            {t('Performance by Difficulty', 'الأداء حسب المستوى', 'کارایی بەپێی ئاست')}
          </div>
          <div className="space-y-3">
            {OP_ZERO_DIFFICULTIES.map((d) => {
              const st = state?.difficultyStats?.[d.id];
              return (
                <div key={d.id} className="surface-elevated rounded-xl p-3.5 flex items-center justify-between">
                  <div>
                    <div className="font-semibold text-sm text-[var(--text-primary)]">{pickText(d.title, lang)}</div>
                    <div className="text-xs text-[var(--text-muted)]">
                      {st?.participants || 0} {t('joined', 'انضم', 'بەشدار')} · {st?.completed || 0} {t('done', 'مكتمل', 'تەواو')}
                    </div>
                  </div>
                  <div className="font-display text-xl font-bold text-[var(--accent-cyan)]">
                    {st?.avgScore || 0}
                    <span className="text-xs font-normal text-[var(--text-muted)]">/100</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-2 surface-card rounded-2xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--accent-violet)]">
              <Trophy className="h-4 w-4" />{' '}
              {t('Public Results Board (Display Alias Only)', 'لوحة النتائج العامة (الاسم المستعار فقط)', 'تەختەی ئەنجامە گشتییەکان')}
            </div>
            <div className="flex flex-wrap gap-2">
              <select
                aria-label="Filter public display by role"
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value as 'all' | OpZeroRoleId)}
                className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-primary)] px-2.5 py-1 text-xs text-[var(--text-primary)]"
              >
                <option value="all">{t('All Roles', 'كل الأدوار', 'هەموو ڕۆڵەکان')}</option>
                {OP_ZERO_ROLES.map((r) => (
                  <option key={r.id} value={r.id}>
                    {pickText(r.title, lang)}
                  </option>
                ))}
              </select>
              <select
                aria-label="Filter public display by difficulty"
                value={diffFilter}
                onChange={(e) => setDiffFilter(e.target.value as 'all' | LearningLevel)}
                className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-primary)] px-2.5 py-1 text-xs text-[var(--text-primary)]"
              >
                <option value="all">{t('All Levels', 'كل المستويات', 'هەموو ئاستەکان')}</option>
                {OP_ZERO_DIFFICULTIES.map((d) => (
                  <option key={d.id} value={d.id}>
                    {pickText(d.title, lang)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {filteredLeaderboard.length === 0 ? (
            <p className="text-sm text-[var(--text-muted)]">
              {t('No completed investigations in this filter yet.', 'لا توجد تحقيقات مكتملة ضمن هذه التصفية بعد.', 'هێشتا هیچ لێکۆڵینەوەیەکی تەواو بۆ ئەم پاڵاوتنە نییە.')}
            </p>
          ) : (
            <div className="grid gap-2 sm:grid-cols-2">
              {filteredLeaderboard.slice(0, 10).map((row, idx) => (
                <div key={`${row.alias}-${row.role}-${idx}`} className="surface-elevated rounded-xl px-4 py-2.5 flex items-center justify-between text-sm">
                  <div className="min-w-0">
                    <span className="font-mono text-[var(--accent-cyan)] me-2">#{idx + 1}</span>
                    <strong className="text-[var(--text-primary)]">{row.alias}</strong>
                    <div className="text-[11px] text-[var(--text-muted)]">
                      {row.role} · {row.difficulty}
                    </div>
                  </div>
                  <span className="font-display font-bold text-[var(--accent-cyan)]">{row.totalScore}/100</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Case Explanation (only shown when facilitator reveals it) */}
      {state?.outcomeRevealed && state.caseExplanation && (
        <div className="surface-card rounded-2xl p-6 border border-[var(--border-accent)] space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--accent-cyan)]">
            <ShieldCheck className="h-4 w-4" /> {state.caseExplanation.title}
          </div>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{state.caseExplanation.summary}</p>
        </div>
      )}
    </div>
  );
};
