import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { CyberziLogo } from './CyberziLogo';
import { useApp } from '../context/AppContext';
import { UI_TRANSLATIONS, pickText } from '../i18n/translations';

export const Footer: React.FC = () => {
  const { lang, reducedMotion, toggleReducedMotion } = useApp();

  return (
    <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-secondary)] mt-20">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 py-12">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <CyberziLogo />
            <p className="text-sm text-[var(--text-muted)] leading-relaxed">
              {pickText(UI_TRANSLATIONS.footer.tagline, lang)}
            </p>
            <p className="text-xs text-[var(--text-muted)] flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-[var(--accent-cyan)] shrink-0" aria-hidden="true" />
              <span>{pickText(UI_TRANSLATIONS.footer.disclaimer, lang)}</span>
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-3">
              {pickText(UI_TRANSLATIONS.nav.explore, lang)}
            </h3>
            <ul className="space-y-2 text-sm text-[var(--text-muted)]">
              <li><Link to="/academy" className="hover:text-[var(--accent-cyan)] transition-colors">{pickText(UI_TRANSLATIONS.nav.academy, lang)}</Link></li>
              <li><Link to="/lab" className="hover:text-[var(--accent-cyan)] transition-colors">{pickText(UI_TRANSLATIONS.nav.lab, lang)}</Link></li>
              <li><Link to="/radar" className="hover:text-[var(--accent-cyan)] transition-colors">{pickText(UI_TRANSLATIONS.nav.radar, lang)}</Link></li>
              <li><Link to="/operation-zero" className="hover:text-[var(--accent-violet)] transition-colors">{pickText(UI_TRANSLATIONS.nav.opZero, lang)}</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-3">
              {pickText(UI_TRANSLATIONS.nav.challenges, lang)}
            </h3>
            <ul className="space-y-2 text-sm text-[var(--text-muted)]">
              <li><Link to="/challenges" className="hover:text-[var(--accent-cyan)] transition-colors">{pickText(UI_TRANSLATIONS.nav.challenges, lang)}</Link></li>
              <li><Link to="/security-score" className="hover:text-[var(--accent-cyan)] transition-colors">{pickText(UI_TRANSLATIONS.nav.securityScore, lang)}</Link></li>
              <li><Link to="/safety-guide" className="hover:text-[var(--accent-cyan)] transition-colors">{pickText(UI_TRANSLATIONS.nav.safetyGuide, lang)}</Link></li>
              <li><Link to="/account" className="hover:text-[var(--accent-cyan)] transition-colors">{pickText(UI_TRANSLATIONS.nav.account, lang)}</Link></li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              {pickText(UI_TRANSLATIONS.nav.about, lang)} &amp; {pickText(UI_TRANSLATIONS.nav.privacy, lang)}
            </h3>
            <ul className="space-y-2 text-sm text-[var(--text-muted)]">
              <li><Link to="/about" className="hover:text-[var(--accent-cyan)] transition-colors">{pickText(UI_TRANSLATIONS.nav.about, lang)}</Link></li>
              <li><Link to="/privacy" className="hover:text-[var(--accent-cyan)] transition-colors">{pickText(UI_TRANSLATIONS.nav.privacy, lang)}</Link></li>
              <li><Link to="/operation-zero/facilitator" className="hover:text-[var(--accent-violet)] transition-colors">{pickText(UI_TRANSLATIONS.home.facilitatorConsole, lang)}</Link></li>
            </ul>
            <button
              type="button"
              onClick={toggleReducedMotion}
              className="mt-2 inline-flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 text-xs font-medium text-[var(--text-muted)] hover:border-[var(--accent-cyan)] hover:text-[var(--text-primary)] transition-colors"
              aria-pressed={reducedMotion}
            >
              <span>{pickText(UI_TRANSLATIONS.controls.reducedMotion, lang)}:</span>
              <span className="font-semibold text-[var(--accent-cyan)]">{reducedMotion ? 'ON' : 'OFF'}</span>
            </button>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[var(--border-subtle)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
          <span>© {new Date().getFullYear()} CyberZi (cyberzi.com).</span>
          <span>{pickText(UI_TRANSLATIONS.footer.contactPlaceholder, lang)}</span>
        </div>
      </div>
    </footer>
  );
};
