import type { LearningLevel, LocalizedText } from '../types/core';

export interface KnowledgeCheck {
  question: LocalizedText;
  options: LocalizedText[];
  correctIndex: number;
  feedback: LocalizedText;
}

export interface LevelModule {
  summary: LocalizedText;
  steps: {
    heading: LocalizedText;
    body: LocalizedText;
    codeOrDiagram?: string;
  }[];
  professionalGuidance: LocalizedText;
  check: KnowledgeCheck;
  recommendedLabId?: string;
}

export interface EducationTopic {
  id: string;
  order: number;
  category: 'foundations' | 'defensive-tech' | 'operations';
  xp: number;
  title: LocalizedText;
  subtitle: LocalizedText;
  levels: Record<LearningLevel, LevelModule>;
}

export interface BadgeDef {
  id: string;
  title: LocalizedText;
  description: LocalizedText;
  requirement: LocalizedText;
}

export const BADGE_DEFINITIONS: BadgeDef[] = [
  {
    id: 'first-lesson',
    title: { en: 'First Signal', ar: 'الإشارة الأولى', ku: 'یەکەم ئاماژە' },
    description: { en: 'Completed your first Cyberzi lesson.', ar: 'أكملت درسك الأول في سايبرزي.', ku: 'یەکەم وانەی سایبەرزیت تەواو کرد.' },
    requirement: { en: 'Complete 1 lesson', ar: 'أكمل درساً واحداً', ku: '١ وانە تەواو بکە' },
  },
  {
    id: 'curriculum-explorer',
    title: { en: 'Core Defender', ar: 'المدافع الأساسي', ku: 'بەرگریکاری سەرەکی' },
    description: { en: 'Completed 5 structured modules.', ar: 'أكملت 5 وحدات تعليمية.', ku: '٥ وانەی ڕێکخراوت تەواو کرد.' },
    requirement: { en: 'Complete 5 lessons', ar: 'أكمل 5 دروس', ku: '٥ وانە تەواو بکە' },
  },
  {
    id: 'academy-scholar',
    title: { en: 'Cyberzi Scholar', ar: 'باحث سايبرزي', ku: 'شارەزای سایبەرزی' },
    description: { en: 'Completed all 14 Education topics.', ar: 'أكملت جميع المواضيع التعليمية الـ 14.', ku: 'هەموو ١٤ بابەتە فێرکارییەکەت تەواو کرد.' },
    requirement: { en: 'Complete all 14 lessons', ar: 'أكمل جميع الدروس الـ 14', ku: 'هەموو ١٤ وانەکە تەواو بکە' },
  },
  {
    id: 'lab-initiate',
    title: { en: 'Lab Initiate', ar: 'مبتدئ المختبر', ku: 'تاقیکردنەوەکار' },
    description: { en: 'Completed your first practical Cyber Lab.', ar: 'أكملت أول مختبر عملي.', ku: 'یەکەم تاقیگەی پراکتیکیت تەواو کرد.' },
    requirement: { en: 'Complete 1 Cyber Lab', ar: 'أكمل مختبراً واحداً', ku: '١ تاقیگە تەواو بکە' },
  },
  {
    id: 'hands-on-defender',
    title: { en: 'Hands-On Defender', ar: 'مدافع تطبيقي', ku: 'بەرگریکاری پراکتیکی' },
    description: { en: 'Completed 4 practical Cyber Labs.', ar: 'أكملت 4 مختبرات عملية.', ku: '٤ تاقیگەی پراکتیکیت تەواو کرد.' },
    requirement: { en: 'Complete 4 Cyber Labs', ar: 'أكمل 4 مختبرات', ku: '٤ تاقیگە تەواو بکە' },
  },
  {
    id: 'lab-master',
    title: { en: 'SOC Specialist', ar: 'أخصائي عمليات الأمن', ku: 'پسپۆڕی SOC' },
    description: { en: 'Completed all 8 Cyber Labs.', ar: 'أكملت جميع المختبرات الثمانية.', ku: 'هەموو ٨ تاقیگەکەت تەواو کرد.' },
    requirement: { en: 'Complete 8 Cyber Labs', ar: 'أكمل 8 مختبرات', ku: '٨ تاقیگە تەواو بکە' },
    },
  {
    id: 'quick-responder',
    title: { en: 'Quick Responder', ar: 'مستجيب سريع', ku: 'وەڵامدەری خێرا' },
    description: { en: 'Solved 3 Cyberzi Challenges.', ar: 'أنجزت 3 من تحديات سايبرزي.', ku: '٣ چالێنجی سایبەرزیت چارەسەر کرد.' },
    requirement: { en: 'Complete 3 challenges', ar: 'أكمل 3 تحديات', ku: '٣ چالێنج تەواو بکە' },
  },
  {
    id: 'hygiene-auditor',
    title: { en: 'Hygiene Auditor', ar: 'مدقق النظافة الرقمية', ku: 'پشکنەری سەلامەتی' },
    description: { en: 'Completed your Digital Security Score assessment.', ar: 'أتممت تقييم مؤشر الأمان الرقمي.', ku: 'هەڵسەنگاندنی نمرەی ئاسایشی دیجیتاڵیت تەواو کرد.' },
    requirement: { en: 'Complete Security Score', ar: 'أكمل مؤشر الأمان', ku: 'نمرەی ئاسایش تەواو بکە' },
  },
];

function makeTopic(
  id: string,
  order: number,
  category: EducationTopic['category'],
  xp: number,
  title: LocalizedText,
  subtitle: LocalizedText,
  beginner: LevelModule,
  intermediate: LevelModule,
  advanced: LevelModule,
): EducationTopic {
  return {
    id,
    order,
    category,
    xp,
    title,
    subtitle,
    levels: { beginner, intermediate, advanced },
  };
}

