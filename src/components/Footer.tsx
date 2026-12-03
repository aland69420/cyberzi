import { Link } from 'react-router-dom';
import { ShieldAlert, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CyberziLogo } from './Logo';

export function Footer() {
  const { t, reducedMotion, toggleReducedMotion } = useApp();

  return (
    <footer className="mt-20 border-t border-[#D2DCEB] bg-white/80 dark:border-[#23335E] dark:bg-[#080D1B]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <CyberziLogo size={32} />
            <p className="mt-3 max-w-md text-sm text-[#475569] dark:text-[#A8B2C7]">
              {t.brand.tagline}
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={toggleReducedMotion}
                aria-pressed={reducedMotion}
                className="inline-flex items-center gap-2 rounded-lg border border-[#D2DCEB] px-3 py-1.5 text-xs font-medium text-[#475569] hover:border-[#0891B2] dark:border-[#23335E] dark:text-[#A8B2C7] dark:hover:border-[#35D6F2]"
              >
                <Sparkles className="h-3.5 w-3.5" />
                {t.controls.reducedMotion}: {reducedMotion ? 'ON' : 'OFF'}
              </button>
              <span className="inline-flex items-center gap-1.5 text-xs text-[#475569] dark:text-[#A8B2C7]">
                <ShieldAlert className="h-3.5 w-3.5 text-[#35D6F2]" />
                {t.footer.disclaimer}
              </span>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#0B132B] dark:text-[#F4F6FC]">
              Platform
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-[#475569] dark:text-[#A8B2C7]">
              <li><Link to="/education" className="hover:text-[#0891B2] dark:hover:text-[#35D6F2]">{t.nav.education}</Link></li>
              <li><Link to="/lab" className="hover:text-[#0891B2] dark:hover:text-[#35D6F2]">{t.nav.lab}</Link></li>
              <li><Link to="/radar" className="hover:text-[#0891B2] dark:hover:text-[#35D6F2]">{t.nav.radar}</Link></li>
              <li><Link to="/operation-zero" className="hover:text-[#0891B2] dark:hover:text-[#35D6F2]">{t.nav.operationZero}</Link></li>
              <li><Link to="/challenges" className="hover:text-[#0891B2] dark:hover:text-[#35D6F2]">{t.nav.challenges}</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#0B132B] dark:text-[#F4F6FC]">
              Resources & Trust
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-[#475569] dark:text-[#A8B2C7]">
              <li><Link to="/security-score" className="hover:text-[#0891B2] dark:hover:text-[#35D6F2]">{t.nav.securityScore}</Link></li>
              <li><Link to="/local-safety" className="hover:text-[#0891B2] dark:hover:text-[#35D6F2]">{t.nav.localSafety}</Link></li>
              <li><Link to="/about" className="hover:text-[#0891B2] dark:hover:text-[#35D6F2]">{t.nav.about}</Link></li>
              <li><Link to="/privacy" className="hover:text-[#0891B2] dark:hover:text-[#35D6F2]">{t.nav.privacy}</Link></li>
              <li><Link to="/operation-zero/facilitator" className="hover:text-[#0891B2] dark:hover:text-[#35D6F2]">{t.opZero.facilitatorNav}</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col justify-between gap-3 border-t border-[#D2DCEB] pt-6 text-xs text-[#475569] sm:flex-row dark:border-[#23335E] dark:text-[#A8B2C7]">
          <p>© {new Date().getFullYear()} Cyberzi (cyberzi.com). {t.footer.rights}</p>
          <p className="font-mono">CONTACT: security@cyberzi.com (Exhibition Placeholder)</p>
        </div>
      </div>
    </footer>
  );
}
