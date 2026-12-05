import React, { useMemo, useState } from 'react';
import { Zap, CheckCircle2, Sparkles, RotateCcw } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CYBERZI_CHALLENGES } from '../data/challengesAndScoreData';
import { UI_TRANSLATIONS, pickText } from '../i18n/translations';
import type { LearningLevel } from '../types/core';

export const ChallengesPage: React.FC = () => {
  const { lang, progress, completeChallenge } = useApp();
  const [filter, setFilter] = useState<'all' | LearningLevel>('all');
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submittedIds, setSubmittedIds] = useState<Record<string, boolean>>({});

  // Daily rotating challenge based on day-of-year
  const dailyChallenge = useMemo(() => {
    const dayIndex = Math.floor(Date.now() / (1000 * 60 * 60 * 24)) % CYBERZI_CHALLENGES.length;
    return CYBERZI_CHALLENGES[dayIndex];
  }, []);

  const visibleChallenges = useMemo(
    () => (filter === 'all' ? CYBERZI_CHALLENGES : CYBERZI_CHALLENGES.filter((c) => c.difficulty === filter)),
    [filter],
  );

  const handleCheck = (id: string, correctIndex: number, xp: number) => {
    setSubmittedIds((prev) => ({ ...prev, [id]: true }));
    if (answers[id] === correctIndex) {
      completeChallenge(id, xp);
    }
  };

  return (
    <div className="mx-auto max-w-[1200px] px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2 max-w-2xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-[var(--border-accent)] bg-[var(--accent-cyan-soft)] px-3 py-1 text-xs font-semibold text-[var(--accent-cyan)]">
            <Zap className="h-3.5 w-3.5" aria-hidden="true" />
            {pickText(UI_TRANSLATIONS.nav.challenges, lang)}
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[var(--text-primary)]">
            {lang === 'ar'
              ? 'تحديات سايبرزي السريعة'
              : lang === 'ku'
                ? 'چالێنجە خێراکانی سایبەرزی'
                : 'Cyberzi Short Challenges'}
          </h1>
          <p className="text-[var(--text-muted)]">
            {lang === 'ar'
              ? 'تمارين قصيرة مستقلة لصقل مهارات الاكتشاف والاستجابة وكسب نقاط الخبرة (XP).'
              : lang === 'ku'
                ? 'ڕاهێنانی کورت و سەربەخۆ بۆ تیژکردنی توانای دۆزینەوە و وەڵامدانەوە و کۆکردنەوەی XP.'
                : 'Standalone security drills designed to sharpen detection and response instincts in 2 minutes.'}
          </p>
        </div>

        <div className="surface-card rounded-2xl px-5 py-3.5 flex items-center gap-4 shrink-0">
          <div>
            <div className="text-xs text-[var(--text-muted)]">
              {lang === 'ar' ? 'المكتملة' : lang === 'ku' ? 'تەواوبوو' : 'Solved'}
            </div>
            <div className="font-display text-xl font-bold text-[var(--accent-cyan)]">
              {progress.completedChallenges.length} / {CYBERZI_CHALLENGES.length}
            </div>
          </div>
        </div>
      </div>

      {/* Daily Rotating Challenge Spotlight */}
      <div className="surface-card rounded-2xl p-5 border border-[var(--accent-violet)]/40 bg-[var(--accent-violet-soft)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--accent-violet)]">
            <Sparkles className="h-3.5 w-3.5" />
            {lang === 'ar' ? 'تحدي اليوم المتجدد' : lang === 'ku' ? 'چالێنجی ڕۆژانە' : 'Daily Rotating Drill'}
          </div>
          <div className="font-display text-lg font-bold text-[var(--text-primary)]">
            {pickText(dailyChallenge.title, lang)} (+{dailyChallenge.xp} XP)
          </div>
        </div>
        <a
          href={`#challenge-${dailyChallenge.id}`}
          className="btn-secondary rounded-xl px-4 py-2 text-sm text-center shrink-0"
        >
          {lang === 'ar' ? 'انتقل إلى تحدي اليوم' : lang === 'ku' ? 'بچۆ بۆ چالێنجی ئەمڕۆ' : 'Jump to Today’s Drill'}
        </a>
      </div>

      {/* Difficulty Filters */}
      <div className="flex flex-wrap gap-2">
        {(['all', 'beginner', 'intermediate', 'advanced'] as const).map((lvl) => (
          <button
            key={lvl}
            type="button"
            onClick={() => setFilter(lvl)}
            className={`px-3.5 py-2 rounded-xl text-sm font-medium border transition-colors ${
              filter === lvl
                ? 'bg-[var(--accent-cyan)] text-[#06101f] border-transparent font-semibold'
                : 'border-[var(--border-subtle)] bg-[var(--bg-secondary)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
          >
            {lvl === 'all'
              ? lang === 'ar'
                ? 'الكل'
                : lang === 'ku'
                  ? 'هەمووی'
                  : 'All Difficulties'
              : pickText(UI_TRANSLATIONS.levels[lvl].title, lang)}
          </button>
        ))}
      </div>

      {/* Challenge Cards */}
      <div className="grid gap-6">
        {visibleChallenges.map((ch) => {
          const done = progress.completedChallenges.includes(ch.id);
          const selected = answers[ch.id];
          const isSubmitted = !!submittedIds[ch.id];
          const correct = selected === ch.correctIndex;

          return (
            <section
              id={`challenge-${ch.id}`}
              key={ch.id}
              className="surface-card rounded-2xl p-6 space-y-4 scroll-mt-20"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-[var(--bg-elevated)] px-2.5 py-1 text-xs font-semibold text-[var(--accent-cyan)]">
                    {pickText(ch.category, lang)}
                  </span>
                  <span className="rounded-md bg-[var(--accent-violet-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--accent-violet)]">
                    {pickText(UI_TRANSLATIONS.levels[ch.difficulty].title, lang)}
                  </span>
                </div>
                {done ? (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--status-success)]">
                    <CheckCircle2 className="h-4 w-4" />
                    {lang === 'ar' ? 'تم الحل' : lang === 'ku' ? 'چارەسەر کرا' : 'Solved'}
                  </span>
                ) : (
                  <span className="text-xs font-semibold text-[var(--accent-cyan)]">+{ch.xp} XP</span>
                )}
              </div>

              <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">{pickText(ch.title, lang)}</h2>
              <p className="text-sm text-[var(--text-secondary)]">{pickText(ch.prompt, lang)}</p>

              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-4 space-y-1.5">
                <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  {pickText(ch.artifactTitle, lang)}
                </div>
                <pre className="overflow-x-auto text-xs text-[var(--accent-cyan)] whitespace-pre-wrap break-words">
                  <code>{ch.artifactBody}</code>
                </pre>
              </div>

              <div className="grid gap-2.5">
                {ch.options.map((opt, idx) => (
                  <label
                    key={idx}
                    className={`flex items-start gap-3 rounded-xl border p-3.5 cursor-pointer transition-colors ${
                      selected === idx
                        ? 'border-[var(--accent-cyan)] bg-[var(--accent-cyan-soft)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)]/40 hover:border-[var(--border-strong)]'
                    }`}
                  >
                    <input
                      type="radio"
                      name={`challenge-${ch.id}`}
                      checked={selected === idx}
                      onChange={() => {
                        setAnswers((prev) => ({ ...prev, [ch.id]: idx }));
                        setSubmittedIds((prev) => ({ ...prev, [ch.id]: false }));
                      }}
                      className="mt-1 accent-[var(--accent-cyan)]"
                    />
                    <span className="text-sm text-[var(--text-primary)]">{pickText(opt, lang)}</span>
                  </label>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  disabled={selected === undefined}
                  onClick={() => handleCheck(ch.id, ch.correctIndex, ch.xp)}
                  className="btn-primary rounded-xl px-4 py-2 text-sm disabled:opacity-50"
                >
                  {pickText(UI_TRANSLATIONS.controls.submit, lang)}
                </button>
                {isSubmitted && (
                  <button
                    type="button"
                    onClick={() => {
                      setAnswers((prev) => {
                        const copy = { ...prev };
                        delete copy[ch.id];
                        return copy;
                      });
                      setSubmittedIds((prev) => ({ ...prev, [ch.id]: false }));
                    }}
                    className="btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    {pickText(UI_TRANSLATIONS.controls.reset, lang)}
                  </button>
                )}
              </div>

              {isSubmitted && (
                <div
                  role="status"
                  className={`rounded-xl border p-4 text-sm ${
                    correct
                      ? 'border-[var(--status-success)]/50 bg-[var(--status-success)]/10'
                      : 'border-[var(--status-danger)]/50 bg-[var(--status-danger)]/10'
                  }`}
                >
                  {correct ? (
                    <p>
                      <strong>{lang === 'ar' ? 'أحسنت!' : lang === 'ku' ? 'ئافەرین!' : 'Well spotted!'}</strong>{' '}
                      {pickText(ch.explanation, lang)}
                    </p>
                  ) : (
                    <p>
                      {lang === 'ar'
                        ? 'إجابة غير دقيقة — راجع المعطيات وحاول مجدداً.'
                        : lang === 'ku'
                          ? 'دروست نەبوو — دووبارە بەڵگەکان بپشکنە و هەوڵ بدەرەوە.'
                          : 'Not quite — inspect the artifact carefully and try again.'}
                    </p>
                  )}
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
};