export const EDUCATION_TOPICS: EducationTopic[] = [
  makeTopic(
    'fundamentals-cia',
    1,
    'foundations',
    50,
    {
      en: 'Cybersecurity Fundamentals & Security Principles',
      ar: 'أساسيات الأمن السيبراني ومبادئ الحماية',
      ku: 'بنەماکانی ئاسایشی سایبەری و پڕەنسیپەکانی پاراستن',
    },
    {
      en: 'Confidentiality, Integrity, Availability (CIA Triad) and least privilege.',
      ar: 'السرية والنزاهة والتوفر (ثلاثية CIA) ومبدأ أقل الصلاحيات.',
      ku: 'نهێنیپارێزی، تەواوی، و بەردەستبوون (CIA Triad) لەگەڵ کەمترین دەسەڵات.',
    },
    {
      summary: {
      en: 'Learn why every security decision balances keeping data private, keeping it accurate, and keeping it reachable.',
      ar: 'تعلّم لماذا يوازن كل قرار أمني بين سرية البيانات ودقتها وإمكانية الوصول إليها.',
      ku: 'فێر ببە بۆچی هەموو بڕیارێکی ئاسایش هاوسەنگی دەکات لە نێوان نهێنیپارێزی، دروستی، و بەردەستبوونی زانیاریدا.',
      },
      steps: [
        {
          heading: { en: '1. The CIA Triad', ar: '1. ثلاثية السرية والنزاهة والتوفر (CIA)', ku: '١. سێکوچکەی ئاسایش (CIA Triad)' },
          body: {
            en: 'Confidentiality prevents unauthorized viewing. Integrity ensures files or balances cannot be silently altered. Availability guarantees legitimate users can access systems when needed.',
            ar: 'السرية (Confidentiality) تمنع الاطلاع غير المصرح به. النزاهة (Integrity) تضمن عدم تعديل الملفات خلسة. التوفر (Availability) يضمن عمل الأنظمة للمستخدمين المصرح لهم.',
            ku: 'نهێنیپارێزی ڕێگری لە بینینی بێ مۆڵەت دەکات. تەواوی دڵنیایی دەدات کە فایلەکان بە نهێنی ناگۆڕدرێن. بەردەستبوون گەرەنتی کارکردنی سیستەمەکان دەکات.',
          },
          codeOrDiagram: 'Confidentiality (Encryption/ACL) + Integrity (Hashes/Signatures) + Availability (Redundancy/Backups)',
        },
        {
          heading: { en: '2. Least Privilege', ar: '2. مبدأ أقل الصلاحيات (Least Privilege)', ku: '٢. پڕەنسیپی کەمترین دەسەڵات (Least Privilege)' },
          body: {
            en: 'Give each user or app only the minimum permissions required for its job. If an intern account is compromised, it should not be able to delete production databases.',
            ar: 'امنح كل مستخدم أو تطبيق الحد الأدنى فقط من الصلاحيات اللازمة لعمله لتقليل أثر أي اختراق.',
            ku: 'تەنها کەمترین دەسەڵاتی پێویست بدە بە هەر بەکارهێنەر و ئەپێک بۆ کەمکردنەوەی زیانی هێرش.',
          },
        },
      ],
      professionalGuidance: {
        en: 'Operational standard: Map every critical asset to CIA impact levels (High/Moderate/Low) before selecting controls (NIST SP 800-53 / ISO 27001).',
        ar: 'المعيار المهني: صنّف كل أصل رقمي حسب تأثير CIA قبل اختيار الضوابط الأمنية وفق أطر مثل NIST و ISO 27001.',
        ku: 'پێوەری پیشەیی: هەموو سامانێکی دیجیتاڵی بەپێی کاریگەری CIA پۆلێن بکە پێش هەڵبژاردنی کۆنترۆڵەکان.',
      },
      check: {
        question: {
          en: 'An attacker modifies invoice bank details in a company portal without crashing the site. Which CIA pillar was primarily violated?',
          ar: 'قام مهاجم بتعديل بيانات الحساب البنكي في فاتورة دون تعطيل الموقع. أي ركيزة من ثلاثية CIA انتُهكت أولاً؟',
          ku: 'هێرشبەرێک زانیاری بانکی ناو پسووڵەیەک دەگۆڕێت بەبێ وەستاندنی ماڵپەڕەکە. کام کۆڵەکەی CIA پێشێل کراوە؟',
        },
        options: [
          { en: 'Availability', ar: 'التوفر (Availability)', ku: 'بەردەستبوون (Availability)' },
          { en: 'Integrity', ar: 'النزاهة (Integrity)', ku: 'تەواوی و دروستی (Integrity)' },
          { en: 'Physical redundancy', ar: 'التكرار الفيزيائي', ku: 'دووبارەبوونەوەی فیزیکی' },
        ],
        correctIndex: 1,
        feedback: {
          en: 'Correct. Unauthorized alteration of data violates Integrity.',
          ar: 'صحيح. التعديل غير المصرح به للبيانات ينتهك النزاهة (Integrity).',
          ku: 'دروستە. گۆڕینی زانیاری بەبێ مۆڵەت پێشێلکردنی تەواوی (Integrity)ـە.',
        },
      },
    },
    {
      summary: {
        en: 'Apply Defense in Depth, zero-trust assumptions, and measurable control layering across endpoints, identity, and network.',
        ar: 'تطبيق الدفاع متعدد الطبقات (Defense in Depth) وافتراضات الثقة المعدومة (Zero Trust) عبر الهوية والشبكة.',
        ku: 'جێبەجێکردنی بەرگری فرەچین (Defense in Depth) و بنەماکانی Zero Trust لە ناسنامە و تۆڕدا.',
      },
      steps: [
        {
          heading: { en: '1. Defense in Depth & Failure Domains', ar: '1. الدفاع المتعمق ونطاقات الفشل', ku: '١. بەرگری قووڵ و سنووری شکست' },
          body: {
            en: 'Never rely on a single perimeter firewall. Pair phishing-resistant MFA with segmented networks, host EDR, and immutable backups so one bypass does not mean total compromise.',
            ar: 'لا تعتمد على جدار حماية واحد؛ اجمع بين المصادقة القوية، تقسيم الشبكة، مراقبة الأجهزة (EDR)، والنسخ الاحتياطي غير القابل للتعديل.',
            ku: 'پشت بە تەنها فایەروۆڵێک مەبەستە؛ MFA، دابەشکردنی تۆڕ، چاودێری EDR، و باکئەپی نەگۆڕ پێکەوە ببەستە.',
          },
        },
        {
          heading: { en: '2. Zero Trust Verification', ar: '2. التحقق المستمر في نموذج Zero Trust', ku: '٢. پشکنینی بەردەوام لە Zero Trust' },
          body: {
            en: 'Treat internal network traffic as untrusted until identity, device health, and authorization scope are explicitly verified per request.',
            ar: 'عامل حركة الشبكة الداخلية على أنها غير موثوقة حتى يتم التحقق الصريح من الهوية وصحة الجهاز ونطاق الصلاحية.',
            ku: 'ترافیکی ناوخۆییش بە نەناسراو دابنێ تا ناسنامە، تەندروستی ئامێر، و مۆڵەت بۆ هەر داواکارییەک پشتڕاست دەکرێتەوە.',
          },
        },
      ],
      professionalGuidance: {
        en: 'Design controls assuming breach: segment identity planes (Tier-0 admins separate from daily workstations) and enforce short-lived tokens.',
        ar: 'صمّم الضوابط بافتراض حدوث اختراق: اعزل حسابات الإدارة العليا (Tier-0) عن محطات العمل اليومية واستخدم رموز وصول قصيرة الأمد.',
        ku: 'کۆنترۆڵەکان بە گریمانەی ڕوودانی دزەکردن دیزاین بکە: هەژمارە باڵاکانی Tier-0 لە کۆمپیوتەری ڕۆژانە جیا بکەرەوە.',
      },
      check: {
        question: {
          en: 'Why do security architects separate Tier-0 domain admin accounts from daily email/browsing workstations?',
          ar: 'لماذا يعزل مهندسو الأمن حسابات الإدارة العليا (Tier-0) عن أجهزة البريد والتصفح اليومي؟',
          ku: 'بۆچی ئەندازیارانی ئاسایش هەژمارە باڵاکانی Tier-0 لە ئامێری ئیمەیڵ و وێبگەڕی ڕۆژانە جیا دەکەنەوە؟',
        },
        options: [
          { en: 'To reduce email storage size', ar: 'لتقليل مساحة تخزين البريد', ku: 'بۆ کەمکردنەوەی قەبارەی ئیمەیڵ' },
          { en: 'To prevent commodity phishing or browser exploits from yielding full-environment control', ar: 'لمنع تحوّل هجوم تصيد أو ثغرة متصفح إلى سيطرة شاملة على البيئة', ku: 'بۆ ڕێگری لەوەی فیشینگێکی ئاسایی ببێتە هۆی کۆنترۆڵکردنی تەواوی سیستەم' },
          { en: 'To disable encryption inside the LAN', ar: 'لتعطيل التشفير داخل الشبكة', ku: 'بۆ ناچالاککردنی کۆدکردن لە ناوخۆدا' },
        ],
        correctIndex: 1,
        feedback: {
          en: 'Exactly right. Credential isolation contains blast radius if a daily workstation is compromised.',
          ar: 'أحسنت. عزل بيانات الاعتماد يحد من نطاق الضرر عند اختراق جهاز عمل يومي.',
          ku: 'دروستە. جیاکردنەوەی دەسەڵات مەودای زیان سنووردار دەکات ئەگەر ئامێرێکی ڕۆژانە هاک بکرێت.',
        },
      },
    },
    {
      summary: {
        en: 'Analyze architectural trust boundaries, threat modeling (STRIDE), and cryptographic integrity verification.',
        ar: 'تحليل حدود الثقة المعمارية، نمذجة التهديدات (STRIDE)، والتحقق التشفيري من النزاهة.',
        ku: 'شیکردنەوەی سنوورەکانی متمانە، مۆدێلکردنی هەڕەشە (STRIDE)، و پشتڕاستکردنەوەی کریپتۆگرافی.',
      },
      steps: [
        {
          heading: { en: '1. Threat Modeling with STRIDE', ar: '1. نمذجة التهديدات باستخدام STRIDE', ku: '١. مۆدێلکردنی هەڕەشە بە STRIDE' },
          body: {
            en: 'Evaluate every trust boundary crossing for Spoofing, Tampering, Repudiation, Information Disclosure, Denial of Service, and Elevation of Privilege.',
            ar: 'افحص كل عبور لحدود الثقة مقابل الانتحال، التلاعب، الإنكار، كشف المعلومات، حجب الخدمة، ورفع الصلاحيات.',
            ku: 'هەموو تێپەڕینێکی سنووری متمانە هەڵبسەنگێنە بۆ خۆگۆڕین، دەستکاریکردن، نکۆڵیکردن، دزەپێکردن، وەستاندن، و بەرزکردنەوەی دەسەڵات.',
          },
          codeOrDiagram: 'Client -> [TLS Boundary] -> API Gateway -> [JWT/Scope Boundary] -> Internal Service -> [Parameterized DB Boundary]',
        },
        {
          heading: { en: '2. Control Verification', ar: '2. التحقق المستمر من فعالية الضوابط', ku: '٢. پشکنینی بەردەوامی کۆنترۆڵەکان' },
          body: {
            en: 'Assumed controls fail silently. Pair policy-as-code checks with continuous telemetry asserting that invariants hold in production.',
            ar: 'الضوابط المفترضة قد تتعطل بصمت؛ لذا اربط سياسات الأمان ككود مع قياسات رصد مستمرة.',
            ku: 'کۆنترۆڵە گریمانکراوەکان بێدەنگ دەوەستن؛ سیاسەت وەک کۆد لەگەڵ چاودێری بەردەوام بەکاربهێنە.',
          },
        },
      ],
      professionalGuidance: {
        en: 'Always document trust assumptions alongside threat models so architectural drift is caught during code review.',
        ar: 'وثّق افتراضات الثقة دائماً مع نماذج التهديد لاكتشاف أي انحراف معماري أثناء مراجعة الشيفرة.',
        ku: 'هەمیشە گریمانەکانی متمانە لەگەڵ مۆدێلی هەڕەشەدا تۆمار بکە بۆ دۆزینەوەی گۆڕانکاری مەترسیدار.',
      },
      check: {
        question: {
          en: 'In STRIDE threat modeling, missing audit logs on administrative actions primarily creates which risk?',
          ar: 'في نموذج STRIDE، غياب سجلات التدقيق للإجراءات الإدارية يسبب بشكل أساسي أي خطر؟',
          ku: 'لە مۆدێلی STRIDE، نەبوونی لۆگی چاودێری بۆ کردارە کارگێڕییەکان سەرەتا کام مەترسی دروست دەکات؟',
        },
        options: [
          { en: 'Repudiation (inability to prove who performed an action)', ar: 'الإنكار (Repudiation - تعذر إثبات من نفذ الإجراء)', ku: 'نکۆڵیکردن (Repudiation - نەتوانینی سەلماندنی ئەنجامدەر)' },
          { en: 'Buffer overflow', ar: 'تجاوز المخزن المؤقت', ku: 'تێپەڕبوونی بافەر' },
          { en: 'DNS cache poisoning', ar: 'تسميم ذاكرة DNS', ku: 'ژەهراویکردنی DNS' },
        ],
        correctIndex: 0,
        feedback: {
          en: 'Correct. Tamper-evident audit trails counter Repudiation.',
          ar: 'صحيح. سجلات التدقيق المحمية تعالج خطر الإنكار (Repudiation).',
          ku: 'دروستە. لۆگی پارێزراو ڕێگری لە نکۆڵیکردن دەکات.',
        },
      },
    },
  ),

  makeTopic(
    'digital-safety-privacy',
    2,
    'foundations',
    50,
    { en: 'Digital Safety & Privacy', ar: 'السلامة الرقمية والخصوصية', ku: 'سەلامەتی دیجیتاڵی و تایبەتمەندی' },
    { en: 'Device hygiene, app permissions, tracking defense, and personal data minimization.', ar: 'نظافة الأجهزة، أذونات التطبيقات، وتقليل البيانات الشخصية.', ku: 'پاکوخاوێنی ئامێر، مۆڵەتی ئەپەکان، و کەمکردنەوەی زانیاری کەسی.' },
    {
      summary: { en: 'Practical steps to protect personal phones, social accounts, and privacy in everyday life.', ar: 'خطوات عملية لحماية الهواتف الشخصية وحسابات التواصل والخصوصية اليومية.', ku: 'هەنگاوە پراکتیکییەکان بۆ پاراستنی مۆبایل و هەژماری کۆمەڵایەتی.' },
      steps: [
        {
          heading: { en: '1. Audit App Permissions', ar: '1. مراجعة أذونات التطبيقات', ku: '١. پشکنینی مۆڵەتی ئەپەکان' },
          body: {
            en: 'A flashlight or calculator app never needs access to your contacts, microphone, or precise GPS location.',
            ar: 'تطبيق المصباح أو الآلة الحاسبة لا يحتاج أبداً للوصول إلى جهات الاتصال أو الميكروفون أو موقعك الدقيق.',
            ku: 'ئەپێکی وەک چرا یان ژمێرەر هەرگیز پێویستی بە پەیوەندییەکان، مایکرۆفۆن، یان شوێنی وردت نییە.',
          },
        },
        {
          heading: { en: '2. Keep Updates Enabled', ar: '2. تفعيل التحديثات الأمنية', ku: '٢. چالاککردنی نوێکردنەوەی ئاسایش' },
          body: {
            en: 'Software updates close known security flaws before attackers can exploit them automatically.',
            ar: 'تحديثات النظام والتطبيقات تسد الثغرات المعروفة قبل استغلالها.',
            ku: 'نوێکردنەوەی نەرمەکاڵا کەلێنە ناسراوەکان دادەخات پێش ئەوەی هێرشبەر سوودیان لێ ببینێت.',
          },
        },
      ],
      professionalGuidance: {
        en: 'Use separate personal and work browser profiles and disable third-party tracking cookies by default.',
        ar: 'افصل ملفات المتصفح الشخصية عن العمل وعطّل ملفات تتبع الطرف الثالث افتراضياً.',
        ku: 'پرۆفایلی وێبگەڕی کەسی و کار جیا بکەرەوە و کووکی چاودێری لایەنی سێیەم ڕابگرە.',
      },
      check: {
        question: { en: 'Which app permission request should immediately raise suspicion on a simple PDF viewer?', ar: 'أي طلب إذن يجب أن يثير الشك فوراً في تطبيق بسيط لقراءة ملفات PDF؟', ku: 'کام داواکاری مۆڵەت دەبێت یەکسەر گومان دروست بکات لە ئەپێکی سادەی PDF؟' },
        options: [
          { en: 'File storage access to open PDFs', ar: 'الوصول للملفات لفتح PDF', ku: 'دەستگەیشتن بە فایلەکان بۆ کردنەوەی PDF' },
          { en: 'Continuous background SMS and Contacts read access', ar: 'قراءة الرسائل النصية وجهات الاتصال في الخلفية باستمرار', ku: 'خوێندنەوەی بەردەوامی SMS و پەیوەندییەکان لە پاشبنەمادا' },
          { en: 'Screen orientation lock', ar: 'قفل اتجاه الشاشة', ku: 'قوفڵکردنی ئاڕاستەی شاشە' },
        ],
        correctIndex: 1,
        feedback: { en: 'Correct. Reading SMS (where OTP codes arrive) and contacts is unrelated to viewing PDFs.', ar: 'صحيح. قراءة الرسائل القصيرة وجهات الاتصال لا علاقة لها بعرض ملفات PDF.', ku: 'دروستە. خوێندنەوەی SMS و پەیوەندییەکان هیچ پەیوەندییەکی بە PDF نییە.' },
      },
      recommendedLabId: 'password-lab',
    },
    {
      summary: { en: 'Metadata leakage, browser fingerprinting, and secure communication hygiene.', ar: 'تسرب البيانات الوصفية (Metadata)، وبصمة المتصفح، والاتصالات الآمنة.', ku: 'دزەکردنی زانیاری زیادە (Metadata) و ناسینەوەی وێبگەڕ.' },
      steps: [
        {
          heading: { en: '1. EXIF Metadata in Photos', ar: '1. البيانات الوصفية (EXIF) في الصور', ku: '١. زانیاری شاراوەی EXIF لە وێنەدا' },
          body: { en: 'Unstripped photos can contain GPS coordinates, camera serial details, and timestamps. Strip metadata before public posting when privacy matters.', ar: 'الصور قد تحتوي على إحداثيات GPS والطراز والوقت. أزل البيانات الوصفية قبل النشر العام.', ku: 'وێنەکان لەوانەیە شوێنی GPS و کاتی گرتن تێدابێت؛ پێش بڵاوکردنەوە لایببە.' },
        },
        {
          heading: { en: '2. DNS-over-HTTPS (DoH)', ar: '2. تشفير استعلامات DNS', ku: '٢. کۆدکردنی داواکارییەکانی DNS' },
          body: { en: 'Using encrypted DNS prevents passive local Wi-Fi observers from reading which domains your device resolves.', ar: 'استخدام DNS مشفر يمنع المتنصتين على شبكات الواي فاي العامة من رؤية النطاقات التي تزورها.', ku: 'بەکارهێنانی DoH ڕێگری لە چاودێرانی وایفای گشتی دەکات لە بینینی ئەو ماڵپەڕانەی دەیانکەیتەوە.' },
        },
      ],
      professionalGuidance: { en: 'Enforce data minimization in apps: collect only attributes with a clear retention limit.', ar: 'طبّق تقليل البيانات في الأنظمة: اجمع فقط ما يلزم مع سياسة حذف واضحة.', ku: 'کەمترین زانیاری کۆ بکەرەوە و کاتی سڕینەوەیان دیاری بکە.' },
      check: {
        question: { en: 'What does DNS-over-HTTPS (DoH) protect on untrusted public Wi-Fi?', ar: 'ماذا يحمي تشفير DNS عبر HTTPS على شبكات الواي فاي العامة؟', ku: 'DNS-over-HTTPS چی دەپارێزێت لە وایفای گشتیدا؟' },
        options: [
          { en: 'It hides domain lookup queries from local network eavesdroppers', ar: 'يخفي استعلامات أسماء النطاقات عن المتنصتين في الشبكة المحلية', ku: 'داواکاری ناوی دۆمەینەکان لە چاودێرانی تۆڕی ناوخۆیی دەشارێتەوە' },
          { en: 'It removes all malware from your laptop', ar: 'يزيل كل البرمجيات الخبيثة من الجهاز', ku: 'هەموو ڤایرۆسەکان دەسڕێتەوە' },
          { en: 'It replaces TLS certificates', ar: 'يستبدل شهادات TLS', ku: 'شوێنی بڕوانامەی TLS دەگرێتەوە' },
        ],
        correctIndex: 0,
        feedback: { en: 'Correct. DoH encrypts DNS queries between your client and the resolver.', ar: 'صحيح. DoH يشفر استعلامات DNS بين جهازك ومزود التحليل.', ku: 'دروستە. DoH داواکارییەکانی DNS کۆد دەکات.' },
      },
    },
    {
      summary: { en: 'Privacy engineering, consent telemetry boundaries, and pseudonymization vs anonymization.', ar: 'هندسة الخصوصية، والتمييز بين التسمية المستعارة (Pseudonymization) وإخفاء الهوية.', ku: 'ئەندازیاری تایبەتمەندی و جیاوازی نێوان ناوی خوازراو و بێناوکردن.' },
      steps: [
        {
          heading: { en: '1. Pseudonymization vs Anonymization', ar: '1. التسمية المستعارة مقابل إخفاء الهوية الكامل', ku: '١. ناوی خوازراو بەرامبەر بێناوکردن' },
          body: { en: 'Hashing an email with unsalted SHA-256 is reversible via rainbow tables or dictionary matching—it is neither anonymous nor safe pseudonymization.', ar: 'تجزئة البريد الإلكتروني بـ SHA-256 بدون Salt قابلة للعكس؛ استخدم HMAC بمفاتيح سرية أو تقليل احتفاظ فعلي.', ku: 'هاشکردنی ئیمەیڵ بەبێ Salt بە ئاسانی دەگەڕێندرێتەوە؛ پێویستە HMAC بەکاربێت.' },
        },
      ],
      professionalGuidance: { en: 'Use keyed HMAC for pseudonymous identifiers and rotate or purge exhibition session records after event closure.', ar: 'استخدم HMAC بمفتاح سري للمعرفات المستعارة وامسح بيانات جلسات المعارض بعد انتهاء الفعالية.', ku: 'بۆ ناسنامەی خوازراو HMAC بەکاربهێنە و دوای تەواوبوونی پێشانگاکە تۆمارەکان بسڕەوە.' },
      check: {
        question: { en: 'Why is unsalted SHA-256 of user emails insufficient for anonymization?', ar: 'لماذا لا يكفي SHA-256 بدون Salt لإخفاء هوية البريد الإلكتروني؟', ku: 'بۆچی SHA-256 بەبێ Salt بەس نییە بۆ شاردنەوەی ئیمەیڵ؟' },
        options: [
          { en: 'Email inputs have predictable formats and can be brute-forced or dictionary-matched rapidly', ar: 'عناوين البريد متوقعة البنية ويمكن مطابقتها عبر قوائم القواميس بسرعة', ku: 'ئیمەیڵەکان شێوەیان دیاریکراوە و بە خێرایی دەتوانرێت بە فەرهەنگ بدۆزرێنەوە' },
          { en: 'SHA-256 produces plain text', ar: 'SHA-256 ينتج نصاً عادياً', ku: 'SHA-256 دەقی ئاسایی دەردەکات' },
          { en: 'Browsers reject SHA-256', ar: 'المتصفحات ترفض SHA-256', ku: 'وێبگەڕەکان ڕەتی دەکەنەوە' },
        ],
        correctIndex: 0,
        feedback: { en: 'Correct. Deterministic hashes of low-entropy strings are vulnerable to precomputed lookup attacks.', ar: 'صحيح. التجزئة الثابتة لمدخلات محدودة الإنتروبيا سهلة المطابقة.', ku: 'دروستە. هاشی جێگیر بۆ وشە و ئیمەیڵ بە ئاسانی دەدۆزرێتەوە.' },
      },
    },
  ),

  makeTopic(
    'phishing-social-engineering',
    3,
    'foundations',
    55,
    { en: 'Phishing & Social Engineering', ar: 'التصيد الاحتيالي (Phishing) والهندسة الاجتماعية', ku: 'فیشینگ (Phishing) و ئەندازیاری کۆمەڵایەتی' },
    { en: 'Recognizing urgent pretexts, lookalike domains, and credential harvesting traps.', ar: 'اكتشاف الحيل النفسية، النطاقات المشابهة، وفخاخ سرقة الحسابات.', ku: 'ناسینەوەی فێڵی دەروونی، دۆمەینە هاوشێوەکان، و تەڵەی دزینی هەژمار.' },
    {
      summary: { en: 'Spot manipulation tactics in emails, SMS, and messaging apps before clicking links.', ar: 'تعلّم كشف علامات التلاعب في البريد والرسائل قبل النقر على أي رابط.', ku: 'پێش کلیککردن، نیشانەکانی فێڵ لە ئیمەیڵ و نامەکاندا بناسەرەوە.' },
      steps: [
        {
          heading: { en: '1. Inspect the True Domain', ar: '1. فحص اسم النطاق الحقيقي', ku: '١. پشکنینی دۆمەینی ڕاستەقینە' },
          body: {
            en: 'Attackers put trusted names on the left (`support-cyberzi.verify-login.example`)—always read the root domain just before the first single slash.',
            ar: 'يضع المهاجمون أسماء معروفة في البداية، لذا اقرأ دائماً النطاق الأساسي قبل الشرطة المائلة الأولى مباشرة.',
            ku: 'هێرشبەران ناوی باوەڕپێکراو لە سەرەتادا دادەنێن؛ هەمیشە دۆمەینی سەرەکی پێش یەکەم هێڵی لار بخوێنەرەوە.',
          },
          codeOrDiagram: 'https://accounts.cyberzi.com.login-check.example/auth  -->  Real owner: login-check.example (NOT cyberzi.com)',
        },
        {
          heading: { en: '2. Emotional Urgency & Authority', ar: '2. الاستعجال المصطنع وانتحال الصفة', ku: '٢. پەلەکردنی دەستکرد و خۆگۆڕین' },
          body: {
            en: 'Messages demanding action within 30 minutes ("Account suspended!") aim to bypass calm verification.',
            ar: 'الرسائل التي تطالب بإجراء عاجل خلال دقائق تهدف لتعطيل تفكيرك النقدي.',
            ku: 'ئەو نامانەی داوای کرداری بەپەلە دەکەن دەیانەوێت ڕێگە لە بیرکردنەوەی هێمنت بگرن.',
          },
        },
      ],
      professionalGuidance: {
        en: 'Never click login links inside urgent notifications—open a clean bookmark or official app manually.',
        ar: 'لا تفتح روابط تسجيل الدخول من الإشعارات العاجلة؛ افتح التطبيق الرسمي أو موقعك المحفوظ يدوياً.',
        ku: 'هەرگیز لە ناو نامە بەپەلەکانەوە کلیک لەسەر لینکی چوونەژوورەوە مەکە؛ خۆت ماڵپەڕە فەرمییەکە بکەرەوە.',
      },
      check: {
        question: { en: 'Which URL actually belongs to cyberzi.com?', ar: 'أي رابط يعود فعلياً لنطاق cyberzi.com؟', ku: 'کام بەستەر بە ڕاستی هی cyberzi.com ـە؟' },
        options: [
          { en: 'https://cyberzi.com.verify-portal.example/login', ar: 'https://cyberzi.com.verify-portal.example/login', ku: 'https://cyberzi.com.verify-portal.example/login' },
          { en: 'https://learn.cyberzi.com/courses', ar: 'https://learn.cyberzi.com/courses', ku: 'https://learn.cyberzi.com/courses' },
          { en: 'https://cyberzi-support.example.com', ar: 'https://cyberzi-support.example.com', ku: 'https://cyberzi-support.example.com' },
        ],
        correctIndex: 1,
        feedback: { en: 'Correct. learn.cyberzi.com is a genuine subdomain of cyberzi.com.', ar: 'صحيح. learn.cyberzi.com نطاق فرعي حقيقي تابع لـ cyberzi.com.', ku: 'دروستە. learn.cyberzi.com سەبدۆمەینی ڕاستەقینەی cyberzi.com ـە.' },
      },
      recommendedLabId: 'phishing-lab',
    },
    {
      summary: { en: 'Email authentication headers (SPF, DKIM, DMARC) and reply-to spoofing detection.', ar: 'ترويسات مصادقة البريد (SPF, DKIM, DMARC) وكشف تزوير الرد (Reply-To).', ku: 'پشکنینی هێدەری ئیمەیڵ (SPF, DKIM, DMARC) و ساختەکردنی Reply-To.' },
      steps: [
        {
          heading: { en: '1. SPF, DKIM, DMARC Alignment', ar: '1. توافق SPF و DKIM و DMARC', ku: '١. هاوتاکردنی SPF و DKIM و DMARC' },
          body: {
            en: 'SPF checks authorized sending IPs; DKIM verifies cryptographic signature integrity; DMARC enforces alignment with the visible From header.',
            ar: 'يفحص SPF خوادم الإرسال المصرح بها، ويتحقق DKIM من التوقيع، ويفرض DMARC التوافق مع عنوان المرسل الظاهر.',
            ku: 'SPF سێرڤەری نێردەر دەپشکنێت، DKIM واژۆی دیجیتاڵی دەپشکنێت، و DMARC هاوتابوونیان لەگەڵ ناونیشانی From دەسەپێنێت.',
          },
        },
      ],
      professionalGuidance: { en: 'Inspect Authentication-Results headers during triage and deploy DMARC p=reject on corporate domains.', ar: 'افحص ترويسة Authentication-Results أثناء الفرز وفعّل سياسة DMARC p=reject.', ku: 'لە کاتی شیکردنەوەدا هێدەری Authentication-Results بپشکنە و DMARC p=reject چالاک بکە.' },
      check: {
        question: { en: 'An email passes SPF for a marketing relay domain, but the visible From header spoofs your CEO. What catches this mismatch?', ar: 'يمر البريد عبر SPF لنطاق مرسل خارجي لكن خانة From تنتحل اسم المدير. ما الذي يكشف التناقض؟', ku: 'ئیمەیڵێک SPF تێدەپەڕێنێت بۆ دۆمەینێکی تر بەڵام From ناوی بەڕێوەبەرە. چی ئەمە دەگرێت؟' },
        options: [
          { en: 'DMARC alignment check', ar: 'فحص توافق DMARC', ku: 'پشکنینی هاوتابوونی DMARC' },
          { en: 'Increasing font size', ar: 'تكبير حجم الخط', ku: 'گەورەکردنی قەبارەی فۆنت' },
          { en: 'Disabling TLS', ar: 'تعطيل TLS', ku: 'ڕاگرتنی TLS' },
        ],
        correctIndex: 0,
        feedback: { en: 'Correct. DMARC checks alignment between the authenticated domain and the visible From domain.', ar: 'صحيح. DMARC يتحقق من التوافق بين النطاق المصادَق ونطاق From الظاهر.', ku: 'دروستە. DMARC هاوتابوونی دۆمەینی ڕاستەقینە و From دەپشکنێت.' },
      },
      recommendedLabId: 'phishing-lab',
    },
    {
      summary: { en: 'Adversary-in-the-Middle (AiTM) token phishing and FIDO2 origin-bound mitigations.', ar: 'هجمات تصيد رموز الجلسة (AiTM) والحماية بمفاتيح FIDO2 المرتبطة بالنطاق.', ku: 'هێرشی دزینی تۆکن (AiTM) و پاراستن بە FIDO2.' },
      steps: [
        {
          heading: { en: '1. Why Legacy OTP Fails Against AiTM', ar: '1. لماذا لا تكفي رموز OTP التقليدية أمام AiTM', ku: '١. بۆچی OTP بە تەنها ڕێگر نییە لە AiTM' },
          body: {
            en: 'Reverse-proxy phishing kits relay credentials and SMS/TOTP codes in real time to steal session cookies. WebAuthn/FIDO2 binds the cryptographic assertion to the genuine origin.',
            ar: 'خوادم البروكسي العكسي تمرر كلمة المرور ورمز OTP لحظياً لسرقة الكوكيز، بينما يربط FIDO2 التوقيع بالنطاق الحقيقي.',
            ku: 'پڕۆکسی ساختە وشەی نهێنی و OTP لە هەمان کاتدا دەگوازێتەوە بۆ دزینی کووکی، بەڵام FIDO2 واژۆکە دەبەستێتەوە بە دۆمەینی ڕاستەقینەوە.',
          },
        },
      ],
      professionalGuidance: { en: 'Deploy FIDO2/Passkeys for privileged identities and bind session tokens to compliant device certificates.', ar: 'اعتمد مفاتيح FIDO2/Passkeys للحسابات الحساسة واربط الجلسات بشهادة الجهاز.', ku: 'بۆ هەژمارە هەستیارەکان FIDO2/Passkeys بەکاربهێنە.' },
      check: {
        question: { en: 'Why do Passkeys / FIDO2 hardware keys resist reverse-proxy AiTM phishing?', ar: 'لماذا تقاوم مفاتيح FIDO2 / Passkeys هجمات التصيد عبر البروكسي العكسي؟', ku: 'بۆچی FIDO2 / Passkeys بەرگری لە فیشینگی AiTM دەکەن؟' },
        options: [
          { en: 'The browser signs a challenge cryptographically bound to the true origin domain', ar: 'المتصفح يوقّع التحدي تشفيرياً ويربطه بالنطاق الأصلي الحقيقي', ku: 'وێبگەڕەکە واژۆیەکی کریپتۆگرافی دەکات کە بە دۆمەینی ڕاستەقینەوە بەستراوەتەوە' },
          { en: 'They use shorter passwords', ar: 'تستخدم كلمات مرور أقصر', ku: 'وشەی نهێنی کورتتر بەکاردێنن' },
          { en: 'They disable HTTPS', ar: 'تعطل HTTPS', ku: 'HTTPS دەوەستێنن' },
        ],
        correctIndex: 0,
        feedback: { en: 'Correct. Origin binding ensures a phishing domain receives an invalid assertion.', ar: 'صحيح. ربط النطاق يمنع نجاح التوقيع على موقع منتحل.', ku: 'دروستە. بەستنەوەی دۆمەین ڕێگری لە بەکارهێنانی دەکات لەسەر ماڵپەڕی ساختە.' },
      },
      recommendedLabId: 'phishing-lab',
    },
  ),

  makeTopic(
    'password-auth',
    4,
    'foundations',
    55,
    { en: 'Password Security & Authentication', ar: 'أمان كلمات المرور والمصادقة', ku: 'ئاسایشی وشەی نهێنی و سەلماندن' },
    { en: 'Length over complexity gimmicks, password managers, MFA, and passkeys.', ar: 'طول العبارة السرية، مديرو كلمات المرور، المصادقة متعددة العوامل، ومفاتيح المرور.', ku: 'درێژی وشەی نهێنی، بەڕێوەبەری وشەی نهێنی، MFA و Passkeys.' },
    {
      summary: { en: 'Stop reusing passwords across sites and adopt MFA and password managers safely.', ar: 'توقف عن تكرار كلمات المرور وفعّل المصادقة الثنائية (MFA) ومدير كلمات المرور.', ku: 'دووبارەنەکردنەوەی وشەی نهێنی و بەکارهێنانی MFA و بەڕێوەبەری وشەی نهێنی.' },
      steps: [
        {
          heading: { en: '1. Unique Passphrases', ar: '1. عبارات مرور فريدة وطويلة', ku: '١. ڕستەی نهێنی درێژ و جیاواز' },
          body: { en: 'If one shopping site suffers a data breach, attackers test those leaked passwords against email and banking accounts (credential stuffing).', ar: 'عند تسريب بيانات موقع واحد، يجرّب المهاجمون نفس كلمة المرور على بريدك وبنكك.', ku: 'کاتێک ماڵپەڕێک دزەی تێدەکرێت، هێرشبەر هەمان وشەی نهێنی لەسەر ئیمەیڵ و بانکەکەت تاقی دەکاتەوە.' },
        },
        {
          heading: { en: '2. Multi-Factor Authentication (MFA)', ar: '2. المصادقة متعددة العوامل (MFA)', ku: '٢. سەلماندنی فرەهۆکار (MFA)' },
          body: { en: 'Prefer authenticator apps or hardware keys over SMS whenever supported.', ar: 'فضّل تطبيقات المصادقة أو مفاتيح الأمان على الرسائل النصية عند توفرها.', ku: 'ئەپەکانی سەلماندن یان کلیلی ئاسایش هەڵبژێرە لە جیاتی SMS.' },
        },
      ],
      professionalGuidance: { en: 'Follow NIST SP 800-63B: enforce minimum length (12+ chars), block breached passwords, and avoid arbitrary forced periodic rotation without compromise indicators.', ar: 'وفق NIST 800-63B: ركّز على الطول ومنع كلمات المرور المسربة بدلاً من التغيير الإجباري المتكرر بلا سبب.', ku: 'بەپێی NIST 800-63B: گرنگی بە درێژی و ڕێگرتن لە وشە دزەپێکراوەکان بدە.' },
      check: {
        question: { en: 'Why is reusing the same strong password on multiple sites dangerous?', ar: 'لماذا يُعد تكرار نفس كلمة المرور القوية في عدة مواقع أمراً خطيراً؟', ku: 'بۆچی بەکارهێنانی هەمان وشەی نهێنی بەهێز لە چەند ماڵپەڕێکدا مەترسیدارە؟' },
        options: [
          { en: 'A breach at one site lets attackers try the password on your other accounts', ar: 'اختراق موقع واحد يسمح للمهاجمين بتجربة كلمة المرور في بقية حساباتك', ku: 'دزەکردن لە یەک ماڵپەڕ ڕێگە بە هێرشبەر دەدات لە هەژمارەکانی تریشدا تاقی بکاتەوە' },
          { en: 'Browsers delete reused passwords', ar: 'المتصفحات تحذف الكلمات المكررة', ku: 'وێبگەڕەکان دەیسڕنەوە' },
          { en: 'Passwords expire in 24 hours', ar: 'تنتهي صلاحيتها خلال 24 ساعة', ku: 'دوای ٢٤ کاتژمێر بەسەردەچن' },
        ],
        correctIndex: 0,
        feedback: { en: 'Correct. Credential stuffing exploits password reuse across services.', ar: 'صحيح. هجمات حشو بيانات الاعتماد تستغل تكرار كلمات المرور.', ku: 'دروستە. هێرشی Credential Stuffing سوود لە دووبارەبوونەوە دەبینێت.' },
      },
      recommendedLabId: 'password-lab',
    },
    {
      summary: { en: 'Password hashing (Argon2id/bcrypt), rate-limiting, and MFA fatigue defense.', ar: 'تجزئة كلمات المرور (Argon2id)، تحديد المعدل، ومقاومة إرهاق MFA.', ku: 'هاشکردنی وشەی نهێنی (Argon2id) و بەرگری لە هێرشی MFA Fatigue.' },
      steps: [
        {
          heading: { en: '1. Memory-Hard Password Hashing', ar: '1. دوال التجزئة المقاومة للعتاد (Argon2id)', ku: '١. هاشکردنی بەرگریکار وەک Argon2id' },
          body: { en: 'Never store plaintext or fast SHA-256 hashes for passwords. Argon2id adds per-user salts and memory cost to slow offline GPU cracking.', ar: 'لا تخزن كلمات المرور كنص صريح أو SHA-256 سريع؛ استخدم Argon2id أو bcrypt مع Salt فريد.', ku: 'هەرگیز وشەی نهێنی بە ڕاستەوخۆ یان SHA-256 خەزن مەکە؛ Argon2id یان bcrypt بەکاربهێنە.' },
        },
      ],
      professionalGuidance: { en: 'Use number-matching in push MFA to stop MFA prompt-bombing attacks.', ar: 'فعّل مطابقة الأرقام في إشعارات MFA لمنع هجمات إرهاق الموافقات.', ku: 'هاوتاکردنی ژمارە لە ئاگادارکردنەوەی MFA چالاک بکە.' },
      check: {
        question: { en: 'Why is Argon2id preferred over raw SHA-256 for storing user passwords?', ar: 'لماذا يُفضل Argon2id على SHA-256 الخام لتخزين كلمات المرور؟', ku: 'بۆچی Argon2id لە SHA-256 باشترە بۆ خەزنکردنی وشەی نهێنی؟' },
        options: [
          { en: 'Argon2id is deliberately memory-hard and salted, slowing GPU brute-force attacks', ar: 'Argon2id يستهلك ذاكرة ووقتاً مقصوداً مع Salt لإبطاء التخمين ببطاقات الرسوميات', ku: 'Argon2id پێویستی بە بیرگە و کاتی زیاترە و هێرشی خەمڵاندن زۆر خاو دەکاتەوە' },
          { en: 'Argon2id is reversible for password recovery', ar: 'Argon2id قابل للعكس لاستعادة الكلمة', ku: 'دەتوانرێت بگەڕێندرێتەوە بۆ دەقی سەرەکی' },
          { en: 'SHA-256 cannot hash strings', ar: 'SHA-256 لا يدعم النصوص', ku: 'SHA-256 پشتگیری دەق ناکات' },
        ],
        correctIndex: 0,
        feedback: { en: 'Correct. Slow memory-hard KDFs raise attacker cost dramatically.', ar: 'صحيح. دوال الاشتقاق البطيئة ترفع تكلفة التخمين بشكل كبير.', ku: 'دروستە. خاوکردنەوە تێچووی هێرشبەر زۆر بەرز دەکاتەوە.' },
      },
      recommendedLabId: 'password-lab',
    },
    {
      summary: { en: 'OAuth 2.1 / OIDC token hygiene, PKCE, and session fixation prevention.', ar: 'أمان رموز OAuth 2.1 / OIDC، وآلية PKCE، ومنع تثبيت الجلسات.', ku: 'پاراستنی تۆکنەکانی OAuth 2.1 / OIDC و بەکارهێنانی PKCE.' },
      steps: [
        {
          heading: { en: '1. Short-Lived Tokens & PKCE', ar: '1. الرموز قصيرة الأمد وآلية PKCE', ku: '١. تۆکنی کورتخایەن و PKCE' },
          body: { en: 'Public SPA clients must use Authorization Code Flow with PKCE and keep refresh tokens out of accessible JS storage where possible via HttpOnly Secure SameSite cookies.', ar: 'التطبيقات الأحادية الصفحة يجب أن تعتمد Authorization Code + PKCE مع حفظ الجلسات في كوكيز HttpOnly آمنة.', ku: 'بۆ ئەپەکانی SPA پێویستە Authorization Code + PKCE و کووکی HttpOnly بەکاربێت.' },
        },
      ],
      professionalGuidance: { en: 'Rotate session identifiers upon privilege elevation or login and verify JWT `aud`, `iss`, and `exp` strictly server-side.', ar: 'جدّد معرف الجلسة عند تسجيل الدخول وتحقق من `aud` و `iss` و `exp` على الخادم.', ku: 'دوای چوونەژوورەوە ناسنامەی دانیشتن نوێ بکەرەوە و لەسەر سێرڤەر JWT بپشکنە.' },
      check: {
        question: { en: 'What does PKCE prevent in OAuth 2.0/2.1 public clients?', ar: 'ما الذي تمنعه آلية PKCE في عملاء OAuth العموميين؟', ku: 'PKCE ڕێگری لە چی دەکات لە OAuth دا؟' },
        options: [
          { en: 'Authorization code interception and exchange by an unauthorized client', ar: 'اعتراض رمز التفويض واستبداله من عميل غير مصرح به', ku: 'دزینی کۆدی مۆڵەت و گۆڕینەوەی بە تۆکن لەلایەن کەسێکی ترەوە' },
          { en: 'SQL syntax errors', ar: 'أخطاء صياغة SQL', ku: 'هەڵەی نووسینی SQL' },
          { en: 'CSS layout shifts', ar: 'تغير تنسيق CSS', ku: 'تێکچوونی شێوازی CSS' },
        ],
        correctIndex: 0,
        feedback: { en: 'Correct. Only the original requester holding code_verifier can redeem the authorization code.', ar: 'صحيح. الطرف الذي يمتلك code_verifier الأصلي فقط يستطيع استبدال الرمز.', ku: 'دروستە. تەنها ئەو کڕیارەی code_verifier ی لایە دەتوانێت کۆدەکە بگۆڕێتەوە.' },
      },
      recommendedLabId: 'password-lab',
    },
  ),
];

