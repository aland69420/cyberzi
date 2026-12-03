import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, Terminal } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { EDUCATION_TOPICS } from '../data/educationData';
import { pickText } from '../i18n';
import { LevelSelector, ProgressBar, StatusNotice } from '../components/ui/Common';

export function LessonPlayerPage() {
  const { topicId } = useParams();
  const navigate = useNavigate();
  const { t, language, skillLevel, completeLesson, progress } = useApp();

  const topicIndex = EDUCATION_TOPICS.findIndex((item) => item.id === topicId);
  const topic = topicIndex >= 0 ? EDUCATION_TOPICS[topicIndex] : null;
  const nextTopic = topicIndex >= 0 && topicIndex + 1 < EDUCATION_TOPICS.length ? EDUCATION_TOPICS[topicIndex + 1] : null;

  const [stepIdx, setStepIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [checkedCorrect, setCheckedCorrect] = useState(false);
  const [attemptedWrong, setAttemptedWrong] = useState(false);

  if (!topic) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold">Lesson not found</h1>
        <Link to="/education" className="cz-btn-primary mt-6">
          Back to Education
        </Link>
      </div>
    );
  }

  const levelContent = topic.levels[skillLevel];
  const step = levelContent.steps[Math.min(stepIdx, levelContent.steps.length - 1)];
  const isLastStep = stepIdx >= levelContent.steps.length - 1;
  const alreadyCompleted = progress.completedLessons.includes(`${topic.id}:${skillLevel}`);

  const handleCheck = () => {
    if (selectedOption === null) return;
    if (selectedOption === step.question.correctIndex) {
      setCheckedCorrect(true);
      setAttemptedWrong(false);
    } else {
      setAttemptedWrong(true);
    }
  };

  const handleAdvance = () => {
    if (!isLastStep) {
      setStepIdx((prev) => prev + 1);
      setSelectedOption(null);
      setCheckedCorrect(false);
      setAttemptedWrong(false);
    } else {
      completeLesson(topic.id, skillLevel, topic.xpReward);
      navigate('/education');
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          to="/education"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0891B2] hover:underline dark:text-[#35D6F2]"
        >
          <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
          {t.nav.education}
        </Link>
        <LevelSelector compact />
      </div>

      <div className="mt-6 cz-card p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-xs font-mono uppercase tracking-wider text-[#6D28D9] dark:text-[#C4B5FD]">
              {skillLevel} Track • +{topic.xpReward} XP
            </span>
            <h1 className="mt-1 text-2xl font-extrabold text-[#0B132B] dark:text-[#F4F6FC]">
              {pickText(topic.title, language)}
            </h1>
          </div>
          {alreadyCompleted && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="h-4 w-4" />
              {t.education.completedBadge}
            </span>
          )}
        </div>

        <div className="mt-5">
          <ProgressBar
            value={stepIdx + (checkedCorrect ? 1 : 0)}
            max={levelContent.steps.length}
            label={`${t.education.stepOf} ${stepIdx + 1} / ${levelContent.steps.length}`}
          />
        </div>

        {/* Step Content */}
        <div className="mt-7 space-y-6">
          <div>
            <h2 className="text-lg font-bold text-[#0B132B] dark:text-[#F4F6FC]">
              {step.title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#475569] sm:text-base dark:text-[#A8B2C7]">
              {step.explanation}
            </p>
          </div>

          {step.diagramFlow && (
            <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-[#D2DCEB] bg-[#F8FAFC] p-4 dark:border-[#23335E] dark:bg-[#0B1328]">
              {step.diagramFlow.map((node, i) => (
                <div key={node} className="flex items-center gap-2">
                  <span className="rounded-lg border border-[#0891B2]/35 bg-[#0891B2]/10 px-3 py-1.5 font-mono text-xs font-semibold text-[#0891B2] dark:border-[#35D6F2]/35 dark:bg-[#35D6F2]/10 dark:text-[#35D6F2]">
                    {node}
                  </span>
                  {i < step.diagramFlow!.length - 1 && (
                    <ArrowRight className="h-4 w-4 text-[#475569] rtl:rotate-180 dark:text-[#A8B2C7]" />
                  )}
                </div>
              ))}
            </div>
          )}

          <StatusNotice variant="info" title="Practical Example">
            {step.practicalExample}
          </StatusNotice>

          {/* Interactive Knowledge Check */}
          <div className="rounded-2xl border border-[#D2DCEB] bg-[#F8FAFC] p-5 dark:border-[#23335E] dark:bg-[#0B1328]">
            <p className="text-sm font-bold text-[#0B132B] dark:text-[#F4F6FC]">
              {step.question.prompt}
            </p>
            <div className="mt-4 space-y-2.5">
              {step.question.options.map((opt, idx) => (
                <button
                  key={opt}
                  type="button"
                  disabled={checkedCorrect}
                  onClick={() => {
                    setSelectedOption(idx);
                    setAttemptedWrong(false);
                  }}
                  className={`w-full rounded-xl border p-3.5 text-start text-sm transition ${
                    selectedOption === idx
                      ? checkedCorrect && idx === step.question.correctIndex
                        ? 'border-emerald-500 bg-emerald-500/15 font-semibold'
                        : 'border-[#0891B2] bg-[#0891B2]/10 dark:border-[#35D6F2] dark:bg-[#35D6F2]/10'
                      : 'border-[#D2DCEB] bg-white hover:border-[#0891B2]/60 dark:border-[#23335E] dark:bg-[#111B35]'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>

            {attemptedWrong && (
              <p className="mt-3 text-xs font-semibold text-amber-600 dark:text-amber-400">
                {t.education.tryAgainFeedback}
              </p>
            )}

            {checkedCorrect && (
              <div className="mt-4">
                <StatusNotice variant="success" title={t.education.correctFeedback}>
                  {step.question.feedback}
                </StatusNotice>
              </div>
            )}

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              {!checkedCorrect ? (
                <button
                  type="button"
                  disabled={selectedOption === null}
                  onClick={handleCheck}
                  className="cz-btn-primary"
                >
                  {t.education.checkAnswer}
                </button>
              ) : (
                <button type="button" onClick={handleAdvance} className="cz-btn-primary">
                  {isLastStep ? t.education.finishLesson : t.education.nextStep}
                  <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                </button>
              )}

              {levelContent.recommendedLabId && (
                <Link to={`/lab/${levelContent.recommendedLabId}`} className="cz-btn-secondary">
                  <Terminal className="h-4 w-4" />
                  {t.education.recommendedLab}
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>

      {nextTopic && (
        <div className="mt-6 flex items-center justify-between rounded-2xl border border-[#D2DCEB] bg-white p-4 text-sm dark:border-[#23335E] dark:bg-[#111B35]">
          <span className="text-[#475569] dark:text-[#A8B2C7]">
            Next recommended module: <strong className="text-[#0B132B] dark:text-[#F4F6FC]">{pickText(nextTopic.title, language)}</strong>
          </span>
          <Link
            to={`/education/${nextTopic.id}`}
            onClick={() => {
              setStepIdx(0);
              setSelectedOption(null);
              setCheckedCorrect(false);
            }}
            className="font-semibold text-[#0891B2] hover:underline dark:text-[#35D6F2]"
          >
            Open →
          </Link>
        </div>
      )}
    </div>
  );
}
