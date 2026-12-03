import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import QRCode from 'qrcode';
import { Award, Shield, Users } from 'lucide-react';
import { ProgressBar } from '../components/ui/Common';
import { CyberziLogo } from '../components/Logo';

interface PublicSummary {
  session: {
    code: string;
    title: string;
    status: string;
    outcomeRevealed: boolean;
  };
  totalParticipants: number;
  completedCount: number;
  overallProgressPercent: number;
  teams: Array<{
    role: string;
    title: string;
    teamNumber: number;
    count: number;
    completedCount: number;
    averageScore: number;
  }>;
  publicLeaderboard: Array<{
    rank: number;
    alias: string;
    role: string;
    score: number;
  }>;
  sharedOutcome: {
    outcomeGrade: string;
    overallTeamAverage: number;
    narrative: string;
    groundTruthSummary: string;
  } | null;
}

export function OperationZeroDisplayPage() {
  const { sessionCode } = useParams();
  const code = (sessionCode || 'OPZ-2026').toUpperCase();
  const [summary, setSummary] = useState<PublicSummary | null>(null);
  const [qrUrl, setQrUrl] = useState('');

  useEffect(() => {
    const joinLink = `${window.location.origin}/operation-zero/join/${code}`;
    QRCode.toDataURL(joinLink, { width: 200, margin: 2 }).then(setQrUrl).catch(() => {});

    const load = () => {
      fetch(`/api/oz/sessions/${encodeURIComponent(code)}/public-summary`)
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (d) setSummary(d);
        })
        .catch(() => {});
    };
    load();
    const timer = setInterval(load, 3000);
    return () => clearInterval(timer);
  }, [code]);

  return (
    <div className="min-h-screen bg-[#080D1B] px-6 py-8 text-[#F4F6FC]">
      <div className="mx-auto max-w-7xl space-y-8">
        {/* Booth Header */}
        <div className="flex flex-wrap items-center justify-between gap-6 border-b border-[#23335E] pb-6">
          <div className="space-y-2">
            <CyberziLogo size={38} />
            <div className="font-mono text-xs uppercase tracking-[0.2em] text-[#35D6F2]">
              OPERATION ZERO // EXHIBITION LIVE BOARD
            </div>
            <h1 className="text-3xl font-extrabold sm:text-4xl">
              {summary?.session.title || 'CASE 001: THE SILENT BREACH'}
            </h1>
          </div>

          <div className="flex items-center gap-5 rounded-2xl border border-[#23335E] bg-[#111B35] p-4">
            {qrUrl && <img src={qrUrl} alt="Scan to join Operation Zero" className="h-28 w-28 rounded-xl bg-white p-1.5" />}
            <div className="space-y-1">
              <div className="text-xs font-mono uppercase text-[#35D6F2]">Scan to Join</div>
              <div className="text-2xl font-extrabold font-mono">{code}</div>
              <div className="inline-block rounded-full bg-emerald-500/20 px-3 py-0.5 text-xs font-semibold uppercase text-emerald-300">
                Status: {summary?.session.status || 'active'}
              </div>
            </div>
          </div>
        </div>

        {/* Overall Progress + 4 Teams */}
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="rounded-2xl border border-[#23335E] bg-[#111B35] p-6 space-y-5 lg:col-span-8">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-lg font-bold">
                <Users className="h-5 w-5 text-[#35D6F2]" />
                Active Specialists: {summary?.totalParticipants || 0}
              </span>
              <span className="font-mono text-sm text-[#A8B2C7]">
                Completed: {summary?.completedCount || 0}
              </span>
            </div>

            <ProgressBar
              value={summary?.overallProgressPercent || 0}
              max={100}
              label="Overall Investigation Progress"
            />

            <div className="grid gap-4 sm:grid-cols-2">
              {(summary?.teams || []).map((team) => (
                <div key={team.role} className="rounded-2xl border border-[#23335E] bg-[#080D1B] p-5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs text-[#35D6F2]">TEAM {team.teamNumber}</span>
                    <span className="font-mono text-lg font-bold text-[#C4B5FD]">
                      {team.averageScore} / 100
                    </span>
                  </div>
                  <div className="mt-1 text-base font-bold">{team.title}</div>
                  <div className="mt-2 text-xs text-[#A8B2C7]">
                    {team.count} joined • {team.completedCount} completed
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Public Anonymized Leaderboard */}
          <div className="rounded-2xl border border-[#23335E] bg-[#111B35] p-6 space-y-4 lg:col-span-4">
            <h2 className="flex items-center gap-2 text-lg font-bold">
              <Award className="h-5 w-5 text-[#35D6F2]" />
              Completed Leaderboard
            </h2>
            {!summary?.publicLeaderboard.length ? (
              <p className="text-sm text-[#A8B2C7]">
                Scores appear here as participants finish all 5 stages.
              </p>
            ) : (
              <div className="space-y-2.5">
                {summary.publicLeaderboard.map((row) => (
                  <div
                    key={`${row.rank}-${row.alias}`}
                    className="flex items-center justify-between rounded-xl border border-[#23335E] bg-[#080D1B] px-4 py-2.5 text-sm"
                  >
                    <div>
                      <span className="font-mono text-[#35D6F2] me-2">#{row.rank}</span>
                      <span className="font-semibold">{row.alias}</span>
                    </div>
                    <span className="font-mono font-bold">{row.score}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Shared Outcome Reveal Panel */}
        {summary?.sharedOutcome ? (
          <div className="rounded-3xl border border-[#35D6F2]/50 bg-gradient-to-r from-[#111B35] to-[#1E194A] p-7 space-y-3">
            <div className="flex items-center gap-2 font-mono text-xs uppercase text-[#35D6F2]">
              <Shield className="h-4 w-4" />
              SHARED CASE OUTCOME REVEALED
            </div>
            <h2 className="text-2xl font-extrabold">
              {summary.sharedOutcome.outcomeGrade} (Team Avg: {summary.sharedOutcome.overallTeamAverage}/100)
            </h2>
            <p className="text-sm leading-relaxed text-[#E2E8F0]">{summary.sharedOutcome.narrative}</p>
            <p className="rounded-xl bg-[#080D1B]/80 p-3.5 font-mono text-xs text-[#A8B2C7]">
              {summary.sharedOutcome.groundTruthSummary}
            </p>
          </div>
        ) : (
          <div className="rounded-2xl border border-[#23335E] bg-[#111B35]/60 p-5 text-center text-sm text-[#A8B2C7]">
            Final shared case outcome remains sealed until the facilitator reveals results.
          </div>
        )}
      </div>
    </div>
  );
}
