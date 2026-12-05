import React, { useState } from 'react';
import { Play, ShieldCheck, ShieldAlert } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { LearningLevel } from '../../types/core';

interface Props {
  difficulty: LearningLevel;
  onComplete: () => void;
}

export const NetworkLab: React.FC<Props> = ({ difficulty, onComplete }) => {
  const { lang } = useApp();
  const t = (en: string, ar: string, ku: string) => (lang === 'ar' ? ar : lang === 'ku' ? ku : en);

  const [blockPublicDb, setBlockPublicDb] = useState(false);
  const [segmentVlan, setSegmentVlan] = useState(false);
  const [restrictEgress, setRestrictEgress] = useState(false);
  const [restrictSshBastion, setRestrictSshBastion] = useState(false);
  const [openAnyOutbound, setOpenAnyOutbound] = useState(false); // Advanced misconfiguration trap
  const [probeRan, setProbeRan] = useState(false);

  const needsBastion = difficulty !== 'beginner';
  const isHardened =
    blockPublicDb && segmentVlan && restrictEgress && (!needsBastion || restrictSshBastion) && !openAnyOutbound;

  const flows = [
    {
      name: 'HTTPS (443) Internet -> DMZ Web Gateway',
      safe: true,
      note: t('Expected public web traffic terminated safely in DMZ.', 'حركة الويب العامة تصل بأمان إلى منطقة DMZ فقط.', 'ترافیکی وێبی گشتی بە سەلامەتی لە DMZ دەوەستێت.'),
    },
    {
      name: 'PostgreSQL (5432) Internet -> Core Database',
      safe: blockPublicDb,
      note: blockPublicDb
        ? t('Blocked at Edge Firewall; DB only accepts connections from DMZ App Tier.', 'محجوب على الجدار الخارجي؛ قاعدة البيانات تقبل DMZ فقط.', 'لە فایەروۆڵ ڕاگیرا؛ داتابەیس تەنها DMZ قبوڵ دەکات.')
        : t('CRITICAL: Database port 5432 is reachable directly from the public internet!', 'خطر حرج: منفذ قاعدة البيانات 5432 مكشوف للإنترنت مباشرة!', 'مەترسیدار: پۆرتی داتابەیس 5432 بۆ ئینتەرنێت کراوەیە!'),
    },
    {
      name: 'Lateral SMB (445) Guest Wi-Fi -> Internal Admin Workstation',
      safe: segmentVlan,
      note: segmentVlan
        ? t('Blocked by VLAN segmentation policy between Guest and Corp Admin subnets.', 'محجوب بسياسة عزل شبكات VLAN.', 'ڕاگیرا بە سیاسەتی دابەشکردنی VLAN.')
        : t('RISK: Flat network lets compromised guest devices scan internal workstations.', 'خطر: الشبكة المسطحة تسمح بالانتشار الجانبي من شبكة الضيوف.', 'مەترسی: تۆڕی تەخت ڕێگە بە گەڕانی ناوخۆیی دەدات.'),
    },
    {
      name: 'Outbound Port 4444 (C2 Beacon) Core DB -> Unknown External IP',
      safe: restrictEgress && !openAnyOutbound,
      note:
        restrictEgress && !openAnyOutbound
          ? t('Blocked by default-deny database egress policy.', 'محجوب بسياسة منع الخروج الافتراضي لقاعدة البيانات.', 'ڕاگیرا بە سیاسەتی ڕێگرتنی دەرچوون.')
          : t('RISK: Unfiltered or Any-Any outbound egress allows reverse shells and exfiltration.', 'خطر: السماح العام بالخروج يتيح القنوات العكسية وتسريب البيانات.', 'مەترسی: دەرچوونی کراوە ڕێگە بە پەیوەندی C2 دەدات.'),
    },
    ...(needsBastion
      ? [
          {
            name: 'Direct SSH (22) Public Internet -> Internal Build Nodes',
            safe: restrictSshBastion,
            note: restrictSshBastion
              ? t('Blocked publicly; administrative SSH requires VPN + MFA Bastion.', 'محجوب خارجياً؛ الإدارة تتطلب بوابة Bastion + MFA.', 'لە دەرەوە ڕاگیرا؛ SSH تەنها لە ڕێگەی Bastion + MFA ڕێگەپێدراوە.')
              : t('RISK: Exposed SSH/22 permits credential stuffing against build servers.', 'خطر: انكشاف SSH/22 يعرّض خوادم البناء لهجمات التخمين.', 'مەترسی: SSH/22 کراوەیە بۆ هێرشی وشەی نهێنی.'),
          },
        ]
      : []),
  ];

  const runSimulation = () => {
    setProbeRan(true);
    if (isHardened) {
      onComplete();
    }
  };

  const controls = [
    {
      checked: blockPublicDb,
      onChange: setBlockPublicDb,
      title: t('1. Restrict DB Port 5432', '1. تقييد منفذ قاعدة البيانات 5432', '١. سنووردارکردنی پۆرتی داتابەیس 5432'),
      desc:
        difficulty === 'beginner'
          ? t('Block direct internet access to PostgreSQL (5432).', 'امنع الوصول المباشر للإنترنت إلى قاعدة البيانات.', 'ڕێگە لە دەستگەیشتنی ڕاستەوخۆ بە داتابەیس بگرە.')
          : 'Enforce DMZ-only DB ingress ACL.',
    },
    {
      checked: segmentVlan,
      onChange: setSegmentVlan,
      title: t('2. Isolate Guest & Admin VLANs', '2. عزل شبكات الضيوف والإدارة (VLAN)', '٢. جیاکردنەوەی VLAN ی میوان و کارگێڕی'),
      desc:
        difficulty === 'beginner'
          ? t('Separate guest Wi-Fi from internal admin hosts.', 'افصل واي فاي الضيوف عن أجهزة الإدارة.', 'وایفایا میوان لە ئامێرە ناوخۆییەکان جیا بکەرەوە.')
          : 'Block east-west SMB/445 across VLANs.',
    },
    {
      checked: restrictEgress,
      onChange: setRestrictEgress,
      title: t('3. Default-Deny DB Egress', '3. المنع الافتراضي لخروج قاعدة البيانات', '٣. ڕێگرتنی بنەڕەتی دەرچوونی داتابەیس'),
      desc:
        difficulty === 'beginner'
          ? t('Prevent internal databases from calling out to unknown IPs.', 'امنع قواعد البيانات من الاتصال بعناوين خارجية.', 'ڕێگری لە داتابەیس بکە پەیوەندی دەرەکی بکاتەوە.')
          : 'Enforce strict egress allow-list on Core Tier.',
    },
    ...(needsBastion
      ? [
          {
            checked: restrictSshBastion,
            onChange: setRestrictSshBastion,
            title: t('4. Require MFA Bastion for SSH/22', '4. حصر SSH/22 عبر بوابة Bastion وMFA', '٤. سنووردارکردنی SSH/22 بۆ Bastion + MFA'),
            desc: t('Deny direct internet SSH; allow only authenticated Bastion jump host.', 'منع SSH المباشر من الإنترنت واشتراط Bastion.', 'ڕێگرتن لە SSH ی ڕاستەوخۆ لە ئینتەرنێتەوە.'),
          },
        ]
      : []),
    ...(difficulty === 'advanced'
      ? [
          {
            checked: openAnyOutbound,
            onChange: setOpenAnyOutbound,
            title: t('Legacy Rule: Permit Any Outbound Egress (0.0.0.0/0)', 'قاعدة قديمة: السماح بكل الاتصال الصادر (0.0.0.0/0)', 'یاسای کۆن: ڕێگەپێدانی هەموو دەرچوونێک'),
            desc: 'Legacy exception requested for convenience — evaluate whether this undermines egress isolation.',
          },
        ]
      : []),
  ];

  return (
    <div className="space-y-6">
      {/* Interactive SVG Topology */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-4 overflow-x-auto">
        <svg viewBox="0 0 760 190" className="w-full min-w-[560px] h-auto" role="img" aria-label="Interactive network topology">
          <line x1="95" y1="95" x2="235" y2="95" stroke="var(--accent-cyan)" strokeWidth="2.5" />
          <line
            x1="285"
            y1="95"
            x2="430"
            y2="55"
            stroke={blockPublicDb ? 'var(--accent-cyan)' : 'var(--status-danger)'}
            strokeWidth="2.5"
            strokeDasharray={blockPublicDb ? undefined : '6 4'}
          />
          <line
            x1="285"
            y1="95"
            x2="430"
            y2="135"
            stroke={segmentVlan && (!needsBastion || restrictSshBastion) ? 'var(--status-success)' : 'var(--status-warning)'}
            strokeWidth="2.5"
            strokeDasharray={segmentVlan ? undefined : '6 4'}
          />
          <line
            x1="540"
            y1="55"
            x2="655"
            y2="55"
            stroke={restrictEgress && !openAnyOutbound ? 'var(--status-success)' : 'var(--status-danger)'}
            strokeWidth="2.5"
          />

          {[
            { x: 20, y: 65, w: 90, label: 'Internet', sub: 'Untrusted' },
            { x: 200, y: 65, w: 105, label: 'Edge Firewall', sub: blockPublicDb ? 'Strict ACL' : 'Permissive' },
            { x: 425, y: 25, w: 120, label: 'DMZ + Core DB', sub: restrictEgress && !openAnyOutbound ? 'Egress Deny' : 'Open Outbound' },
            { x: 425, y: 105, w: 120, label: 'Admin Subnet', sub: segmentVlan ? 'VLAN Isolated' : 'Flat LAN' },
            { x: 645, y: 25, w: 95, label: 'External C2', sub: restrictEgress && !openAnyOutbound ? 'Blocked' : 'Reachable' },
          ].map((n) => (
            <g key={n.label}>
              <rect
                x={n.x}
                y={n.y}
                width={n.w}
                height="58"
                rx="10"
                fill="var(--bg-secondary)"
                stroke="var(--border-strong)"
                strokeWidth="1.5"
              />
              <text x={n.x + n.w / 2} y={n.y + 25} textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="700">
                {n.label}
              </text>
              <text x={n.x + n.w / 2} y={n.y + 42} textAnchor="middle" fill="var(--accent-cyan)" fontSize="10">
                {n.sub}
              </text>
            </g>
          ))}
        </svg>
      </div>

      {/* Controls */}
      <div className="grid gap-3 md:grid-cols-2">
        {controls.map((ctrl) => (
          <label
            key={ctrl.title}
            className={`surface-elevated rounded-xl p-4 cursor-pointer border transition-colors ${
              ctrl.checked ? 'border-[var(--accent-cyan)]' : 'border-[var(--border-subtle)]'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <input
                type="checkbox"
                checked={ctrl.checked}
                onChange={(e) => ctrl.onChange(e.target.checked)}
                className="accent-[var(--accent-cyan)] h-4 w-4"
              />
              <span className="text-sm font-semibold text-[var(--text-primary)]">{ctrl.title}</span>
            </div>
            <p className="text-xs text-[var(--text-muted)] mt-1.5">{ctrl.desc}</p>
          </label>
        ))}
      </div>

      <button type="button" onClick={runSimulation} className="btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm">
        <Play className="h-4 w-4" />
        {t('Run Simulated Traffic Audit', 'تشغيل فحص حركة الشبكة المحاكى', 'پشکنینی ترافیکی تۆڕ ئەنجام بدە')}
      </button>

      {probeRan && (
        <div className="space-y-2.5">
          {flows.map((f) => (
            <div
              key={f.name}
              className={`rounded-xl border p-3.5 flex items-start gap-3 text-xs sm:text-sm ${
                f.safe
                  ? 'border-[var(--status-success)]/40 bg-[var(--status-success)]/10'
                  : 'border-[var(--status-danger)]/40 bg-[var(--status-danger)]/10'
              }`}
            >
              {f.safe ? (
                <ShieldCheck className="h-4 w-4 text-[var(--status-success)] shrink-0 mt-0.5" />
              ) : (
                <ShieldAlert className="h-4 w-4 text-[var(--status-danger)] shrink-0 mt-0.5" />
              )}
              <div>
                <div className="font-semibold text-[var(--text-primary)]">{f.name}</div>
                <div className="text-[var(--text-muted)]">{f.note}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
