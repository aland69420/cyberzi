import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, AlertTriangle, ArrowRight, RotateCcw } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SECURITY_SCORE_QUESTIONS } from '../data/challengesAndScoreData';
import { EDUCATION_TOPICS } from '../data/educationData';
import { CYBER_LABS } from '../data/labsCatalog';
import { UI_TRANSLATIONS, pickText } from '../i18n/translations';

export const SecurityScorePage: React.FC = () => {
  const { lang, saveSecurityScore } = useApp();
  const [selected, setSelected] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  const allAnswered = Object.keys(selected).length === SECURITY_SCORE_QUESTIONS.length;

  const result = useMemo(() => {
    if (!submitted) return null;
    let total = 0;
    const strengths: string[] = [];
    const improvements: { area: string; recId: string; labId: string }[] = [];

    for (const q of SECURITY_SCORE_QUESTIONS) {
      const idx = selected[q.id] ?? 0;
      const pts = q.options[idx]?.points ?? 0;
      total += pts;
      const areaTitle = pickText(q.area, lang);
      if (pts >= q.weight * 0.8) {
        strengths.push(areaTitle);
      } else {
        improvements.push({ area: areaTitle, recId: q.recommendationId, labId: q.recommendedLabId });
      }
    }

    const score = Math.min(100, Math.round(total));
    const tier =
      score >= 85
        ? { en: 'Strong Digital Posture', ar: 'وضعية رقمية قوية', ku: 'ئاستی پاراستنی بەهێز' }
        : score >= 60
          ? { en: 'Moderate — Room to Harden', ar: 'متوسط — يحتاج تعزيزاً', ku: 'مامناوەند — پێویستی بە بەهێزکردنە' }
          : { en: 'At Risk — Priority Actions Needed', ar: 'معرض للخطر — يتطلب إجراءات فورية', ku: 'لە مەترسیدایە — هەنگاوی خێرا پێویستە' };

    return { score, tier, strengths, improvements };
  }, [submitted, selected, lang]);

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!allAnswered) return;
    setSubmitted(true);
    let total = 0;
    for (const q of SECURITY_SCORE_QUESTIONS) {
      total += q.options[selected[q.id] ?? 0]?.points ?? 0;
    }
    const clamped = Math.min(100, Math.round(total));
    const tierLabel = clamped >= 85 ? 'Strong' : clamped >= 60 ? 'Moderate' : 'Needs Improvement';
    saveSecurityScore(clamped, tierLabel);
  };

  return (
    <div className="mx-auto max-w-[920px] px-4 sm:px-6 py-10 space-y-8">
      <div className="space-y-3">
        <span className="inline-flex items-center gap-2 rounded-full border border-[var(--border-accent)] bg-[var(--accent-cyan-soft)] px-3 py-1 text-xs font-semibold text-[var(--accent-cyan)]">
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
          {pickText(UI_TRANSLATIONS.nav.securityScore, lang)}
        </span>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[var(--text-primary)]">
          {lang === 'ar'
            ? 'مؤشر الأمان الرقمي الشخصي'
            : lang === 'ku'
              ? 'نمرەی ئاسایشی دیجیتاڵی کەسی'
              : 'Personal Digital Security Score'}
        </h1>
        <p className="text-[var(--text-muted)]">
          {lang === 'ar'
            ? 'تقييم ذاتي تعليمي من 100 نقطة لعاداتك الرقمية. هذا التقييم توعوي وليس تدقيقاً أمنياً مهنياً.'
            : lang === 'ku'
              ? 'هەڵسەنگاندنێکی فێرکاری لە ١٠٠ خاڵ بۆ خووە دیجیتاڵییەکانت. ئەمە پشکنینێکی فێرکارییە نەک پشکنینی پیشەیی.'
              : 'An educational self-assessment out of 100 evaluating everyday security habits. This is educational guidance, not a formal security audit.'}
        </p>

        <div className="rounded-xl border border-[var(--status-warning)]/40 bg-[var(--status-warning)]/10 p-4 flex items-start gap-3 text-sm">
          <AlertTriangle className="h-5 w-5 text-[var(--status-warning)] shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            {lang === 'ar'
              ? 'تنبيه الخصوصية: لا تُدخل أبداً كلمات مرور أو رموز استرداد أو أي بيانات حساسة حقيقية هنا.'
              : lang === 'ku'
                ? 'ئاگاداری تایبەتمەندی: هەرگیز وشەی نهێنی ڕاستەقینە یان کۆدی گەڕاندنەوە لێرە مەنووسە.'
                : 'Privacy notice: Never enter real passwords, recovery codes, or personal secrets anywhere on this form.'}
          </span>
        </div>
      </div>

      {!result ? (
        <form onSubmit={handleCalculate} className="space-y-5">
          {SECURITY_SCORE_QUESTIONS.map((q, qIdx) => (
            <fieldset key={q.id} className="surface-card rounded-2xl p-5 sm:p-6 space-y-3">
              <legend className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-cyan)]">
                {qIdx + 1}. {pickText(q.area, lang)} ({q.weight} pts)
              </legend>
              <p className="font-medium text-[var(--text-primary)]">{pickText(q.question, lang)}</p>
              <div className="space-y-2 pt-1">
                {q.options.map((opt, oIdx) => (
                  <label
                    key={oIdx}
                    className={`flex items-start gap-3 rounded-xl border p-3.5 cursor-pointer transition-colors ${
                      selected[q.id] === oIdx
                        ? 'border-[var(--accent-cyan)] bg-[var(--accent-cyan-soft)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)]/40 hover:border-[var(--border-strong)]'
                    }`}
                  >
                    <input
                      type="radio"
                      name={q.id}
                      checked={selected[q.id] === oIdx}
                      onChange={() => setSelected((prev) => ({ ...prev, [q.id]: oIdx }))}
                      className="mt-1 accent-[var(--accent-cyan)]"
                    />
                    <span className="text-sm text-[var(--text-primary)]">{pickText(opt.label, lang)}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          ))}

          <div className="flex items-center justify-between gap-4">
            <span className="text-xs text-[var(--text-muted)]">
              {Object.keys(selected).length} / {SECURITY_SCORE_QUESTIONS.length}{' '}
              {lang === 'ar' ? 'أسئلة مجابة' : lang === 'ku' ? 'پرسیار وەڵامدراونەتەوە' : 'answered'}
            </span>
            <button
              type="submit"
              disabled={!allAnswered}
              className="btn-primary rounded-xl px-6 py-3 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {lang === 'ar' ? 'احسب نتيجتي' : lang === 'ku' ? 'نمرەکەم هەژمار بکە' : 'Calculate My Score'}
            </button>
          </div>
        </form>
      ) : (
        <div className="surface-card rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-6">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-cyan)]">
                {lang === 'ar' ? 'تقييمك' : lang === 'ku' ? 'هەڵسەنگاندنت' : 'Assessment Result'}
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)] mt-1">
                {pickText(result.tier, lang)}
              </h2>
            </div>
            <div className="rounded-2xl border border-[var(--border-accent)] bg-[var(--accent-cyan-soft)] px-6 py-4 text-center">
              <div className="font-display text-4xl font-bold text-[var(--accent-cyan)]">{result.score}</div>
              <div className="text-xs text-[var(--text-muted)]">/ 100</div>
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div className="surface-elevated rounded-xl p-5 space-y-2.5">
              <h3 className="font-display text-base font-bold text-[var(--status-success)]">
                {lang === 'ar' ? 'نقاط القوة' : lang === 'ku' ? 'خاڵە بەهێزەکان' : 'Strengths'}
              </h3>
              {result.strengths.length > 0 ? (
                <ul className="space-y-1.5 text-sm text-[var(--text-secondary)] list-disc ps-5">
                  {result.strengths.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-[var(--text-muted)]">
                  {lang === 'ar' ? 'ابدأ بالتحسينات المقترحة أدناه.' : lang === 'ku' ? 'لە چاکسازییەکانی خوارەوە دەست پێ بکە.' : 'Start with the high-impact quick wins on the right.'}
                </p>
              )}
            </div>

            <div className="surface-elevated rounded-xl p-5 space-y-2.5">
              <h3 className="font-display text-base font-bold text-[var(--status-warning)]">
                {lang === 'ar' ? 'مجالات التحسين' : lang === 'ku' ? 'بوارەکانی باشترکردن' : 'Areas to Improve'}
              </h3>
              {result.improvements.length > 0 ? (
                <ul className="space-y-2.5 text-sm">
                  {result.improvements.map((imp) => {
                    const recTopic = EDUCATION_TOPICS.find((t) => t.id === imp.recId);
                    const recLab = CYBER_LABS.find((l) => l.id === imp.labId);
                    return (
                      <li key={imp.area} className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[var(--text-secondary)]">{imp.area}</span>
                        <div className="flex items-center gap-2 shrink-0">
                          {recTopic && (
                            <Link
                              to={`/academy/${recTopic.id}`}
                              className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-cyan)] hover:underline"
                            >
                              {lang === 'ar' ? 'درس' : lang === 'ku' ? 'وانە' : 'Academy'}
                              <ArrowRight className="h-3 w-3 rtl:rotate-180" />
                            </Link>
                          )}
                          {recLab && (
                            <Link
                              to={`/lab/${recLab.id}`}
                              className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-violet)] hover:underline"
                            >
                              {lang === 'ar' ? 'مختبر' : lang === 'ku' ? 'تاقیگە' : 'Lab'}
                              <ArrowRight className="h-3 w-3 rtl:rotate-180" />
                            </Link>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="text-sm text-[var(--text-muted)]">
                  {lang === 'ar' ? 'ممتاز! حافظ على هذه العادات واختبر نفسك في المختبرات.' : lang === 'ku' ? 'زۆر باشە! بەردەوام بە و تاقیگەکان تاقی بکەرەوە.' : 'Great baseline habits! Keep practicing in Cyber Lab.'}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setSubmitted(false);
                setSelected({});
              }}
              className="btn-secondary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm"
            >
              <RotateCcw className="h-4 w-4" />
              {pickText(UI_TRANSLATIONS.controls.reset, lang)}
            </button>
            <Link to="/lab" className="btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm">
              {pickText(UI_TRANSLATIONS.nav.lab, lang)}
              <ArrowRight className="h-4 w-4 rtl:rotate-180" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};
