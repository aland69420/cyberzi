import { useState } from 'react';
import { CheckCircle2, Crosshair, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CYBERZI_CHALLENGES, getDailyChallenge } from '../data/challengesData';
import { pickText } from '../i18n';
import { StatusNotice } from '../components/ui/Common';

export function ChallengesPage() {
  const { t, language, progress, completeChallenge } = useApp();
  const [selectedMap, setSelectedMap] = useState<Record<string, number>>({});
  const [feedbackMap, setFeedbackMap] = useState<Record<string, 'correct' | 'wrong'>>({});
  const daily = getDailyChallenge();

  const submitAnswer = (id: string, correctIndex: number, xpReward: number) => {
    const choice = selectedMap[id];
    if (choice === undefined) return;
    if (choice === correctIndex) {
      setFeedbackMap((prev) => ({ ...prev, [id]: 'correct' }));
      completeChallenge(id, xpReward);
    } else {
      setFeedbackMap((prev) => ({ ...prev, [id]: 'wrong' }));
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-[#0B132B] dark:text-[#F4F6FC]">
            {t.challenges.title}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#475569] dark:text-[#A8B2C7]">
            {t.challenges.subtitle}
          </p>
        </div>
        <div className="cz-card px-4 py-2.5 font-mono text-sm">
          Solved:{' '}
          <span className="font-bold text-[#0891B2] dark:text-[#35D6F2]">
            {progress.completedChallenges.length}/{CYBERZI_CHALLENGES.length}
          </span>
        </div>
      </div>

      {/* Daily Challenge Highlight */}
      <div className="mt-8 rounded-2xl border border-[#8965FF]/40 bg-gradient-to-r from-[#6D28D9]/10 to-[#0891B2]/10 p-5 dark:from-[#8965FF]/15 dark:to-[#35D6F2]/10">
        <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#6D28D9] dark:text-[#C4B5FD]">
          <Sparkles className="h-4 w-4" />
          <span>{t.challenges.dailyBanner}</span>
        </div>
        <div className="mt-1 text-lg font-bold text-[#0B132B] dark:text-[#F4F6FC]">
          {pickText(daily.title, language)} ({daily.category} • +{daily.xpReward} XP)
        </div>
      </div>

      {/* Challenge Cards */}
      <div className="mt-8 grid gap-6 md:grid-cols-2">
        {CYBERZI_CHALLENGES.map((ch) => {
          const isSolved = progress.completedChallenges.includes(ch.id);
          const status = feedbackMap[ch.id];

          return (
            <article key={ch.id} className="cz-card flex flex-col justify-between p-6">
              <div>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="rounded-md bg-[#0891B2]/12 px-2.5 py-0.5 font-semibold text-[#0891B2] dark:bg-[#35D6F2]/15 dark:text-[#35D6F2]">
                    {ch.category} • {ch.difficulty}
                  </span>
                  {isSolved ? (
                    <span className="inline-flex items-center gap-1 font-semibold text-emerald-600 dark:text-emerald-400">
                      <CheckCircle2 className="h-4 w-4" />
                      {t.challenges.solved}
                    </span>
                  ) : (
                    <span className="font-mono text-[#6D28D9] dark:text-[#C4B5FD]">+{ch.xpReward} XP</span>
                  )}
                </div>

                <h2 className="mt-3 text-lg font-bold text-[#0B132B] dark:text-[#F4F6FC]">
                  {pickText(ch.title, language)}
                </h2>
                <p className="mt-1.5 text-sm text-[#475569] dark:text-[#A8B2C7]">
                  {pickText(ch.prompt, language)}
                </p>

                <pre className="mt-3 overflow-x-auto rounded-xl border border-[#D2DCEB] bg-[#0B1328] p-3.5 font-mono text-xs text-[#E2E8F0] dark:border-[#23335E]">
                  {ch.artifact}
                </pre>

                <div className="mt-4 space-y-2">
                  {ch.options.map((opt, idx) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => {
                        setSelectedMap((prev) => ({ ...prev, [ch.id]: idx }));
                        setFeedbackMap((prev) => {
                          const next = { ...prev };
                          delete next[ch.id];
                          return next;
                        });
                      }}
                      className={`w-full rounded-xl border p-3 text-start text-xs leading-relaxed transition sm:text-sm ${
                        selectedMap[ch.id] === idx
                          ? 'border-[#0891B2] bg-[#0891B2]/10 font-medium dark:border-[#35D6F2] dark:bg-[#35D6F2]/10'
                          : 'border-[#D2DCEB] bg-white hover:border-[#0891B2]/50 dark:border-[#23335E] dark:bg-[#0B1328]'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-5 space-y-3">
                {status === 'correct' && (
                  <StatusNotice variant="success" title={t.education.correctFeedback}>
                    {pickText(ch.explanation, language)}
                  </StatusNotice>
                )}
                {status === 'wrong' && (
                  <StatusNotice variant="warning" title="Try again">
                    {t.education.tryAgainFeedback}
                  </StatusNotice>
                )}
                <button
                  type="button"
                  disabled={selectedMap[ch.id] === undefined}
                  onClick={() => submitAnswer(ch.id, ch.correctIndex, ch.xpReward)}
                  className="cz-btn-primary w-full"
                >
                  <Crosshair className="h-4 w-4" />
                  {t.challenges.submit}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
