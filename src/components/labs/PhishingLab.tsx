import React, { useMemo, useState } from 'react';
import { MailWarning, CheckCircle2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { LearningLevel } from '../../types/core';

interface Props {
  difficulty: LearningLevel;
  onComplete: () => void;
}

interface EmailSample {
  id: string;
  from: string;
  replyTo: string;
  authHeader?: string;
  subject: string;
  linkText: string;
  verdict: 'phishing' | 'legitimate';
  cues: string[];
  minLevel?: LearningLevel;
}

const EMAIL_SAMPLES: EmailSample[] = [
  {
    id: 'mail-1',
    from: 'IT Helpdesk <support@it-desk-verify.example>',
    replyTo: 'collect@external-drop.example',
    subject: 'Password expires in 20 minutes — mandatory re-validation',
    linkText: 'https://portal.cyberzi-demo.example.verify-auth.example/sso',
    verdict: 'phishing',
    cues: ['Urgent 20-minute threat', 'Lookalike domain ends in verify-auth.example', 'Reply-To points to unrelated domain'],
  },
  {
    id: 'mail-2',
    from: 'Security Operations <secops@cyberzi-demo.internal>',
    replyTo: 'secops@cyberzi-demo.internal',
    authHeader: 'SPF=pass DKIM=pass DMARC=pass (p=reject)',
    subject: 'Scheduled maintenance window: Friday 02:00 UTC',
    linkText: 'https://status.cyberzi-demo.internal/maintenance',
    verdict: 'legitimate',
    cues: ['Matches internal domain', 'Aligned Reply-To & DMARC=pass', 'No credential/OTP prompt'],
  },
  {
    id: 'mail-3',
    from: 'Courier Parcel Desk <delivery@parcel-fee-iq.example>',
    replyTo: 'delivery@parcel-fee-iq.example',
    subject: 'Unpaid 1,500 IQD customs fee — enter card & PIN to release package',
    linkText: 'http://pay-iq-parcel.example/card',
    verdict: 'phishing',
    cues: ['Requests card PIN (legitimate couriers never ask for PIN)', 'Insecure HTTP link', 'Unexpected fee pretext'],
  },
  {
    id: 'mail-4',
    minLevel: 'intermediate',
    from: 'Chief Financial Officer <cfo@cyberzi-demo.internal>',
    replyTo: 'finance-urgent@external-relay.example',
    authHeader: 'SPF=pass (external-relay.example) DKIM=none DMARC=fail (alignment mismatch)',
    subject: 'Confidential Q4 Vendor Wire Transfer Update',
    linkText: 'https://docs.cyberzi-demo.internal/vendor-policy (display text) -> actual href: https://xn--cybrzi-9ua.example/wire',
    verdict: 'phishing',
    cues: ['DMARC alignment failed (SPF passed only for external relay)', 'Punycode/IDN homograph href mismatch', 'Executive wire pretext'],
  },
  {
    id: 'mail-5',
    minLevel: 'advanced',
    from: 'Microsoft/SSO Security <no-reply@sso-session-guard.example>',
    replyTo: 'no-reply@sso-session-guard.example',
    authHeader: 'SPF=pass DKIM=pass DMARC=pass (for sso-session-guard.example)',
    subject: 'Verify your FIDO2/TOTP session token after policy update',
    linkText: 'https://login.cyberzi-demo.example.sso-session-guard.example/oauth/authorize',
    verdict: 'phishing',
    cues: ['AiTM reverse-proxy domain (sso-session-guard.example) passes its OWN SPF/DKIM while spoofing your SSO portal', 'Always verify the true root domain!'],
  },
];

export const PhishingLab: React.FC<Props> = ({ difficulty, onComplete }) => {
  const { lang } = useApp();
  const t = (en: string, ar: string, ku: string) => (lang === 'ar' ? ar : lang === 'ku' ? ku : en);

  const visibleSamples = useMemo(() => {
    const rank: Record<LearningLevel, number> = { beginner: 0, intermediate: 1, advanced: 2 };
    return EMAIL_SAMPLES.filter((m) => rank[difficulty] >= rank[m.minLevel || 'beginner']);
  }, [difficulty]);

  const [decisions, setDecisions] = useState<Record<string, 'phishing' | 'legitimate'>>({});
  const [checked, setChecked] = useState(false);

  const allSelected = visibleSamples.every((m) => Boolean(decisions[m.id]));
  const correctCount = visibleSamples.filter((m) => decisions[m.id] === m.verdict).length;

  const handleGrade = () => {
    setChecked(true);
    if (correctCount === visibleSamples.length) {
      onComplete();
    }
  };

  return (
    <div className="space-y-5">
      {difficulty === 'beginner' && (
        <div className="rounded-xl border border-[var(--border-accent)] bg-[var(--accent-cyan-soft)] p-3.5 text-xs text-[var(--text-primary)]">
          {t(
            'Beginner Tip: Check whether the root domain before the first single slash matches the sender, and watch out for requests for PINs or 20-minute deadlines.',
            'تلميح المبتدئ: تحقق مما إذا كان النطاق الأساسي قبل أول شرطة مائلة يطابق المرسل الحقيقي، واحذر من طلب رمز PIN أو الاستعجال.',
            'ئامۆژگاری سەرەتایی: بپشکنە دۆمەینی سەرەکی پێش یەکەم هێڵی لار هاوتای نێردەر بێت و ئاگاداری داواکردنی PIN بە.',
          )}
        </div>
      )}

      {visibleSamples.map((mail) => (
        <div key={mail.id} className="surface-elevated rounded-xl p-4 space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div className="text-xs font-mono space-y-1 text-[var(--text-secondary)]">
              <div><strong className="text-[var(--text-muted)]">From:</strong> {mail.from}</div>
              <div><strong className="text-[var(--text-muted)]">Reply-To:</strong> {mail.replyTo}</div>
              {mail.authHeader && (
                <div><strong className="text-[var(--text-muted)]">Authentication-Results:</strong> {mail.authHeader}</div>
              )}
              <div><strong className="text-[var(--text-muted)]">Subject:</strong> {mail.subject}</div>
              <div>
                <strong className="text-[var(--text-muted)]">Target URL (preview only):</strong>{' '}
                <code className="text-[var(--accent-cyan)] break-all">{mail.linkText}</code>
              </div>
            </div>
            <MailWarning className="h-5 w-5 text-[var(--accent-violet)] shrink-0" />
          </div>

          <div className="flex flex-wrap gap-2">
            {(['phishing', 'legitimate'] as const).map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => {
                  setDecisions((prev) => ({ ...prev, [mail.id]: v }));
                  setChecked(false);
                }}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold border capitalize ${
                  decisions[mail.id] === v
                    ? 'bg-[var(--accent-cyan)] text-[#06101f] border-transparent'
                    : 'border-[var(--border-strong)] text-[var(--text-primary)]'
                }`}
              >
                {v === 'phishing'
                  ? t('Mark Phishing', 'تصيد احتيالي', 'فیشینگە')
                  : t('Mark Legitimate', 'بريد سليم', 'ڕاستەقینەیە')}
              </button>
            ))}
          </div>

          {checked && (
            <div className="text-xs text-[var(--text-muted)] border-t border-[var(--border-subtle)] pt-2">
              <strong className={decisions[mail.id] === mail.verdict ? 'text-[var(--status-success)]' : 'text-[var(--status-danger)]'}>
                {t('Actual:', 'التصنيف الفعلي:', 'ڕاستی:')} {mail.verdict.toUpperCase()}
              </strong>{' '}
              — {mail.cues.join(' · ')}
            </div>
          )}
        </div>
      ))}

      <div className="flex items-center gap-3">
        <button
          type="button"
          disabled={!allSelected}
          onClick={handleGrade}
          className="btn-primary rounded-xl px-5 py-2.5 text-sm disabled:opacity-50"
        >
          {t(`Verify All ${visibleSamples.length} Messages`, `تحقق من الرسائل (${visibleSamples.length})`, `پشکنینی هەموو نامەکان (${visibleSamples.length})`)}
        </button>
        {checked && (
          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--accent-cyan)]">
            <CheckCircle2 className="h-4 w-4" /> {correctCount} / {visibleSamples.length}{' '}
            {t('correct', 'صحيح', 'دروست')}
          </span>
        )}
      </div>
    </div>
  );
};
