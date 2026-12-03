import { Link } from 'react-router-dom';
import { Shield, Terminal, Users } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CyberziLogo } from '../components/Logo';

export function AboutPage() {
  const { t } = useApp();

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <CyberziLogo size={40} />
      <h1 className="mt-5 text-3xl font-extrabold text-[#0B132B] dark:text-[#F4F6FC]">
        {t.nav.about} Cyberzi
      </h1>
      <p className="mt-3 text-base leading-relaxed text-[#475569] dark:text-[#A8B2C7]">
        {t.brand.missionBody}
      </p>

      <div className="mt-8 grid gap-6 md:grid-cols-3">
        <div className="cz-card p-6">
          <Shield className="h-6 w-6 text-[#0891B2] dark:text-[#35D6F2]" />
          <h2 className="mt-3 text-base font-bold">Defensive & Legal</h2>
          <p className="mt-2 text-xs leading-relaxed text-[#475569] dark:text-[#A8B2C7]">
            Every Cyberzi simulation teaches defensive reasoning, secure coding, and incident response in isolated fictional environments—never targeting real systems.
          </p>
        </div>
        <div className="cz-card p-6">
          <Terminal className="h-6 w-6 text-[#6D28D9] dark:text-[#C4B5FD]" />
          <h2 className="mt-3 text-base font-bold">Built for Depth</h2>
          <p className="mt-2 text-xs leading-relaxed text-[#475569] dark:text-[#A8B2C7]">
            Beginner, Intermediate, and Advanced modes adapt explanations and labs so both newcomers and cybersecurity students are challenged.
          </p>
        </div>
        <div className="cz-card p-6">
          <Users className="h-6 w-6 text-[#0891B2] dark:text-[#35D6F2]" />
          <h2 className="mt-3 text-base font-bold">Exhibition Ready</h2>
          <p className="mt-2 text-xs leading-relaxed text-[#475569] dark:text-[#A8B2C7]">
            Operation Zero enables simultaneous multi-device mobile participation with QR entry, server-validated scoring, and a live facilitator dashboard.
          </p>
        </div>
      </div>

      <div className="mt-8 cz-card p-6">
        <h2 className="text-lg font-bold">Fictional vs. Real Threat Information</h2>
        <p className="mt-2 text-sm leading-relaxed text-[#475569] dark:text-[#A8B2C7]">
          Training scenarios such as <em>Case 001: The Silent Breach</em> and Digital Forensics packages use fictional companies (`Aurelia Dynamics`, `Meridian Logistics`) and simulated logs. Public advisories in Cyber Radar link directly to original authoritative sources (CISA, NIST NVD, UK NCSC, FIRST).
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link to="/privacy" className="cz-btn-secondary">Read Privacy Notice</Link>
          <Link to="/operation-zero" className="cz-btn-primary">Explore Operation Zero</Link>
        </div>
      </div>
    </div>
  );
}
