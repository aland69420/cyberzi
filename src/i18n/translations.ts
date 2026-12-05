import type { Language, LocalizedText } from '../types/core';

export function pickText(text: LocalizedText, lang: Language): string {
  return text[lang] || text.en;
}

export const UI_TRANSLATIONS = {
  nav: {
    home: { en: 'Home', ar: 'الرئيسية', ku: 'سەرەکی' },
    explore: { en: 'Explore', ar: 'استكشف', ku: 'گەڕان' },
    academy: { en: 'Cyber Academy', ar: 'أكاديمية سايبر', ku: 'ئەکادیمیای سایبەر' },
    lab: { en: 'Cyber Lab', ar: 'المختبر السيبراني', ku: 'تاقیگەی سایبەری' },
    radar: { en: 'Cyber Radar', ar: 'الرادار السيبراني', ku: 'ڕاداری سایبەری' },
    opZero: { en: 'Operation Zero', ar: 'عملية زيرو', ku: 'ئۆپەراسیۆنی زیرۆ' },
    challenges: { en: 'CyberZi Challenges', ar: 'تحديات سايبرزي', ku: 'چالێنجەکانی سایبەرزی' },
    securityScore: { en: 'Digital Security Score', ar: 'مؤشر الأمان الرقمي', ku: 'نمرەی ئاسایشی دیجیتاڵی' },
    safetyGuide: { en: 'Iraq & Kurdistan Guide', ar: 'دليل العراق وكوردستان', ku: 'ڕێبەری عێراق و کوردستان' },
    about: { en: 'About CyberZi', ar: 'عن سايبرزي', ku: 'دەربارەی سایبەرزی' },
    privacy: { en: 'Privacy', ar: 'الخصوصية', ku: 'تایبەتمەندی' },
    account: { en: 'Account', ar: 'الحساب', ku: 'هەژمار' },
  },
  controls: {
    language: { en: 'Language', ar: 'اللغة', ku: 'زمان' },
    themeDark: { en: 'Dark mode', ar: 'الوضع الداكن', ku: 'دۆخی تاریک' },
    themeLight: { en: 'Light mode', ar: 'الوضع الفاتح', ku: 'دۆخی ڕووناک' },
    reducedMotion: { en: 'Reduced Motion', ar: 'تقليل الحركة', ku: 'کەمکردنەوەی جووڵە' },
    menu: { en: 'Menu', ar: 'القائمة', ku: 'مینیو' },
    close: { en: 'Close', ar: 'إغلاق', ku: 'داخستن' },
    back: { en: 'Back', ar: 'رجوع', ku: 'گەڕانەوە' },
    next: { en: 'Next', ar: 'التالي', ku: 'دواتر' },
    submit: { en: 'Submit', ar: 'إرسال', ku: 'ناردن' },
    reset: { en: 'Reset', ar: 'إعادة ضبط', ku: 'ڕێکخستنەوە' },
    xp: { en: 'XP', ar: 'نقطة خبرة', ku: 'خاڵ' },
  },
  levels: {
    beginner: {
      title: { en: 'Beginner', ar: 'مبتدئ', ku: 'سەرەتایی' },
      desc: {
        en: 'Clear foundations, plain-language concepts, guided hints, and step-by-step practice.',
        ar: 'أساسيات واضحة، مفاهيم بلغة مبسطة، تلميحات إرشادية، وتدريب خطوة بخطوة.',
        ku: 'بنەما سەرەکییەکان، چەمکەکان بە زمانی سادە، ئاماژەی ڕێنمایی، و ڕاهێنانی هەنگاو بە هەنگاو.',
      },
    },
    intermediate: {
      title: { en: 'Intermediate', ar: 'متوسط', ku: 'ناوەندی' },
      desc: {
        en: 'Practical security workflows, realistic trade-offs, reduced hints, and log analysis.',
        ar: 'مسارات عمل أمنية عملية، موازنات واقعية، تلميحات أقل، وتحليل السجلات.',
        ku: 'کارامەیی پراکتیکی ئاسایش، بڕیاری ڕاستەقینە، ئاماژەی کەمتر، و شیکردنەوەی لۆگەکان.',
      },
    },
    advanced: {
      title: { en: 'Advanced', ar: 'متقدم', ku: 'پێشکەوتوو' },
      desc: {
        en: 'Defensive engineering, technical reasoning, unguided evidence, and secure coding.',
        ar: 'هندسة دفاعية، تحليل تقني معمق، أدلة غير موجهة، وبرمجة آمنة.',
        ku: 'ئەندازیاری بەرگری، لێکدانەوەی تەکنیکی قووڵ، بەڵگەی بێ ڕێنمایی، و کۆدنووسی سەلامەت.',
      },
    },
  },
  home: {
    eyebrow: {
      en: 'INTERACTIVE CYBERSECURITY & DIGITAL SAFETY PLATFORM',
      ar: 'منصة تفاعلية للأمن السيبراني والسلامة الرقمية',
      ku: 'پلاتفۆرمی کارلێکەری ئاسایشی سایبەری و سەلامەتی دیجیتاڵی',
    },
    headlineLine1: {
      en: 'DEFEND WHAT MATTERS.',
      ar: 'احمِ ما يهمك.',
      ku: 'ئەوەی گرنگە بیپارێزە.',
    },
    headlineLine2: {
      en: 'UNDERSTAND THE DIGITAL WORLD.',
      ar: 'افهم العالم الرقمي.',
      ku: 'لە جیهانی دیجیتاڵی تێبگە.',
    },
    subheadline: {
      en: 'Explore cybersecurity, experience realistic scenarios, and develop the skills to protect the digital world.',
      ar: 'استكشف الأمن السيبراني، اختبر سيناريوهات واقعية، وطوّر مهاراتك لحماية العالم الرقمي.',
      ku: 'ئاسایشی سایبەری بناسە، سیناریۆی ڕاستەقینە تاقی بکەرەوە، و تواناکانت بۆ پاراستنی جیهانی دیجیتاڵی گەشە پێ بدە.',
    },
    ctaExplore: { en: 'Explore CyberZi', ar: 'استكشف سايبرزي', ku: 'سایبەرزی بگەڕێ' },
    ctaOpZero: { en: 'Start Operation Zero', ar: 'ابدأ عملية زيرو', ku: 'ئۆپەراسیۆنی زیرۆ دەستپێبکە' },
    ctaIntegrity: { en: 'Try Cyber Integrity', ar: 'جرّب فاحص النزاهة', ku: 'پشکنەری SHA-256 تاقی بکەرەوە' },
    pillarsTitle: {
      en: 'Explore CyberZi Experiences',
      ar: 'استكشف تجارب سايبرزي',
      ku: 'تایبەتمەندییەکانی سایبەرزی بگەڕێ',
    },
    pillarsSubtitle: {
      en: 'Three core pillars combining structured theory, hands-on simulations, and sourced threat intelligence.',
      ar: 'ثلاث تجارب رئيسية تجمع بين التعلّم النظري المنظم، المختبرات العملية، ومعلومات التهديدات الموثقة.',
      ku: 'سێ پایەی سەرەکی کە تیۆری ڕێکخراو، تاقیگەی پراکتیکی، و هەواڵگری هەڕەشە پێکەوە دەبەستنەوە.',
    },
    opZeroFeaturedBadge: {
      en: 'EXHIBITION FLAGSHIP · INDIVIDUAL CASE INVESTIGATION',
      ar: 'تجربة المعرض الرئيسية · تحقيق فردي قائم على الأدوار',
      ku: 'تایبەتمەندی سەرەکی پێشانگا · لێکۆڵینەوەی تاکەکەسی',
    },
    opZeroDesc: {
      en: 'Step into Case 001: The Silent Breach. Choose one of four cybersecurity specialist roles, select your difficulty level, navigate 7 sequential evidence-based decisions, and receive an individual role-aware evaluation.',
      ar: 'ادخل في القضية 001: الاختراق الصامت. اختر واحداً من أربعة أدوار أمنية متخصصة ومستوى الصعوبة، وتابع 7 مراحل متسلسلة للحصول على تقييم فردي دقيق.',
      ku: 'بچۆ ناو کەیسی 001: دزەکردنی بێدەنگ. یەکێک لە چوار ڕۆڵە پسپۆڕەکان و ئاستی سەختی هەڵبژێرە و ٧ قۆناغی لێکۆڵینەوە تەواو بکە.',
    },
    joinOpZero: { en: 'Start Operation Zero', ar: 'ابدأ عملية زيرو', ku: 'دەست بە ئۆپەراسیۆنی زیرۆ بکە' },
    facilitatorConsole: { en: 'Facilitator Dashboard', ar: 'لوحة الميسّر', ku: 'پانێڵی ڕێکخەر' },
    challengePreviewTitle: { en: 'CyberZi Challenges & Digital Security Score', ar: 'تحديات سايبرزي ومؤشر الأمان الرقمي', ku: 'چالێنجەکانی سایبەرزی و نمرەی ئاسایش' },
    challengePreviewDesc: {
      en: 'Sharpen your instincts with standalone 2-minute drills or complete the personal Digital Security Score assessment without entering any real passwords.',
      ar: 'اصقل بديهتك الأمنية عبر تحديات قصيرة مستقلة أو قيّم عاداتك الرقمية دون إدخال أي كلمات مرور حقيقية.',
      ku: 'توانای دۆزینەوەت تاقی بکەرەوە بە چالێنجی کورت یان نمرەی ئاسایشی دیجیتاڵیت هەڵبسەنگێنە بەبێ نووسینی وشەی نهێنی ڕاستەقینە.',
    },
    takeScoreTest: { en: 'Check Digital Security Score', ar: 'افحص مؤشر أمانك الرقمي', ku: 'نمرەی ئاسایشی دیجیتاڵیت بپشکنە' },
    missionTitle: { en: 'About CyberZi — Built for Learners & Defenders', ar: 'عن سايبرزي — للمتعلّمين والمدافعين', ku: 'دەربارەی سایبەرزی — بۆ فێرخوازان و بەرگریکاران' },
    missionBody: {
      en: 'CyberZi bridges everyday digital safety and practical Security Operations (SOC). Every lab is isolated, legal, and defensive—designed to build real reasoning rather than hype.',
      ar: 'تربط سايبرزي بين السلامة الرقمية اليومية وعمليات الأمن السيبراني (SOC). جميع المختبرات معزولة وقانونية ودفاعية، مصممة لبناء التفكير الأمني الحقيقي.',
      ku: 'سایبەرزی سەلامەتی دیجیتاڵی ڕۆژانە و کردارە ئاسایشییەکان (SOC) پێکەوە دەبەستێتەوە. هەموو تاقیگەکان دابڕاو و یاسایی و بەرگریکارانەن.',
    },
    regionalCardTitle: {
      en: 'Digital Safety in Iraq & Kurdistan Region',
      ar: 'السلامة الرقمية في العراق وإقليم كوردستان',
      ku: 'سەلامەتی دیجیتاڵی لە عێراق و هەرێمی کوردستان',
    },
    regionalCardDesc: {
      en: 'Practical guidance on social media accounts, messaging-app security, impersonation scams, mobile privacy, and safer digital payments.',
      ar: 'إرشادات عملية لحماية حسابات التواصل وتطبيقات المراسلة، كشف الانتحال، خصوصية الهاتف، وأمان المدفوعات الرقمية.',
      ku: 'ڕێنمایی پراکتیکی بۆ پاراستنی هەژمار و ئەپی پەیوەندی، ناسینەوەی فێڵ، تایبەتمەندی مۆبایل، و پارەدانی سەلامەت.',
    },
  },
  footer: {
    tagline: {
      en: 'Credible cybersecurity education, safe browser labs, threat intelligence, and individual case investigations.',
      ar: 'تعليم موثوق للأمن السيبراني، مختبرات متصفح آمنة، وتحقيقات حالات فردية واقعية.',
      ku: 'فێرکاری باوەڕپێکراوی ئاسایشی سایبەری، تاقیگەی سەلامەتی وێبگەڕ، و لێکۆڵینەوەی تاکەکەسی.',
    },
    disclaimer: {
      en: 'All labs and Operation Zero scenarios are simulated for defensive education only.',
      ar: 'جميع المختبرات وسيناريوهات عملية زيرو محاكاة تعليمية دفاعية فقط.',
      ku: 'هەموو تاقیگەکان و سیناریۆکانی ئۆپەراسیۆنی زیرۆ تەنها هاوشێوەکردنی فێرکاری و بەرگریین.',
    },
    contactPlaceholder: {
      en: 'University Project · Zina Qasim & Hajar Abdulwahid · cyberzi.com',
      ar: 'مشروع جامعي · زينة قاسم وهاجر عبد الواحد · cyberzi.com',
      ku: 'پڕۆژەی زانکۆیی · زینە قاسم و هاجەر عەبدولواحید · cyberzi.com',
    },
  },
} as const;
