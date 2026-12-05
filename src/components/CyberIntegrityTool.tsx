import React, { useState } from 'react';
import {
  FileCheck2,
  Upload,
  Copy,
  Check,
  GitCompare,
  Lock,
  ShieldAlert,
  RotateCcw,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

interface HashedFile {
  name: string;
  size: number;
  hash: string;
}

const MAX_BROWSER_FILE_BYTES = 512 * 1024 * 1024; // 512 MB safety ceiling
const LARGE_FILE_WARN_BYTES = 100 * 1024 * 1024; // 100 MB guidance threshold

function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const idx = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
  const val = bytes / Math.pow(1024, idx);
  return `${val >= 10 || idx === 0 ? val.toFixed(0) : val.toFixed(2)} ${units[idx]}`;
}

export async function computeSha256Hex(file: File): Promise<string> {
  if (typeof crypto === 'undefined' || !crypto.subtle) {
    throw new Error('Web Crypto API (crypto.subtle) is unavailable in this browser context.');
  }
  if (file.size > MAX_BROWSER_FILE_BYTES) {
    throw new Error(
      `File exceeds the 512 MB browser-memory safety ceiling (${formatBytes(file.size)}). Use a smaller file or CLI sha256sum for multi-GB images.`,
    );
  }
  const buffer = await file.arrayBuffer();
  const digest = await crypto.subtle.digest('SHA-256', buffer);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
}

