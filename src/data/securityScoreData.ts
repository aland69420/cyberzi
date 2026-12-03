import type { LocalizedText } from '../types';

export interface SecurityQuestion {
  id: string;
  category: LocalizedText;
  prompt: LocalizedText;
  options: Array<{
    label: LocalizedText;
    points: number; // out of 10 (10 questions * 10 = 100)
    strengthHint?: LocalizedText;
    improveHint?: LocalizedText;
    recommendedPath?: string;
    recommendedLabel?: string;
  }>;
}

export const SECURITY_SCORE_QUESTIONS: SecurityQuestion[] = [
  {
    id: 'ss-passwords',
    category: { en: 'Password Uniqueness', ar: 'تفرد كلمات المرور', ckb: 'تایبەتی وشەی نهێنی' },
    prompt: {
      en: 'How do you manage passwords across your email, banking, and social accounts?',
      ar: 'كيف تدير كلمات المرور عبر بريدك الإلكتروني وحساباتك البنكية والاجتماعية؟',
      ckb: 'چۆن وشەی نهێنییەکانت بۆ ئیمەیڵ و بانک و سۆشیال میدیا بەکاردەهێنیت؟',
    },
    options: [
      {
        label: {
          en: 'I use a password manager to generate unique long passwords for every account.',
          ar: 'أستخدم مدير كلمات مرور لإنشاء كلمات مرور طويلة وفريدة لكل حساب.',
          ckb: 'بەڕێوەبەری وشەی نهێنی بەکاردەهێنم بۆ دروستکردنی وشەی درێژ و جیاواز بۆ هەر هەژمارێک.',
        },
        points: 10,
        strengthHint: { en: 'Unique managed passwords prevent credential-stuffing chain compromises.' },
      },
      {
        label: {
          en: 'I use 2–3 different passwords rotated across major accounts.',
          ar: 'أستخدم كلمتين أو ثلاث كلمات مختلفة مع تدويرها.',
          ckb: '٢ یان ٣ وشەی جیاواز بەکاردەهێنم.',
        },
        points: 5,
        improveHint: { en: 'Adopt a password manager so no two services ever share a password.' },
        recommendedPath: '/lab/password',
        recommendedLabel: 'Password Security Lab',
      },
      {
        label: {
          en: 'I reuse the same password or minor variations on most sites.',
          ar: 'أعيد استخدام نفس كلمة المرور أو تعديلات بسيطة لها.',
          ckb: 'هەمان وشەی نهێنی یان گۆڕانکاری بچووک دووبارە دەکەمەوە.',
        },
        points: 1,
        improveHint: { en: 'Password reuse is the fastest path to multi-account takeover after any leak.' },
        recommendedPath: '/education/passwords-auth',
        recommendedLabel: 'Password Security Lesson',
      },
    ],
  },
  {
    id: 'ss-mfa',
    category: { en: 'Multi-Factor Authentication (MFA)', ar: 'المصادقة متعددة العوامل (MFA)', ckb: 'سەلماندنی دوو قۆناغی (MFA)' },
    prompt: {
      en: 'What second-factor protection do you enable on your primary email and messaging apps?',
      ar: 'ما الحماية الإضافية التي تفعّلها على بريدك الأساسي وتطبيقات المراسلة؟',
      ckb: 'چ جۆرە پاراستنێکی دووەمت چالاک کردووە لەسەر ئیمەیڵ و ئەپی نامە؟',
    },
    options: [
      {
        label: {
          en: 'Passkeys / hardware keys or an Authenticator app (TOTP) + messaging 2FA PIN.',
          ar: 'مفاتيح Passkeys أو تطبيق مصادقة (TOTP) مع رمز تحقق لتطبيقات المراسلة.',
          ckb: 'Passkeys یان ئەپی Authenticator (TOTP) لەگەڵ قفڵی دوو قۆناغی نامە.',
        },
        points: 10,
        strengthHint: { en: 'App-based MFA and Passkeys resist SIM-swapping attacks.' },
      },
      {
        label: {
          en: 'SMS verification codes only.',
          ar: 'رموز SMS فقط.',
          ckb: 'تەنها کۆدی SMS.',
        },
        points: 6,
        improveHint: { en: 'Upgrade from SMS to an Authenticator app or Passkey where supported.' },
        recommendedPath: '/education/passwords-auth',
        recommendedLabel: 'Authentication Lesson',
      },
      {
        label: {
          en: 'Password only—no 2FA/MFA enabled.',
          ar: 'كلمة المرور فقط بدون MFA.',
          ckb: 'تەنها وشەی نهێنی بەبێ MFA.',
        },
        points: 0,
        improveHint: { en: 'Enable 2FA immediately on primary email, Telegram/WhatsApp, and financial apps.' },
        recommendedPath: '/local-safety',
        recommendedLabel: 'Messaging & Account Protection Guide',
      },
    ],
  },
  {
    id: 'ss-phishing',
    category: { en: 'Phishing & Link Verification', ar: 'الوعي بالتصيد والروابط', ckb: 'ئاگاداربوون لە فیشینگ' },
    prompt: {
      en: 'When you receive an urgent message claiming your bank or social account will be locked unless you log in via a link, what do you do?',
      ar: 'عند وصول رسالة مستعجلة تزعم إغلاق حسابك البنكي أو الاجتماعي ما لم تسجل الدخول عبر الرابط، كيف تتصرف؟',
      ckb: 'کاتێک نامەیەکی بەپەلە دێت گوایە هەژمارەکەت دادەخرێت ئەگەر کرتە لە بەستەرەکە نەکەیت، چی دەکەیت؟',
    },
    options: [
      {
        label: {
          en: 'Ignore the link, inspect the sender, and open the official app/bookmark directly.',
          ar: 'أتجاهل الرابط وأفتح التطبيق الرسمي أو الموقع المحفوظ مباشرة.',
          ckb: 'پشتگوێی دەخەم و ڕاستەوخۆ ئەپی فەرمی یان بوکمارک دەکەمەوە.',
        },
        points: 10,
        strengthHint: { en: 'Verifying via independent bookmarks defeats lookalike phishing domains.' },
      },
      {
        label: {
          en: 'Click the link to see if the page looks legitimate without typing anything.',
          ar: 'أضغط على الرابط للمعاينة دون إدخال بيانات.',
          ckb: 'کرتە دەکەم تەنها بۆ سەیرکردن.',
        },
        points: 4,
        improveHint: { en: 'Avoid clicking untrusted links completely—some pages exploit browsers or track targets.' },
        recommendedPath: '/lab/phishing',
        recommendedLabel: 'Phishing Detection Lab',
      },
      {
        label: {
          en: 'Log in quickly so my account does not get suspended.',
          ar: 'أسجل الدخول سريعاً لتجنب الإغلاق.',
          ckb: 'خێرا دەچمە ژوورەوە نەوەک هەژمارەکەم دابخرێت.',
        },
        points: 0,
        improveHint: { en: 'Urgent panic deadlines are the classic signature of phishing.' },
        recommendedPath: '/lab/phishing',
        recommendedLabel: 'Phishing Detection Lab',
      },
    ],
  },
  {
    id: 'ss-updates',
    category: { en: 'Software & OS Updates', ar: 'تحديثات النظام والتطبيقات', ckb: 'نوێکردنەوەی سیستەم و ئەپەکان' },
    prompt: {
      en: 'How promptly do you install security updates for your phone, laptop OS, and web browser?',
      ar: 'ما مدى التزامك بتثبيت التحديثات الأمنية لهاتفك وحاسوبك ومتصفحك؟',
      ckb: 'تا چەند بە خێرایی نوێکردنەوەی ئاسایش بۆ مۆبایل و کۆمپیوتەر و وێبگەڕ دادەمەزرێنیت؟',
    },
    options: [
      {
        label: {
          en: 'Automatic updates enabled and applied within days of release.',
          ar: 'التحديثات التلقائية مفعلة وتُثبت خلال أيام.',
          ckb: 'نوێکردنەوەی خۆکار چالاکە و لە ماوەی چەند ڕۆژێکدا دادەمەزرێت.',
        },
        points: 10,
        strengthHint: { en: 'Timely patching closes actively exploited browser and OS vulnerabilities.' },
      },
      {
        label: {
          en: 'I update every few months when reminded repeatedly.',
          ar: 'أحدّث كل بضعة أشهر عند تكرار التذكير.',
          ckb: 'چەند مانگ جارێک نوێی دەکەمەوە.',
        },
        points: 5,
        improveHint: { en: 'Turn on automatic security patching for browsers and mobile OS.' },
        recommendedPath: '/education/vulnerabilities-config',
        recommendedLabel: 'Vulnerabilities & Patching Lesson',
      },
      {
        label: {
          en: 'I rarely update or use cracked/modified OS/software builds.',
          ar: 'نادراً ما أحدّث أو أستخدم برامج مكركة.',
          ckb: 'بە دەگمەن نوێی دەکەمەوە یان بەرنامەی کراک بەکاردەهێنم.',
        },
        points: 1,
        improveHint: { en: 'Cracked software and unpatched OSes frequently carry hidden malware.' },
        recommendedPath: '/education/malware-ransomware',
        recommendedLabel: 'Malware Defense Lesson',
      },
    ],
  },
  {
    id: 'ss-wifi',
    category: { en: 'Public Wi-Fi & Network Hygiene', ar: 'الشبكات العامة وأمان Wi-Fi', ckb: 'وایفای گشتی و سەلامەتی تۆڕ' },
    prompt: {
      en: 'How do you handle sensitive banking or admin logins when using café, airport, or hotel Wi-Fi?',
      ar: 'كيف تتعامل مع الحسابات البنكية أو الحساسة على شبكات Wi-Fi العامة؟',
      ckb: 'چۆن مامەڵە لەگەڵ هەژماری بانکی و هەستیار دەکەیت لەسەر وایفای گشتی؟',
    },
    options: [
      {
        label: {
          en: 'Prefer mobile data/hotspot or a trusted VPN, verify HTTPS, and disable auto-join.',
          ar: 'أفضل بيانات الهاتف أو VPN موثوق مع التحقق من HTTPS ومنع الاتصال التلقائي.',
          ckb: 'داتای مۆبایل یان VPNی باوەڕپێکراو بەکاردەهێنم و پەیوەندی خۆکار ناچالاک دەکەم.',
        },
        points: 10,
        strengthHint: { en: 'Avoiding untrusted open Wi-Fi for sensitive logins reduces local interception risk.' },
      },
      {
        label: {
          en: 'Use public Wi-Fi normally as long as the site shows a padlock icon.',
          ar: 'أستخدم الشبكة العامة طالما يظهر قفل HTTPS.',
          ckb: 'وایفای گشتی بەکاردەهێنم بە مەرجێک قفڵی HTTPS هەبێت.',
        },
        points: 6,
        improveHint: { en: 'Disable Wi-Fi auto-connect and use cellular data for financial transactions.' },
        recommendedPath: '/local-safety',
        recommendedLabel: 'Public Wi-Fi Safety Guide',
      },
      {
        label: {
          en: 'Connect to any open network automatically and click through certificate warnings.',
          ar: 'أتصل بأي شبكة مفتوحة وأتجاوز تحذيرات الشهادات.',
          ckb: 'خۆکارانە دەبەسترێمەوە و ئاگادارکردنەوەی بڕوانامە پشتگوێ دەخەم.',
        },
        points: 0,
        improveHint: { en: 'Never bypass browser TLS certificate warnings—this can expose traffic to interception.' },
        recommendedPath: '/education/network-security',
        recommendedLabel: 'Network Security Lesson',
      },
    ],
  },
  {
    id: 'ss-privacy',
    category: { en: 'Privacy & App Permissions', ar: 'الخصوصية وأذونات التطبيقات', ckb: 'نهێنیپارێزی و مۆڵەتی ئەپەکان' },
    prompt: {
      en: 'How do you review app permissions and social media privacy settings?',
      ar: 'كيف تراجع أذونات التطبيقات وإعدادات الخصوصية في مواقع التواصل؟',
      ckb: 'چۆن مۆڵەتی ئەپەکان و ڕێکخستنی نهێنی سۆشیال میدیا دەپشکنیت؟',
    },
    options: [
      {
        label: {
          en: 'I limit location/contacts/mic permissions to "While Using" or deny unneeded access and keep profiles restricted.',
          ar: 'أقيّد الأذونات بالضرورة فقط وأضبط خصوصية الحسابات.',
          ckb: 'مۆڵەتەکان تەنها بۆ کاتی بەکارهێنان یان پێویستی سنووردار دەکەم.',
        },
        points: 10,
        strengthHint: { en: 'Minimal permissions shrink tracking and accidental exposure.' },
      },
      {
        label: {
          en: 'I accept most prompts quickly and rarely revisit settings.',
          ar: 'أوافق على معظم الأذونات سريعاً.',
          ckb: 'زۆربەی مۆڵەتەکان خێرا پەسەند دەکەم.',
        },
        points: 4,
        improveHint: { en: 'Audit phone app permissions monthly and revoke unused access.' },
        recommendedPath: '/education/digital-safety',
        recommendedLabel: 'Digital Safety & Privacy Lesson',
      },
      {
        label: {
          en: 'I allow all permissions and install APK/apps from unknown links.',
          ar: 'أسمح بكل الأذونات وأثبت تطبيقات من روابط مجهولة.',
          ckb: 'هەموو مۆڵەتەکان دەدەم و ئەپ لە بەستەری نەناسراو دادەمەزرێنم.',
        },
        points: 0,
        improveHint: { en: 'Sideloading unknown APKs is a major mobile spyware risk.' },
        recommendedPath: '/local-safety',
        recommendedLabel: 'Mobile Device Privacy Guide',
      },
    ],
  },
  {
    id: 'ss-recovery',
    category: { en: 'Account Recovery Hygiene', ar: 'أمان استرداد الحسابات', ckb: 'ئاسایشی گەڕاندنەوەی هەژمار' },
    prompt: {
      en: 'How is account recovery configured for your critical accounts?',
      ar: 'كيف أعددت خيارات استرداد الحسابات المهمة؟',
      ckb: 'چۆن ڕێکخستنی گەڕاندنەوەی هەژمارە گرنگەکانت داناوە؟',
    },
    options: [
      {
        label: {
          en: 'Recovery email also has MFA, backup recovery codes are stored safely offline, and SIM PIN is set.',
          ar: 'البريد الاحتياطي محمي بـ MFA، رموز الاسترداد محفوظة بأمان، وبطاقة SIM مقفلة برمز PIN.',
          ckb: 'ئیمەیڵی گەڕاندنەوە MFAی هەیە، کۆدەکان بە سەلامەتی هەڵگیراون، و SIM قفڵ کراوە.',
        },
        points: 10,
        strengthHint: { en: 'Securing recovery paths closes the backdoor attackers often target.' },
      },
      {
        label: {
          en: 'I have a recovery phone number set, though I never saved backup codes.',
          ar: 'أضفت رقم هاتف فقط دون حفظ رموز الاسترداد.',
          ckb: 'تەنها ژمارەی مۆبایلم داناوە بەبێ کۆدی یەدەگ.',
        },
        points: 5,
        improveHint: { en: 'Store MFA backup codes safely offline in case your phone is lost.' },
        recommendedPath: '/education/passwords-auth',
        recommendedLabel: 'Authentication Lesson',
      },
      {
        label: {
          en: 'No recovery options or shared with another person.',
          ar: 'لا توجد خيارات استرداد أو أنها مشتركة مع شخص آخر.',
          ckb: 'هیچ بژاردەیەک نییە یان لەگەڵ کەسی تر هاوبەشە.',
        },
        points: 1,
        improveHint: { en: 'Set private, MFA-protected recovery email and backup codes.' },
        recommendedPath: '/education/digital-safety',
        recommendedLabel: 'Digital Safety Lesson',
      },
    ],
  },
  {
    id: 'ss-device',
    category: { en: 'Device Lock & Encryption', ar: 'قفل الجهاز وتشفيره', ckb: 'قفڵ و کۆدکردنی ئامێر' },
    prompt: {
      en: 'Are your phone and laptop protected with auto-lock and disk encryption?',
      ar: 'هل هاتفك وحاسوبك محميان بقفل تلقائي وتشفير للقرص؟',
      ckb: 'ئایا مۆبایل و لاپتۆپەکەت قفڵی خۆکار و کۆدکردنی دیسکیان چالاکە؟',
    },
    options: [
      {
        label: {
          en: 'Yes—short auto-lock timeout, strong PIN/passcode, and BitLocker/FileVault/mobile encryption active.',
          ar: 'نعم، قفل تلقائي سريع وتشفير كامل للجهاز.',
          ckb: 'بەڵێ — قفڵی خۆکاری خێرا و کۆدکردنی تەواوی ئامێر چالاکە.',
        },
        points: 10,
        strengthHint: { en: 'Full-disk encryption keeps local data unreadable upon theft.' },
      },
      {
        label: {
          en: 'Phone is locked, but my laptop logs in automatically without a password.',
          ar: 'الهاتف مقفل لكن الحاسوب يدخل تلقائياً.',
          ckb: 'مۆبایل قفڵە بەڵام لاپتۆپ خۆکارانە دەبێتەوە.',
        },
        points: 4,
        improveHint: { en: 'Enable laptop screen lock and BitLocker/FileVault disk encryption.' },
        recommendedPath: '/education/encryption-crypto',
        recommendedLabel: 'Encryption & Cryptography Lesson',
      },
      {
        label: {
          en: 'No lock screen on one or more personal devices.',
          ar: 'لا يوجد قفل شاشة.',
          ckb: 'قفڵی شاشە بوونی نییە.',
        },
        points: 0,
        improveHint: { en: 'Set a 6+ digit passcode / strong password on every device immediately.' },
        recommendedPath: '/education/digital-safety',
        recommendedLabel: 'Digital Safety Lesson',
      },
    ],
  },
  {
    id: 'ss-backups',
    category: { en: 'Data Backups', ar: 'النسخ الاحتياطي للبيانات', ckb: 'پاشەکەوتی داتا' },
    prompt: {
      en: 'If ransomware or hardware failure struck your device today, how would you recover important files?',
      ar: 'لو أصابت برمجية فدية أو عطل جهازك اليوم، كيف تستعيد ملفاتك المهمة؟',
      ckb: 'ئەگەر ڕانسۆموێر یان تێکچوون تووشی ئامێرەکەت بێت ئەمڕۆ، چۆن فایلە گرنگەکانت دەگەڕێنیتەوە؟',
    },
    options: [
      {
        label: {
          en: 'Automated versioned cloud or disconnected offline backups following 3-2-1.',
          ar: 'نسخ احتياطي منتظم ومفصول أو سحابي بإصدارات (3-2-1).',
          ckb: 'پاشەکەوتی بەردەوام لە هەور یان دیسکی دابڕاو (3-2-1).',
        },
        points: 10,
        strengthHint: { en: 'Versioned/offline backups make ransomware extortion ineffective.' },
      },
      {
        label: {
          en: 'I copy files to a USB drive once a year.',
          ar: 'أنسخ الملفات إلى فلاشة مرة في السنة.',
          ckb: 'ساڵی جارێک فایلەکان دەبەمە سەر فلاش.',
        },
        points: 4,
        improveHint: { en: 'Schedule automated weekly/daily backups and keep one copy disconnected.' },
        recommendedPath: '/education/malware-ransomware',
        recommendedLabel: 'Malware & Ransomware Lesson',
      },
      {
        label: {
          en: 'I have no backup at all.',
          ar: 'لا أملك أي نسخ احتياطي.',
          ckb: 'هیچ پاشەکەوتێکم نییە.',
        },
        points: 0,
        improveHint: { en: 'Back up critical documents immediately using disconnected storage or encrypted cloud versioning.' },
        recommendedPath: '/education/malware-ransomware',
        recommendedLabel: 'Malware & Ransomware Lesson',
      },
    ],
  },
  {
    id: 'ss-social-impersonation',
    category: { en: 'Scam & OTP Discipline', ar: 'الانضباط ضد الاحتيال ورموز OTP', ckb: 'پاراستنی کۆدی OTP لە فێڵ' },
    prompt: {
      en: 'Someone claiming to be a friend, delivery agent, or bank rep calls asking you to read out a 6-digit verification code just sent to your phone.',
      ar: 'اتصل بك شخص يدعي أنه صديق أو مندوب توصيل أو موظف بنك طالباً قراءة رمز تحقق من 6 أرقام وصلك للتو.',
      ckb: 'کەسێک خۆی وەک هاوڕێ، گەیەنەر، یان فەرمانبەری بانک دەناسێنێت و داوای کۆدە ٦ ژمارەییەکەت لێدەکات.',
    },
    options: [
      {
        label: {
          en: 'Refuse completely—one-time codes are strictly private and never shared with anyone.',
          ar: 'أرفض تماماً — رموز التحقق سرية للغاية ولا تُعطى لأي شخص.',
          ckb: 'بە تەواوی ڕەتی دەکەمەوە — کۆدی یەکجارەکی نهێنییە و بە هیچ کەس نادرێت.',
        },
        points: 10,
        strengthHint: { en: 'Never sharing OTP codes blocks account-hijacking social engineering.' },
      },
      {
        label: {
          en: 'Share it only if they know my full name.',
          ar: 'أشاركه إذا كان يعرف اسمي الكامل.',
          ckb: 'دەیدەمێ ئەگەر ناوی تەواوم بزانێت.',
        },
        points: 1,
        improveHint: { en: 'Scammers routinely gather names from public profiles before calling for OTPs.' },
        recommendedPath: '/local-safety',
        recommendedLabel: 'Impersonation & Scam Guide',
      },
      {
        label: {
          en: 'Read the code quickly to complete the delivery or support call.',
          ar: 'أقرأ الرمز سريعاً لإتمام المكالمة.',
          ckb: 'خێرا کۆدەکەی پێ دەڵێم.',
        },
        points: 0,
        improveHint: { en: 'That code is almost certainly resetting your Telegram, WhatsApp, or bank access!' },
        recommendedPath: '/local-safety',
        recommendedLabel: 'Impersonation & Scam Guide',
      },
    ],
  },
];
