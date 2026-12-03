import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import QRCode from 'qrcode';
import {
  Copy,
  Download,
  ExternalLink,
  Eye,
  Lock,
  LogOut,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Square,
} from 'lucide-react';
import { StatusNotice } from '../components/ui/Common';

interface FacilitatorDashboardData {
  sessions: Array<{ code: string; title: string; status: string; outcomeRevealed: boolean }>;
  activeSession: { code: string; title: string; status: string; outcomeRevealed: boolean };
  totalParticipants: number;
  overallProgressPercent: number;
  teams: Array<{
    role: string;
    title: string;
    teamNumber: number;
    count: number;
    completedCount: number;
    averageScore: number;
  }>;
  participants: Array<{
    id: string;
    displayName: string;
    role: string;
    currentOrder: number;
    answeredCount: number;
    totalScore: number;
    completedAt: string | null;
    evaluation?: { performanceLevel: string } | null;
  }>;
  sharedOutcomePreview: {
    outcomeGrade: string;
    overallTeamAverage: number;
    narrative: string;
    groundTruthSummary: string;
  };
  facilitatorReferences: Array<{ label: string; url: string }>;
}

const FAC_TOKEN_KEY = 'cyberzi_oz_fac_token';

export function OperationZeroFacilitatorPage() {
  const [token, setToken] = useState<string>(() => sessionStorage.getItem(FAC_TOKEN_KEY) || '');
  const [passcode, setPasscode] = useState('');
  const [authError, setAuthError] = useState('');
  const [usingDefaultWarn, setUsingDefaultWarn] = useState(false);

  const [selectedCode, setSelectedCode] = useState('OPZ-2026');
  const [data, setData] = useState<FacilitatorDashboardData | null>(null);
  const [baseUrl, setBaseUrl] = useState(() => window.location.origin);
  const [qrSvgDataUrl, setQrSvgDataUrl] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  const fetchDashboard = useCallback(
    async (tok: string, code: string) => {
      try {
        const res = await fetch(`/api/oz/facilitator/session?code=${encodeURIComponent(code)}`, {
          headers: { Authorization: `Bearer ${tok}` },
        });
        if (res.status === 401) {
          sessionStorage.removeItem(FAC_TOKEN_KEY);
          setToken('');
          setData(null);
          return;
        }
        if (!res.ok) return;
        const json = (await res.json()) as FacilitatorDashboardData;
        setData(json);
        if (json.activeSession?.code) setSelectedCode(json.activeSession.code);
      } catch {
        // ignore transient refresh error
      }
    },
    []
  );

  useEffect(() => {
    if (!token) return;
    fetchDashboard(token, selectedCode);
    const interval = setInterval(() => fetchDashboard(token, selectedCode), 4000);
    return () => clearInterval(interval);
  }, [token, selectedCode, fetchDashboard]);

  const activeJoinUrl = `${baseUrl.replace(/\/+$/, '')}/operation-zero/join/${selectedCode}`;

  useEffect(() => {
    QRCode.toDataURL(activeJoinUrl, { width: 220, margin: 2 })
      .then(setQrSvgDataUrl)
      .catch(() => {});
  }, [activeJoinUrl]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    try {
      const res = await fetch('/api/oz/facilitator/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode }),
      });
      const json = await res.json();
      if (!res.ok) {
        setAuthError(json.error || 'Authentication failed.');
        return;
      }
      sessionStorage.setItem(FAC_TOKEN_KEY, json.facilitatorToken);
      setToken(json.facilitatorToken);
      setUsingDefaultWarn(Boolean(json.usingDefaultPasscode));
      setPasscode('');
    } catch {
      setAuthError('Unable to reach authentication server.');
    }
  };

  const handleLogout = async () => {
    await fetch('/api/oz/facilitator/logout', { method: 'POST' }).catch(() => {});
    sessionStorage.removeItem(FAC_TOKEN_KEY);
    setToken('');
    setData(null);
  };

  const patchSession = async (body: { status?: string; outcomeRevealed?: boolean }) => {
    const res = await fetch(`/api/oz/facilitator/sessions/${encodeURIComponent(selectedCode)}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(body),
    });
    if (res.ok) {
      await fetchDashboard(token, selectedCode);
    }
  };

  const createNewSession = async () => {
    const res = await fetch('/api/oz/facilitator/sessions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ title: 'CASE 001: THE SILENT BREACH' }),
    });
    if (res.ok) {
      const json = await res.json();
      setSelectedCode(json.session.code);
      setStatusMsg(`Created new session ${json.session.code}`);
      await fetchDashboard(token, json.session.code);
    }
  };

  const resetSession = async () => {
    if (!window.confirm(`Reset session ${selectedCode}? This deletes all current participant answers for a clean round.`)) {
      return;
    }
    const res = await fetch(`/api/oz/facilitator/sessions/${encodeURIComponent(selectedCode)}/reset`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      setStatusMsg(`Session ${selectedCode} reset cleanly.`);
      await fetchDashboard(token, selectedCode);
    }
  };

  const exportCsv = async () => {
    const res = await fetch(`/api/oz/facilitator/sessions/${encodeURIComponent(selectedCode)}/export.csv`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) return;
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cyberzi-${selectedCode}-results.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!token) {
    return (
      <div className="mx-auto max-w-md px-4 py-16">
        <form onSubmit={handleLogin} className="cz-card p-6 sm:p-8 space-y-5">
          <div className="flex items-center gap-2 text-[#0891B2] dark:text-[#35D6F2]">
            <Lock className="h-5 w-5" />
            <span className="text-xs font-mono uppercase tracking-wider">Protected Organizer Access</span>
          </div>
          <h1 className="text-2xl font-extrabold">Facilitator Console</h1>
          <p className="text-xs text-[#475569] dark:text-[#A8B2C7]">
            Enter the facilitator passcode configured via <code>FACILITATOR_PASSCODE</code> (default local demo passcode documented in <code>.env.example</code>: <code>CYBERZI-ADMIN-2026</code>).
          </p>

          {authError && <StatusNotice variant="warning">{authError}</StatusNotice>}

          <div>
            <label className="block text-xs font-semibold">Facilitator Passcode</label>
            <input
              type="password"
              required
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              placeholder="Enter passcode..."
              className="cz-input mt-1.5"
            />
          </div>
          <button type="submit" className="cz-btn-primary w-full">
            Unlock Facilitator Dashboard
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="font-mono text-xs uppercase text-[#0891B2] dark:text-[#35D6F2]">
            Operation Zero Organizer Console
          </span>
          <h1 className="text-2xl font-extrabold">
            Session: {data?.activeSession.code || selectedCode} ({data?.activeSession.status || '...'})
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to={`/operation-zero/display/${selectedCode}`} className="cz-btn-secondary text-xs">
            Open Booth Display
          </Link>
          <button type="button" onClick={handleLogout} className="cz-btn-secondary text-xs">
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </div>

      {usingDefaultWarn && (
        <StatusNotice variant="warning" title="Demo Passcode Active">
          Change <code>FACILITATOR_PASSCODE</code> in environment variables before running a public exhibition.
        </StatusNotice>
      )}
      {statusMsg && <StatusNotice variant="success">{statusMsg}</StatusNotice>}

      {data && (
        <>
          {/* Controls & QR Panel */}
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="cz-card p-6 space-y-5 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <label className="text-xs font-semibold">Active Session:</label>
                  <select
                    value={selectedCode}
                    onChange={(e) => setSelectedCode(e.target.value)}
                    className="rounded-xl border border-[#D2DCEB] bg-white px-3 py-1.5 font-mono text-xs dark:border-[#23335E] dark:bg-[#0B1328]"
                  >
                    {data.sessions.map((s) => (
                      <option key={s.code} value={s.code}>
                        {s.code} ({s.status})
                      </option>
                    ))}
                  </select>
                </div>
                <button type="button" onClick={createNewSession} className="cz-btn-secondary text-xs">
                  <Plus className="h-3.5 w-3.5" />
                  New Session
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => patchSession({ status: 'active' })} className="cz-btn-primary text-xs">
                  <Play className="h-3.5 w-3.5" /> Start / Resume
                </button>
                <button type="button" onClick={() => patchSession({ status: 'paused' })} className="cz-btn-secondary text-xs">
                  <Pause className="h-3.5 w-3.5" /> Pause
                </button>
                <button type="button" onClick={() => patchSession({ status: 'ended' })} className="cz-btn-secondary text-xs">
                  <Square className="h-3.5 w-3.5" /> End
                </button>
                <button
                  type="button"
                  onClick={() => patchSession({ outcomeRevealed: !data.activeSession.outcomeRevealed })}
                  className="cz-btn-secondary text-xs"
                >
                  <Eye className="h-3.5 w-3.5" />
                  {data.activeSession.outcomeRevealed ? 'Hide Shared Outcome' : 'Reveal Shared Outcome'}
                </button>
                <button type="button" onClick={exportCsv} className="cz-btn-secondary text-xs">
                  <Download className="h-3.5 w-3.5" /> Export CSV
                </button>
                <button type="button" onClick={resetSession} className="cz-btn-secondary text-xs text-rose-600 dark:text-rose-400">
                  <RotateCcw className="h-3.5 w-3.5" /> Reset Round
                </button>
              </div>

              <div className="grid grid-cols-3 gap-3 pt-2">
                <div className="rounded-xl border border-[#D2DCEB] p-3 text-center dark:border-[#23335E]">
                  <div className="font-mono text-2xl font-bold text-[#0891B2] dark:text-[#35D6F2]">
                    {data.totalParticipants}
                  </div>
                  <div className="text-xs text-[#475569] dark:text-[#A8B2C7]">Participants</div>
                </div>
                <div className="rounded-xl border border-[#D2DCEB] p-3 text-center dark:border-[#23335E]">
                  <div className="font-mono text-2xl font-bold text-[#6D28D9] dark:text-[#C4B5FD]">
                    {data.overallProgressPercent}%
                  </div>
                  <div className="text-xs text-[#475569] dark:text-[#A8B2C7]">Completion</div>
                </div>
                <div className="rounded-xl border border-[#D2DCEB] p-3 text-center dark:border-[#23335E]">
                  <div className="font-mono text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                    {data.sharedOutcomePreview.overallTeamAverage}
                  </div>
                  <div className="text-xs text-[#475569] dark:text-[#A8B2C7]">Avg Score</div>
                </div>
              </div>
            </div>

            {/* QR Generator Panel */}
            <div className="cz-card p-6 flex flex-col items-center text-center space-y-3 lg:col-span-5">
              <div className="text-xs font-mono uppercase text-[#0891B2] dark:text-[#35D6F2]">
                Visitor QR Entry
              </div>
              {qrSvgDataUrl && (
                <img
                  src={qrSvgDataUrl}
                  alt={`QR Code for session ${selectedCode}`}
                  className="h-44 w-44 rounded-2xl border border-[#D2DCEB] bg-white p-2"
                />
              )}
              <div className="w-full text-start">
                <label className="block text-[11px] font-semibold text-[#475569] dark:text-[#A8B2C7]">
                  Join Base URL (Use cyberzi.com or local Wi-Fi IP)
                </label>
                <input
                  type="text"
                  value={baseUrl}
                  onChange={(e) => setBaseUrl(e.target.value)}
                  className="cz-input mt-1 font-mono text-xs"
                />
              </div>
              <button
                type="button"
                onClick={() => navigator.clipboard?.writeText(activeJoinUrl)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0891B2] hover:underline dark:text-[#35D6F2]"
              >
                <Copy className="h-3.5 w-3.5" />
                Copy Join Link: {activeJoinUrl}
              </button>
            </div>
          </div>

          {/* 4 Team Summaries */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {data.teams.map((tm) => (
              <div key={tm.role} className="cz-card p-5 space-y-1">
                <div className="text-xs font-mono text-[#0891B2] dark:text-[#35D6F2]">
                  Team {tm.teamNumber}
                </div>
                <div className="text-sm font-bold">{tm.title}</div>
                <div className="pt-2 flex justify-between text-xs text-[#475569] dark:text-[#A8B2C7]">
                  <span>Analysts: {tm.count} ({tm.completedCount} done)</span>
                  <span className="font-mono font-bold">Avg: {tm.averageScore}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Participant Progress Table */}
          <div className="cz-card overflow-x-auto p-6">
            <h2 className="mb-4 text-lg font-bold">Live Participant Progress & Scores</h2>
            <table className="w-full text-start text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-[#D2DCEB] text-left text-[#475569] dark:border-[#23335E] dark:text-[#A8B2C7]">
                  <th className="py-2 pe-4">Participant</th>
                  <th className="py-2 pe-4">Role</th>
                  <th className="py-2 pe-4">Progress</th>
                  <th className="py-2 pe-4">Score</th>
                  <th className="py-2">Level</th>
                </tr>
              </thead>
              <tbody>
                {data.participants.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-6 text-center text-[#475569] dark:text-[#A8B2C7]">
                      Waiting for visitors to scan the QR code and join...
                    </td>
                  </tr>
                ) : (
                  data.participants.map((p) => (
                    <tr key={p.id} className="border-b border-[#D2DCEB]/60 dark:border-[#23335E]/60">
                      <td className="py-2.5 pe-4 font-semibold">{p.displayName}</td>
                      <td className="py-2.5 pe-4 font-mono text-xs">{p.role}</td>
                      <td className="py-2.5 pe-4 font-mono">{p.answeredCount}/5</td>
                      <td className="py-2.5 pe-4 font-mono font-bold text-[#0891B2] dark:text-[#35D6F2]">
                        {p.totalScore}
                      </td>
                      <td className="py-2.5 text-xs">
                        {p.evaluation?.performanceLevel || 'In Progress'}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Facilitator Outcome Preview & Public References */}
          <div className="cz-card p-6 space-y-3">
            <h2 className="text-base font-bold">
              Shared Case Outcome Preview: {data.sharedOutcomePreview.outcomeGrade}
            </h2>
            <p className="text-sm text-[#475569] dark:text-[#A8B2C7]">
              {data.sharedOutcomePreview.narrative}
            </p>
            <p className="rounded-xl border border-[#D2DCEB] bg-[#F8FAFC] p-3 text-xs font-mono dark:border-[#23335E] dark:bg-[#0B1328]">
              {data.sharedOutcomePreview.groundTruthSummary}
            </p>
            <div className="pt-2 text-xs text-[#475569] dark:text-[#A8B2C7]">
              <strong>Facilitator Framework References:</strong>
              <ul className="mt-1 space-y-1">
                {data.facilitatorReferences.map((ref) => (
                  <li key={ref.url}>
                    <a
                      href={ref.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[#0891B2] hover:underline dark:text-[#35D6F2]"
                    >
                      {ref.label} <ExternalLink className="h-3 w-3" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
