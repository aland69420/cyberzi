import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Lock, RotateCcw } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { UI_TRANSLATIONS, pickText } from '../i18n/translations';

export const AboutPage: React.FC = () => {
  const { lang } = useApp();

  return (
    <div className="mx-auto max-w-[900px] px-4 sm:px-6 py-10 space-y-6">
      <h1 className="font-display text-3xl sm:text-4xl font-bold text-[var(--text-primary)]">
        {pickText(UI_TRANSLATIONS.nav.about, lang)} Cyberzi
      </h1>
      <div className="surface-card rounded-2xl p-6 sm:p-8 space-y-4 text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
        <p>
          {lang === 'ar'
            ? 'سايبرزي (cyberzi.com) منصة تفاعلية لتعلّم الأمن السيبراني والسلامة الرقمية وتجربة المعارض العامة، تربط بين الأمان الرقمي اليومي والتفكير العملي لعمليات الأمن (SOC).'
            : lang === 'ku'
              ? 'سایبەرزی (cyberzi.com) پلاتفۆرمێکی کارلێکەری فێربوونی ئاسایشی سایبەری و سەلامەتی دیجیتاڵی و پێشانگایە، کە پاراستنی ڕۆژانە و کارکردنی پراکتیکی SOC پێکەوە دەبەستێتەوە.'
              : 'Cyberzi (cyberzi.com) is an interactive cybersecurity learning platform and public exhibition experience built to bridge everyday digital safety and practical Security Operations (SOC) reasoning.'}
        </p>
        <p>
          {lang === 'ar'
            ? 'سواء كنت مبتدئاً تتعلّم كشف التصيد، أو طالباً يتدرّب على تقسيم الشبكات والتحقيق الرقمي في المختبر السيبراني، أو فريقاً يشارك في عملية زيرو، فكل سيناريو مصمم ليكون آمناً وقانونياً ودقيقاً تقنياً.'
            : lang === 'ku'
              ? 'ئەگەر سەرەتایی بیت یان خوێندکارێک کە لە تاقیگەی سایبەریدا ڕاهێنان دەکات، یان تیمێک کە لە ئۆپەراسیۆنی زیرۆدا بەشداری دەکات، هەموو سیناریۆکان سەلامەت و یاسایی و دروستن.'
              : 'Whether you are a beginner learning how to spot phishing, a student practicing network segmentation and digital forensics in Cyber Lab, or an exhibition team collaborating in Operation Zero, every scenario is designed to be legally safe, defensively grounded, and technically accurate.'}
        </p>
        <div className="rounded-xl border border-[var(--border-accent)] bg-[var(--accent-cyan-soft)] p-4 flex items-start gap-3">
          <ShieldCheck className="h-5 w-5 text-[var(--accent-cyan)] shrink-0 mt-0.5" />
          <p className="text-xs sm:text-sm text-[var(--text-primary)]">
            {lang === 'ar'
              ? 'جميع المختبرات والسجلات والمنظمات في عملية زيرو هي محاكاة تعليمية موضّحة بوضوح. أما الرادار السيبراني فيلخص التنبيهات العامة مع روابط المصادر الأصلية.'
              : lang === 'ku'
                ? 'هەموو تاقیگەکان و ئۆپەراسیۆنی زیرۆ هاوشێوەکردنی فێرکارین. ڕاداری سایبەریش پوختەی ڕاپۆرتە فەرمییەکان لەگەڵ بەستەری سەرچاوە دەخاتە ڕوو.'
                : 'All labs, logs, organizations, and Operation Zero case artifacts are clearly labeled simulations. Threat updates in Cyber Radar summarize public advisories with direct links to original sources.'}
          </p>
        </div>
        <div className="pt-2 flex flex-wrap gap-3">
          <Link to="/academy" className="btn-primary rounded-xl px-4 py-2 text-sm">
            {pickText(UI_TRANSLATIONS.nav.academy, lang)}
          </Link>
          <Link to="/operation-zero" className="btn-secondary rounded-xl px-4 py-2 text-sm">
            {pickText(UI_TRANSLATIONS.nav.opZero, lang)}
          </Link>
        </div>
      </div>
    </div>
  );
};

