import React, { useMemo, useState } from 'react';
import { ShieldAlert, RotateCcw, CheckCircle2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { LearningLevel } from '../../types/core';

interface Props {
  difficulty: LearningLevel;
  onComplete: () => void;
}

interface IrStage {
  phase: string;
  prompt: string;
  options: { label: string; score: number; consequence: string }[];
  minLevel?: LearningLevel;
}

const IR_STAGES: IrStage[] = [
  {
    phase: '1. Triage & Prioritization',
    prompt:
      'EDR triggers a High-Severity alert: Workstation `OPS-WS-12` executed an unsigned binary and began scanning internal port 445 (SMB). First action?',
    options: [
      {
        label: 'Validate alert telemetry, check user identity, and confirm whether host is actively spreading laterally',
        score: 25,
        consequence: 'Confirmed active lateral SMB probing by compromised service script.',
      },
      {
        label: 'Close the ticket as a false positive to save time',
        score: 0,
        consequence: 'Lateral movement continued unchecked into two adjacent subnets.',
      },
      {
        label: 'Email the whole company asking who ran the binary',
        score: 5,
        consequence: 'Delayed response and alerted any insider/adversary watching email.',
      },
    ],
  },
  {
    phase: '2. Containment',
    prompt: 'You confirmed active lateral probing from `OPS-WS-12` using user `k.hassan`. Choose your containment step:',
    options: [
      {
        label: 'Network-isolate OPS-WS-12 via EDR AND revoke k.hassan active sessions while keeping memory intact',
        score: 25,
        consequence: 'Contained spread immediately while preserving volatile evidence.',
      },
      {
        label: 'Wipe and reimage OPS-WS-12 immediately before collecting logs',
        score: 10,
        consequence: 'Stopped host activity, but destroyed forensic clues and left stolen token active.',
      },
      {
        label: 'Shut down all enterprise database servers',
        score: 5,
        consequence: 'Caused severe business outage unnecessarily.',
      },
    ],
  },
  {
    phase: '3. Investigation & Eradication',
    prompt:
      'Forensics reveals a scheduled task (`UpdaterSvc`) created by a macro invoice and an unused VPN fallback account. Next step before recovery?',
    options: [
      {
        label: 'Remove persistence task, block macro execution, rotate compromised credentials, and disable legacy VPN account',
        score: 25,
        consequence: 'Entry vector and persistence eradicated cleanly.',
      },
      {
        label: 'Restore backups immediately without removing the scheduled task',
        score: 0,
        consequence: 'Scheduled task re-triggered within 15 minutes of restore.',
      },
      {
        label: 'Only rename the binary on disk',
        score: 5,
        consequence: 'Task still pointed to restored artifacts.',
      },
    ],
  },
  {
    phase: '4. Recovery & Post-Incident Documentation',
    prompt: 'Eradication is verified. How do you complete recovery and post-incident review?',
    options: [
      {
        label: 'Restore from verified clean backup, monitor heightened alerts for 72h, and publish root-cause lessons',
        score: 25,
        consequence: 'Safe return to production with durable control improvements.',
      },
      {
        label: 'Skip monitoring and delete incident notes',
        score: 0,
        consequence: 'Repeated gaps remain undocumented.',
      },
      {
        label: 'Reconnect host directly without password/token rotation',
        score: 5,
        consequence: 'Residual access risk remained.',
      },
    ],
  },
  {
    phase: '5. Advanced Governance & Scope Notification',
    minLevel: 'advanced',
    prompt:
      'Audit reveals `k.hassan` also accessed a shared cloud bucket holding partner invoices (no customer DB access). What is the most defensible escalation?',
    options: [
      {
        label: 'Preserve bucket access logs, quantify exact accessed object keys, and brief Legal/Privacy with confirmed facts only',
        score: 25,
        consequence: 'Accurate evidence-based legal briefing without premature speculation.',
      },
      {
        label: 'Announce publicly that all customer databases were breached',
        score: 0,
        consequence: 'Contradicted zero-query DB logs and caused avoidable panic.',
      },
      {
        label: 'Delete the cloud access logs to avoid paperwork',
        score: 0,
        consequence: 'Destroyed regulatory audit trail and violated compliance.',
      },
    ],
  },
];

export const IncidentResponseLab: React.FC<Props> = ({ difficulty, onComplete }) => {
  const { lang } = useApp();
  const t = (en: string, ar: string, ku: string) => (lang === 'ar' ? ar : lang === 'ku' ? ku : en);

  const stages = useMemo(() => {
    const rank: Record<LearningLevel, number> = { beginner: 0, intermediate: 1, advanced: 2 };
    return IR_STAGES.filter((s) => rank[difficulty] >= rank[s.minLevel || 'beginner']);
  }, [difficulty]);

  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState<number[]>([]);
  const [totalScore, setTotalScore] = useState(0);

  const maxScore = stages.length * 25;
  const finished = step >= stages.length;
  const current = stages[step];

  const handleChoose = (idx: number) => {
    const opt = current.options[idx];
    const nextScore = totalScore + opt.score;
    setPicked((prev) => [...prev, idx]);
    setTotalScore(nextScore);
    if (step + 1 >= stages.length && nextScore >= Math.round(maxScore * 0.7)) {
      onComplete();
    }
    setStep((s) => s + 1);
  };

  return (
    <div className="space-y-6">
      {difficulty === 'beginner' && !finished && (
        <div className="rounded-xl border border-[var(--border-accent)] bg-[var(--accent-cyan-soft)] p-3.5 text-xs text-[var(--text-primary)]">
          {t(
            'Beginner Tip: Prioritize preserving evidence, isolating only affected systems, and removing persistence before restoring backups.',
            'تلميح المبتدئ: أعطِ الأولوية لحفظ الأدلة، وعزل الأنظمة المصابة فقط، وإزالة آليات البقاء قبل استعادة النسخ الاحتياطية.',
            'ئامۆژگاری سەرەتایی: سەرەتا بەڵگە بپارێزە، تەنها ئامێرە تووشبووەکان جیا بکەرەوە، و پێش باکئەپ هۆکاری سەرەکی لاببە.',
          )}
        </div>
      )}

      {!finished ? (
        <div className="surface-elevated rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between text-xs font-semibold text-[var(--accent-cyan)]">
            <span>{current.phase}</span>
            <span>
              {t('Stage', 'المرحلة', 'قۆناغ')} {step + 1} / {stages.length}
            </span>
          </div>
          <p className="text-sm sm:text-base font-medium text-[var(--text-primary)]">{current.prompt}</p>
          <div className="space-y-2.5">
            {current.options.map((opt, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleChoose(idx)}
                className="w-full text-start rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-3.5 text-sm text-[var(--text-primary)] hover:border-[var(--accent-cyan)] transition-colors"
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="surface-elevated rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display text-xl font-bold text-[var(--text-primary)] flex items-center gap-2">
              {totalScore >= Math.round(maxScore * 0.7) ? (
                <CheckCircle2 className="h-5 w-5 text-[var(--status-success)]" />
              ) : (
                <ShieldAlert className="h-5 w-5 text-[var(--status-warning)]" />
              )}
              {t('Simulation Score:', 'نتيجة المحاكاة:', 'نمرەی هاوشێوەکردن:')} {totalScore} / {maxScore}
            </h3>
            <button
              type="button"
              onClick={() => {
                setStep(0);
                setPicked([]);
                setTotalScore(0);
              }}
              className="btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs"
            >
              <RotateCcw className="h-3.5 w-3.5" /> {t('Restart', 'إعادة المحاولة', 'دووبارە دەستپێکردنەوە')}
            </button>
          </div>
          <div className="space-y-2">
            {stages.map((st, idx) => {
              const choice = st.options[picked[idx] ?? 0];
              return (
                <div key={st.phase} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-3 text-xs space-y-1">
                  <div className="font-semibold text-[var(--accent-cyan)]">
                    {st.phase} (+{choice.score} pts)
                  </div>
                  <div className="text-[var(--text-secondary)]">{choice.consequence}</div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
