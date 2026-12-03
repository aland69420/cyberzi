import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  Clock,
  ExternalLink,
  Globe2,
  History,
  RefreshCw,
  ShieldAlert,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { StatusNotice } from '../components/ui/Common';

interface IncidentItem {
  id: string;
  headline: string;
  summary: string;
  category: string;
  publishedDate: string;
  sourceName: string;
  sourceUrl: string;
  region: string;
  verifiedStatus: string;
  coords: { x: number; y: number };
  locationNote: string;
}

interface VulnerabilityItem {
  cveId: string;
  title: string;
  vendorProduct: string;
  summary: string;
  severity: 'Critical' | 'High' | 'Medium';
  cvssScore?: number;
  publishedDate: string;
  knownExploited: boolean;
  sourceName: string;
  sourceUrl: string;
}

interface HistoricalEvent {
  id: string;
  year: string;
  title: string;
  attackType: string;
  summary: string;
  whyItMatters: string;
  referenceName: string;
  referenceUrl: string;
}

interface RadarPayload {
  feedMode: 'live-cached' | 'demo-fallback';
  feedNotice: string;
  lastUpdated: string;
  cacheTtlMinutes: number;
  incidents: IncidentItem[];
  vulnerabilities: VulnerabilityItem[];
  statistics: {
    sourceName: string;
    dateRange: string;
    caveat: string;
    byCategory: Array<{ label: string; count: number; percentage: number }>;
  };
  majorEvents: HistoricalEvent[];
}

