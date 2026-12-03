import { Link } from 'react-router-dom';
import { CheckCircle2, ShieldCheck, Terminal } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CYBER_LABS } from '../data/labsData';
import { pickText } from '../i18n';
import { LevelSelector, StatusNotice } from '../components/ui/Common';

export function CyberLabPage() {
  const { t, language, progress } = useApp();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div>
          <h1 className="text-3xl font-extrabold text-[#0B132B] dark:text-[#F4F6FC]">
            {t.lab.title}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#475569] dark:text-[#A8B2C7]">
            {t.lab.subtitle}
          </p>
        </div>
        <LevelSelector compact />
      </div>

      <div className="mt-6">
        <StatusNotice variant="info" title="Safe & Legal Defensive Environment">
          {t.lab.safetyNotice}
        </StatusNotice>
      </div>

      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {CYBER_LABS.map((lab) => {
          const completed = progress.completedLabs.includes(lab.id);
          return (
            <div key={lab.id} className="cz-card-interactive flex flex-col justify-between p-6">
              <div>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="rounded-md bg-[#6D28D9]/12 px-2.5 py-0.5 font-semibold text-[#6D28D9] dark:bg-[#8965FF]/15 dark:text-[#C4B5FD]">
                    {lab.category}
                  </span>
                  {completed ? (
                    <span className="inline-flex items-center gap-1 font-semibold text-emerald-600 dark:text-emerald-400">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Done
                    </span>
                  ) : (
                    <span className="font-mono text-[#0891B2] dark:text-[#35D6F2]">
                      +{lab.xpReward} XP
                    </span>
                  )}
                </div>

                <h2 className="mt-3 text-base font-bold text-[#0B132B] dark:text-[#F4F6FC]">
                  {pickText(lab.title, language)}
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-[#475569] dark:text-[#A8B2C7]">
                  {pickText(lab.shortDesc, language)}
                </p>
              </div>

              <Link to={`/lab/${lab.id}`} className="cz-btn-primary mt-5 w-full">
                <Terminal className="h-4 w-4" />
                {t.lab.openLab}
              </Link>
            </div>
          );
        })}
      </div>

      <div className="mt-10 flex items-center gap-2 text-xs text-[#475569] dark:text-[#A8B2C7]">
        <ShieldCheck className="h-4 w-4 text-[#0891B2] dark:text-[#35D6F2]" />
        <span>Completed labs: {progress.completedLabs.length} / {CYBER_LABS.length}</span>
      </div>
    </div>
  );
}
