import React, { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { Menu, X, Sun, Moon, Globe, User } from 'lucide-react';
import { CyberziLogo } from './CyberziLogo';
import { useApp } from '../context/AppContext';
import { UI_TRANSLATIONS, pickText } from '../i18n/translations';
import type { Language } from '../types/core';

const LANGUAGES: { code: Language; label: string; native: string }[] = [
  { code: 'en', label: 'EN', native: 'English' },
  { code: 'ar', label: 'AR', native: 'العربية' },
  { code: 'ku', label: 'KU', native: 'کوردی' },
];

export const Navbar: React.FC = () => {
  const { lang, setLang, theme, toggleTheme, progress, accountUser } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  // Per Master Prompt Section 4: Desktop nav contains Logo, Home, Explore, Operation Zero, CyberZi Challenges, Language, Theme (+ optional Account)
  const navItems = [
    { to: '/', label: pickText(UI_TRANSLATIONS.nav.home, lang), end: true },
    { to: '/explore', label: pickText(UI_TRANSLATIONS.nav.explore, lang) },
    { to: '/operation-zero', label: pickText(UI_TRANSLATIONS.nav.opZero, lang), accent: true },
    { to: '/challenges', label: pickText(UI_TRANSLATIONS.nav.challenges, lang) },
  ];

  return (
    <header className="sticky top-0 z-50 surface-glass">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-3 px-4 sm:px-6">
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="shrink-0 rounded-lg focus-visible:outline-none"
          aria-label="CyberZi Home"
        >
          <CyberziLogo />
        </Link>

        <nav className="hidden lg:flex items-center gap-1" aria-label="Main navigation">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                [
                  'px-3 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap',
                  isActive
                    ? item.accent
                      ? 'bg-[var(--accent-violet-soft)] text-[var(--accent-violet)] border border-[var(--accent-violet)]/35'
                      : 'bg-[var(--accent-cyan-soft)] text-[var(--accent-cyan)]'
                    : item.accent
                      ? 'text-[var(--text-primary)] hover:bg-[var(--accent-violet-soft)] hover:text-[var(--accent-violet)]'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]/60',
                ].join(' ')
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            to="/account"
            className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:border-[var(--accent-cyan)] transition-colors whitespace-nowrap shrink-0"
            title={pickText(UI_TRANSLATIONS.nav.account, lang)}
          >
            <User className="h-3.5 w-3.5 text-[var(--accent-cyan)]" aria-hidden="true" />
            <span>{accountUser ? accountUser.displayName : `${progress.xp} ${pickText(UI_TRANSLATIONS.controls.xp, lang)}`}</span>
          </Link>

          <div
            className="hidden sm:flex items-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-0.5"
            role="group"
            aria-label={pickText(UI_TRANSLATIONS.controls.language, lang)}
          >
            <Globe className="mx-1.5 h-3.5 w-3.5 text-[var(--text-muted)]" aria-hidden="true" />
            {LANGUAGES.map((l) => (
              <button
                key={l.code}
                type="button"
                onClick={() => setLang(l.code)}
                className={`px-2 py-1 text-xs font-semibold rounded-md transition-colors ${
                  lang === l.code
                    ? 'bg-[var(--accent-cyan)] text-[#06101f]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
                aria-pressed={lang === l.code}
                title={l.native}
              >
                {l.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-secondary)] text-[var(--text-primary)] hover:border-[var(--accent-cyan)] transition-colors"
            aria-label={
              theme === 'dark'
                ? pickText(UI_TRANSLATIONS.controls.themeLight, lang)
                : pickText(UI_TRANSLATIONS.controls.themeDark, lang)
            }
            title={
              theme === 'dark'
                ? pickText(UI_TRANSLATIONS.controls.themeLight, lang)
                : pickText(UI_TRANSLATIONS.controls.themeDark, lang)
            }
          >
            {theme === 'dark' ? <Sun className="h-4 w-4 text-[var(--accent-cyan)]" /> : <Moon className="h-4 w-4 text-[var(--accent-violet)]" />}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-secondary)] text-[var(--text-primary)] lg:hidden"
            aria-expanded={mobileOpen}
            aria-label={
              mobileOpen ? pickText(UI_TRANSLATIONS.controls.close, lang) : pickText(UI_TRANSLATIONS.controls.menu, lang)
            }
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-4 py-4 space-y-3">
          <nav className="grid gap-1.5" aria-label="Mobile navigation">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  [
                    'flex min-h-[44px] items-center justify-between rounded-xl px-4 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-[var(--accent-cyan-soft)] text-[var(--accent-cyan)] border border-[var(--border-accent)]'
                      : 'text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]',
                  ].join(' ')
                }
              >
                <span>{item.label}</span>
              </NavLink>
            ))}
            <NavLink
              to="/security-score"
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex min-h-[44px] items-center rounded-xl px-4 text-sm font-medium ${
                  isActive ? 'bg-[var(--accent-cyan-soft)] text-[var(--accent-cyan)]' : 'text-[var(--text-muted)] hover:bg-[var(--bg-elevated)]'
                }`
              }
            >
              {pickText(UI_TRANSLATIONS.nav.securityScore, lang)}
            </NavLink>
            <NavLink
              to="/safety-guide"
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex min-h-[44px] items-center rounded-xl px-4 text-sm font-medium ${
                  isActive ? 'bg-[var(--accent-cyan-soft)] text-[var(--accent-cyan)]' : 'text-[var(--text-muted)] hover:bg-[var(--bg-elevated)]'
                }`
              }
            >
              {pickText(UI_TRANSLATIONS.nav.safetyGuide, lang)}
            </NavLink>
            <NavLink
              to="/account"
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex min-h-[44px] items-center rounded-xl px-4 text-sm font-medium ${
                  isActive ? 'bg-[var(--accent-cyan-soft)] text-[var(--accent-cyan)]' : 'text-[var(--text-muted)] hover:bg-[var(--bg-elevated)]'
                }`
              }
            >
              {pickText(UI_TRANSLATIONS.nav.account, lang)}
            </NavLink>
          </nav>

          <div className="pt-2 border-t border-[var(--border-subtle)] flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-[var(--text-muted)]">
              {pickText(UI_TRANSLATIONS.controls.language, lang)}
            </span>
            <div className="flex gap-1.5">
              {LANGUAGES.map((l) => (
                <button
                  key={l.code}
                  type="button"
                  onClick={() => setLang(l.code)}
                  className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold border transition-colors ${
                    lang === l.code
                      ? 'bg-[var(--accent-cyan)] text-[#06101f] border-transparent'
                      : 'border-[var(--border-subtle)] text-[var(--text-primary)]'
                  }`}
                >
                  {l.native}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
