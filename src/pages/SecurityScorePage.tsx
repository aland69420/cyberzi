import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Gauge, RotateCcw, ShieldAlert } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SECURITY_SCORE_QUESTIONS } from '../data/securityScoreData';
import { pickText } from '../i18n';
import { ProgressBar, StatusNotice } from '../components/ui/Common';

export function SecurityScorePage() {
  const { t, language, saveSecurityScore } = useApp();
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  const answeredCount = Object.keys(answers).length;
  const totalQuestions = SECURITY_SCORE_QUESTIONS.length;
  const allAnswered = answeredCount === totalQuestions;

  const computeResults = () => {
    let total = 0;
    const strengths: string[] = [];
    const improvements: Array<{ text: string; path?: string; label?: string }> = [];

    for (const q of SECURITY_SCORE_QUESTIONS) {
      const idx = answers[q.id];
      if (idx === undefined) continue;
      const opt = q.options[idx];
      total += opt.points;
      if (opt.strengthHint) strengths.push(pickText(opt.strengthHint, language));
      if (opt.improveHint) {
        improvements.push({
          text: pickText(opt.improveHint, language),
          path: opt.recommendedPath,
          label: opt.recommendedLabel,
        });
      }
    }

    let level = 'Needs Immediate Hardening';
    if (total >= 85) level = 'Strong Digital Hygiene';
    else if (total >= 65) level = 'Solid Foundation with Gaps';
    else if (total >= 45) level = 'Moderate Exposure';

    return { total, level, strengths, improvements };
  };

  const handleCalculate = () => {
    if (!allAnswered) return;
    const { total } = computeResults();
    saveSecurityScore(total);
    setSubmitted(true);
  };

  const results = submitted ? computeResults() : null;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-extrabold text-[#0B132B] dark:text-[#F4F6FC]">
        {t.securityScore.title}
      </h1>
      <p className="mt-2 text-sm text-[#475569] dark:text-[#A8B2C7]">
        {t.securityScore.subtitle}
      </p>

      <div className="mt-5">
        <StatusNotice variant="warning" title="Educational Self-Assessment Only">
          This assessment evaluates general habits locally in your browser. It is not a formal security audit and never collects passwords, PINs, or recovery codes.
        </StatusNotice>
      </div>

      {!results ? (
        <div className="mt-8 space-y-6">
          <div className="cz-card p-5">
            <ProgressBar
              value={answeredCount}
              max={totalQuestions}
              label={`Answered ${answeredCount} of ${totalQuestions}`}
            />
          </div>

          {SECURITY_SCORE_QUESTIONS.map((q, qIdx) => (
            <div key={q.id} className="cz-card p-6">
              <div className="text-xs font-mono uppercase tracking-wider text-[#0891B2] dark:text-[#35D6F2]">
                {qIdx + 1}. {pickText(q.category, language)}
              </div>
              <h2 className="mt-1.5 text-base font-bold text-[#0B132B] dark:text-[#F4F6FC]">
                {pickText(q.prompt, language)}
              </h2>
              <div className="mt-4 space-y-2.5">
                {q.options.map((opt, optIdx) => (
                  <button
                    key={opt.label.en}
                    type="button"
                    onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                    className={`w-full rounded-xl border p-3.5 text-start text-sm transition ${
                      answers[q.id] === optIdx
                        ? 'border-[#0891B2] bg-[#0891B2]/10 font-semibold dark:border-[#35D6F2] dark:bg-[#35D6F2]/10'
                        : 'border-[#D2DCEB] bg-white hover:border-[#0891B2]/50 dark:border-[#23335E] dark:bg-[#0B1328]'
                    }`}
                  >
                    {pickText(opt.label, language)}
                  </button>
                ))}
              </div>
            </div>
          ))}

          <div className="flex justify-end">
            <button
              type="button"
              disabled={!allAnswered}
              onClick={handleCalculate}
              className="cz-btn-primary"
            >
              <Gauge className="h-4 w-4" />
              {t.securityScore.calculateBtn}
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-8 space-y-6">
          <div className="cz-card p-8 text-center">
            <div className="mx-auto inline-flex h-28 w-28 flex-col items-center justify-center rounded-full border-4 border-[#0891B2] bg-[#0891B2]/10 dark:border-[#35D6F2] dark:bg-[#35D6F2]/10">
              <span className="font-mono text-3xl font-extrabold text-[#0891B2] dark:text-[#35D6F2]">
                {results.total}
              </span>
              <span className="text-xs text-[#475569] dark:text-[#A8B2C7]">/ 100</span>
            </div>
            <h2 className="mt-4 text-2xl font-extrabold text-[#0B132B] dark:text-[#F4F6FC]">
              {results.level}
            </h2>
            <p className="mt-2 text-sm text-[#475569] dark:text-[#A8B2C7]">
              Personal habit snapshot (+40 XP earned for completing self-audit).
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div className="cz-card p-6">
              <h3 className="flex items-center gap-2 text-base font-bold text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 className="h-5 w-5" />
                Strengths
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#475569] dark:text-[#A8B2C7]">
                {results.strengths.length === 0 ? (
                  <li>You are starting fresh—small changes below will quickly raise your resilience.</li>
                ) : (
                  results.strengths.map((s) => <li key={s}>• {s}</li>)
                )}
              </ul>
            </div>

            <div className="cz-card p-6">
              <h3 className="flex items-center gap-2 text-base font-bold text-amber-700 dark:text-amber-300">
                <ShieldAlert className="h-5 w-5" />
                Areas to Improve & Recommended Labs
              </h3>
              <ul className="mt-4 space-y-3 text-sm text-[#475569] dark:text-[#A8B2C7]">
                {results.improvements.length === 0 ? (
                  <li>Great consistency across all 10 habit categories—keep software updated and test Cyber Lab!</li>
                ) : (
                  results.improvements.map((item) => (
                    <li key={item.text} className="space-y-1">
                      <div>• {item.text}</div>
                      {item.path && (
                        <Link
                          to={item.path}
                          className="inline-block text-xs font-semibold text-[#0891B2] hover:underline dark:text-[#35D6F2]"
                        >
                          Recommended: {item.label} →
                        </Link>
                      )}
                    </li>
                  ))
                )}
              </ul>
            </div>
          </div>

          <div className="flex justify-center">
            <button
              type="button"
              onClick={() => {
                setAnswers({});
                setSubmitted(false);
              }}
              className="cz-btn-secondary"
            >
              <RotateCcw className="h-4 w-4" />
              {t.securityScore.retakeBtn}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