export const PrivacyPage: React.FC = () => {
  const { lang, resetProgress } = useApp();

  return (
    <div className="mx-auto max-w-[900px] px-4 sm:px-6 py-10 space-y-6">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--accent-cyan)]">
        <Lock className="h-4 w-4" />
        {pickText(UI_TRANSLATIONS.nav.privacy, lang)}
      </div>
      <h1 className="font-display text-3xl sm:text-4xl font-bold text-[var(--text-primary)]">
        {lang === 'ar'
          ? 'إشعار الخصوصية وإدارة البيانات في سايبرزي'
          : lang === 'ku'
            ? 'ئاگاداری تایبەتمەندی و بەڕێوەبردنی زانیاری لە سایبەرزی'
            : 'Cyberzi Privacy & Data Handling Notice'}
      </h1>

      <div className="surface-card rounded-2xl p-6 sm:p-8 space-y-5 text-sm text-[var(--text-secondary)] leading-relaxed">
        <section className="space-y-1.5">
          <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
            {lang === 'ar' ? '1. تقليل جمع البيانات' : lang === 'ku' ? '١. کەمترین کۆکردنەوەی زانیاری' : '1. Minimal Data Collection'}
          </h2>
          <p>
            {lang === 'ar'
              ? 'لا تتطلب سايبرزي إنشاء حساب للتعلّم أو المختبرات أو المشاركة في عملية زيرو. لا تُدخل أبداً كلمات مرور حقيقية أو مفاتيح خاصة.'
              : lang === 'ku'
                ? 'سایبەرزی پێویستی بە دروستکردنی هەژمار نییە بۆ فێربوون یان بەشداریکردن. هەرگیز وشەی نهێنی ڕاستەقینە مەنووسە.'
                : 'Cyberzi does not require account registration to learn, run labs, or participate in Operation Zero at an exhibition. Never enter real passwords, private keys, or personal secrets anywhere on this site.'}
          </p>
        </section>

        <section className="space-y-1.5">
          <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
            {lang === 'ar' ? '2. التفضيلات المحلية وتقدم التعلّم' : lang === 'ku' ? '٢. هەڵبژاردە ناوخۆییەکان و پێشکەوتن' : '2. Local Preferences & Learning Progress'}
          </h2>
          <p>
            {lang === 'ar'
              ? 'يتم حفظ اللغة والمظهر الداكن/الفاتح وتقليل الحركة ونقاط XP والشارات محلياً في متصفحك فقط عبر localStorage.'
              : lang === 'ku'
                ? 'زمان، ڕووناکی/تاریکی، کەمکردنەوەی جووڵە، XP و نیشانەکان تەنها لە ناو localStorage ی وێبگەڕەکەتدا هەڵدەگیرێن.'
                : "Your chosen language (EN/AR/KU), theme (dark/light), reduced-motion preference, XP, badges, and completed lesson/lab flags are stored solely in your browser's localStorage."}
          </p>
        </section>

        <section className="space-y-1.5">
          <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
            {lang === 'ar' ? '3. جلسات المعرض في عملية زيرو' : lang === 'ku' ? '٣. دانیشتنەکانی پێشانگای ئۆپەراسیۆنی زیرۆ' : '3. Operation Zero Exhibition Sessions'}
          </h2>
          <p>
            {lang === 'ar'
              ? 'عند الانضمام إلى عملية زيرو، يُحفظ فقط الاسم المستعار والدور المختار والإجابات طوال فترة الجلسة وتُمسح عند إعادة ضبط الجولة من قِبل الميسّر.'
              : lang === 'ku'
                ? 'لە کاتی بەشداریکردن لە ئۆپەراسیۆنی زیرۆ، تەنها نازناو و ڕۆڵ و وەڵامەکان تا کۆتایی خولەکە هەڵدەگیرێن و دواتر دەسڕدرێنەوە.'
                : 'When joining Operation Zero, only your chosen display name or participant code, selected role, and investigation answers are stored for the duration of the active exhibition session. Facilitators can reset and clear session records immediately after each exhibition round.'}
          </p>
        </section>

        <section className="space-y-1.5">
          <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
            {lang === 'ar' ? '4. مسح بيانات التعلّم المحلية' : lang === 'ku' ? '٤. سڕینەوەی زانیاری ناوخۆیی' : '4. Clear Your Local Learning Data'}
          </h2>
          <p>
            {lang === 'ar'
              ? 'يمكنك إعادة ضبط جميع بيانات التقدم المحلية في أي وقت:'
              : lang === 'ku'
                ? 'هەر کاتێک بتەوێت دەتوانیت پێشکەوتنە ناوخۆییەکانت بسڕیتەوە:'
                : 'You can reset all locally saved learning progress and badges at any time:'}
          </p>
          <button
            type="button"
            onClick={resetProgress}
            className="btn-secondary inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs mt-1"
          >
            <RotateCcw className="h-3.5 w-3.5" /> {pickText(UI_TRANSLATIONS.controls.reset, lang)}
          </button>
        </section>
      </div>
    </div>
  );
};
