import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CYBER_LABS } from '../data/labsData';
import { pickText } from '../i18n';
import { LevelSelector } from '../components/ui/Common';
import { EncryptionLab } from '../components/labs/EncryptionLab';
import { XssLab } from '../components/labs/XssLab';
import { NetworkLab } from '../components/labs/NetworkLab';
import { ForensicsLab } from '../components/labs/ForensicsLab';
import { IncidentResponseLab } from '../components/labs/IncidentResponseLab';
import { PhishingLab } from '../components/labs/PhishingLab';
import { SqlInjectionLab } from '../components/labs/SqlInjectionLab';
import { PasswordLab } from '../components/labs/PasswordLab';

export function LabWorkspacePage() {
  const { labId } = useParams();
  const { t, language, completeLab, progress } = useApp();
  const lab = CYBER_LABS.find((l) => l.id === labId);

  if (!lab) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold">Lab not found</h1>
        <Link to="/lab" className="cz-btn-primary mt-6">
          Back to Cyber Lab
        </Link>
      </div>
    );
  }

  const isCompleted = progress.completedLabs.includes(lab.id);
  const handleComplete = () => completeLab(lab.id, lab.xpReward);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          to="/lab"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0891B2] hover:underline dark:text-[#35D6F2]"
        >
          <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
          {t.nav.lab}
        </Link>
        <LevelSelector compact />
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-xs font-mono uppercase tracking-wider text-[#6D28D9] dark:text-[#C4B5FD]">
            {lab.category} • +{lab.xpReward} XP
          </span>
          <h1 className="mt-1 text-2xl font-extrabold text-[#0B132B] dark:text-[#F4F6FC] sm:text-3xl">
            {pickText(lab.title, language)}
          </h1>
        </div>
        {isCompleted && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
            <CheckCircle2 className="h-4 w-4" />
            Lab Completed
          </span>
        )}
      </div>

      <div className="mt-6">
        {lab.id === 'encryption' && <EncryptionLab onComplete={handleComplete} />}
        {lab.id === 'xss' && <XssLab onComplete={handleComplete} />}
        {lab.id === 'network' && <NetworkLab onComplete={handleComplete} />}
        {lab.id === 'forensics' && <ForensicsLab onComplete={handleComplete} />}
        {lab.id === 'incident-response' && <IncidentResponseLab onComplete={handleComplete} />}
        {lab.id === 'phishing' && <PhishingLab onComplete={handleComplete} />}
        {lab.id === 'sqli' && <SqlInjectionLab onComplete={handleComplete} />}
        {lab.id === 'password' && <PasswordLab onComplete={handleComplete} />}
      </div>
    </div>
  );
}
