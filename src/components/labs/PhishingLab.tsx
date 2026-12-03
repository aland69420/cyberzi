import { useState } from 'react';
import { CheckCircle2, Mail } from 'lucide-react';
import { StatusNotice } from '../ui/Common';

interface SampleEmail {
  id: string;
  subject: string;
  fromDisplay: string;
  returnPath: string;
  authResults: string;
  body: string;
  isPhishing: boolean;
  clues: string;
}

const SAMPLE_EMAILS: SampleEmail[] = [
  {
    id: 'em-1',
    subject: 'URGENT: Corporate SSO Certificate Expiring — Re-verify Today',
    fromDisplay: 'IT Identity Desk <security@aurelia-dynamics.example>',
    returnPath: 'bounce@sso-reverify-portal[.]example',
    authResults: 'SPF=fail; DKIM=none; DMARC=fail',
    body: 'Your SSO access expires in 2 hours. Confirm your password and MFA code immediately at https://aurelia-sso-check[.]example/login.',
    isPhishing: true,
    clues: 'Display domain spoofs aurelia-dynamics, Return-Path mismatches, DMARC/SPF failed, and link goes to lookalike `aurelia-sso-check.example`.',
  },
  {
    id: 'em-2',
    subject: 'Monthly Security Maintenance Window — Friday 22:00 UTC',
    fromDisplay: 'Infrastructure Ops <ops@aurelia-dynamics.example>',
    returnPath: 'ops@aurelia-dynamics.example',
    authResults: 'SPF=pass; DKIM=pass; DMARC=pass',
    body: 'Reminder: Scheduled patching on staging nodes occurs Friday 22:00 UTC. No credentials or user action are requested. View internal calendar.',
    isPhishing: false,
    clues: 'Aligned Return-Path, SPF/DKIM/DMARC all pass, no credential harvest link, no panic coercion.',
  },
  {
    id: 'em-3',
    subject: 'Invoice #88412 Overdue — Enable Macros to View PDF',
    fromDisplay: 'Billing Partner <accounts@supplier-pay[.]example>',
    returnPath: 'mailer@promo-vps[.]example',
    authResults: 'SPF=softfail; DMARC=fail',
    body: 'Attached: Invoice_88412.docm. Open in Microsoft Word and click "Enable Content" to release payment hold.',
    isPhishing: true,
    clues: 'Macro-enabled `.docm` attachment disguised as an invoice plus mismatched `promo-vps` Return-Path.',
  },
];

export function PhishingLab({ onComplete }: { onComplete: () => void }) {
  const [selectedId, setSelectedId] = useState(SAMPLE_EMAILS[0].id);
  const [verdicts, setVerdicts] = useState<Record<string, boolean>>({});

  const current = SAMPLE_EMAILS.find((e) => e.id === selectedId) || SAMPLE_EMAILS[0];
  const userVerdict = verdicts[current.id];

  const classify = (guessPhishing: boolean) => {
    const next = { ...verdicts, [current.id]: guessPhishing };
    setVerdicts(next);
    const allSolved = SAMPLE_EMAILS.every((em) => next[em.id] === em.isPhishing);
    if (allSolved) onComplete();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {SAMPLE_EMAILS.map((em, i) => (
          <button
            key={em.id}
            type="button"
            onClick={() => setSelectedId(em.id)}
            className={`min-h-[40px] rounded-xl px-4 text-xs font-semibold ${
              selectedId === em.id ? 'cz-btn-primary' : 'cz-btn-secondary'
            }`}
          >
            Sample #{i + 1} {verdicts[em.id] === em.isPhishing ? '✓' : ''}
          </button>
        ))}
      </div>

      <div className="cz-card p-6 space-y-4">
        <div className="flex items-center gap-2 text-sm font-bold">
          <Mail className="h-4 w-4 text-[#0891B2] dark:text-[#35D6F2]" />
          <span>{current.subject}</span>
        </div>

        <div className="rounded-xl border border-[#D2DCEB] bg-[#0B1328] p-4 font-mono text-xs text-[#E2E8F0] space-y-1.5 dark:border-[#23335E]">
          <div><span className="text-[#A8B2C7]">From:</span> {current.fromDisplay}</div>
          <div><span className="text-[#A8B2C7]">Return-Path:</span> <span className="text-[#35D6F2]">{current.returnPath}</span></div>
          <div><span className="text-[#A8B2C7]">Authentication-Results:</span> <span className="text-amber-300">{current.authResults}</span></div>
        </div>

        <div className="rounded-xl border border-[#D2DCEB] bg-[#F8FAFC] p-4 text-sm dark:border-[#23335E] dark:bg-[#0B1328]">
          {current.body}
        </div>

        <div className="flex flex-wrap gap-3">
          <button type="button" onClick={() => classify(true)} className="cz-btn-secondary">
            Flag as Phishing
          </button>
          <button type="button" onClick={() => classify(false)} className="cz-btn-secondary">
            Mark as Legitimate
          </button>
        </div>

        {userVerdict !== undefined && (
          <StatusNotice
            variant={userVerdict === current.isPhishing ? 'success' : 'warning'}
            title={userVerdict === current.isPhishing ? 'Accurate Classification' : 'Re-inspect Headers & Pretext'}
          >
            {current.clues}
          </StatusNotice>
        )}

        {SAMPLE_EMAILS.every((em) => verdicts[em.id] === em.isPhishing) && (
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="h-4 w-4" />
            All 3 email samples accurately analyzed!
          </div>
        )}
      </div>
    </div>
  );
}
