import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, CheckCircle2, Award, ShieldCheck, ArrowRight, Lock } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { UI_TRANSLATIONS, pickText } from '../i18n/translations';
import { EDUCATION_TOPICS, BADGE_DEFINITIONS } from '../data/educationData';
import type { LearningLevel } from '../types/core';

const LEVELS: LearningLevel[] = ['beginner', 'intermediate', 'advanced'];

export const EducationPage: React.FC = () => {
  const { lang, progress, setLearningLevel } = useApp();
  const [category, setCategory] = useState<'all' | 'foundations' | 'defensive-tech' | 'operations'>('all');
  const [certName, setCertName] = useState('');

  const filteredTopics = useMemo(
    () => (category === 'all' ? EDUCATION_TOPICS : EDUCATION_TOPICS.filter((t) => t.category === category)),
    [category],
  );

  const avgQuizScore = useMemo(() => {
    const scores = Object.values(progress.quizScores);
    if (scores.length === 0) return 0;
    return Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
  }, [progress.quizScores]);

  const certificateEligible = progress.completedLessons.length >= 5 && avgQuizScore >= 80;

  return (
    <div className="mx-auto max-w-[1200px] px-4 sm:px-6 py-10 space-y-10">
      {/* Header */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-3 max-w-2xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-[var(--border-accent)] bg-[var(--accent-cyan-soft)] px-3 py-1 text-xs font-semibold text-[var(--accent-cyan)]">
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            {pickText(UI_TRANSLATIONS.nav.academy, lang)}
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[var(--text-primary)]">
            {lang === 'ar'
              ? 'أكاديمية سايبر — مسارات التعلّم المنظمة'
              : lang === 'ku'
                ? 'ئەکادیمیای سایبەر — ڕێچکەی فێربوونی ڕێکخراو'
                : 'Cyber Academy — Structured Cybersecurity Theory'}
          </h1>
          <p className="text-[var(--text-muted)]">
            {lang === 'ar'
              ? 'اختر مستواك ليتم تكييف الشرح والتفاصيل التقنية والتمارين تلقائياً عبر 14 موضوعاً أساسياً ومتقدماً.'
              : lang === 'ku'
                ? 'ئاستت هەڵبژێرە بۆ ئەوەی ڕوونکردنەوە، وردەکاری تەکنیکی، و پرسیارەکان لە ١٤ بابەتدا بەپێی ئاستت بگۆڕدرێن.'
                : 'Select your level to adapt explanations, technical depth, guidance, and knowledge checks across all 14 structured topics.'}
          </p>
        </div>

        {/* Summary KPI */}
        <div className="surface-card rounded-2xl p-4 sm:p-5 flex items-center gap-5 shrink-0">
          <div>
            <div className="text-xs text-[var(--text-muted)]">
              {lang === 'ar' ? 'الدروس المكتملة' : lang === 'ku' ? 'وانە تەواوبووەکان' : 'Completed'}
            </div>
            <div className="font-display text-2xl font-bold text-[var(--text-primary)]">
              {progress.completedLessons.length} / {EDUCATION_TOPICS.length}
            </div>
          </div>
          <div className="h-9 w-px bg-[var(--border-subtle)]" />
          <div>
            <div className="text-xs text-[var(--text-muted)]">{pickText(UI_TRANSLATIONS.controls.xp, lang)}</div>
            <div className="font-display text-2xl font-bold text-[var(--accent-cyan)]">{progress.xp}</div>
          </div>
          <div className="h-9 w-px bg-[var(--border-subtle)]" />
          <div>
            <div className="text-xs text-[var(--text-muted)]">
              {lang === 'ar' ? 'متوسط الاختبارات' : lang === 'ku' ? 'تێکڕای تاقیکردنەوە' : 'Quiz Avg'}
            </div>
            <div className="font-display text-2xl font-bold text-[var(--accent-violet)]">{avgQuizScore}%</div>
          </div>
        </div>
      </section>

      {/* Level Selector */}
      <section aria-labelledby="level-heading" className="space-y-3">
        <h2 id="level-heading" className="text-sm font-semibold uppercase tracking-wider text-[var(--text-muted)]">
          {lang === 'ar' ? 'اختر مستوى التعلّم' : lang === 'ku' ? 'ئاستی فێربوون هەڵبژێرە' : 'Choose Your Learning Level'}
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          {LEVELS.map((lvl) => {
            const active = progress.level === lvl;
            return (
              <button
                key={lvl}
                type="button"
                onClick={() => setLearningLevel(lvl)}
                aria-pressed={active}
                className={`text-start rounded-2xl p-5 border transition-all ${
                  active
                    ? 'surface-card border-[var(--accent-cyan)] ring-1 ring-[var(--accent-cyan)]/40'
                    : 'surface-card hover:border-[var(--border-strong)]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="font-display text-lg font-bold text-[var(--text-primary)]">
                    {pickText(UI_TRANSLATIONS.levels[lvl].title, lang)}
                  </span>
                  {active && (
                    <span className="rounded-full bg-[var(--accent-cyan-soft)] px-2.5 py-0.5 text-xs font-semibold text-[var(--accent-cyan)]">
                      {lang === 'ar' ? 'مفعّل' : lang === 'ku' ? 'چالاک' : 'Active'}
                    </span>
                  )}
                </div>
                <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                  {pickText(UI_TRANSLATIONS.levels[lvl].desc, lang)}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Category filter */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            { id: 'all', label: { en: 'All 14 Topics', ar: 'جميع المواضيع (14)', ku: 'هەموو ١٤ بابەتەکە' } },
            { id: 'foundations', label: { en: 'Foundations & Safety', ar: 'الأساسيات والسلامة', ku: 'بنەما و سەلامەتی' } },
            { id: 'defensive-tech', label: { en: 'Network, Web & Crypto', ar: 'الشبكات والويب والتشفير', ku: 'تۆڕ، وێب و کۆدکردن' } },
            { id: 'operations', label: { en: 'SOC, Forensics & IR', ar: 'العمليات والتحقيق والاستجابة', ku: 'SOC، لێکۆڵینەوە و وەڵامدانەوە' } },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setCategory(tab.id)}
            className={`px-3.5 py-2 rounded-xl text-sm font-medium border transition-colors ${
              category === tab.id
                ? 'bg-[var(--accent-cyan)] text-[#06101f] border-transparent font-semibold'
                : 'border-[var(--border-subtle)] bg-[var(--bg-secondary)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
          >
            {pickText(tab.label, lang)}
          </button>
        ))}
      </div>

      {/* Clean Topic Grid (Topic Name, Category, Difficulty Level) */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filteredTopics.map((topic) => {
          const done = progress.completedLessons.includes(topic.id);
          const categoryLabel =
            topic.category === 'foundations'
              ? lang === 'ar'
                ? 'الأساسيات والسلامة'
                : lang === 'ku'
                  ? 'بنەما و سەلامەتی'
                  : 'Foundations & Threats'
              : topic.category === 'defensive-tech'
                ? lang === 'ar'
                  ? 'الشبكات والويب والتشفير'
                  : lang === 'ku'
                    ? 'تۆڕ، وێب و کۆدکردن'
                    : 'Network, Web & Crypto'
                : lang === 'ar'
                  ? 'العمليات والتحقيق'
                  : lang === 'ku'
                    ? 'SOC و لێکۆڵینەوە'
                    : 'SecOps, Forensics & IR';
          return (
            <Link
              key={topic.id}
              to={`/academy/${topic.id}`}
              className="surface-card rounded-2xl p-5 flex flex-col justify-between gap-4 hover:border-[var(--border-accent)] transition-colors group"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs gap-2">
                  <span className="rounded-md bg-[var(--bg-elevated)] px-2 py-0.5 font-medium text-[var(--text-muted)]">
                    {categoryLabel}
                  </span>
                  {done ? (
                    <span className="inline-flex items-center gap-1 text-[var(--status-success)] font-semibold shrink-0">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      {lang === 'ar' ? 'مكتمل' : lang === 'ku' ? 'تەواوبوو' : 'Completed'}
                    </span>
                  ) : (
                    <span className="text-[var(--accent-cyan)] font-medium shrink-0">+{topic.xp} XP</span>
                  )}
                </div>
                <h3 className="font-display text-lg font-bold text-[var(--text-primary)] group-hover:text-[var(--accent-cyan)] transition-colors">
                  {pickText(topic.title, lang)}
                </h3>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-[var(--border-subtle)] text-xs font-semibold text-[var(--accent-cyan)]">
                <span>{pickText(UI_TRANSLATIONS.levels[progress.level].title, lang)}</span>
                <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
              </div>
            </Link>
          );
        })}
      </section>

      {/* Badges & Completion Certificate */}
      <section className="grid gap-6 lg:grid-cols-2">
        <div className="surface-card rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Award className="h-5 w-5 text-[var(--accent-cyan)]" aria-hidden="true" />
            <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
              {lang === 'ar' ? 'شارات الإنجاز' : lang === 'ku' ? 'نیشانەکانی سەرکەوتن' : 'Achievement Badges'}
            </h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {BADGE_DEFINITIONS.map((b) => {
              const unlocked = progress.unlockedBadges.includes(b.id);
              return (
                <div
                  key={b.id}
                  className={`rounded-xl p-3.5 border ${
                    unlocked
                      ? 'border-[var(--border-accent)] bg-[var(--accent-cyan-soft)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)]/40 opacity-75'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-[var(--text-primary)]">{pickText(b.title, lang)}</span>
                    {unlocked ? (
                      <CheckCircle2 className="h-4 w-4 text-[var(--status-success)] shrink-0" />
                    ) : (
                      <Lock className="h-3.5 w-3.5 text-[var(--text-muted)] shrink-0" />
                    )}
                  </div>
                  <p className="text-xs text-[var(--text-muted)] mt-1">{pickText(b.requirement, lang)}</p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="surface-card rounded-2xl p-6 space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-[var(--accent-violet)]" aria-hidden="true" />
              <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
                {lang === 'ar'
                  ? 'شهادة إتمام سايبرزي'
                  : lang === 'ku'
                    ? 'بڕوانامەی تەواوکردنی سایبەرزی'
                    : 'Cyberzi Completion Certificate'}
              </h2>
            </div>
            <p className="text-sm text-[var(--text-muted)] leading-relaxed">
              {lang === 'ar'
                ? 'تُمنح الشهادة فقط عند إكمال 5 دروس على الأقل وتحقيق معدل 80% فأكثر في اختبارات الفهم.'
                : lang === 'ku'
                  ? 'بڕوانامە تەنها کاتێک دەدرێت کە لانی کەم ٥ وانە تەواو بکەیت و تێکڕای تاقیکردنەوەکان ٨٠٪ یان زیاتر بێت.'
                  : 'Certificates are awarded only after completing at least 5 lessons with an 80%+ average knowledge-check score.'}
            </p>
            <div className="text-xs font-mono text-[var(--text-secondary)] bg-[var(--bg-elevated)] rounded-xl p-3 border border-[var(--border-subtle)]">
              Lessons: {progress.completedLessons.length}/5 required · Quiz Average: {avgQuizScore}%/80% required
            </div>
          </div>

          {certificateEligible ? (
            <div className="space-y-3 rounded-xl border border-[var(--border-accent)] bg-[var(--accent-cyan-soft)] p-4">
              <label className="block text-xs font-semibold text-[var(--text-primary)]">
                {lang === 'ar' ? 'الاسم على الشهادة' : lang === 'ku' ? 'ناوی سەر بڕوانامە' : 'Learner Name for Certificate'}
                <input
                  type="text"
                  maxLength={60}
                  value={certName}
                  onChange={(e) => setCertName(e.target.value)}
                  placeholder="Enter your name"
                  className="mt-1.5 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-secondary)] px-3 py-2 text-sm text-[var(--text-primary)]"
                />
              </label>
              <div className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-secondary)] p-4 text-center space-y-1">
                <div className="text-[11px] uppercase tracking-widest text-[var(--accent-cyan)] font-semibold">
                  Cyberzi Educational Certificate (Local Record)
                </div>
                <div className="font-display text-lg font-bold text-[var(--text-primary)]">
                  {certName.trim() || 'Cyberzi Learner'}
                </div>
                <div className="text-xs text-[var(--text-muted)]">
                  Completed {progress.completedLessons.length} modules · {avgQuizScore}% avg · Level: {progress.level}
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/60 p-4 text-sm text-[var(--text-muted)]">
              {lang === 'ar'
                ? 'أكمل المتطلبات أعلاه لفتح الشهادة.'
                : lang === 'ku'
                  ? 'مەرجەکانی سەرەوە تەواو بکە بۆ کردنەوەی بڕوانامە.'
                  : 'Complete the lesson and quiz criteria above to unlock your certificate.'}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
