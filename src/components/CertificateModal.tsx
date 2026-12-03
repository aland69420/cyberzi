import { Printer, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CyberziLogo } from './Logo';

export function CertificateModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { progress, setLearnerName, certificateUnlocked, skillLevel } = useApp();

  if (!open || !certificateUnlocked) return null;

  const displayName = progress.learnerName.trim() || 'Cyberzi Learner';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cert-title"
    >
      <div className="relative w-full max-w-2xl rounded-3xl border border-[#35D6F2]/40 bg-[#080D1B] p-6 text-[#F4F6FC] shadow-2xl sm:p-8">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close certificate"
          className="absolute end-4 top-4 rounded-xl p-2 text-[#A8B2C7] hover:bg-[#162244] hover:text-white print:hidden"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="mb-4 print:hidden">
          <label className="block text-xs font-medium text-[#A8B2C7]">
            Recipient Name for Certificate
          </label>
          <input
            type="text"
            value={progress.learnerName}
            onChange={(e) => setLearnerName(e.target.value)}
            placeholder="Enter your name..."
            className="mt-1.5 w-full rounded-xl border border-[#23335E] bg-[#111B35] px-3 py-2 text-sm text-white"
          />
        </div>

        <div className="rounded-2xl border-2 border-[#35D6F2]/50 bg-gradient-to-br from-[#0B1328] via-[#111B35] to-[#1A1740] p-6 text-center sm:p-10">
          <div className="flex justify-center">
            <CyberziLogo size={42} />
          </div>
          <p className="mt-5 text-xs font-mono uppercase tracking-[0.25em] text-[#35D6F2]">
            Certificate of Verified Completion
          </p>
          <h2 id="cert-title" className="mt-3 text-2xl font-extrabold sm:text-3xl">
            {displayName}
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-sm text-[#A8B2C7]">
            Has genuinely completed {progress.completedLessons.length} interactive Cyberzi education
            modules and {progress.completedLabs.length} practical defensive labs at the{' '}
            <span className="font-semibold text-[#F4F6FC] capitalize">{skillLevel}</span> track,
            earning <span className="font-mono text-[#35D6F2]">{progress.xp} XP</span>.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-6 border-t border-[#23335E] pt-5 text-xs text-[#A8B2C7]">
            <div>
              <span className="block font-mono text-[#F4F6FC]">{new Date().toLocaleDateString()}</span>
              <span>Date Issued</span>
            </div>
            <div>
              <span className="block font-mono text-[#35D6F2]">CYBERZI.COM</span>
              <span>Educational Verification</span>
            </div>
          </div>
        </div>

        <div className="mt-5 flex justify-end gap-3 print:hidden">
          <button type="button" onClick={() => window.print()} className="cz-btn-primary">
            <Printer className="h-4 w-4" />
            Print / Save PDF
          </button>
        </div>
      </div>
    </div>
  );
}
