import type { LocalizedText } from '../types/core';

export interface LabDefinition {
  id: string;
  xp: number;
  category: 'required' | 'recommended';
  title: LocalizedText;
  summary: LocalizedText;
  instructions: LocalizedText;
  safetyNote: LocalizedText;
}

export const CYBER_LABS: LabDefinition[] = [
  {
    id: 'encryption-lab',
    xp: 70,
    category: 'required',
    title: { en: 'Encryption & Decryption Lab', ar: 'مختبر التشفير وفك التشفير', ku: 'تاقیگەی کۆدکردن و کردنەوە' },
    summary: {
      en: 'Experiment with Caesar, Base64 encoding, and modern AES-256-GCM authenticated encryption.',
      ar: 'جرّب شيفرة قيصر وترميز Base64 والتشفير الحديث AES-256-GCM مباشرة في المتصفح.',
      ku: 'شفرەی قەیسەر، Base64، و کۆدکردنی سەردەمی AES-256-GCM لە وێبگەڕدا تاقی بکەرەوە.',
    },
    instructions: {
      en: 'Step 1: Compare Caesar & Base64 outputs. Step 2: Run AES-256-GCM encryption and verify tag decryption with the matching passphrase.',
      ar: 'الخطوة 1: قارن مخرجات شيفرة قيصر وBase64. الخطوة 2: نفّذ تشفير AES-256-GCM وتحقق من فك التشفير بنفس العبارة السرية.',
      ku: 'هەنگاوی ١: دەرچوونی قەیسەر و Base64 بەراورد بکە. هەنگاوی ٢: کۆدکردنی AES-256-GCM ئەنجام بدە و بە هەمان وشە بیکەرەوە.',
    },
    safetyNote: {
      en: 'Educational browser demonstration using Web Crypto API; Caesar and Base64 are shown to illustrate why legacy/encoding methods are insecure.',
      ar: 'محاكاة تعليمية في المتصفح؛ تُعرض شيفرة قيصر وBase64 لتوضيح عدم ملاءمتها للحماية الحديثة.',
      ku: 'نیشاندانی فێرکاری لە وێبگەڕ؛ قەیسەر و Base64 بۆ ئەوە پیشان دەدرێن کە بزانرێت بۆ پاراستن نابن.',
    },
  },
  {
    id: 'xss-lab',
    xp: 75,
    category: 'required',
    title: { en: 'XSS Learning Simulator', ar: 'محاكي ثغرات XSS الدفاعي', ku: 'هاوشێوەکەری فێرکاری XSS' },
    summary: {
      en: 'Compare unsafe HTML injection against safely encoded output in an isolated sandbox.',
      ar: 'قارن بين معالجة المدخلات غير الآمنة والمخرجات المرمزة بأمان داخل بيئة معزولة.',
      ku: 'بەراورد بکە لە نێوان دانانی نائارامی HTML و دەرچوونی کۆدکراوی سەلامەت لە ساندبۆکسدا.',
    },
    instructions: {
      en: 'Switch between Vulnerable Sink and Safe Sink (`textContent`), test a sample payload, and verify the safe code fix.',
      ar: 'بدّل بين الوضع المصاب والوضع الآمن (`textContent`)، اختبر مدخلاً تجريبياً، ثم تحقق من إصلاح الشيفرة.',
      ku: 'لە نێوان دۆخی لاواز و سەلامەت (`textContent`) بگۆڕە، نموونەیەک تاقی بکەرەوە، و چاکسازی کۆدەکە بپشکنە.',
    },
    safetyNote: {
      en: 'Isolated simulated preview only — submitted payloads never execute against external sites or parent app storage.',
      ar: 'بيئة محاكاة معزولة تماماً — المدخلات لا تُنفذ أبداً ضد مواقع حقيقية.',
      ku: 'تەنها هاوشێوەیەکی دابڕاوە — هەرگیز لە دژی ماڵپەڕە ڕاستەقینەکان کار ناکات.',
    },
  },
  {
    id: 'network-lab',
    xp: 75,
    category: 'required',
    title: { en: 'Network Security Simulator', ar: 'محاكي أمن الشبكات', ku: 'هاوشێوەکەری ئاسایشی تۆڕ' },
    summary: {
      en: 'Configure firewall policies, DMZ isolation, and egress filtering on an interactive topology.',
      ar: 'اضبط قواعد جدار الحماية وعزل DMZ وتصفية الخروج على مخطط شبكي تفاعلي.',
      ku: 'یاساکانی فایەروۆڵ، دابڕینی DMZ، و کۆنترۆڵی دەرچوون لەسەر تۆپۆلۆژیایەکی کارلێکەر ڕێکبخە.',
    },
    instructions: {
      en: 'Enable the three defensive controls (DB Port ACL, VLAN Isolation, Egress Deny) and run the Simulated Traffic Audit.',
      ar: 'فعّل الضوابط الدفاعية الثلاثة (تقييد منفذ قاعدة البيانات، عزل VLAN، منع الخروج غير المصرح به) ثم شغّل فحص الحركة.',
      ku: 'هەر سێ کۆنترۆڵی بەرگری چالاک بکە و پشکنینی هاوشێوەکراوی ترافیک بەکاربخە.',
    },
    safetyNote: {
      en: 'Simulated virtual packet tracer — no real network scanning or external traffic is generated.',
      ar: 'مخطط حزم افتراضي محاكى — لا يرسل أي فحص أو اتصال لشبكات حقيقية.',
      ku: 'نەخشەی پاکێتی خەیاڵییە — هیچ پشکنینێکی ڕاستەقینە ئەنجام نادات.',
    },
  },
  {
    id: 'forensics-lab',
    xp: 80,
    category: 'required',
    title: { en: 'Digital Forensics Investigation', ar: 'مختبر التحقيق الجنائي الرقمي', ku: 'تاقیگەی لێکۆڵینەوەی دیجیتاڵی' },
    summary: {
      en: 'Inspect fictional authentication, proxy, and process logs to reconstruct a breach timeline.',
      ar: 'افحص سجلات الدخول والبروكسي والعمليات الخيالية لإعادة بناء الخط الزمني للاختراق.',
      ku: 'لۆگی چوونەژوورەوە و پڕۆکسی و پڕۆسە خەیاڵییەکان بپشکنە بۆ دۆزینەوەی کاتبەندی هێرشەکە.',
    },
    instructions: {
      en: 'Filter the log table, flag the 3 malicious Indicators of Compromise (IOCs), and submit the timeline conclusion.',
      ar: 'صفِّ جدول السجلات، علّم المؤشرات الخبيثة الثلاثة (IOCs)، ثم اختر الاستنتاج الزمني الصحيح.',
      ku: 'خشتەی لۆگەکان بپاڵێوە، ٣ نیشانەی مەترسیدار دیاری بکە، و دەرەنجامی کاتبەندی بنێرە.',
    },
    safetyNote: {
      en: 'Fictional forensic evidence dataset generated strictly for defensive investigation training.',
      ar: 'مجموعة أدلة خيالية مصممة حصراً للتدريب على التحقيق الرقمي.',
      ku: 'داتای بەڵگەی خەیاڵییە تەنها بۆ ڕاهێنانی لێکۆڵینەوە.',
    },
  },
  {
    id: 'ir-lab',
    xp: 80,
    category: 'required',
    title: { en: 'Incident Response Simulator', ar: 'محاكي الاستجابة للحوادث', ku: 'هاوشێوەکەری وەڵامدانەوەی ڕووداو' },
    summary: {
      en: 'Triage, contain, investigate, eradicate, recover, and document a simulated security alert.',
      ar: 'افرز التنبيه واحتوه وحقق فيه واستأصل السبب وتعافَ ووثّق الحادثة عبر مراحل الاستجابة.',
      ku: 'پۆلێنکردن، سنووردارکردن، لێکۆڵینەوە، پاککردنەوە، گەڕاندنەوە، و تۆمارکردنی ڕووداوێک.',
    },
    instructions: {
      en: 'Make a defensive decision across all 4 NIST Incident Response stages and review operational consequences.',
      ar: 'اتخذ قراراً دفاعياً عبر مراحل الاستجابة الأربع وراجع العواقب التشغيلية لكل خطوة.',
      ku: 'بڕیاری بەرگری بدە لە هەر ٤ قۆناغەکەی وەڵامدانەوەدا و ئەنجامەکان ببینە.',
    },
    safetyNote: {
      en: 'Simulated SOC decision exercise with realistic operational trade-offs.',
      ar: 'تمرين محاكاة لعمليات الأمن بموازنات تشغيلية واقعية.',
      ku: 'ڕاهێنانی هاوشێوەی بڕیاردانی SOC بە ئەنجامی ڕاستەقینە.',
    },
  },
  {
    id: 'phishing-lab',
    xp: 65,
    category: 'recommended',
    title: { en: 'Phishing Detection Lab', ar: 'مختبر كشف التصيد الاحتيالي', ku: 'تاقیگەی ناسینەوەی فیشینگ' },
    summary: {
      en: 'Inspect sample email headers, Reply-To spoofing, and deceptive lookalike URLs safely.',
      ar: 'افحص ترويسات البريد وانتحال الرد والروابط المخادعة في أمثلة آمنة.',
      ku: 'هێدەری ئیمەیڵەکان و ناونیشانی Reply-To و لینکە ساختەکان بپشکنە.',
    },
    instructions: {
      en: 'Review From, Reply-To, Subject, and URL previews across all 3 samples and classify each as phishing or legitimate.',
      ar: 'افحص خانات المرسل والرد والعنوان والرابط في العينات الثلاث وصنّف كلاً منها كتصيد أو سليم.',
      ku: 'هەر ٣ نموونەکە بپشکنە و هەریەکێکیان وەک فیشینگ یان ڕاستەقینە پۆلێن بکە.',
    },
    safetyNote: {
      en: 'Static offline samples — links are non-clickable previews that never open external sites.',
      ar: 'عينات غير متصلة — الروابط للعرض فقط ولا تفتح مواقع خارجية.',
      ku: 'نموونەی ئۆفلاینن — لینکەکان تەنها بۆ بینینن و ناچنە دەرەوە.',
    },
  },
  {
    id: 'sqli-lab',
    xp: 75,
    category: 'recommended',
    title: { en: 'SQL Injection Learning Simulator', ar: 'محاكي ثغرات حقن SQL', ku: 'هاوشێوەکەری فێرکاری SQL Injection' },
    summary: {
      en: 'See why string-concatenated queries break and practice writing safe parameterized queries.',
      ar: 'اكتشف سبب فشل دمج النصوص في SQL وتدرّب على الاستعلامات المعلمية الآمنة.',
      ku: 'ببینە بۆچی تێکەڵکردنی دەق لە SQL دا مەترسیدارە و ڕاهێنان لەسەر داواکاری پارامیتەرکراو بکە.',
    },
    instructions: {
      en: 'Compare Unsafe String Concatenation against Safe Parameterized Query, then test your parameterized SQL fix below.',
      ar: 'قارن بين دمج النصوص غير الآمن والاستعلام المعلمي الآمن، ثم اختبر إصلاح الاستعلام أدناه.',
      ku: 'بەراورد بکە لە نێوان تێکەڵکردنی نائارام و داواکاری پارامیتەرکراودا، و چاکسازی کۆدەکە تاقی بکەرەوە.',
    },
    safetyNote: {
      en: 'Client-side toy mock table only — no real database or server SQL engine is queried.',
      ar: 'محاكاة جدول محلي في المتصفح فقط دون أي قاعدة بيانات حقيقية.',
      ku: 'تەنها خشتەیەکی خەیاڵییە لە وێبگەڕدا و هیچ داتابەیسێکی ڕاستەقینە بەکارنایەت.',
    },
  },
  {
    id: 'password-lab',
    xp: 60,
    category: 'recommended',
    title: { en: 'Password Security Lab', ar: 'مختبر أمان كلمات المرور والمصادقة', ku: 'تاقیگەی ئاسایشی وشەی نهێنی' },
    summary: {
      en: 'Analyze synthetic passphrase entropy, crack-resistance intuition, password managers, and MFA.',
      ar: 'حلّل قوة العبارات السرية التجريبية، ومفهوم الإنتروبيا، وأهمية مدير كلمات المرور وMFA.',
      ku: 'بەهێزی ڕستەی نهێنی نموونەیی، ئینترۆپی، بەڕێوەبەری وشەی نهێنی، و MFA تاقی بکەرەوە.',
    },
    instructions: {
      en: 'Compare short passwords against random multi-word passphrases using fictional inputs only.',
      ar: 'قارن كلمات المرور القصيرة بالعبارات الطويلة العشوائية باستخدام أمثلة تجريبية فقط.',
      ku: 'وشەی نهێنی کورت لەگەڵ ڕستەی درێژی هەڕەمەکی بەراورد بکە بە نموونەی خەیاڵی.',
    },
    safetyNote: {
      en: 'Runs 100% locally in memory and never transmits input. Use only fictional test phrases — never enter real passwords.',
      ar: 'يعمل محلياً بالكامل ولا يرسل أي مدخلات. استخدم أمثلة وهمية فقط ولا تدخل كلمة مرورك الحقيقية.',
      ku: '١٠٠٪ لە ناوخۆدا کار دەکات و هیچ شتێک نانێرێت. تەنها نموونەی خەیاڵی بنووسە.',
    },
  },
];
