import React, { useState } from 'react';
import { Lock, Unlock, ShieldCheck, AlertTriangle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { LearningLevel } from '../../types/core';

interface Props {
  difficulty: LearningLevel;
  onComplete: () => void;
}

function caesarShift(text: string, shift: number): string {
  const s = ((shift % 26) + 26) % 26;
  return text.replace(/[a-zA-Z]/g, (ch) => {
    const base = ch <= 'Z' ? 65 : 97;
    return String.fromCharCode(((ch.charCodeAt(0) - base + s) % 26) + base);
  });
}

function toBase64(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  bytes.forEach((b) => {
    bin += String.fromCharCode(b);
  });
  return btoa(bin);
}

function fromBase64(b64: string): string {
  const bin = atob(b64.trim());
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export const EncryptionLab: React.FC<Props> = ({ difficulty, onComplete }) => {
  const { lang } = useApp();
  const [mode, setMode] = useState<'caesar' | 'base64' | 'aes-gcm'>('aes-gcm');
  const [plaintext, setPlaintext] = useState('Protect sensitive telemetry in transit');
  const [shift, setShift] = useState(5);
  const [aesPassphrase, setAesPassphrase] = useState('demo-lab-key-2026');
  const [aesOutput, setAesOutput] = useState('');
  const [aesIvHex, setAesIvHex] = useState('');
  const [decryptedOut, setDecryptedOut] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [challengeAnswer, setChallengeAnswer] = useState('');
  const [challengeSolved, setChallengeSolved] = useState(false);

  const deriveAesKey = async (pass: string) => {
    const enc = new TextEncoder();
    const raw = await crypto.subtle.digest('SHA-256', enc.encode(pass || 'default'));
    return crypto.subtle.importKey('raw', raw, { name: 'AES-GCM' }, false, ['encrypt', 'decrypt']);
  };

  const handleAesEncrypt = async () => {
    try {
      setErrorMsg('');
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const key = await deriveAesKey(aesPassphrase);
      const encoded = new TextEncoder().encode(plaintext);
      const cipherBuf = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, encoded);
      const cipherBytes = new Uint8Array(cipherBuf);
      let bin = '';
      cipherBytes.forEach((b) => (bin += String.fromCharCode(b)));
      setAesOutput(btoa(bin));
      setAesIvHex(Array.from(iv, (b) => b.toString(16).padStart(2, '0')).join(''));
      setDecryptedOut('');
      onComplete();
    } catch {
      setErrorMsg('Web Crypto API unavailable in this browser context.');
    }
  };

  const handleAesDecrypt = async () => {
    try {
      setErrorMsg('');
      if (!aesOutput || !aesIvHex) return;
      const ivBytes = new Uint8Array(aesIvHex.match(/.{1,2}/g)!.map((h) => parseInt(h, 16)));
      const bin = atob(aesOutput);
      const cipherBytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
      const key = await deriveAesKey(aesPassphrase);
      const plainBuf = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: ivBytes }, key, cipherBytes);
      setDecryptedOut(new TextDecoder().decode(plainBuf));
    } catch {
      setErrorMsg(
        lang === 'ar'
          ? 'فشل فك التشفير: تحقق من تطابق المفتاح وقيمة IV (فشل التحقق من السلامة).'
          : 'Decryption failed: passphrase mismatch or ciphertext/tag tampered (AEAD integrity check rejected it).',
      );
    }
  };

  const legacyOutput =
    mode === 'caesar' ? caesarShift(plaintext, shift) : mode === 'base64' ? toBase64(plaintext) : aesOutput;

  const t = (en: string, ar: string, ku: string) => (lang === 'ar' ? ar : lang === 'ku' ? ku : en);

  return (
    <div className="space-y-6">
      {/* Mode selector */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'aes-gcm', label: t('AES-256-GCM (Modern AEAD)', 'AES-256-GCM (تشفير حديث موثّق)', 'AES-256-GCM (کۆدکردنی سەردەمی)') },
            { id: 'caesar', label: t('Caesar Cipher (Legacy Educational)', 'شيفرة قيصر (تعليمي قديم)', 'شفرەی قەیسەر (فێرکاری کۆن)') },
            { id: 'base64', label: t('Base64 (Encoding, NOT Encryption)', 'Base64 (ترميز وليس تشفيراً)', 'Base64 (گۆڕینی دەقە نەک کۆدکردن)') },
          ] as const
        ).map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => {
              setMode(m.id);
              setErrorMsg('');
            }}
            className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-colors ${
              mode === m.id
                ? 'bg-[var(--accent-cyan)] text-[#06101f] border-transparent'
                : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)]'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      {/* Warning banner for legacy/encoding */}
      {mode !== 'aes-gcm' && (
        <div className="rounded-xl border border-[var(--status-warning)]/40 bg-[var(--status-warning)]/10 p-3.5 text-xs sm:text-sm flex items-start gap-2.5">
          <AlertTriangle className="h-4 w-4 text-[var(--status-warning)] shrink-0 mt-0.5" />
          <span>
            {mode === 'caesar'
              ? t(
                  'Caesar only has 25 possible keys — it can be broken instantaneously by brute force or frequency analysis. Never use it for real protection.',
                  'شيفرة قيصر لا تملك سوى 25 مفتاحاً ممكناً ويمكن كسرها فورياً. لا تستخدمها أبداً لحماية حقيقية.',
                  'شفرەی قەیسەر تەنها ٢٥ کلیلی هەیە و دەستبەجێ دەشکێندرێت. هەرگیز بۆ پاراستنی ڕاستەقینە بەکاری مەهێنە.',
                )
              : t(
                  'Base64 has NO secret key at all. Anyone can decode it immediately; it exists only to represent binary data as ASCII text.',
                  'ترميز Base64 لا يستخدم أي مفتاح سري؛ يمكن لأي شخص فك ترميزه فوراً.',
                  'Base64 هیچ کلیلێکی نهێنی نییە و هەموو کەسێک دەتوانێت دەستبەجێ بیخوێنێتەوە.',
                )}
          </span>
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        <div className="surface-elevated rounded-xl p-4 space-y-3">
          <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            {t('Plaintext Input', 'النص الأصلي (Plaintext)', 'دەقی سەرەکی (Plaintext)')}
            <textarea
              rows={3}
              value={plaintext}
              onChange={(e) => setPlaintext(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-primary)] p-3 text-sm text-[var(--text-primary)] font-mono"
            />
          </label>

          {mode === 'caesar' && (
            <label className="block text-xs font-semibold text-[var(--text-muted)]">
              {t('Shift Key:', 'مفتاح الإزاحة:', 'کلیلی گۆڕین:')}{' '}
              <span className="text-[var(--accent-cyan)] font-mono">{shift}</span>
              <input
                type="range"
                min={1}
                max={25}
                value={shift}
                onChange={(e) => {
                  setShift(Number(e.target.value));
                  onComplete();
                }}
                className="mt-1 w-full accent-[var(--accent-cyan)]"
              />
            </label>
          )}

          {mode === 'aes-gcm' && (
            <div className="space-y-3">
              <label className="block text-xs font-semibold text-[var(--text-muted)]">
                {t(
                  'Lab Demo Passphrase (derives SHA-256 demo key)',
                  'عبارة المرور التجريبية (تولّد مفتاح SHA-256 تجريبياً)',
                  'وشەی نهێنی تاقیکاری (کلیلی SHA-256 دروست دەکات)',
                )}
                <input
                  type="text"
                  value={aesPassphrase}
                  onChange={(e) => setAesPassphrase(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-primary)] px-3 py-2 text-sm font-mono text-[var(--text-primary)]"
                />
              </label>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={handleAesEncrypt} className="btn-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs">
                  <Lock className="h-3.5 w-3.5" />
                  {t('Encrypt (New Random IV)', 'تشفير (IV عشوائي جديد)', 'کۆدکردن (IV هەڕەمەکی نوێ)')}
                </button>
                <button
                  type="button"
                  onClick={handleAesDecrypt}
                  disabled={!aesOutput}
                  className="btn-secondary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs disabled:opacity-50"
                >
                  <Unlock className="h-3.5 w-3.5" />
                  {t('Decrypt & Verify Tag', 'فك التشفير والتحقق من الوسم', 'کردنەوە و پشکنینی تاگ')}
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="surface-elevated rounded-xl p-4 space-y-3">
          <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            {mode === 'base64'
              ? t('Encoded Output', 'المخرج المرمّز (Base64)', 'دەرچووی Base64')
              : t('Ciphertext Output', 'النص المشفّر (Ciphertext)', 'دەقی کۆدکراو (Ciphertext)')}
          </div>
          <pre className="min-h-[84px] overflow-x-auto rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-3 text-xs text-[var(--accent-cyan)] whitespace-pre-wrap break-all">
            <code>
              {legacyOutput ||
                t(
                  'Click "Encrypt (New Random IV)" to generate AES-256-GCM ciphertext.',
                  'اضغط "تشفير" لتوليد النص المشفر بـ AES-256-GCM.',
                  'کلیک لە "کۆدکردن" بکە بۆ دروستکردنی دەقی کۆدکراوی AES-256-GCM.',
                )}
            </code>
          </pre>

          {mode === 'aes-gcm' && aesIvHex && (
            <div className="text-xs font-mono text-[var(--text-muted)]">
              Random 96-bit Nonce/IV: <span className="text-[var(--accent-violet)]">{aesIvHex}</span>
            </div>
          )}
          {mode === 'aes-gcm' && decryptedOut && (
            <div className="rounded-lg border border-[var(--status-success)]/40 bg-[var(--status-success)]/10 p-2.5 text-xs">
              <strong>Verified Plaintext:</strong> <span className="font-mono">{decryptedOut}</span>
            </div>
          )}
          {mode === 'base64' && (
            <div className="text-xs text-[var(--text-muted)]">
              Instant decode check: <code className="text-[var(--text-primary)]">{(() => { try { return fromBase64(legacyOutput); } catch { return ''; } })()}</code>
            </div>
          )}
          {errorMsg && <div className="text-xs text-[var(--status-danger)] font-medium">{errorMsg}</div>}
        </div>
      </div>

      {/* Difficulty-adapted exercise */}
      <div className="rounded-xl border border-[var(--border-accent)] bg-[var(--accent-cyan-soft)] p-4 space-y-2.5">
        <div className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-cyan)]">
          {difficulty === 'beginner'
            ? t('Guided Task (Beginner)', 'مهمة إرشادية (مبتدئ)', 'ئەرکی ڕێنمایی (سەرەتایی)')
            : difficulty === 'intermediate'
              ? t('Verification Task (Intermediate)', 'مهمة تحقق (متوسط)', 'ئەرکی پشکنین (ناوەندی)')
              : t('Cryptanalysis Challenge (Advanced)', 'تحدي تحليل الشيفرة (متقدم)', 'چالێنجی شیکردنەوە (پێشکەوتوو)')}
        </div>
        <p className="text-sm text-[var(--text-primary)]">
          {difficulty === 'beginner'
            ? t(
                'Run AES-256-GCM encryption twice on the exact same text. Notice the ciphertext changes completely each time because of the random 96-bit Nonce/IV!',
                'نفّذ تشفير AES-256-GCM مرتين لنفس النص، ولاحظ تغيّر المخرجات بالكامل في كل مرة بسبب قيمة Nonce/IV العشوائية.',
                'دوو جار کۆدکردنی AES-256-GCM بۆ هەمان دەق ئەنجام بدە و ببینە چۆن دەرچووەکان دەگۆڕێن بەهۆی Nonce/IV هەڕەمەکی.',
              )
            : difficulty === 'intermediate'
              ? t(
                  'Encrypt text with AES-256-GCM, then change 1 character in the passphrase and click Decrypt. Observe how AEAD authentication rejects invalid keys instead of returning corrupted text.',
                  'شفّر نصاً بـ AES-256-GCM ثم غيّر حرفاً واحداً في العبارة السرية واضغط فك التشفير، لتشاهد كيف يرفض التوثيق AEAD المفاتيح الخاطئة.',
                  'دەقێک بە AES-256-GCM کۆد بکە، پاشان پیتێک لە وشە نهێنییەکە بگۆڕە و کردنەوە دابگرە بۆ بینینی ڕەتکردنەوەی AEAD.',
                )
              : t(
                  'Decode this intercepted Caesar-3 ciphertext to complete the advanced check: "FBEHUCL"',
                  'فكّ شيفرة قيصر بإزاحة (3) التالية لإتمام التحقق المتقدم: "FBEHUCL"',
                  'ئەم شفرەی قەیسەرە (بە گۆڕینی ٣) بکەرەوە بۆ تەواوکردنی ئاستی پێشکەوتوو: "FBEHUCL"',
                )}
        </p>
        {difficulty === 'advanced' && (
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <input
              type="text"
              value={challengeAnswer}
              onChange={(e) => setChallengeAnswer(e.target.value)}
              placeholder="Enter decoded word"
              className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-secondary)] px-3 py-1.5 text-xs font-mono text-[var(--text-primary)]"
            />
            <button
              type="button"
              onClick={() => {
                if (challengeAnswer.trim().toUpperCase() === 'CYBERZI') {
                  setChallengeSolved(true);
                  onComplete();
                }
              }}
              className="btn-primary rounded-lg px-3 py-1.5 text-xs"
            >
              Verify
            </button>
            {challengeSolved && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--status-success)]">
                <ShieldCheck className="h-4 w-4" /> Decoded! (FBEHUCL shifted -3 = CYBERZI)
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
