import { Award, CheckCircle2, Info, ShieldAlert } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { SkillLevel } from '../../types';

export function LevelSelector({ compact = false }: { compact?: boolean }) {
  const { skillLevel, setSkillLevel, t } = useApp();

  const levels: Array<{ id: SkillLevel; label: string; desc: string }> = [
    { id: 'beginner', label: t.controls.beginner, desc: t.education.levelDescBeginner },
    { id: 'intermediate', label: t.controls.intermediate, desc: t.education.levelDescIntermediate },
    { id: 'advanced', label: t.controls.advanced, desc: t.education.levelDescAdvanced },
  ];

  if (compact) {
    return (
      <div className="inline-flex flex-wrap items-center gap-1.5 rounded-xl border border-[#D2DCEB] bg-[#F4F7FC] p-1 dark:border-[#23335E] dark:bg-[#0B1328]">
        {levels.map((lvl) => (
          <button
            key={lvl.id}
            type="button"
            onClick={() => setSkillLevel(lvl.id)}
            aria-pressed={skillLevel === lvl.id}
            className={`min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              skillLevel === lvl.id
                ? 'bg-[#0891B2] text-white dark:bg-[#35D6F2] dark:text-[#080D1B]'
                : 'text-[#475569] hover:text-[#0B132B] dark:text-[#A8B2C7] dark:hover:text-[#F4F6FC]'
            }`}
          >
            {lvl.label}
          </button>
        ))}
      </div>
    );
  }

  return (
    <div className="grid gap-3 md:grid-cols-3" role="radiogroup" aria-label={t.controls.level}>
      {levels.map((lvl) => {
        const selected = skillLevel === lvl.id;
        return (
          <button
            key={lvl.id}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => setSkillLevel(lvl.id)}
            className={`rounded-2xl border p-4 text-start transition ${
              selected
                ? 'border-[#0891B2] bg-[#0891B2]/10 dark:border-[#35D6F2] dark:bg-[#35D6F2]/10'
                : 'border-[#D2DCEB] bg-white hover:border-[#0891B2]/50 dark:border-[#23335E] dark:bg-[#111B35] dark:hover:border-[#35D6F2]/40'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-bold text-[#0B132B] dark:text-[#F4F6FC]">{lvl.label}</span>
              {selected && <CheckCircle2 className="h-4 w-4 text-[#0891B2] dark:text-[#35D6F2]" />}
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-[#475569] dark:text-[#A8B2C7]">{lvl.desc}</p>
          </button>
        );
      })}
    </div>
  );
}

export function StatusNotice({
  variant = 'info',
  title,
  children,
}: {
  variant?: 'info' | 'warning' | 'success';
  title?: string;
  children: React.ReactNode;
}) {
  const styles = {
    info: 'border-[#0891B2]/30 bg-[#0891B2]/8 text-[#0B132B] dark:border-[#35D6F2]/30 dark:bg-[#35D6F2]/10 dark:text-[#F4F6FC]',
    warning:
      'border-amber-500/40 bg-amber-500/10 text-amber-950 dark:border-amber-400/35 dark:bg-amber-400/10 dark:text-amber-100',
    success:
      'border-emerald-500/40 bg-emerald-500/10 text-emerald-950 dark:border-emerald-400/35 dark:bg-emerald-400/10 dark:text-emerald-100',
  }[variant];

  const Icon = variant === 'warning' ? ShieldAlert : variant === 'success' ? Award : Info;

  return (
    <div className={`flex items-start gap-3 rounded-2xl border p-4 text-sm ${styles}`} role="status">
      <Icon className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
      <div className="space-y-1">
        {title && <div className="font-semibold">{title}</div>}
        <div className="text-xs leading-relaxed opacity-90">{children}</div>
      </div>
    </div>
  );
}

export function ProgressBar({ value, max, label }: { value: number; max: number; label?: string }) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return (
    <div className="space-y-1.5">
      {label && (
        <div className="flex items-center justify-between text-xs font-medium text-[#475569] dark:text-[#A8B2C7]">
          <span>{label}</span>
          <span className="font-mono">{pct}%</span>
        </div>
      )}
      <div
        className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-[#0B1328]"
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className="h-full rounded-full bg-gradient-to-r from-[#0891B2] to-[#6D28D9] transition-all duration-300 dark:from-[#35D6F2] dark:to-[#8965FF]"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
