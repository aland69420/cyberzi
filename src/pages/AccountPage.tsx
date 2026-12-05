import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { User, LogOut, Award, BookOpen, FlaskConical, Zap, ShieldCheck, Lock } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { EDUCATION_TOPICS, BADGE_DEFINITIONS } from '../data/educationData';
import { CYBER_LABS } from '../data/labsCatalog';
import { CYBERZI_CHALLENGES } from '../data/challengesAndScoreData';
import { UI_TRANSLATIONS, pickText } from '../i18n/translations';

export const AccountPage: React.FC = () => {
  const { lang, progress, accountUser, registerAccount, loginAccount, logoutAccount, resetProgress } = useApp();
  const t = (en: string, ar: string, ku: string) => (lang === 'ar' ? ar : lang === 'ku' ? ku : en);
  const [tab, setTab] = useState<'login' | 'register'>('login');
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setBusy(true);
    try {
      if (tab === 'register') {
        await registerAccount(username.trim(), displayName.trim(), password);
      } else {
        await loginAccount(username.trim(), password);
      }
      setPassword('');
    } catch (err: any) {
      if (err instanceof TypeError || /fetch|network/i.test(String(err?.message))) {
        setErrorMsg(
          lang === 'ar'
            ? 'خادم الحسابات غير متصل في وضع المعاينة الثابتة. يتم حفظ تقدمك محلياً في المتصفح.'
            : lang === 'ku'
              ? 'سێرڤەری هەژمار بەردەست نییە. پێشکەوتنت لە ناو وێبگەڕدا هەڵدەگیرێت.'
              : 'Account sync server is unavailable in static-only preview. Your learning progress continues saving locally in this browser.',
        );
      } else {
        setErrorMsg(err?.message || 'Authentication failed');
      }
    } finally {
      setBusy(false);
    }
  };

  const nextTopics = EDUCATION_TOPICS.filter((t) => !progress.completedLessons.includes(t.id)).slice(0, 3);

  return (
    <div className="mx-auto max-w-[1040px] px-4 sm:px-6 py-10 space-y-8">
      <div className="space-y-2 max-w-2xl">
        <span className="inline-flex items-center gap-2 rounded-full border border-[var(--border-accent)] bg-[var(--accent-cyan-soft)] px-3 py-1 text-xs font-semibold text-[var(--accent-cyan)]">
          <User className="h-3.5 w-3.5" aria-hidden="true" />
          {pickText(UI_TRANSLATIONS.nav.account, lang)}
        </span>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[var(--text-primary)]">
          {lang === 'ar'
            ? 'الحساب الاختياري وتقدّم التعلّم'
            : lang === 'ku'
              ? 'هەژماری هەڵبژاردەیی و پێشکەوتنی فێربوون'
              : 'Optional Account & Personal Learning Progress'}
        </h1>
        <p className="text-sm text-[var(--text-muted)] leading-relaxed">
          {lang === 'ar'
            ? 'يمكنك استخدام كل تجارب سايبرزي دون حساب. سجّل الدخول اختيارياً لحفظ تقدمك عبر الجلسات.'
            : lang === 'ku'
              ? 'دەتوانیت هەموو تایبەتمەندییەکانی سایبەرزی بەبێ هەژمار بەکاربهێنیت، یان هەژمارێک دروست بکەیت بۆ هەڵگرتنی پێشکەوتنت.'
              : 'All CyberZi courses, labs, challenges, and Operation Zero work without registration. Sign in optionally to sync your Academy, Lab, Challenge, and Security Score progress.'}
        </p>
      </div>

      {/* Progress Overview */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="surface-card rounded-2xl p-5 space-y-1">
          <div className="text-xs text-[var(--text-muted)] flex items-center gap-1.5">
            <Award className="h-3.5 w-3.5 text-[var(--accent-cyan)]" /> {t('Total XP', 'مجموع النقاط', 'کۆی خاڵەکان (XP)')}
          </div>
          <div className="font-display text-2xl font-bold text-[var(--accent-cyan)]">{progress.xp}</div>
        </div>
        <div className="surface-card rounded-2xl p-5 space-y-1">
          <div className="text-xs text-[var(--text-muted)] flex items-center gap-1.5">
            <BookOpen className="h-3.5 w-3.5 text-[var(--accent-cyan)]" /> {pickText(UI_TRANSLATIONS.nav.academy, lang)}
          </div>
          <div className="font-display text-2xl font-bold text-[var(--text-primary)]">
            {progress.completedLessons.length} / {EDUCATION_TOPICS.length}
          </div>
        </div>
        <div className="surface-card rounded-2xl p-5 space-y-1">
          <div className="text-xs text-[var(--text-muted)] flex items-center gap-1.5">
            <FlaskConical className="h-3.5 w-3.5 text-[var(--accent-violet)]" /> {pickText(UI_TRANSLATIONS.nav.lab, lang)}
          </div>
          <div className="font-display text-2xl font-bold text-[var(--text-primary)]">
            {progress.completedLabs.length} / {CYBER_LABS.length}
          </div>
        </div>
        <div className="surface-card rounded-2xl p-5 space-y-1">
          <div className="text-xs text-[var(--text-muted)] flex items-center gap-1.5">
            <Zap className="h-3.5 w-3.5 text-[var(--accent-cyan)]" /> {pickText(UI_TRANSLATIONS.nav.challenges, lang)}
          </div>
          <div className="font-display text-2xl font-bold text-[var(--text-primary)]">
            {progress.completedChallenges.length} / {CYBERZI_CHALLENGES.length}
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        {/* Account Auth Card */}
        <div className="lg:col-span-2 surface-card rounded-2xl p-6 space-y-5">
          {accountUser ? (
            <div className="space-y-4">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--accent-cyan-soft)] text-[var(--accent-cyan)]">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-[var(--status-success)]">
                  {t('Signed In · Progress Synced', 'مسجل الدخول · التقدم متزامن', 'چوویتەژوورەوە · پێشکەوتن هاوکاتە')}
                </div>
                <h2 className="font-display text-xl font-bold text-[var(--text-primary)] mt-1">
                  {accountUser.displayName}
                </h2>
                <div className="text-xs font-mono text-[var(--text-muted)]">@{accountUser.username}</div>
              </div>
              <button
                type="button"
                onClick={logoutAccount}
                className="btn-secondary w-full inline-flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs"
              >
                <LogOut className="h-3.5 w-3.5" /> {t('Sign Out', 'تسجيل الخروج', 'چوونەدەرەوە')}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="flex rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-1">
                <button
                  type="button"
                  onClick={() => {
                    setTab('login');
                    setErrorMsg('');
                  }}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    tab === 'login' ? 'bg-[var(--accent-cyan)] text-[#06101f]' : 'text-[var(--text-muted)]'
                  }`}
                >
                  {t('Sign In', 'تسجيل الدخول', 'چوونەژوورەوە')}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTab('register');
                    setErrorMsg('');
                  }}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    tab === 'register' ? 'bg-[var(--accent-cyan)] text-[#06101f]' : 'text-[var(--text-muted)]'
                  }`}
                >
                  {t('Create Account', 'إنشاء حساب', 'دروستکردنی هەژمار')}
                </button>
              </div>

              {errorMsg && (
                <div role="alert" className="rounded-xl border border-[var(--status-danger)]/50 bg-[var(--status-danger)]/10 p-3 text-xs text-[var(--status-danger)]">
                  {errorMsg}
                </div>
              )}

              <label className="block text-xs font-semibold text-[var(--text-muted)]">
                {t('Username', 'اسم المستخدم', 'ناوی بەکارهێنەر')}
                <input
                  type="text"
                  required
                  minLength={3}
                  maxLength={24}
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="e.g., learner_01"
                  className="mt-1 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-primary)] px-3 py-2 text-sm text-[var(--text-primary)]"
                />
              </label>

              {tab === 'register' && (
                <label className="block text-xs font-semibold text-[var(--text-muted)]">
                  {t('Display Name', 'الاسم المعروض', 'ناوی پیشاندراو')}
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={40}
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Your name or alias"
                    className="mt-1 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-primary)] px-3 py-2 text-sm text-[var(--text-primary)]"
                  />
                </label>
              )}

              <label className="block text-xs font-semibold text-[var(--text-muted)]">
                {t('Password (min 8 characters — use a unique password)', 'كلمة المرور (8 محارف على الأقل)', 'وشەی نهێنی (لانی کەم ٨ پیت)')}
                <input
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-primary)] px-3 py-2 text-sm text-[var(--text-primary)]"
                />
              </label>

              <button
                type="submit"
                disabled={busy}
                className="btn-primary w-full rounded-xl py-2.5 text-sm disabled:opacity-50"
              >
                {busy
                  ? t('Working...', 'جارٍ التنفيذ...', 'کارکردن...')
                  : tab === 'register'
                    ? t('Create Optional Account', 'إنشاء حساب اختياري', 'دروستکردنی هەژماری هەڵبژاردەیی')
                    : t('Sign In', 'تسجيل الدخول', 'چوونەژوورەوە')}
              </button>

              <div className="text-[11px] text-[var(--text-muted)] flex items-start gap-1.5">
                <Lock className="h-3.5 w-3.5 text-[var(--accent-cyan)] shrink-0 mt-0.5" />
                <span>
                  {t(
                    'Passwords are salted and hashed with scrypt on the server—never stored in plaintext.',
                    'تُحفظ كلمات المرور بعد تمليحها وتجزئتها بخوارزمية scrypt ولا تُخزن أبداً كنص صريح.',
                    'وشە نهێنییەکان بە Salt و scrypt لەسەر سێرڤەر هاش دەکرێن.',
                  )}
                </span>
              </div>
            </form>
          )}
        </div>

        {/* Badges, Security Score & Recommendations */}
        <div className="lg:col-span-3 surface-card rounded-2xl p-6 space-y-5">
          <div className="space-y-2">
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
              {t('Badges & Digital Security Score History', 'الشارات وسجل مؤشر الأمان الرقمي', 'نیشانەکان و مێژووی نمرەی ئاسایش')}
            </h2>
            {progress.securityScoreResult ? (
              <div className="surface-elevated rounded-xl p-4 flex items-center justify-between text-sm">
                <div>
                  <div className="font-semibold text-[var(--text-primary)]">
                    {t('Latest Score:', 'أحدث نتيجة:', 'دوایین نمرە:')} {progress.securityScoreResult.score}/100 ({progress.securityScoreResult.tier})
                  </div>
                  <div className="text-xs text-[var(--text-muted)]">
                    {t('Recorded:', 'تاريخ التسجيل:', 'تۆمارکراو:')} {progress.securityScoreResult.completedAt.slice(0, 10)}
                  </div>
                </div>
                <Link to="/security-score" className="btn-secondary rounded-lg px-3 py-1.5 text-xs">
                  {t('Retake', 'إعادة التقييم', 'دووبارەکردنەوە')}
                </Link>
              </div>
            ) : (
              <div className="surface-elevated rounded-xl p-4 flex items-center justify-between text-xs text-[var(--text-muted)]">
                <span>{t('No Digital Security Score recorded yet.', 'لم يتم تسجيل نتيجة مؤشر الأمان بعد.', 'هێشتا هیچ نمرەیەک تۆمار نەکراوە.')}</span>
                <Link to="/security-score" className="text-[var(--accent-cyan)] font-semibold hover:underline">
                  {t('Take Assessment', 'ابدأ التقييم', 'دەستپێکردن')}
                </Link>
              </div>
            )}
          </div>

          <div className="space-y-2">
            <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              {t('Unlocked Achievements', 'الإنجازات المفتوحة', 'نیشانە بەدەستهاتووەکان')} ({progress.unlockedBadges.length} / {BADGE_DEFINITIONS.length})
            </div>
            <div className="flex flex-wrap gap-2">
              {BADGE_DEFINITIONS.filter((b) => progress.unlockedBadges.includes(b.id)).map((b) => (
                <span
                  key={b.id}
                  className="rounded-full border border-[var(--border-accent)] bg-[var(--accent-cyan-soft)] px-3 py-1 text-xs font-semibold text-[var(--accent-cyan)]"
                >
                  {pickText(b.title, lang)}
                </span>
              ))}
              {progress.unlockedBadges.length === 0 && (
                <span className="text-xs text-[var(--text-muted)]">
                  {t('Complete lessons, labs, or challenges to earn badges.', 'أكمل الدروس أو المختبرات أو التحديات لفتح الشارات.', 'وانە یان تاقیگەکان تەواو بکە بۆ بەدەستهێنانی نیشانە.')}
                </span>
              )}
            </div>
          </div>

          {nextTopics.length > 0 && (
            <div className="space-y-2">
              <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                {t('Personal Learning Recommendations', 'توصيات التعلّم الشخصية', 'پێشنیارەکانی فێربوون')}
              </div>
              <div className="flex flex-wrap gap-2">
                {nextTopics.map((tpc) => (
                  <Link key={tpc.id} to={`/academy/${tpc.id}`} className="btn-secondary rounded-xl px-3.5 py-2 text-xs">
                    {pickText(tpc.title, lang)}
                  </Link>
                ))}
              </div>
            </div>
          )}

          <div className="pt-3 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
            <span>
              {t(
                'Data Separation: Learning progress is separate from Operation Zero exhibition records.',
                'فصل البيانات: تقدم التعلّم منفصل عن سجلات معرض عملية زيرو.',
                'جیاکردنەوەی زانیاری: پێشکەوتنی فێربوون لە تۆمارەکانی پێشانگا جیاکراوەتەوە.',
              )}
            </span>
            <button
              type="button"
              onClick={resetProgress}
              className="text-[var(--status-danger)] hover:underline font-semibold"
            >
              {t('Reset Saved Progress', 'إعادة ضبط التقدم المحفوظ', 'سڕینەوەی پێشکەوتنی هەڵگیراو')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
