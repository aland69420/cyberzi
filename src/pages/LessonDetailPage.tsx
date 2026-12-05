import React, { useMemo, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, ShieldAlert, FlaskConical } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { EDUCATION_TOPICS } from '../data/educationData';
import { UI_TRANSLATIONS, pickText } from '../i18n/translations';
import type { LearningLevel } from '../types/core';

export const LessonDetailPage: React.FC = () => {
  const { topicId } = useParams<{ topicId: string }>();
  const { lang, progress, setLearningLevel, completeLesson } = useApp();

  const topicIndex = EDUCATION_TOPICS.findIndex((t) => t.id === topicId);
  const topic = topicIndex >= 0 ? EDUCATION_TOPICS[topicIndex] : null;
  const nextTopic = topicIndex >= 0 && topicIndex + 1 < EDUCATION_TOPICS.length ? EDUCATION_TOPICS[topicIndex + 1] : null;

  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const levelModule = useMemo(() => (topic ? topic.levels[progress.level] : null), [topic, progress.level]);

  if (!topic || !levelModule) {
    return (
      <div className="mx-auto max-w-[900px] px-4 py-16 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold">Lesson not found</h1>
        <Link to="/academy" className="btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm">
          <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
          {pickText(UI_TRANSLATIONS.controls.back, lang)}
        </Link>
      </div>
    );
  }

  const isCorrect = selectedOption === levelModule.check.correctIndex;
  const alreadyCompleted = progress.completedLessons.includes(topic.id);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedOption === null) return;
    setSubmitted(true);
    if (selectedOption === levelModule.check.correctIndex) {
      completeLesson(topic.id, 100, topic.xp);
    }
  };

  return (
    <div className="mx-auto max-w-[920px] px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/academy"
          className="inline-flex items-center gap-2 text-sm font-medium text-[var(--text-muted)] hover:text-[var(--accent-cyan)]"
        >
          <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
          {pickText(UI_TRANSLATIONS.nav.academy, lang)}
        </Link>

        <div className="flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-1">
          {(['beginner', 'intermediate', 'advanced'] as LearningLevel[]).map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => {
                setLearningLevel(lvl);
                setSelectedOption(null);
                setSubmitted(false);
              }}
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

      <article className="surface-card rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="space-y-2 border-b border-[var(--border-subtle)] pb-5">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-mono rounded-md bg-[var(--bg-elevated)] px-2 py-0.5 text-[var(--accent-cyan)]">
              Module {String(topic.order).padStart(2, '0')}
            </span>
            <span className="rounded-md bg-[var(--accent-violet-soft)] px-2 py-0.5 font-semibold text-[var(--accent-violet)]">
              {pickText(UI_TRANSLATIONS.levels[progress.level].title, lang)}
            </span>
            {alreadyCompleted && (
              <span className="inline-flex items-center gap-1 text-[var(--status-success)] font-semibold">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {lang === 'ar' ? 'مكتمل' : lang === 'ku' ? 'تەواوبوو' : 'Completed'}
              </span>
            )}
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
            {pickText(topic.title, lang)}
          </h1>
          <p className="text-[var(--text-muted)]">{pickText(levelModule.summary, lang)}</p>
        </div>

        {/* Learning Objectives (Master Prompt Section 6) */}
        <div className="rounded-xl border border-[var(--border-accent)] bg-[var(--accent-cyan-soft)] p-4 sm:p-5 space-y-2.5">
          <div className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-cyan)]">
            {lang === 'ar'
              ? 'أهداف التعلّم لهذا المستوى'
              : lang === 'ku'
                ? 'ئامانجەکانی فێربوون بۆ ئەم ئاستە'
                : 'Learning Objectives'}
          </div>
          <ul className="space-y-1.5 text-xs sm:text-sm text-[var(--text-primary)] list-disc ps-5">
            {levelModule.steps.map((st, idx) => (
              <li key={idx}>{pickText(st.heading, lang).replace(/^\d+\.\s*/, '')}</li>
            ))}
            <li>
              {lang === 'ar'
                ? 'تطبيق التوجيه المهني والتحقق من الاستيعاب عبر الاختبار التفاعلي'
                : lang === 'ku'
                  ? 'جێبەجێکردنی ڕێنمایی پیشەیی و پشکنینی تێگەیشتن'
                  : 'Apply operational guidance and verify mastery with the knowledge check'}
            </li>
          </ul>
        </div>

        {/* Interactive steps */}
        <div className="space-y-5">
          {levelModule.steps.map((step, idx) => (
            <div key={idx} className="surface-elevated rounded-xl p-5 space-y-2.5">
              <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">{pickText(step.heading, lang)}</h2>
              <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">{pickText(step.body, lang)}</p>
              {step.codeOrDiagram && (
                <pre className="mt-2 overflow-x-auto rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-3 text-xs text-[var(--accent-cyan)]">
                  <code>{step.codeOrDiagram}</code>
                </pre>
              )}
            </div>
          ))}
        </div>

        {/* Distinct Professional Guidance Box */}
        <div className="rounded-xl border border-[var(--accent-violet)]/35 bg-[var(--accent-violet-soft)] p-4 flex items-start gap-3">
          <ShieldAlert className="h-5 w-5 text-[var(--accent-violet)] shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-1">
            <div className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-violet)]">
              {lang === 'ar' ? 'التوجيه المهني' : lang === 'ku' ? 'ڕێنمایی پیشەیی' : 'Professional Guidance'}
            </div>
            <p className="text-sm text-[var(--text-primary)] leading-relaxed">
              {pickText(levelModule.professionalGuidance, lang)}
            </p>
          </div>
        </div>

        {/* Knowledge Check */}
        <form onSubmit={handleSubmit} className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/50 p-5 sm:p-6 space-y-4">
          <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
            {lang === 'ar' ? 'تحقق من فهمك' : lang === 'ku' ? 'تاقیکردنەوەی تێگەیشتن' : 'Knowledge Check'}
          </h2>
          <p className="text-sm sm:text-base font-medium text-[var(--text-primary)]">
            {pickText(levelModule.check.question, lang)}
          </p>

          <div className="space-y-2.5">
            {levelModule.check.options.map((opt, idx) => (
              <label
                key={idx}
                className={`flex items-start gap-3 rounded-xl border p-3.5 cursor-pointer transition-colors ${
                  selectedOption === idx
                    ? 'border-[var(--accent-cyan)] bg-[var(--accent-cyan-soft)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-secondary)] hover:border-[var(--border-strong)]'
                }`}
              >
                <input
                  type="radio"
                  name="knowledge-check"
                  checked={selectedOption === idx}
                  onChange={() => {
                    setSelectedOption(idx);
                    setSubmitted(false);
                  }}
                  className="mt-1 accent-[var(--accent-cyan)]"
                />
                <span className="text-sm text-[var(--text-primary)]">{pickText(opt, lang)}</span>
              </label>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={selectedOption === null}
              className="btn-primary rounded-xl px-5 py-2.5 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {pickText(UI_TRANSLATIONS.controls.submit, lang)}
            </button>

            {levelModule.recommendedLabId && (
              <Link
                to={`/lab/${levelModule.recommendedLabId}`}
                className="btn-secondary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm"
              >
                <FlaskConical className="h-4 w-4 text-[var(--accent-cyan)]" />
                {lang === 'ar'
                  ? 'تطبيق هذا الموضوع في المختبر السيبراني'
                  : lang === 'ku'
                    ? 'ئەم بابەتە لە تاقیگەی سایبەریدا تاقی بکەرەوە'
                    : 'Practice this topic in Cyber Lab'}
              </Link>
            )}
          </div>

          {submitted && (
            <div
              role="status"
              className={`rounded-xl border p-4 text-sm ${
                isCorrect
                  ? 'border-[var(--status-success)]/50 bg-[var(--status-success)]/10 text-[var(--text-primary)]'
                  : 'border-[var(--status-danger)]/50 bg-[var(--status-danger)]/10 text-[var(--text-primary)]'
              }`}
            >
              {isCorrect ? (
                <p>
                  <strong>{lang === 'ar' ? 'إجابة صحيحة!' : lang === 'ku' ? 'وەڵامی دروست!' : 'Correct!'}</strong>{' '}
                  {pickText(levelModule.check.feedback, lang)} (+{topic.xp} XP)
                </p>
              ) : (
                <p>
                  {lang === 'ar'
                    ? 'ليست الإجابة الأدق — أعد قراءة الخطوة أعلاه وحاول مرة أخرى.'
                    : lang === 'ku'
                      ? 'وەڵامەکە ورد نییە — هەنگاوەکەی سەرەوە بخوێنەرەوە و دووبارە هەوڵبدە.'
                      : 'Not quite — review the guidance above and try another option.'}
                </p>
              )}
            </div>
          )}
        </form>
      </article>

      {nextTopic && (
        <div className="flex justify-end">
          <Link
            to={`/academy/${nextTopic.id}`}
            onClick={() => {
              setSelectedOption(null);
              setSubmitted(false);
            }}
            className="btn-secondary inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm"
          >
            <span>
              {lang === 'ar' ? 'الدرس التالي:' : lang === 'ku' ? 'وانەی دواتر:' : 'Next Lesson:'} {pickText(nextTopic.title, lang)}
            </span>
            <ArrowRight className="h-4 w-4 rtl:rotate-180" />
          </Link>
        </div>
      )}
    </div>
  );
};
