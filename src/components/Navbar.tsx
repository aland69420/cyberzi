import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Globe, Menu, Moon, Sun, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { LANGUAGES } from '../i18n';
import { CyberziLogo } from './Logo';

export function Navbar() {
  const { theme, toggleTheme, language, setLanguage, t } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { to: '/', label: t.nav.home, end: true },
    { to: '/education', label: t.nav.education },
    { to: '/lab', label: t.nav.lab },
    { to: '/radar', label: t.nav.radar },
    { to: '/operation-zero', label: t.nav.operationZero, highlight: true },
    { to: '/challenges', label: t.nav.challenges },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[#D2DCEB]/80 bg-white/85 backdrop-blur-md dark:border-[#23335E]/90 dark:bg-[#080D1B]/85">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link to="/" className="shrink-0 rounded-lg focus-visible:outline-none">
          <CyberziLogo size={34} />
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Primary Navigation" className="hidden items-center gap-1 lg:flex">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `rounded-xl px-3 py-2 text-sm font-medium transition ${
                  isActive
                    ? 'bg-[#0891B2]/12 text-[#0891B2] dark:bg-[#35D6F2]/15 dark:text-[#35D6F2]'
                    : item.highlight
                    ? 'border border-[#8965FF]/40 bg-[#8965FF]/10 text-[#6D28D9] hover:bg-[#8965FF]/20 dark:text-[#C4B5FD]'
                    : 'text-[#475569] hover:bg-slate-100 hover:text-[#0B132B] dark:text-[#A8B2C7] dark:hover:bg-[#162244] dark:hover:text-[#F4F6FC]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Controls */}
        <div className="flex items-center gap-2">
          {/* Language Switcher */}
          <div className="relative flex items-center rounded-xl border border-[#D2DCEB] bg-[#F4F7FC] p-0.5 dark:border-[#23335E] dark:bg-[#111B35]">
            <Globe className="mx-1.5 hidden h-3.5 w-3.5 text-[#475569] dark:text-[#A8B2C7] sm:block" aria-hidden="true" />
            {LANGUAGES.map((lang) => (
              <button
                key={lang.code}
                type="button"
                onClick={() => setLanguage(lang.code)}
                aria-pressed={language === lang.code}
                className={`min-h-[34px] rounded-lg px-2 py-1 text-xs font-semibold transition ${
                  language === lang.code
                    ? 'bg-[#0891B2] text-white dark:bg-[#35D6F2] dark:text-[#080D1B]'
                    : 'text-[#475569] hover:text-[#0B132B] dark:text-[#A8B2C7] dark:hover:text-[#F4F6FC]'
                }`}
              >
                {lang.label}
              </button>
            ))}
          </div>

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? t.controls.lightMode : t.controls.darkMode}
            title={theme === 'dark' ? t.controls.lightMode : t.controls.darkMode}
            className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border border-[#D2DCEB] bg-white text-[#0B132B] transition hover:border-[#0891B2] dark:border-[#23335E] dark:bg-[#111B35] dark:text-[#F4F6FC] dark:hover:border-[#35D6F2]"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4 text-[#35D6F2]" /> : <Moon className="h-4 w-4 text-[#6D28D9]" />}
          </button>

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? t.nav.closeMenu : t.nav.menu}
            className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border border-[#D2DCEB] bg-white text-[#0B132B] lg:hidden dark:border-[#23335E] dark:bg-[#111B35] dark:text-[#F4F6FC]"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile One-Hand Navigation Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#D2DCEB] bg-white px-4 pb-5 pt-3 lg:hidden dark:border-[#23335E] dark:bg-[#0B1328]">
          <nav aria-label="Mobile Navigation" className="grid gap-1.5">
            {[
              ...navItems,
              { to: '/security-score', label: t.nav.securityScore },
              { to: '/local-safety', label: t.nav.localSafety },
              { to: '/about', label: t.nav.about },
              { to: '/privacy', label: t.nav.privacy },
            ].map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex min-h-[46px] items-center justify-between rounded-xl px-4 text-sm font-semibold transition ${
                    isActive
                      ? 'bg-[#0891B2]/15 text-[#0891B2] dark:bg-[#35D6F2]/15 dark:text-[#35D6F2]'
                      : 'text-[#0B132B] hover:bg-slate-100 dark:text-[#F4F6FC] dark:hover:bg-[#162244]'
                  }`
                }
              >
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
