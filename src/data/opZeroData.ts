import type { LearningLevel, LocalizedText } from '../types/core';

export type OpZeroRoleId = 'threat-intel' | 'forensics' | 'soc' | 'ops-lead';

export interface RoleDefinition {
  id: OpZeroRoleId;
  badgeCode: string;
  title: LocalizedText;
  primaryResponsibility: LocalizedText;
  perspectiveSummary: LocalizedText;
}

export interface OpZeroOption {
  id: 'A' | 'B' | 'C' | 'D' | 'E';
  label: string;
}

export interface DifficultyVariant {
  evidenceBrief: string;
  hint?: string;
  terminologyNote?: string;
  prompt: string;
}

export interface OpZeroQuestion {
  index: number; // 0..6
  stageTitle: string;
  variants: Record<LearningLevel, DifficultyVariant>;
  conditionalNote?: {
    flag: string;
    whenTrue: string;
    whenFalse: string;
  };
  options: OpZeroOption[];
}

export const CASE_001_INFO = {
  code: 'CASE-001',
  title: {
    en: 'CASE 001 — THE SILENT BREACH',
    ar: 'القضية 001 — الاختراق الصامت',
    ku: 'کەیسی 001 — دزەکردنی بێدەنگ',
  },
  organization: 'Vanguardia Cloud Systems (Simulated Multinational Tech Enterprise)',
  disclaimer: {
    en: 'Simulated individual investigation based on realistic enterprise incident patterns (NIST SP 800-61 & MITRE ATT&CK). All organizations, people, IPs, domains, and logs are fictional.',
    ar: 'تحقيق فردي محاكى مستوحى من أنماط حوادث مؤسسية واقعية. جميع المؤسسات والأشخاص والعناوين والسجلات خيالية.',
    ku: 'لێکۆڵینەوەیەکی تاکەکەسی هاوشێوەکراوە؛ هەموو دامەزراوە، کەسایەتی، IP و لۆگەکان خەیاڵین.',
  },
  groundTruth: {
    title: {
      en: 'Case 001 Ground Truth Explanation',
      ar: 'التفسير الكامل للحقيقة الأساسية — القضية 001',
      ku: 'ڕوونکردنەوەی تەواوی ڕاستیی کەیسی 001',
    },
    summary:
      'At 01:41 UTC, an unauthorized actor authenticated to Vanguardia Cloud Systems build node BUILD-LNX-03 using a compromised SSH/service identity (svc-deploy-eu) originating from VPS IP 198.51.100.77 (ASN 209999). Between 01:41 and 01:58 UTC, the actor truncated local /var/log/auth.log (leaving a 19-minute gap still visible in off-host SIEM), added a rogue SSH authorized_keys entry, and deployed a renamed dual-use sync binary (/var/tmp/.cache/svcupd) triggered by a systemd timer (telemetry-sync.timer). At 02:03–02:05 UTC, 1.8 GB of staged build/cache artifacts (.env secrets and CI artifacts) were uploaded to lookalike domain sync-cdn-assets.example. At 02:14 UTC, a separate MFA push fatigue attempt targeted a finance employee via lookalike SSO infrastructure (auth-vanguardia-sso.example), which the employee denied. PROD-DB-01 showed zero direct queries from BUILD-LNX-03, and threat actor attribution remains unconfirmed.',
  },
};

export const OP_ZERO_DIFFICULTIES: {
  id: LearningLevel;
  recommendedFor: LocalizedText;
  title: LocalizedText;
  description: LocalizedText;
}[] = [
  {
    id: 'beginner',
    recommendedFor: {
      en: 'Exhibition Visitors & New Learners',
      ar: 'لزوار المعرض والمبتدئين',
      ku: 'بۆ میوانانی پێشانگا و فێرخوازانی نوێ',
    },
    title: { en: 'Beginner', ar: 'مبتدئ', ku: 'سەرەتایی' },
    description: {
      en: 'Guided case framing, plain-language evidence summaries, key terminology definitions, and helpful investigative hints.',
      ar: 'توجيه واضح، ملخصات مبسطة للأدلة، تعريفات للمصطلحات، وتلميحات مساعدة.',
      ku: 'ڕێنمایی ئاسان، پوختەی سادەی بەڵگەکان، پێناسەی زاراوەکان، و ئاماژەی یارمەتیدەر.',
    },
  },
  {
    id: 'intermediate',
    recommendedFor: {
      en: 'Recommended for Cybersecurity Students',
      ar: 'موصى به لطلبة الأمن السيبراني',
      ku: 'پێشنیارکراوە بۆ خوێندکارانی ئاسایشی سایبەری',
    },
    title: { en: 'Intermediate', ar: 'متوسط', ku: 'ناوەندی' },
    description: {
      en: 'Realistic technical logs, DNS/EDR telemetry, minimal hints, and practical incident trade-offs.',
      ar: 'سجلات تقنية واقعية، قياسات DNS وEDR، تلميحات محدودة، وموازنات عملية.',
      ku: 'لۆگی تەکنیکی ڕاستەقینە، زانیاری DNS و EDR، ئاماژەی کەمتر، و بڕیاری پراکتیکی.',
    },
  },
  {
    id: 'advanced',
    recommendedFor: {
      en: 'Recommended for Advanced Cybersecurity Students',
      ar: 'موصى به لطلبة المستوى المتقدم',
      ku: 'پێشنیارکراوە بۆ خوێندکارانی پێشکەوتوو',
    },
    title: { en: 'Advanced', ar: 'متقدم', ku: 'پێشکەوتوو' },
    description: {
      en: 'Raw ambiguous indicators, benign decoy telemetry, competing hypotheses, zero hints, and subtle trade-offs.',
      ar: 'مؤشرات خام غامضة، أحداث مضللة بريئة، فرضيات متنافسة، دون تلميحات، وموازنات دقيقة.',
      ku: 'نیشانەی خاوی ئاڵۆز، ڕووداوی بێزیانی سەرلێشێوێنەر، گریمانەی جیاواز، بەبێ ئاماژە.',
    },
  },
];

export const OP_ZERO_ROLES: RoleDefinition[] = [
  {
    id: 'threat-intel',
    badgeCode: 'ROLE 01',
    title: {
      en: 'Threat Intelligence Analyst',
      ar: 'محلل استخبارات التهديدات',
      ku: 'شیکارکاری هەواڵگری هەڕەشە',
    },
    primaryResponsibility: {
      en: 'Assess IOCs, pivot across infrastructure, test threat hypotheses, separate facts from attribution guesses, and deliver ATT&CK guidance.',
      ar: 'تقييم المؤشرات، ربط البنية التحتية، اختبار الفرضيات، فصل الحقائق عن التكهنات، وتقديم توصيات استخباراتية.',
      ku: 'هەڵسەنگاندنی نیشانەکان، بەستنەوەی ژێرخان، تاقیکردنەوەی گریمانەکان، و جیاکردنەوەی ڕاستی لە گومان.',
    },
    perspectiveSummary: {
      en: 'Focuses on external domains, TTPs, intelligence confidence, and strategic defense.',
      ar: 'يركّز على النطاقات الخارجية، التكتيكات، موثوقية الاستخبارات، والدفاع الاستراتيجي.',
      ku: 'سەرنج دەخاتە سەر دۆمەینی دەرەکی، شێوازی هێرش (TTP)، و هەواڵگری.',
    },
  },
  {
    id: 'forensics',
    badgeCode: 'ROLE 02',
    title: {
      en: 'Digital Forensics Investigator',
      ar: 'محقق الأدلة الجنائية الرقمية',
      ku: 'لێکۆڵەری بەڵگەی دیجیتاڵی',
    },
    primaryResponsibility: {
      en: 'Preserve volatile evidence, investigate log truncation, analyze host persistence, verify exfiltration scope, and maintain chain of custody.',
      ar: 'حفظ الأدلة المتطايرة، فحص ثغرات السجلات، تحليل الاستمرارية، التحقق من نطاق التسريب، وسلسلة الحفظ.',
      ku: 'پاراستنی بەڵگەی بیرگە، شیکردنەوەی بۆشایی لۆگ، پشکنینی مانەوە (persistence)، و زنجیرەی پاراستن.',
    },
    perspectiveSummary: {
      en: 'Focuses on RAM/disk acquisition, UTC timelines, artifact integrity, and provable scope.',
      ar: 'يركّز على حفظ الذاكرة والقرص، الخط الزمني UTC، سلامة الأدلة، والنطاق المثبت.',
      ku: 'سەرنج دەخاتە سەر کۆکردنەوەی RAM/دیسک، کاتبەندی UTC، و سەلماندنی سنوور.',
    },
  },
  {
    id: 'soc',
    badgeCode: 'ROLE 03',
    title: {
      en: 'SOC Analyst',
      ar: 'محلل مركز عمليات الأمن (SOC)',
      ku: 'شیکارکاری ناوەندی کردارە ئاسایشییەکان (SOC)',
    },
    primaryResponsibility: {
      en: 'Triage queued alerts, correlate EDR/proxy/IdP telemetry, separate false positives from genuine threats, escalate cleanly, and tune detections.',
      ar: 'فرز التنبيهات، ربط قياسات EDR والبروكسي والهوية، تمييز الإنذارات الكاذبة، التصعيد السليم، وتطوير قواعد الكشف.',
      ku: 'پۆلێنکردنی ئاگادارکردنەوەکان، بەستنەوەی EDR و پڕۆکسی، جیاکردنەوەی هەڵە و مەترسی، و بەرزکردنەوە.',
    },
    perspectiveSummary: {
      en: 'Focuses on live alert correlation, cross-environment hunting, and detection engineering.',
      ar: 'يركّز على ربط التنبيهات، الصيد عبر البيئة، وهندسة الكشف.',
      ku: 'سەرنج دەخاتە سەر پێکەوەبەستنی ئاگادارکردنەوەکان و گەڕان لە ناو تۆڕدا.',
    },
  },
  {
    id: 'ops-lead',
    badgeCode: 'ROLE 04',
    title: {
      en: 'Cybersecurity Operations Lead',
      ar: 'قائد عمليات الأمن السيبراني',
      ku: 'سەرپەرشتیاری کردارە ئاسایشییەکان',
    },
    primaryResponsibility: {
      en: 'Evaluate operational risk, coordinate evidence-safe containment, protect business continuity, lead eradication & recovery, and brief leadership.',
      ar: 'تقييم المخاطر التشغيلية، تنسيق الاحتواء الآمن للأدلة، حماية استمرارية الأعمال، قيادة التعافي، وإحاطة الإدارة.',
      ku: 'هەڵسەنگاندنی مەترسی، سنووردارکردنی ورد، پاراستنی بەردەوامی کار، و ڕێنمایی بەڕێوەبردن.',
    },
    perspectiveSummary: {
      en: 'Focuses on operational trade-offs, containment governance, safe recovery, and executive accuracy.',
      ar: 'يركّز على الموازنات التشغيلية، حوكمة الاحتواء، التعافي الآمن، ودقة الإبلاغ التنفيذي.',
      ku: 'سەرنج دەخاتە سەر بڕیاری مەترسی، سنووردارکردنی پارێزراو، و گەڕاندنەوەی سەلامەت.',
    },
  },
];

