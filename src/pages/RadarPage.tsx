import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Radar, ExternalLink, RefreshCw, Info, BarChart3, ShieldAlert, History } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { RADAR_SNAPSHOT_ITEMS, PUBLIC_ATTACK_STATS, type RadarIncident } from '../data/radarData';
import { RadarWorldMap } from '../components/RadarWorldMap';
import { UI_TRANSLATIONS, pickText } from '../i18n/translations';

export const RadarPage: React.FC = () => {
  const { lang } = useApp();
  const [tab, setTab] = useState<'attacks' | 'vulnerabilities' | 'stats' | 'major'>('attacks');
  const [items, setItems] = useState<RadarIncident[]>(RADAR_SNAPSHOT_ITEMS);
  const [feedMode, setFeedMode] = useState<'snapshot' | 'live-kev' | 'stale-cache'>('snapshot');
  const [lastUpdated, setLastUpdated] = useState('Verified Local Snapshot');
  const [loadingLive, setLoadingLive] = useState(false);
  const [liveNotice, setLiveNotice] = useState('');
  const [selectedRegion, setSelectedRegion] = useState<'ALL' | 'NA' | 'EU' | 'ME' | 'APAC'>('ALL');
  const [selectedMapItem, setSelectedMapItem] = useState<RadarIncident | null>(RADAR_SNAPSHOT_ITEMS[0]);

  const applyApiPayload = (data: { mode?: string; stale?: boolean; updatedAt?: string; items?: RadarIncident[] }) => {
    if (Array.isArray(data.items) && data.items.length > 0) {
      const hasLiveIncidents = data.items.some((i) => i.kind === 'incident');
      const hasLiveVulns = data.items.some((i) => i.kind === 'vulnerability');
      const fallbackItems = RADAR_SNAPSHOT_ITEMS.filter((i) => {
        if (i.kind === 'incident' && hasLiveIncidents) return false;
        if (i.kind === 'vulnerability' && hasLiveVulns) return false;
        return true;
      });
      const merged = [...data.items, ...fallbackItems];
      setItems(merged);
      setSelectedMapItem(merged[0]);
      try {
        sessionStorage.setItem('cyberzi_radar_items_cache', JSON.stringify(merged));
      } catch {
        // ignore storage errors
      }
      if (data.mode === 'stale-cache' || data.stale) {
        setFeedMode('stale-cache');
        setLiveNotice(
          lang === 'ar'
            ? `تعذر الوصول للتغذية الخارجية مؤقتاً — يتم عرض آخر نسخة مخزنة من CISA بتاريخ ${data.updatedAt}.`
            : lang === 'ku'
              ? `فیدی دەرەکی بە کاتی بەردەست نییە — دوایین کۆپی هەڵگیراوی CISA لە ${data.updatedAt} پیشان دەدرێت.`
              : `External feed temporarily unreachable — showing last cached CISA feed from ${data.updatedAt}.`,
        );
      } else {
        setFeedMode(data.mode === 'live-kev' ? 'live-kev' : 'snapshot');
        setLiveNotice('');
      }
      setLastUpdated(data.updatedAt || 'Updated');
    }
  };

  const fetchLiveFeed = async () => {
    setLoadingLive(true);
    setLiveNotice('');
    try {
      const res = await fetch('/api/radar');
      if (!res.ok) throw new Error('Feed proxy returned non-200 status');
      const data = await res.json();
      if (Array.isArray(data.items) && data.items.length > 0) {
        applyApiPayload(data);
      } else {
        setFeedMode('snapshot');
        setLastUpdated(data.updatedAt || 'Verified Local Snapshot');
        setLiveNotice(
          lang === 'ar'
            ? 'الخدمة الخارجية غير متاحة في هذه البيئة — يتم عرض البيانات الموثقة محلياً.'
            : lang === 'ku'
              ? 'فیدی دەرەکی ئێستا بەردەست نییە — داتای باوەڕپێکراوی ناوخۆیی پیشان دەدرێت.'
              : 'External CISA KEV feed unreachable in this environment — showing verified local fallback snapshot.',
        );
      }
    } catch {
      setLiveNotice(
        lang === 'ar'
          ? 'تعذر الاتصال بخادم التغذية — تم العرض من النسخة الموثقة المحلية.'
          : lang === 'ku'
            ? 'پەیوەندی بە سێرڤەری فید نەکرا — وەشانی ناوخۆیی پیشان دەدرێت.'
            : 'Advisory proxy unavailable in this environment — displaying verified local snapshot.',
      );
      setFeedMode('snapshot');
    } finally {
      setLoadingLive(false);
    }
  };

  useEffect(() => {
    let active = true;
    fetch('/api/radar')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (active && data) applyApiPayload(data);
      })
      .catch(() => {
        // Graceful offline fallback
      });
    return () => {
      active = false;
    };
  }, []);

  const attacks = items.filter((i) => i.kind === 'incident');
  const vulns = items.filter((i) => i.kind === 'vulnerability');
  const majorEvents = items.filter((i) => i.kind === 'major-event');
  const mapItems = items.filter((i) => selectedRegion === 'ALL' || i.regionCode === selectedRegion);

  return (
    <div className="mx-auto max-w-[1200px] px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-3 max-w-2xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-[var(--border-accent)] bg-[var(--accent-cyan-soft)] px-3 py-1 text-xs font-semibold text-[var(--accent-cyan)]">
            <Radar className="h-3.5 w-3.5" aria-hidden="true" />
            {pickText(UI_TRANSLATIONS.nav.radar, lang)}
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[var(--text-primary)]">
            {lang === 'ar'
              ? 'الرادار السيبراني — استخبارات التهديدات والثغرات'
              : lang === 'ku'
                ? 'ڕاداری سایبەری — هەواڵگری هەڕەشە و کەلێنەکان'
                : 'Cyber Radar — Global Threat Intelligence'}
          </h1>
          <p className="text-[var(--text-muted)]">
            {lang === 'ar'
              ? 'خريطة تفاعلية، أحدث الهجمات الموثقة، تغذية ثغرات CVE من CISA/NVD، وإحصاءات موثقة المصادر.'
              : lang === 'ku'
                ? 'نەخشەی جیهانی جووڵاو، نوێترین هێرشەکان، کەلێنەکانی CVE، و ئامارە سەلمێنراوەکان.'
                : 'Animated global intelligence map, sourced incident summaries, CISA KEV / NVD advisories, and transparent public datasets.'}
          </p>
        </div>

        <div className="surface-card rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center gap-3 shrink-0">
          <div className="text-xs">
            <div className="font-semibold text-[var(--text-primary)]">
              {lang === 'ar' ? 'المصدر:' : lang === 'ku' ? 'سەرچاوە:' : 'Feed:'}{' '}
              {feedMode === 'live-kev'
                ? lang === 'ar'
                  ? 'تغذية CISA KEV والتنبيهات (تحديث تلقائي)'
                  : lang === 'ku'
                    ? 'فیدی CISA KEV و ئاگادارکردنەوەکان'
                    : 'CISA KEV & Advisories Proxy (15-min cache)'
                : feedMode === 'stale-cache'
                  ? lang === 'ar'
                    ? 'نسخة مخزنة مؤقتاً'
                    : lang === 'ku'
                      ? 'کۆپی هەڵگیراو'
                      : 'Stale Cached Feed'
                  : lang === 'ar'
                    ? 'نسخة موثقة محلية'
                    : lang === 'ku'
                      ? 'وەشانی سەلمێنراوی ناوخۆیی'
                      : 'Verified Local Snapshot'}
            </div>
            <div className="text-[var(--text-muted)]">
              {lang === 'ar' ? 'آخر تحديث:' : lang === 'ku' ? 'دوایین نوێکردنەوە:' : 'Last Updated:'} {lastUpdated}
            </div>
          </div>
          <button
            type="button"
            onClick={fetchLiveFeed}
            disabled={loadingLive}
            className="btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loadingLive ? 'animate-spin' : ''}`} />
            {lang === 'ar' ? 'تحديث التغذية' : lang === 'ku' ? 'نوێکردنەوەی فید' : 'Refresh Feed'}
          </button>
        </div>
      </div>

      {liveNotice && (
        <div className="rounded-xl border border-[var(--status-warning)]/40 bg-[var(--status-warning)]/10 p-3.5 text-xs text-[var(--text-primary)] flex items-center gap-2">
          <Info className="h-4 w-4 text-[var(--status-warning)] shrink-0" />
          <span>{liveNotice}</span>
        </div>
      )}

      {/* Main Visual Identity: Animated Global Map */}
      <RadarWorldMap
        items={mapItems}
        selectedItem={selectedMapItem}
        onSelectItem={setSelectedMapItem}
        selectedRegion={selectedRegion}
        onSelectRegion={setSelectedRegion}
      />

      {/* Section Tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'attacks', label: { en: 'A. Latest Cyber Attacks', ar: 'أ. أحدث الهجمات', ku: 'أ. نوێترین هێرشەکان' } },
            { id: 'vulnerabilities', label: { en: 'B. Vulnerability Feed (CVEs)', ar: 'ب. تغذية الثغرات (CVE)', ku: 'ب. کەلێنەکان (CVE)' } },
            { id: 'stats', label: { en: 'C. Attack Statistics', ar: 'ج. إحصاءات الهجمات', ku: 'ج. ئامارەکانی هێرش' } },
            { id: 'major', label: { en: 'D. Major Historical Events', ar: 'د. أحداث تاريخية كبرى', ku: 'د. ڕووداوە مێژووییەکان' } },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-3.5 py-2 rounded-xl text-sm font-medium border transition-colors ${
              tab === t.id
                ? 'bg-[var(--accent-cyan)] text-[#06101f] border-transparent font-semibold'
                : 'border-[var(--border-subtle)] bg-[var(--bg-secondary)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
          >
            {pickText(t.label, lang)}
          </button>
        ))}
      </div>

      {/* A / B / D Cards */}
      {(tab === 'attacks' || tab === 'vulnerabilities' || tab === 'major') && (
        <div className="space-y-4">
          {tab === 'major' && (
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-3.5 text-xs text-[var(--text-muted)] flex items-center gap-2">
              <History className="h-4 w-4 text-[var(--accent-violet)] shrink-0" />
              <span>
                {lang === 'ar'
                  ? 'الأحداث التاريخية مفصولة بوضوح عن تقارير التهديدات وثغرات CVE الحالية.'
                  : lang === 'ku'
                    ? 'ڕووداوە مێژووییەکان بە ڕوونی لە ڕاپۆرتە نوێیەکان و CVE ـکان جیا کراونەتەوە.'
                    : 'Historical milestones are separated clearly from current threat reports and CVE feeds.'}
              </span>
            </div>
          )}

          <div className="grid gap-4 md:grid-cols-2">
            {(tab === 'attacks' ? attacks : tab === 'vulnerabilities' ? vulns : majorEvents).map((item) => (
              <article key={item.id} className="surface-card rounded-2xl p-5 flex flex-col justify-between gap-4">
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="rounded-md bg-[var(--bg-elevated)] px-2.5 py-1 font-semibold text-[var(--accent-cyan)]">
                      {item.cveId || item.category}
                    </span>
                    {item.severity && (
                      <span className="inline-flex items-center gap-1 rounded-md bg-[var(--accent-violet-soft)] px-2.5 py-1 font-semibold text-[var(--accent-violet)]">
                        <ShieldAlert className="h-3.5 w-3.5" /> {item.severity}
                      </span>
                    )}
                  </div>

                  <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
                    <Link to={`/radar/${item.id}`} className="hover:text-[var(--accent-cyan)] transition-colors">
                      {pickText(item.title, lang)}
                    </Link>
                  </h2>

                  {item.affectedTechnology && (
                    <div className="text-xs font-mono text-[var(--text-secondary)]">
                      {lang === 'ar' ? 'التقنية المتأثرة:' : lang === 'ku' ? 'تەکنەلۆژیای کاریگەر:' : 'Affected:'}{' '}
                      {item.affectedTechnology}
                    </div>
                  )}

                  <p className="text-sm text-[var(--text-muted)] leading-relaxed">{pickText(item.summary, lang)}</p>

                  {tab === 'major' && (
                    <p className="text-xs text-[var(--accent-cyan)] leading-relaxed">
                      <strong>{lang === 'ar' ? 'لماذا يهم:' : lang === 'ku' ? 'بۆچی گرنگە:' : 'Why it matters:'}</strong>{' '}
                      {pickText(item.whyItMatters, lang)}
                    </p>
                  )}
                </div>

                <div className="pt-3 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="text-[var(--text-muted)]">
                    {lang === 'ar' ? 'تاريخ النشر:' : lang === 'ku' ? 'بەرواری بڵاوکردنەوە:' : 'Published:'}{' '}
                    <strong className="text-[var(--text-secondary)]">{item.disclosureDate}</strong>
                  </span>
                  <div className="flex items-center gap-3">
                    <Link to={`/radar/${item.id}`} className="font-semibold text-[var(--accent-cyan)] hover:underline">
                      {lang === 'ar' ? 'التفاصيل' : lang === 'ku' ? 'وردەکاری' : 'Details'}
                    </Link>
                    <a
                      href={item.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-[var(--text-primary)] hover:text-[var(--accent-cyan)]"
                    >
                      {item.sourceName} <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* C. Attack Statistics */}
      {tab === 'stats' && (
        <section className="surface-card rounded-2xl p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--accent-cyan)]">
                <BarChart3 className="h-4 w-4" />
                {lang === 'ar'
                  ? 'مجموعة بيانات عامة موثقة'
                  : lang === 'ku'
                    ? 'داتای گشتی سەلمێنراو'
                    : 'Identifiable Public Dataset'}
              </div>
              <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">{PUBLIC_ATTACK_STATS.sourceLabel}</h2>
              <p className="text-xs text-[var(--text-muted)]">
                {lang === 'ar' ? 'النطاق الزمني:' : lang === 'ku' ? 'ماوەی کات:' : 'Date range:'}{' '}
                {PUBLIC_ATTACK_STATS.dateRange}
              </p>
            </div>
            <a
              href={PUBLIC_ATTACK_STATS.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs shrink-0"
            >
              {lang === 'ar' ? 'التقرير الأصلي' : lang === 'ku' ? 'ڕاپۆرتی سەرەکی' : 'Original Report'}{' '}
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>

          <div className="space-y-4">
            {PUBLIC_ATTACK_STATS.metrics.map((m) => (
              <div key={m.label.en} className="space-y-1.5">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[var(--text-primary)] font-medium">{pickText(m.label, lang)}</span>
                  <span className="font-mono font-bold text-[var(--accent-cyan)]">{m.pct}%</span>
                </div>
                <div className="h-3 w-full rounded-full bg-[var(--bg-elevated)] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[var(--accent-cyan)] to-[var(--accent-violet)]"
                    style={{ width: `${m.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="surface-elevated rounded-xl p-4 space-y-1.5 text-xs text-[var(--text-muted)]">
            <p>
              <strong className="text-[var(--text-primary)]">
                {lang === 'ar' ? 'ما تمثله البيانات:' : lang === 'ku' ? 'ئەمە چی پیشان دەدات:' : 'What this represents:'}
              </strong>{' '}
              {PUBLIC_ATTACK_STATS.represents}
            </p>
            <p>
              <strong className="text-[var(--text-primary)]">
                {lang === 'ar' ? 'الحدود والقيود:' : lang === 'ku' ? 'سنووردارکردنەکان:' : 'Limitations:'}
              </strong>{' '}
              {PUBLIC_ATTACK_STATS.limitations}
            </p>
          </div>
        </section>
      )}
    </div>
  );
};
