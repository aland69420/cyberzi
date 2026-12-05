import type { LearningLevel, LocalizedText } from '../types/core';

export interface CyberChallenge {
  id: string;
  difficulty: LearningLevel;
  xp: number;
  category: LocalizedText;
  title: LocalizedText;
  prompt: LocalizedText;
  artifactTitle: LocalizedText;
  artifactBody: string;
  options: LocalizedText[];
  correctIndex: number;
  explanation: LocalizedText;
}

export const CYBERZI_CHALLENGES: CyberChallenge[] = [
  {
    id: 'spot-phishing',
    difficulty: 'beginner',
    xp: 35,
    category: { en: 'Phishing Drill', ar: 'تمرين التصيد', ku: 'ڕاهێنانی فیشینگ' },
    title: { en: 'Spot the Phishing Message', ar: 'اكتشف رسالة التصيد', ku: 'نامەی فیشینگ بدۆزەرەوە' },
    prompt: {
      en: 'Inspect the message header and link below. What is the clearest indicator that this message is fraudulent?',
      ar: 'افحص ترويسة الرسالة والرابط أدناه. ما أوضح مؤشر على أنها رسالة احتيالية؟',
      ku: 'پشکنین بۆ هێدەر و لینکەکە بکە. ڕوونترین نیشانە چییە کە ئەم نامەیە ساختەیە؟',
    },
    artifactTitle: { en: 'Sample Email Header & Body', ar: 'نموذج بريد إلكتروني', ku: 'نموونەی ئیمەیڵ' },
    artifactBody:
      'From: Payroll Security <alerts@hr-portal-update.example>\nReply-To: verify-desk@mail-check.example\nSubject: URGENT: Confirm salary bank details within 45 minutes\nLink: https://hr.company-name.com.login-check.example/session',
    options: [
      {
        en: 'The visible link domain is actually login-check.example paired with artificial urgency and mismatched Reply-To',
        ar: 'النطاق الحقيقي للرابط هو login-check.example مع استعجال مصطنع واختلاف عنوان الرد Reply-To',
        ku: 'دۆمەینی ڕاستەقینەی لینکەکە login-check.example ـە لەگەڵ پەلەکردنی دەستکرد و گۆڕینی Reply-To',
      },
      {
        en: 'The message mentions Payroll Security in the display name',
        ar: 'تذكر الرسالة اسم قسم الرواتب في اسم العرض',
        ku: 'ناوی بەشی مووچە لە ناونیشانەکەدا هاتووە',
      },
      {
        en: 'The link uses HTTPS instead of HTTP',
        ar: 'الرابط يستخدم HTTPS بدلاً من HTTP',
        ku: 'لینکەکە HTTPS بەکاردەهێنێت',
      },
    ],
    correctIndex: 0,
    explanation: {
      en: 'HTTPS does not make a site trustworthy. Always read the root domain immediately before the first path slash (`login-check.example`).',
      ar: 'وجود HTTPS لا يعني موثوقية الموقع؛ اقرأ دائماً النطاق الأساسي قبل أول شرطة مائلة.',
      ku: 'بوونی HTTPS مانای متمانەپێکراوی نییە؛ هەمیشە دۆمەینی سەرەکی پێش یەکەم هێڵی لار بخوێنەرەوە.',
    },
  },
  {
    id: 'suspicious-login',
    difficulty: 'beginner',
    xp: 35,
    category: { en: 'Identity Monitoring', ar: 'مراقبة الهوية', ku: 'چاودێری ناسنامە' },
    title: { en: 'Identify the Suspicious Login', ar: 'حدد تسجيل الدخول المشبوه', ku: 'چوونەژوورەوەی گوماناوی دیاری بکە' },
    prompt: {
      en: 'Review these three authentication events for employee `sara.k` (based in Erbil). Which event warrants immediate investigation?',
      ar: 'راجع أحداث الدخول الثلاثة للموظفة sara.k (المتواجدة في أربيل). أي حدث يتطلب تحقيقاً فورياً؟',
      ku: 'ئەم سێ ڕووداوەی چوونەژوورەوە بۆ کارمەند sara.k (لە هەولێر) بپشکنە. کامیان پێویستی بە لێکۆڵینەوەی خێرایە؟',
    },
    artifactTitle: { en: 'IdP Sign-In Telemetry (UTC)', ar: 'سجل تسجيلات الدخول (UTC)', ku: 'تۆماری چوونەژوورەوە (UTC)' },
    artifactBody:
      '[A] 08:12 UTC | Erbil, IQ | Corporate Managed Laptop | Passkey MFA | Success\n[B] 08:18 UTC | Erbil, IQ | Corporate Mobile App | Biometric Token | Success\n[C] 08:21 UTC | Unknown Hosting ASN | Unmanaged Linux CLI | Legacy Password Only (No MFA) | Success',
    options: [
      { en: 'Event [A]', ar: 'الحدث [A]', ku: 'ڕووداوی [A]' },
      { en: 'Event [B]', ar: 'الحدث [B]', ku: 'ڕووداوی [B]' },
      {
        en: 'Event [C] — Impossible travel/ASN jump + unmanaged CLI + bypassed MFA',
        ar: 'الحدث [C] — قفزة شبكة غير ممكنة + جهاز غير مدار + غياب MFA',
        ku: 'ڕووداوی [C] — گۆڕینی تۆڕی نائاسایی + ئامێری نەناسراو + بێ MFA',
      },
    ],
    correctIndex: 2,
    explanation: {
      en: 'Event [C] occurred 3 minutes after an Erbil login from an unrelated hosting ASN using legacy single-factor authentication.',
      ar: 'الحدث [C] وقع بعد 3 دقائق من دخول في أربيل ومن مزود استضافة مختلف وبدون مصادقة ثنائية.',
      ku: 'ڕووداوی [C] دوای ٣ خولەک لە هەولێر لە سێرڤەرێکی تر و بەبێ MFA ڕوویداوە.',
    },
  },
  {
    id: 'safest-response',
    difficulty: 'beginner',
    xp: 40,
    category: { en: 'Incident Triage', ar: 'فرز الحوادث', ku: 'جیاکردنەوەی ڕووداو' },
    title: { en: 'Choose the Safest Response', ar: 'اختر الاستجابة الأكثر أماناً', ku: 'سەلامەتترین وەڵام هەڵبژێرە' },
    prompt: {
      en: 'A colleague clicks an unexpected invoice attachment and their workstation starts creating `.locked` files in Documents. What should you do FIRST?',
      ar: 'فتح زميل مرفق فاتورة غير متوقع وبدأ جهازه بإنشاء ملفات `.locked` في المستندات. ما أول إجراء آمن؟',
      ku: 'هاوکارێک فایلێکی گوماناوی کردەوە و کۆمپیوتەرەکەی دەستی کرد بە دروستکردنی فایلی `.locked`. یەکەم هەنگاوی سەلامەت چییە؟',
    },
    artifactTitle: { en: 'Workstation Alert Context', ar: 'سياق التنبيه', ku: 'زانیاری ئاگادارکردنەوە' },
    artifactBody: 'Host: FIN-WS-19 | Connected to Corporate LAN & Shared Drive \\\\fileserver\\finance | Process: invoice_doc.exe',
    options: [
      {
        en: 'Disconnect the workstation from Wi-Fi/Ethernet immediately (without wiping/powering off) and alert IT/Security',
        ar: 'افصل الجهاز فوراً عن الشبكة (الواي فاي/الكابل) دون إطفائه وأبلغ فريق الأمن فوراً',
        ku: 'دەستبەجێ ئامێرەکە لە تۆڕ (وایفای/کێبڵ) ببڕە بەبێ کوژاندنەوەی و تیمی ئاسایش ئاگادار بکەرەوە',
      },
      {
        en: 'Copy all files onto a shared USB stick and plug it into another PC',
        ar: 'انسخ الملفات إلى ذاكرة USB ووصلها بجهاز آخر',
        ku: 'فایلەکان بخەرە سەر فلاش و بیبە بۆ کۆمپیوتەرێکی تر',
      },
      {
        en: 'Format the hard drive right away before anyone sees',
        ar: 'فرمت القرص الصلب فوراً قبل أن يراه أحد',
        ku: 'دەستبەجێ هاردەکە فۆرمات بکە',
      },
    ],
    correctIndex: 0,
    explanation: {
      en: 'Network isolation stops spread to shared drives while keeping RAM/logs intact for investigation.',
      ar: 'العزل الشبكي يوقف الانتشار إلى المجلدات المشتركة مع حفظ الأدلة في الذاكرة للتحقيق.',
      ku: 'دابڕینی تۆڕ بڵاوبوونەوە ڕادەگرێت لە کاتێکدا بەڵگەکانی ناو بیرگە دەپارێزێت.',
    },
  },
  {
    id: 'decode-message',
    difficulty: 'intermediate',
    xp: 45,
    category: { en: 'Encoding & Analysis', ar: 'الترميز والتحليل', ku: 'کۆدگۆڕین و شیکردنەوە' },
    title: { en: 'Decode the Message', ar: 'فك ترميز الرسالة', ku: 'نامەکە بکەرەوە' },
    prompt: {
      en: 'Analysts often find obfuscated Base64 commands in scripts. Decode `Q1lCRVJaaV9ERUZFTkQ=` — what plaintext string does it represent?',
      ar: 'غالباً ما يجد المحللون نصوصاً مرمزة بـ Base64 في السكربتات. عند فك ترميز `Q1lCRVJaaV9ERUZFTkQ=`، ما النص الظاهر؟',
      ku: 'شیکارکاران زۆرجار دەقی Base64 لە سکریپتەکاندا دەبینن. کاتێک `Q1lCRVJaaV9ERUZFTkQ=` دەگۆڕیت، کام دەق دەردەچێت؟',
    },
    artifactTitle: { en: 'Encoded Snippet', ar: 'مقتطف مرمز', ku: 'پارچە کۆد' },
    artifactBody: 'Payload: Q1lCRVJaaV9ERUZFTkQ=',
    options: [
      { en: 'CYBERZi_DEFEND', ar: 'CYBERZi_DEFEND', ku: 'CYBERZi_DEFEND' },
      { en: 'CYBERZI_ATTACK', ar: 'CYBERZI_ATTACK', ku: 'CYBERZI_ATTACK' },
      { en: 'ADMIN_PASSWORD', ar: 'ADMIN_PASSWORD', ku: 'ADMIN_PASSWORD' },
    ],
    correctIndex: 0,
    explanation: {
      en: 'Base64 decodes `Q1lCRVJaaV9ERUZFTkQ=` directly to `CYBERZi_DEFEND`. Remember: encoding is obfuscation, never encryption.',
      ar: 'يفك ترميز Base64 السلسلة إلى CYBERZi_DEFEND. الترميز مجرد تمويه وليس تشفيراً.',
      ku: 'Base64 ئەم دەقە دەگۆڕێت بۆ CYBERZi_DEFEND. کۆدگۆڕین شاردنەوە نییە.',
    },
  },
  {
    id: 'find-evidence',
    difficulty: 'intermediate',
    xp: 50,
    category: { en: 'Log Forensics', ar: 'تحليل السجلات', ku: 'شیکردنەوەی لۆگ' },
    title: { en: 'Find the Evidence', ar: 'ابحث عن الدليل', ku: 'بەڵگەکە بدۆزەرەوە' },
    prompt: {
      en: 'Examine these web server log lines. Which request shows an attempted Directory Traversal attack?',
      ar: 'افحص أسطر سجل خادم الويب التالية. أي طلب يُظهر محاولة اختراق مسار (Directory Traversal)؟',
      ku: 'ئەم هێڵانەی لۆگی وێب سێرڤەر بپشکنە. کام داواکاری هەوڵی Directory Traversal پیشان دەدات؟',
    },
    artifactTitle: { en: 'Nginx Access Excerpt', ar: 'مقتطف سجل Nginx', ku: 'لۆگی Nginx' },
    artifactBody:
      '10.0.4.15 - GET /assets/logo.svg HTTP/1.1 200\n10.0.4.18 - GET /api/lessons?level=beginner HTTP/1.1 200\n198.51.100.44 - GET /download?file=../../../../etc/passwd HTTP/1.1 400',
    options: [
      { en: 'GET /assets/logo.svg', ar: 'GET /assets/logo.svg', ku: 'GET /assets/logo.svg' },
      { en: 'GET /api/lessons?level=beginner', ar: 'GET /api/lessons?level=beginner', ku: 'GET /api/lessons?level=beginner' },
      {
        en: 'GET /download?file=../../../../etc/passwd (400)',
        ar: 'GET /download?file=../../../../etc/passwd (400)',
        ku: 'GET /download?file=../../../../etc/passwd (400)',
      },
    ],
    correctIndex: 2,
    explanation: {
      en: 'Repeated `../` sequences attempt to escape the intended upload directory; server-side path canonicalization blocked it with 400.',
      ar: 'تكرار `../` محاولة للخروج من المجلد المسموح، وقد صدّها الخادم برمز 400.',
      ku: 'دووبارەبوونەوەی `../` هەوڵی چوونەدەرەوەیە لە فۆڵدەری دیاریکراو و سێرڤەر بە ٤٠٠ ڕەتی کردەوە.',
    },
  },
  {
    id: 'secure-network',
    difficulty: 'intermediate',
    xp: 50,
    category: { en: 'Firewall Rules', ar: 'قواعد الجدار الناري', ku: 'یاساکانی فایەروۆڵ' },
    title: { en: 'Secure the Network', ar: 'أمّن الشبكة', ku: 'تۆڕەکە بپارێزە' },
    prompt: {
      en: 'A small cloud app runs HTTPS (443) for users and PostgreSQL (5432) only for the backend server. Which firewall posture is safest?',
      ar: 'يدير تطبيق سحابي منفذ HTTPS (443) للمستخدمين وPostgreSQL (5432) للخادم الخلفي فقط. ما الإعداد الأكثر أماناً؟',
      ku: 'ئەپێک HTTPS (443) بۆ بەکارهێنەران و PostgreSQL (5432) تەنها بۆ سێرڤەری ناوخۆیی بەکاردێنێت. کام ڕێکخستن سەلامەتترە؟',
    },
    artifactTitle: { en: 'Proposed Inbound Rules', ar: 'قواعد الدخول المقترحة', ku: 'یاسای هاتنەژوورەوە' },
    artifactBody: 'Public Internet -> Web Gateway (443) -> Private Subnet -> Database (5432)',
    options: [
      {
        en: 'Allow 443 to Web Gateway from 0.0.0.0/0; allow 5432 to Database ONLY from the Web/API private subnet',
        ar: 'السماح بالمنفذ 443 لبوابة الويب فقط، وقصر المنفذ 5432 على الشبكة الخاصة بالخادم الخلفي',
        ku: 'کردنەوەی 443 تەنها بۆ دەروازەی وێب، و کردنەوەی 5432 تەنها بۆ سەبنێتی تایبەتی سێرڤەر',
      },
      { en: 'Open 5432 to 0.0.0.0/0 for convenience', ar: 'فتح المنفذ 5432 للجميع 0.0.0.0/0 للسهولة', ku: 'کردنەوەی 5432 بۆ هەمووان' },
      { en: 'Allow all TCP ports 1-65535 everywhere', ar: 'فتح جميع المنافذ في كل مكان', ku: 'کردنەوەی هەموو پۆرتەکان' },
    ],
    correctIndex: 0,
    explanation: {
      en: 'Databases must reside in private subnets accepting connections strictly from authorized application tiers.',
      ar: 'يجب بقاء قواعد البيانات في شبكات خاصة تقبل الاتصال من خوادم التطبيق فقط.',
      ku: 'داتابەیس دەبێت لە تۆڕی تایبەتدا بێت و تەنها لە سێرڤەری ئەپەوە پەیوەندی وەربگرێت.',
    },
  },
  {
    id: 'recognize-vulnerability',
    difficulty: 'advanced',
    xp: 60,
    category: { en: 'Secure Code Review', ar: 'مراجعة الشيفرة الآمنة', ku: 'پشکنینی کۆدی سەلامەت' },
    title: { en: 'Recognize the Vulnerability', ar: 'تعرّف على الثغرة البرمجية', ku: 'کەلێنە کۆدییەکە بناسەرەوە' },
    prompt: {
      en: 'Review this Node/Express snippet for fetching an invoice. What vulnerability exists here?',
      ar: 'افحص مقطع الشيفرة التالي لجلب فاتورة. ما الثغرة الموجودة فيه؟',
      ku: 'ئەم کۆدەی خوارەوە بۆ وەرگرتنی پسووڵە بپشکنە. چ کەلێنێکی تێدایە؟',
    },
    artifactTitle: { en: 'API Route Handler', ar: 'معالج مسار API', ku: 'کۆدی API' },
    artifactBody:
      'app.get("/api/invoices/:id", requireLogin, async (req, res) => {\n  const invoice = await db.invoices.findById(req.params.id);\n  return res.json(invoice);\n});',
    options: [
      {
        en: 'Broken Object Level Authorization (IDOR) — it verifies login, but never checks if req.user owns invoice.userId',
        ar: 'ثغرة صلاحيات الكائن (IDOR) — يتحقق من تسجيل الدخول لكنه لا يتحقق أن الفاتورة تعود للمستخدم نفسه',
        ku: 'IDOR — پشکنینی چوونەژوورەوە دەکات بەڵام ناپشکنێت ئایا پسووڵەکە هی هەمان بەکارهێنەرە یان نا',
      },
      { en: 'Missing CSS stylesheet', ar: 'نقص ملف CSS', ku: 'نەبوونی فایلی CSS' },
      { en: 'Incorrect JSON syntax', ar: 'خطأ في صيغة JSON', ku: 'هەڵەی JSON' },
    ],
    correctIndex: 0,
    explanation: {
      en: 'Authentication ("who are you?") is not authorization ("do you own this record?"). Always scope queries with `WHERE id = ? AND owner_id = req.user.id`.',
      ar: 'المصادقة لا تكفي بدون التفويض؛ يجب ربط الاستعلام بملكية المستخدم `owner_id`.',
      ku: 'چوونەژوورەوە بەس نییە؛ دەبێت لە داتابەیسدا بپشکنرێت کە تۆمارەکە هی هەمان بەکارهێنەرە.',
    },
  },
];

