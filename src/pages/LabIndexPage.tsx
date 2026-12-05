import React from 'react';
import { Link } from 'react-router-dom';
import { FlaskConical, CheckCircle2, ArrowRight, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CYBER_LABS } from '../data/labsCatalog';
import { UI_TRANSLATIONS, pickText } from '../i18n/translations';
import type { LearningLevel } from '../types/core';

const LEVELS: LearningLevel[] = ['beginner', 'intermediate', 'advanced'];

export const LabIndexPage: React.FC = () => {
  const { lang, progress, setLearningLevel } = useApp();

  const levelBadgeStyles: Record<LearningLevel, string> = {
    beginner: 'bg-[var(--status-success)]/15 text-[var(--status-success)] border-[var(--status-success)]/35',
    intermediate: 'bg-[var(--accent-cyan-soft)] text-[var(--accent-cyan)] border-[var(--border-accent)]',
    advanced: 'bg-[var(--accent-violet-soft)] text-[var(--accent-violet)] border-[var(--accent-violet)]/35',
  };

  return (
    <div className="mx-auto max-w-[1200px] px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-3 max-w-2xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-[var(--border-accent)] bg-[var(--accent-cyan-soft)] px-3 py-1 text-xs font-semibold text-[var(--accent-cyan)]">
            <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
            {pickText(UI_TRANSLATIONS.nav.lab, lang)}
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[var(--text-primary)]">
            {lang === 'ar'
              ? 'المختبر السيبراني — تطبيق عملي آمن'
              : lang === 'ku'
                ? 'تاقیگەی سایبەری — فێربوون بە کردار'
                : 'Cyber Lab — Practical Safe Simulations'}
          </h1>
          <p className="text-sm text-[var(--text-muted)]">
            {lang === 'ar'
              ? 'اختر مستوى الصعوبة ثم افتح أي مختبر تفاعلي معزول.'
              : lang === 'ku'
                ? 'ئاستی سەختی هەڵبژێرە و هەر تاقیگەیەکی دابڕاو بکەرەوە.'
                : 'Select your difficulty tier and launch an isolated interactive workbench.'}
          </p>
        </div>

        <div className="surface-card rounded-2xl px-5 py-3.5 shrink-0">
          <div className="text-xs text-[var(--text-muted)]">
            {lang === 'ar' ? 'المختبرات المنجزة' : lang === 'ku' ? 'تاقیگە تەواوبووەکان' : 'Labs Completed'}
          </div>
          <div className="font-display text-2xl font-bold text-[var(--accent-cyan)]">
            {progress.completedLabs.length} / {CYBER_LABS.length}
          </div>
        </div>
      </div>

      {/* Clear Visual Distinction & Selector for Beginner / Intermediate / Advanced */}
      <div className="grid gap-3 md:grid-cols-3">
        {LEVELS.map((lvl) => {
          const active = progress.level === lvl;
          return (
            <button
              key={lvl}
              type="button"
              onClick={() => setLearningLevel(lvl)}
              aria-pressed={active}
              className={`text-start rounded-2xl p-4 border transition-all ${
                active
                  ? 'surface-card border-[var(--accent-cyan)] ring-1 ring-[var(--accent-cyan)]/40'
                  : 'surface-card hover:border-[var(--border-strong)]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${levelBadgeStyles[lvl]}`}>
                  {pickText(UI_TRANSLATIONS.levels[lvl].title, lang)}
                </span>
                {active && (
                  <span className="text-[11px] font-semibold text-[var(--accent-cyan)]">
                    {lang === 'ar' ? 'مفعّل' : lang === 'ku' ? 'چالاک' : 'Active'}
                  </span>
                )}
              </div>
              <p className="text-xs text-[var(--text-muted)] mt-2 leading-relaxed">
                {pickText(UI_TRANSLATIONS.levels[lvl].desc, lang)}
              </p>
            </button>
          );
        })}
      </div>

      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-4 flex items-center gap-3 text-xs text-[var(--text-muted)]">
        <ShieldCheck className="h-5 w-5 text-[var(--status-success)] shrink-0" aria-hidden="true" />
        <span>
          {lang === 'ar'
            ? 'جميع المختبرات قانونية ودفاعية ومعزولة تماماً في المتصفح.'
            : lang === 'ku'
              ? 'هەموو تاقیگەکان یاسایی و بەرگریکارانە و دابڕاون لە وێبگەڕدا.'
              : 'All labs are strictly defensive, legal, and client-sandboxed. No external targets are ever contacted.'}
        </span>
      </div>

      {/* Clean Lab Listing (Lab Name + Difficulty Distinction, no long descriptions) */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {CYBER_LABS.map((lab) => {
          const done = progress.completedLabs.includes(lab.id);
          return (
            <Link
              key={lab.id}
              to={`/lab/${lab.id}`}
              className="surface-card rounded-2xl p-6 flex flex-col justify-between gap-5 hover:border-[var(--border-accent)] transition-colors group"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className={`rounded-full border px-2.5 py-0.5 font-semibold ${levelBadgeStyles[progress.level]}`}>
                    {pickText(UI_TRANSLATIONS.levels[progress.level].title, lang)}
                  </span>
                  {done ? (
                    <span className="inline-flex items-center gap-1 text-[var(--status-success)] font-semibold">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Done
                    </span>
                  ) : (
                    <span className="text-[var(--accent-violet)] font-semibold">+{lab.xp} XP</span>
                  )}
                </div>
                <h2 className="font-display text-xl font-bold text-[var(--text-primary)] group-hover:text-[var(--accent-cyan)] transition-colors">
                  {pickText(lab.title, lang)}
                </h2>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-[var(--border-subtle)] text-xs font-semibold text-[var(--accent-cyan)]">
                <span>
                  {lang === 'ar' ? 'فتح المختبر' : lang === 'ku' ? 'تاقیگە بکەرەوە' : 'Launch Workbench'}
                </span>
                <ArrowRight className="h-4 w-4 rtl:rotate-180" />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
};
