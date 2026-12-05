import React, { useMemo, useState } from 'react';
import { Search, Flag, CheckCircle2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { LearningLevel } from '../../types/core';

interface Props {
  difficulty: LearningLevel;
  onComplete: () => void;
}

interface LogEvent {
  id: string;
  ts: string;
  source: 'IdP' | 'Endpoint' | 'Proxy' | 'Audit';
  detail: string;
  isIoc: boolean;
  minLevel?: LearningLevel;
}

const FICTIONAL_EVIDENCE: LogEvent[] = [
  { id: 'ev-1', ts: '09:02:11Z', source: 'IdP', detail: 'user=noor.a | ip=198.51.100.12 | mfa=passkey | result=SUCCESS', isIoc: false },
  { id: 'ev-2', ts: '09:14:40Z', source: 'IdP', detail: 'user=tariq.m | ip=203.0.113.88 (Hosting ASN) | mfa=NONE | result=SUCCESS', isIoc: true },
  { id: 'ev-3', ts: '09:16:05Z', source: 'Endpoint', detail: 'host=WS-DEV-04 | proc=git.exe pull origin main', isIoc: false },
  {
    id: 'ev-3b',
    ts: '09:16:40Z',
    source: 'Endpoint',
    detail: 'host=BKUP-01 | proc=/usr/bin/rsync --archive /srv/docs /mnt/immutable-bak (scheduled job)',
    isIoc: false,
    minLevel: 'intermediate',
  },
  { id: 'ev-4', ts: '09:17:22Z', source: 'Endpoint', detail: 'host=WS-FIN-09 | proc=powershell.exe -enc SQBFAFgAIAAoAE4AZQB3AC0ATwBiAGoAZQBjAHQA', isIoc: true },
  {
    id: 'ev-4b',
    ts: '09:18:10Z',
    source: 'Audit',
    detail: 'host=WS-FIN-09 | auditd: /var/log/auth.log truncated (ctime=09:18:10Z != mtime=08:00:00Z)',
    isIoc: true,
    minLevel: 'advanced',
  },
  { id: 'ev-5', ts: '09:19:03Z', source: 'Proxy', detail: 'src=10.12.4.19 | dest=cdn.updates-mirror.example | method=POST | bytes=48200000', isIoc: true },
  {
    id: 'ev-5b',
    ts: '09:20:00Z',
    source: 'Audit',
    detail: 'host=NTP-CORE | chronyd offset=+0.002s (time sync healthy across SIEM & IdP)',
    isIoc: false,
    minLevel: 'intermediate',
  },
  { id: 'ev-6', ts: '09:22:10Z', source: 'Proxy', detail: 'src=10.12.2.8 | dest=api.cyberzi-demo.internal | method=GET | bytes=1420', isIoc: false },
];

export const ForensicsLab: React.FC<Props> = ({ difficulty, onComplete }) => {
  const { lang } = useApp();
  const t = (en: string, ar: string, ku: string) => (lang === 'ar' ? ar : lang === 'ku' ? ku : en);

  const [query, setQuery] = useState('');
  const [flagged, setFlagged] = useState<string[]>([]);
  const [conclusion, setConclusion] = useState('');
  const [feedback, setFeedback] = useState('');

  const visibleEvidence = useMemo(() => {
    const rank: Record<LearningLevel, number> = { beginner: 0, intermediate: 1, advanced: 2 };
    return FICTIONAL_EVIDENCE.filter((ev) => rank[difficulty] >= rank[ev.minLevel || 'beginner']);
  }, [difficulty]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return visibleEvidence;
    return visibleEvidence.filter(
      (ev) => ev.detail.toLowerCase().includes(q) || ev.source.toLowerCase().includes(q) || ev.ts.toLowerCase().includes(q),
    );
  }, [query, visibleEvidence]);

  const toggleFlag = (id: string) => {
    setFlagged((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleSubmit = () => {
    const iocIds = visibleEvidence.filter((e) => e.isIoc).map((e) => e.id);
    const hasAllIocs = iocIds.every((id) => flagged.includes(id)) && flagged.length === iocIds.length;
    if (!hasAllIocs) {
      setFeedback(
        t(
          `Check your flagged artifacts: ${iocIds.length} malicious IOCs are present (ignore benign git/rsync/chronyd records).`,
          `تحقق من المؤشرات المحددة: يوجد ${iocIds.length} مؤشرات خبيثة حقيقية (تجاهل السجلات النظامية السليمة).`,
          `بەڵگە دیاریکراوەکان بپشکنە: ${iocIds.length} نیشانەی مەترسیداری ڕاستەقینە هەن.`,
        ),
      );
      return;
    }
    if (conclusion !== 'cred-exec-exfil') {
      setFeedback(
        t(
          'All IOCs are correctly flagged! Now select the timeline conclusion supported by the evidence.',
          'تم تعليم جميع المؤشرات بدقة! اختر الآن الاستنتاج الزمني المدعوم بالأدلة.',
          'هەموو نیشانەکان دروست دیاری کران! ئێستا دەرەنجامی کاتبەندی هەڵبژێرە.',
        ),
      );
      return;
    }
    setFeedback(
      t(
        'Verified! You separated genuine indicators from benign decoys and reconstructed the exact timeline.',
        'تم التحقق! فصلت الأدلة الحقيقية عن الأحداث البريئة وأعدت بناء الخط الزمني بدقة.',
        'سەلمێندرا! نیشانە ڕاستەقینەکانت جیا کردەوە و کاتبەندی هێرشەکەت دروست کردەوە.',
      ),
    );
    onComplete();
  };

  return (
    <div className="space-y-6">
      {difficulty === 'beginner' && (
        <div className="rounded-xl border border-[var(--border-accent)] bg-[var(--accent-cyan-soft)] p-3.5 text-xs sm:text-sm text-[var(--text-primary)]">
          <strong>{t('Guided Beginner Route:', 'مسار المبتدئ:', 'ڕێنمایی سەرەتایی:')}</strong>{' '}
          {t(
            'Look for (1) a login with mfa=NONE, (2) an obfuscated powershell.exe -enc command, and (3) a large 48 MB POST upload.',
            'ابحث عن: (1) دخول بدون mfa=NONE، (2) أمر powershell.exe -enc مشفّر، (3) رفع بيانات 48 MB عبر POST.',
            'بگەڕێ بۆ: (١) چوونەژوورەوە بە mfa=NONE، (٢) فەرمانی powershell.exe -enc، (٣) ناردنی 48 MB داتا.',
          )}
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-[var(--text-muted)] absolute top-3 start-3" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t(
              'Filter logs by IP, user, process, or source...',
              'تصفية السجلات حسب IP أو المستخدم أو العملية...',
              'پاڵاوتنی لۆگەکان بەپێی IP یان بەکارهێنەر...',
            )}
            className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-primary)] ps-9 pe-3 py-2 text-xs sm:text-sm text-[var(--text-primary)]"
          />
        </div>
        <div className="text-xs font-mono text-[var(--accent-cyan)]">
          {t('Flagged artifacts:', 'المؤشرات المحددة:', 'دیاریکراوەکان:')} {flagged.length}
        </div>
      </div>

      <div className="space-y-2">
        {filtered.map((ev) => {
          const isFlagged = flagged.includes(ev.id);
          return (
            <div
              key={ev.id}
              className={`rounded-xl border p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs font-mono ${
                isFlagged
                  ? 'border-[var(--accent-violet)] bg-[var(--accent-violet-soft)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-primary)]'
              }`}
            >
              <div className="space-y-1 sm:space-y-0 sm:flex sm:items-center sm:gap-3 overflow-x-auto">
                <span className="text-[var(--text-muted)] shrink-0">{ev.ts}</span>
                <span className="rounded bg-[var(--bg-elevated)] px-2 py-0.5 text-[var(--accent-cyan)] shrink-0">{ev.source}</span>
                <span className="text-[var(--text-primary)] break-all">{ev.detail}</span>
              </div>
              <button
                type="button"
                onClick={() => toggleFlag(ev.id)}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 font-sans text-xs font-semibold shrink-0 border ${
                  isFlagged
                    ? 'bg-[var(--accent-violet)] text-white border-transparent'
                    : 'border-[var(--border-strong)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Flag className="h-3 w-3" />
                {isFlagged ? t('Flagged', 'معلّم', 'دیاریکرا') : t('Flag IOC', 'تحديد كمؤشر', 'نیشانەکردن')}
              </button>
            </div>
          );
        })}
      </div>

      <div className="surface-elevated rounded-xl p-4 space-y-3">
        <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
          {t('Forensic Timeline Conclusion', 'الاستنتاج الزمني للتحقيق', 'دەرەنجامی کاتبەندی لێکۆڵینەوە')}
        </div>
        <select
          value={conclusion}
          onChange={(e) => setConclusion(e.target.value)}
          className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-secondary)] px-3 py-2.5 text-sm text-[var(--text-primary)]"
        >
          <option value="">
            {t('-- Select evidence-backed conclusion --', '-- اختر الاستنتاج المدعوم بالأدلة --', '-- دەرەنجامی سەلمێنراو هەڵبژێرە --')}
          </option>
          <option value="false-positive">Routine software update by developer workstation</option>
          <option value="cred-exec-exfil">
            MFA-less login (09:14Z) → Encoded PowerShell execution (09:17Z) → Outbound data staging POST (09:19Z)
          </option>
          <option value="ddos">External volumetric DDoS against DNS server</option>
        </select>

        <button type="button" onClick={handleSubmit} className="btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm">
          <CheckCircle2 className="h-4 w-4" />
          {t('Submit Forensic Report', 'إرسال تقرير التحقيق', 'ناردنی ڕاپۆرتی لێکۆڵینەوە')}
        </button>

        {feedback && <p className="text-xs sm:text-sm text-[var(--accent-cyan)] font-medium">{feedback}</p>}
      </div>
    </div>
  );
};
