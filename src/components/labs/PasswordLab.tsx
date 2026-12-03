import { useState } from 'react';
import { Key, ShieldAlert, ShieldCheck } from 'lucide-react';
import { StatusNotice } from '../ui/Common';

function estimateEntropy(sample: string) {
  let pool = 0;
  if (/[a-z]/.test(sample)) pool += 26;
  if (/[A-Z]/.test(sample)) pool += 26;
  if (/[0-9]/.test(sample)) pool += 10;
  if (/[^a-zA-Z0-9]/.test(sample)) pool += 32;
  const entropyBits = sample.length > 0 && pool > 0 ? Math.round(sample.length * Math.log2(pool)) : 0;

  let rating = 'Very Weak';
  let crackNote = 'Seconds on modern hardware';
  if (entropyBits >= 80) {
    rating = 'Strong Passphrase';
    crackNote = 'Centuries+ against offline guessing';
  } else if (entropyBits >= 60) {
    rating = 'Moderate';
    crackNote = 'Days to years depending on KDF';
  } else if (entropyBits >= 40) {
    rating = 'Weak';
    crackNote = 'Minutes to hours in GPU cracking';
  }
  return { pool, entropyBits, rating, crackNote };
}

export function PasswordLab({ onComplete }: { onComplete: () => void }) {
  const [sample, setSample] = useState('river-lantern-copper-cloud');
  const stats = estimateEntropy(sample);

  return (
    <div className="space-y-6">
      <StatusNotice variant="warning" title="Do NOT Enter Real Passwords">
        Everything here runs 100% locally in memory and is never stored or transmitted. Test using fictional examples or presets below.
      </StatusNotice>

      <div className="cz-card p-6 space-y-4">
        <div className="flex flex-wrap gap-2">
          {['123456', 'Summer2026!', 'river-lantern-copper-cloud', 'K9$vQ2!mLp8@xR4#'].map((ex) => (
            <button
              key={ex}
              type="button"
              onClick={() => {
                setSample(ex);
                onComplete();
              }}
              className="rounded-lg border border-[#D2DCEB] px-3 py-1.5 font-mono text-xs dark:border-[#23335E]"
            >
              Test: {ex}
            </button>
          ))}
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#475569] dark:text-[#A8B2C7]">
            Fictional Sample String
          </label>
          <input
            type="text"
            value={sample}
            onChange={(e) => {
              setSample(e.target.value);
              if (e.target.value.length >= 12) onComplete();
            }}
            className="cz-input mt-1.5 font-mono"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-[#D2DCEB] p-4 dark:border-[#23335E]">
            <div className="text-xs text-[#475569] dark:text-[#A8B2C7]">Estimated Entropy</div>
            <div className="mt-1 font-mono text-2xl font-bold text-[#0891B2] dark:text-[#35D6F2]">
              {stats.entropyBits} bits
            </div>
          </div>
          <div className="rounded-xl border border-[#D2DCEB] p-4 dark:border-[#23335E]">
            <div className="text-xs text-[#475569] dark:text-[#A8B2C7]">Assessment</div>
            <div className="mt-1 text-lg font-bold">{stats.rating}</div>
          </div>
          <div className="rounded-xl border border-[#D2DCEB] p-4 dark:border-[#23335E]">
            <div className="text-xs text-[#475569] dark:text-[#A8B2C7]">Resistance</div>
            <div className="mt-1 text-sm font-semibold">{stats.crackNote}</div>
          </div>
        </div>
      </div>

      {/* MFA Comparison */}
      <div className="cz-card p-6">
        <h3 className="flex items-center gap-2 text-base font-bold">
          <Key className="h-4 w-4 text-[#0891B2] dark:text-[#35D6F2]" />
          Authentication Resilience Tiers
        </h3>
        <div className="mt-4 grid gap-3 md:grid-cols-3 text-xs">
          <div className="rounded-xl border border-amber-500/35 bg-amber-500/5 p-4 space-y-1.5">
            <div className="flex items-center gap-1.5 font-bold text-amber-700 dark:text-amber-300">
              <ShieldAlert className="h-4 w-4" />
              SMS One-Time Codes
            </div>
            <p className="text-[#475569] dark:text-[#A8B2C7]">
              Better than password alone, but exposed to SIM-swapping and AiTM phishing proxies.
            </p>
          </div>
          <div className="rounded-xl border border-[#0891B2]/35 bg-[#0891B2]/5 p-4 space-y-1.5">
            <div className="flex items-center gap-1.5 font-bold text-[#0891B2] dark:text-[#35D6F2]">
              <ShieldCheck className="h-4 w-4" />
              Authenticator App (TOTP)
            </div>
            <p className="text-[#475569] dark:text-[#A8B2C7]">
              Blocks SIM swapping completely; still requires vigilance against lookalike AiTM phishing domains.
            </p>
          </div>
          <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/5 p-4 space-y-1.5">
            <div className="flex items-center gap-1.5 font-bold text-emerald-700 dark:text-emerald-300">
              <ShieldCheck className="h-4 w-4" />
              FIDO2 / Passkeys
            </div>
            <p className="text-[#475569] dark:text-[#A8B2C7]">
              Cryptographically bound to the authentic domain origin—immune to credential stuffing and AiTM proxies.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
