import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Crosshair,
  ExternalLink,
  Gauge,
  MapPin,
  Radar,
  Shield,
  Terminal,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { HeroCanvas } from '../components/HeroCanvas';
import { getDailyChallenge } from '../data/challengesData';
import { pickText } from '../i18n';

interface RadarPreviewItem {
  id: string;
  headline: string;
  category: string;
  publishedDate: string;
  sourceName: string;
  sourceUrl: string;
}

export function HomePage() {
  const { t, language } = useApp();
  const [radarPreview, setRadarPreview] = useState<RadarPreviewItem[]>([]);
  const [radarUpdated, setRadarUpdated] = useState<string>('');
  const dailyChallenge = getDailyChallenge();

  useEffect(() => {
    let active = true;
    fetch('/api/radar')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data) return;
        setRadarPreview((data.incidents || []).slice(0, 3));
        setRadarUpdated(data.lastUpdated || '');
      })
      .catch(() => {
        // Quietly keep empty preview if offline
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 pt-8 sm:px-6 lg:pt-12">
      {/* Hero Section */}
      <section className="grid items-center gap-10 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#0891B2]/35 bg-[#0891B2]/10 px-3.5 py-1.5 text-xs font-semibold text-[#0891B2] dark:border-[#35D6F2]/35 dark:bg-[#35D6F2]/10 dark:text-[#35D6F2]">
            <Shield className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.home.exhibitionPill}</span>
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight text-[#0B132B] sm:text-5xl sm:leading-[1.1] dark:text-[#F4F6FC]">
            <span className="block">{t.brand.headlineTop}</span>
            <span className="mt-1 block bg-gradient-to-r from-[#0891B2] to-[#6D28D9] bg-clip-text text-transparent dark:from-[#35D6F2] dark:to-[#8965FF]">
              {t.brand.headlineBottom}
            </span>
          </h1>

          <p className="max-w-xl text-base leading-relaxed text-[#475569] sm:text-lg dark:text-[#A8B2C7]">
            {t.brand.tagline}
          </p>

          <div className="flex flex-wrap gap-3 pt-1">
            <Link to="/education" className="cz-btn-primary">
              <span>{t.home.exploreCta}</span>
              <ArrowRight className="h-4 w-4 rtl:rotate-180" />
            </Link>
            <Link to="/challenges" className="cz-btn-secondary">
              <Crosshair className="h-4 w-4" />
              <span>{t.home.challengeCta}</span>
            </Link>
          </div>
        </div>

        <div className="lg:col-span-6">
          <HeroCanvas />
        </div>
      </section>

      {/* 1. Three Prominent Destination Cards */}
      <section className="mt-20">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-[#0B132B] dark:text-[#F4F6FC]">
            {t.home.destinationsTitle}
          </h2>
          <p className="mt-1.5 text-sm text-[#475569] dark:text-[#A8B2C7]">
            {t.home.destinationsSubtitle}
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          <Link to="/education" className="cz-card-interactive group flex flex-col justify-between p-6">
            <div>
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0891B2]/12 text-[#0891B2] dark:bg-[#35D6F2]/15 dark:text-[#35D6F2]">
                <BookOpen className="h-6 w-6" />
              </div>
              <h3 className="mt-4 text-lg font-bold text-[#0B132B] dark:text-[#F4F6FC]">
                {t.home.eduCardTitle}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#475569] dark:text-[#A8B2C7]">
                {t.home.eduCardDesc}
              </p>
            </div>
            <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0891B2] dark:text-[#35D6F2]">
              {t.education.startLesson}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1 rtl:rotate-180" />
            </span>
          </Link>

          <Link to="/lab" className="cz-card-interactive group flex flex-col justify-between p-6">
            <div>
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#6D28D9]/12 text-[#6D28D9] dark:bg-[#8965FF]/15 dark:text-[#8965FF]">
                <Terminal className="h-6 w-6" />
              </div>
              <h3 className="mt-4 text-lg font-bold text-[#0B132B] dark:text-[#F4F6FC]">
                {t.home.labCardTitle}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#475569] dark:text-[#A8B2C7]">
                {t.home.labCardDesc}
              </p>
            </div>
            <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#6D28D9] dark:text-[#C4B5FD]">
              {t.lab.openLab}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1 rtl:rotate-180" />
            </span>
          </Link>

          <Link to="/radar" className="cz-card-interactive group flex flex-col justify-between p-6">
            <div>
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0891B2]/12 text-[#0891B2] dark:bg-[#35D6F2]/15 dark:text-[#35D6F2]">
                <Radar className="h-6 w-6" />
              </div>
              <h3 className="mt-4 text-lg font-bold text-[#0B132B] dark:text-[#F4F6FC]">
                {t.home.radarCardTitle}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#475569] dark:text-[#A8B2C7]">
                {t.home.radarCardDesc}
              </p>
            </div>
            <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0891B2] dark:text-[#35D6F2]">
              {t.home.radarPreviewLink}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1 rtl:rotate-180" />
            </span>
          </Link>
        </div>
      </section>

      {/* 2. Featured Operation Zero Panel */}
      <section className="mt-16 overflow-hidden rounded-3xl border border-[#8965FF]/40 bg-gradient-to-br from-[#0B1328] via-[#111B35] to-[#1D1746] p-7 text-[#F4F6FC] shadow-2xl sm:p-10">
        <div className="grid items-center gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#35D6F2]/40 bg-[#35D6F2]/10 px-3 py-1 text-xs font-semibold text-[#35D6F2]">
              <Users className="h-3.5 w-3.5" />
              {t.home.opZeroEyebrow}
            </span>
            <h2 className="text-2xl font-extrabold sm:text-3xl">{t.home.opZeroTitle}</h2>
            <p className="max-w-2xl text-sm leading-relaxed text-[#A8B2C7] sm:text-base">
              {t.home.opZeroDesc}
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/operation-zero"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#35D6F2] px-5 py-2.5 text-sm font-bold text-[#080D1B] transition hover:bg-[#5BE0F7]"
              >
                {t.home.opZeroJoinBtn}
                <ArrowRight className="h-4 w-4 rtl:rotate-180" />
              </Link>
              <Link
                to="/operation-zero/display"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#35D6F2]/40 bg-[#111B35] px-4 py-2.5 text-sm font-semibold text-[#F4F6FC] hover:border-[#35D6F2]"
              >
                {t.home.opZeroDisplayBtn}
              </Link>
              <Link
                to="/operation-zero/facilitator"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#8965FF]/40 bg-[#111B35] px-4 py-2.5 text-sm font-semibold text-[#C4B5FD] hover:border-[#8965FF]"
              >
                {t.home.opZeroFacilitatorBtn}
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 lg:col-span-4">
            {[
              { team: 'Team 1', role: 'Threat Intelligence' },
              { team: 'Team 2', role: 'Digital Forensics' },
              { team: 'Team 3', role: 'Incident Response' },
              { team: 'Team 4', role: 'SOC Analyst' },
            ].map((item) => (
              <div
                key={item.team}
                className="rounded-2xl border border-[#23335E] bg-[#080D1B]/80 p-3.5"
              >
                <span className="text-[11px] font-mono uppercase tracking-wider text-[#35D6F2]">
                  {item.team}
                </span>
                <p className="mt-1 text-xs font-semibold text-[#F4F6FC]">{item.role}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Cyber Radar Preview & 4. Challenges / Score Preview */}
      <section className="mt-16 grid gap-8 lg:grid-cols-12">
        <div className="cz-card p-6 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xl font-bold text-[#0B132B] dark:text-[#F4F6FC]">
              {t.home.radarPreviewTitle}
            </h2>
            <Link
              to="/radar"
              className="text-xs font-semibold text-[#0891B2] hover:underline dark:text-[#35D6F2]"
            >
              {t.home.radarPreviewLink} →
            </Link>
          </div>

          <div className="mt-4 space-y-3">
            {radarPreview.length === 0 ? (
              <p className="text-sm text-[#475569] dark:text-[#A8B2C7]">
                Loading advisory digest...
              </p>
            ) : (
              radarPreview.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-[#D2DCEB] bg-[#F8FAFC] p-4 dark:border-[#23335E] dark:bg-[#0B1328]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="rounded-md bg-[#0891B2]/12 px-2 py-0.5 font-semibold text-[#0891B2] dark:bg-[#35D6F2]/15 dark:text-[#35D6F2]">
                      {item.category}
                    </span>
                    <span className="font-mono text-[#475569] dark:text-[#A8B2C7]">
                      {item.publishedDate}
                    </span>
                  </div>
                  <h3 className="mt-2 text-sm font-semibold text-[#0B132B] dark:text-[#F4F6FC]">
                    {item.headline}
                  </h3>
                  <a
                    href={item.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-[#0891B2] hover:underline dark:text-[#35D6F2]"
                  >
                    {item.sourceName}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              ))
            )}
          </div>
          {radarUpdated && (
            <p className="mt-3 text-[11px] font-mono text-[#475569] dark:text-[#A8B2C7]">
              {t.radar.lastUpdated}: {new Date(radarUpdated).toLocaleString()}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-6 lg:col-span-5">
          {/* Challenge & Score Card */}
          <div className="cz-card flex-1 p-6">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#6D28D9] dark:text-[#C4B5FD]">
              <Gauge className="h-4 w-4" />
              <span>{t.challenges.dailyBanner}</span>
            </div>
            <h2 className="mt-2 text-xl font-bold text-[#0B132B] dark:text-[#F4F6FC]">
              {t.home.challengePreviewTitle}
            </h2>
            <p className="mt-2 text-sm text-[#475569] dark:text-[#A8B2C7]">
              {t.home.challengePreviewDesc}
            </p>
            <div className="mt-4 rounded-xl border border-[#D2DCEB] bg-[#F8FAFC] p-3.5 dark:border-[#23335E] dark:bg-[#0B1328]">
              <div className="text-xs font-mono text-[#0891B2] dark:text-[#35D6F2]">
                TODAY: {dailyChallenge.category}
              </div>
              <div className="mt-1 text-sm font-semibold text-[#0B132B] dark:text-[#F4F6FC]">
                {pickText(dailyChallenge.title, language)}
              </div>
            </div>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link to="/challenges" className="cz-btn-primary">
                {t.home.openChallenges}
              </Link>
              <Link to="/security-score" className="cz-btn-secondary">
                {t.home.takeScoreCheck}
              </Link>
            </div>
          </div>

          {/* Local Relevance: Iraq & Kurdistan */}
          <div className="cz-card p-6">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#0891B2] dark:text-[#35D6F2]">
              <MapPin className="h-4 w-4" />
              <span>{t.nav.localSafety}</span>
            </div>
            <h3 className="mt-2 text-lg font-bold text-[#0B132B] dark:text-[#F4F6FC]">
              {t.home.localSpotlightTitle}
            </h3>
            <p className="mt-1.5 text-sm text-[#475569] dark:text-[#A8B2C7]">
              {t.home.localSpotlightDesc}
            </p>
            <Link
              to="/local-safety"
              className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0891B2] hover:underline dark:text-[#35D6F2]"
            >
              {t.home.readGuide}
              <ArrowRight className="h-4 w-4 rtl:rotate-180" />
            </Link>
          </div>
        </div>
      </section>

      {/* 5. Mission Section */}
      <section className="mt-16 cz-card p-7 sm:p-10">
        <div className="max-w-3xl">
          <h2 className="text-2xl font-bold text-[#0B132B] dark:text-[#F4F6FC]">
            {t.brand.missionTitle}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#475569] sm:text-base dark:text-[#A8B2C7]">
            {t.brand.missionBody}
          </p>
        </div>
      </section>
    </div>
  );
}
