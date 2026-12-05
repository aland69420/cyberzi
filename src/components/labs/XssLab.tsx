import React, { useMemo, useState } from 'react';
import { ShieldAlert, ShieldCheck, Code2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { LearningLevel } from '../../types/core';

interface Props {
  difficulty: LearningLevel;
  onComplete: () => void;
}

function escapeHtmlForDisplay(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function analyzeXssPayload(raw: string): { isDangerous: boolean; findings: string[] } {
  const findings: string[] = [];
  if (/<\s*script/i.test(raw)) findings.push('<script> tag injection');
  if (/on\w+\s*=/i.test(raw)) findings.push('Inline event handler (e.g., onerror=, onload=)');
  if (/javascript\s*:/i.test(raw)) findings.push('javascript: URI scheme');
  if (/<\s*(img|svg|iframe|object)/i.test(raw)) findings.push('Active HTML tag injection');
  return { isDangerous: findings.length > 0, findings };
}

function isSafeHttpsUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export const XssLab: React.FC<Props> = ({ difficulty, onComplete }) => {
  const { lang } = useApp();
  const t = (en: string, ar: string, ku: string) => (lang === 'ar' ? ar : lang === 'ku' ? ku : en);

  const [payload, setPayload] = useState('<img src="x" onerror="alert(\'XSS_DEMO\')">');
  const [renderMode, setRenderMode] = useState<'vulnerable' | 'safe'>('vulnerable');
  const [fixInput, setFixInput] = useState('commentBox.innerHTML = userComment;');
  const [fixVerified, setFixVerified] = useState(false);

  // Advanced mode: URI scheme sanitization check
  const [profileUrl, setProfileUrl] = useState('javascript:alert(document.domain)');
  const [urlPolicyFix, setUrlPolicyFix] = useState('return url;');
  const [urlVerified, setUrlVerified] = useState(false);

  const analysis = useMemo(() => analyzeXssPayload(payload), [payload]);
  const escaped = useMemo(() => escapeHtmlForDisplay(payload), [payload]);
  const urlSafe = useMemo(() => isSafeHttpsUrl(profileUrl), [profileUrl]);

  const handleVerifyFix = () => {
    const normalized = fixInput.trim();
    if (normalized.includes('.textContent') && !normalized.includes('innerHTML')) {
      setFixVerified(true);
      if (difficulty !== 'advanced' || urlVerified) {
        onComplete();
      }
    }
  };

  const handleVerifyUrlFix = () => {
    const norm = urlPolicyFix.trim();
    if (/https:/i.test(norm) && /protocol/i.test(norm) && !/return\s+url\s*;?$/.test(norm)) {
      setUrlVerified(true);
      if (fixVerified) {
        onComplete();
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => {
            setRenderMode('vulnerable');
            if (difficulty === 'beginner') onComplete();
          }}
          className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold border ${
            renderMode === 'vulnerable'
              ? 'border-[var(--status-danger)] bg-[var(--status-danger)]/15 text-[var(--status-danger)]'
              : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-muted)]'
          }`}
        >
          {t('1. Vulnerable Sink (Simulated Unsafe HTML)', '1. المخرج المصاب (HTML غير آمن)', '١. دەرچوونی لاواز (HTML نائارام)')}
        </button>
        <button
          type="button"
          onClick={() => {
            setRenderMode('safe');
            if (difficulty === 'beginner') onComplete();
          }}
          className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold border ${
            renderMode === 'safe'
              ? 'border-[var(--status-success)] bg-[var(--status-success)]/15 text-[var(--status-success)]'
              : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-muted)]'
          }`}
        >
          {t('2. Safe Sink (textContent / Escaped Output)', '2. المخرج الآمن (textContent)', '٢. دەرچوونی سەلامەت (textContent)')}
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="surface-elevated rounded-xl p-4 space-y-3">
          <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            {t('Simulated Comment Input', 'إدخال تعليق تجريبي', 'تێخستنی کۆمێنتی تاقیکاری')}
            <textarea
              rows={3}
              value={payload}
              onChange={(e) => setPayload(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-primary)] p-3 text-xs font-mono text-[var(--text-primary)]"
            />
          </label>
          <div className="flex flex-wrap gap-1.5">
            {[
              '<img src="x" onerror="alert(\'XSS\')">',
              '<script>fetch("https://evil.example")</script>',
              'Hello team, great briefing!',
            ].map((sample) => (
              <button
                key={sample}
                type="button"
                onClick={() => setPayload(sample)}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-2.5 py-1 text-[11px] font-mono text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                {sample.slice(0, 28)}...
              </button>
            ))}
          </div>
        </div>

        <div className="surface-elevated rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              {t('Simulated Browser DOM Result', 'نتيجة DOM المحاكاة', 'ئەنجامی DOM لە وێبگەڕدا')}
            </span>
            {renderMode === 'vulnerable' && analysis.isDangerous ? (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--status-danger)]">
                <ShieldAlert className="h-4 w-4" /> {t('Execution Triggered (Simulated)', 'تم رصد تنفيذ خطير (محاكى)', 'جێبەجێکردن چالاک کرا (هاوشێوە)')}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--status-success)]">
                <ShieldCheck className="h-4 w-4" /> {t('Safely Rendered as Literal Text', 'عُرض كنص آمن فقط', 'وەک دەقی ئاسایی پارێزراو پیشاندرا')}
              </span>
            )}
          </div>

          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-3 space-y-2 text-xs font-mono">
            {renderMode === 'vulnerable' ? (
              <>
                <div className="text-[var(--text-muted)]">
                  DOM: <code>el.innerHTML = userInput;</code>
                </div>
                {analysis.isDangerous ? (
                  <div className="rounded-lg border border-[var(--status-danger)]/40 bg-[var(--status-danger)]/10 p-2.5 text-[var(--status-danger)]">
                    [ISOLATED SANDBOX] Unsafe parser detected: {analysis.findings.join(', ')}. Attacker JS would run inside the victim&apos;s browser session!
                  </div>
                ) : (
                  <div className="text-[var(--text-primary)]">Rendered HTML: {payload}</div>
                )}
              </>
            ) : (
              <>
                <div className="text-[var(--text-muted)]">
                  DOM: <code>el.textContent = userInput;</code>
                </div>
                <div className="text-[var(--accent-cyan)] break-all">Escaped entities: {escaped}</div>
                <div className="rounded-lg border border-[var(--status-success)]/35 bg-[var(--status-success)]/10 p-2 text-[var(--text-primary)]">
                  Visible text: {payload}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Remediation code exercise */}
      <div className="rounded-xl border border-[var(--border-accent)] bg-[var(--accent-cyan-soft)] p-4 space-y-3">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--accent-cyan)]">
          <Code2 className="h-4 w-4" />
          {difficulty === 'beginner'
            ? t('Defensive Takeaway', 'الخلاصة الدفاعية', 'ئەنجامی بەرگری')
            : t('Code Remediation: Replace unsafe sink with textContent', 'إصلاح الشيفرة: استبدل innerHTML بـ textContent', 'چاکسازی کۆد: innerHTML بگۆڕە بۆ textContent')}
        </div>
        <p className="text-sm text-[var(--text-primary)]">
          {difficulty === 'beginner'
            ? t(
                'Toggle between Vulnerable and Safe mode above, then change `innerHTML` to `textContent` below.',
                'بدّل بين الوضع المصاب والآمن أعلاه، ثم غيّر `innerHTML` إلى `textContent` أدناه.',
                'لە سەرەوە دۆخەکان تاقی بکەرەوە، پاشان `innerHTML` بگۆڕە بۆ `textContent`.',
              )
            : t(
                'Edit this JavaScript line so userComment is inserted safely as plain text without parsing HTML tags:',
                'عدّل سطر JavaScript التالي لإدراج النص بأمان دون تفسير وسوم HTML:',
                'ئەم دێڕە کۆدە چاک بکە بۆ ئەوەی وەک دەقی ئاسایی پیشان بدرێت:',
              )}
        </p>
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={fixInput}
            onChange={(e) => {
              setFixInput(e.target.value);
              setFixVerified(false);
            }}
            className="flex-1 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-secondary)] px-3 py-2 text-xs font-mono text-[var(--text-primary)]"
          />
          <button type="button" onClick={handleVerifyFix} className="btn-primary rounded-xl px-4 py-2 text-xs shrink-0">
            {t('Verify Remediation', 'التحقق من الإصلاح', 'پشکنینی چاکسازی')}
          </button>
        </div>
        {fixVerified && (
          <div className="text-xs font-semibold text-[var(--status-success)]">
            {t(
              'Verified! Using `textContent` (plus a strict CSP) prevents DOM XSS injection.',
              'تم التحقق! استخدام `textContent` مع CSP يمنع حقن DOM XSS.',
              'سەلمێندرا! بەکارهێنانی `textContent` لەگەڵ CSP ڕێگری لە XSS دەکات.',
            )}
          </div>
        )}
      </div>

      {/* Advanced: Attribute / URI scheme XSS defense */}
      {difficulty === 'advanced' && (
        <div className="surface-elevated rounded-xl p-4 space-y-3 border border-[var(--accent-violet)]/40">
          <div className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-violet)]">
            {t(
              'Advanced Audit: URI Attribute XSS (javascript: scheme)',
              'تدقيق متقدم: ثغرة الروابط (javascript:)',
              'پشکنینی پێشکەوتوو: کەلێنی بەستەر (javascript:)',
            )}
          </div>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
            {t(
              'Even when using React or escaped text, passing an unvalidated URL into `<a href={profileUrl}>` allows `javascript:` execution. Test a URL and write a `new URL(url).protocol === "https:"` allow-list guard below:',
              'حتى مع الترميز، تمرير رابط غير مفحوص إلى `href` قد يسمح بتنفيذ `javascript:`. اكتب فحص السماح لبروتوكول `https:` أدناه:',
              'تەنانەت لەگەڵ کۆدکردنیشدا، دانانی بەستەری نەپشکنراو لە `href` ڕێگە بە `javascript:` دەدات. لە خوارەوە مەرجی `protocol === "https:"` بنووسە:',
            )}
          </p>
          <div className="grid gap-3 sm:grid-cols-2 text-xs">
            <input
              type="text"
              value={profileUrl}
              onChange={(e) => setProfileUrl(e.target.value)}
              className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-primary)] px-3 py-2 font-mono text-[var(--text-primary)]"
            />
            <div className={`rounded-xl border p-2.5 font-mono ${urlSafe ? 'border-[var(--status-success)]/40 text-[var(--status-success)]' : 'border-[var(--status-danger)]/40 text-[var(--status-danger)]'}`}>
              {urlSafe ? 'ALLOW: Safe HTTP(S) URL' : 'BLOCKED: Dangerous or invalid URI scheme'}
            </div>
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={urlPolicyFix}
              onChange={(e) => {
                setUrlPolicyFix(e.target.value);
                setUrlVerified(false);
              }}
              placeholder='if (new URL(url).protocol === "https:") return url;'
              className="flex-1 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-primary)] px-3 py-2 text-xs font-mono text-[var(--text-primary)]"
            />
            <button type="button" onClick={handleVerifyUrlFix} className="btn-secondary rounded-xl px-4 py-2 text-xs shrink-0">
              {t('Verify URI Guard', 'التحقق من فحص الرابط', 'پشکنینی پاراستنی بەستەر')}
            </button>
          </div>
          {urlVerified && (
            <div className="text-xs font-semibold text-[var(--status-success)]">
              {t('Verified! Protocol allow-listing blocks `javascript:` and `data:` links.', 'تم التحقق! قائمة السماح بالبروتوكول تمنع روابط `javascript:`.', 'سەلمێندرا! پشکنینی پڕۆتۆکۆڵ ڕێگری لە `javascript:` دەکات.')}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