export const OP_ZERO_QUESTIONS: Record<OpZeroRoleId, OpZeroQuestion[]> = {
  'threat-intel': [
    {
      index: 0,
      stageTitle: 'Stage 1 · External Indicator Triage',
      variants: {
        beginner: {
          evidenceBrief:
            'Overnight monitoring flagged an unusual login to build service account `svc-deploy-eu` from IP `198.51.100.77` (a rented European cloud VPS server), plus a lookup from build server `BUILD-LNX-03` to a brand-new domain `sync-cdn-assets.example` created only 9 days ago.',
          terminologyNote:
            'Passive DNS & WHOIS show historical domain/IP mappings and registration age without contacting the attacker server directly.',
          hint: 'Think about how to gather context safely first without alerting the attacker or accidentally blocking legitimate European users.',
          prompt: 'How should you assess these initial external indicators before briefing responders?',
        },
        intermediate: {
          evidenceBrief:
            'Telemetry: `01:41Z sshd[svc-deploy-eu] src=198.51.100.77 (ASN 209999 - Shared VPS)` | `01:59Z dns_query host=BUILD-LNX-03 qname=sync-cdn-assets.example (created 9 days ago)`.',
          hint: 'Separate shared hosting provider noise from targeted staging infrastructure using passive enrichment.',
          prompt: 'What is the most disciplined first intelligence action on these two indicators?',
        },
        advanced: {
          evidenceBrief:
            'Raw alerts: `[IdP] svc-deploy-eu auth_ok src=198.51.100.77 ASN=209999` | `[DNS] BUILD-LNX-03 -> sync-cdn-assets.example (WHOIS age=9d, shared Let’s Encrypt issuer)` | `[FW] 198.51.100.12 (same ASN) hit public webhook /healthz 200 OK`. Note that ASN 209999 hosts several European B2B SaaS partners.',
          prompt: 'Which intelligence triage decision avoids both premature attribution and collateral business disruption?',
        },
      },
      options: [
        { id: 'A', label: 'Declare confirmed nation-state APT attribution based on the foreign VPS IP and issue an immediate external threat advisory.' },
        { id: 'B', label: 'Submit an emergency block for the entire ASN 209999 /16 prefix on all public customer gateways immediately.' },
        { id: 'C', label: 'Correlate the IP ASN history and 9-day-old domain against passive DNS, WHOIS age, and internal proxy logs to isolate active staging infrastructure safely.' },
        { id: 'D', label: 'Mark both indicators as low-risk hosting noise because European VPS providers frequently host legitimate automation.' },
        { id: 'E', label: 'Record the indicators in your threat platform for passive observation and wait 48 hours before alerting SOC.' },
      ],
    },
    {
      index: 1,
      stageTitle: 'Stage 2 · Infrastructure Pivoting & OPSEC',
      variants: {
        beginner: {
          evidenceBrief:
            'Notice that `sync-cdn-assets.example` closely resembles Vanguardia’s real internal name `cdn-assets-vanguardia.internal`. You want to check whether the same actor registered other lookalike domains.',
          terminologyNote:
            'OPSEC (Operational Security) means investigating an attacker’s servers without revealing your company’s IP or browser details to them.',
          hint: 'Choose an indirect/passive method (TLS certificates and passive DNS) rather than visiting the suspicious domain directly.',
          prompt: 'How should you pivot on `sync-cdn-assets.example` to uncover related attacker infrastructure?',
        },
        intermediate: {
          evidenceBrief:
            'Domain `sync-cdn-assets.example` uses TLS cert `CN=sync-cdn-assets.example` issued 8 days ago and resolves to `198.51.100.77`. You need to discover whether sibling lookalike domains target Vanguardia SSO or staff.',
          hint: 'Pivot via Certificate Transparency logs and passive DNS inside isolated intel tooling.',
          prompt: 'Which pivoting workflow preserves investigator OPSEC while uncovering sibling infrastructure?',
        },
        advanced: {
          evidenceBrief:
            'Pivot targets: `sync-cdn-assets.example` (9d old, A=198.51.100.77, SAN count=1, ACME issuer) and internal reference `cdn-assets-vanguardia.internal`. An analyst offers to curl the domain from the corporate proxy or upload a suspected internal script name to a public multi-scanner.',
          prompt: 'Which infrastructure-pivoting decision maintains strict OPSEC while maximizing cluster visibility?',
        },
      },
      conditionalNote: {
        flag: 'ti_context_verified',
        whenTrue: 'Your Stage 1 passive DNS lookup already flagged anomalous subdomain queries on the same VPS IP.',
        whenFalse: 'Because passive DNS correlation was skipped in Stage 1, you are pivoting from a single raw domain string.',
      },
      options: [
        { id: 'A', label: 'Upload the internal Vanguardia build script and domain list to a public community malware sandbox for quick pivoting.' },
        { id: 'B', label: 'Pivot via Certificate Transparency logs, passive DNS history, and registrant/IP clustering inside isolated threat-intel tooling.' },
        { id: 'C', label: 'Open `https://sync-cdn-assets.example` directly in your corporate workstation browser to inspect the landing page.' },
        { id: 'D', label: 'Query local corporate DNS cache logs only without checking external Certificate Transparency or passive DNS records.' },
        { id: 'E', label: 'Check only single-IP reputation scores for `198.51.100.77` and stop pivoting if no malware hits appear.' },
      ],
    },
    {
      index: 2,
      stageTitle: 'Stage 3 · Threat Hypothesis & TTP Correlation',
      variants: {
        beginner: {
          evidenceBrief:
            'Your infrastructure pivot uncovered a second lookalike domain (`auth-vanguardia-sso.example`), and at 02:14 UTC a finance employee reported receiving an unexpected MFA login approval prompt on their phone.',
          terminologyNote:
            'MFA Fatigue / AiTM (Adversary-in-the-Middle) attacks trick users with fake login pages or repeated approval notifications.',
          hint: 'Connect the fake SSO domain with the unexpected MFA prompt—what kind of attack uses both together?',
          prompt: 'Which threat hypothesis best explains these connected observations?',
        },
        intermediate: {
          evidenceBrief:
            'Correlated signals: `auth-vanguardia-sso.example` (TLS cert issued 6d ago) + 02:14 UTC unsolicited MFA push on finance user + `01:41Z` `svc-deploy-eu` SSH access on `BUILD-LNX-03`.',
          hint: 'Evaluate how lookalike SSO infrastructure and MFA push prompts fit credential-access TTPs.',
          prompt: 'Which working hypothesis should guide SOC and Forensics hunting?',
        },
        advanced: {
          evidenceBrief:
            'Cluster: `auth-vanguardia-sso.example` (6d old) + 02:14Z MFA push denial (finance user) + `01:41Z` `svc-deploy-eu` SSH login from `198.51.100.77` + routine `02:00Z` automated scanner noise on marketing port 443.',
          prompt: 'Which threat hypothesis accurately synthesizes the signal without overreaching into unverified capabilities?',
        },
      },
      options: [
        { id: 'A', label: 'Opportunistic internet port-scanning worms probing public web services.' },
        { id: 'B', label: 'Generic credential compromise, without distinguishing whether lookalike SSO phishing or service-account abuse is active.' },
        { id: 'C', label: 'Imminent ransomware encryption across all corporate endpoints based on the presence of a lookalike domain.' },
        { id: 'D', label: 'Targeted credential-access / AiTM phishing campaign (evidenced by lookalike SSO domain & 02:14 UTC MFA push) alongside service-account exploitation.' },
        { id: 'E', label: 'Deliberate insider sabotage by the finance employee who triggered the 02:14 UTC MFA prompt.' },
      ],
    },
    {
      index: 3,
      stageTitle: 'Stage 4 · Dual-Use Capability Analysis',
      variants: {
        beginner: {
          evidenceBrief:
            'Investigators found a legitimate open-source cloud sync tool (`rclone.exe`) renamed to `svcupd.exe` in a hidden folder, uploading encrypted files to `sync-cdn-assets.example`. Attackers often reuse real admin tools so antivirus does not immediately flag them.',
          terminologyNote:
            'Living-off-the-Land / Dual-Use tools are legitimate utilities abused by attackers. Blocking only one file hash fails if they rename or recompile it.',
          hint: 'Which guidance helps defenders catch the *behavior* rather than just one filename or hash?',
          prompt: 'What intelligence guidance is most valuable to SOC and Detection teams right now?',
        },
        intermediate: {
          evidenceBrief:
            'Recovered artifact: `/var/tmp/.cache/svcupd` (hash matches upstream `rclone` utility) invoked by `systemd` to transfer encrypted archives via HTTPS POST to `sync-cdn-assets.example`.',
          hint: 'Apply the Pyramid of Pain: TTPs and behavioral patterns outlast single file hashes.',
          prompt: 'Which intelligence recommendation delivers the strongest detection durability?',
        },
        advanced: {
          evidenceBrief:
            'Binary `/var/tmp/.cache/svcupd` shares upstream `rclone` sections with minor UPX/string edits; outbound TLS uses standard cipher suites to `sync-cdn-assets.example`. Meanwhile, legitimate engineering runners use `awscli` to `s3.eu-central-1.amazonaws.com`.',
          prompt: 'What capability-analysis guidance best equips Detection Engineering without crippling normal CI workflows?',
        },
      },
      options: [
        { id: 'A', label: 'Prioritize behavioral TTP hunting: anomalous execution of cloud-sync binaries from `/var/tmp`, high-volume HTTPS POSTs to domains <30 days old, and off-hours service token activity.' },
        { id: 'B', label: 'Close the binary finding because `rclone` is a legitimate open-source administrative utility.' },
        { id: 'C', label: 'Deliver a historical report on past cloud-sync breaches without specifying behavioral detection logic for Vanguardia.' },
        { id: 'D', label: 'Instruct SOC to suppress alerts for dual-use utilities in `/var/tmp` so engineering jobs run smoothly.' },
        { id: 'E', label: 'Distribute only the single SHA-256 hash of `svcupd` as the primary detection rule.' },
      ],
    },
    {
      index: 4,
      stageTitle: 'Stage 5 · Attribution & Confidence Discipline',
      variants: {
        beginner: {
          evidenceBrief:
            'Company executives ask two urgent questions: "Who exactly hacked us, and did they steal customer database records?" What we know for sure: 1.8 GB left `BUILD-LNX-03`, `PROD-DB-01` shows zero queries from that server, and 15 minutes of VPN logs (01:40–01:55 UTC) are missing.',
          terminologyNote:
            'Intelligence Confidence Levels (Low / Moderate / High) express how strongly verified evidence supports a conclusion.',
          hint: 'Be honest about what the evidence proves (build/staging egress) vs what is unverified (who the attacker is and the 15-minute gap).',
          prompt: 'How should your intelligence brief communicate attribution and confidence to leadership?',
        },
        intermediate: {
          evidenceBrief:
            'Facts: `1.8 GB` exfiltrated from `BUILD-LNX-03` to `sync-cdn-assets.example`; `PROD-DB-01` query logs clean; `01:40–01:55Z` VPN buffer rotated out. VPS ASN 209999 resolves to a datacenter in Frankfurt used globally.',
          hint: 'Do not infer actor identity from VPS hosting city or overstate confidence when log gaps remain.',
          prompt: 'Which executive confidence assessment meets professional threat-intelligence standards?',
        },
        advanced: {
          evidenceBrief:
            'Executive demand for attribution & impact: `1.8 GB` encrypted egress confirmed from `BUILD-LNX-03`; `PROD-DB-01` audit logs show zero connections from `BUILD-LNX-03`; `01:40–01:55Z` VPN logs missing; VPS billing trace points to a resold Frankfurt host; Russian-language error string found in a public forum post mentioning `rclone`.',
          prompt: 'Which analytic judgment properly weighs the evidence, decoy signals, and visibility gaps?',
        },
      },
      options: [
        { id: 'A', label: 'Report High-Confidence attribution to a named international extortion syndicate so executives approve emergency budget.' },
        { id: 'B', label: 'State that attribution cannot be confirmed yet and provide no working confidence level on the confirmed exfiltration.' },
        { id: 'C', label: 'Assess that a Frankfurt-based rival technology firm is likely responsible based on the VPS datacenter city.' },
        { id: 'D', label: 'Conclude there is minimal data-theft risk because the encrypted archive could simply be empty padding.' },
        { id: 'E', label: 'Assign Moderate Confidence to targeted credential-enabled exfiltration of build/staging data, state attribution remains unconfirmed, and highlight the 15-minute VPN log gap.' },
      ],
    },
    {
      index: 5,
      stageTitle: 'Stage 6 · TLP-Safe Intelligence Sharing',
      variants: {
        beginner: {
          evidenceBrief:
            'A trusted industry cybersecurity sharing group (ISAC) asks if Vanguardia has seen recent lookalike SSO domains so other companies can block them too. Your draft contains internal server names and `.env` build details.',
          terminologyNote:
            'TLP (Traffic Light Protocol): TLP:AMBER restricts sharing to trusted peers who need to know; sensitive internal secrets must be redacted first.',
          hint: 'Share useful attacker domains/IPs safely, but remove private company secrets before sending.',
          prompt: 'How should you share verified threat indicators with external sector partners?',
        },
        intermediate: {
          evidenceBrief:
            'Peer ISAC requests IOCs related to `sync-cdn-assets.example` and `auth-vanguardia-sso.example`. Your working note includes internal host `BUILD-LNX-03`, service username `svc-deploy-eu`, and build path schemas.',
          hint: 'Sanitize internal identifiers and apply explicit TLP marking.',
          prompt: 'Which sharing protocol balances collective defense with Vanguardia confidentiality?',
        },
        advanced: {
          evidenceBrief:
            'Trusted sector ISAC requests sightings for the `198.51.100.77` / lookalike SSO cluster while containment is finishing. Legal asks to protect internal secrets, customer-adjacent schemas, and active investigation telemetry.',
          prompt: 'Which intelligence-sharing action satisfies TLP governance and operational security?',
        },
      },
      options: [
        { id: 'A', label: 'Keep all indicators strictly internal until legal finalizes annual reporting, skipping sector correlation.' },
        { id: 'B', label: 'Sanitize internal hostnames, service accounts, and `.env` details, then share verified external IOCs/TTPs with vetted ISAC peers under `TLP:AMBER`.' },
        { id: 'C', label: 'Delay any sharing for 30 days post-closure to eliminate all coordination overhead.' },
        { id: 'D', label: 'Post the full unredacted internal IOC spreadsheet on a public security mailing list for rapid community feedback.' },
        { id: 'E', label: 'Publish raw proxy and authentication logs publicly so researchers can crowdsource attribution.' },
      ],
    },
    {
      index: 6,
      stageTitle: 'Stage 7 · Strategic Intelligence Handoff',
      variants: {
        beginner: {
          evidenceBrief:
            'Containment is succeeding. To close Case 001, you must hand over a final intelligence package so Vanguardia’s security team can prevent similar breaches in the future.',
          terminologyNote:
            'MITRE ATT&CK maps attacker behaviors (like phishing, persistence, exfiltration) to concrete defensive detections; Indicator TTL prevents stale blocks.',
          hint: 'Choose the deliverable that pairs MITRE ATT&CK behaviors with lasting defensive priorities.',
          prompt: 'Which final intelligence deliverable provides the greatest long-term defensive value?',
        },
        intermediate: {
          evidenceBrief:
            'Post-containment handoff: Detection Engineering and Operations Lead request your finalized Case 001 intelligence summary.',
          hint: 'Combine ATT&CK TTP mappings, confidence ratings, and indicator TTLs.',
          prompt: 'Which closing intelligence package best converts Case 001 into durable defenses?',
        },
        advanced: {
          evidenceBrief:
            'Final intelligence handoff: Engineering, SOC, and Leadership need prioritized defensive actions covering initial access (`svc-deploy-eu` / lookalike SSO), dual-use exfiltration, and indicator lifecycle management.',
          prompt: 'Which final Threat Intelligence handoff establishes lasting, measurable resilience?',
        },
      },
      options: [
        { id: 'A', label: 'Export a flat CSV of raw VPS IP addresses without context, ATT&CK mappings, or expiration dates.' },
        { id: 'B', label: 'Recommend renaming internal build servers to obscure hostnames so attackers cannot guess them.' },
        { id: 'C', label: 'Deliver a MITRE ATT&CK-mapped TTP & IOC brief with confidence ratings, indicator TTLs, and prioritized controls (phishing-resistant MFA, newly-registered-domain egress alerts).' },
        { id: 'D', label: 'Provide a high-level executive threat narrative summarizing the attack without ATT&CK mappings or indicator TTLs.' },
        { id: 'E', label: 'Purge all Case 001 indicators from the Threat Intel platform once `sync-cdn-assets.example` goes offline.' },
      ],
    },
  ],

  forensics: [
    {
      index: 0,
      stageTitle: 'Stage 1 · Order of Volatility & Acquisition',
      variants: {
        beginner: {
          evidenceBrief:
            'Build server `BUILD-LNX-03` has a suspicious active process (`svcupd`) and an open network connection. IT Operations offers to reboot the server immediately to stop the process.',
          terminologyNote:
            'Order of Volatility: RAM (memory) disappears as soon as power is lost or a machine reboots, whereas hard disk files remain. Always collect volatile memory before rebooting.',
          hint: 'Capture volatile memory (RAM) and active network connections first, then image the disk with SHA-256 hashes.',
          prompt: 'What acquisition sequence preserves critical evidence before containment alters the host?',
        },
        intermediate: {
          evidenceBrief:
            'Host `BUILD-LNX-03` (Linux VM): unauthorized `sudo` by `svc-deploy-eu` + active outbound TLS socket from `/var/tmp/.cache/svcupd`. IT Ops suggests immediate VM reboot.',
          hint: 'Apply RFC 3227 Order of Volatility and record cryptographic hashes for integrity.',
          prompt: 'Which forensic acquisition order protects volatile and disk artifacts cleanly?',
        },
        advanced: {
          evidenceBrief:
            'Live suspect VM `BUILD-LNX-03`: `/proc/<pid>/exe` shows `(deleted)` or unlinked handles on `/var/log/auth.log`, active socket to `198.51.100.77:443`, and snapshot capability at the hypervisor layer.',
          prompt: 'Which acquisition sequence preserves unlinked process handles and verifiable disk integrity?',
        },
      },
      options: [
        { id: 'A', label: 'Delete `/var/tmp/.cache/svcupd` directly over SSH to halt exfiltration immediately.' },
        { id: 'B', label: 'Log in as root and run recursive `find /` and `stat` searches across the live disk before taking any snapshot.' },
        { id: 'C', label: 'Acquire volatile memory (RAM), active sockets, and process descriptors first, then take a write-blocked disk snapshot and record SHA-256 hashes before isolation.' },
        { id: 'D', label: 'Instruct IT Ops to reboot `BUILD-LNX-03` immediately and inspect `/var/log/auth.log` after startup.' },
        { id: 'E', label: 'Take a hypervisor disk snapshot with SHA-256 hashes right away, skipping live RAM acquisition.' },
      ],
    },
    {
      index: 1,
      stageTitle: 'Stage 2 · Log Truncation & Gap Correlation',
      variants: {
        beginner: {
          evidenceBrief:
            'Looking at `/var/log/auth.log` on `BUILD-LNX-03`, there is a sudden 19-minute jump from `01:39 UTC` to `01:58 UTC` with no entries—even though automated tasks normally log every minute. Copies of logs are also forwarded off the server to a central SIEM.',
          terminologyNote:
            'Log truncation happens when an attacker erases local log lines to hide their tracks. Off-host SIEM copies cannot be erased from the compromised server.',
          hint: 'Compare the local file metadata against the off-host SIEM copy to prove what happened.',
          prompt: 'How do you verify whether the 19-minute gap is deliberate tampering or routine rotation?',
        },
        intermediate: {
          evidenceBrief:
            'Local `/var/log/auth.log` jumps `01:39:52Z -> 01:58:14Z` despite 1-minute `cron` entries. Remote `rsyslog` forwarding to central SIEM is enabled.',
          hint: 'Correlate filesystem `inode`/`ctime` metadata and `auditd` events against immutable SIEM logs in UTC.',
          prompt: 'Which forensic method establishes whether `/var/log/auth.log` was tampered with?',
        },
        advanced: {
          evidenceBrief:
            'Artifact: `/var/log/auth.log` (`mtime=01:58:14Z`, `ctime=01:58:14Z`, `inode=492103`) shows zero entries `01:39:52Z..01:58:14Z`, while `chronyd` reports 0.002s offset. Remote SIEM buffer shows partial `auth` stream up to `01:44Z`.',
          prompt: 'Which correlation workflow rigorously proves deliberate truncation versus benign rotation?',
        },
      },
      conditionalNote: {
        flag: 'forensics_preserved',
        whenTrue: 'Your Stage 1 RAM capture recovered an unlinked descriptor holding `/var/log/auth.log` and a `truncate -s 0` command string in memory.',
        whenFalse: 'Because volatile RAM was not captured in Stage 1, in-memory shell command traces are unavailable; you must rely on disk and SIEM artifacts.',
      },
      options: [
        { id: 'A', label: 'Trust local `ls -l` modification timestamps on `/var/log/auth.log` as sufficient proof of when entries were written.' },
        { id: 'B', label: 'Correlate local file `inode`/`ctime`/`mtime` metadata and `auditd` records against the off-host SIEM syslog stream and IdP UTC timestamps.' },
        { id: 'C', label: 'Assume automated `logrotate` skipped the 19-minute window and move forward to later timestamps.' },
        { id: 'D', label: 'Hash and archive the local `/var/log/auth.log` file without cross-checking central SIEM ingestion.' },
        { id: 'E', label: 'Conclude the server clock drifted 19 minutes forward due to NTP without checking `chronyd` logs.' },
      ],
    },
    {
      index: 2,
      stageTitle: 'Stage 3 · Persistence Artifact Examination',
      variants: {
        beginner: {
          evidenceBrief:
            'Off-host SIEM logs show `svc-deploy-eu` logged in at `01:41 UTC` and added a new SSH key to `authorized_keys`, plus created a scheduled systemd timer `/etc/systemd/system/telemetry-sync.timer` pointing to `/var/tmp/.cache/svcupd`.',
          terminologyNote:
            'Persistence mechanisms allow an attacker to regain access even after a password change or server reboot.',
          hint: 'Look at what BOTH artifacts do: one allows direct SSH login back in, and the other runs a hidden program on a schedule.',
          prompt: 'What is the accurate forensic interpretation of these two artifacts?',
        },
        intermediate: {
          evidenceBrief:
            'Artifacts on `BUILD-LNX-03`: (1) `/home/svc-deploy-eu/.ssh/authorized_keys` modified `01:43Z` with unrecognized `ed25519` key; (2) `/etc/systemd/system/telemetry-sync.timer` -> `/var/tmp/.cache/svcupd`.',
          hint: 'Distinguish interactive re-entry access from scheduled execution persistence.',
          prompt: 'How should your forensic report classify both artifacts?',
        },
        advanced: {
          evidenceBrief:
            'Disk image findings: `~/.ssh/authorized_keys` appended at `01:43:09Z` (`uid=1004 svc-deploy-eu`), alongside `/etc/systemd/system/telemetry-sync.timer` (`OnCalendar=*:0/15`, `Persistent=true`) invoking `/var/tmp/.cache/svcupd`. Benign `/etc/cron.daily/apt-compat` also exists.',
          prompt: 'Which interpretation accurately establishes the persistence architecture on `BUILD-LNX-03`?',
        },
      },
      options: [
        { id: 'A', label: 'Document `/var/tmp/.cache/svcupd` and the systemd timer, while omitting ownership analysis of `authorized_keys`.' },
        { id: 'B', label: 'Classify `telemetry-sync.timer` as a standard vendor OS telemetry update package.' },
        { id: 'C', label: 'Prioritize only the SSH key because systemd timers cannot survive system reboots.' },
        { id: 'D', label: 'Map dual persistence: the rogue `authorized_keys` entry enables interactive SSH re-entry while `telemetry-sync.timer` ensures scheduled execution of `svcupd` across reboots.' },
        { id: 'E', label: 'Treat `/var/tmp/.cache` as a benign build/browser cache directory unrelated to `svc-deploy-eu`.' },
      ],
    },
    {
      index: 3,
      stageTitle: 'Stage 4 · Exfiltration Scope Verification',
      variants: {
        beginner: {
          evidenceBrief:
            'Proxy logs show 1.8 GB uploaded from `BUILD-LNX-03` to `sync-cdn-assets.example` at `02:05 UTC`. On disk, `/var/tmp/.cache/stage.tar.enc` is 1.8 GB. Meanwhile, the customer database `PROD-DB-01` shows zero queries from `BUILD-LNX-03`.',
          terminologyNote:
            'Forensic scope discipline means proving what *actually* happened with evidence—neither minimizing real theft nor claiming customer DB theft that logs contradict.',
          hint: 'Check what files went into `stage.tar.enc` on `BUILD-LNX-03` while accurately reporting that `PROD-DB-01` showed zero queries from that host.',
          prompt: 'What conclusion is strictly supported by the available evidence?',
        },
        intermediate: {
          evidenceBrief:
            'Proxy: `02:05Z POST sync-cdn-assets.example bytes=1,804,320,100` from `BUILD-LNX-03`. Disk: `/var/tmp/.cache/stage.tar.enc` (`1.8 GB`, `mtime=02:03Z`). `PROD-DB-01` audit log: 0 connections from `BUILD-LNX-03`.',
          hint: 'Audit shell/tar/inode artifacts on `BUILD-LNX-03` before claiming exactly which secrets were inside the archive.',
          prompt: 'Which scope assessment accurately reflects what the evidence proves?',
        },
        advanced: {
          evidenceBrief:
            'Egress: `1,804,320,100 bytes` TLS POST `02:05Z` to `sync-cdn-assets.example`. Disk: `stage.tar.enc` (`1.8 GB`, `02:03Z`). `PROD-DB-01` audit shows 0 queries from `BUILD-LNX-03`, while CI workspace `/opt/ci/cache/.env*` was accessed at `02:01Z` (`atime`).',
          prompt: 'Which forensic scope statement avoids both under-scoping `.env` secrets and falsely asserting `PROD-DB-01` exfiltration?',
        },
      },
      options: [
        { id: 'A', label: 'Confirm 1.8 GB staged on `BUILD-LNX-03` was transferred to `sync-cdn-assets.example`, inspect bash/audit/inode trails to verify which CI/`.env` directories entered `stage.tar.enc`, and note `PROD-DB-01` shows zero direct queries from this host.' },
        { id: 'B', label: 'Report that no data left the company because `stage.tar.enc` is still present in `/var/tmp/.cache`.' },
        { id: 'C', label: 'Assume only public source code was inside `stage.tar.enc` without inspecting shell or `.env` access trails.' },
        { id: 'D', label: 'Attribute the 1.8 GB outbound volume to normal TLS session handshake overhead.' },
        { id: 'E', label: 'State definitively that all customer tables in `PROD-DB-01` were exfiltrated.' },
      ],
    },
    {
      index: 4,
      stageTitle: 'Stage 5 · Lateral Scope & Sibling Host Check',
      variants: {
        beginner: {
          evidenceBrief:
            'Remember that `svc-deploy-eu` is also configured on two other build servers (`BUILD-LNX-01` and `BUILD-LNX-02`). Only `BUILD-LNX-03` triggered an alert so far.',
          terminologyNote:
            'Lateral movement or credential reuse means an attacker who steals one service key may try it on neighboring servers that trust the same key.',
          hint: 'Never assume only one server was touched if sibling servers share the same compromised service account.',
          prompt: 'How should you verify whether the intrusion spread beyond `BUILD-LNX-03`?',
        },
        intermediate: {
          evidenceBrief:
            'Service identity `svc-deploy-eu` has SSH trust on `BUILD-LNX-01` and `BUILD-LNX-02` as well as `BUILD-LNX-03`. Alerts fired only on `BUILD-LNX-03`.',
          hint: 'Check both IdP/auth logs AND filesystem persistence artifacts across sibling nodes.',
          prompt: 'Which lateral-scope investigation step establishes whether sibling nodes are clean?',
        },
        advanced: {
          evidenceBrief:
            '`svc-deploy-eu` holds SSH keys across `BUILD-LNX-01/02/03`. `BUILD-LNX-01` experienced a 2-hour syslog forwarder drop yesterday (`01:10–03:10Z`) unrelated to `BUILD-LNX-03` alerts.',
          prompt: 'Which forensic scoping action reliably clears or confirms compromise across the build cluster?',
        },
      },
      options: [
        { id: 'A', label: 'Declare `BUILD-LNX-03` the sole compromised system because no alerts fired on `BUILD-LNX-01` or `BUILD-LNX-02`.' },
        { id: 'B', label: 'Review IdP login logs for `svc-deploy-eu` only, skipping disk/filesystem checks on sibling build nodes.' },
        { id: 'C', label: 'Inspect only `/home` folders on `BUILD-LNX-03` to confirm whether other users were affected.' },
        { id: 'D', label: 'Delete `stage.tar.enc` on `BUILD-LNX-03` to free disk space before inspecting sibling hosts.' },
        { id: 'E', label: 'Sweep `BUILD-LNX-01` and `BUILD-LNX-02` for `svc-deploy-eu` auth traces, `authorized_keys` modifications, systemd timers, and matching `svcupd` hashes.' },
      ],
    },
    {
      index: 5,
      stageTitle: 'Stage 6 · Artifact Reliability & Anti-Forensics',
      variants: {
        beginner: {
          evidenceBrief:
            'During deeper inspection, you notice two things: (1) local `auth.log` is missing 19 minutes, and (2) 15 minutes of VPN gateway logs (`01:40–01:55 UTC`) were overwritten by a full buffer. You must decide how to treat gaps in your timeline.',
          terminologyNote:
            'Anti-forensics refers to actions (like truncating logs) meant to confuse investigators. Transparently documenting gaps preserves scientific and legal credibility.',
          hint: 'Never guess or edit logs to fill a gap—document exactly what is proven vs what is missing.',
          prompt: 'How should you evaluate artifact reliability and document these log gaps?',
        },
        intermediate: {
          evidenceBrief:
            'Timeline status: local `auth.log` truncated (`01:39–01:58Z`), central SIEM has `01:41Z` auth record, and VPN appliance buffer rotated out `01:40–01:55Z`.',
          hint: 'Distinguish verified timestamps, `ctime`/`mtime` anomalies, and explicit evidentiary gaps.',
          prompt: 'Which approach maintains strict forensic artifact reliability?',
        },
        advanced: {
          evidenceBrief:
            'Cross-check: `/var/tmp/.cache/svcupd` shows `mtime=2024-01-10` (matching OS install date) while `ctime=2026-12-05T01:46:12Z` (incident window), indicating `touch`-style timestomping, alongside the `01:40–01:55Z` VPN buffer loss.',
          prompt: 'Which forensic reasoning accurately handles the timestamp discrepancy and VPN visibility gap?',
        },
      },
      options: [
        { id: 'A', label: 'Fill the 19-minute gap in the timeline with your best hypothesis and label it as directly observed disk activity.' },
        { id: 'B', label: 'Flag `ctime` vs `mtime` anomalies (`touch` timestomping), prioritize immutable off-host SIEM records, and explicitly mark the 15-minute VPN gap as an evidentiary limitation.' },
        { id: 'C', label: 'Edit the working copy of `auth.log` timestamps so UTC offsets align cleanly across all files.' },
        { id: 'D', label: 'Report the VPN log gap accurately while accepting `mtime=2024-01-10` on `svcupd` at face value without checking `ctime`.' },
        { id: 'E', label: 'Discard off-host SIEM timestamps because they conflict with the local truncated file.' },
      ],
    },
    {
      index: 6,
      stageTitle: 'Stage 7 · Chain of Custody & Final Timeline',
      variants: {
        beginner: {
          evidenceBrief:
            'Incident Response and Legal teams are ready for your final forensic report so they can close remediation and brief leadership accurately.',
          terminologyNote:
            'Chain of Custody tracks who collected, hashed, stored, and accessed each piece of evidence so results can be trusted.',
          hint: 'A complete forensic deliverable needs UTC timestamps, SHA-256 hashes, custody records, and clear facts vs gaps.',
          prompt: 'What makes your final forensic investigation report defensible and complete?',
        },
        intermediate: {
          evidenceBrief:
            'Final deliverable requested by Operations Lead and Legal: Case 001 forensic timeline and evidence package.',
          hint: 'Include UTC normalization, cryptographic hashes, chain-of-custody log, and explicit uncertainty notes.',
          prompt: 'Which final forensic deliverable meets professional investigative standards?',
        },
        advanced: {
          evidenceBrief:
            'Legal counsel prepares potential regulatory/contractual review of Case 001. You must finalize the `BUILD-LNX-03` & cluster forensic dossier.',
          prompt: 'Which final report structure ensures full evidentiary admissibility and operational clarity?',
        },
      },
      options: [
        { id: 'A', label: 'Deliver an accurate UTC host timeline for `BUILD-LNX-03`, omitting SHA-256 acquisition hashes and custody transfer logs.' },
        { id: 'B', label: 'Send a concise summary message in the incident chat channel without timestamps or hash verification.' },
        { id: 'C', label: 'Deliver a UTC-normalized timeline linking verified artifacts (IdP auth, log truncation, persistence, 1.8 GB staging/egress), SHA-256 hashes, chain-of-custody log, and explicit gaps.' },
        { id: 'D', label: 'Attach raw unparsed log archives and let Legal or Operations interpret the events directly.' },
        { id: 'E', label: 'Include speculative statements about the intruder’s geopolitical motive inside the confirmed forensic findings.' },
      ],
    },
  ],

  soc: [
    {
      index: 0,
      stageTitle: 'Stage 1 · Alert Triage & Signal Correlation',
      variants: {
        beginner: {
          evidenceBrief:
            'At `02:10 UTC`, four alerts arrive in your SOC dashboard:\n1) Routine external port-443 scanner hit.\n2) Service account `svc-deploy-eu` logged in over SSH at `01:41 UTC` from an unfamiliar cloud IP (`198.51.100.77`).\n3) Server `BUILD-LNX-03` looked up a brand-new external domain `sync-cdn-assets.example`.\n4) Employee `m.ali` mistyped their VPN password once.',
          terminologyNote:
            'Alert Triage means identifying which alerts together signal a real threat versus everyday noise (like single password typos or routine scanners).',
          hint: 'Look at Alerts (2) and (3)—both happen off-hours and involve the build server and an unfamiliar external destination.',
          prompt: 'Which alerts represent the highest-priority correlated threat signal?',
        },
        intermediate: {
          evidenceBrief:
            'SIEM Queue @ `02:10Z`: (1) DMZ FW: internet scanner `TCP/443` probe | (2) `IdP/SSH`: `svc-deploy-eu` auth OK from ASN 209999 (`198.51.100.77`) @ `01:41Z` | (3) `DNS`: `BUILD-LNX-03` -> `sync-cdn-assets.example` (9d old) | (4) `VPN`: `m.ali` 1x invalid password.',
          hint: 'Correlate identity anomalies with outbound DNS anomalies on the build server.',
          prompt: 'How should you prioritize these four alerts?',
        },
        advanced: {
          evidenceBrief:
            'SIEM Queue @ `02:10Z`: [MED] `svc-deploy-eu` SSH login from `198.51.100.77` (`01:41Z`) | [LOW] `BUILD-LNX-03` DNS query `sync-cdn-assets.example` (`01:59Z`) | [HIGH-VOL] 420 DMZ `TCP/443` scanner hits | [MED] `m.ali` 1x VPN auth fail + success 18s later from normal home ISP.',
          prompt: 'Which triage decision accurately isolates the high-signal threat thread despite alert severity labels?',
        },
      },
      options: [
        { id: 'A', label: 'Investigate Alert (1) first because the DMZ firewall scanner generated the highest volume of hits.' },
        { id: 'B', label: 'Flag Alert (3) DNS lookup alone for morning review without linking it to `svc-deploy-eu` SSH access.' },
        { id: 'C', label: 'Prioritize Alerts (2) + (3) together: anomalous off-hours `svc-deploy-eu` login correlated with `BUILD-LNX-03` querying a newly registered domain.' },
        { id: 'D', label: 'Bulk-close all four off-hours alerts as routine scanner/maintenance noise until morning shift.' },
        { id: 'E', label: 'Escalate Alert (4) (`m.ali` single password failure) as top priority ahead of `svc-deploy-eu`.' },
      ],
    },
    {
      index: 1,
      stageTitle: 'Stage 2 · EDR & Proxy Telemetry Correlation',
      variants: {
        beginner: {
          evidenceBrief:
            'Checking deeper logs for `BUILD-LNX-03`, you see a huge `1.8 GB` outbound HTTPS `POST` upload to `sync-cdn-assets.example`, plus a denied MFA push alert for a finance user at `02:14 UTC`.',
          terminologyNote:
            'EDR (Endpoint Detection & Response) shows which program (`bash -> svcupd`) actually started a network connection.',
          hint: 'Verify whether `BUILD-LNX-03` normally uploads 1.8 GB externally and check the EDR process tree before escalating.',
          prompt: 'What is your best next analytical step before triggering Sev-1 escalation?',
        },
        intermediate: {
          evidenceBrief:
            'Pivot on `BUILD-LNX-03`: Proxy shows `1.8 GB HTTPS POST` to `sync-cdn-assets.example` (`02:05Z`); IdP logs show finance user denied an MFA push at `02:14Z`.',
          hint: 'Check historical proxy baseline and EDR parent-child process execution to confirm malicious lineage.',
          prompt: 'Which enrichment step confirms this activity before escalating?',
        },
        advanced: {
          evidenceBrief:
            'Proxy: `BUILD-LNX-03` -> `sync-cdn-assets.example` `POST 1.8 GB` (`02:05Z`). Baseline shows `BUILD-LNX-03` pushes `400 MB` nightly to `registry.internal`. EDR shows `/var/tmp/.cache/svcupd` spawned under `bash (uid=svc-deploy-eu)` while `m.ali` VPN session remains normal.',
          prompt: 'Which telemetry correlation step builds an airtight escalation case?',
        },
      },
      conditionalNote: {
        flag: 'soc_correlated',
        whenTrue: 'Your immediate correlation of Alerts (2)+(3) caught the 1.8 GB upload before proxy flow buffers rolled.',
        whenFalse: 'Delayed initial triage meant you had to reconstruct the 1.8 GB upload from secondary flow summaries.',
      },
      options: [
        { id: 'A', label: 'Compare against `BUILD-LNX-03` baseline proxy history, inspect the EDR parent-child process tree (`bash -> svcupd`), and package verified IOCs with the 02:14 UTC MFA denial.' },
        { id: 'B', label: 'Spend 3 hours investigating `m.ali`’s earlier VPN password typo before examining the 1.8 GB proxy transfer.' },
        { id: 'C', label: 'Assume the `1.8 GB` HTTPS POST is routine Linux `apt-get` package updating.' },
        { id: 'D', label: 'Escalate the 1.8 GB proxy transfer immediately without inspecting EDR process lineage.' },
        { id: 'E', label: 'Suppress the proxy alert in the SIEM so the alert queue clears cleanly.' },
      ],
    },
    {
      index: 2,
      stageTitle: 'Stage 3 · False Positive vs Genuine Threat',
      variants: {
        beginner: {
          evidenceBrief:
            'Two large transfers happened on the network tonight:\n- Job A: `backup-cron` uploaded `2.1 GB` to Vanguardia’s official signed S3 backup bucket at `02:00 UTC` (happens every night).\n- Job B: `svcupd` uploaded `1.8 GB` to `sync-cdn-assets.example` (a 9-day-old unknown domain) at `02:05 UTC`.',
          terminologyNote:
            'False Positive Discrimination means separating expected scheduled business jobs from genuinely unauthorized activity.',
          hint: 'Job A happens every night to a known company bucket; Job B goes to a brand-new unknown domain from `/var/tmp/.cache`.',
          prompt: 'How should you classify these two events?',
        },
        intermediate: {
          evidenceBrief:
            'Egress alerts: (A) `backup-cron` -> `s3.vanguardia-backups.eu-central-1.amazonaws.com` (`2.1 GB`, matches daily baseline + signed IAM role); (B) `svcupd` -> `sync-cdn-assets.example` (`1.8 GB`, 9d-old domain, `/var/tmp/.cache`).',
          hint: 'Use baseline behavior, IAM role context, and domain age to separate benign automation from active exfiltration.',
          prompt: 'Which classification reflects sound SOC false-positive discrimination?',
        },
        advanced: {
          evidenceBrief:
            'Concurrent flows: `02:00Z` `backup-cron` (`2.1 GB` -> signed S3 IAM role, 90-day baseline match) vs `02:05Z` `/var/tmp/.cache/svcupd` (`1.8 GB` -> `sync-cdn-assets.example`, 9d old, `svc-deploy-eu`) + `02:14Z` denied MFA push.',
          prompt: 'Which SOC triage classification prevents alert noise from obscuring active exfiltration?',
        },
      },
      options: [
        { id: 'A', label: 'Escalate both `backup-cron` and `svcupd` equally as Sev-1 exfiltration to be extra cautious.' },
        { id: 'B', label: 'Close both transfers as routine CI/CD mirror traffic because both occurred during the 02:00 UTC window.' },
        { id: 'C', label: 'Wait for a second 1.8 GB transfer to `sync-cdn-assets.example` before marking Job B as malicious.' },
        { id: 'D', label: 'Validate `backup-cron` as a benign baseline match and isolate `svcupd` -> `sync-cdn-assets.example` (plus the 02:14 UTC MFA push) as a genuine high-confidence threat.' },
        { id: 'E', label: 'Send an inquiry message to the contact email listed on `sync-cdn-assets.example` to ask if it belongs to a partner.' },
      ],
    },
    {
      index: 3,
      stageTitle: 'Stage 4 · Sev-1 Escalation & Preservation',
      variants: {
        beginner: {
          evidenceBrief:
            'EDR confirms `/var/tmp/.cache/svcupd` sent the 1.8 GB upload, and local `/var/log/auth.log` has a suspicious 19-minute gap. You are handing this off to Incident Response and Forensics.',
          terminologyNote:
            'A structured escalation packet gives responders exact hostnames, IPs, timestamps, and a warning NOT to reboot the machine so memory evidence stays intact.',
          hint: 'Include all key indicators AND warn responders not to reboot `BUILD-LNX-03` before RAM is captured.',
          prompt: 'How should you execute the Sev-1 escalation?',
        },
        intermediate: {
          evidenceBrief:
            'Confirmed: `BUILD-LNX-03`, `svc-deploy-eu`, `198.51.100.77`, `sync-cdn-assets.example`, `svcupd` PID, and 19m `auth.log` gap. Forensics has not imaged RAM yet.',
          hint: 'Provide a complete structured handoff packet with preservation instructions.',
          prompt: 'Which escalation action gives Forensics and Operations Lead the cleanest handoff?',
        },
        advanced: {
          evidenceBrief:
            'Confirmed telemetry ready for escalation on `BUILD-LNX-03`. Local `auth.log` gap (`01:39–01:58Z`) suggests possible unlinked log-truncation file handle still resident in kernel/process memory.',
          prompt: 'Which Sev-1 escalation execution preserves forensic integrity and accelerates containment?',
        },
      },
      options: [
        { id: 'A', label: 'Open a standard IT helpdesk ticket titled "Check disk/log gap on BUILD-LNX-03".' },
        { id: 'B', label: 'Escalate immediately as Sev-1 with a structured packet (host, identity, IP, domain, UTC timeline) and an explicit do-not-reboot warning so Forensics can capture RAM.' },
        { id: 'C', label: 'Call Incident Response verbally without logging a ticket, hostnames, or UTC timestamps.' },
        { id: 'D', label: 'Issue an immediate remote reboot on `BUILD-LNX-03` via EDR to terminate `svcupd` before escalating.' },
        { id: 'E', label: 'Escalate as Sev-1 with host/domain details, but omit the do-not-reboot preservation warning.' },
      ],
    },
    {
      index: 4,
      stageTitle: 'Stage 5 · Cross-Environment Lateral Hunt',
      variants: {
        beginner: {
          evidenceBrief:
            'While `BUILD-LNX-03` is being isolated, you need to check whether the attacker used the same `svc-deploy-eu` account or domain indicators on any other company servers or cloud accounts.',
          terminologyNote:
            'Proactive Threat Hunting searches across the whole organization using confirmed IOCs so no secondary compromised host is left behind.',
          hint: 'Search across ALL hosts, cloud audit logs, and VPN/IdP sessions—not just one folder on `BUILD-LNX-03`.',
          prompt: 'Which hunt query provides complete visibility across Vanguardia’s environment?',
        },
        intermediate: {
          evidenceBrief:
            'Containment underway on `BUILD-LNX-03`. Known IOCs: `svc-deploy-eu`, `198.51.100.77`, `sync-cdn-assets.example`, `auth-vanguardia-sso.example`, `svcupd`, `telemetry-sync.timer`.',
          hint: 'Sweep IdP, cloud audit logs, DNS/Proxy, and sibling host EDR telemetry together.',
          prompt: 'Which cross-environment hunt confirms the full blast radius?',
        },
        advanced: {
          evidenceBrief:
            'Known IOCs: `svc-deploy-eu`, `198.51.100.77`, `sync-cdn-assets.example`, `auth-vanguardia-sso.example`, `telemetry-sync.timer`. `BUILD-LNX-01/02` share CI IAM roles, and 35 finance staff use SSO.',
          prompt: 'Which SOC hunt sweep detects both lateral server reuse and any secondary SSO compromise?',
        },
      },
      options: [
        { id: 'A', label: 'Pause SIEM hunting as soon as `BUILD-LNX-03` is network-isolated.' },
        { id: 'B', label: 'Search solely inside `/home` on `BUILD-LNX-03` for additional hidden files.' },
        { id: 'C', label: 'Sweep cloud IdP logs for `svc-deploy-eu` logins only, skipping host-level persistence checks on sibling CI servers.' },
        { id: 'D', label: 'Inspect guest Wi-Fi DHCP logs for the unknown external domain.' },
        { id: 'E', label: 'Query all endpoints, cloud audit logs, DNS/proxy, and IdP telemetry for `svc-deploy-eu` sessions, both lookalike domains, `198.51.100.77`, and new systemd/`authorized_keys` changes.' },
      ],
    },
    {
      index: 5,
      stageTitle: 'Stage 6 · Telemetry Gap & SIEM Resilience',
      variants: {
        beginner: {
          evidenceBrief:
            'During the investigation, you noticed two visibility issues: local `/var/log/auth.log` was erased for 19 minutes, and a VPN log buffer rotated out 15 minutes of records before reaching the SIEM.',
          terminologyNote:
            'Off-host log forwarding and adequate buffer retention prevent attackers or short spikes from blinding the SOC.',
          hint: 'Verify that remote log forwarding works on all sibling servers and escalate the VPN buffer retention fix.',
          prompt: 'How should the SOC address these monitoring gaps during ongoing response?',
        },
        intermediate: {
          evidenceBrief:
            'Visibility gaps exposed: local `auth.log` truncation + 15-minute VPN collector buffer drop (`01:40–01:55Z`).',
          hint: 'Verify syslog forwarding health across sibling CI nodes and remediate VPN buffer sizing.',
          prompt: 'Which telemetry action strengthens live SOC visibility?',
        },
        advanced: {
          evidenceBrief:
            'Audit reveals `rsyslog` on `BUILD-LNX-01` dropped packets during a brief queue spike, and VPN collector ring-buffer capacity is 15 minutes during high auth volume.',
          prompt: 'Which SIEM-resilience action closes both operational blind spots cleanly?',
        },
      },
      options: [
        { id: 'A', label: 'Verify off-host syslog/EDR forwarding integrity across sibling CI hosts, enable heightened audit logging, and escalate VPN buffer sizing to Infrastructure.' },
        { id: 'B', label: 'Rely on local server log files going forward and accept occasional VPN buffer drops.' },
        { id: 'C', label: 'Increase SIEM log retention solely for port-443 DMZ firewall scanner events.' },
        { id: 'D', label: 'Escalate the VPN buffer gap to Infrastructure without verifying syslog agent health on sibling CI servers.' },
        { id: 'E', label: 'Disable verbose `svc-deploy-eu` authentication logging to reduce SIEM ingestion volume.' },
      ],
    },
    {
      index: 6,
      stageTitle: 'Stage 7 · Detection Engineering & Tuning',
      variants: {
        beginner: {
          evidenceBrief:
            'Case 001 is contained! Now the SOC needs new automated alert rules so a silent breach like this is caught immediately next time.',
          terminologyNote:
            'Good detection rules catch attacker behaviors (like service accounts logging in from strange networks or uploading huge files to new domains) without flooding analysts with false alarms.',
          hint: 'Alert on the *patterns* used in this breach rather than just one IP address or every normal web request.',
          prompt: 'Which detection engineering improvements close the gaps exposed in Case 001?',
        },
        intermediate: {
          evidenceBrief:
            'Post-incident detection review: you need durable SIEM/EDR analytics covering initial access, evasion, exfiltration, and MFA fatigue.',
          hint: 'Build high-signal behavioral detections rather than single-IP or noisy HTTP-GET alerts.',
          prompt: 'Which detection suite delivers the highest signal-to-noise ratio?',
        },
        advanced: {
          evidenceBrief:
            'Case 001 lessons: `svc-deploy-eu` ASN anomaly, `auth.log` truncation, `svcupd` POST to 9d-old domain, and `02:14Z` MFA push fatigue.',
          prompt: 'Which detection engineering package closes all four attack-chain stages without causing alert fatigue?',
        },
      },
      options: [
        { id: 'A', label: 'Deploy alerts solely for high-volume HTTPS uploads to newly registered domains, leaving service-account ASN and log-truncation unmonitored.' },
        { id: 'B', label: 'Create an alert rule firing on every HTTP 200 GET request across all corporate workstations.' },
        { id: 'C', label: 'Deploy high-signal detections for: anomalous-ASN service-account logins, local log-truncation/`auditd` tampering, large HTTPS POSTs to domains <30d old, and MFA-fatigue correlation.' },
        { id: 'D', label: 'Add a permanent static watchlist rule exclusively for IP `198.51.100.77`.' },
        { id: 'E', label: 'Suppress off-hours low/medium SIEM alerts between 00:00 and 06:00 UTC to reduce analyst fatigue.' },
      ],
    },
  ],

  'ops-lead': [
    {
      index: 0,
      stageTitle: 'Stage 1 · Operational Risk & Sev-1 Declaration',
      variants: {
        beginner: {
          evidenceBrief:
            'SOC reports confirmed unauthorized `svc-deploy-eu` activity on build server `BUILD-LNX-03` and an active `1.8 GB` outbound transfer to an unknown domain. Note that `BUILD-LNX-03` runs daily CI/CD builds used by 120 engineers.',
          terminologyNote:
            'A Severity-1 (Sev-1) declaration mobilizes Forensics, SOC, and Engineering leads immediately while avoiding panic shutdowns of unrelated company systems.',
          hint: 'Balance the active breach risk against business continuity: declare Sev-1 and prepare targeted isolation rather than shutting down the whole company or waiting until morning.',
          prompt: 'What is your immediate leadership decision?',
        },
        intermediate: {
          evidenceBrief:
            'SOC escalation: confirmed `svc-deploy-eu` compromise + `1.8 GB` egress on `BUILD-LNX-03` (shared CI/CD node for 120 engineers). Customer cloud APIs run on separate production clusters.',
          hint: 'Declare Sev-1 and align Forensics + targeted containment without unnecessary global outage.',
          prompt: 'Which triage leadership decision properly balances operational risk and continuity?',
        },
        advanced: {
          evidenceBrief:
            '02:12Z escalation: `BUILD-LNX-03` (`svc-deploy-eu`) actively transmitting to `sync-cdn-assets.example`; 120 engineers rely on CI/CD release window at 06:00Z; `PROD-DB-01` shows zero direct impact.',
          prompt: 'Which immediate operational command sets the right risk posture?',
        },
      },
      options: [
        { id: 'A', label: 'Shut down all corporate data centers and revoke all 1,500 employee accounts immediately.' },
        { id: 'B', label: 'Declare a formal Sev-1 incident, mobilize Forensics and SOC, and initiate targeted containment planning for `BUILD-LNX-03` and `svc-deploy-eu` without halting unrelated production services.' },
        { id: 'C', label: 'Defer incident response until the 09:00 UTC engineering stand-up so overnight builds are not interrupted.' },
        { id: 'D', label: 'Begin incident coordination internally, but delay notifying Forensics until engineering managers sign off on downtime.' },
        { id: 'E', label: 'Send an unencrypted all-staff email asking if anyone recognizes `sync-cdn-assets.example`.' },
      ],
    },
    {
      index: 1,
      stageTitle: 'Stage 2 · Evidence Preservation vs Containment',
      variants: {
        beginner: {
          evidenceBrief:
            'IT Operations is ready to reboot or wipe `BUILD-LNX-03` right now to make the problem go away. Forensics says they need ~15 minutes to capture RAM memory before the server is disconnected.',
          terminologyNote:
            'Coordinating a brief memory capture before network isolation prevents losing crucial evidence of how the attacker broke in.',
          hint: 'Give Forensics that short window for RAM capture, then isolate immediately—do not reboot or wipe first.',
          prompt: 'How do you manage the trade-off between immediate eradication and forensic preservation?',
        },
        intermediate: {
          evidenceBrief:
            'IT Ops proposes immediate VM reboot/re-image of `BUILD-LNX-03`. Forensics requests a 15-minute live RAM/socket acquisition window before network isolation.',
          hint: 'Protect volatile evidence while keeping containment disciplined and time-boxed.',
          prompt: 'Which operational directive best governs this trade-off?',
        },
        advanced: {
          evidenceBrief:
            'Active socket on `BUILD-LNX-03` is stalled in TLS retry; Forensics notes unlinked `/var/log/auth.log` file handles in RAM. Engineering pressures for immediate hard reset to clear lock.',
          prompt: 'Which operations decision preserves root-cause visibility while controlling active risk?',
        },
      },
      conditionalNote: {
        flag: 'ops_sev1_declared',
        whenTrue: 'Your immediate Sev-1 declaration ensured Forensics had capture tooling staged within 4 minutes.',
        whenFalse: 'Delayed coordination cost extra minutes before Forensics could reach the live host.',
      },
      options: [
        { id: 'A', label: 'Leave `BUILD-LNX-03` unrestricted on the network for 4 hours until queued engineering releases finish.' },
        { id: 'B', label: 'Cut network access immediately without allowing live RAM acquisition, accepting permanent loss of volatile memory.' },
        { id: 'C', label: 'Instruct IT Ops to reboot `BUILD-LNX-03` remotely before Forensics connects so suspicious processes stop.' },
        { id: 'D', label: 'Authorize a tightly time-boxed (~15 min) live RAM/socket capture by Forensics, followed immediately by network isolation and snapshot.' },
        { id: 'E', label: 'Wipe and re-image `BUILD-LNX-03` immediately without any forensic acquisition.' },
      ],
    },
    {
      index: 2,
      stageTitle: 'Stage 3 · Surgical Containment & Continuity',
      variants: {
        beginner: {
          evidenceBrief:
            'Forensics finished capturing RAM! Now `svc-deploy-eu` tokens are still active on two other staging servers, and `BUILD-LNX-03` is still trying to contact `sync-cdn-assets.example`. Meanwhile, customer production APIs are healthy.',
          terminologyNote:
            'Surgical containment stops the attacker’s host, network path, AND stolen credentials without shutting down healthy customer services.',
          hint: 'Isolate `BUILD-LNX-03`, block the malicious domain/IP, revoke `svc-deploy-eu` tokens everywhere, and give engineers a clean temporary runner.',
          prompt: 'Which containment bundle stops the breach with minimal collateral disruption?',
        },
        intermediate: {
          evidenceBrief:
            'RAM secured. Active risks: `BUILD-LNX-03` egress retries -> `sync-cdn-assets.example` (`198.51.100.77`), `svc-deploy-eu` tokens valid on `BUILD-LNX-01/02`. Customer APIs unaffected.',
          hint: 'Combine host isolation, perimeter blocks, cross-host token revocation, and clean CI continuity.',
          prompt: 'Which containment package executes surgical defense?',
        },
        advanced: {
          evidenceBrief:
            'RAM captured. `svc-deploy-eu` OAuth/SSH tokens remain valid across `BUILD-LNX-01/02`; perimeter DNS/FW can sinkhole `sync-cdn-assets.example`; 120 engineers need clean build capacity by 06:00Z.',
          prompt: 'Which containment & business-continuity plan closes every active attack vector surgically?',
        },
      },
      options: [
        { id: 'A', label: 'Isolate `BUILD-LNX-03`, sinkhole/block `sync-cdn-assets.example` & `198.51.100.77`, revoke/rotate `svc-deploy-eu` tokens across all sibling hosts, and provision a clean temporary CI runner.' },
        { id: 'B', label: 'Shut down Vanguardia’s entire public customer cloud API for 48 hours as a blanket precaution.' },
        { id: 'C', label: 'Notify the `svc-deploy-eu` owner to schedule a credential rotation next week.' },
        { id: 'D', label: 'Enable verbose debug logging on `BUILD-LNX-03` while leaving outbound connections unblocked.' },
        { id: 'E', label: 'Isolate `BUILD-LNX-03` and block `sync-cdn-assets.example`, while leaving `svc-deploy-eu` tokens active on sibling servers.' },
      ],
    },
    {
      index: 3,
      stageTitle: 'Stage 4 · Eradication Governance',
      variants: {
        beginner: {
          evidenceBrief:
            'Forensics found three bad items: a hidden systemd timer (`telemetry-sync.timer`), an unauthorized SSH key, and leaked `.env` secrets in the build cache used by `svc-deploy-eu`.',
          terminologyNote:
            'Eradication means completely removing attacker footholds AND rotating any secrets they could have read—not just deleting one file.',
          hint: 'Rebuild the server from a clean golden image, sweep sibling hosts, and rotate EVERY `.env` secret exposed in that build cache.',
          prompt: 'What eradication standard must be met before declaring systems clean?',
        },
        intermediate: {
          evidenceBrief:
            'Confirmed persistence/exposure: `telemetry-sync.timer`, rogue `authorized_keys`, and `.env` build-cache secrets accessible to `svc-deploy-eu`.',
          hint: 'Golden-image rebuild + cluster persistence sweep + full `.env` secret rotation.',
          prompt: 'Which eradication directive eliminates re-entry paths?',
        },
        advanced: {
          evidenceBrief:
            'Persistence: `telemetry-sync.timer` + `authorized_keys`. Build cache held `.env` tokens for artifact registry and webhook signing. Yesterday’s VM backup snapshot ran at `01:00Z` (prior to `01:41Z` alert, but SSH key age uncertain).',
          prompt: 'Which eradication plan eliminates hidden persistence and secret reuse risk?',
        },
      },
      options: [
        { id: 'A', label: 'Rebuild `BUILD-LNX-03` from a golden image and rotate the main service password, leaving existing `.env` build secrets unchanged.' },
        { id: 'B', label: 'Delete `telemetry-sync.timer` in place without checking sibling servers or rotating exposed `.env` secrets.' },
        { id: 'C', label: 'Rebuild `BUILD-LNX-03` from a verified golden image, sweep sibling hosts for rogue SSH keys/timers, and rotate every secret exposed in the `.env` build cache.' },
        { id: 'D', label: 'Restore `BUILD-LNX-03` directly from yesterday’s VM backup snapshot to recover builds quickly.' },
        { id: 'E', label: 'Rename `/var/tmp/.cache/svcupd` and monitor the host passively without rebuilding.' },
      ],
    },
    {
      index: 4,
      stageTitle: 'Stage 5 · Controlled Return-to-Service',
      variants: {
        beginner: {
          evidenceBrief:
            'Engineering leadership is pushing hard to turn CI/CD pipelines back on right now. Rebuilt server `BUILD-LNX-03-NEW` is ready and 90% of secrets are rotated—only one legacy webhook secret is still waiting to be rotated.',
          terminologyNote:
            'Controlled Recovery refuses to cut corners under business pressure: rotate the last exposed secret and lock down outbound traffic before reconnecting.',
          hint: 'Finish rotating that final legacy secret, enforce strict outbound allow-lists and heightened SOC monitoring, and then restore.',
          prompt: 'How do you govern safe return-to-service under business pressure?',
        },
        intermediate: {
          evidenceBrief:
            '`BUILD-LNX-03-NEW` rebuilt; 90% secrets rotated (1 legacy webhook secret pending). Engineering demands immediate pipeline reconnection.',
          hint: 'Clear the final unrotated secret, enforce egress allow-lists + OIDC/MFA, and set heightened 72h monitoring.',
          prompt: 'Which recovery gate keeps pipelines safe without excessive prolonged downtime?',
        },
        advanced: {
          evidenceBrief:
            'Cutover pressure: `BUILD-LNX-03-NEW` green; 1 legacy HMAC webhook secret still unrotated; engineering asks to copy `/var/tmp/.cache` dependencies or temporarily relax MFA on runner triggers.',
          prompt: 'Which return-to-service decision upholds security governance under executive schedule pressure?',
        },
      },
      options: [
        { id: 'A', label: 'Reconnect pipelines immediately with the unrotated webhook secret and disable MFA checks until the backlog clears.' },
        { id: 'B', label: 'Keep all engineering pipelines frozen for 30 days even after full clean rebuild and secret rotation.' },
        { id: 'C', label: 'Rotate the final webhook secret before launch, while skipping outbound egress allow-lists on the new runner.' },
        { id: 'D', label: 'Copy `/var/tmp/.cache` from the old server onto `BUILD-LNX-03-NEW` so cached builds finish faster.' },
        { id: 'E', label: 'Hold cutover briefly to rotate the final legacy webhook secret, enforce CI egress allow-lists and short-lived OIDC tokens, and place 72-hour heightened SOC watch.' },
      ],
    },
    {
      index: 5,
      stageTitle: 'Stage 6 · Executive & Regulatory Communication',
      variants: {
        beginner: {
          evidenceBrief:
            'The Board and Legal Counsel ask for a status update. Facts proven: `1.8 GB` of build/cache data (`.env` secrets) left `BUILD-LNX-03`, `PROD-DB-01` customer database shows zero queries from that server, and 15 minutes of VPN logs are missing.',
          terminologyNote:
            'Accurate incident reporting states what is confirmed, what is unconfirmed, and what visibility gaps exist—never exaggerating or hiding risks.',
          hint: 'Report the confirmed 1.8 GB build/cache exposure, note zero observed queries to `PROD-DB-01`, and transparently disclose the 15-minute VPN log gap.',
          prompt: 'How should you brief executive leadership and legal counsel?',
        },
        intermediate: {
          evidenceBrief:
            'Executive/Legal briefing prep: confirmed `1.8 GB` CI/build exposure (`.env` secrets rotated), `PROD-DB-01` clean, `01:40–01:55Z` VPN log gap remains.',
          hint: 'Align legal assessment with verified evidence and transparent uncertainty disclosure.',
          prompt: 'Which executive briefing accurately reflects Case 001 facts and uncertainties?',
        },
        advanced: {
          evidenceBrief:
            'Board & General Counsel demand breach-notification determination within 2 hours. Verified: `1.8 GB` CI/`.env` egress, `PROD-DB-01` zero queries from `BUILD-LNX-03`, `01:40–01:55Z` VPN gap, and unconfirmed actor attribution.',
          prompt: 'Which executive/legal communication strategy prevents both reckless over-reporting and negligent under-disclosure?',
        },
      },
      options: [
        { id: 'A', label: 'Assure the board that zero sensitive data was exposed before auditing `.env` secret usage.' },
        { id: 'B', label: 'Present confirmed 1.8 GB CI/build exposure and secret rotation, note `PROD-DB-01` shows zero direct queries from `BUILD-LNX-03`, disclose the 15-minute VPN gap, and support legal notification review.' },
        { id: 'C', label: 'Notify regulators of a confirmed full customer-database breach despite zero-query evidence on `PROD-DB-01`.' },
        { id: 'D', label: 'Deliver confirmed facts to executives while omitting the 15-minute VPN log gap to keep the briefing simple.' },
        { id: 'E', label: 'Withhold incident findings from internal engineering leads and legal counsel until quarter-end.' },
      ],
    },
    {
      index: 6,
      stageTitle: 'Stage 7 · Post-Incident Architecture & Governance',
      variants: {
        beginner: {
          evidenceBrief:
            'Systems are stable and monitored. You are leading the final post-incident review to decide which long-term upgrades will prevent another silent breach.',
          terminologyNote:
            'OIDC workload identities replace permanent static passwords/keys with short-lived tokens that expire automatically in minutes.',
          hint: 'Fix the root causes: replace static `.env` secrets with OIDC, lock down outbound server connections, keep immutable logs, and run practice drills.',
          prompt: 'Which closing governance plan delivers the strongest long-term protection?',
        },
        intermediate: {
          evidenceBrief:
            'Post-incident review: root causes included long-lived static `svc-deploy-eu` credentials, unrestricted CI egress, and mutable local logs.',
          hint: 'Address identity architecture, egress controls, immutable logging, and team readiness.',
          prompt: 'Which remediation roadmap closes Case 001’s architectural root causes?',
        },
        advanced: {
          evidenceBrief:
            'Closing Case 001 governance review: Engineering, SOC, Forensics, and Threat Intel await prioritized Q1 security investments and post-mortem policy.',
          prompt: 'Which post-incident governance package establishes measurable organizational resilience?',
        },
      },
      options: [
        { id: 'A', label: 'Issue a formal warning to the finance employee who received the 02:14 UTC MFA push prompt.' },
        { id: 'B', label: 'Mandate CI egress allow-lists and immutable off-host logs, while keeping long-lived static service tokens for convenience.' },
        { id: 'C', label: 'Procure an executive security scoring dashboard without changing static `.env` secret handling.' },
        { id: 'D', label: 'Migrate static service secrets to short-lived OIDC workload identities, enforce CI egress allow-lists, ship immutable off-host logs, and run a 90-day blameless tabletop drill.' },
        { id: 'E', label: 'Close Case 001 as resolved with no tracked engineering action items or owner deadlines.' },
      ],
    },
  ],
};
