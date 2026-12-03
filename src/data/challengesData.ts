import type { LocalizedText, SkillLevel } from '../types';

export interface ChallengeItem {
  id: string;
  title: LocalizedText;
  category: string;
  difficulty: SkillLevel;
  xpReward: number;
  prompt: LocalizedText;
  artifact: string;
  options: string[];
  correctIndex: number;
  explanation: LocalizedText;
}

export const CYBERZI_CHALLENGES: ChallengeItem[] = [
  {
    id: 'ch-phishing-msg',
    title: {
      en: 'Spot the Phishing Message',
      ar: 'اكتشف رسالة التصيد',
      ckb: 'پەیامی فیشینگ بدۆزەرەوە',
    },
    category: 'Phishing',
    difficulty: 'beginner',
    xpReward: 35,
    prompt: {
      en: 'Which detail in this SMS/email alert is the clearest indicator of phishing?',
      ar: 'ما العلامة الأوضح على أن هذه الرسالة محاولة تصيد؟',
      ckb: 'کام نیشانەی ناو ئەم نامەیە ڕوونترین بەڵگەی فیشینگە؟',
    },
    artifact: `From: Security Support <alerts@mybank-verify-login[.]example>
Subject: URGENT: Card Suspended in 15 Minutes!
Message: Unusual login detected. Verify your PIN and OTP code now at:
https://mybank-verify-login[.]example/restore`,
    options: [
      'It uses a lookalike domain (`mybank-verify-login.example`), demands PIN/OTP, and pushes 15-minute panic.',
      'It mentions the word "Security" in the sender name.',
      'It uses HTTPS in the link.',
    ],
    correctIndex: 0,
    explanation: {
      en: 'Legitimate banks never request your PIN/OTP via an external lookalike domain with artificial panic deadlines. HTTPS only means traffic to the fake site is encrypted.',
      ar: 'المصارف الرسمية لا تطلب رمز PIN أو OTP عبر نطاق مشابه ومهلة ذعر مصطنعة. وجود HTTPS يعني فقط تشفير الاتصال بالموقع المزيف.',
      ckb: 'بانکە فەرمییەکان هەرگیز داوای PIN و OTP لە ڕێگەی دۆمەینی ساختە و پەلەکردن ناکەن.',
    },
  },
  {
    id: 'ch-suspicious-login',
    title: {
      en: 'Identify the Suspicious Login',
      ar: 'تحديد تسجيل الدخول المشبوه',
      ckb: 'چوونەژوورەوەی گوماناوی دیاریبکە',
    },
    category: 'Identity & Logs',
    difficulty: 'beginner',
    xpReward: 40,
    prompt: {
      en: 'Review the four login records for employee Nadia (works 08:00–17:00 UTC in Erbil). Which entry demands immediate investigation?',
      ar: 'افحص سجلات الدخول الأربعة للموظفة نادية (تعمل 08:00–17:00 UTC من أربيل). أي سجل يستدعي تحقيقاً فورياً؟',
      ckb: 'ئەم ٤ تۆمارەی چوونەژوورەوە بپشکنە. کامیان پێویستی بە لێکۆڵینەوەی خێرایە؟',
    },
    artifact: `[1] 08:12 UTC | Erbil Fiber ISP | macOS Safari | MFA: FIDO2 Passkey | Result: SUCCESS
[2] 11:45 UTC | Erbil Fiber ISP | iOS App     | MFA: Biometric     | Result: SUCCESS
[3] 02:19 UTC | AS209854 VPS  | Linux curl  | MFA: NONE (Cookie) | Result: SUCCESS
[4] 14:03 UTC | Erbil Fiber ISP | macOS Safari | MFA: FIDO2 Passkey | Result: SUCCESS`,
    options: [
      'Entry [1] because Safari was used at 08:12 UTC.',
      'Entry [3] — 02:19 UTC session-cookie login from a foreign VPS ASN using Linux curl without MFA.',
      'Entry [2] because it used an iOS app.',
    ],
    correctIndex: 1,
    explanation: {
      en: 'Entry [3] shows automated/non-standard tooling (`Linux curl`) from a VPS ASN at 02:19 UTC reusing a session cookie without MFA.',
      ar: 'السجل [3] يظهر دخولاً بأداة Linux curl من خادم VPS في الساعة 02:19 UTC عبر إعادة استخدام الكوكيز دون MFA.',
      ckb: 'تۆماری [3] چوونەژوورەوە لە سێرڤەری VPS بە بێ MFA لە کاتژمێر ٠٢:١٩ پیشان دەدات.',
    },
  },
  {
    id: 'ch-safest-response',
    title: {
      en: 'Choose the Safest Response',
      ar: 'اختر الاستجابة الأكثر أماناً',
      ckb: 'پارێزراوترین وەڵام هەڵبژێرە',
    },
    category: 'Incident Triage',
    difficulty: 'beginner',
    xpReward: 35,
    prompt: {
      en: 'A colleague clicks a suspicious link and sees a sudden browser popup asking to run a downloaded `.exe` security fix. What should they do first?',
      ar: 'ضغط زميلك على رابط مشبوه وظهر له ملف `.exe` يطلب تشغيله كإصلاح أمني. ما التصرف الأسلم أولاً؟',
      ckb: 'هاوکارێکت کرتەی لە بەستەرێکی گوماناوی کردووە و فایلێکی `.exe` دابەزیوە. یەکەم هەنگاوی سەلامەت چییە؟',
    },
    artifact: `Popup: "Critical Browser Update Required — Run PatchFix_v2.exe now"`,
    options: [
      'Run the downloaded `.exe` as Administrator to clear the warning.',
      'Close the browser tab, do NOT run the file, delete it safely or notify IT/Security immediately.',
      'Forward the link to coworkers to ask if they got it too.',
    ],
    correctIndex: 1,
    explanation: {
      en: 'Fake browser update popups are a classic malware delivery lure. Never execute unexpected `.exe` downloads or forward malicious links.',
      ar: 'نوافذ تحديث المتصفح المزيفة وسيلة شائعة لنشر البرمجيات الخبيثة. لا تشغل الملف ولا تعد إرسال الرابط.',
      ckb: 'ئاگادارکردنەوەی ساختەی نوێکردنەوەی وێبگەڕ ڕێگایەکی باوی بڵاوکردنەوەی مالوێرە.',
    },
  },
  {
    id: 'ch-decode-msg',
    title: {
      en: 'Decode the Obfuscated Payload',
      ar: 'فك ترميز الرسالة المشفّرة (Encoding)',
      ckb: 'کردنەوەی کۆدی پەیامەکە',
    },
    category: 'Encoding & Analysis',
    difficulty: 'intermediate',
    xpReward: 50,
    prompt: {
      en: 'SOC analysts often inspect Base64-encoded strings found in command-line logs (note: Base64 is encoding, NOT encryption). Decode this Base64 string:',
      ar: 'غالباً ما يفحص محللو SOC نصوص Base64 في سجلات الأوامر (Base64 ترميز وليس تشفيراً). فك ترميز النص التالي:',
      ckb: 'شیکەرەوەکانی SOC زۆرجار دەقی Base64 دەپشکنن. ئەم دەقە بکەرەوە:',
    },
    artifact: `Encoded string: Q1lCRVJaSV9ERUZFTkRfTUVfMjAyNg==`,
    options: [
      'CYBERZI_DEFEND_ME_2026',
      'CYBERZI_HACK_TEST_2025',
      'ADMIN_ROOT_PASSWORD',
    ],
    correctIndex: 0,
    explanation: {
      en: 'Decoding `Q1lCRVJaSV9ERUZFTkRfTUVfMjAyNg==` yields `CYBERZI_DEFEND_ME_2026`. Always remember Base64 provides zero confidentiality!',
      ar: 'فك ترميز النص يعطي `CYBERZI_DEFEND_ME_2026`. تذكّر أن Base64 مجرد ترميز ولا يوفر سرية.',
      ckb: 'کردنەوەی Base64 دەبێتە `CYBERZI_DEFEND_ME_2026`.',
    },
  },
  {
    id: 'ch-find-evidence',
    title: {
      en: 'Find the Evidence',
      ar: 'اعثر على الدليل الحاسم',
      ckb: 'بەڵگەکە بدۆزەرەوە',
    },
    category: 'Forensics',
    difficulty: 'intermediate',
    xpReward: 55,
    prompt: {
      en: 'Which command in this web-server process log shows deliberate anti-forensic tampering?',
      ar: 'أي سطر في سجل العمليات التالي يثبت محاولة طمس آثار متعمدة؟',
      ckb: 'کام فەرمان لەم تۆمارەدا هەوڵی سڕینەوەی بەڵگەکان دەسەلمێنێت؟',
    },
    artifact: `01:10:02 pid=1201 nginx: worker process started
01:14:44 pid=1488 certbot: renewed TLS certificate
02:41:14 pid=6102 bash: truncate -s 0 /var/log/auth.log
02:45:00 pid=6210 systemd: started daily apt check`,
    options: [
      'pid=1488 certbot certificate renewal',
      'pid=6102 `truncate -s 0 /var/log/auth.log` (wiping authentication logs to 0 bytes)',
      'pid=6210 systemd daily apt check',
    ],
    correctIndex: 1,
    explanation: {
      en: '`truncate -s 0 /var/log/auth.log` zeroes out the local authentication log file (MITRE T1070.002: Clear Linux or Mac System Logs).',
      ar: 'الأمر `truncate -s 0 /var/log/auth.log` يفرّغ سجل المصادقة المحلي إلى صفر بايت لطمس الأدلة.',
      ckb: 'فەرمانی `truncate -s 0 /var/log/auth.log` تۆمارەکان سفر دەکاتەوە بۆ شاردنەوەی شوێنەوار.',
    },
  },
  {
    id: 'ch-secure-network',
    title: {
      en: 'Secure the Network Rule',
      ar: 'تأمين قاعدة الشبكة',
      ckb: 'پاراستنی یاسای تۆڕەکە',
    },
    category: 'Network Security',
    difficulty: 'intermediate',
    xpReward: 50,
    prompt: {
      en: 'A junior admin accidentally opened the internal PostgreSQL database port directly to the public internet. Which firewall rule fixes this safely without breaking the internal app server (`10.20.2.15`)?',
      ar: 'فتح مسؤول قاعدة بيانات PostgreSQL للإنترنت العام بالخطأ. أي قاعدة تصحح الوضع دون تعطيل خادم التطبيق الداخلي (`10.20.2.15`)؟',
      ckb: 'پۆرتی PostgreSQL بە هەڵە بۆ ئینتەرنێتی گشتی کراوەتەوە. کام یاسا چارەسەری دەکات بێ وەستاندنی سێرڤەری ئەپ (`10.20.2.15`)؟',
    },
    artifact: `Current Dangerous Rule: ALLOW TCP 0.0.0.0/0 -> DB_Server:5432`,
    options: [
      'ALLOW TCP 10.20.2.15/32 -> DB_Server:5432, and DENY ALL other sources to port 5432.',
      'DENY ALL TCP traffic everywhere including 10.20.2.15.',
      'Change port 5432 to 5433 while keeping 0.0.0.0/0 open.',
    ],
    correctIndex: 0,
    explanation: {
      en: 'Restricting port 5432 strictly to the authorized application server IP (`10.20.2.15/32`) enforces least-privilege network segmentation.',
      ar: 'حصر المنفذ 5432 بعنوان خادم التطبيق المخول فقط ومنع بقية المصادر يطبق مبدأ أقل صلاحيات الشبكة.',
      ckb: 'سنووردارکردنی پۆرتی ٥٤٣٢ تەنها بۆ ناونیشانی سێرڤەری ئەپ باشترین پاراستنە.',
    },
  },
  {
    id: 'ch-recognize-vuln',
    title: {
      en: 'Recognize the Code Vulnerability',
      ar: 'اكتشف الثغرة البرمجية',
      ckb: 'کەلێنە کۆدییەکە بدۆزەرەوە',
    },
    category: 'Secure Coding',
    difficulty: 'advanced',
    xpReward: 65,
    prompt: {
      en: 'Identify the primary vulnerability in this Node.js / Express handler and its exact fix:',
      ar: 'حدد الثغرة الأساسية في هذا الكود البرمجي والحل الدقيق لها:',
      ckb: 'کەلێنە سەرەکییەکەی ناو ئەم کۆدە و چارەسەرەکەی دیاریبکە:',
    },
    artifact: `app.get('/api/user', async (req, res) => {
  const email = req.query.email;
  const rows = await db.query("SELECT id, name FROM users WHERE email = '" + email + "'");
  res.json(rows);
});`,
    options: [
      'SQL Injection via string concatenation — fix by using a parameterized query (`WHERE email = $1`, `[email]`).',
      'Cross-Site Request Forgery — fix by changing GET to HEAD.',
      'Missing CSS minification — fix by adding Tailwind.',
    ],
    correctIndex: 0,
    explanation: {
      en: 'Concatenating `req.query.email` directly into a SQL string allows attackers to alter query logic. Parameterized queries bind values safely.',
      ar: 'دمج مدخلات المستخدم مباشرة في نص SQL يسبب ثغرة حقن SQL. الحل هو الاستعلامات ذات المعاملات (Parameterized Queries).',
      ckb: 'لکاندنی ڕاستەوخۆی `req.query.email` بە دەقی SQL دەبێتە هۆی SQL Injection.',
    },
  },
];

export function getDailyChallenge(): ChallengeItem {
  const dayIndex = Math.floor(Date.now() / (1000 * 60 * 60 * 24));
  return CYBERZI_CHALLENGES[dayIndex % CYBERZI_CHALLENGES.length];
}
