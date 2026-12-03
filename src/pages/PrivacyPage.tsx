import { Lock } from 'lucide-react';
import { StatusNotice } from '../components/ui/Common';

export function PrivacyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#0891B2] dark:text-[#35D6F2]">
        <Lock className="h-4 w-4" />
        <span>Privacy & Data Minimization</span>
      </div>
      <h1 className="mt-2 text-3xl font-extrabold text-[#0B132B] dark:text-[#F4F6FC]">
        Cyberzi Privacy Notice
      </h1>

      <div className="mt-6 space-y-5">
        <StatusNotice variant="info" title="Minimal Data Principle">
          Cyberzi does not require visitor accounts, emails, phone numbers, or real passwords to learn, use Cyber Lab, or join Operation Zero at an exhibition.
        </StatusNotice>

        <section className="cz-card p-6 space-y-2">
          <h2 className="text-lg font-bold">1. Anonymous Local Browser Preferences</h2>
          <p className="text-sm leading-relaxed text-[#475569] dark:text-[#A8B2C7]">
            Your theme (dark/light), language (`en`/`ar`/`ckb`), reduced-motion preference, learning level, XP, completed lessons/labs/challenges, and optional certificate display name are stored strictly in your browser’s `localStorage` and are never transmitted to third-party trackers.
          </p>
        </section>

        <section className="cz-card p-6 space-y-2">
          <h2 className="text-lg font-bold">2. Operation Zero Exhibition Session Data</h2>
          <p className="text-sm leading-relaxed text-[#475569] dark:text-[#A8B2C7]">
            When joining an Operation Zero session, Cyberzi stores only your chosen display name or participant code, selected role, submitted choices, and server-calculated scores for that session. Sessions expire automatically (default 24 hours) and can be reset and erased immediately by the exhibition facilitator.
          </p>
        </section>

        <section className="cz-card p-6 space-y-2">
          <h2 className="text-lg font-bold">3. Password & Security Self-Assessment Safety</h2>
          <p className="text-sm leading-relaxed text-[#475569] dark:text-[#A8B2C7]">
            The Password Security Lab runs 100% locally in browser memory and explicitly instructs visitors never to enter real passwords. The Digital Security Score evaluates self-reported habits and never requests secrets or recovery codes.
          </p>
        </section>

        <section className="cz-card p-6 space-y-2">
          <h2 className="text-lg font-bold">4. Facilitator Authentication</h2>
          <p className="text-sm leading-relaxed text-[#475569] dark:text-[#A8B2C7]">
            Facilitator endpoints are protected by rate-limited passcode verification and HMAC-signed `HttpOnly` session tokens.
          </p>
        </section>
      </div>
    </div>
  );
}
