import React from 'react';
import { ExternalLink, ShieldCheck, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { pickText } from '../i18n/translations';
import type { RadarIncident } from '../data/radarData';

interface Props {
  items: RadarIncident[];
  selectedItem: RadarIncident | null;
  onSelectItem: (item: RadarIncident) => void;
  selectedRegion: 'ALL' | 'NA' | 'EU' | 'ME' | 'APAC';
  onSelectRegion: (r: 'ALL' | 'NA' | 'EU' | 'ME' | 'APAC') => void;
}

const REGION_COORDS: Record<'NA' | 'EU' | 'ME' | 'APAC', { x: number; y: number; label: string }> = {
  NA: { x: 205, y: 140, label: 'North America (US/CA Advisories)' },
  EU: { x: 465, y: 112, label: 'Europe (EU / UK CERTs)' },
  ME: { x: 545, y: 185, label: 'Middle East Region' },
  APAC: { x: 725, y: 165, label: 'Asia-Pacific Region' },
};

const NETWORK_ARCS = [
  { id: 'na-eu', d: 'M 205 140 Q 335 55 465 112' },
  { id: 'eu-me', d: 'M 465 112 Q 515 138 545 185' },
  { id: 'me-apac', d: 'M 545 185 Q 635 140 725 165' },
  { id: 'na-apac', d: 'M 205 140 Q 465 30 725 165' },
  { id: 'eu-apac', d: 'M 465 112 Q 600 72 725 165' },
];

export const RadarWorldMap: React.FC<Props> = ({
  items,
  selectedItem,
  onSelectItem,
  selectedRegion,
  onSelectRegion,
}) => {
  const { lang, reducedMotion } = useApp();

  // Place markers distributed neatly around their verified region centroid
  const markerPositions = items
    .filter((it) => it.regionCode && REGION_COORDS[it.regionCode])
    .slice(0, 12)
    .map((it, idx) => {
      const base = REGION_COORDS[it.regionCode!];
      const angle = (idx * 1.45) % (Math.PI * 2);
      const radius = 14 + (idx % 3) * 10;
      return {
        item: it,
        x: Math.round(base.x + Math.cos(angle) * radius),
        y: Math.round(base.y + Math.sin(angle) * (radius * 0.65)),
      };
    });

  return (
    <div className="surface-card rounded-3xl p-5 sm:p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
            {lang === 'ar'
              ? 'خريطة استخبارات التهديدات العالمية'
              : lang === 'ku'
                ? 'نەخشەی جیهانی هەواڵگری هەڕەشە'
                : 'Global Threat Intelligence Network Map'}
          </h2>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            {lang === 'ar'
              ? 'تمثل المؤشرات مناطق البلاغات أو الجهات المصدرة للتحذير الموثق — ولا تعني موقع المهاجم.'
              : lang === 'ku'
                ? 'نیشانەکان تەنها ناوچەی ڕاپۆرتی فەرمی پیشان دەدەن — نەک شوێنی هێرشبەر.'
                : 'Markers show reliably reported advisory or affected jurisdictions — never inferred attacker coordinates.'}
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(['ALL', 'NA', 'EU', 'ME', 'APAC'] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => onSelectRegion(r)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                selectedRegion === r
                  ? 'bg-[var(--accent-cyan)] text-[#06101f] border-transparent'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-primary)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-3 lg:items-stretch">
        {/* Animated SVG World Map */}
        <div className="lg:col-span-2 rounded-2xl border border-[var(--border-subtle)] bg-[#071122] overflow-hidden relative">
          <svg
            viewBox="0 0 900 380"
            className="w-full h-auto block"
            role="img"
            aria-label="Animated global cybersecurity intelligence map"
          >
            <defs>
              <radialGradient id="radarGlow" cx="50%" cy="50%" r="55%">
                <stop offset="0%" stopColor="rgba(53,214,242,0.16)" />
                <stop offset="100%" stopColor="rgba(7,17,34,0)" />
              </radialGradient>
            </defs>

            <rect width="900" height="380" fill="#071122" />
            <rect width="900" height="380" fill="url(#radarGlow)" />

            {/* Subtle coordinate grid */}
            {[95, 190, 285].map((y) => (
              <line key={y} x1="0" y1={y} x2="900" y2={y} stroke="rgba(148,163,184,0.08)" strokeDasharray="4 6" />
            ))}
            {[180, 360, 540, 720].map((x) => (
              <line key={x} x1={x} y1="0" x2={x} y2="380" stroke="rgba(148,163,184,0.08)" strokeDasharray="4 6" />
            ))}

            {/* Stylized Continent Silhouettes */}
            <g fill="rgba(53, 214, 242, 0.08)" stroke="rgba(53, 214, 242, 0.28)" strokeWidth="1.2">
              {/* North America */}
              <path d="M 85 75 L 250 62 L 295 110 L 265 170 L 210 205 L 155 185 L 115 140 Z" />
              {/* South America */}
              <path d="M 225 220 L 295 235 L 315 290 L 270 350 L 235 335 L 218 265 Z" />
              {/* Europe */}
              <path d="M 410 72 L 515 65 L 535 120 L 470 142 L 415 130 Z" />
              {/* Africa */}
              <path d="M 420 155 L 510 155 L 538 220 L 502 315 L 448 310 L 412 225 Z" />
              {/* Middle East */}
              <path d="M 518 148 L 592 150 L 605 205 L 542 215 L 515 182 Z" />
              {/* Asia */}
              <path d="M 545 65 L 770 70 L 810 140 L 760 210 L 645 205 L 580 145 Z" />
              {/* Oceania */}
              <path d="M 710 250 L 800 252 L 818 310 L 745 322 L 705 288 Z" />
            </g>

            {/* Country-to-Country Connecting Lines & Moving Signals */}
            {NETWORK_ARCS.map((arc, idx) => (
              <g key={arc.id}>
                <path d={arc.d} fill="none" stroke="rgba(167, 139, 250, 0.35)" strokeWidth="1.4" strokeDasharray="4 4" />
                {!reducedMotion && (
                  <circle r="3.2" fill="#35d6f2">
                    <animateMotion dur={`${4.5 + idx * 0.9}s`} repeatCount="indefinite" path={arc.d} />
                  </circle>
                )}
              </g>
            ))}

            {/* Regional Hub Pulses */}
            {(Object.entries(REGION_COORDS) as ['NA' | 'EU' | 'ME' | 'APAC', { x: number; y: number; label: string }][]).map(
              ([code, pos]) => {
                const isSelected = selectedRegion === 'ALL' || selectedRegion === code;
                return (
                  <g key={code} onClick={() => onSelectRegion(code)} className="cursor-pointer">
                    {!reducedMotion && isSelected && (
                      <circle cx={pos.x} cy={pos.y} r="18" fill="none" stroke="rgba(53,214,242,0.45)" strokeWidth="1">
                        <animate attributeName="r" from="10" to="28" dur="2.8s" repeatCount="indefinite" />
                        <animate attributeName="opacity" from="0.7" to="0" dur="2.8s" repeatCount="indefinite" />
                      </circle>
                    )}
                    <text
                      x={pos.x}
                      y={pos.y + 34}
                      textAnchor="middle"
                      fill={isSelected ? '#cbd5e1' : '#64748b'}
                      fontSize="11"
                      fontWeight="600"
                    >
                      {code}
                    </text>
                  </g>
                );
              },
            )}

            {/* Interactive Incident Markers */}
            {markerPositions.map(({ item, x, y }) => {
              const active = selectedItem?.id === item.id;
              const isVuln = item.kind === 'vulnerability';
              const color = isVuln ? '#a78bfa' : '#35d6f2';
              return (
                <g
                  key={item.id}
                  onClick={() => onSelectItem(item)}
                  className="cursor-pointer"
                  role="button"
                  tabIndex={0}
                  aria-label={item.title.en}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectItem(item);
                    }
                  }}
                >
                  <circle cx={x} cy={y} r={active ? 10 : 7} fill={color} fillOpacity={0.28} stroke={color} strokeWidth="2" />
                  <circle cx={x} cy={y} r={active ? 4.5 : 3.2} fill={active ? '#ffffff' : color} />
                </g>
              );
            })}
          </svg>
        </div>

        {/* Interactive Incident Information Panel */}
        <div className="surface-elevated rounded-2xl p-5 flex flex-col justify-between gap-4">
          {selectedItem ? (
            <>
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="rounded-md bg-[var(--accent-cyan-soft)] px-2.5 py-1 font-semibold text-[var(--accent-cyan)]">
                    {selectedItem.cveId || selectedItem.category}
                  </span>
                  <span className="text-[var(--text-muted)]">{selectedItem.disclosureDate}</span>
                </div>

                <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
                  {pickText(selectedItem.title, lang)}
                </h3>

                <div className="text-xs text-[var(--text-muted)] flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-[var(--accent-violet)] shrink-0" />
                  <span>{selectedItem.regionLabel || 'Global Advisory'}</span>
                </div>

                <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[var(--status-success)]">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  {selectedItem.verificationStatus}
                </div>

                <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                  {pickText(selectedItem.summary, lang)}
                </p>
              </div>

              <div className="pt-3 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2 text-xs">
                <Link to={`/radar/${selectedItem.id}`} className="font-semibold text-[var(--accent-cyan)] hover:underline">
                  {lang === 'ar' ? 'التفاصيل الكاملة' : lang === 'ku' ? 'وردەکاری تەواو' : 'Full Briefing'}
                </Link>
                <a
                  href={selectedItem.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-[var(--text-primary)] hover:text-[var(--accent-cyan)]"
                >
                  {selectedItem.sourceName} <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </>
          ) : (
            <div className="text-sm text-[var(--text-muted)] my-auto text-center">
              {lang === 'ar'
                ? 'اختر أي مؤشر على الخريطة لعرض تفاصيل الحادثة أو الثغرة الموثقة.'
                : lang === 'ku'
                  ? 'هەر نیشانەیەک لەسەر نەخشەکە هەڵبژێرە بۆ بینینی وردەکاری.'
                  : 'Select any marker on the map to inspect verified incident or CVE advisory details.'}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
