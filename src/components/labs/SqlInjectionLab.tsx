import React, { useState } from 'react';
import { Database, ShieldCheck, ShieldAlert } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { LearningLevel } from '../../types/core';

interface Props {
  difficulty: LearningLevel;
  onComplete: () => void;
}

const MOCK_USERS = [
  { id: 1, username: 'layla', role: 'learner' },
  { id: 2, username: 'karim', role: 'analyst' },
  { id: 3, username: 'admin_demo', role: 'administrator' },
];

export const SqlInjectionLab: React.FC<Props> = ({ difficulty, onComplete }) => {
  const { lang } = useApp();
  const t = (en: string, ar: string, ku: string) => (lang === 'ar' ? ar : lang === 'ku' ? ku : en);

  const [usernameInput, setUsernameInput] = useState("' OR '1'='1");
  const [mode, setMode] = useState<'vulnerable' | 'parameterized'>('vulnerable');
  const [codeFix, setCodeFix] = useState('db.query("SELECT id, username, role FROM users WHERE username = ?", [usernameInput]);');
  const [fixResult, setFixResult] = useState('');
  const [sortChoice, setSortChoice] = useState('');
  const [sortResult, setSortResult] = useState('');

  const isBypassPayload = /('\s*or\s*'1'\s*=\s*'1|"\s*or\s*"1"\s*=\s*"1|--)/i.test(usernameInput);
  const returnedRows =
    mode === 'vulnerable'
      ? isBypassPayload
        ? MOCK_USERS
        : MOCK_USERS.filter((u) => u.username === usernameInput)
      : MOCK_USERS.filter((u) => u.username === usernameInput);

  const builtQuery =
    mode === 'vulnerable'
      ? `SELECT id, username, role FROM users WHERE username = '${usernameInput}'`
      : `SELECT id, username, role FROM users WHERE username = $1  -- bound parameter: ["${usernameInput}"]`;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => {
            setMode('vulnerable');
            if (difficulty === 'beginner') onComplete();
          }}
          className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold border ${
            mode === 'vulnerable'
              ? 'border-[var(--status-danger)] bg-[var(--status-danger)]/15 text-[var(--status-danger)]'
              : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-muted)]'
          }`}
        >
          {t('Unsafe String Concatenation', 'دمج النصوص غير الآمن', 'تێکەڵکردنی نائارامی دەق')}
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('parameterized');
            if (difficulty === 'beginner') onComplete();
          }}
          className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold border ${
            mode === 'parameterized'
              ? 'border-[var(--status-success)] bg-[var(--status-success)]/15 text-[var(--status-success)]'
              : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-muted)]'
          }`}
        >
          {t('Safe Parameterized Query', 'الاستعلام المعلمي الآمن', 'داواکاری پارامیتەرکراوی سەلامەت')}
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="surface-elevated rounded-xl p-4 space-y-3">
          <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            {t('Simulated Login Lookup Input', 'مدخل البحث التجريبي', 'تێخستنی گەڕانی تاقیکاری')}
            <input
              type="text"
              value={usernameInput}
              onChange={(e) => setUsernameInput(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-primary)] px-3 py-2 text-xs font-mono text-[var(--text-primary)]"
            />
          </label>
          <div className="flex flex-wrap gap-1.5">
            {['layla', "' OR '1'='1", "admin_demo'--"].map((sample) => (
              <button
                key={sample}
                type="button"
                onClick={() => setUsernameInput(sample)}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-2.5 py-1 text-[11px] font-mono text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                {sample}
              </button>
            ))}
          </div>
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-3 text-xs font-mono text-[var(--accent-cyan)] break-all">
            {builtQuery}
          </div>
        </div>

        <div className="surface-elevated rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="inline-flex items-center gap-1.5 text-[var(--text-muted)]">
              <Database className="h-4 w-4 text-[var(--accent-cyan)]" />{' '}
              {t(`Toy Table Output (${returnedRows.length} rows)`, `مخرجات الجدول التجريبي (${returnedRows.length} صفوف)`, `ئەنجامی خشتە (${returnedRows.length} ڕیز)`)}
            </span>
            {mode === 'vulnerable' && isBypassPayload ? (
              <span className="inline-flex items-center gap-1 text-[var(--status-danger)]">
                <ShieldAlert className="h-4 w-4" /> {t('Logic Manipulated!', 'تم التلاعب بمنطق الاستعلام!', 'لۆجیک دەستکاری کرا!')}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-[var(--status-success)]">
                <ShieldCheck className="h-4 w-4" /> {t('Query Structure Preserved', 'بنية الاستعلام محمية', 'پێکهاتەی داواکاری پارێزراوە')}
              </span>
            )}
          </div>
          <pre className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-3 text-xs text-[var(--text-primary)] overflow-x-auto">
            <code>{JSON.stringify(returnedRows, null, 2)}</code>
          </pre>
        </div>
      </div>

      <div className="rounded-xl border border-[var(--border-accent)] bg-[var(--accent-cyan-soft)] p-4 space-y-2.5">
        <div className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-cyan)]">
          {difficulty === 'beginner'
            ? t('Secure Coding Principle', 'مبدأ البرمجة الآمنة', 'بنەمای کۆدنووسی سەلامەت')
            : t('Parameterized Query Check', 'فحص الاستعلام المعلمي', 'پشکنینی داواکاری پارامیتەرکراو')}
        </div>
        <p className="text-xs sm:text-sm text-[var(--text-primary)]">
          {t(
            'Verify a parameterized query pattern (using ? or $1 placeholders and a parameter array instead of + or template string interpolation):',
            'تحقق من نمط الاستعلام المعلمي (باستخدام ? أو $1 ومصفوفة معاملات بدلاً من + أو دمج النصوص):',
            'شێوازی داواکاری پارامیتەرکراو بپشکنە (بەکارهێنانی ? یان $1 لە جیاتی تێکەڵکردنی دەق):',
          )}
        </p>
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={codeFix}
            onChange={(e) => setCodeFix(e.target.value)}
            className="flex-1 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-secondary)] px-3 py-2 text-xs font-mono text-[var(--text-primary)]"
          />
          <button
            type="button"
            onClick={() => {
              const ok = /(\?|\$1)/.test(codeFix) && !codeFix.includes('${') && !codeFix.includes(' + ');
              setFixResult(
                ok
                  ? t(
                      'Verified! Bound parameters guarantee user input is treated strictly as data, never SQL syntax.',
                      'تم التحقق! المعاملات المربوطة تعامل مدخلات المستخدم كبيانات فقط وليس كأوامر SQL.',
                      'سەلمێندرا! پارامیتەرە بەستراوەکان وەک داتا مامەڵە لەگەڵ تێخستن دەکەن نەک فەرمانی SQL.',
                    )
                  : t(
                      'Unsafe pattern detected: avoid string concatenation (+) or ${...} interpolation; use ? or $1 with a parameter array.',
                      'نمط غير آمن: تجنب (+) أو ${...} واستخدم ? أو $1 مع مصفوفة معاملات.',
                      'شێوازی نائارام: دووربکەوە لە (+) یان ${...} و تەنها ? یان $1 بەکاربهێنە.',
                    ),
              );
              if (ok && difficulty !== 'advanced') onComplete();
            }}
            className="btn-primary rounded-xl px-4 py-2 text-xs shrink-0"
          >
            {t('Check Code', 'فحص الشيفرة', 'پشکنینی کۆد')}
          </button>
        </div>
        {fixResult && <p className="text-xs font-medium text-[var(--accent-cyan)]">{fixResult}</p>}
      </div>

      {difficulty === 'advanced' && (
        <div className="surface-elevated rounded-xl p-4 space-y-3 border border-[var(--accent-violet)]/40">
          <div className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-violet)]">
            {t('Advanced Engineering: Dynamic ORDER BY Columns', 'سؤال متقدم: حماية الترتيب الديناميكي ORDER BY', 'پێشکەوتوو: پاراستنی ORDER BY')}
          </div>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
            {t(
              'Prepared-statement placeholders (?) cannot bind SQL column identifiers in ORDER BY clauses. How do you safely let users choose a sort column?',
              'معاملات (?) لا يمكنها ربط أسماء الأعمدة في ORDER BY. كيف تسمح بالفرز بأمان؟',
              'نیشانەی (?) ناتوانێت ناوی ستوون لە ORDER BY ببەستێتەوە. چۆن بە سەلامەتی ڕیزکردن جێبەجێ دەکەیت؟',
            )}
          </p>
          <select
            value={sortChoice}
            onChange={(e) => {
              const val = e.target.value;
              setSortChoice(val);
              if (val === 'allowlist') {
                setSortResult(
                  t(
                    'Correct! Map user keys through a strict server-side allow-list dictionary before interpolating fixed column names.',
                    'صحيح! اربط المدخل بقائمة سماح صارمة في الخادم (Allow-List) قبل اختيار اسم العمود.',
                    'دروستە! تەنها لە ڕێگەی لیستێکی ڕێگەپێدراوی دیاریکراوەوە (Allow-List) ناوی ستوون هەڵبژێرە.',
                  ),
                );
                onComplete();
              } else if (val) {
                setSortResult(
                  t(
                    'Risky: quotes or client filters do not make arbitrary identifiers safe.',
                    'غير كافٍ: الفحص في المتصفح أو الاقتباس لا يحمي المعرفات العشوائية.',
                    'مەترسیدارە: پشکنینی وێبگەڕ بەس نییە.',
                  ),
                );
              }
            }}
            className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-primary)] px-3 py-2 text-xs sm:text-sm text-[var(--text-primary)]"
          >
            <option value="">{t('-- Choose safe pattern --', '-- اختر النمط الآمن --', '-- شێوازی سەلامەت هەڵبژێرە --')}</option>
            <option value="allowlist">Strict server-side allow-list map (e.g., ALLOWED_COLS[input] || "created_at")</option>
            <option value="quotes">Interpolate user input directly with backticks</option>
            <option value="client">Validate column name only in React frontend</option>
          </select>
          {sortResult && <p className="text-xs font-medium text-[var(--accent-cyan)]">{sortResult}</p>}
        </div>
      )}
    </div>
  );
};
