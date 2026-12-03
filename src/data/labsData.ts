import type { LocalizedText } from '../types';

export interface CyberLabDefinition {
  id: string;
  title: LocalizedText;
  shortDesc: LocalizedText;
  category: 'Cryptography' | 'Web Security' | 'Network' | 'DFIR & SOC' | 'Identity';
  xpReward: number;
  requiredByPrompt: boolean;
}

export const CYBER_LABS: CyberLabDefinition[] = [
  {
    id: 'encryption',
    title: {
      en: 'Encryption & Decryption Lab',
      ar: 'مختبر التشفير وفك التشفير',
      ckb: 'تاقیگەی کۆدکردن و کردنەوە',
    },
    shortDesc: {
      en: 'Compare educational Caesar/XOR ciphers against real WebCrypto AES-GCM and SHA-256 hashing.',
      ar: 'قارن بين الشيفرات التعليمية البسيطة وتشفير AES-GCM الفعلي وتجزئة SHA-256.',
      ckb: 'بەراوردکردنی شفرە سەرەتاییەکان لەگەڵ AES-GCM و هاشی SHA-256.',
    },
    category: 'Cryptography',
    xpReward: 60,
    requiredByPrompt: true,
  },
  {
    id: 'xss',
    title: {
      en: 'XSS Learning Simulator',
      ar: 'محاكي ثغرة XSS',
      ckb: 'هاوشێوەکەری فێربوونی XSS',
    },
    shortDesc: {
      en: 'Inspect unsafe DOM rendering vs. contextual escaping in an isolated virtual preview.',
      ar: 'شاهد الفرق بين العرض غير الآمن والترميز المحمي داخل بيئة محاكاة معزولة.',
      ckb: 'پشکنینی نیشاندانی نائارام و پارێزراو لە ژینگەیەکی دابڕاودا.',
    },
    category: 'Web Security',
    xpReward: 65,
    requiredByPrompt: true,
  },
  {
    id: 'network',
    title: {
      en: 'Network Security Simulator',
      ar: 'محاكي أمن الشبكات',
      ckb: 'هاوشێوەکەری ئاسایشی تۆڕ',
    },
    shortDesc: {
      en: 'Configure firewall rules, VLAN segmentation, and egress filters on an interactive topology.',
      ar: 'اضبط قواعد الجدار الناري وتقسيم الشبكة وتصفية الخروج على مخطط تفاعلي.',
      ckb: 'ڕێکخستنی دیواری ئاگرین و دابەشکردنی تۆڕ لەسەر نەخشەیەکی کارلێککار.',
    },
    category: 'Network',
    xpReward: 70,
    requiredByPrompt: true,
  },
  {
    id: 'forensics',
    title: {
      en: 'Digital Forensics Investigation',
      ar: 'مختبر التحقيق الجنائي الرقمي',
      ckb: 'تاقیگەی لێکۆڵینەوەی فۆرێنزیکس',
    },
    shortDesc: {
      en: 'Filter fictional auth, DNS, web, and process logs to reconstruct a breach timeline.',
      ar: 'افحص سجلات المصادقة وDNS والعمليات الوهمية لإعادة بناء خط زمني لاختراق.',
      ckb: 'پشکنینی تۆمارەکان بۆ دروستکردنەوەی هێڵی کاتی ڕووداو.',
    },
    category: 'DFIR & SOC',
    xpReward: 75,
    requiredByPrompt: true,
  },
  {
    id: 'incident-response',
    title: {
      en: 'Incident Response Simulator',
      ar: 'محاكي الاستجابة للحوادث',
      ckb: 'هاوشێوەکەری وەڵامدانەوەی ڕووداو',
    },
    shortDesc: {
      en: 'Triage, contain, investigate, eradicate, recover, and document with live consequence scoring.',
      ar: 'نفّذ مراحل الفرز والاحتواء والتحقيق والاستئصال والتعافي وشاهد أثر قراراتك.',
      ckb: 'قۆناغەکانی سنووردارکردن، لێکۆڵینەوە، بنەبڕکردن، و چاکبوونەوە جێبەجێ بکە.',
    },
    category: 'DFIR & SOC',
    xpReward: 75,
    requiredByPrompt: true,
  },
  {
    id: 'phishing',
    title: {
      en: 'Phishing Detection Lab',
      ar: 'مختبر كشف التصيد',
      ckb: 'تاقیگەی ناسینەوەی فیشینگ',
    },
    shortDesc: {
      en: 'Inspect email headers, SPF/DKIM/DMARC flags, lookalike URLs, and suspicious pretexts.',
      ar: 'افحص ترويسة البريد وسجلات SPF/DKIM/DMARC والروابط المزيفة.',
      ckb: 'پشکنینی سەرپەڕەی ئیمەیڵ و بەستەرە ساختەکان.',
    },
    category: 'Identity',
    xpReward: 55,
    requiredByPrompt: false,
  },
  {
    id: 'sqli',
    title: {
      en: 'SQL Injection Learning Simulator',
      ar: 'محاكي حقن SQL',
      ckb: 'هاوشێوەکەری فێربوونی SQL Injection',
    },
    shortDesc: {
      en: 'Compare string-concatenated vs. parameterized queries safely on an isolated mock table.',
      ar: 'قارن بين دمج النصوص والاستعلامات المحمية على جدول بيانات تجريبي معزول.',
      ckb: 'بەراوردکردنی کۆدی نائارام و Parameterized Query لەسەر خشتەیەکی دابڕاو.',
    },
    category: 'Web Security',
    xpReward: 65,
    requiredByPrompt: false,
  },
  {
    id: 'password',
    title: {
      en: 'Password Security & Auth Lab',
      ar: 'مختبر أمان كلمات المرور والمصادقة',
      ckb: 'تاقیگەی ئاسایشی وشەی نهێنی',
    },
    shortDesc: {
      en: 'Analyze sample password entropy locally (never real passwords) and compare MFA models.',
      ar: 'حلل قوة أمثلة كلمات مرور محلياً دون إرسال أي بيانات وقارن أنواع MFA.',
      ckb: 'شیکردنەوەی هێزی نموونەی وشەی نهێنی بە خۆجێیی و بەراوردکردنی MFA.',
    },
    category: 'Identity',
    xpReward: 50,
    requiredByPrompt: false,
  },
];
