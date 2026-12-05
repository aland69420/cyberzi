import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, ExternalLink, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { RADAR_SNAPSHOT_ITEMS, type RadarIncident } from '../data/radarData';
import { pickText } from '../i18n/translations';

function findInLocalSources(itemId: string | undefined): RadarIncident | null {
  if (!itemId) return null;
  const fromSnapshot = RADAR_SNAPSHOT_ITEMS.find((r) => r.id === itemId);
  if (fromSnapshot) return fromSnapshot;
  try {
    const cached = sessionStorage.getItem('cyberzi_radar_items_cache');
    if (cached) {
      const parsed = JSON.parse(cached) as RadarIncident[];
      const match = parsed.find((r) => r.id === itemId);
      if (match) return match;
    }
  } catch {
    // ignore
  }
  return null;
}

export const RadarDetailPage: React.FC = () => {
  const { itemId } = useParams<{ itemId: string }>();
  const { lang } = useApp();
  const [item, setItem] = useState<RadarIncident | null>(() => findInLocalSources(itemId));
  const [checkingLive, setCheckingLive] = useState(() => !findInLocalSources(itemId));

  useEffect(() => {
    const localMatch = findInLocalSources(itemId);
    if (localMatch) {
      setItem(localMatch);
      setCheckingLive(false);
      return;
    }
    let active = true;
    setCheckingLive(true);
    fetch('/api/radar')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!active || !Array.isArray(data?.items)) return;
        const found = (data.items as RadarIncident[]).find((r) => r.id === itemId) || null;
        setItem(found);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setCheckingLive(false);
      });
    return () => {
      active = false;
    };
  }, [itemId]);

  if (checkingLive) {
    return (
      <div className="mx-auto max-w-[900px] px-4 py-16 text-center text-sm text-[var(--text-muted)]">
        {lang === 'ar'
          ? 'جارٍ تحميل تفاصيل التنبيه...'
          : lang === 'ku'
            ? 'بارکردنی وردەکاری ئاگادارکردنەوە...'
            : 'Loading advisory details...'}
      </div>
    );
  }

  if (!item) {
    return (
      <div className="mx-auto max-w-[900px] px-4 py-16 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold">
          {lang === 'ar' ? 'التنبيه غير موجود' : lang === 'ku' ? 'ئاگادارکردنەوە نەدۆزرایەوە' : 'Advisory not found'}
        </h1>
        <Link to="/radar" className="btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm">
          <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
          {lang === 'ar' ? 'العودة إلى الرادار' : lang === 'ku' ? 'گەڕانەوە بۆ ڕادار' : 'Back to Cyber Radar'}
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[860px] px-4 sm:px-6 py-10 space-y-6">
      <Link
        to="/radar"
        className="inline-flex items-center gap-2 text-sm font-medium text-[var(--text-muted)] hover:text-[var(--accent-cyan)]"
      >
        <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
        {lang === 'ar' ? 'العودة إلى الرادار السيبراني' : lang === 'ku' ? 'گەڕانەوە بۆ ڕادار' : 'Back to Cyber Radar'}
      </Link>

      <article className="surface-card rounded-2xl p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-md bg-[var(--bg-elevated)] px-2.5 py-1 font-semibold text-[var(--accent-cyan)]">
            {item.cveId || item.category}
          </span>
          <span className="rounded-md bg-[var(--accent-violet-soft)] px-2.5 py-1 font-semibold text-[var(--accent-violet)]">
            {item.verificationStatus}
          </span>
        </div>

        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
          {pickText(item.title, lang)}
        </h1>

        <div className="grid gap-3 sm:grid-cols-3 text-xs surface-elevated rounded-xl p-4">
          <div>
            <span className="text-[var(--text-muted)] block">
              {lang === 'ar' ? 'تاريخ الحدث / التنبيه' : lang === 'ku' ? 'بەرواری ڕووداو' : 'Incident / Advisory Date'}
            </span>
            <strong className="text-[var(--text-primary)]">{item.incidentDate}</strong>
          </div>
          <div>
            <span className="text-[var(--text-muted)] block">
              {lang === 'ar' ? 'تاريخ الإفصاح العام' : lang === 'ku' ? 'بەرواری بڵاوبوونەوە' : 'Public Disclosure Date'}
            </span>
            <strong className="text-[var(--text-primary)]">{item.disclosureDate}</strong>
          </div>
          <div>
            <span className="text-[var(--text-muted)] block">
              {lang === 'ar' ? 'النطاق المبلغ عنه' : lang === 'ku' ? 'ناوچەی ڕاپۆرت' : 'Reported Scope'}
            </span>
            <strong className="text-[var(--text-primary)]">{item.regionLabel || 'Global'}</strong>
          </div>
        </div>

        <div className="space-y-3 text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
          <p>{pickText(item.summary, lang)}</p>
          <div className="rounded-xl border border-[var(--border-accent)] bg-[var(--accent-cyan-soft)] p-4 flex items-start gap-2.5">
            <ShieldCheck className="h-5 w-5 text-[var(--accent-cyan)] shrink-0 mt-0.5" />
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-cyan)] mb-1">
                {lang === 'ar' ? 'أهمية الحدث' : lang === 'ku' ? 'گرنگی ڕووداوەکە' : 'Why This Matters'}
              </div>
              <p className="text-sm text-[var(--text-primary)]">{pickText(item.whyItMatters, lang)}</p>
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-[var(--text-muted)]">
            {lang === 'ar' ? 'المصدر:' : lang === 'ku' ? 'سەرچاوە:' : 'Source Attribution:'} {item.sourceName}
          </span>
          <a
            href={item.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm"
          >
            {lang === 'ar' ? 'قراءة المصدر الأصلي' : lang === 'ku' ? 'خوێندنەوەی سەرچاوە' : 'Read Original Source'}{' '}
            <ExternalLink className="h-4 w-4" />
          </a>
        </div>
      </article>
    </div>
  );
};
