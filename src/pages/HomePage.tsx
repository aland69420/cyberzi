import React from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  FlaskConical,
  Radar,
  ShieldAlert,
  ArrowRight,
  Zap,
  ShieldCheck,
  FileCheck2,
} from 'lucide-react';
import { HeroCanvas } from '../components/HeroCanvas';
import { useApp } from '../context/AppContext';
import { UI_TRANSLATIONS, pickText } from '../i18n/translations';
import { OP_ZERO_ROLES } from '../data/opZeroData';

export const HomePage: React.FC = () => {
  const { lang } = useApp();

  const pillars = [
    {
      to: '/academy',
      icon: BookOpen,
      title: pickText(UI_TRANSLATIONS.nav.academy, lang),
      desc:
        lang === 'ar'
          ? '14 موضوعاً تفاعلياً متدرجاً للمبتدئ والمتوسط والمتقدم مرتبطة مباشرة بالتطبيق العملي.'
          : lang === 'ku'
            ? '١٤ بابەتی فێرکاری ڕێکخراو بۆ ئاستی سەرەتایی، ناوەندی، و پێشکەوتوو.'
            : '14 structured cybersecurity modules across Beginner, Intermediate, and Advanced levels.',
      cta: lang === 'ar' ? 'افتح الأكاديمية' : lang === 'ku' ? 'ئەکادیمیا بکەرەوە' : 'Open Cyber Academy',
    },
    {
      to: '/lab',
      icon: FlaskConical,
      badge: '8 Labs',
      title: pickText(UI_TRANSLATIONS.nav.lab, lang),
      desc:
        lang === 'ar'
          ? '8 مختبرات عملية معزولة: التشفير، XSS، حقن SQL، الشبكات، التحقيق الرقمي، والاستجابة للحوادث.'
          : lang === 'ku'
            ? '٨ تاقیگەی پراکتیکی دابڕاو: کۆدکردن، XSS، SQLi، تۆڕ، لێکۆڵینەوە، و وەڵامدانەوە.'
            : '8 safe, sandboxed simulations covering encryption, XSS, SQLi, network firewalls, forensics, and IR.',
      cta: lang === 'ar' ? 'ادخل المختبر' : lang === 'ku' ? 'بچۆ ناو تاقیگە' : 'Open Cyber Lab',
    },
    {
      to: '/radar',
      icon: Radar,
      title: pickText(UI_TRANSLATIONS.nav.radar, lang),
      desc:
        lang === 'ar'
          ? 'لوحة تهديدات موثقة بخريطة عالمية متحركة وأحدث الحوادث وثغرات CVE والبيانات الإحصائية.'
          : lang === 'ku'
            ? 'داشبۆردی هەواڵگری هەڕەشە بە نەخشەی جیهانی جووڵاو و کەلێنەکانی CVE.'
            : 'Animated global intelligence map, sourced threat summaries, CVE advisories, and public datasets.',
      cta: lang === 'ar' ? 'عرض الرادار' : lang === 'ku' ? 'ڕادار ببینە' : 'Open Cyber Radar',
    },
  ];

  return (
    <div>
      {/* 1. Hero Section with Continuous Autonomous Network Animation */}
      <section className="relative overflow-hidden border-b border-[var(--border-subtle)] bg-[var(--bg-primary)]">
        <HeroCanvas />
        <div className="relative z-10 mx-auto max-w-[1200px] px-4 sm:px-6 py-20 sm:py-28 lg:py-32">
          <div className="max-w-2xl space-y-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-[var(--border-accent)] bg-[var(--bg-secondary)]/85 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-[var(--accent-cyan)]">
              {pickText(UI_TRANSLATIONS.home.eyebrow, lang)}
            </span>

            <h1 className="font-display text-3xl sm:text-5xl lg:text-[3.25rem] font-bold leading-[1.1] text-[var(--text-primary)]">
              <span className="block">{pickText(UI_TRANSLATIONS.home.headlineLine1, lang)}</span>
              <span className="block text-[var(--accent-cyan)] mt-1">
                {pickText(UI_TRANSLATIONS.home.headlineLine2, lang)}
              </span>
            </h1>

            <p className="text-base sm:text-lg text-[var(--text-muted)] leading-relaxed max-w-xl">
              {pickText(UI_TRANSLATIONS.home.subheadline, lang)}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                to="/explore"
                className="btn-primary inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm"
              >
                {pickText(UI_TRANSLATIONS.home.ctaExplore, lang)}
                <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
              </Link>
              <Link
                to="/operation-zero"
                className="btn-secondary inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm bg-[var(--bg-secondary)]/85"
              >
                <ShieldAlert className="h-4 w-4 text-[var(--accent-violet)]" aria-hidden="true" />
                {pickText(UI_TRANSLATIONS.home.ctaOpZero, lang)}
              </Link>
              <Link
                to="/explore#cyber-integrity"
                className="btn-secondary inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm bg-[var(--bg-secondary)]/85"
              >
                <FileCheck2 className="h-4 w-4 text-[var(--accent-cyan)]" aria-hidden="true" />
                {pickText(UI_TRANSLATIONS.home.ctaIntegrity, lang)}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Container */}
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 space-y-20 pt-16">
        {/* 2. Three Explore Destination Cards */}
        <section id="explore-pillars" className="space-y-8 scroll-mt-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl space-y-2">
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
                {pickText(UI_TRANSLATIONS.home.pillarsTitle, lang)}
              </h2>
              <p className="text-sm sm:text-base text-[var(--text-muted)]">
                {pickText(UI_TRANSLATIONS.home.pillarsSubtitle, lang)}
              </p>
            </div>
            <Link to="/explore" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--accent-cyan)] hover:underline">
              {pickText(UI_TRANSLATIONS.nav.explore, lang)}
              <ArrowRight className="h-4 w-4 rtl:rotate-180" />
            </Link>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {pillars.map((p) => {
              const Icon = p.icon;
              return (
                <Link
                  key={p.to}
                  to={p.to}
                  className="surface-card rounded-2xl p-6 flex flex-col justify-between gap-6 hover:border-[var(--border-accent)] transition-colors group"
                >
                  <div className="space-y-3">
                    <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--accent-cyan-soft)] text-[var(--accent-cyan)]">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <h3 className="font-display text-xl font-bold text-[var(--text-primary)] group-hover:text-[var(--accent-cyan)] transition-colors">
                      {p.title}
                    </h3>
                    <p className="text-sm text-[var(--text-muted)] leading-relaxed">{p.desc}</p>
                  </div>
                  <div className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--accent-cyan)]">
                    <span>{p.cta}</span>
                    <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* 4. Featured Operation Zero Section */}
        <section className="surface-card rounded-3xl p-6 sm:p-10 border border-[var(--accent-violet)]/35 relative overflow-hidden">
          <div className="grid gap-8 lg:grid-cols-5 lg:items-center">
            <div className="lg:col-span-3 space-y-4">
              <span className="inline-flex items-center gap-2 rounded-full bg-[var(--accent-violet-soft)] px-3 py-1 text-xs font-semibold text-[var(--accent-violet)]">
                <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                {pickText(UI_TRANSLATIONS.home.opZeroFeaturedBadge, lang)}
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
                {pickText(UI_TRANSLATIONS.nav.opZero, lang)} — Case 001: The Silent Breach
              </h2>
              <p className="text-sm sm:text-base text-[var(--text-muted)] leading-relaxed">
                {pickText(UI_TRANSLATIONS.home.opZeroDesc, lang)}
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link to="/operation-zero" className="btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm">
                  {pickText(UI_TRANSLATIONS.home.joinOpZero, lang)}
                  <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                </Link>
                <Link to="/operation-zero/facilitator" className="btn-secondary inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm">
                  {pickText(UI_TRANSLATIONS.home.facilitatorConsole, lang)}
                </Link>
              </div>
            </div>

            <div className="lg:col-span-2 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-1">
              {OP_ZERO_ROLES.map((r) => (
                <div key={r.id} className="surface-elevated rounded-xl px-4 py-3 flex items-center justify-between gap-2">
                  <span className="text-xs sm:text-sm font-semibold text-[var(--text-primary)]">{pickText(r.title, lang)}</span>
                  <span className="font-mono text-[11px] text-[var(--accent-violet)] shrink-0">{r.badgeCode}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 5. CyberZi Challenges Preview & Digital Security Score */}
        <section className="surface-card rounded-2xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">
              {pickText(UI_TRANSLATIONS.home.challengePreviewTitle, lang)}
            </h2>
            <p className="text-sm text-[var(--text-muted)] leading-relaxed">
              {pickText(UI_TRANSLATIONS.home.challengePreviewDesc, lang)}
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link to="/challenges" className="btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm">
              <Zap className="h-4 w-4" /> {pickText(UI_TRANSLATIONS.nav.challenges, lang)}
            </Link>
            <Link to="/security-score" className="btn-secondary inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm">
              <ShieldCheck className="h-4 w-4 text-[var(--accent-cyan)]" /> {pickText(UI_TRANSLATIONS.home.takeScoreTest, lang)}
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
};
