import { useState } from 'react';
import { CheckCircle2, Play, ShieldAlert, ShieldCheck } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { StatusNotice } from '../ui/Common';

interface RuleState {
  blockInternetDb: boolean;
  isolateDmzToHr: boolean;
  egressAllowlist: boolean;
  enforceInternalDns: boolean;
}

export function NetworkLab({ onComplete }: { onComplete: () => void }) {
  const { skillLevel } = useApp();
  const [rules, setRules] = useState<RuleState>({
    blockInternetDb: false,
    isolateDmzToHr: false,
    egressAllowlist: false,
    enforceInternalDns: false,
  });

  const [lastSim, setLastSim] = useState<{
    scenario: string;
    blocked: boolean;
    summary: string;
  } | null>(null);

  const toggleRule = (key: keyof RuleState) => {
    setRules((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const runSimulation = (scenario: 'db-scan' | 'dmz-pivot' | 'c2-doh') => {
    let blocked = false;
    let summary = '';

    if (scenario === 'db-scan') {
      blocked = rules.blockInternetDb;
      summary = blocked
        ? 'BLOCKED at Edge Firewall: External TCP/5432 scan dropped; PostgreSQL remains reachable only from Internal App Tier.'
        : 'EXPOSED! External scanner reached Database Port 5432 directly across an unsegmented rule.';
    } else if (scenario === 'dmz-pivot') {
      blocked = rules.isolateDmzToHr;
      summary = blocked
        ? 'BLOCKED at Internal Segmentation Firewall: Compromised DMZ web server cannot initiate SMB/445 lateral movement into HR Workstations.'
        : 'LATERAL COMPROMISE! Compromised DMZ web host scanned internal HR Workstations over SMB/445.';
    } else {
      blocked = rules.egressAllowlist && rules.enforceInternalDns;
      summary = blocked
        ? 'BLOCKED by Egress + DNS Policy: Unauthorized outbound C2 and external DoH bypass attempts were stopped and logged.'
        : 'EXFILTRATION RISK! Without both egress allowlisting and internal DNS enforcement, covert C2/DoH traffic escaped.';
    }

    setLastSim({ scenario, blocked, summary });
    if (
      rules.blockInternetDb &&
      rules.isolateDmzToHr &&
      rules.egressAllowlist &&
      rules.enforceInternalDns
    ) {
      onComplete();
    }
  };

  const allHardened =
    rules.blockInternetDb &&
    rules.isolateDmzToHr &&
    rules.egressAllowlist &&
    rules.enforceInternalDns;

  return (
    <div className="space-y-6">
      <StatusNotice variant="info" title={`Network Simulation (${skillLevel})`}>
        Toggle defensive firewall and segmentation rules below, then launch simulated traffic tests to observe how network architecture changes attack outcomes.
      </StatusNotice>

      {/* Interactive SVG Topology */}
      <div className="cz-card overflow-x-auto p-5">
        <svg viewBox="0 0 820 260" className="w-full min-w-[600px]" role="img" aria-label="Interactive Enterprise Network Diagram">
          {/* Links */}
          <line x1="115" y1="130" x2="225" y2="130" stroke="#64748B" strokeWidth="2.5" />
          <line x1="335" y1="130" x2="435" y2="130" stroke="#64748B" strokeWidth="2.5" />
          <line x1="545" y1="130" x2="640" y2="65" stroke="#64748B" strokeWidth="2.5" />
          <line x1="545" y1="130" x2="640" y2="195" stroke="#64748B" strokeWidth="2.5" />

          {/* Active Policy Indicator Lines */}
          <line
            x1="280"
            y1="130"
            x2="640"
            y2="195"
            stroke={rules.blockInternetDb ? '#10B981' : '#F43F5E'}
            strokeWidth="2"
            strokeDasharray="6 4"
          />
          <line
            x1="490"
            y1="130"
            x2="640"
            y2="65"
            stroke={rules.isolateDmzToHr ? '#10B981' : '#F43F5E'}
            strokeWidth="2"
            strokeDasharray="6 4"
          />

          {/* Nodes */}
          <g transform="translate(20,95)">
            <rect width="95" height="70" rx="12" fill="#0B1328" stroke="#8965FF" strokeWidth="2" />
            <text x="47" y="33" textAnchor="middle" fill="#F4F6FC" fontSize="12" fontWeight="bold">Internet</text>
            <text x="47" y="50" textAnchor="middle" fill="#A8B2C7" fontSize="10">Untrusted</text>
          </g>

          <g transform="translate(225,95)">
            <rect width="110" height="70" rx="12" fill="#111B35" stroke={rules.blockInternetDb ? '#10B981' : '#35D6F2'} strokeWidth="2" />
            <text x="55" y="33" textAnchor="middle" fill="#F4F6FC" fontSize="11" fontWeight="bold">Edge Firewall</text>
            <text x="55" y="50" textAnchor="middle" fill="#35D6F2" fontSize="10">
              {rules.egressAllowlist ? 'Egress Strict' : 'Egress Open'}
            </text>
          </g>

          <g transform="translate(435,95)">
            <rect width="110" height="70" rx="12" fill="#111B35" stroke="#35D6F2" strokeWidth="2" />
            <text x="55" y="33" textAnchor="middle" fill="#F4F6FC" fontSize="11" fontWeight="bold">DMZ Web Tier</text>
            <text x="55" y="50" textAnchor="middle" fill="#A8B2C7" fontSize="10">10.10.1.10</text>
          </g>

          <g transform="translate(640,30)">
            <rect width="150" height="70" rx="12" fill="#111B35" stroke={rules.isolateDmzToHr ? '#10B981' : '#F59E0B'} strokeWidth="2" />
            <text x="75" y="32" textAnchor="middle" fill="#F4F6FC" fontSize="11" fontWeight="bold">HR Workstations</text>
            <text x="75" y="49" textAnchor="middle" fill="#A8B2C7" fontSize="10">VLAN 20 • SMB/445</text>
          </g>

          <g transform="translate(640,160)">
            <rect width="150" height="70" rx="12" fill="#111B35" stroke={rules.blockInternetDb ? '#10B981' : '#F43F5E'} strokeWidth="2" />
            <text x="75" y="32" textAnchor="middle" fill="#F4F6FC" fontSize="11" fontWeight="bold">Core PostgreSQL DB</text>
            <text x="75" y="49" textAnchor="middle" fill="#A8B2C7" fontSize="10">VLAN 40 • Port 5432</text>
          </g>
        </svg>
      </div>

      {/* Controls + Simulation Buttons */}
      <div className="grid gap-6 md:grid-cols-2">
        <div className="cz-card p-5 space-y-3">
          <h3 className="text-sm font-bold uppercase tracking-wider text-[#475569] dark:text-[#A8B2C7]">
            Security Controls
          </h3>
          {[
            { key: 'blockInternetDb', label: 'Block direct Internet -> DB Port 5432 (Allow App Tier only)' },
            { key: 'isolateDmzToHr', label: 'Enforce Default-Deny DMZ -> HR VLAN (Block lateral SMB/445)' },
            { key: 'egressAllowlist', label: 'Enable Server Egress Allowlist (Block arbitrary outbound VPS C2)' },
            { key: 'enforceInternalDns', label: 'Force Corporate DNS & Block External DoH Resolvers' },
          ].map((item) => (
            <label
              key={item.key}
              className="flex cursor-pointer items-start gap-3 rounded-xl border border-[#D2DCEB] p-3 text-sm dark:border-[#23335E]"
            >
              <input
                type="checkbox"
                checked={rules[item.key as keyof RuleState]}
                onChange={() => toggleRule(item.key as keyof RuleState)}
                className="mt-0.5 h-4 w-4 accent-[#35D6F2]"
              />
              <span>{item.label}</span>
            </label>
          ))}
        </div>

        <div className="cz-card p-5 space-y-3">
          <h3 className="text-sm font-bold uppercase tracking-wider text-[#475569] dark:text-[#A8B2C7]">
            Run Simulated Threat Scenarios
          </h3>
          <button
            type="button"
            onClick={() => runSimulation('db-scan')}
            className="cz-btn-secondary w-full justify-start"
          >
            <Play className="h-4 w-4 text-[#0891B2] dark:text-[#35D6F2]" />
            Test 1: External Port Scan on DB:5432
          </button>
          <button
            type="button"
            onClick={() => runSimulation('dmz-pivot')}
            className="cz-btn-secondary w-full justify-start"
          >
            <Play className="h-4 w-4 text-[#0891B2] dark:text-[#35D6F2]" />
            Test 2: Compromised DMZ Host Lateral SMB Pivot
          </button>
          <button
            type="button"
            onClick={() => runSimulation('c2-doh')}
            className="cz-btn-secondary w-full justify-start"
          >
            <Play className="h-4 w-4 text-[#0891B2] dark:text-[#35D6F2]" />
            Test 3: Covert Egress & DoH Tunneling
          </button>

          {lastSim && (
            <div
              className={`mt-3 flex items-start gap-2.5 rounded-xl border p-3.5 text-xs ${
                lastSim.blocked
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200'
                  : 'border-rose-500/40 bg-rose-500/10 text-rose-800 dark:text-rose-200'
              }`}
            >
              {lastSim.blocked ? (
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
              ) : (
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
              )}
              <span>{lastSim.summary}</span>
            </div>
          )}

          {allHardened && (
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="h-4 w-4" />
              All four defensive segmentation controls enabled!
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