// Add topics 5..14 concisely and cleanly using a structured builder so all 14 topics are rich, accurate, and localized in EN/AR/KU
const EXTRA_TOPIC_SPECS: {
  id: string;
  order: number;
  category: EducationTopic['category'];
  xp: number;
  title: LocalizedText;
  subtitle: LocalizedText;
  recommendedLabId?: string;
  beginnerSummary: LocalizedText;
  beginnerBody: LocalizedText;
  interSummary: LocalizedText;
  interBody: LocalizedText;
  advSummary: LocalizedText;
  advBody: LocalizedText;
  guidance: LocalizedText;
  question: LocalizedText;
  options: LocalizedText[];
  correctIndex: number;
  feedback: LocalizedText;
}[] = [
  {
    id: 'malware-ransomware',
    order: 5,
    category: 'foundations',
    xp: 60,
    title: { en: 'Malware & Ransomware Defense', ar: 'الحماية من البرمجيات الخبيثة وبرامج الفدية', ku: 'بەرگری لە مالوێر و ڕانسۆموێر' },
    subtitle: { en: 'Trojans, ransomware encryption chains, and offline immutable backups.', ar: 'أحصنة طروادة، سلاسل التشفير الابتزازي، والنسخ الاحتياطي المعزول.', ku: 'ترۆجان، قوفڵکردنی فایل بە فیدیە، و باکئەپی دابڕاو.' },
    recommendedLabId: 'ir-lab',
    beginnerSummary: { en: 'Understand how malware arrives and why paying ransom rarely guarantees safe recovery.', ar: 'افهم طرق وصول البرمجيات الخبيثة ولماذا لا يضمن دفع الفدية استعادة البيانات.', ku: 'فێر ببە مالوێر چۆن دێتە ناوەوە و بۆچی پارەدان گەرەنتی گەڕانەوە نییە.' },
    beginnerBody: { en: 'Ransomware locks files and demands payment. The strongest defense is maintaining 3-2-1 backups with one offline/immutable copy plus avoiding untrusted downloads.', ar: 'برامج الفدية تشفر الملفات وتطلب فدية. أقوى دفاع هو قاعدة النسخ الاحتياطي 3-2-1 مع نسخة معزولة غير متصلة.', ku: 'ڕانسۆموێر فایلەکان دادەخات. باشترین بەرگری یاسای ٣-٢-١ ـی باکئەپە لەگەڵ کۆپییەکی دابڕاو.' },
    interSummary: { en: 'Execution chains, persistence mechanisms, and isolating infected endpoints quickly.', ar: 'سلاسل التنفيذ، آليات البقاء في النظام، وعزل الأجهزة المصابة بسرعة.', ku: 'زنجیرەی کارکردن، مانەوە لە سیستەمدا، و جیاکردنەوەی خێرای ئامێرە تووشبووەکان.' },
    interBody: { en: 'Monitor suspicious script hosts (PowerShell/wscript), block macro execution from the internet, and isolate hosts from the network without wiping volatile memory prematurely.', ar: 'راقب مفسرات الأوامر المشبوهة واعزل الجهاز المصاب شبكياً مع الحفاظ على الأدلة.', ku: 'چاودێری فەرمانە گوماناوییەکان بکە و ئامێرەکە لە تۆڕ ببڕە بەبێ سڕینەوەی بەڵگە.' },
    advSummary: { en: 'Double-extortion telemetry, Volume Shadow Copy tampering detection, and containment containment playbooks.', ar: 'رصد الابتزاز المزدوج، محاولات حذف نسخ الظل، وخطط الاحتواء.', ku: 'دۆزینەوەی سڕینەوەی Shadow Copy و پلانی سنووردارکردن.' },
    advBody: { en: 'Alert on `vssadmin delete shadows`, anomalous SMB lateral movement, and sudden mass file-rename entropy spikes.', ar: 'أنشئ تنبيهات لمحاولات حذف نسخ الظل وحركة SMB الجانبية غير المعتادة.', ku: 'ئاگادارکردنەوە دابنێ بۆ سڕینەوەی باکئەپی ناوخۆیی و جووڵەی نایاسایی SMB.' },
    guidance: { en: 'Follow CISA #StopRansomware guidance: test backup restoration quarterly rather than assuming backups work.', ar: 'اتبع إرشادات CISA: اختبر استعادة النسخ الاحتياطية دورياً للتأكد من جاهزيتها.', ku: 'بەپێی ڕێنمایی CISA، هەموو وەرزێک گەڕاندنەوەی باکئەپ تاقی بکەرەوە.' },
    question: { en: 'What is the most reliable safeguard against losing critical files to ransomware?', ar: 'ما هي الضمانة الأكثر موثوقية ضد فقدان الملفات بسبب برامج الفدية؟', ku: 'متمانەپێکراوترین پارێزگاری دژی لەدەستدانی فایل بەهۆی ڕانسۆموێر چییە؟' },
    options: [
      { en: 'Tested, offline or immutable backups separated from the main network', ar: 'نسخ احتياطية مختبرة ومعزولة أو غير قابلة للتعديل', ku: 'باکئەپی تاقیکراوی دابڕاو یان نەگۆڕ' },
      { en: 'Hiding files on the Desktop', ar: 'إخفاء الملفات على سطح المكتب', ku: 'شاردنەوەی فایلەکان لەسەر شاشە' },
      { en: 'Turning off system updates', ar: 'إيقاف التحديثات', ku: 'وەستاندنی نوێکردنەوە' },
    ],
    correctIndex: 0,
    feedback: { en: 'Correct. Immutable/offline backups allow clean recovery without paying attackers.', ar: 'صحيح. النسخ المعزولة والمختبرة تتيح الاستعادة النظيفة.', ku: 'دروستە. باکئەپی دابڕاو ڕێگە بە گەڕانەوەی پاک دەدات.' },
  },
  {
    id: 'network-security',
    order: 6,
    category: 'defensive-tech',
    xp: 65,
    title: { en: 'Network Security & Segmentation', ar: 'أمن الشبكات وتقسيمها', ku: 'ئاسایشی تۆڕ و دابەشکردنی' },
    subtitle: { en: 'Firewalls, VLAN segmentation, DMZ boundaries, and east-west traffic control.', ar: 'جدران الحماية، تقسيم VLAN، منطقة DMZ، وضبط الحركة الداخلية.', ku: 'فایەروۆڵ، VLAN، سنووری DMZ، و کۆنترۆڵی ترافیکی ناوخۆیی.' },
    recommendedLabId: 'network-lab',
    beginnerSummary: { en: 'Learn how firewalls and separated zones prevent one compromised device from reaching everything.', ar: 'تعلّم كيف تمنع جدران الحماية والمناطق المعزولة انتشار الاختراق داخل الشبكة.', ku: 'فێر ببە چۆن فایەروۆڵ و ناوچە جیاکراوەکان ڕێگری لە بڵاوبوونەوەی هێرش دەکەن.' },
    beginnerBody: { en: 'Keep guest Wi-Fi, IoT devices, public web servers (DMZ), and internal databases in separate segments with strict allow-lists.', ar: 'افصل شبكة الضيوف والخوادم العامة (DMZ) وقواعد البيانات الداخلية بقواعد سماح صارمة.', ku: 'وایفایا میوان، سێرڤەری گشتی (DMZ)، و داتابەیس لە یەکتر جیا بکەرەوە.' },
    interSummary: { en: 'Stateful firewall policies, default-deny egress rules, and blocking unnecessary lateral ports.', ar: 'سياسات جدار الحماية، تقييد الاتصالات الصادرة، وإغلاق المنافذ الجانبية غير الضرورية.', ku: 'یاساکانی فایەروۆڵ، سنووردارکردنی دەرچوون، و داخستنی پۆرتە ناپێویستەکان.' },
    interBody: { en: 'Restrict SMB (445), RDP (3389), and SSH (22) from reaching internal tiers directly from untrusted zones.', ar: 'امنع الوصول المباشر لمنافذ الإدارة مثل RDP و SSH من المناطق غير الموثوقة.', ku: 'ڕێگە لە دەستگەیشتنی ڕاستەوخۆ بە پۆرتەکانی وەک RDP و SSH بگرە.' },
    advSummary: { en: 'Micro-segmentation, zero-trust network access (ZTNA), and egress C2 beacon containment.', ar: 'التجزئة الدقيقة (Micro-segmentation) ورصد اتصالات القيادة والسيطرة الصادرة.', ku: 'دابەشکردنی ورد (Micro-segmentation) و دۆزینەوەی پەیوەندی C2.' },
    advBody: { en: 'Databases should never initiate outbound internet connections; default-deny egress blocks reverse shells and data staging.', ar: 'قواعد البيانات لا ينبغي أن تفتح اتصالات إنترنت صادرة؛ منع الخروج الافتراضي يعرقل تسريب البيانات.', ku: 'داتابەیس هەرگیز نابێت پەیوەندی دەرەکی بکاتەوە؛ ڕێگرتن لە دەرچوون دزەپێکردن دەوەستێنێت.' },
    guidance: { en: 'Default-deny both inbound and critical-tier outbound rules; document every open port with an owner and expiry.', ar: 'اعتمد المنع الافتراضي ووثّق مالك كل منفذ مفتوح وسبب الحاجة إليه.', ku: 'ڕێگرتنی بنەڕەتی بەکاربهێنە و خاوەنی هەموو پۆرتێکی کراوە دیاری بکە.' },
    question: { en: 'Why should an internal database server block direct outbound connections to the public internet?', ar: 'لماذا يجب منع خادم قاعدة البيانات الداخلي من فتح اتصالات صادرة مباشرة للإنترنت؟', ku: 'بۆچی سێرڤەری داتابەیسی ناوخۆیی نابێت ڕاستەوخۆ پەیوەندی بە ئینتەرنێتەوە بکات؟' },
    options: [
      { en: 'To reduce data exfiltration and command-and-control (C2) channels if compromised', ar: 'لتقليل قنوات تسريب البيانات والاتصال بخوادم التحكم إذا تم اختراقه', ku: 'بۆ کەمکردنەوەی دزەپێکردنی زانیاری و پەیوەندی C2 لە کاتی هاککردندا' },
      { en: 'To speed up CSS rendering', ar: 'لتسريع عرض CSS', ku: 'بۆ خێراکردنی CSS' },
      { en: 'To delete SQL tables', ar: 'لحذف الجداول', ku: 'بۆ سڕینەوەی خشتەکان' },
    ],
    correctIndex: 0,
    feedback: { en: 'Correct. Egress filtering breaks outbound exfiltration and reverse shells.', ar: 'صحيح. تصفية الاتصال الصادر تعطل التسريب والاتصال العكسي.', ku: 'دروستە. کۆنترۆڵی دەرچوون دزەپێکردن ڕادەگرێت.' },
  },
  {
    id: 'web-app-security',
    order: 7,
    category: 'defensive-tech',
    xp: 70,
    title: { en: 'Web Application Security', ar: 'أمن تطبيقات الويب (Web App Security)', ku: 'ئاسایشی ئەپەکانی وێب' },
    subtitle: { en: 'XSS, SQL Injection, access control checks, and Content Security Policy.', ar: 'ثغرات XSS وحقن SQL، التحقق من الصلاحيات، وسياسة أمن المحتوى (CSP).', ku: 'XSS، SQL Injection، پشکنینی دەسەڵات، و سیاسەتی CSP.' },
    recommendedLabId: 'xss-lab',
    beginnerSummary: { en: 'See why user input must never be trusted directly in web pages or database queries.', ar: 'اكتشف لماذا يجب عدم الوثوق بمدخلات المستخدم مباشرة في صفحات الويب أو قواعد البيانات.', ku: 'فێر ببە بۆچی نابێت هەرگیز متمانە بە نووسراوی بەکارهێنەر بکرێت لە وێب و داتابەیسدا.' },
    beginnerBody: { en: 'If a website renders raw user text as HTML, scripts can run (XSS). If it glues input into SQL strings, queries can be altered (SQLi).', ar: 'إدراج مدخلات المستخدم كـ HTML يسبب XSS، ودمجها في نصوص SQL يسبب حقن SQL.', ku: 'دانانی نووسراوی بەکارهێنەر وەک HTML دەبێتە XSS و لەناو SQL دا دەبێتە SQL Injection.' },
    interSummary: { en: 'Contextual output encoding, parameterized queries, and server-side authorization enforcement.', ar: 'الترميز السياقي للمخرجات، الاستعلامات المعلمية (Parameterized)، والتحقق الخادمي من الصلاحيات.', ku: 'کۆدکردنی دەرچوون، داواکاری پارامیتەرکراو، و پشکنینی دەسەڵات لە سێرڤەر.' },
    interBody: { en: 'Always validate authorization per resource ID on the server to prevent Broken Object Level Authorization (IDOR).', ar: 'تحقق دائماً من ملكية المورد في الخادم لمنع ثغرات الوصول المباشر غير المصرح به (IDOR).', ku: 'هەمیشە لەسەر سێرڤەر بپشکنە کە بەکارهێنەر مافی بینینی ئەو ناسنامەیەی هەیە.' },
    advSummary: { en: 'Defense-in-depth CSP headers, strict SameSite cookies, and AST/DOM sink auditing.', ar: 'سياسات CSP الصارمة، حماية الكوكيز، ومراجعة نقاط الإدخال الخطرة في DOM.', ku: 'سیاسەتی توندی CSP و پشکنینی خاڵە مەترسیدارەکانی DOM.' },
    advBody: { en: 'Eliminate `innerHTML`/`dangerouslySetInnerHTML`, enforce `script-src \'self\'` in CSP, and use prepared statements across every data layer.', ar: 'تجنب `innerHTML` واعتمد `script-src \'self\'` مع استعلامات محضّرة في كل طبقة.', ku: 'دووربکەوە لە `innerHTML` و `script-src \'self\'` بەکاربهێنە.' },
    guidance: { en: 'Consult OWASP Top 10 and ASVS before releasing public forms or APIs.', ar: 'راجع قائمة OWASP Top 10 ومعيار ASVS قبل إطلاق أي نماذج أو واجهات برمجة عامة.', ku: 'پێش بڵاوکردنەوە پشکنینی OWASP Top 10 و ASVS ئەنجام بدە.' },
    question: { en: 'Which coding practice reliably prevents SQL Injection?', ar: 'ما الممارسة البرمجية التي تمنع ثغرات حقن SQL بشكل موثوق؟', ku: 'کام شێوازە کۆدنووسییە بە تەواوی ڕێگری لە SQL Injection دەکات؟' },
    options: [
      { en: 'Parameterized queries / prepared statements', ar: 'الاستعلامات المعلمية (Parameterized Queries)', ku: 'داواکاری پارامیتەرکراو (Parameterized Queries)' },
      { en: 'Hiding the form with CSS', ar: 'إخفاء النموذج عبر CSS', ku: 'شاردنەوەی فۆڕم بە CSS' },
      { en: 'Client-side JavaScript alerts only', ar: 'التنبيهات في المتصفح فقط', ku: 'ئاگادارکردنەوەی جاڤاسکریپت تەنها' },
    ],
    correctIndex: 0,
    feedback: { en: 'Correct. Parameterization separates SQL structure from user-supplied data.', ar: 'صحيح. الاستعلامات المعلمية تفصل بنية الأمر عن البيانات المدخلة.', ku: 'دروستە. پارامیتەرکردن فەرمانی SQL لە زانیاری بەکارهێنەر جیا دەکاتەوە.' },
  },
  {
    id: 'encryption-cryptography',
    order: 8,
    category: 'defensive-tech',
    xp: 65,
    title: { en: 'Encryption & Cryptography', ar: 'التشفير وعلم التعمية (Cryptography)', ku: 'کۆدکردن و کریپتۆگرافی' },
    subtitle: { en: 'Symmetric AES-GCM, asymmetric TLS/signatures, hashing, and why legacy ciphers fail.', ar: 'التشفير المتماثل AES-GCM، التشفير غير المتماثل، التجزئة، وفشل الشيفرات القديمة.', ku: 'کۆدکردنی هاوتا AES-GCM، کۆدکردنی ناهەوتا، و شکستی شفرە کۆنەکان.' },
    recommendedLabId: 'encryption-lab',
    beginnerSummary: { en: 'Learn the difference between encoding (Base64), hashing, and true modern encryption.', ar: 'فرّق بين الترميز (Base64) والتجزئة والتشفير الحديث الحقيقي.', ku: 'جیاوازی نێوان کۆدگۆڕین (Base64)، هاشکردن، و کۆدکردنی سەردەمیانە بزانە.' },
    beginnerBody: { en: 'Base64 is readable by anyone who decodes it—it is NOT security. Modern encryption requires secret keys and authenticated modes like AES-GCM.', ar: 'ترميز Base64 ليس تشفيراً؛ التشفير الحديث يعتمد على مفاتيح سرية وخوارزميات موثقة مثل AES-GCM.', ku: 'Base64 پاراستن نییە؛ کۆدکردنی ڕاستەقینە کلیلی نهێنی و شێوازی وەک AES-GCM بەکاردێنێت.' },
    interSummary: { en: 'Authenticated encryption (AEAD), nonces/IVs, and public-key certificate validation.', ar: 'التشفير الموثّق (AEAD)، قيم Nonce، والتحقق من شهادات المفتاح العام.', ku: 'کۆدکردنی سەلمێنراو (AEAD)، Nonce، و پشکنینی بڕوانامە.' },
    interBody: { en: 'Never reuse an AES-GCM nonce with the same key, and never invent custom encryption algorithms.', ar: 'لا تعِد استخدام قيمة Nonce مع نفس المفتاح في AES-GCM ولا تخترع خوارزميات تشفير خاصة.', ku: 'هەرگیز Nonce لەگەڵ هەمان کلیل دووبارە مەکەرەوە و خوارزمەی تایبەت دامەهێنە.' },
    advSummary: { en: 'Key rotation, envelope encryption (KMS), and forward secrecy in TLS 1.3.', ar: 'تدوير المفاتيح، التشفير المغلف (Envelope Encryption)، والسرية الأمامية في TLS 1.3.', ku: 'گۆڕینی کلیل و پاراستنی پێشوەختە لە TLS 1.3 دا.' },
    advBody: { en: 'Store data encryption keys wrapped under a hardware-backed KEK and enforce TLS 1.2+/1.3 with AEAD suites.', ar: 'احفظ مفاتيح البيانات مشفرة بمفتاح رئيسي (KEK) وافرض TLS 1.3.', ku: 'کلیلەکان بە کلیلی سەرەکی KEK بپارێزە و TLS 1.3 بسەپێنە.' },
    guidance: { en: 'Use audited standard libraries (Web Crypto API, libsodium) rather than manual byte-level implementations.', ar: 'استخدم مكتبات قياسية مدققة (Web Crypto API / libsodium) ولا تنفذ التشفير يدوياً.', ku: 'کتێبخانە باوەڕپێکراوەکانی وەک Web Crypto API بەکاربهێنە.' },
    question: { en: 'Is Base64 encoding a secure way to protect sensitive API keys in frontend code?', ar: 'هل يُعد ترميز Base64 وسيلة آمنة لحماية مفاتيح API في شيفرة الواجهة الأمامية؟', ku: 'ئایا Base64 ڕێگەیەکی سەلامەتە بۆ شاردنەوەی کلیلی API لە وێبگەڕدا؟' },
    options: [
      { en: 'No — Base64 is trivial reversible encoding, not encryption', ar: 'لا — Base64 مجرد ترميز سهل العكس وليس تشفيراً', ku: 'نەخێر — Base64 تەنها شێوازێکی گۆڕینی دەقە و بە ئاسانی دەخوێندرێتەوە' },
      { en: 'Yes, if encoded twice', ar: 'نعم إذا تم ترميزه مرتين', ku: 'بەڵێ ئەگەر دوو جار بکرێت' },
      { en: 'Yes, inside HTML comments', ar: 'نعم داخل تعليقات HTML', ku: 'بەڵێ لە ناو کۆمێنتی HTML' },
    ],
    correctIndex: 0,
    feedback: { en: 'Correct. Secrets belong on the server, never encoded in frontend bundles.', ar: 'صحيح. الأسرار تبقى على الخادم ولا تُوضع في الواجهة الأمامية.', ku: 'دروستە. نهێنییەکان دەبێت تەنها لەسەر سێرڤەر بمێننەوە.' },
  },
  {
    id: 'vulnerabilities-config',
    order: 9,
    category: 'defensive-tech',
    xp: 65,
    title: { en: 'Vulnerabilities & Secure Configuration', ar: 'الثغرات والإعدادات الآمنة', ku: 'کەلێنەکان و ڕێکخستنی سەلامەت' },
    subtitle: { en: 'CVEs, CVSS triage, patch prioritization, and hardening defaults.', ar: 'معرفات CVE، تقييم CVSS، أولويات التحديث، وتصليب الإعدادات الافتراضية.', ku: 'CVE، پێوانەی CVSS، گرنگیپێدانی نوێکردنەوە، و توندکردنی ڕێکخستنەکان.' },
    recommendedLabId: 'network-lab',
    beginnerSummary: { en: 'Understand what a CVE is and why default passwords or open cloud buckets cause major breaches.', ar: 'تعلّم معنى معرف CVE ولماذا تسبب الإعدادات الافتراضية تسريبات كبرى.', ku: 'فێر ببە CVE چییە و بۆچی ڕێکخستنی بنەڕەتی دەبێتە هۆی دزەکردن.' },
    beginnerBody: { en: 'Many breaches exploit known, unpatched flaws or misconfigured services rather than mysterious zero-days.', ar: 'معظم الاختراقات تستغل ثغرات معروفة غير محدثة أو إعدادات خاطئة.', ku: 'زۆربەی هێرشەکان سوود لە کەلێنی ناسراوی نوێنەکراوە یان هەڵەی ڕێکخستن دەبینن.' },
    interSummary: { en: 'Combining CVSS severity with Known Exploited Vulnerabilities (CISA KEV) and internet exposure.', ar: 'الجمع بين CVSS وقائمة الثغرات المستغلة فعلياً (CISA KEV) ومستوى الانكشاف.', ku: 'پێکەوەبەستنی CVSS لەگەڵ لیستی CISA KEV و بەردەستبوونی ئینتەرنێت.' },
    interBody: { en: 'An internet-facing RCE in CISA KEV outranks a higher CVSS score on an isolated offline host.', ar: 'ثغرة مستغلة فعلياً على خادم متصل بالإنترنت أهم من ثغرة أعلى نظرياً على جهاز معزول.', ku: 'کەلێنێکی چالاک لەسەر سێرڤەری ئینتەرنێت لە پێشترە لە کەلێنێکی دابڕاو.' },
    advSummary: { en: 'EPSS probability modeling, CIS benchmarks, and automated configuration drift alerting.', ar: 'احتمالية الاستغلال (EPSS)، معايير CIS، ورصد انحراف الإعدادات.', ku: 'مۆدێلی EPSS، پێوەرەکانی CIS، و دۆزینەوەی گۆڕانی ڕێکخستن.' },
    advBody: { en: 'Automate dependency SBOMs, disable unused services/headers, and enforce immutable infrastructure pipelines.', ar: 'اعتمد قوائم البرمجيات (SBOM) وعطّل الخدمات غير المستخدمة.', ku: 'لیستی SBOM بەکاربهێنە و خزمەتگوزارییە زیادەکان ڕابگرە.' },
    guidance: { en: 'Note: Disclosing a CVE does not prove an organization was breached—always verify local asset exposure first.', ar: 'ملاحظة: نشر ثغرة CVE لا يعني حدوث اختراق تلقائياً؛ تحقق أولاً من وجود النسخة المتأثرة لديك.', ku: 'تێبینی: بڵاوبوونەوەی CVE مانای هاککردنی کۆمپانیایەک نییە؛ سەرەتا وەشانەکانی خۆت بپشکنە.' },
    question: { en: 'When prioritizing patches, which vulnerability demands fastest action?', ar: 'عند ترتيب أولويات التحديث، أي ثغرة تتطلب الاستجابة الأسرع؟', ku: 'لە ڕیزبەندی نوێکردنەوەدا، کام کەلێن خێراترین کاردانەوەی دەوێت؟' },
    options: [
      { en: 'An actively exploited flaw (e.g., CISA KEV) on an internet-facing login gateway', ar: 'ثغرة مستغلة فعلياً على بوابة دخول متصلة بالإنترنت', ku: 'کەلێنێک کە بە کردەیی بەکاردەهێنرێت لەسەر دەروازەیەکی سەر ئینتەرنێت' },
      { en: 'A UI typo on an internal offline test page', ar: 'خطأ إملائي في صفحة اختبار معزولة', ku: 'هەڵەی نووسین لە لاپەڕەیەکی تاقیکردنەوەی دابڕاو' },
      { en: 'An unused printer driver on an air-gapped archive', ar: 'تعريف طابعة غير مستخدم في جهاز مفصول تماماً', ku: 'درایڤەری چاپکەرێکی بەکارنەهاتوو لە ئامێرێکی دابڕاو' },
    ],
    correctIndex: 0,
    feedback: { en: 'Correct. Active exploitation + external exposure creates immediate operational risk.', ar: 'صحيح. الاستغلال النشط مع الانكشاف الخارجي يمثل الخطر الأعلى.', ku: 'دروستە. هێرشی چالاک لەسەر سیستەمی سەر ئینتەرنێت زۆرترین مەترسی هەیە.' },
  },
  {
    id: 'monitoring-logging',
    order: 10,
    category: 'operations',
    xp: 70,
    title: { en: 'Security Monitoring & Logging', ar: 'المراقبة الأمنية وإدارة السجلات (SIEM)', ku: 'چاودێری ئاسایش و تۆمارکردنی لۆگ' },
    subtitle: { en: 'Centralized logs, UTC timestamps, alert triage, and avoiding blind spots.', ar: 'السجلات المركزية، توحيد التوقيت UTC، فرز التنبيهات، وتجنب النقاط العمياء.', ku: 'لۆگی ناوەندی، کاتی UTC، و جیاکردنەوەی ئاگادارکردنەوەکان.' },
    recommendedLabId: 'forensics-lab',
    beginnerSummary: { en: 'See why security teams collect login, firewall, and app logs into one timeline.', ar: 'اعرف لماذا تجمع فرق الأمن سجلات الدخول وجدران الحماية في خط زمني واحد.', ku: 'فێر ببە بۆچی تیمەکانی ئاسایش لۆگی چوونەژوورەوە و فایەروۆڵ کۆدەکەنەوە.' },
    beginnerBody: { en: 'Without logs, defenders cannot tell how an attacker entered or what files they touched.', ar: 'بدون السجلات، لا يمكن للمدافعين معرفة كيف دخل المهاجم أو ما الذي وصل إليه.', ku: 'بەبێ لۆگەکان، بەرگریکاران ناتوانن بزانن هێرشبەر چۆن هاتووەتە ژوورەوە.' },
    interSummary: { en: 'Correlating authentication events across VPN, identity providers, and endpoints using UTC.', ar: 'ربط أحداث المصادقة عبر VPN ومزودي الهوية والأجهزة باستخدام توقيت UTC.', ku: 'پێکەوەبەستنی ڕووداوەکان لە VPN و ئامێرەکان بە کاتی UTC.' },
    interBody: { en: 'A single failed login is noise; 400 failures followed by a success from a new ASN with disabled MFA is a high-signal alert.', ar: 'محاولة دخول فاشلة واحدة ضوضاء؛ أما 400 محاولة متبوعة بنجاح من شبكة غريبة فإشارة عالية الخطورة.', ku: 'یەک هەوڵی شکستهێناو ئاساییە، بەڵام ٤٠٠ هەوڵ و دواتر سەرکەوتن لە تۆڕێکی نوێوە هێمای مەترسییە.' },
    advSummary: { en: 'Log integrity protection, detecting log clearing/gaps, and tuning detection-as-code rules.', ar: 'حماية نزاهة السجلات، اكتشاف فجوات المسح المتعمد، وضبط قواعد الكشف.', ku: 'پاراستنی لۆگەکان لە سڕینەوە و دۆزینەوەی بۆشایی تۆمارەکان.' },
    advBody: { en: 'Ship logs off-host immediately in append-only storage so local root compromise cannot erase historical telemetry.', ar: 'انقل السجلات فوراً لخادم مركزي محمي حتى لا يتمكن المهاجم من مسح أثره.', ku: 'لۆگەکان دەستبەجێ بنێرە بۆ خزمەتگوزاری ناوەندی پارێزراو.' },
    guidance: { en: 'Always normalize all log sources to UTC before incident reconstruction.', ar: 'وحّد توقيت جميع مصادر السجلات إلى UTC دائماً قبل بناء الخط الزمني.', ku: 'هەمیشە کاتی هەموو لۆگەکان بگۆڕە بۆ UTC پێش شیکردنەوە.' },
    question: { en: 'Why must security logs be shipped immediately to a separate, hardened central collector?', ar: 'لماذا يجب إرسال السجلات الأمنية فوراً إلى خادم جمع مركزي منفصل ومحمي؟', ku: 'بۆچی پێویستە لۆگەکان دەستبەجێ بنێردرێن بۆ سێرڤەرێکی ناوەندی جیاواز؟' },
    options: [
      { en: 'So an attacker who compromises the host cannot silently delete local evidence', ar: 'حتى لا يتمكن المهاجم بعد اختراق الجهاز من مسح الأدلة المحلية بصمت', ku: 'بۆ ئەوەی هێرشبەر دوای هاککردن نەتوانێت بەڵگە ناوخۆییەکان بسڕێتەوە' },
      { en: 'To reduce monitor brightness', ar: 'لتقليل سطوع الشاشة', ku: 'بۆ کەمکردنەوەی ڕووناکی شاشە' },
      { en: 'To disable UTC timestamps', ar: 'لتعطيل توقيت UTC', ku: 'بۆ ناچالاککردنی کاتی UTC' },
    ],
    correctIndex: 0,
    feedback: { en: 'Correct. Off-host log forwarding preserves forensic integrity.', ar: 'صحيح. النقل المركزي يحفظ نزاهة الأدلة.', ku: 'دروستە. ناردنی دەرەکی بەڵگەکان دەپارێزێت.' },
  },
  {
    id: 'digital-forensics',
    order: 11,
    category: 'operations',
    xp: 75,
    title: { en: 'Digital Forensics Fundamentals', ar: 'أساسيات التحقيق الجنائي الرقمي', ku: 'بنەماکانی لێکۆڵینەوەی دیجیتاڵی (Forensics)' },
    subtitle: { en: 'Evidence preservation, cryptographic hashing, chain of custody, and timeline reconstruction.', ar: 'حفظ الأدلة، التجزئة للتحقق، سلسلة الحفظ، وإعادة بناء الخط الزمني.', ku: 'پاراستنی بەڵگە، هاشکردن، زنجیرەی پاراستن، و دروستکردنەوەی کاتبەندی.' },
    recommendedLabId: 'forensics-lab',
    beginnerSummary: { en: 'Learn why investigators inspect copies of evidence rather than altering the original system.', ar: 'تعلّم لماذا يفحص المحققون نسخاً من الأدلة دون تعديل النظام الأصلي.', ku: 'فێر ببە بۆچی لێکۆڵەران کۆپی بەڵگەکان دەپشکنن نەک سیستەمە سەرەکییەکە.' },
    beginnerBody: { en: 'Rebooting or deleting files on a suspect machine destroys memory artifacts and alters timestamps.', ar: 'إعادة تشغيل الجهاز أو حذف الملفات يدمر أدلة الذاكرة ويغيّر الطوابع الزمنية.', ku: 'ڕیستارتکردن یان سڕینەوەی فایل زانیاری بیرگە لەناودەبات و کاتەکان دەگۆڕێت.' },
    interSummary: { en: 'Order of volatility, SHA-256 evidence hashing, and cross-artifact timeline correlation.', ar: 'ترتيب التطاير (Volatility)، تجزئة الأدلة بـ SHA-256، وربط الآثار.', ku: 'ڕیزبەندی لەناوچوونی زانیاری و هاشکردنی بەڵگە بە SHA-256.' },
    interBody: { en: 'Capture volatile RAM and network connections before disk imaging, and compute SHA-256 hashes upon acquisition.', ar: 'اجمع الذاكرة العشوائية والاتصالات النشطة قبل نسخ القرص واحسب بصمة SHA-256.', ku: 'پێش هارد، بیرگەی کاتی (RAM) و پەیوەندییەکان وەربگرە و هاشی SHA-256 تۆمار بکە.' },
    advSummary: { en: 'Detecting anti-forensics (timestomping, log truncation) via $MFT/journal and external telemetry cross-checks.', ar: 'كشف تقنيات التضليل الجنائي عبر مطابقة سجلات النظام والقياس الخارجي.', ku: 'دۆزینەوەی دەستکاریکردنی کاتەکان لە ڕێگەی لۆگی ناوەکییەوە.' },
    advBody: { en: 'Never trust a single local timestamp when adversary tamper is suspected—correlate with SIEM, proxy, and IdP logs.', ar: 'لا تعتمد على طابع زمني محلي واحد عند الاشتباه بالتلاعب؛ طابقه مع سجلات الشبكة والهوية.', ku: 'پشت بە تەنها یەک کاتی ناوخۆیی مەبەستە؛ لەگەڵ لۆگی تۆڕ هاوتای بکە.' },
    guidance: { en: 'Document every acquisition step in a chain-of-custody log with timestamps and SHA-256 digests.', ar: 'وثّق كل خطوة في سجل سلسلة الحفظ مع التوقيت وبصمة SHA-256.', ku: 'هەموو هەنگاوێکی وەرگرتن لە زنجیرەی پاراستندا تۆمار بکە.' },
    question: { en: 'Why does a forensic investigator compute a SHA-256 hash immediately after imaging evidence?', ar: 'لماذا يحسب المحقق الجنائي بصمة SHA-256 فور أخذ صورة من الدليل؟', ku: 'بۆچی لێکۆڵەر دەستبەجێ دوای وەرگرتنی بەڵگە هاشی SHA-256 دەژمێرێت؟' },
    options: [
      { en: 'To prove the copy was not altered during analysis', ar: 'لإثبات عدم تعديل النسخة أثناء التحليل', ku: 'بۆ سەلماندنی ئەوەی کۆپییەکە لە کاتی شیکردنەوەدا نەگۆڕاوە' },
      { en: 'To compress the disk to 1 MB', ar: 'لضغط القرص إلى 1 ميجابايت', ku: 'بۆ بچووککردنەوەی هارد' },
      { en: 'To reset user passwords', ar: 'لإعادة تعيين كلمات المرور', ku: 'بۆ گۆڕینی وشەی نهێنی' },
    ],
    correctIndex: 0,
    feedback: { en: 'Correct. Cryptographic hashes verify integrity throughout the investigation.', ar: 'صحيح. التجزئة التشفيرية تثبت سلامة الدليل طوال التحقيق.', ku: 'دروستە. هاش سەلامەتی بەڵگەکە دەسەلمێنێت.' },
  },
  {
    id: 'incident-response',
    order: 12,
    category: 'operations',
    xp: 75,
    title: { en: 'Incident Response Lifecycle', ar: 'دورة الاستجابة للحوادث السيبرانية', ku: 'قۆناغەکانی وەڵامدانەوەی ڕووداوی سایبەری' },
    subtitle: { en: 'Preparation, detection & analysis, containment, eradication, recovery, and lessons learned.', ar: 'الاستعداد، الاكتشاف والتحليل، الاحتواء، الاستئصال، التعافي، والدروس المستفادة.', ku: 'ئامادەکاری، دۆزینەوە، سنووردارکردن، پاککردنەوە، گەڕاندنەوە، و وانە وەرگرتن.' },
    recommendedLabId: 'ir-lab',
    beginnerSummary: { en: 'Follow the structured NIST response phases instead of panicking or rebooting servers blindly.', ar: 'اتبع مراحل الاستجابة المنظمة بدلاً من الارتباك أو إعادة تشغيل الخوادم عشوائياً.', ku: 'شوێن قۆناغەکانی NIST بکەوە لە جیاتی سەرلێشێواوی.' },
    beginnerBody: { en: 'First verify the alert, contain spread (isolate host/revoke compromised tokens), remove root cause, and restore safely.', ar: 'تحقق من التنبيه، احتوِ الانتشار، أزل السبب الجذري، ثم استعد التشغيل بأمان.', ku: 'سەرەتا بپشکنە، بڵاوبوونەوە ڕابگرە، هۆکاری سەرەکی لاببە، دواتر بیگەڕێنەرەوە.' },
    interSummary: { en: 'Balancing business continuity against containment urgency and preserving volatile evidence.', ar: 'الموازنة بين استمرارية العمل وسرعة الاحتواء مع الحفاظ على الأدلة.', ku: 'هاوسەنگکردنی بەردەوامی کار لەگەڵ خێرایی سنووردارکردن و پاراستنی بەڵگە.' },
    interBody: { en: 'Contain surgically: isolate an infected workstation via EDR or revoke an abused OAuth app rather than shutting down the whole company.', ar: 'نفّذ احتواءً دقيقاً بعزل الجهاز أو إبطال الجلسة بدلاً من إطفاء المؤسسة بالكامل دون داعٍ.', ku: 'ئامێرە تووشبووەکە بە وردی جیا بکەرەوە لە جیاتی کوژاندنەوەی هەموو کۆمپانیاکە.' },
    advSummary: { en: 'Coordinating multi-team containment, root-cause eradication, and stakeholder/regulatory communication.', ar: 'تنسيق الاحتواء متعدد الفرق، استئصال الثغرة الجذرية، والتواصل المؤسسي.', ku: 'هاوئاهەنگی نێوان تیمەکان و پاککردنەوەی تەواوەتی هۆکاری ڕووداو.' },
    advBody: { en: 'Do not enter recovery until persistence mechanisms and initial entry vectors are confirmed eradicated.', ar: 'لا تبدأ التعافي قبل التأكد من إزالة آليات البقاء ونقطة الدخول الأولية.', ku: 'پێش دڵنیابوون لە پاکبوونەوەی ڕێگەی هاتنەژوورەوە دەست بە گەڕاندنەوە مەکە.' },
    guidance: { en: 'Model operations on NIST SP 800-61 Rev. 2/3 and run tabletop drills before real incidents happen.', ar: 'اعتمد مرجع NIST SP 800-61 ونفّذ تمارين محاكاة دورية قبل وقوع الحوادث.', ku: 'لەسەر بنەمای NIST SP 800-61 ڕاهێنانی پێشوەختە بکەن.' },
    question: { en: 'During an active breach, what happens if a team restores backups BEFORE eradicating the initial vulnerability?', ar: 'أثناء اختراق نشط، ماذا يحدث إذا استعاد الفريق النسخ الاحتياطية قبل معالجة الثغرة الأولية؟', ku: 'لە کاتی هێرشدا، چی ڕوودەدات ئەگەر باکئەپ بگەڕێنیتەوە پێش داخستنی کەلێنەکە؟' },
    options: [
      { en: 'The attacker can re-enter through the exact same unpatched entry point', ar: 'سيتمكن المهاجم من إعادة الاختراق عبر نفس نقطة الدخول', ku: 'هێرشبەر دەتوانێت دووبارە لە هەمان ڕێگەوە بێتە ژوورەوە' },
      { en: 'All passwords double in length', ar: 'يتضاعف طول كلمات المرور', ku: 'وشە نهێنییەکان دوو هێندە دەبن' },
      { en: 'The firewall automatically patches itself', ar: 'يصلح جدار الحماية نفسه تلقائياً', ku: 'فایەروۆڵ خۆی چاک دەکاتەوە' },
    ],
    correctIndex: 0,
    feedback: { en: 'Correct. Eradication must close the entry vector before recovery.', ar: 'صحيح. يجب إغلاق نقطة الدخول خلال مرحلة الاستئصال قبل التعافي.', ku: 'دروستە. پێویستە سەرەتا ڕێگەی هاتنەژوورەوە دابخرێت پێش گەڕاندنەوە.' },
  },
  {
    id: 'threat-intelligence',
    order: 13,
    category: 'operations',
    xp: 70,
    title: { en: 'Threat Intelligence', ar: 'استخبارات التهديدات السيبرانية (Threat Intelligence)', ku: 'هەواڵگری هەڕەشە سایبەرییەکان' },
    subtitle: { en: 'IOCs, TTPs (MITRE ATT&CK), Pyramid of Pain, and avoiding premature attribution.', ar: 'مؤشرات الاختراق (IOCs)، التكتيكات والتقنيات (ATT&CK)، وتجنب الإسناد المتسرع.', ku: 'نیشانەکانی هێرش (IOC)، شێوازەکانی ATT&CK، و دوورکەوتنەوە لە تۆمەتی بێ بەڵگە.' },
    recommendedLabId: 'forensics-lab',
    beginnerSummary: { en: 'Learn how defenders share clues (like malicious hashes and domains) and distinguish facts from guesses.', ar: 'تعلّم كيف يتبادل المدافعون مؤشرات الخطر مع التفريق بين الأدلة والتخمين.', ku: 'فێر ببە بەرگریکاران چۆن نیشانەکانی هێرش هاوبەش دەکەن و ڕاستی لە گومان جیا دەکەنەوە.' },
    beginnerBody: { en: 'An IP address alone can belong to a shared cloud server tomorrow—context and behavior matter more than a single static indicator.', ar: 'عنوان IP وحده قد يتغير غداً؛ السياق والسلوك أهم من مؤشر فردي معزول.', ku: 'ناونیشانی IP بە تەنها دەکرێت سبەی بگۆڕێت؛ ڕەفتاری هێرشبەر گرنگترە.' },
    interSummary: { en: 'Using MITRE ATT&CK TTPs and separating confirmed IOCs from speculative attribution.', ar: 'استخدام مصفوفة MITRE ATT&CK والفصل بين المؤشرات المؤكدة والإسناد غير المثبت.', ku: 'بەکارهێنانی MITRE ATT&CK و جیاکردنەوەی بەڵگەی ڕاستەقینە.' },
    interBody: { en: 'Focus first on blocking attacker TTPs (behaviors like token theft or living-off-the-land scripts) rather than guessing which group is behind an IP.', ar: 'ركّز على رصد التكتيكات (TTPs) أولاً بدلاً من تخمين هوية الجهة المهاجمة.', ku: 'سەرەتا گرنگی بە شێوازی کارکردن (TTPs) بدە نەک خەمڵاندنی ناوی هێرشبەر.' },
    advSummary: { en: 'Diamond Model correlation, Pyramid of Pain prioritization, and intelligence-driven threat hunting.', ar: 'نموذج الماسة، هرم الألم (Pyramid of Pain)، والصيد الاستباقي للتهديدات.', ku: 'مۆدێلی ئەڵماس و ڕاوکردنی هەڕەشە بەپێی هەواڵگری.' },
    advBody: { en: 'Assign confidence levels (Low/Moderate/High) to every intelligence hypothesis and clearly mark gaps in evidence.', ar: 'اربط كل فرضية استخباراتية بمستوى ثقة محدد وبيّن الفجوات في الأدلة.', ku: 'بۆ هەر گریمانەیەک ئاستی دڵنیایی دیاری بکە و کەموکوڕییەکان ڕوون بکەرەوە.' },
    guidance: { en: 'Never state threat-actor attribution without multiple independent corroborating artifacts.', ar: 'لا تنسب هجوماً لجهة محددة دون أدلة متعددة ومستقلة ومتطابقة.', ku: 'هەرگیز بێ بەڵگەی سەربەخۆ و بەهێز هێرش مەخە پاڵ لایەنێک.' },
    question: { en: 'According to the Pyramid of Pain, which indicator is hardest for attackers to change and most valuable to detect?', ar: 'وفق هرم الألم، أي مؤشر يصعب على المهاجم تغييره ويكون الأعلى قيمة للكشف؟', ku: 'بەپێی هەرەمی ئازار، کام نیشانە گۆڕینی بۆ هێرشبەر قورسترینە؟' },
    options: [
      { en: 'TTPs (Tactics, Techniques, and Procedures)', ar: 'التكتيكات والتقنيات والإجراءات (TTPs)', ku: 'شێواز و تەکنیکەکانی هێرش (TTPs)' },
      { en: 'A single file MD5 hash', ar: 'بصمة MD5 لملف واحد', ku: 'تەنها هاشی MD5 ـی فایلێک' },
      { en: 'A disposable IP address', ar: 'عنوان IP مؤقت', ku: 'ناونیشانی IP ـی کاتی' },
    ],
    correctIndex: 0,
    feedback: { en: 'Correct. Attackers can easily rotate hashes and IPs, but changing TTPs is costly.', ar: 'صحيح. تغيير IPs والبصمات سهل، أما تغيير التكتيكات (TTPs) فمكلف للمهاجم.', ku: 'دروستە. گۆڕینی IP و هاش ئاسانە، بەڵام گۆڕینی TTPs بۆ هێرشبەر زۆر سەختە.' },
  },
  {
    id: 'secops-risk',
    order: 14,
    category: 'operations',
    xp: 75,
    title: { en: 'Security Operations & Risk Management', ar: 'عمليات الأمن وإدارة المخاطر', ku: 'کردارە ئاسایشییەکان و بەڕێوەبردنی مەترسی' },
    subtitle: { en: 'Risk = Likelihood × Impact, SOC workflows, SLA triage, and governance.', ar: 'المخاطرة = الاحتمالية × الأثر، مسارات مركز عمليات الأمن (SOC)، والحوكمة.', ku: 'مەترسی = ئەگەر × کاریگەری، کارکردنی SOC، و حوکمڕانی.' },
    recommendedLabId: 'ir-lab',
    beginnerSummary: { en: 'Learn how organizations decide which risks to fix first based on likelihood and business impact.', ar: 'تعلّم كيف تحدد المؤسسات المخاطر ذات الأولوية بناءً على الاحتمالية والأثر.', ku: 'فێر ببە ڕێکخراوەکان چۆن پێشینەی مەترسییەکان دیاری دەکەن.' },
    beginnerBody: { en: 'Security cannot eliminate 100% of risk; teams reduce, transfer, avoid, or knowingly accept residual risk.', ar: 'لا يمكن إلغاء المخاطر بنسبة 100%؛ الفرق تقلل المخاطر أو تنقلها أو تتجنبها أو تقبل المتبقي منها بوعي.', ku: 'مەترسی ١٠٠٪ ناڕوات؛ تیمەکان کەمی دەکەنەوە، دەیگوازنەوە، یان بە ئاگادارییەوە قبوڵی دەکەن.' },
    interSummary: { en: 'SOC Tier 1/2/3 escalation paths, false-positive reduction, and measurable MTTR.', ar: 'مسارات التصعيد في SOC (المستويات 1/2/3)، وتقليل الإنذارات الكاذبة، وزمن الاستجابة (MTTR).', ku: 'ڕێچکەی بەرزکردنەوە لە SOC و کەمکردنەوەی هەڵەی ئاگادارکردنەوە.' },
    interBody: { en: 'Clear escalation runbooks ensure critical alerts reach Incident Response quickly without drowning Tier-3 analysts in noise.', ar: 'أدلة التصعيد الواضحة تضمن وصول التنبيهات الحرجة بسرعة دون إغراق المحللين.', ku: 'ڕێنمایی ڕوون وا دەکات ئاگادارکردنەوە گرنگەکان بە خێرایی بگەنە تیمی وەڵامدانەوە.' },
    advSummary: { en: 'Quantitative risk framing, business impact analysis (BIA), and executive breach communication.', ar: 'تقدير المخاطر الكمي، تحليل أثر الأعمال (BIA)، والتواصل مع الإدارة العليا.', ku: 'شیکردنەوەی کاریگەری کار (BIA) و گەیاندنی مەترسی بە بەڕێوەبەران.' },
    advBody: { en: 'Report risk in business outcomes (downtime, regulatory exposure, customer trust) paired with concrete mitigation cost and timeline.', ar: 'اعرض المخاطر بمفاهيم تأثير الأعمال مع خطة معالجة واضحة التكلفة والزمن.', ku: 'مەترسییەکان بە زمانی کاریگەری کار بخەرە ڕوو لەگەڵ چارەسەر و تێچوو.' },
    guidance: { en: 'Never conceal uncertainty or gaps during executive briefings; separate confirmed facts from working hypotheses.', ar: 'لا تخفِ الفجوات أو عدم اليقين في تقارير القيادة؛ افصل الحقائق المؤكدة عن الفرضيات.', ku: 'لە ڕاپۆرتدا بۆشاییەکان مەشارەوە؛ ڕاستی سەلمێنراو لە گریمانە جیا بکەرەوە.' },
    question: { en: 'If a team cannot immediately patch a legacy vendor appliance, what is the strongest risk-management response?', ar: 'إذا تعذر تحديث جهاز قديم فوراً، ما هو أقوى إجراء لإدارة المخاطر؟', ku: 'ئەگەر ئامێرێکی کۆن دەستبەجێ نوێ نەکرێتەوە، باشترین هەنگاو چییە؟' },
    options: [
      { en: 'Apply compensating controls (network isolation, strict ACLs, heightened monitoring) and schedule replacement', ar: 'تطبيق ضوابط تعويضية (العزل الشبكي، قوائم وصول صارمة، مراقبة مكثفة) وجدولة الاستبدال', ku: 'بەکارهێنانی کۆنترۆڵی جێگرەوە (دابڕینی تۆڕ و چاودێری توند) و دانانی پلانی گۆڕین' },
      { en: 'Ignore it permanently without documentation', ar: 'تجاهله نهائياً دون توثيق', ku: 'پشتگوێخستنی بەبێ تۆمارکردن' },
      { en: 'Expose its admin port publicly', ar: 'فتح منفذ الإدارة للإنترنت', ku: 'کردنەوەی پۆرتی بەڕێوەبردن بۆ ئینتەرنێت' },
    ],
    correctIndex: 0,
    feedback: { en: 'Correct. Compensating controls reduce likelihood and exposure while tracking remediation.', ar: 'صحيح. الضوابط التعويضية تقلل الاحتمالية والانكشاف حتى المعالجة الكاملة.', ku: 'دروستە. کۆنترۆڵی جێگرەوە مەترسییەکە کەم دەکاتەوە تا کاتی چارەسەری تەواو.' },
  },
];

