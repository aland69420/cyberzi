import React, { useMemo, useState } from 'react';
import { KeyRound, AlertTriangle, ShieldCheck } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { LearningLevel } from '../../types/core';

interface Props {
  difficulty: LearningLevel;
  onComplete: () => void;
}

const COMMON_BAD = ['123456', 'password', 'qwerty', 'admin123', 'cyberzi123', 'letmein'];

export const PasswordLab: React.FC<Props> = ({ difficulty, onComplete }) => {
  const { lang } = useApp();
  const t = (en: string, ar: string, ku: string) => (lang === 'ar' ? ar : lang === 'ku' ? ku : en);

  const [sample, setSample] = useState('river-lantern-comet-74');
  const [kdfChoice, setKdfChoice] = useState('');
  const [kdfFeedback, setKdfFeedback] = useState('');

  const stats = useMemo(() => {
    const len = sample.length;
    const hasLower = /[a-z]/.test(sample);
    const hasUpper = /[A-Z]/.test(sample);
    const hasDigit = /\d/.test(sample);
    const hasSymbol = /[^a-zA-Z0-9]/.test(sample);
    let pool = 0;
    if (hasLower) pool += 26;
    if (hasUpper) pool += 26;
    if (hasDigit) pool += 10;
    if (hasSymbol) pool += 32;
    const isCommon = COMMON_BAD.includes(sample.toLowerCase());
    const entropy = isCommon || len === 0 || pool === 0 ? 0 : Math.round(len * Math.log2(pool));
    const rating =
      isCommon || entropy < 36
        ? t('Weak', 'ضعيف', 'لاواز')
        : entropy < 60
          ? t('Moderate', 'متوسط', 'مامناوەند')
          : entropy < 80
            ? t('Strong', 'قوي', 'بەهێز')
            : t('Very Strong', 'قوي جداً', 'زۆر بەهێز');
    return { len, isCommon, entropy, rating };
  }, [sample, lang]);

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-[var(--status-warning)]/40 bg-[var(--status-warning)]/10 p-3.5 flex items-start gap-2.5 text-xs sm:text-sm">
        <AlertTriangle className="h-4 w-4 text-[var(--status-warning)] shrink-0 mt-0.5" />
        <span>
          <strong>{t('Do NOT enter your real password.', 'لا تُدخل كلمة مرورك الحقيقية أبداً.', 'هەرگیز وشەی نهێنی ڕاستەقینەت مەنووسە.')}</strong>{' '}
          {t(
            "Use fictional test phrases only. Everything stays in your browser's volatile memory and is never sent anywhere.",
            'استخدم عبارات تجريبية خيالية فقط؛ كل شيء يبقى في ذاكرة المتصفح ولا يُرسل لأي جهة.',
            'تەنها دەقی خەیاڵی بنووسە؛ هەموو شتێک لە وێبگەڕدا دەمێنێتەوە و نانێردرێت.',
          )}
        </span>
      </div>

      <div className="surface-elevated rounded-xl p-5 space-y-4">
        <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
          {t('Fictional Passphrase Tester', 'مختبر العبارات السرية التجريبية', 'تاقیکردنەوەی ڕستەی نهێنی خەیاڵی')}
          <input
            type="text"
            value={sample}
            onChange={(e) => {
              setSample(e.target.value);
              if (e.target.value.length >= 14 && difficulty === 'beginner') onComplete();
            }}
            placeholder="Try: P@ssword1 vs cedar-orbit-falcon-92"
            className="mt-1.5 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-primary)] px-3.5 py-2.5 text-sm font-mono text-[var(--text-primary)]"
          />
        </label>

        <div className="flex flex-wrap gap-2">
          {['123456', 'P@ssword1', 'cedar-orbit-falcon-92'].map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => {
                setSample(preset);
                if (preset.length >= 14 && difficulty === 'beginner') onComplete();
              }}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-3 py-1 text-xs font-mono text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            >
              {t('Test:', 'اختبر:', 'تاقیکردنەوە:')} {preset}
            </button>
          ))}
        </div>

        <div className="grid gap-3 sm:grid-cols-3 pt-2">
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-3.5">
            <div className="text-xs text-[var(--text-muted)]">{t('Estimated Entropy', 'الإنتروبيا التقديرية', 'ئینترۆپی خەمڵێنراو')}</div>
            <div className="font-display text-2xl font-bold text-[var(--accent-cyan)]">{stats.entropy} bits</div>
          </div>
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-3.5">
            <div className="text-xs text-[var(--text-muted)]">{t('Length', 'الطول', 'درێژی')}</div>
            <div className="font-display text-2xl font-bold text-[var(--text-primary)]">{stats.len} chars</div>
          </div>
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-3.5">
            <div className="text-xs text-[var(--text-muted)]">{t('Assessment', 'التقييم', 'هەڵسەنگاندن')}</div>
            <div className="font-display text-2xl font-bold text-[var(--accent-violet)]">{stats.rating}</div>
          </div>
        </div>
      </div>

      {difficulty !== 'beginner' && (
        <div className="surface-elevated rounded-xl p-4 space-y-3 border border-[var(--accent-violet)]/35">
          <div className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-violet)]">
            {t(
              'Server-Side Password Storage & MFA Engineering Check',
              'تدقيق هندسي: تخزين كلمات المرور وMFA',
              'پشکنینی ئەندازیاری: هەڵگرتنی وشەی نهێنی و MFA',
            )}
          </div>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
            {t(
              'Which password hashing design properly protects stored user credentials against GPU brute-force attacks if a database dump leaks?',
              'أي تصميم تجزئة يحمي كلمات المرور المخزنة من هجمات كسر التشفير السريعة ببطاقات الرسوميات (GPU)؟',
              'کام شێوازەی هاشکردن وشەی نهێنی هەڵگیراو دەپارێزێت دژی هێرشی خێرای GPU؟',
            )}
          </p>
          <select
            value={kdfChoice}
            onChange={(e) => {
              const v = e.target.value;
              setKdfChoice(v);
              if (v === 'argon2id') {
                setKdfFeedback(
                  t(
                    'Correct! Per-user random salt + memory-hard KDF (Argon2id or scrypt) resists parallel GPU cracking.',
                    'صحيح! استخدام Salt فريد مع دالة صعبة الذاكرة مثل Argon2id أو scrypt يقاوم كسر كلمات المرور عبر GPU.',
                    'دروستە! Salt ـی جیاواز لەگەڵ Argon2id یان scrypt بەرگری دەکات دژی شکاندنی GPU.',
                  ),
                );
                onComplete();
              } else if (v) {
                setKdfFeedback(
                  t(
                    'Weak: fast hashes like SHA-256 or unsalted MD5 allow billions of guesses per second on modern GPUs.',
                    'غير كافٍ: الدوال السريعة مثل SHA-256 أو MD5 تتيح مليارات التخمينات في الثانية.',
                    'لاوازە: فەنکشنە خێراکان وەک SHA-256 یان MD5 بە خێرایی دەشکێنرێن.',
                  ),
                );
              }
            }}
            className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-primary)] px-3 py-2 text-xs sm:text-sm text-[var(--text-primary)]"
          >
            <option value="">{t('-- Select server storage strategy --', '-- اختر آلية التخزين الآمنة --', '-- شێوازێک هەڵبژێرە --')}</option>
            <option value="argon2id">Salted Argon2id or scrypt (memory-hard KDF with per-user random salt)</option>
            <option value="sha256">Unsalted fast SHA-256 hash</option>
            <option value="base64">Base64 encoding in database</option>
          </select>
          {kdfFeedback && <p className="text-xs font-medium text-[var(--accent-cyan)]">{kdfFeedback}</p>}
        </div>
      )}

      <div className="surface-elevated rounded-xl p-4 space-y-2 text-xs sm:text-sm text-[var(--text-secondary)]">
        <div className="flex items-center gap-2 font-semibold text-[var(--text-primary)]">
          <KeyRound className="h-4 w-4 text-[var(--accent-cyan)]" />
          {difficulty === 'advanced'
            ? t('Authentication Engineering Takeaways (NIST 800-63B + FIDO2)', 'خلاصات هندسة المصادقة (NIST 800-63B + FIDO2)', 'ئەنجامی ئەندازیاری سەلماندن (NIST 800-63B + FIDO2)')
            : t('Why Length + Password Manager + MFA Wins', 'لماذا يتفوق الطول + مدير كلمات المرور + MFA', 'بۆچی درێژی + بەڕێوەبەر + MFA سەردەکەوێت')}
        </div>
        <p>
          {t(
            'Notice how `P@ssword1` (9 chars with symbol substitution) has far lower unpredictability than a 22-character random passphrase like `cedar-orbit-falcon-92`. Always pair unique manager-generated passwords with an Authenticator App or Passkey (FIDO2).',
            'لاحظ أن `P@ssword1` أضعف بكثير من عبارة عشوائية من 22 محرفاً مثل `cedar-orbit-falcon-92`. اجمع دائماً بين كلمات مرور فريدة والمصادقة الثنائية أو Passkeys.',
            'تێبینی بکە `P@ssword1` زۆر لاوازترە لە ڕستەیەکی ٢٢ پیتی هەڕەمەکی وەک `cedar-orbit-falcon-92`. هەمیشە لەگەڵ MFA یان Passkey بەکاری بهێنە.',
          )}
        </p>
        <button type="button" onClick={onComplete} className="btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs mt-1">
          <ShieldCheck className="h-4 w-4 text-[var(--status-success)]" />{' '}
          {t('Mark Password Lab Practiced', 'تأكيد إتمام مختبر كلمات المرور', 'تەواوکردنی تاقیگەی وشەی نهێنی')}
        </button>
      </div>
    </div>
  );
};
