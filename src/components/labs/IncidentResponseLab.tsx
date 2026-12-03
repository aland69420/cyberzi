import { useState } from 'react';
import { RotateCcw, ShieldAlert } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ProgressBar, StatusNotice } from '../ui/Common';

interface IrStage {
  phase: string;
  scenario: string;
  options: Array<{
    label: string;
    points: number;
    businessImpactDelta: number;
    consequence: string;
  }>;
}

const IR_STAGES: IrStage[] = [
  {
    phase: '1. Triage & Containment',
    scenario:
      'EDR flags suspicious outbound transfers and scheduled-task creation on `finance-ws-04`. Payroll processing runs on `finance-db-01` (currently unaffected).',
    options: [
      {
        label: 'Isolate `finance-ws-04` via EDR network quarantine while preserving memory and keeping `finance-db-01` online.',
        points: 20,
        businessImpactDelta: 0,
        consequence: 'Surgical containment stops spread immediately without disrupting healthy payroll servers.',
      },
      {
        label: 'Unplug the entire building core switch to stop all network traffic.',
        points: 5,
        businessImpactDelta: 40,
        consequence: 'Severe unnecessary outage across unaffected departments and loss of remote telemetry.',
      },
      {
        label: 'Ignore the alert until end of shift.',
        points: 0,
        businessImpactDelta: 55,
        consequence: 'Allows attacker lateral movement toward `finance-db-01`.',
      },
    ],
  },
  {
    phase: '2. Investigation & Evidence',
    scenario: 'Before cleaning `finance-ws-04`, IT asks if they can run a system wipe now.',
    options: [
      {
        label: 'Acquire volatile memory/process list and forensic disk snapshot first to determine entry vector and compromised accounts.',
        points: 20,
        businessImpactDelta: 0,
        consequence: 'Preserves root-cause evidence so compromised credentials are not left active.',
      },
      {
        label: 'Reimage immediately before checking which user or token was abused.',
        points: 6,
        businessImpactDelta: 25,
        consequence: 'Host is wiped, but the attacker’s stolen credentials remain valid elsewhere.',
      },
    ],
  },
  {
    phase: '3. Eradication',
    scenario: 'Forensics reveals a malicious scheduled task and stolen VPN session for user `m.salih`.',
    options: [
      {
        label: 'Revoke all active sessions/tokens for `m.salih`, remove persistence, and rebuild `finance-ws-04` from golden image.',
        points: 20,
        businessImpactDelta: 0,
        consequence: 'Complete eradication of both host persistence and identity session access.',
      },
      {
        label: 'Delete only the scheduled task and leave `m.salih` sessions active.',
        points: 4,
        businessImpactDelta: 30,
        consequence: 'Attacker reconnects immediately using the unrevoked VPN session.',
      },
    ],
  },
  {
    phase: '4. Recovery & Documentation',
    scenario: 'Systems are ready to return to production. What final step closes the incident responsibly?',
    options: [
      {
        label: 'Monitor closely during staged return, enforce FIDO2/TOTP MFA, and publish a blameless post-incident review with detection improvements.',
        points: 20,
        businessImpactDelta: 0,
        consequence: 'Institutionalizes technical fixes and monitors for re-entry.',
      },
      {
        label: 'Close the ticket without documenting root cause or updating MFA controls.',
        points: 4,
        businessImpactDelta: 20,
        consequence: 'Leaves the organization vulnerable to the exact same intrusion next week.',
      },
    ],
  },
];

export function IncidentResponseLab({ onComplete }: { onComplete: () => void }) {
  const { skillLevel } = useApp();
  const [stageIdx, setStageIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [disruption, setDisruption] = useState(0);
  const [history, setHistory] = useState<Array<{ phase: string; consequence: string; points: number }>>([]);

  const finished = stageIdx >= IR_STAGES.length;
  const current = IR_STAGES[stageIdx];

  const choose = (opt: IrStage['options'][number]) => {
    const newScore = score + opt.points;
    setScore(newScore);
    setDisruption((d) => Math.min(100, d + opt.businessImpactDelta));
    setHistory((prev) => [...prev, { phase: current.phase, consequence: opt.consequence, points: opt.points }]);
    if (stageIdx + 1 >= IR_STAGES.length) {
      onComplete();
    }
    setStageIdx((i) => i + 1);
  };

  const reset = () => {
    setStageIdx(0);
    setScore(0);
    setDisruption(0);
    setHistory([]);
  };

  return (
    <div className="space-y-6">
      <StatusNotice variant="info" title={`Incident Response Simulator (${skillLevel})`}>
        Balance speed of containment, forensic evidence preservation, and business continuity across all four simulated response phases.
      </StatusNotice>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="cz-card p-4">
          <ProgressBar value={score} max={80} label={`Response Quality (${score}/80)`} />
        </div>
        <div className="cz-card p-4">
          <ProgressBar value={disruption} max={100} label={`Avoidable Business Disruption (${disruption}%)`} />
        </div>
      </div>

      {!finished ? (
        <div className="cz-card p-6 space-y-4">
          <div className="text-xs font-mono uppercase tracking-wider text-[#0891B2] dark:text-[#35D6F2]">
            {current.phase}
          </div>
          <p className="text-base font-bold text-[#0B132B] dark:text-[#F4F6FC]">{current.scenario}</p>
          <div className="space-y-2.5">
            {current.options.map((opt) => (
              <button
                key={opt.label}
                type="button"
                onClick={() => choose(opt)}
                className="w-full rounded-xl border border-[#D2DCEB] bg-white p-4 text-start text-sm transition hover:border-[#0891B2] dark:border-[#23335E] dark:bg-[#0B1328] dark:hover:border-[#35D6F2]"
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="cz-card p-6 space-y-4">
          <h3 className="text-xl font-extrabold text-[#0B132B] dark:text-[#F4F6FC]">
            Simulation Complete — Response Score: {score}/80
          </h3>
          <div className="space-y-2.5">
            {history.map((h) => (
              <div key={h.phase} className="rounded-xl border border-[#D2DCEB] p-3.5 text-sm dark:border-[#23335E]">
                <div className="flex justify-between font-semibold">
                  <span>{h.phase}</span>
                  <span className="font-mono text-[#0891B2] dark:text-[#35D6F2]">+{h.points} pts</span>
                </div>
                <p className="mt-1 text-xs text-[#475569] dark:text-[#A8B2C7]">{h.consequence}</p>
              </div>
            ))}
          </div>
          <button type="button" onClick={reset} className="cz-btn-secondary">
            <RotateCcw className="h-4 w-4" />
            Replay Simulation
          </button>
        </div>
      )}

      {history.length > 0 && !finished && (
        <div className="rounded-xl border border-[#D2DCEB] p-4 text-xs dark:border-[#23335E]">
          <div className="flex items-center gap-1.5 font-semibold text-[#0891B2] dark:text-[#35D6F2]">
            <ShieldAlert className="h-4 w-4" />
            Last Decision Consequence:
          </div>
          <p className="mt-1 text-[#475569] dark:text-[#A8B2C7]">{history[history.length - 1].consequence}</p>
        </div>
      )}
    </div>
  );
}
