import { Link } from 'react-router-dom';
import { CreditCard, Lock, MapPin, MessageSquareWarning, Smartphone, Wifi } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { StatusNotice } from '../components/ui/Common';

export function LocalSafetyPage() {
  const { language } = useApp();

  const heading =
    language === 'ar'
      ? 'السلامة الرقمية في العراق وإقليم كوردستان'
      : language === 'ckb'
      ? 'سەلامەتی دیجیتاڵی بۆ عێراق و هەرێمی کوردستان'
      : 'Digital Safety Guide: Iraq & Kurdistan Region';

  const intro =
    language === 'ar'
      ? 'إرشادات توعوية عملية تركز على أكثر المخاطر اليومية شيوعاً للمستخدمين والطلبة والعائلات، مع احترام المصادر الموثوقة وتجنب أي إحصائيات أو جهات غير مؤكدة.'
      : language === 'ckb'
      ? 'ڕێنماییەکی کرداری و فێرکاری لەسەر باوترین مەترسییە دیجیتاڵییەکان بۆ بەکارهێنەران و خوێندکاران لە عێراق و هەرێمی کوردستان، بەبێ داتای هەڵبەستراو.'
      : 'Practical, respectful digital-safety guidance tailored to everyday online life in Iraq and the Kurdistan Region—built strictly on defensive best practices without fabricated statistics or unverified claims.';

  const cards = [
    {
      icon: MessageSquareWarning,
      title: 'Protecting Messaging & Social Accounts (Telegram, WhatsApp, Instagram, Facebook)',
      points: [
        'Enable Two-Step Verification (2FA PIN) inside Telegram and WhatsApp Settings—not SMS alone—so nobody can hijack your account even if an OTP code is intercepted.',
        'Hide your phone number visibility and disallow unknown callers/groups in messaging privacy settings.',
        'Check "Linked Devices" or "Active Sessions" monthly and terminate unfamiliar logins immediately.',
      ],
    },
    {
      icon: Lock,
      title: 'Recognizing Local Impersonation & Online Scams',
      points: [
        'Never share a 6-digit login code with anyone—even if the message appears to come from a friend whose account may already have been hijacked.',
        'Beware of fake prize giveaways, counterfeit university/scholarship portals, and impersonated customer-support pages asking for card photos or remote-access apps.',
        'Verify urgent money or account requests via a direct voice/video call to a known number.',
      ],
    },
    {
      icon: CreditCard,
      title: 'Online Banking & Digital Payment Card Safety',
      points: [
        'Never share your card CVV, PIN, or bank OTP over WhatsApp, Telegram, or phone calls.',
        'Keep a dedicated virtual or low-limit card for online shopping and enable instant transaction SMS/app alerts.',
        'Only enter payment details inside official verified merchant apps or `https://` portals you navigated to directly.',
      ],
    },
    {
      icon: Smartphone,
      title: 'Mobile-Device Privacy & App Hygiene',
      points: [
        'Install apps strictly from official stores (Google Play / Apple App Store); avoid sideloading unknown `.apk` files shared in chat channels.',
        'Before sending a device for physical repair, back up your data, sign out of banking/social apps, or use manufacturer Repair/Maintenance Mode where available.',
        'Set a SIM card PIN in mobile settings so a lost phone’s SIM cannot be inserted into another phone to receive SMS codes.',
      ],
    },
    {
      icon: Wifi,
      title: 'Safe Use of Public Wi-Fi (Cafés, Universities, Airports)',
      points: [
        'Turn off "Auto-Join" for open Wi-Fi networks on your phone and laptop.',
        'Avoid banking or primary email logins on untrusted open Wi-Fi; prefer cellular data or a reputable encrypted VPN.',
        'Verify the browser shows `https://` without certificate warnings.',
      ],
    },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="inline-flex items-center gap-2 rounded-full border border-[#0891B2]/35 bg-[#0891B2]/10 px-3.5 py-1 text-xs font-semibold text-[#0891B2] dark:border-[#35D6F2]/35 dark:bg-[#35D6F2]/10 dark:text-[#35D6F2]">
        <MapPin className="h-3.5 w-3.5" />
        <span>Regional Digital Safety</span>
      </div>

      <h1 className="mt-4 text-3xl font-extrabold text-[#0B132B] dark:text-[#F4F6FC]">
        {heading}
      </h1>
      <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#475569] sm:text-base dark:text-[#A8B2C7]">
        {intro}
      </p>

      <div className="mt-6">
        <StatusNotice variant="info" title="Verified Reporting & Transparency Note">
          Cyberzi does not invent local incident numbers or unverified hotlines. If you encounter financial fraud or account compromise, contact your bank’s official customer-care number printed on the back of your card, use the in-app reporting tools on the platform involved, and consult verified official institutional channels or university/workplace IT security teams.
        </StatusNotice>
      </div>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <article key={card.title} className="cz-card p-6">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#0891B2]/12 text-[#0891B2] dark:bg-[#35D6F2]/15 dark:text-[#35D6F2]">
                <Icon className="h-5 w-5" />
              </div>
              <h2 className="mt-3 text-base font-bold text-[#0B132B] dark:text-[#F4F6FC]">
                {card.title}
              </h2>
              <ul className="mt-3 space-y-2 text-sm leading-relaxed text-[#475569] dark:text-[#A8B2C7]">
                {card.points.map((pt) => (
                  <li key={pt}>• {pt}</li>
                ))}
              </ul>
            </article>
          );
        })}
      </div>

      <div className="mt-10 flex flex-wrap gap-4">
        <Link to="/security-score" className="cz-btn-primary">
          Check Your Digital Security Score
        </Link>
        <Link to="/lab/phishing" className="cz-btn-secondary">
          Practice in Phishing Detection Lab
        </Link>
      </div>
    </div>
  );
}
