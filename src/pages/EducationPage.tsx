import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, BookOpen, CheckCircle2, Clock, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BADGE_DEFINITIONS, EDUCATION_TOPICS } from '../data/educationData';
import { pickText } from '../i18n';
import { LevelSelector, ProgressBar } from '../components/ui/Common';
import { CertificateModal } from '../components/CertificateModal';

export function EducationPage() {
  const { t, language, skillLevel, progress, earnedBadges, certificateUnlocked } = useApp();
  const [category, setCategory] = useState<'all' | 'foundations' | 'defensive-ops' | 'appsec-crypto'>('all');
  const [certOpen, setCertOpen] = useState(false);

  const filteredTopics = EDUCATION_TOPICS.filter(
    (topic) => category === 'all' || topic.category === category
  );

  const completedAtCurrentLevel = EDUCATION_TOPICS.filter((topic) =>
    progress.completedLessons.includes(`${topic.id}:${skillLevel}`)
  ).length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div>
          <h1 className="text-3xl font-extrabold text-[#0B132B] dark:text-[#F4F6FC]">
            {t.education.title}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#475569] dark:text-[#A8B2C7]">
            {t.education.subtitle}
          </p>
        </div>

        {/* Gamification Summary */}
        <div className="grid grid-cols-3 gap-3">
          <div className="cz-card px-4 py-3 text-center">
            <div className="font-mono text-xl font-bold text-[#0891B2] dark:text-[#35D6F2]">
              {progress.xp}
            </div>
            <div className="text-[11px] text-[#475569] dark:text-[#A8B2C7]">{t.education.xpLabel}</div>
          </div>
          <div className="cz-card px-4 py-3 text-center">
            <div className="font-mono text-xl font-bold text-[#6D28D9] dark:text-[#C4B5FD]">
              {progress.completedLessons.length}
            </div>
            <div className="text-[11px] text-[#475569] dark:text-[#A8B2C7]">{t.education.completedLabel}</div>
          </div>
          <div className="cz-card px-4 py-3 text-center">
            <div className="font-mono text-xl font-bold text-emerald-600 dark:text-emerald-400">
              {earnedBadges.length}/{BADGE_DEFINITIONS.length}
            </div>
            <div className="text-[11px] text-[#475569] dark:text-[#A8B2C7]">{t.education.badgesLabel}</div>
          </div>
        </div>
      </div>

      {/* Level Selection */}
      <section className="mt-8 space-y-3">
        <h2 className="text-sm font-bold uppercase tracking-wider text-[#475569] dark:text-[#A8B2C7]">
          {t.controls.level}
        </h2>
        <LevelSelector />
      </section>

      {/* Progress & Certificate Bar */}
      <section className="mt-6 cz-card p-5">
        <div className="grid items-center gap-6 md:grid-cols-12">
          <div className="md:col-span-7">
            <ProgressBar
              value={completedAtCurrentLevel}
              max={EDUCATION_TOPICS.length}
              label={`${completedAtCurrentLevel} / ${EDUCATION_TOPICS.length} (${skillLevel})`}
            />
          </div>
          <div className="flex flex-wrap items-center justify-end gap-3 md:col-span-5">
            {certificateUnlocked ? (
              <button type="button" onClick={() => setCertOpen(true)} className="cz-btn-primary">
                <Award className="h-4 w-4" />
                {t.education.certificateBtn}
              </button>
            ) : (
              <span className="inline-flex items-center gap-2 rounded-xl border border-[#D2DCEB] px-3.5 py-2 text-xs text-[#475569] dark:border-[#23335E] dark:text-[#A8B2C7]">
                <Award className="h-4 w-4 opacity-60" />
                {t.education.certificateLocked}
              </span>
            )}
          </div>
        </div>

        {/* Earned Badges Strip */}
        <div className="mt-5 flex flex-wrap gap-2 border-t border-[#D2DCEB] pt-4 dark:border-[#23335E]">
          {BADGE_DEFINITIONS.map((badge) => {
            const unlocked = earnedBadges.includes(badge.id);
            return (
              <div
                key={badge.id}
                title={pickText(badge.description, language)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${
                  unlocked
                    ? 'border-[#35D6F2]/50 bg-[#35D6F2]/12 text-[#0891B2] dark:text-[#35D6F2]'
                    : 'border-[#D2DCEB] opacity-50 dark:border-[#23335E]'
                }`}
              >
                <Sparkles className="h-3 w-3" />
                <span>{pickText(badge.name, language)}</span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Topic Category Filters */}
      <div className="mt-8 flex flex-wrap gap-2">
        {[
          { id: 'all', label: 'All Topics (14)' },
          { id: 'foundations', label: 'Foundations & Safety' },
          { id: 'defensive-ops', label: 'SOC, DFIR & Risk' },
          { id: 'appsec-crypto', label: 'AppSec & Cryptography' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setCategory(tab.id as typeof category)}
            className={`min-h-[38px] rounded-xl px-4 text-xs font-semibold transition ${
              category === tab.id
                ? 'bg-[#0891B2] text-white dark:bg-[#35D6F2] dark:text-[#080D1B]'
                : 'border border-[#D2DCEB] bg-white text-[#475569] dark:border-[#23335E] dark:bg-[#111B35] dark:text-[#A8B2C7]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Topic Cards Grid */}
      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {filteredTopics.map((topic) => {
          const isCompleted = progress.completedLessons.includes(`${topic.id}:${skillLevel}`);
          return (
            <div key={topic.id} className="cz-card-interactive flex flex-col justify-between p-6">
              <div>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="inline-flex items-center gap-1 font-mono text-[#475569] dark:text-[#A8B2C7]">
                    <Clock className="h-3.5 w-3.5" />
                    {topic.estimatedMinutes} min
                  </span>
                  {isCompleted ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 font-semibold text-emerald-700 dark:text-emerald-300">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {t.education.completedBadge}
                    </span>
                  ) : (
                    <span className="font-mono text-[#6D28D9] dark:text-[#C4B5FD]">
                      +{topic.xpReward} XP
                    </span>
                  )}
                </div>

                <h3 className="mt-3 text-lg font-bold text-[#0B132B] dark:text-[#F4F6FC]">
                  {pickText(topic.title, language)}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#475569] dark:text-[#A8B2C7]">
                  {pickText(topic.shortDesc, language)}
                </p>
              </div>

              <Link
                to={`/education/${topic.id}`}
                className="cz-btn-secondary mt-5 w-full justify-center"
              >
                <BookOpen className="h-4 w-4" />
                {isCompleted ? t.education.continueLesson : t.education.startLesson}
              </Link>
            </div>
          );
        })}
      </div>

      <CertificateModal open={certOpen} onClose={() => setCertOpen(false)} />
    </div>
  );
}