for (const s of EXTRA_TOPIC_SPECS) {
  EDUCATION_TOPICS.push(
    makeTopic(
      s.id,
      s.order,
      s.category,
      s.xp,
      s.title,
      s.subtitle,
      {
        summary: s.beginnerSummary,
        steps: [
          {
            heading: { en: 'Core Concept', ar: 'المفهوم الأساسي', ku: 'چەمکی سەرەکی' },
            body: s.beginnerBody,
          },
        ],
        professionalGuidance: s.guidance,
        check: { question: s.question, options: s.options, correctIndex: s.correctIndex, feedback: s.feedback },
        recommendedLabId: s.recommendedLabId,
      },
      {
        summary: s.interSummary,
        steps: [
          {
            heading: { en: 'Practical Workflow', ar: 'التطبيق العملي', ku: 'شێوازی پراکتیکی' },
            body: s.interBody,
          },
        ],
        professionalGuidance: s.guidance,
        check: { question: s.question, options: s.options, correctIndex: s.correctIndex, feedback: s.feedback },
        recommendedLabId: s.recommendedLabId,
      },
      {
        summary: s.advSummary,
        steps: [
          {
            heading: { en: 'Defensive Engineering & Analysis', ar: 'الهندسة الدفاعية والتحليل المتقدم', ku: 'ئەندازیاری بەرگری و شیکردنەوەی قووڵ' },
            body: s.advBody,
          },
        ],
        professionalGuidance: s.guidance,
        check: { question: s.question, options: s.options, correctIndex: s.correctIndex, feedback: s.feedback },
        recommendedLabId: s.recommendedLabId,
      },
    ),
  );
}