export const CyberIntegrityTool: React.FC = () => {
  const { lang } = useApp();
  const [mode, setMode] = useState<'single' | 'compare'>('single');

  // Mode A: Single File Hash
  const [singleResult, setSingleResult] = useState<HashedFile | null>(null);
  const [singleBusy, setSingleBusy] = useState(false);
  const [singleWarn, setSingleWarn] = useState('');
  const [singleError, setSingleError] = useState('');
  const [copiedSingle, setCopiedSingle] = useState(false);

  // Mode B: Two-File Comparison
  const [fileA, setFileA] = useState<HashedFile | null>(null);
  const [fileB, setFileB] = useState<HashedFile | null>(null);
  const [compareBusy, setCompareBusy] = useState<'A' | 'B' | null>(null);
  const [compareError, setCompareError] = useState('');

  const handleSingleSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setSingleError('');
    setSingleWarn(
      file.size > LARGE_FILE_WARN_BYTES
        ? lang === 'ar'
          ? 'ملف كبير (>100 MB): قد يستغرق الحساب بضع ثوانٍ محلياً في المتصفح.'
          : lang === 'ku'
            ? 'فایلە گەورەکە (>100 MB): لەوانەیە چەند چرکەیەک بخایەنێت لە ناو وێبگەڕدا.'
            : 'Large file (>100 MB): calculating SHA-256 locally in browser memory...'
        : '',
    );
    setSingleBusy(true);
    try {
      const hash = await computeSha256Hex(file);
      setSingleResult({ name: file.name, size: file.size, hash });
    } catch (err: any) {
      setSingleResult(null);
      setSingleError(err?.message || 'Unable to read and hash the selected file.');
    } finally {
      setSingleBusy(false);
    }
  };

  const handleCompareSelect = async (slot: 'A' | 'B', e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setCompareError('');
    setCompareBusy(slot);
    try {
      const hash = await computeSha256Hex(file);
      const record = { name: file.name, size: file.size, hash };
      if (slot === 'A') setFileA(record);
      else setFileB(record);
    } catch (err: any) {
      setCompareError(err?.message || 'Unable to process selected file locally.');
    } finally {
      setCompareBusy(null);
    }
  };

  const handleCopy = (hash: string) => {
    navigator.clipboard?.writeText(hash);
    setCopiedSingle(true);
    setTimeout(() => setCopiedSingle(false), 1800);
  };

  const filesMatch = Boolean(fileA && fileB && fileA.hash === fileB.hash);

  return (
    <section
      id="cyber-integrity"
      className="surface-card rounded-3xl p-6 sm:p-10 border border-[var(--border-accent)] space-y-6 scroll-mt-20"
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-6">
        <div className="space-y-2 max-w-2xl">
          <span className="inline-flex items-center gap-2 rounded-full bg-[var(--accent-cyan-soft)] px-3 py-1 text-xs font-semibold text-[var(--accent-cyan)]">
            <FileCheck2 className="h-3.5 w-3.5" aria-hidden="true" />
            {lang === 'ar'
              ? 'أداة فحص النزاهة المحلية · SHA-256'
              : lang === 'ku'
                ? 'پشکنینی یەکپارچەیی فایل · SHA-256'
                : 'CYBER INTEGRITY · LOCAL BROWSER SHA-256 VERIFIER'}
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
            {lang === 'ar'
              ? 'تحقّق من سلامة الملفات محلياً (SHA-256)'
              : lang === 'ku'
                ? 'پشکنینی یەکپارچەیی فایل لە ناو وێبگەڕدا (SHA-256)'
                : 'Verify File Integrity Locally with SHA-256'}
          </h2>
          <p className="text-sm text-[var(--text-muted)] leading-relaxed">
            {lang === 'ar'
              ? 'احسب البصمة الرقمية SHA-256 لأي ملف أو قارن ملفين مباشرة داخل متصفحك دون رفع أي بيانات.'
              : lang === 'ku'
                ? 'پەنجەمۆری SHA-256 ی هەر فایلێک دروست بکە یان دوو فایل بەراورد بکە ڕاستەوخۆ لە وێبگەڕەکەتدا.'
                : 'Generate a cryptographic SHA-256 digest for any file or compare two files byte-for-byte directly inside your browser.'}
          </p>
        </div>

        {/* Mode Switcher */}
        <div className="flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-1 shrink-0 self-start">
          <button
            type="button"
            onClick={() => setMode('single')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
              mode === 'single'
                ? 'bg-[var(--accent-cyan)] text-[#06101f]'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
          >
            <FileCheck2 className="h-3.5 w-3.5" />
            {lang === 'ar' ? 'توليد SHA-256' : lang === 'ku' ? 'دروستکردنی SHA-256' : 'Generate SHA-256'}
          </button>
          <button
            type="button"
            onClick={() => setMode('compare')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
              mode === 'compare'
                ? 'bg-[var(--accent-cyan)] text-[#06101f]'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
          >
            <GitCompare className="h-3.5 w-3.5" />
            {lang === 'ar' ? 'مقارنة ملفين' : lang === 'ku' ? 'بەراوردکردنی دوو فایل' : 'Compare Two Files'}
          </button>
        </div>
      </div>

      {/* Mode A: Generate Single File SHA-256 */}
      {mode === 'single' && (
        <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
          <div className="space-y-4">
            <label className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[var(--border-strong)] bg-[var(--bg-primary)]/70 p-6 text-center cursor-pointer hover:border-[var(--accent-cyan)] transition-colors">
              <Upload className="h-7 w-7 text-[var(--accent-cyan)] mb-2" aria-hidden="true" />
              <span className="text-sm font-semibold text-[var(--text-primary)]">
                {singleBusy
                  ? lang === 'ar'
                    ? 'جارٍ حساب البصمة محلياً...'
                    : lang === 'ku'
                      ? 'هەژمارکردنی هاش...'
                      : 'Computing SHA-256 locally...'
                  : singleResult
                    ? lang === 'ar'
                      ? 'اختر ملفاً آخر لإعادة الحساب'
                      : lang === 'ku'
                        ? 'فایلێکی تر هەڵبژێرە'
                        : 'Select Another File to Hash'
                    : lang === 'ar'
                      ? 'اختر ملفاً من جهازك (يُعالج محلياً فقط)'
                      : lang === 'ku'
                        ? 'فایلێک لە ئامێرەکەت هەڵبژێرە'
                        : 'Select a File from Your Device'}
              </span>
              <span className="text-xs text-[var(--text-muted)] mt-1">
                {lang === 'ar'
                  ? 'موصى به حتى 250 MB (الحد الأقصى الآمن 512 MB)'
                  : lang === 'ku'
                    ? 'پێشنیارکراو تا 250 MB (سنووری سەلامەت 512 MB)'
                    : 'Recommended up to 250 MB (512 MB browser-memory safety ceiling)'}
              </span>
              <input type="file" onChange={handleSingleSelect} className="sr-only" />
            </label>

            {singleWarn && (
              <div className="rounded-xl border border-[var(--status-warning)]/40 bg-[var(--status-warning)]/10 p-3 text-xs text-[var(--text-primary)]">
                {singleWarn}
              </div>
            )}
            {singleError && (
              <div role="alert" className="rounded-xl border border-[var(--status-danger)]/50 bg-[var(--status-danger)]/10 p-3 text-xs text-[var(--status-danger)]">
                {singleError}
              </div>
            )}
          </div>

          <div className="surface-elevated rounded-2xl p-5 space-y-4">
            {singleResult ? (
              <>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-[var(--text-primary)] truncate">{singleResult.name}</span>
                  <span className="font-mono text-[var(--text-muted)] shrink-0">{formatBytes(singleResult.size)}</span>
                </div>
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-3.5 font-mono text-xs break-all text-[var(--accent-cyan)] select-all">
                  {singleResult.hash}
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopy(singleResult.hash)}
                    className="btn-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs"
                  >
                    {copiedSingle ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    {copiedSingle
                      ? lang === 'ar'
                        ? 'تم نسخ SHA-256'
                        : lang === 'ku'
                          ? 'کۆپی کرا'
                          : 'Copied Hash'
                      : lang === 'ar'
                        ? 'نسخ البصمة'
                        : lang === 'ku'
                          ? 'کۆپیکردنی هاش'
                          : 'Copy SHA-256 Hash'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSingleResult(null);
                      setSingleError('');
                      setSingleWarn('');
                    }}
                    className="btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    {lang === 'ar' ? 'مسح' : lang === 'ku' ? 'سڕینەوە' : 'Clear'}
                  </button>
                </div>
              </>
            ) : (
              <div className="text-xs sm:text-sm text-[var(--text-muted)] space-y-2 leading-relaxed">
                <div className="font-semibold text-[var(--text-primary)]">
                  {lang === 'ar' ? 'ماذا تمثل بصمة SHA-256؟' : lang === 'ku' ? 'هاشی SHA-256 چییە؟' : 'What does a SHA-256 hash represent?'}
                </div>
                <p>
                  {lang === 'ar'
                    ? 'SHA-256 دالة تجزئة تشفيرية تحوّل محتوى أي ملف إلى بصمة ثابتة من 64 محرفاً سداسي عشري. أي تغيير ولو في بت واحد يغيّر البصمة بالكامل.'
                    : lang === 'ku'
                      ? 'SHA-256 فەنکشنێکی هاشی کریپتۆگرافییە کە ناوەڕۆکی هەر فایلێک دەکاتە پەنجەمۆرێکی ٦٤ پیتی. گۆڕینی تەنها یەک بیت تەواوی هاشەکە دەگۆڕێت.'
                      : 'SHA-256 is a cryptographic hash function that produces a unique 64-character hexadecimal fingerprint of a file’s exact bytes. Changing even a single bit changes the entire hash.'}
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Mode B: Compare Two Files */}
      {mode === 'compare' && (
        <div className="space-y-5">
          <div className="grid gap-4 md:grid-cols-2">
            {(['A', 'B'] as const).map((slot) => {
              const rec = slot === 'A' ? fileA : fileB;
              const busy = compareBusy === slot;
              return (
                <div key={slot} className="surface-elevated rounded-2xl p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-cyan)]">
                      {lang === 'ar' ? `الملف ${slot}` : lang === 'ku' ? `فایلی ${slot}` : `File ${slot}`}
                    </span>
                    {rec && <span className="text-xs font-mono text-[var(--text-muted)]">{formatBytes(rec.size)}</span>}
                  </div>
                  <label className="flex items-center justify-center gap-2 rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-primary)] px-4 py-3 text-xs font-semibold text-[var(--text-primary)] cursor-pointer hover:border-[var(--accent-cyan)]">
                    <Upload className="h-4 w-4 text-[var(--accent-cyan)]" />
                    <span>
                      {busy
                        ? 'Hashing...'
                        : rec
                          ? rec.name
                          : lang === 'ar'
                            ? `اختر الملف ${slot}`
                            : lang === 'ku'
                              ? `فایلی ${slot} هەڵبژێرە`
                              : `Choose File ${slot}`}
                    </span>
                    <input type="file" onChange={(e) => handleCompareSelect(slot, e)} className="sr-only" />
                  </label>
                  {rec && (
                    <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-2.5 font-mono text-[11px] break-all text-[var(--text-secondary)]">
                      {rec.hash}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {compareError && (
            <div role="alert" className="rounded-xl border border-[var(--status-danger)]/50 bg-[var(--status-danger)]/10 p-3 text-xs text-[var(--status-danger)]">
              {compareError}
            </div>
          )}

          {fileA && fileB && (
            <div
              role="status"
              className={`rounded-2xl border p-4 flex items-start gap-3 ${
                filesMatch
                  ? 'border-[var(--status-success)]/50 bg-[var(--status-success)]/10'
                  : 'border-[var(--status-danger)]/50 bg-[var(--status-danger)]/10'
              }`}
            >
              {filesMatch ? (
                <CheckCircle2 className="h-5 w-5 text-[var(--status-success)] shrink-0 mt-0.5" />
              ) : (
                <XCircle className="h-5 w-5 text-[var(--status-danger)] shrink-0 mt-0.5" />
              )}
              <div className="space-y-1 text-xs sm:text-sm">
                <div className="font-bold text-[var(--text-primary)]">
                  {filesMatch
                    ? lang === 'ar'
                      ? 'تطابق تام — محتوى الملفين متطابق (SHA-256 متطابق)'
                      : lang === 'ku'
                        ? 'یەکسانن — ناوەڕۆکی هەردوو فایلەکە یەکسانە'
                        : 'Match — Both Files Have Identical Contents'
                    : lang === 'ar'
                      ? 'اختلاف — محتوى الملفين غير متطابق'
                      : lang === 'ku'
                        ? 'جیاوازن — ناوەڕۆکی فایلەکان یەکسان نییە'
                        : 'Different — File Contents Are Not Identical'}
                </div>
                <p className="text-[var(--text-secondary)]">
                  {filesMatch
                    ? lang === 'ar'
                      ? 'تطابق بصمات SHA-256 دليل قوي على تطابق البايتات، لكنه لا يثبت بمفرده من أنشأ الملف أو أنه آمن.'
                      : lang === 'ku'
                        ? 'یەکسانبوونی هاشی SHA-256 بەڵگەی بەهێزە بۆ یەکسانبوونی ناوەڕۆک، بەڵام نایسەلمێنێت کێ دروستی کردووە یان سەلامەتە.'
                        : 'Both SHA-256 digests are identical, which is strong evidence of identical contents—though a matching hash alone does not prove who created the file or whether it is safe.'
                    : lang === 'ar'
                      ? 'تختلف بصمتا SHA-256، مما يعني أن محتوى الملفين يختلف ولو ببت واحد.'
                      : lang === 'ku'
                        ? 'هاشەکان جیاوازن، واتە ناوەڕۆکی هەردوو فایلەکە جیاوازە تەنانەت ئەگەر تەنها یەک بیتیش بێت.'
                        : 'The SHA-256 hashes differ, proving the two files do not have identical byte contents.'}
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Privacy & Cryptographic Honesty Notice */}
      <div className="grid gap-3 md:grid-cols-2 pt-2 border-t border-[var(--border-subtle)] text-xs text-[var(--text-muted)]">
        <div className="flex items-start gap-2">
          <Lock className="h-4 w-4 text-[var(--accent-cyan)] shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            {lang === 'ar'
              ? 'الخصوصية: تتم قراءة الملفات وحساب التجزئة محلياً داخل متصفحك فقط ولا يتم رفع أو تخزين أي ملف على الخادم.'
              : lang === 'ku'
                ? 'تایبەتمەندی: فایلەکان تەنها لە ناو وێبگەڕەکەتدا هەژمار دەکرێن و هەرگیز نانێردرێن بۆ سێرڤەر.'
                : 'Privacy Guarantee: Files are hashed 100% locally in browser memory via Web Crypto API. Contents are never uploaded, stored, or transmitted.'}
          </span>
        </div>
        <div className="flex items-start gap-2">
          <ShieldAlert className="h-4 w-4 text-[var(--accent-violet)] shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            {lang === 'ar'
              ? 'حدود التحقق: تطابق SHA-256 يؤكد تطابق المحتوى فقط، ولا يثبت هوية المُنشئ أو خلو الملف من البرمجيات الضارة.'
              : lang === 'ku'
                ? 'سنوور: هاشی SHA-256 تەنها یەکسانبوونی ناوەڕۆک دەسەلمێنێت، نەک سەلامەتی یان خاوەندارێتی فایلەکە.'
                : 'Scope Notice: A matching SHA-256 hash verifies content integrity against a trusted reference, but alone does not prove authorship or safety.'}
          </span>
        </div>
      </div>
    </section>
  );
};
