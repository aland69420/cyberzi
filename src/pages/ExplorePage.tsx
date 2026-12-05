import React, { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BookOpen, FlaskConical, Radar, ArrowRight, Compass } from 'lucide-react';
import { CyberIntegrityTool } from '../components/CyberIntegrityTool';
import { useApp } from '../context/AppContext';
import { UI_TRANSLATIONS, pickText } from '../i18n/translations';

export const ExplorePage: React.FC = () => {
  const { lang } = useApp();
  const location = useLocation();

  useEffect(() => {
    if (location.hash === '#cyber-integrity') {
      const el = document.getElementById('cyber-integrity');
      el?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [location.hash]);

  const destinations = [
    {
      to: '/academy',
      icon: BookOpen,
      badge: { en: 'THEORY & LEARNING PATHS', ar: 'التعلّم النظري المنظم', ku: 'فێربوونی تیۆری ڕێکخراو' },
      title: pickText(UI_TRANSLATIONS.nav.academy, lang),
      desc: {
        en: 'Structured cybersecurity concepts across 8 core domains and Beginner, Intermediate, and Advanced levels—linked directly to hands-on Cyber Labs.',
        ar: 'مفاهيم الأمن السيبراني المنظمة عبر المستويات المبتدئة والمتوسطة والمتقدمة، مرتبطة مباشرة بالتطبيق العملي في المختبر.',
        ku: 'چەمکەکانی ئاسایشی سایبەری بە شێوەیەکی ڕێکخراو بۆ ئاستی سەرەتایی و ناوەندی و پێشکەوتوو، بەستراوە بە تاقیگەکانەوە.',
      },
      cta: { en: 'Open Cyber Academy', ar: 'افتح أكاديمية سايبر', ku: 'ئەکادیمیای سایبەر بکەرەوە' },
      accent: 'cyan',
    },
    {
      to: '/lab',
      icon: FlaskConical,
      badge: { en: 'PRACTICAL SAFE SIMULATIONS', ar: 'التطبيق العملي المعزول', ku: 'ڕاهێنانی پراکتیکی دابڕاو' },
      title: pickText(UI_TRANSLATIONS.nav.lab, lang),
      desc: {
        en: 'Eight isolated browser-based security workbenches covering cryptography, XSS, SQL injection, firewalls, digital forensics, phishing, passwords, and incident response.',
        ar: 'ثمانية مختبرات تفاعلية معزولة للتشفير وXSS وحقن SQL والجدران النارية والتحقيق الرقمي والتصيد وكلمات المرور والاستجابة للحوادث.',
        ku: 'هەشت تاقیگەی دابڕاو لە وێبگەڕدا بۆ کۆدکردن، XSS، SQLi، فایەروۆڵ، لێکۆڵینەوەی دیجیتاڵی، فیشینگ، وشەی نهێنی، و وەڵامدانەوە.',
      },
      cta: { en: 'Open Cyber Lab', ar: 'ادخل المختبر السيبراني', ku: 'تاقیگەی سایبەری بکەرەوە' },
      accent: 'violet',
    },
    {
      to: '/radar',
      icon: Radar,
      badge: { en: 'THREAT INTELLIGENCE & CVES', ar: 'معلومات التهديدات والثغرات', ku: 'هەواڵگری هەڕەشە و کەلێنەکان' },
      title: pickText(UI_TRANSLATIONS.nav.radar, lang),
      desc: {
        en: 'Interactive threat-intelligence dashboard with an animated global incident map, recent reported attacks, CVE advisories, verifiable datasets, and historical milestones.',
        ar: 'لوحة استخبارات التهديدات بخريطة عالمية متحركة، أحدث الهجمات الموثقة، ثغرات CVE، بيانات إحصائية مع مصادرها، وأحداث تاريخية كبرى.',
        ku: 'داشبۆردی هەواڵگری هەڕەشە بە نەخشەی جیهانی جووڵاو، نوێترین هێرشەکان، کەلێنەکانی CVE، و ئامارە سەلمێنراوەکان.',
      },
      cta: { en: 'Open Cyber Radar', ar: 'افتح الرادار السيبراني', ku: 'ڕاداری سایبەری بکەرەوە' },
      accent: 'cyan',
    },
  ] as const;

  return (
    <div className="mx-auto max-w-[1200px] px-4 sm:px-6 py-12 space-y-10">
      <div className="space-y-3 max-w-2xl">
        <span className="inline-flex items-center gap-2 rounded-full border border-[var(--border-accent)] bg-[var(--accent-cyan-soft)] px-3 py-1 text-xs font-semibold text-[var(--accent-cyan)]">
          <Compass className="h-3.5 w-3.5" aria-hidden="true" />
          {pickText(UI_TRANSLATIONS.nav.explore, lang)}
        </span>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[var(--text-primary)]">
          {pickText(UI_TRANSLATIONS.home.pillarsTitle, lang)}
        </h1>
        <p className="text-[var(--text-muted)] text-base leading-relaxed">
          {pickText(UI_TRANSLATIONS.home.pillarsSubtitle, lang)}
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {destinations.map((item) => {
          const Icon = item.icon;
          const isViolet = item.accent === 'violet';
          return (
            <Link
              key={item.to}
              to={item.to}
              className="surface-card rounded-3xl p-7 flex flex-col justify-between gap-8 hover:border-[var(--border-accent)] transition-all group"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div
                    className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl ${
                      isViolet
                        ? 'bg-[var(--accent-violet-soft)] text-[var(--accent-violet)]'
                        : 'bg-[var(--accent-cyan-soft)] text-[var(--accent-cyan)]'
                    }`}
                  >
                    <Icon className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <span
                    className={`text-[10px] font-mono font-semibold uppercase tracking-wider ${
                      isViolet ? 'text-[var(--accent-violet)]' : 'text-[var(--accent-cyan)]'
                    }`}
                  >
                    {pickText(item.badge, lang)}
                  </span>
                </div>

                <h2 className="font-display text-2xl font-bold text-[var(--text-primary)] group-hover:text-[var(--accent-cyan)] transition-colors">
                  {item.title}
                </h2>
                <p className="text-sm text-[var(--text-muted)] leading-relaxed">{pickText(item.desc, lang)}</p>
              </div>

              <div
                className={`inline-flex items-center gap-2 text-sm font-semibold ${
                  isViolet ? 'text-[var(--accent-violet)]' : 'text-[var(--accent-cyan)]'
                }`}
              >
                <span>{pickText(item.cta, lang)}</span>
                <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
              </div>
            </Link>
          );
        })}
      </div>

      {/* Cyber Integrity SHA-256 Tool */}
      <CyberIntegrityTool />

      {/* About CyberZi + Digital Safety in Iraq & Kurdistan */}
      <section className="grid gap-6 md:grid-cols-2">
        <div className="surface-elevated rounded-2xl p-6 space-y-3">
          <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
            {pickText(UI_TRANSLATIONS.home.missionTitle, lang)}
          </h2>
          <p className="text-sm text-[var(--text-muted)] leading-relaxed">
            {pickText(UI_TRANSLATIONS.home.missionBody, lang)}
          </p>
          <Link to="/about" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-cyan)] hover:underline">
            {pickText(UI_TRANSLATIONS.nav.about, lang)} <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
          </Link>
        </div>

        <Link
          to="/safety-guide"
          className="surface-card rounded-2xl p-6 space-y-3 hover:border-[var(--border-accent)] transition-colors group"
        >
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--accent-cyan)]">
            <Compass className="h-4 w-4" />
            {pickText(UI_TRANSLATIONS.nav.safetyGuide, lang)}
          </div>
          <h2 className="font-display text-xl font-bold text-[var(--text-primary)] group-hover:text-[var(--accent-cyan)] transition-colors">
            {pickText(UI_TRANSLATIONS.home.regionalCardTitle, lang)}
          </h2>
          <p className="text-sm text-[var(--text-muted)] leading-relaxed">
            {pickText(UI_TRANSLATIONS.home.regionalCardDesc, lang)}
          </p>
        </Link>
      </section>
    </div>
  );
};
