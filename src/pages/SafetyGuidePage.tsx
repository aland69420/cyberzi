import React from 'react';
import { ShieldCheck, Smartphone, Wifi, CreditCard, MessageSquareWarning, Info } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { UI_TRANSLATIONS, pickText } from '../i18n/translations';

const TOPICS = [
  {
    icon: MessageSquareWarning,
    title: {
      en: 'Protecting Messaging & Social Media Accounts',
      ar: 'حماية حسابات التواصل والمراسلة',
      ku: 'پاراستنی هەژمارەکانی پەیوەندی و تۆڕە کۆمەڵایەتییەکان',
    },
    body: {
      en: 'Enable Two-Step Verification (PIN + Authenticator App) on WhatsApp, Telegram, Instagram, and Facebook. Never share a 6-digit verification code sent by SMS or chat—even if a message appears to come from a friend or relative whose account was compromised.',
      ar: 'فعّل التحقق بخطوتين (رمز PIN وتطبيق مصادقة) على واتساب وتيليغرام وإنستغرام وفيسبوك. لا تشارك أبداً رمز التحقق المكوّن من 6 أرقام حتى لو بدا الطلب من صديق قد يكون حسابه مخترقاً.',
      ku: 'پشکنینی دووهەنگاوی (PIN و ئەپی سەلماندن) لەسەر واتساپ و تێلیگرام و ئینستاگرام و فەیسبووک چالاک بکە. هەرگیز کۆدی ٦ ژمارەیی لەگەڵ کەسدا هاوبەش مەکە.',
    },
  },
  {
    icon: ShieldCheck,
    title: {
      en: 'Recognizing Online Scams & Impersonation',
      ar: 'كشف الاحتيال الإلكتروني وانتحال الهوية',
      ku: 'ناسینەوەی فێڵی ئۆنلاین و خۆگۆڕین',
    },
    body: {
      en: 'Be cautious of unsolicited job offers, fake prize announcements, or pages impersonating banks, telecom operators, or government portals asking for card details or upfront transfer fees. Always verify via official verified pages or call known customer-care numbers directly.',
      ar: 'احذر من عروض العمل غير المتوقعة أو إعلانات الجوائز الوهمية أو الصفحات التي تنتحل اسم المصارف أو شركات الاتصالات وتطلب بيانات البطاقة أو تحويلات مسبقة. تحقق دائماً عبر القنوات الرسمية الموثقة.',
      ku: 'ئاگاداری ئۆفەری کاری نادیار و خەڵاتی ساختە و ئەو پەیجانە بە کە خۆیان بە بانک یان کۆمپانیای پەیوەندی دەناسێنن و داوای زانیاری کارت دەکەن.',
    },
  },
  {
    icon: Wifi,
    title: {
      en: 'Safe Use of Public Wi-Fi',
      ar: 'الاستخدام الآمن لشبكات الواي فاي العامة',
      ku: 'بەکارهێنانی سەلامەتی وایفای گشتی',
    },
    body: {
      en: 'Avoid signing into mobile banking or payment wallets over open café, mall, or airport Wi-Fi. Prefer your mobile cellular connection for financial tasks, and disable automatic Wi-Fi auto-join on untrusted networks.',
      ar: 'تجنب الدخول إلى التطبيقات المصرفية أو المحافظ الإلكترونية عبر شبكات الواي فاي المفتوحة في المقاهي والمطارات. استخدم بيانات الهاتف للمعاملات المالية وأوقف الاتصال التلقائي بالشبكات المفتوحة.',
      ku: 'خۆت بپارێزە لە چوونەژوورەوەی ئەپی بانکی لەسەر وایفای کراوەی قاوەخانە و مۆڵەکان؛ بۆ کاری دارایی ئینتەرنێتی مۆبایل بەکاربهێنە.',
    },
  },
  {
    icon: Smartphone,
    title: {
      en: 'Mobile-Device Privacy & App Sources',
      ar: 'خصوصية الهاتف ومصادر التطبيقات',
      ku: 'تایبەتمەندی مۆبایل و سەرچاوەی ئەپەکان',
    },
    body: {
      en: 'Install apps only from official stores (Google Play / Apple App Store), avoid sideloading unknown APK files sent in group chats, keep OS updates active, and use a strong screen lock PIN/biometric.',
      ar: 'ثبّت التطبيقات من المتاجر الرسمية فقط، وتجنب ملفات APK المرسلة في مجموعات الدردشة، واحرص على تحديث النظام واستخدام قفل شاشة قوي.',
      ku: 'ئەپەکان تەنها لە فرۆشگا فەرمییەکانەوە دابەزێنە، فایلی APK ی نەناسراو دامەمەزرێنە، و قوفڵی شاشەی بەهێز بەکاربهێنە.',
    },
  },
  {
    icon: CreditCard,
    title: {
      en: 'Online Banking & Digital Payment Safety',
      ar: 'أمان المدفوعات الرقمية والمصارف الإلكترونية',
      ku: 'سەلامەتی پارەدانی دیجیتاڵی و بانکی ئۆنلاین',
    },
    body: {
      en: 'Never share your card PIN, CVV, or banking OTP over phone calls or messaging apps. Enable instant transaction SMS/app notifications and use dedicated virtual/low-limit cards for online purchases where offered by your bank.',
      ar: 'لا تشارك أبداً رمز البطاقة PIN أو CVV أو رمز التحقق البنكي عبر المكالمات أو المحادثات. فعّل إشعارات العمليات الفورية واستخدم بطاقات مخصصة بسقف محدد للتسوق الإلكتروني.',
      ku: 'هەرگیز کۆدی PIN و CVV و OTP ـی بانکی بە تەلەفۆن یان نامە مەدە بە کەس. ئاگادارکردنەوەی دەستبەجێی مامەڵەکان چالاک بکە.',
    },
  },
];

