import { useMemo, useState } from 'react';
import { CheckCircle2, Search } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { StatusNotice } from '../ui/Common';

interface ForensicEvent {
  id: string;
  ts: string;
  source: 'AUTH' | 'WEB' | 'DNS' | 'PROCESS';
  host: string;
  message: string;
  suspicious: boolean;
}

const EVIDENCE_PACKAGE: ForensicEvent[] = [
  {
    id: 'ev-1',
    ts: '01:12:04 UTC',
    source: 'WEB',
    host: 'portal-edge-01',
    message: 'GET /health 200 OK src=10.10.0.5 ua="LoadBalancer-Probe"',
    suspicious: false,
  },
  {
    id: 'ev-2',
    ts: '01:41:22 UTC',
    source: 'AUTH',
    host: 'sso-idp',
    message: 'User r.mansour login SUCCESS via stale session cookie from 203.0.113.88 (AS49999 VPS, MFA_Prompted=false)',
    suspicious: true,
  },
  {
    id: 'ev-3',
    ts: '01:55:19 UTC',
    source: 'PROCESS',
    host: 'app-worker-03',
    message: 'pid=3102 cmd="/usr/bin/tar -czf /dev/shm/.export.tgz /srv/exports/invoices"',
    suspicious: true,
  },
  {
    id: 'ev-4',
    ts: '02:02:10 UTC',
    source: 'DNS',
    host: 'app-worker-03',
    message: 'Query A sync-cdn-backup[.]example -> 203.0.113.99 (domain age: 4 days)',
    suspicious: true,
  },
  {
    id: 'ev-5',
    ts: '02:08:40 UTC',
    source: 'PROCESS',
    host: 'app-worker-03',
    message: 'pid=3199 cmd="/usr/bin/systemd-journald --flush" (routine service check)',
    suspicious: false,
  },
  {
    id: 'ev-6',
    ts: '02:11:05 UTC',
    source: 'AUTH',
    host: 'app-worker-03',
    message: 'Local /var/log/wtmp truncated (size=0 bytes) immediately after pts/1 logout',
    suspicious: true,
  },
];

export function ForensicsLab({ onComplete }: { onComplete: () => void }) {
  const { skillLevel } = useApp();
  const [filterSource, setFilterSource] = useState<'ALL' | 'AUTH' | 'WEB' | 'DNS' | 'PROCESS'>('ALL');
  const [query, setQuery] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [rootCauseChoice, setRootCauseChoice] = useState('');
  const [resultMsg, setResultMsg] = useState('');

  const filtered = useMemo(() => {
    return EVIDENCE_PACKAGE.filter((ev) => {
      if (filterSource !== 'ALL' && ev.source !== filterSource) return false;
      if (!query.trim()) return true;
      const q = query.toLowerCase();
      return (
        ev.message.toLowerCase().includes(q) ||
        ev.host.toLowerCase().includes(q) ||
        ev.ts.toLowerCase().includes(q)
      );
    });
  }, [filterSource, query]);

  const toggleFlag = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const verifyFindings = () => {
    const trueSusIds = EVIDENCE_PACKAGE.filter((e) => e.suspicious).map((e) => e.id);
    const flaggedAllSus = trueSusIds.every((id) => selectedIds.includes(id));
    const hasFalsePositives = selectedIds.some((id) => !trueSusIds.includes(id));

    if (flaggedAllSus && !hasFalsePositives && rootCauseChoice === 'cookie-staging-exfil') {
      setResultMsg(
        'Verified! You isolated all 4 malicious artifacts (cookie replay, /dev/shm archive staging, 4-day DNS domain, and wtmp truncation) and reconstructed the exact timeline.'
      );
      onComplete();
    } else {
      setResultMsg(
        'Check your flagged artifacts and root-cause conclusion carefully: exclude routine load-balancer/journald entries and include all 4 intrusion events.'
      );
    }
  };

  return (
    <div className="space-y-6">
      <StatusNotice variant="info" title={`Fictional Evidence Package: Meridian Logistics (${skillLevel} Route)`}>
        {skillLevel === 'beginner'
          ? 'Guided Clue: Look for 4 suspicious events involving a VPS IP (203.0.113.x), hidden `/dev/shm` archiving, a 4-day-old domain, and log truncation.'
          : 'Analyze the raw multi-source telemetry below, flag every malicious artifact, and select the supported forensic conclusion.'}
      </StatusNotice>

      <div className="cz-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {(['ALL', 'AUTH', 'WEB', 'DNS', 'PROCESS'] as const).map((src) => (
              <button
                key={src}
                type="button"
                onClick={() => setFilterSource(src)}
                className={`min-h-[34px] rounded-lg px-3 text-xs font-semibold ${
                  filterSource === src ? 'cz-btn-primary' : 'cz-btn-secondary'
                }`}
              >
                {src}
              </button>
            ))}
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute start-3 top-3 h-4 w-4 text-[#A8B2C7]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search host, IP, cmd..."
              className="cz-input ps-9"
            />
          </div>
        </div>

        <div className="space-y-2">
          {filtered.map((ev) => {
            const flagged = selectedIds.includes(ev.id);
            return (
              <button
                key={ev.id}
                type="button"
                onClick={() => toggleFlag(ev.id)}
                className={`w-full rounded-xl border p-3.5 text-start font-mono text-xs transition ${
                  flagged
                    ? 'border-[#35D6F2] bg-[#35D6F2]/12'
                    : 'border-[#D2DCEB] bg-[#0B1328] text-[#E2E8F0] dark:border-[#23335E]'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[#35D6F2]">
                    [{ev.ts}] [{ev.source}] {ev.host}
                  </span>
                  <span className="rounded px-2 py-0.5 text-[10px] font-bold uppercase bg-white/10">
                    {flagged ? 'FLAGGED AS EVIDENCE' : 'Click to Flag'}
                  </span>
                </div>
                <div className="mt-1.5 break-all opacity-90">{ev.message}</div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="cz-card p-5 space-y-4">
        <h3 className="text-sm font-bold">Select Supported Forensic Conclusion</h3>
        <div className="space-y-2">
          {[
            {
              id: 'cookie-staging-exfil',
              label:
                'Session-cookie replay from 203.0.113.88 led to `/dev/shm/.export.tgz` staging on app-worker-03, lookup of newly registered `sync-cdn-backup[.]example`, and local `wtmp` tampering.',
            },
            {
              id: 'lb-crash',
              label: 'A load-balancer probe crashed journald and caused benign archive cleanup.',
            },
            {
              id: 'insider-usb',
              label: 'An unknown employee copied invoices directly onto a physical USB drive.',
            },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setRootCauseChoice(opt.id)}
              className={`w-full rounded-xl border p-3.5 text-start text-sm transition ${
                rootCauseChoice === opt.id
                  ? 'border-[#0891B2] bg-[#0891B2]/10 font-semibold dark:border-[#35D6F2] dark:bg-[#35D6F2]/10'
                  : 'border-[#D2DCEB] dark:border-[#23335E]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <button type="button" onClick={verifyFindings} className="cz-btn-primary">
          <CheckCircle2 className="h-4 w-4" />
          Verify Forensic Timeline
        </button>

        {resultMsg && (
          <StatusNotice variant={resultMsg.startsWith('Verified') ? 'success' : 'warning'}>
            {resultMsg}
          </StatusNotice>
        )}
      </div>
    </div>
  );
}