export interface SecurityScoreQuestion {
  id: string;
  weight: number;
  area: LocalizedText;
  question: LocalizedText;
  options: { label: LocalizedText; points: number }[];
  recommendationId: string;
  recommendedLabId: string;
}

export const SECURITY_SCORE_QUESTIONS: SecurityScoreQuestion[] = [
  {
    id: 'pw-uniqueness',
    weight: 15,
    area: { en: 'Password Uniqueness', ar: 'تفرد كلمات المرور', ku: 'جیاوازی وشەی نهێنی' },
    question: {
      en: 'How do you manage passwords across your email, banking, and social accounts?',
      ar: 'كيف تدير كلمات المرور عبر بريدك وحساباتك البنكية والتواصل الاجتماعي؟',
      ku: 'چۆن وشە نهێنییەکانت بۆ ئیمەیڵ و بانک و تۆڕە کۆمەڵایەتییەکان بەڕێوە دەبەیت؟',
    },
    options: [
      { label: { en: 'Unique strong passphrase per account stored in a password manager', ar: 'عبارة مرور قوية وفريدة لكل حساب محفوظة في مدير كلمات مرور', ku: 'وشەی نهێنی جیاواز و بەهێز بۆ هەر هەژمارێک لە ناو بەڕێوەبەری وشەی نهێنیدا' }, points: 15 },
      { label: { en: 'Different passwords for banking/email, similar ones elsewhere', ar: 'كلمات مختلفة للبنك والبريد، ومتشابهة في المواقع الأخرى', ku: 'جیاواز بۆ بانک و ئیمەیڵ، بەڵام هاوشێوە لە شوێنەکانی تر' }, points: 9 },
      { label: { en: 'The same password or small variations across most accounts', ar: 'نفس كلمة المرور أو تعديلات بسيطة في معظم الحسابات', ku: 'هەمان وشەی نهێنی یان گۆڕانکاری بچووک لە زۆربەی هەژمارەکان' }, points: 2 },
    ],
    recommendationId: 'password-auth',
    recommendedLabId: 'password-lab',
  },
  {
    id: 'mfa-adoption',
    weight: 15,
    area: { en: 'Multi-Factor Authentication (MFA)', ar: 'المصادقة متعددة العوامل (MFA)', ku: 'سەلماندنی فرەهۆکار (MFA)' },
    question: {
      en: 'Is Multi-Factor Authentication enabled on your primary email and social accounts?',
      ar: 'هل المصادقة متعددة العوامل (MFA) مفعّلة على بريدك الأساسي وحساباتك المهمة؟',
      ku: 'ئایا MFA چالاک کراوە لەسەر ئیمەیڵی سەرەکی و هەژمارە گرنگەکانت؟',
    },
    options: [
      { label: { en: 'Yes, using an authenticator app or security key/passkey', ar: 'نعم، باستخدام تطبيق مصادقة أو مفتاح أمان', ku: 'بەڵێ، بە ئەپی سەلماندن یان کلیلی ئاسایش' }, points: 15 },
      { label: { en: 'Yes, using SMS codes only', ar: 'نعم، عبر رسائل SMS فقط', ku: 'بەڵێ، تەنها بە نامەی SMS' }, points: 10 },
      { label: { en: 'No / I am not sure', ar: 'لا / لست متأكداً', ku: 'نەخێر / دڵنیا نیم' }, points: 0 },
    ],
    recommendationId: 'password-auth',
    recommendedLabId: 'password-lab',
  },
  {
    id: 'phishing-habits',
    weight: 10,
    area: { en: 'Phishing Vigilance', ar: 'الوعي بالتصيد', ku: 'ئاگاداری فیشینگ' },
    question: {
      en: 'When an urgent SMS or email says your account will close unless you sign in now, what do you usually do?',
      ar: 'عند وصول رسالة عاجلة تفيد بإغلاق حسابك ما لم تسجل الدخول فوراً، ماذا تفعل عادة؟',
      ku: 'کاتێک نامەیەکی بەپەلە دەڵێت هەژمارەکەت دادەخرێت ئەگەر دەستبەجێ نەچیتە ژوورەوە، چی دەکەیت؟',
    },
    options: [
      { label: { en: 'Ignore the link and check manually via the official app or bookmarked site', ar: 'أتجاهل الرابط وأتحقق يدوياً عبر التطبيق الرسمي أو الموقع المحفوظ', ku: 'کلیک ناکەم و خۆم لە ئەپە فەرمییەکەوە دەیپشکنم' }, points: 10 },
      { label: { en: 'Click the link to check if the logo looks real', ar: 'أضغط الرابط للتأكد من الشعار', ku: 'کلیک لە لینکەکە دەکەم بۆ بینینی لۆگۆ' }, points: 3 },
      { label: { en: 'Enter credentials quickly to avoid losing access', ar: 'أدخل بياناتي بسرعة لتفادي إغلاق الحساب', ku: 'زوو زانیارییەکانم دەنووسم' }, points: 0 },
    ],
    recommendationId: 'phishing-social-engineering',
    recommendedLabId: 'phishing-lab',
  },
  {
    id: 'software-updates',
    weight: 10,
    area: { en: 'Software & OS Updates', ar: 'تحديثات النظام والتطبيقات', ku: 'نوێکردنەوەی سیستەم و ئەپەکان' },
    question: {
      en: 'How promptly do you install security updates on your phone, browser, and computer?',
      ar: 'ما مدى سرعتك في تثبيت التحديثات الأمنية لهاتفك ومتصفحك وحاسوبك؟',
      ku: 'چەند خێرا نوێکردنەوەی ئاسایش لەسەر مۆبایل و کۆمپیوتەر دادەمەزرێنیت؟',
    },
    options: [
      { label: { en: 'Automatic updates are on and applied within days', ar: 'التحديث التلقائي مفعّل وتُثبّت خلال أيام', ku: 'نوێکردنەوەی خۆکار چالاکە و لە چەند ڕۆژێکدا دەکرێت' }, points: 10 },
      { label: { en: 'I update occasionally every few months', ar: 'أحدّث أحياناً كل عدة أشهر', ku: 'جاروبار هەموو چەند مانگێک نوێی دەکەمەوە' }, points: 5 },
      { label: { en: 'I postpone or disable updates', ar: 'أؤجل التحديثات أو أعطلها', ku: 'نوێکردنەوەکان دوادەخەم یان ڕایاندەگرم' }, points: 0 },
    ],
    recommendationId: 'vulnerabilities-config',
    recommendedLabId: 'network-lab',
  },
  {
    id: 'device-lock',
    weight: 10,
    area: { en: 'Device Lock & Encryption', ar: 'قفل الجهاز وتشفيره', ku: 'قوفڵکردن و کۆدکردنی ئامێر' },
    question: {
      en: 'Are your phone and laptop protected with a strong PIN/passcode and full-disk encryption?',
      ar: 'هل هاتفك وحاسوبك محميان برمز قفل قوي وتشفير للقرص؟',
      ku: 'ئایا مۆبایل و لاپتۆپەکەت بە کۆدی بەهێز و کۆدکردنی هارد پارێزراون؟',
    },
    options: [
      { label: { en: 'Yes, strong lock code/biometrics plus device encryption enabled', ar: 'نعم، رمز قوي/بصمة مع تفعيل تشفير الجهاز', ku: 'بەڵێ، کۆدی بەهێز و کۆدکردنی ئامێر چالاکە' }, points: 10 },
      { label: { en: 'Screen lock only, unsure about encryption', ar: 'قفل شاشة فقط دون التأكد من التشفير', ku: 'تەنها قوفڵی شاشەم هەیە' }, points: 6 },
      { label: { en: 'No lock screen on one or more devices', ar: 'لا يوجد قفل شاشة على أحد الأجهزة', ku: 'قوفڵی شاشە نییە' }, points: 0 },
    ],
    recommendationId: 'digital-safety-privacy',
    recommendedLabId: 'encryption-lab',
  },
  {
    id: 'public-wifi',
    weight: 10,
    area: { en: 'Public Wi-Fi & Network Safety', ar: 'أمان الشبكات العامة والواي فاي', ku: 'سەلامەتی وایفای گشتی' },
    question: {
      en: 'How do you handle banking or sensitive logins on café, airport, or hotel Wi-Fi?',
      ar: 'كيف تتعامل مع الدخول البنكي أو الحساس على شبكات الواي فاي العامة؟',
      ku: 'چۆن مامەڵە لەگەڵ چوونەژوورەوەی بانک دەکەیت لەسەر وایفای گشتی؟',
    },
    options: [
      { label: { en: 'Use cellular data or a trusted VPN, and verify HTTPS certificates', ar: 'أستخدم بيانات الهاتف أو VPN موثوقاً مع التحقق من HTTPS', ku: 'ئەنتەرنێتی مۆبایل یان VPN ـی باوەڕپێکراو بەکاردێنم' }, points: 10 },
      { label: { en: 'Use public Wi-Fi only for casual browsing without logins', ar: 'أستخدمها للتصفح العام فقط بدون تسجيل دخول', ku: 'تەنها بۆ گەڕانی ئاسایی بەکاری دەهێنم' }, points: 8 },
      { label: { en: 'Log into anything directly on open public Wi-Fi', ar: 'أسجل الدخول في كل الحسابات على الواي فاي المفتوح', ku: 'لە هەموو هەژمارەکاندا دەچمە ژوورەوە' }, points: 2 },
    ],
    recommendationId: 'network-security',
    recommendedLabId: 'network-lab',
  },
  {
    id: 'account-recovery',
    weight: 10,
    area: { en: 'Account Recovery Readiness', ar: 'جاهزية استرداد الحسابات', ku: 'ئامادەباشی گەڕاندنەوەی هەژمار' },
    question: {
      en: 'Do you store MFA backup recovery codes safely offline and keep your recovery email protected?',
      ar: 'هل تحفظ رموز استرداد MFA بأمان خارج الإنترنت وتحمي بريد الاسترداد؟',
      ku: 'ئایا کۆدەکانی گەڕاندنەوەی MFA بە سەلامەتی هەڵدەگریت و ئیمەیڵی گەڕاندنەوە دەپارێزیت؟',
    },
    options: [
      { label: { en: 'Yes, recovery codes are backed up securely and recovery email has MFA', ar: 'نعم، رموز الاسترداد محفوظة بأمان وبريد الاسترداد محمي بـ MFA', ku: 'بەڵێ، کۆدەکان پارێزراون و ئیمەیڵی گەڕاندنەوە MFA ـی هەیە' }, points: 10 },
      { label: { en: 'Partially — I have a recovery email, no backup codes saved', ar: 'جزئياً — لدي بريد استرداد دون حفظ رموز احتياطية', ku: 'بەشێکی — تەنها ئیمەیڵی گەڕاندنەوەم هەیە' }, points: 5 },
      { label: { en: 'No recovery options configured', ar: 'لم أضبط خيارات استرداد', ku: 'هیچ بژاردەیەکی گەڕاندنەوەم دانەناوە' }, points: 0 },
    ],
    recommendationId: 'password-auth',
    recommendedLabId: 'password-lab',
  },
  {
    id: 'privacy-permissions',
    weight: 10,
    area: { en: 'Privacy & App Permissions', ar: 'الخصوصية وأذونات التطبيقات', ku: 'تایبەتمەندی و مۆڵەتی ئەپەکان' },
    question: {
      en: 'How often do you review app permissions, connected third-party apps, and social privacy settings?',
      ar: 'هل تراجع أذونات التطبيقات والتطبيقات المرتبطة وإعدادات الخصوصية في حساباتك؟',
      ku: 'ئایا مۆڵەتی ئەپەکان و ئەپە پەیوەندیدارەکان بە هەژمارەکانت دەپشکنیت؟',
    },
    options: [
      { label: { en: 'Regularly remove unused connected apps and restrict unnecessary permissions', ar: 'أراجعها دورياً وأزيل التطبيقات غير المستخدمة والأذونات الزائدة', ku: 'بە بەردەوامی ئەپە زیادەکان و مۆڵەتە ناپێویستەکان لادەبەم' }, points: 10 },
      { label: { en: 'Reviewed once when creating the account', ar: 'راجعتها مرة واحدة عند إنشاء الحساب', ku: 'تەنها لە کاتی دروستکردنی هەژمار سەیرم کردووە' }, points: 5 },
      { label: { en: 'Never reviewed / accept all permissions', ar: 'لم أراجعها مطلقاً وأوافق على كل الأذونات', ku: 'هەرگیز سەیرم نەکردووە' }, points: 1 },
    ],
    recommendationId: 'digital-safety-privacy',
    recommendedLabId: 'phishing-lab',
  },
  {
    id: 'backups',
    weight: 10,
    area: { en: 'Data Backups', ar: 'النسخ الاحتياطي للبيانات', ku: 'باکئەپکردنی زانیاری' },
    question: {
      en: 'If your phone or laptop were lost or hit by ransomware today, could you recover your important files?',
      ar: 'لو فُقد جهازك أو أصيب ببرامج فدية اليوم، هل يمكنك استعادة ملفاتك المهمة؟',
      ku: 'ئەگەر ئەمڕۆ مۆبایل یان کۆمپیوتەرەکەت ون بێت یان تووشی ڕانسۆموێر بێت، دەتوانیت فایلە گرنگەکانت بگەڕێنیتەوە؟',
    },
    options: [
      { label: { en: 'Yes — automated encrypted cloud or offline backup tested recently', ar: 'نعم — نسخ احتياطي مشفر سحابي أو غير متصل تم اختباره مؤخراً', ku: 'بەڵێ — باکئەپی کۆدکراوی هەوری یان دەرەکیم هەیە' }, points: 10 },
      { label: { en: 'Some photos are synced, important documents are not', ar: 'بعض الصور متزامنة لكن المستندات المهمة غير محفوظة', ku: 'تەنها هەندێک وێنە هەڵگیراون' }, points: 4 },
      { label: { en: 'No backups exist', ar: 'لا توجد نسخ احتياطية', ku: 'هیچ باکئەپێکم نییە' }, points: 0 },
    ],
    recommendationId: 'malware-ransomware',
    recommendedLabId: 'ir-lab',
  },
];