export const SafetyGuidePage: React.FC = () => {
  const { lang } = useApp();

  return (
    <div className="mx-auto max-w-[1000px] px-4 sm:px-6 py-10 space-y-8">
      <div className="space-y-3">
        <span className="inline-flex items-center gap-2 rounded-full border border-[var(--border-accent)] bg-[var(--accent-cyan-soft)] px-3 py-1 text-xs font-semibold text-[var(--accent-cyan)]">
          <ShieldCheck className="h-3.5 w-3.5" />
          {pickText(UI_TRANSLATIONS.nav.safetyGuide, lang)}
        </span>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[var(--text-primary)]">
          {pickText(UI_TRANSLATIONS.home.regionalCardTitle, lang)}
        </h1>
        <p className="text-[var(--text-muted)] max-w-2xl">
          {pickText(UI_TRANSLATIONS.home.regionalCardDesc, lang)}
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {TOPICS.map((t) => {
          const Icon = t.icon;
          return (
            <article key={t.title.en} className="surface-card rounded-2xl p-6 space-y-3">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent-cyan-soft)] text-[var(--accent-cyan)]">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">{pickText(t.title, lang)}</h2>
              <p className="text-sm text-[var(--text-muted)] leading-relaxed">{pickText(t.body, lang)}</p>
            </article>
          );
        })}
      </div>

      <section className="surface-elevated rounded-2xl p-6 space-y-3 border border-[var(--border-subtle)]">
        <h2 className="font-display text-lg font-bold text-[var(--text-primary)] flex items-center gap-2">
          <Info className="h-5 w-5 text-[var(--accent-cyan)]" />
          {lang === 'ar'
            ? 'الإبلاغ عن الحوادث والاحتيال بشكل مسؤول'
            : lang === 'ku'
              ? 'ئاگادارکردنەوەی فەرمی لە کاتی فێڵ و هێرشدا'
              : 'Responsible Reporting Guidance'}
        </h2>
        <p className="text-sm text-[var(--text-muted)] leading-relaxed">
          {lang === 'ar'
            ? 'في حال التعرض لاحتيال مالي أو اختراق حساب: بادر فوراً بالتواصل مع مصرفك أو مزود المحفظة الإلكترونية لتجميد البطاقة، واستخدم قنوات الدعم الرسمية داخل التطبيق لاستعادة الحساب، وتواصل مع الجهات القانونية المختصة في محافظتك عبر أرقام الطوارئ الرسمية المعتمدة لديها.'
            : lang === 'ku'
              ? 'لە کاتی تووشبوون بە فێڵی دارایی یان دزینی هەژمار: دەستبەجێ پەیوەندی بە بانکەکەتەوە بکە بۆ ڕاگرتنی کارت، و بە کەناڵە فەرمییەکانی ناو ئەپەکە هەژمارەکە بگەڕێنەوە و لایەنە فەرمییەکانی پارێزگاکەت ئاگادار بکەرەوە.'
              : 'If you experience financial fraud or account compromise: immediately contact your bank or mobile-wallet provider via their official app/support line to freeze cards, use in-app official recovery flows for social platforms, and preserve screenshots/transaction IDs when reporting to relevant local authorities via verified official channels.'}
        </p>
        <p className="text-xs text-[var(--text-muted)]">
          Note: Cyberzi avoids publishing unverified phone numbers or invented incident statistics. Always verify official local reporting numbers directly through official government/bank directories.
        </p>
      </section>
    </div>
  );
};
