import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, ShieldCheck, BookOpen } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CYBER_LABS } from '../data/labsCatalog';
import { EDUCATION_TOPICS } from '../data/educationData';
import { UI_TRANSLATIONS, pickText } from '../i18n/translations';
import { EncryptionLab } from '../components/labs/EncryptionLab';
import { XssLab } from '../components/labs/XssLab';
import { NetworkLab } from '../components/labs/NetworkLab';
import { ForensicsLab } from '../components/labs/ForensicsLab';
import { IncidentResponseLab } from '../components/labs/IncidentResponseLab';
import { PhishingLab } from '../components/labs/PhishingLab';
import { SqlInjectionLab } from '../components/labs/SqlInjectionLab';
import { PasswordLab } from '../components/labs/PasswordLab';
import type { LearningLevel } from '../types/core';

const LAB_TO_ACADEMY_TOPIC: Record<string, string> = {
  'encryption-lab': 'encryption-cryptography',
  'xss-lab': 'web-app-security',
  'sqli-lab': 'web-app-security',
  'network-lab': 'network-security',
  'forensics-lab': 'digital-forensics',
  'ir-lab': 'incident-response',
  'phishing-lab': 'phishing-social-engineering',
  'password-lab': 'password-auth',
};

export const LabDetailPage: React.FC = () => {
  const { labId } = useParams<{ labId: string }>();
  const { lang, progress, setLearningLevel, completeLab } = useApp();

  const lab = CYBER_LABS.find((l) => l.id === labId);
  if (!lab) {
    return (
      <div className="mx-auto max-w-[900px] px-4 py-16 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold">Lab not found</h1>
        <Link to="/lab" className="btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm">
          <ArrowLeft className="h-4 w-4 rtl:rotate-180" /> Back to Cyber Lab
        </Link>
      </div>
    );
  }

  const theoryId = LAB_TO_ACADEMY_TOPIC[lab.id];
  const theoryTopic = theoryId ? EDUCATION_TOPICS.find((t) => t.id === theoryId) : null;
  const isCompleted = progress.completedLabs.includes(lab.id);
  const handleComplete = () => completeLab(lab.id, lab.xp);

  const renderWorkbench = () => {
    switch (lab.id) {
      case 'encryption-lab':
        return <EncryptionLab difficulty={progress.level} onComplete={handleComplete} />;
      case 'xss-lab':
        return <XssLab difficulty={progress.level} onComplete={handleComplete} />;
      case 'network-lab':
        return <NetworkLab difficulty={progress.level} onComplete={handleComplete} />;
      case 'forensics-lab':
        return <ForensicsLab difficulty={progress.level} onComplete={handleComplete} />;
      case 'ir-lab':
        return <IncidentResponseLab difficulty={progress.level} onComplete={handleComplete} />;
      case 'phishing-lab':
        return <PhishingLab difficulty={progress.level} onComplete={handleComplete} />;
      case 'sqli-lab':
        return <SqlInjectionLab difficulty={progress.level} onComplete={handleComplete} />;
      case 'password-lab':
        return <PasswordLab difficulty={progress.level} onComplete={handleComplete} />;
      default:
        return null;
    }
  };

  return (
    <div className="mx-auto max-w-[1040px] px-4 sm:px-6 py-10 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <Link to="/lab" className="inline-flex items-center gap-2 text-sm font-medium text-[var(--text-muted)] hover:text-[var(--accent-cyan)]">
            <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
            {pickText(UI_TRANSLATIONS.nav.lab, lang)}
          </Link>

          {theoryTopic && (
            <Link
              to={`/academy/${theoryTopic.id}`}
              className="btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs"
            >
              <BookOpen className="h-3.5 w-3.5 text-[var(--accent-cyan)]" />
              {lang === 'ar' ? 'افهم النظرية' : lang === 'ku' ? 'تیۆرییەکە تێبگە' : 'Understand the theory'}:{' '}
              {pickText(theoryTopic.title, lang)}
            </Link>
          )}
        </div>

        <div className="flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-1">
          {(['beginner', 'intermediate', 'advanced'] as LearningLevel[]).map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setLearningLevel(lvl)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                progress.level === lvl
                  ? 'bg-[var(--accent-cyan)] text-[#06101f]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              {pickText(UI_TRANSLATIONS.levels[lvl].title, lang)}
            </button>
          ))}
        </div>
      </div>

      <section className="surface-card rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-[var(--border-subtle)] pb-5">
          <div className="space-y-2">
            <div className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-violet)]">
              {pickText(UI_TRANSLATIONS.levels[progress.level].title, lang)} Lab
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
              {pickText(lab.title, lang)}
            </h1>
            <p className="text-sm text-[var(--text-muted)]">{pickText(lab.summary, lang)}</p>
          </div>
          {isCompleted ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--status-success)]/15 px-3 py-1.5 text-xs font-semibold text-[var(--status-success)] shrink-0">
              <CheckCircle2 className="h-4 w-4" /> Completed (+{lab.xp} XP)
            </span>
          ) : (
            <span className="rounded-full bg-[var(--accent-violet-soft)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-violet)] shrink-0">
              +{lab.xp} XP
            </span>
          )}
        </div>

        <div className="rounded-xl border border-[var(--border-accent)] bg-[var(--accent-cyan-soft)] p-3.5 text-xs sm:text-sm text-[var(--text-primary)]">
          <strong>{lang === 'ar' ? 'التعليمات:' : lang === 'ku' ? 'ڕێنمایی:' : 'Instructions:'}</strong>{' '}
          {pickText(lab.instructions, lang)}
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/60 p-3.5 flex items-start gap-2.5 text-xs text-[var(--text-muted)]">
          <ShieldCheck className="h-4 w-4 text-[var(--accent-cyan)] shrink-0 mt-0.5" />
          <span>{pickText(lab.safetyNote, lang)}</span>
        </div>

        {renderWorkbench()}
      </section>
    </div>
  );
};