export function CyberRadarPage() {
  const { t } = useApp();
  const [data, setData] = useState<RadarPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [demoMode, setDemoMode] = useState(false);
  const [selectedIncident, setSelectedIncident] = useState<IncidentItem | null>(null);

  const loadRadar = async (useDemo: boolean) => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(useDemo ? '/api/radar?mode=demo' : '/api/radar');
      if (!res.ok) throw new Error('Radar service returned an error.');
      const json = (await res.json()) as RadarPayload;
      setData(json);
    } catch {
      setError('Unable to reach Cyber Radar API. Please check your connection or retry.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRadar(demoMode);
  }, [demoMode]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <h1 className="text-3xl font-extrabold text-[#0B132B] dark:text-[#F4F6FC]">
            {t.radar.title}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#475569] dark:text-[#A8B2C7]">
            {t.radar.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setDemoMode((d) => !d)}
            className={`min-h-[40px] rounded-xl px-4 text-xs font-semibold ${
              demoMode ? 'cz-btn-primary' : 'cz-btn-secondary'
            }`}
          >
            {t.radar.demoModeBtn}: {demoMode ? 'ON' : 'OFF'}
          </button>
          <button
            type="button"
            onClick={() => loadRadar(demoMode)}
            className="cz-btn-secondary text-xs"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            {t.radar.liveRefreshBtn}
          </button>
        </div>
      </div>

      {error && (
        <div className="mt-6">
          <StatusNotice variant="warning" title="Feed Unavailable">
            {error}
          </StatusNotice>
        </div>
      )}

      {loading && !data && (
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="cz-card h-44 animate-pulse p-6" />
          ))}
        </div>
      )}

      {data && (
        <div className="mt-6 space-y-10">
          {/* Feed Mode & Timestamp Notice */}
          <StatusNotice
            variant={data.feedMode === 'live-cached' ? 'success' : 'info'}
            title={
              data.feedMode === 'live-cached'
                ? `Official Feed Connected (Cached ${data.cacheTtlMinutes}m)`
                : 'Curated Demo / Fallback Snapshot'
            }
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span>{data.feedNotice}</span>
              <span className="inline-flex items-center gap-1 font-mono text-[11px]">
                <Clock className="h-3 w-3" />
                {t.radar.lastUpdated}: {new Date(data.lastUpdated).toLocaleString()}
              </span>
            </div>
          </StatusNotice>

          {/* Latest Attacks / Advisories + Vulnerability Feed */}
          <div className="grid gap-8 lg:grid-cols-12">
            {/* Latest Advisories */}
            <section className="space-y-4 lg:col-span-6">
              <h2 className="flex items-center gap-2 text-xl font-bold">
                <ShieldAlert className="h-5 w-5 text-[#0891B2] dark:text-[#35D6F2]" />
                {t.radar.latestAttacks}
              </h2>

              <div className="space-y-3.5">
                {data.incidents.map((inc) => (
                  <article key={inc.id} className="cz-card-interactive p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="rounded-md bg-[#0891B2]/12 px-2.5 py-0.5 font-semibold text-[#0891B2] dark:bg-[#35D6F2]/15 dark:text-[#35D6F2]">
                        {inc.category}
                      </span>
                      <span className="font-mono text-[#475569] dark:text-[#A8B2C7]">
                        {inc.publishedDate} • {inc.verifiedStatus}
                      </span>
                    </div>
                    <h3 className="mt-2.5 text-base font-bold text-[#0B132B] dark:text-[#F4F6FC]">
                      {inc.headline}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#475569] dark:text-[#A8B2C7]">
                      {inc.summary}
                    </p>
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <button
                        type="button"
                        onClick={() => setSelectedIncident(inc)}
                        className="font-semibold text-[#6D28D9] hover:underline dark:text-[#C4B5FD]"
                      >
                        Inspect Detail →
                      </button>
                      <a
                        href={inc.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-semibold text-[#0891B2] hover:underline dark:text-[#35D6F2]"
                      >
                        {inc.sourceName}
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            {/* Vulnerability Feed */}
            <section className="space-y-4 lg:col-span-6">
              <h2 className="flex items-center gap-2 text-xl font-bold">
                <AlertTriangle className="h-5 w-5 text-[#6D28D9] dark:text-[#C4B5FD]" />
                {t.radar.vulnFeed}
              </h2>

              <div className="space-y-3.5">
                {data.vulnerabilities.map((vuln) => (
                  <article key={vuln.cveId} className="cz-card p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-[#0891B2] dark:text-[#35D6F2]">
                          {vuln.cveId}
                        </span>
                        <span
                          className={`rounded-md px-2 py-0.5 font-semibold ${
                            vuln.severity === 'Critical'
                              ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                              : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                          }`}
                        >
                          {vuln.severity}
                          {vuln.cvssScore ? ` (${vuln.cvssScore})` : ''}
                        </span>
                        {vuln.knownExploited && (
                          <span className="rounded-md bg-[#6D28D9]/15 px-2 py-0.5 font-semibold text-[#6D28D9] dark:text-[#C4B5FD]">
                            KEV Listed
                          </span>
                        )}
                      </div>
                      <span className="font-mono text-[#475569] dark:text-[#A8B2C7]">
                        {vuln.publishedDate}
                      </span>
                    </div>

                    <h3 className="mt-2 text-sm font-bold text-[#0B132B] dark:text-[#F4F6FC]">
                      {vuln.title}
                    </h3>
                    <div className="mt-0.5 text-[11px] font-medium text-[#475569] dark:text-[#A8B2C7]">
                      Product: {vuln.vendorProduct}
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#475569] dark:text-[#A8B2C7]">
                      {vuln.summary}
                    </p>
                    <a
                      href={vuln.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-[#0891B2] hover:underline dark:text-[#35D6F2]"
                    >
                      {vuln.sourceName} ({t.radar.sourceLink})
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </article>
                ))}
              </div>
            </section>
          </div>

          {/* Reported Incident Map & Statistics */}
          <div className="grid gap-8 lg:grid-cols-12">
            {/* Illustrative Advisory Map */}
            <section className="cz-card p-6 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 text-lg font-bold">
                  <Globe2 className="h-5 w-5 text-[#0891B2] dark:text-[#35D6F2]" />
                  {t.radar.mapTitle}
                </h2>
              </div>
              <p className="mt-1 text-xs text-[#475569] dark:text-[#A8B2C7]">
                {t.radar.mapDisclaimer}
              </p>

              <div className="mt-4 overflow-hidden rounded-2xl border border-[#D2DCEB] bg-[#080D1B] p-3 dark:border-[#23335E]">
                <svg viewBox="0 0 960 360" className="w-full" role="img" aria-label="Illustrative Global Advisory Region Map">
                  {/* Subtle lat/long grid */}
                  {[60, 120, 180, 240, 300].map((y) => (
                    <line key={y} x1="0" y1={y} x2="960" y2={y} stroke="#1B2A52" strokeWidth="1" />
                  ))}
                  {[160, 320, 480, 640, 800].map((x) => (
                    <line key={x} x1={x} y1="0" x2={x} y2="360" stroke="#1B2A52" strokeWidth="1" />
                  ))}

                  {/* Simplified stylized continent silhouettes */}
                  <path d="M120,85 L280,75 L305,165 L240,210 L175,190 Z" fill="#132145" stroke="#243B73" />
                  <path d="M245,215 L320,225 L345,305 L285,335 L250,275 Z" fill="#132145" stroke="#243B73" />
                  <path d="M430,75 L540,70 L555,145 L445,155 Z" fill="#132145" stroke="#243B73" />
                  <path d="M445,165 L560,165 L585,295 L495,315 L450,235 Z" fill="#132145" stroke="#243B73" />
                  <path d="M555,85 L815,80 L835,215 L695,240 L570,185 Z" fill="#132145" stroke="#243B73" />
                  <path d="M745,255 L855,255 L865,315 L765,320 Z" fill="#132145" stroke="#243B73" />

                  {/* Clickable Advisory Markers */}
                  {data.incidents.map((inc) => (
                    <g
                      key={inc.id}
                      onClick={() => setSelectedIncident(inc)}
                      className="cursor-pointer"
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') setSelectedIncident(inc);
                      }}
                      aria-label={`Inspect advisory: ${inc.headline}`}
                    >
                      <circle
                        cx={inc.coords.x}
                        cy={inc.coords.y}
                        r="14"
                        fill={inc.verifiedStatus === 'Verified Advisory' ? '#35D6F2' : '#8965FF'}
                        opacity="0.2"
                      />
                      <circle
                        cx={inc.coords.x}
                        cy={inc.coords.y}
                        r="6"
                        fill={inc.verifiedStatus === 'Verified Advisory' ? '#35D6F2' : '#8965FF'}
                        stroke="#080D1B"
                        strokeWidth="2"
                      />
                    </g>
                  ))}
                </svg>
              </div>
              <div className="mt-2 flex flex-wrap gap-4 text-[11px] text-[#475569] dark:text-[#A8B2C7]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#35D6F2]" /> Verified Advisory
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#8965FF]" /> Reported Incident
                </span>
              </div>
            </section>

            {/* Transparent Statistics */}
            <section className="cz-card p-6 lg:col-span-5 space-y-4">
              <h2 className="flex items-center gap-2 text-lg font-bold">
                <BarChart3 className="h-5 w-5 text-[#6D28D9] dark:text-[#C4B5FD]" />
                {t.radar.statsTitle}
              </h2>
              <div className="text-xs text-[#475569] dark:text-[#A8B2C7]">
                <div><strong>Source:</strong> {data.statistics.sourceName}</div>
                <div><strong>Range:</strong> {data.statistics.dateRange}</div>
              </div>

              <div className="space-y-3 pt-2">
                {data.statistics.byCategory.map((row) => (
                  <div key={row.label} className="space-y-1">
                    <div className="flex justify-between text-xs font-medium">
                      <span>{row.label}</span>
                      <span className="font-mono">
                        {row.count} ({row.percentage}%)
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-[#0B1328]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#0891B2] to-[#6D28D9] dark:from-[#35D6F2] dark:to-[#8965FF]"
                        style={{ width: `${Math.max(6, row.percentage)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <p className="rounded-xl border border-[#D2DCEB] bg-[#F8FAFC] p-3 text-[11px] leading-relaxed text-[#475569] dark:border-[#23335E] dark:bg-[#0B1328] dark:text-[#A8B2C7]">
                <strong>Scope Caveat:</strong> {data.statistics.caveat}
              </p>
            </section>
          </div>

          {/* Major Historical Cyber Events (Separated clearly from current advisories) */}
          <section className="space-y-4">
            <h2 className="flex items-center gap-2 text-xl font-bold">
              <History className="h-5 w-5 text-[#0891B2] dark:text-[#35D6F2]" />
              {t.radar.majorEventsTitle}
            </h2>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {data.majorEvents.map((ev) => (
                <article key={ev.id} className="cz-card p-5 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono font-bold text-[#0891B2] dark:text-[#35D6F2]">
                      {ev.year}
                    </span>
                    <span className="rounded bg-slate-100 px-2 py-0.5 font-medium dark:bg-[#0B1328]">
                      {ev.attackType}
                    </span>
                  </div>
                  <h3 className="text-base font-bold">{ev.title}</h3>
                  <p className="text-xs leading-relaxed text-[#475569] dark:text-[#A8B2C7]">
                    {ev.summary}
                  </p>
                  <p className="text-xs font-medium text-[#0B132B] dark:text-[#F4F6FC]">
                    <strong>Why it mattered:</strong> {ev.whyItMatters}
                  </p>
                  <a
                    href={ev.referenceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#0891B2] hover:underline dark:text-[#35D6F2]"
                  >
                    {ev.referenceName}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </article>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* Incident Detail Drawer / Modal */}
      {selectedIncident && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="incident-detail-title"
        >
          <div className="relative w-full max-w-xl rounded-3xl border border-[#23335E] bg-[#080D1B] p-6 text-[#F4F6FC] shadow-2xl">
            <button
              type="button"
              onClick={() => setSelectedIncident(null)}
              aria-label="Close detail"
              className="absolute end-4 top-4 rounded-xl p-2 text-[#A8B2C7] hover:bg-[#162244]"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex flex-wrap gap-2 text-xs">
              <span className="rounded-md bg-[#35D6F2]/15 px-2.5 py-0.5 font-semibold text-[#35D6F2]">
                {selectedIncident.category}
              </span>
              <span className="rounded-md bg-[#8965FF]/20 px-2.5 py-0.5 font-semibold text-[#C4B5FD]">
                {selectedIncident.verifiedStatus}
              </span>
              <span className="font-mono text-[#A8B2C7]">{selectedIncident.publishedDate}</span>
            </div>

            <h2 id="incident-detail-title" className="mt-3 text-xl font-bold">
              {selectedIncident.headline}
            </h2>
            <p className="mt-2 text-xs font-mono text-[#35D6F2]">
              Region: {selectedIncident.region}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-[#A8B2C7]">
              {selectedIncident.summary}
            </p>
            <p className="mt-3 rounded-xl border border-[#23335E] bg-[#111B35] p-3 text-xs text-[#A8B2C7]">
              {selectedIncident.locationNote}
            </p>

            <div className="mt-5 flex justify-end gap-3">
              <a
                href={selectedIncident.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="cz-btn-primary"
              >
                {t.radar.sourceLink}
                <ExternalLink className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
