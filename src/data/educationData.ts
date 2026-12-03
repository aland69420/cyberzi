import type { BadgeDefinition, EducationTopic } from '../types';

export const BADGE_DEFINITIONS: BadgeDefinition[] = [
  {
    id: 'first-signal',
    name: { en: 'First Signal', ar: 'الإشارة الأولى', ckb: 'یەکەم ئاماژە' },
    description: {
      en: 'Completed your first interactive education module.',
      ar: 'أكملت أول وحدة تعليمية تفاعلية.',
      ckb: 'یەکەم بەشی وانە تەواوکرا.',
    },
    icon: 'ShieldCheck',
  },
  {
    id: 'cyber-scholar',
    name: { en: 'Cyber Scholar', ar: 'باحث سيبراني', ckb: 'زاناى سایبەر' },
    description: {
      en: 'Completed 5+ modules and unlocked the Cyberzi completion certificate.',
      ar: 'أكملت 5 وحدات تعليمية وفتحت شهادة الإتمام.',
      ckb: '٥+ بەشت تەواو کرد و بڕوانامەت بەدەستهێنا.',
    },
    icon: 'Award',
  },
  {
    id: 'hands-on-defender',
    name: { en: 'Hands-On Defender', ar: 'مدافع عملي', ckb: 'بەرگریکاری کرداری' },
    description: {
      en: 'Completed 3+ interactive simulators in Cyber Lab.',
      ar: 'أكملت 3 مختبرات عملية في المختبر السيبراني.',
      ckb: '٣+ تاقیگەت لە تاقیگەی سایبەر تەواو کرد.',
    },
    icon: 'Terminal',
  },
  {
    id: 'threat-hunter',
    name: { en: 'Threat Hunter', ar: 'صائد التهديدات', ckb: 'ڕاوچی هەڕەشە' },
    description: {
      en: 'Solved 4+ Cyberzi Challenges.',
      ar: 'حللت 4 تحديات أو أكثر في تحديات سايبرزي.',
      ckb: '٤+ چالێنجت بە سەرکەوتوویی بردەوە.',
    },
    icon: 'Crosshair',
  },
  {
    id: 'self-auditor',
    name: { en: 'Self-Auditor', ar: 'مُدقّق ذاتي', ckb: 'پشکنەری خۆیی' },
    description: {
      en: 'Completed your personal Digital Security Score assessment.',
      ar: 'أكملت تقييم مؤشر الأمان الرقمي الشخصي.',
      ckb: 'هەڵسەنگاندنی پێوەری ئاسایشی دیجیتاڵیت تەواو کرد.',
    },
    icon: 'Gauge',
  },
  {
    id: 'soc-vanguard',
    name: { en: 'SOC Vanguard', ar: 'طليعة العمليات', ckb: 'پێشەنگی SOC' },
    description: {
      en: 'Reached 500+ total XP across Cyberzi.',
      ar: 'وصلت إلى أكثر من 500 نقطة خبرة XP عبر المنصة.',
      ckb: 'گەیشتیتە ٥٠٠+ خاڵی XP لە سایبەرزی.',
    },
    icon: 'Zap',
  },
];

function makeSteps(
  topicTitle: string,
  beginner: [string, string, string[], string, string, string[], number, string],
  intermediate: [string, string, string[], string, string, string[], number, string],
  advanced: [string, string, string[], string, string, string[], number, string]
) {
  const build = (
    data: [string, string, string[], string, string, string[], number, string],
    lvlLabel: string
  ) => ({
    summary: data[0],
    keyTakeaway: `${lvlLabel} focus for ${topicTitle}: ${data[1]}`,
    steps: [
      {
        title: `${lvlLabel} Core Concept`,
        explanation: data[0],
        diagramFlow: data[2],
        practicalExample: data[3],
        question: {
          prompt: data[4],
          options: data[5],
          correctIndex: data[6],
          feedback: data[7],
        },
      },
      {
        title: `Defensive Application (${lvlLabel})`,
        explanation: data[1],
        practicalExample: `Apply this check during your next review: ${data[3]}`,
        question: {
          prompt: `Which defensive practice best reinforces ${topicTitle} at the ${lvlLabel.toLowerCase()} level?`,
          options: [
            data[5][data[6]],
            'Rely exclusively on obscurity and hope attackers do not look.',
            'Disable logging to improve performance during audits.',
          ],
          correctIndex: 0,
          feedback: data[7],
        },
      },
    ],
  });

  return {
    beginner: build(beginner, 'Beginner'),
    intermediate: build(intermediate, 'Intermediate'),
    advanced: build(advanced, 'Advanced'),
  };
}

export const EDUCATION_TOPICS: EducationTopic[] = [
  {
    id: 'fundamentals',
    category: 'foundations',
    title: {
      en: 'Cybersecurity Fundamentals & Principles',
      ar: 'أساسيات الأمن السيبراني ومبادئ الحماية',
      ckb: 'بنەماکانی ئاسایشی ئەلیکترۆنی (Cybersecurity)',
    },
    shortDesc: {
      en: 'Confidentiality, Integrity, Availability (CIA Triad), Least Privilege, and Defense in Depth.',
      ar: 'السرية والسلامة والتوافر (CIA Triad)، مبدأ أقل الصلاحيات، والدفاع المتعمق.',
      ckb: 'نهێنی، دروستی، بەردەستبوون (CIA Triad)، کەمترین دەسەڵات، و بەرگری قووڵ.',
    },
    estimatedMinutes: 8,
    xpReward: 50,
    levels: {
      ...makeSteps(
        'Cybersecurity Fundamentals',
        [
          'Cybersecurity protects systems and people across three pillars: Confidentiality (only authorized access), Integrity (data is not altered), and Availability (systems work when needed).',
          'Always apply Defense in Depth: never rely on a single lock or password alone.',
          ['Confidentiality', 'Integrity', 'Availability'],
          'A hospital EHR needs patient records kept private (C), prescriptions accurate (I), and systems online during emergencies (A).',
          'Which CIA pillar is violated if an attacker alters a bank transfer amount without permission?',
          ['Availability', 'Integrity', 'Confidentiality'],
          1,
          'Unauthorized alteration of data violates Integrity.'
        ],
        [
          'Least Privilege and Zero Trust require verifying every identity and granting only the exact permissions required for a task—not broad admin roles.',
          'Separating user duties and network zones prevents a single compromised account from controlling entire environments.',
          ['Identity Check', 'Device Posture', 'Least-Privilege Policy', 'Scoped Access'],
          'A CI/CD deployment account only needs upload rights to a staging bucket, never global delete permissions across production.',
          'Why does Least Privilege reduce breach blast radius?',
          [
            'It prevents attackers from guessing usernames.',
            'It limits what a compromised account can access or modify.',
            'It eliminates the need for TLS encryption.',
          ],
          1,
          'Least Privilege caps the damage any compromised credential can cause.'
        ],
        [
          'At architectural scale, security controls balance risk reduction, operational friction, and failure modes through layered preventive, detective, and corrective controls.',
          'Assume breach: design telemetry and blast-radius isolation so detection works even when preventive boundaries fail.',
          ['Preventive Control', 'Detective Telemetry', 'Containment Boundary', 'Verified Recovery'],
          'When perimeter SSO fails due to session-cookie theft, short token lifetimes + anomaly detection + isolated micro-segments stop lateral pivot.',
          'Which control model assumes perimeter bypass can happen and prioritizes containment + telemetry?',
          [
            'Perimeter-only firewalling',
            'Assume-Breach / Zero Trust architecture',
            'Security through obscurity',
          ],
          1,
          'Zero Trust assumes networks can be hostile and enforces continuous verification and micro-segmentation.'
        ]
      ),
    },
  },
  {
    id: 'digital-safety',
    category: 'foundations',
    title: {
      en: 'Digital Safety & Privacy',
      ar: 'السلامة الرقمية والخصوصية',
      ckb: 'سەلامەتی دیجیتاڵی و نهێنیپارێزی',
    },
    shortDesc: {
      en: 'Minimizing personal data exposure, app permissions, device locks, and safe sharing habits.',
      ar: 'تقليل انكشاف البيانات الشخصية، أذونات التطبيقات، وقفل الأجهزة.',
      ckb: 'کەمکردنەوەی بڵاوبوونەوەی زانیاریی کەسی، مۆڵەتی ئەپەکان، و قفڵی ئامێر.',
    },
    estimatedMinutes: 7,
    xpReward: 45,
    levels: makeSteps(
      'Digital Safety & Privacy',
      [
        'Digital safety starts with data minimization: share only necessary information and lock screens with strong passcodes + biometrics.',
        'Review mobile app permissions regularly—a flashlight or calculator app should never need contacts or microphone access.',
        ['App Permission Audit', 'Screen Lock', 'Privacy Settings', 'Backup'],
        'Turning off public phone-number discovery in messaging apps prevents strangers and automated scrapers from profiling your account.',
        'Which habit best protects your smartphone if it is lost in a café?',
        [
          'Keeping auto-lock disabled for convenience',
          'Using a strong alphanumeric/6+ digit passcode with full-device encryption and Find-My enabled',
          'Storing passwords in an unencrypted note',
        ],
        1,
        'Device passcode + encryption keeps local files unreadable while remote-wipe protects accounts.'
      ],
      [
        'Metadata (EXIF location tags in photos, public friend lists, breached email reuse) enables impersonation and targeted social engineering.',
        'Strip photo metadata before posting publicly and separate personal recovery emails from public social handles.',
        ['EXIF Stripping', 'Email Aliasing', '2FA App Lock', 'Browser Tracking Protection'],
        'Using unique email aliases for shopping vs. banking limits cross-site correlation if one vendor suffers a data breach.',
        'Why should you disable automatic cloud photo metadata or strip EXIF when sharing images publicly?',
        [
          'EXIF tags can reveal GPS coordinates and device details.',
          'EXIF makes images load slower on Wi-Fi.',
          'EXIF disables HTTPS on websites.',
        ],
        0,
        'Photos often embed exact GPS coordinates, timestamps, and camera models unless stripped.'
      ],
      [
        'Threat modeling personal privacy considers correlation attacks, SIM-swap resilience, endpoint telemetry, and encrypted messaging verification.',
        'Verify safety numbers out-of-band on encrypted messengers and use hardware-backed keys for high-risk accounts.',
        ['Threat Model', 'Out-of-Band Key Verification', 'Compartmentalization'],
        'Journalists and engineers isolate high-risk accounts into dedicated browser profiles with strict DNS-over-HTTPS and minimal extensions.',
        'What protects an encrypted chat against silent key substitution on a compromised server?',
        [
          'Verifying safety numbers / key fingerprints out-of-band',
          'Enabling read receipts',
          'Using SMS verification',
        ],
        0,
        'Out-of-band fingerprint verification confirms end-to-end encryption keys match your intended contact.'
      ]
    ),
  },
  {
    id: 'phishing-social',
    category: 'foundations',
    title: {
      en: 'Phishing & Social Engineering',
      ar: 'التصيد الاحتيالي والهندسة الاجتماعية',
      ckb: 'فیشینگ و ئەندازیاری کۆمەڵایەتی',
    },
    shortDesc: {
      en: 'Recognizing urgency traps, lookalike domains, AiTM proxies, and impersonation tactics.',
      ar: 'كشف خدع الاستعجال، النطاقات المشابهة، وروابط التصيد المتقدمة.',
      ckb: 'ناسینەوەی پەلەکردنی ساختە، دۆمەینە لێکچووەکان، و فێڵی خۆنواندن.',
    },
    estimatedMinutes: 9,
    xpReward: 55,
    levels: {
      beginner: {
        ...makeSteps(
          'Phishing & Social Engineering',
          [
            'Phishing uses urgency, fear, or fake rewards to trick people into clicking malicious links or sharing verification codes.',
            'Never click login links inside unexpected messages—open your official bookmark or app directly.',
            ['Urgency Cue', 'Lookalike Domain', 'Verify via Official Channel'],
            'A message claiming "Your bank card will freeze in 30 minutes: click pay-verify-iq.example" uses fake urgency and a non-bank domain.',
            'What is the safest way to check an urgent "account suspended" email?',
            [
              'Click the link inside the email immediately.',
              'Open the official website/app manually via a trusted bookmark and check notifications there.',
              'Reply with your phone number for faster support.',
            ],
            1,
            'Navigating independently avoids lookalike login pages completely.'
          ],
          [
            'Inspect full email headers (`Return-Path`, `Authentication-Results` for SPF, DKIM, DMARC) and look for homoglyph/lookalike domains.',
            'Pretexting attackers often impersonate IT support or managers on messaging apps requesting urgent gift cards or MFA approvals.',
            ['SPF/DKIM/DMARC Check', 'Domain Age & Lookalike', 'Out-of-Band Callback'],
            'An email displaying "IT Helpdesk" uses `reply-to: support@corp-help-verify[.]example` with `DMARC=fail`.',
            'Which technical check confirms whether an email actually originated from the claimed domain?',
            ['Font color matching', 'SPF, DKIM, and DMARC alignment', 'Email subject length'],
            1,
            'SPF/DKIM/DMARC alignment verifies sender authorization and message integrity.'
          ],
          [
            'Adversary-in-the-Middle (AiTM) phishing kits proxy real login pages and capture valid session cookies—bypassing SMS and TOTP codes.',
            'Only phishing-resistant WebAuthn/FIDO2 passkeys bind cryptographic authentication to the exact legitimate origin domain.',
            ['AiTM Reverse Proxy', 'Session Cookie Theft', 'FIDO2 Origin Binding'],
            'Even when a user approves a TOTP code on `login.company-sso-auth[.]example`, the proxy relays it to the real IdP and steals the resulting cookie.',
            'Why do FIDO2/Passkeys defeat AiTM reverse-proxy phishing?',
            [
              'Passkeys are longer than 16 characters.',
              'The browser cryptographically binds the signature to the authentic domain origin.',
              'Passkeys disable JavaScript in the browser.',
            ],
            1,
            'Origin-bound WebAuthn challenges cannot be replayed on a lookalike proxy domain.'
          ]
        ).beginner,
        recommendedLabId: 'phishing',
      },
      intermediate: {
        ...makeSteps(
          'Phishing & Social Engineering',
          ['', '', [], '', '', [''], 0, ''],
          [
            'Inspect full email headers (`Return-Path`, `Authentication-Results` for SPF, DKIM, DMARC) and look for homoglyph/lookalike domains.',
            'Pretexting attackers often impersonate IT support or managers on messaging apps requesting urgent MFA approvals.',
            ['SPF/DKIM/DMARC Check', 'Domain Age & Lookalike', 'Out-of-Band Callback'],
            'An email displaying "IT Helpdesk" uses `Return-Path: bounce@mail-verify[.]example` with `dmarc=fail`.',
            'Which email header field reveals where bounces actually route when the visible "From" header is spoofed?',
            ['Subject', 'Return-Path / Authentication-Results', 'X-Mailer'],
            1,
            'Return-Path and Authentication-Results expose sender spoofing and DMARC failures.'
          ],
          ['', '', [], '', '', [''], 0, '']
        ).intermediate,
        recommendedLabId: 'phishing',
      },
      advanced: {
        ...makeSteps(
          'Phishing & Social Engineering',
          ['', '', [], '', '', [''], 0, ''],
          ['', '', [], '', '', [''], 0, ''],
          [
            'Adversary-in-the-Middle (AiTM) phishing kits proxy real login pages and capture valid session cookies—bypassing SMS and TOTP codes.',
            'Only phishing-resistant WebAuthn/FIDO2 passkeys bind cryptographic authentication to the exact legitimate origin domain.',
            ['AiTM Reverse Proxy', 'Session Cookie Theft', 'FIDO2 Origin Binding'],
            'Even when a user enters a valid TOTP code on a proxied login page, the proxy steals the issued session token unless FIDO2 origin binding blocks it.',
            'Why do FIDO2/Passkeys defeat AiTM reverse-proxy phishing?',
            [
              'Passkeys use 6-digit SMS fallback.',
              'The browser cryptographically signs the exact authentic origin domain, rejecting proxy domains.',
              'Passkeys encrypt email attachments automatically.',
            ],
            1,
            'WebAuthn checks `rpId`/origin cryptographically, so proxy domains fail verification.'
          ]
        ).advanced,
        recommendedLabId: 'phishing',
      },
    },
  },
  {
    id: 'passwords-auth',
    category: 'foundations',
    title: {
      en: 'Password Security & Authentication',
      ar: 'أمان كلمات المرور والمصادقة',
      ckb: 'ئاسایشی وشەی نهێنی و سەلماندن',
    },
    shortDesc: {
      en: 'Entropy, password managers, MFA/Passkeys, credential stuffing defense, and password hashing.',
      ar: 'طول كلمة المرور، مدراء كلمات المرور، المصادقة الثنائية MFA، وتشفير كلمات المرور.',
      ckb: 'هێزی وشەی نهێنی، بەڕێوەبەری وشەی نهێنی، MFA، و هاشکردن.',
    },
    estimatedMinutes: 8,
    xpReward: 50,
    levels: {
      beginner: {
        ...makeSteps(
          'Password Security & Authentication',
          [
            'Reusing one password across websites is the #1 way accounts get hijacked via credential stuffing when any single site leaks data.',
            'Use a reputable password manager to create unique 14+ character passwords and turn on Multi-Factor Authentication (MFA).',
            ['Unique Password', 'Password Manager', 'MFA / Passkey'],
            'A 4-word random passphrase like `river-lantern-copper-cloud` is far stronger and easier to manage than `P@ssword123!`.',
            'Why should every website have a completely unique password?',
            [
              'So attackers cannot reuse leaked credentials from one breached site on your bank or email.',
              'Because browsers reject identical passwords.',
              'To make Wi-Fi faster.',
            ],
            0,
            'Unique passwords contain breaches to a single service.'
          ],
          ['', '', [], '', '', [''], 0, ''],
          ['', '', [], '', '', [''], 0, '']
        ).beginner,
        recommendedLabId: 'password',
      },
      intermediate: {
        ...makeSteps(
          'Password Security & Authentication',
          ['', '', [], '', '', [''], 0, ''],
          [
            'Compare MFA tiers: SMS OTP (vulnerable to SIM swap), TOTP authenticator apps (offline codes, but phishable via AiTM), and FIDO2 Passkeys (phishing-resistant).',
            'Servers must never store plaintext passwords or fast unsalted hashes—use Argon2id or bcrypt with unique per-user salts.',
            ['Argon2id / bcrypt', 'Per-User Salt', 'Rate Limiting', 'FIDO2 MFA'],
            'Replacing SMS 2FA with an authenticator app or passkey stops SIM-swapping attacks targeting mobile carriers.',
            'Why is Argon2id preferred over SHA-256 for storing user passwords on a server?',
            [
              'Argon2id is memory-hard and intentionally slow, resisting GPU brute-force cracking.',
              'SHA-256 is reversible.',
              'Argon2id skips using salts.',
            ],
            0,
            'Memory-hard KDFs like Argon2id dramatically slow offline GPU cracking attempts.'
          ],
          ['', '', [], '', '', [''], 0, '']
        ).intermediate,
        recommendedLabId: 'password',
      },
      advanced: {
        ...makeSteps(
          'Password Security & Authentication',
          ['', '', [], '', '', [''], 0, ''],
          ['', '', [], '', '', [''], 0, ''],
          [
            'Authentication security encompasses token lifetimes, session binding, continuous access evaluation, and WebAuthn attestation.',
            'Long-lived bearer cookies without anomaly checks allow silent session replay even behind MFA.',
            ['WebAuthn Assertion', 'Short Session TTL', 'Refresh Token Rotation', 'Anomaly Revocation'],
            'Binding session risk scoring to ASN/device posture changes plus short SAML/OIDC lifetimes limits stolen cookie utility.',
            'What architectural weakness allows an attacker with a stolen session cookie to bypass MFA?',
            [
              'Excessively long un-bound session lifetimes without re-authentication on sensitive actions.',
              'Using HTTPS on port 443.',
              'Enforcing Argon2id on login.',
            ],
            0,
            'Short session TTLs and step-up FIDO2 prompts limit stolen token reuse.'
          ]
        ).advanced,
        recommendedLabId: 'password',
      },
    },
  },
  {
    id: 'malware-ransomware',
    category: 'defensive-ops',
    title: {
      en: 'Malware & Ransomware Defense',
      ar: 'البرمجيات الخبيثة وبرامج الفدية',
      ckb: 'بەرگری لە مالوێر و ڕانسۆموێر',
    },
    shortDesc: {
      en: 'How ransomware spreads, immutable backups (3-2-1), endpoint telemetry, and containment.',
      ar: 'كيف تنتشر برامج الفدية، النسخ الاحتياطي غير القابل للتعديل (3-2-1)، والاحتواء.',
      ckb: 'چۆن ڕانسۆموێر بڵاودەبێتەوە، پاشەکەوتی نەگۆڕ (3-2-1)، و سنووردارکردن.',
    },
    estimatedMinutes: 8,
    xpReward: 50,
    levels: makeSteps(
      'Malware & Ransomware',
      [
        'Ransomware locks or encrypts files and demands payment. Keeping regular offline backups means you never need to pay criminals.',
        'Keep software updated and avoid cracked software or unexpected email attachments (`.exe`, `.iso`, macro-enabled docs).',
        ['Suspicious File', 'OS Patch', 'Offline 3-2-1 Backup'],
        'Follow the 3-2-1 rule: 3 copies of data, on 2 different media types, with 1 offline/immutable copy.',
        'What is the most reliable safeguard so ransomware cannot destroy your files permanently?',
        ['Paying the ransom immediately', 'Verified offline/immutable backups', 'Hiding file extensions'],
        1,
        'Offline/immutable backups let you restore clean data without paying extortionists.'
      ],
      [
        'Modern ransomware operators perform initial access, credential dumping, lateral movement, and shadow-copy deletion before encrypting.',
        'Network segmentation and disabling unnecessary SMB/RDP exposure prevent worm-like rapid spread across workstations.',
        ['Initial Access', 'Credential Theft', 'Lateral Movement', 'Shadow Copy Deletion', 'Encryption'],
        'Blocking outbound SMB (445) between workstations stops lateral propagation early.',
        'Why do ransomware strains run `vssadmin delete shadows` before encrypting?',
        [
          'To speed up monitor refresh rate',
          'To prevent victims from restoring files via Windows Volume Shadow Copies',
          'To install OS updates cleanly',
        ],
        1,
        'Deleting shadow copies is a high-signal indicator of imminent ransomware execution.'
      ],
      [
        'Advanced defense detects living-off-the-land pre-encryption stages: LSASS access, anomalous PsExec/WMI/WinRM lateral movement, and mass file-rename entropy spikes.',
        'Combine EDR behavioral blocking with immutable WORM cloud snapshots and tested bare-metal recovery runbooks.',
        ['Pre-Encryption Telemetry', 'WORM Immutable Storage', 'AD Tiering'],
        'Tiered Active Directory administration prevents Domain Admin credentials from ever touching compromised endpoints.',
        'Which preventive architecture stops a compromised workstation from escalating to Domain Admin across the fleet?',
        [
          'AD Administrative Tiering & Privileged Access Workstations',
          'Sharing one local admin password across all PCs',
          'Disabling Windows Event Logging',
        ],
        0,
        'AD Tiering prevents high-privilege credentials from residing in memory on lower-tier endpoints.'
      ]
    ),
  },
  {
    id: 'network-security',
    category: 'defensive-ops',
    title: {
      en: 'Network Security & Segmentation',
      ar: 'أمن الشبكات وتقسيمها',
      ckb: 'ئاسایشی تۆڕ و دابەشکردن',
    },
    shortDesc: {
      en: 'Firewalls, DMZ isolation, VLAN segmentation, DNS filtering, and egress controls.',
      ar: 'الجدران النارية، المنطقة منزوعة السلاح DMZ، تقسيم VLAN، والتحكم بالخروج.',
      ckb: 'دیواری ئاگرین، DMZ، دابەشکردنی VLAN، و کۆنترۆڵی دەرچوون.',
    },
    estimatedMinutes: 9,
    xpReward: 55,
    levels: {
      beginner: {
        ...makeSteps(
          'Network Security',
          [
            'A firewall inspects network traffic and blocks unauthorized connections while letting approved services through.',
            'Separating guest Wi-Fi from internal work devices prevents untrusted phones from reaching sensitive servers.',
            ['Internet', 'Firewall Gate', 'Guest VLAN vs Internal VLAN'],
            'At a café or exhibition, putting public visitor phones on an isolated guest network protects staff dashboards.',
            'Why should public guest Wi-Fi be separated from internal corporate servers?',
            [
              'To prevent untrusted devices on guest Wi-Fi from reaching internal systems.',
              'To increase screen brightness.',
              'To turn off HTTPS.',
            ],
            0,
            'Network isolation stops lateral access from untrusted guest devices.'
          ],
          ['', '', [], '', '', [''], 0, ''],
          ['', '', [], '', '', [''], 0, '']
        ).beginner,
        recommendedLabId: 'network',
      },
      intermediate: {
        ...makeSteps(
          'Network Security',
          ['', '', [], '', '', [''], 0, ''],
          [
            'A DMZ isolates public-facing web servers so if a web app is breached, firewall policies still block direct access to internal databases.',
            'Apply default-deny rules between VLANs and restrict outbound egress ports so malware cannot freely phone home.',
            ['Edge Firewall', 'DMZ Web Tier', 'Internal Segmentation Firewall', 'Private DB Tier'],
            'Only the application tier should talk to PostgreSQL port 5432—never the DMZ or general workstations.',
            'If a DMZ web server is compromised, what prevents the attacker from scanning the internal HR subnet?',
            [
              'Internal segmentation firewall rules enforcing default-deny from DMZ to HR VLAN.',
              'Using a dark desktop wallpaper.',
              'Allowing all outbound traffic on port 443.',
            ],
            0,
            'Default-deny inter-VLAN rules contain DMZ breaches from reaching internal zones.'
          ],
          ['', '', [], '', '', [''], 0, '']
        ).intermediate,
        recommendedLabId: 'network',
      },
      advanced: {
        ...makeSteps(
          'Network Security',
          ['', '', [], '', '', [''], 0, ''],
          ['', '', [], '', '', [''], 0, ''],
          [
            'Defense-grade network security pairs micro-segmentation with egress allowlisting, DNS sinkholing, and NetFlow/Zeek inspection to detect DoH tunneling and C2 beacons.',
            'Restricting direct server outbound internet access forces traffic through authenticated, inspected proxies.',
            ['Egress Allowlist', 'Internal DNS Enforcement', 'Zeek / NetFlow Sensor'],
            'Blocking outbound UDP/TCP 53 and known external DoH endpoints except from corporate resolvers prevents covert DNS exfiltration.',
            'Why is outbound egress filtering critical even when inbound firewall rules are tight?',
            [
              'It restricts C2 beaconing, data exfiltration, and unauthorized DNS-over-HTTPS bypass.',
              'It compresses JPEG images automatically.',
              'It replaces password authentication.',
            ],
            0,
            'Egress controls disrupt post-compromise command-and-control and exfiltration channels.'
          ]
        ).advanced,
        recommendedLabId: 'network',
      },
    },
  },
  {
    id: 'web-app-security',
    category: 'appsec-crypto',
    title: {
      en: 'Web Application Security (OWASP)',
      ar: 'أمن تطبيقات الويب (OWASP)',
      ckb: 'ئاسایشی ئەپڵیکەیشنی وێب (OWASP)',
    },
    shortDesc: {
      en: 'Preventing XSS, SQL Injection, broken access control, and CSRF via secure coding.',
      ar: 'منع هجمات XSS وحقن SQL وكسر التحكم بالوصول عبر البرمجة الآمنة.',
      ckb: 'ڕێگریکردن لە XSS، SQL Injection، و تێکدانی کۆنترۆڵی دەستگەیشتن.',
    },
    estimatedMinutes: 10,
    xpReward: 60,
    levels: {
      beginner: {
        ...makeSteps(
          'Web Application Security',
          [
            'Web apps must never trust user input blindly. Input validation checks format, while output encoding keeps text from running as code.',
            'HTTPS protects data moving between your browser and the website, while secure app code protects data inside the server.',
            ['Untrusted User Input', 'Validation & Encoding', 'Safe Render / Query'],
            'If a search box renders `<script>` directly as HTML, an attacker can run unwanted JavaScript in a visitor’s browser (XSS).',
            'What happens when a website treats user text safely as plain text rather than executable HTML?',
            ['Cross-Site Scripting (XSS) is prevented.', 'The database gets deleted.', 'HTTPS turns off.'],
            0,
            'Contextual output encoding prevents browsers from executing injected markup.'
          ],
          ['', '', [], '', '', [''], 0, ''],
          ['', '', [], '', '', [''], 0, '']
        ).beginner,
        recommendedLabId: 'xss',
      },
      intermediate: {
        ...makeSteps(
          'Web Application Security',
          ['', '', [], '', '', [''], 0, ''],
          [
            'SQL Injection happens when user input is concatenated into SQL strings. Parameterized queries (prepared statements) separate SQL code from data completely.',
            'Broken Access Control (IDOR) occurs when an API trusts a client-supplied ID without verifying ownership on the server.',
            ['Prepared Statement', 'Server-Side AuthZ Check', 'Contextual Output Encoding'],
            'Changing `SELECT * FROM users WHERE name = "` + input + `"` to `SELECT * FROM users WHERE name = ?` neutralizes SQL injection.',
            'Which defense eliminates SQL injection structurally at the database driver level?',
            [
              'Filtering the word SELECT with regex alone',
              'Parameterized queries / prepared statements',
              'Hiding error messages in CSS',
            ],
            1,
            'Parameterized queries bind input as literal values, never executable SQL syntax.'
          ],
          ['', '', [], '', '', [''], 0, '']
        ).intermediate,
        recommendedLabId: 'sqli',
      },
      advanced: {
        ...makeSteps(
          'Web Application Security',
          ['', '', [], '', '', [''], 0, ''],
          ['', '', [], '', '', [''], 0, ''],
          [
            'Defense-in-depth web architecture layers strict Content Security Policy (CSP), `HttpOnly; SameSite=Lax` cookies, server-side schema validation, and anti-CSRF protections.',
            'CSP `script-src \'self\'` without `unsafe-inline` mitigates residual DOM/reflected XSS impact.',
            ['Strict CSP', 'HttpOnly + SameSite Cookies', 'Context-Aware Encoding', 'Server AuthZ'],
            'Even if a minor markup bug occurs, `HttpOnly` prevents `document.cookie` theft and strict CSP blocks inline script execution.',
            'Why does `HttpOnly` on a session cookie harden an app alongside XSS prevention?',
            [
              'It prevents client-side JavaScript from reading the session token via `document.cookie`.',
              'It encrypts the database disk.',
              'It disables TLS.',
            ],
            0,
            '`HttpOnly` isolates session cookies from JavaScript access.'
          ]
        ).advanced,
        recommendedLabId: 'xss',
      },
    },
  },
  {
    id: 'encryption-crypto',
    category: 'appsec-crypto',
    title: {
      en: 'Encryption & Cryptography',
      ar: 'التشفير وعلم التعمية (Cryptography)',
      ckb: 'کۆدکردن و زانستی نهێنیکاری (Cryptography)',
    },
    shortDesc: {
      en: 'Plaintext, ciphertext, symmetric vs. asymmetric encryption, hashing, and why legacy ciphers fail.',
      ar: 'النص الصريح والمشفر، التشفير المتماثل وغير المتماثل، التجزئة Hashing، ولماذا تفشل الخوارزميات القديمة.',
      ckb: 'دەقی ڕوون و کۆدکراو، هاوسەنگ و ناهاوسەنگ، هاشکردن، و لاوازی کۆدە کۆنەکان.',
    },
    estimatedMinutes: 9,
    xpReward: 55,
    levels: {
      beginner: {
        ...makeSteps(
          'Encryption & Cryptography',
          [
            'Encryption scrambles readable plaintext into unreadable ciphertext using a secret key so only authorized holders can decrypt it.',
            'Educational ciphers like Caesar shift are great for learning concepts but offer zero real security today.',
            ['Plaintext', 'Algorithm + Key', 'Ciphertext'],
            'When you visit an `https://` site, TLS encryption prevents café Wi-Fi eavesdroppers from reading your messages.',
            'What turns unreadable ciphertext back into readable plaintext?',
            ['The correct decryption key and algorithm', 'Deleting the file', 'Renaming `.txt` to `.enc`'],
            0,
            'Decryption requires the matching key and cryptographic algorithm.'
          ],
          ['', '', [], '', '', [''], 0, ''],
          ['', '', [], '', '', [''], 0, '']
        ).beginner,
        recommendedLabId: 'encryption',
      },
      intermediate: {
        ...makeSteps(
          'Encryption & Cryptography',
          ['', '', [], '', '', [''], 0, ''],
          [
            'Symmetric encryption (AES-GCM) uses one shared key for fast bulk data protection; Asymmetric encryption (RSA/ECDH) uses public/private key pairs for key exchange and signatures.',
            'Cryptographic hashes (SHA-256) are one-way fingerprints used to verify file integrity—never to encrypt reversible data.',
            ['Symmetric (AES-GCM)', 'Asymmetric (ECDH/Ed25519)', 'One-Way Hash (SHA-256)'],
            'Digital forensics analysts hash disk images with SHA-256 immediately after acquisition to prove evidence was never altered.',
            'Which operation is one-way and used to verify file integrity rather than recover original text?',
            ['AES-256-GCM encryption', 'SHA-256 cryptographic hashing', 'Base64 encoding'],
            1,
            'SHA-256 produces a deterministic one-way digest; Base64 is encoding, not encryption.'
          ],
          ['', '', [], '', '', [''], 0, '']
        ).intermediate,
        recommendedLabId: 'encryption',
      },
      advanced: {
        ...makeSteps(
          'Encryption & Cryptography',
          ['', '', [], '', '', [''], 0, ''],
          ['', '', [], '', '', [''], 0, ''],
          [
            'Modern symmetric encryption requires Authenticated Encryption with Associated Data (AEAD, e.g., AES-GCM or ChaCha20-Poly1305) with unique nonces—preventing both eavesdropping and ciphertext tampering.',
            'Reusing a nonce in AES-GCM catastrophically breaks confidentiality and authentication.',
            ['Unique CSPRNG IV/Nonce', 'AEAD (AES-GCM)', 'Authentication Tag Verification'],
            'TLS 1.3 mandates ECDHE forward secrecy + AEAD ciphers so past traffic cannot be decrypted even if a long-term key is later compromised.',
            'Why is AEAD (like AES-GCM) superior to unauthenticated AES-CBC alone?',
            [
              'AEAD verifies ciphertext integrity/authenticity alongside confidentiality, blocking padding-oracle and bit-flipping attacks.',
              'AEAD removes the need for random nonces.',
              'AEAD compresses files by 90%.',
            ],
            0,
            'Authenticated encryption detects any ciphertext tampering before decryption.'
          ]
        ).advanced,
        recommendedLabId: 'encryption',
      },
    },
  },
  {
    id: 'vulnerabilities-config',
    category: 'defensive-ops',
    title: {
      en: 'Vulnerabilities & Secure Configuration',
      ar: 'الثغرات الأمنية والإعدادات الآمنة',
      ckb: 'کەلێنەکان و ڕێکخستنی پارێزراو',
    },
    shortDesc: {
      en: 'CVEs, CVSS severity vs. real exploitability, hardening defaults, and patch prioritization.',
      ar: 'معرفات CVE، تقييم الخطورة CVSS، إزالة الإعدادات الافتراضية، وأولوية الترقيع.',
      ckb: 'پێناسەی CVE، پێوەری CVSS، لابردنی ڕێکخستنی بنەڕەتی، و پێشینەدانان بە پینەکردن.',
    },
    estimatedMinutes: 8,
    xpReward: 50,
    levels: makeSteps(
      'Vulnerabilities & Secure Configuration',
      [
        'A vulnerability is a weakness in software or configuration—such as default passwords, open admin ports, or unpatched software.',
        'Change default passwords, disable unused services, and turn on automatic security updates.',
        ['Default Config', 'Security Hardening', 'Timely Patching'],
        'Leaving a router admin panel open to the internet with default credentials lets automated bots hijack it within minutes.',
        'Why are default configurations often risky on new devices or servers?',
        [
          'Default passwords and open ports are publicly documented and targeted by scanners.',
          'Defaults use too much electricity.',
          'Defaults block all internet traffic.',
        ],
        0,
        'Attackers automate scans for known default credentials and exposed admin interfaces.'
      ],
      [
        'CVEs identify known software flaws; CVSS rates technical severity, while CISA KEV flags flaws actively exploited in the wild.',
        'Prioritize patching internet-facing appliances with active exploitation over low-impact internal CVEs.',
        ['CVE Identification', 'Exposure Context', 'KEV Active Exploitation', 'Patch SLA'],
        'A CVSS 9.8 VPN appliance exposed to the internet takes urgent priority over a CVSS 9.0 flaw requiring local physical access.',
        'What matters most alongside CVSS score when prioritizing vulnerability patching?',
        [
          'Internet exposure, asset criticality, and evidence of active exploitation (e.g., KEV).',
          'Alphabetical order of vendor names.',
          'Length of the CVE number.',
        ],
        0,
        'Risk-based vulnerability management weighs exploitability and exposure alongside CVSS.'
      ],
      [
        'Immutable infrastructure, CIS Benchmarks, secrets management (OIDC instead of static keys), and automated SBOM/dependency scanning eliminate configuration drift.',
        'Ensure vulnerability disclosure alone is distinguished from verified breach evidence in executive reporting.',
        ['CIS Baseline', 'Secretless OIDC', 'SBOM & Dependency Gate', 'Drift Detection'],
        'Replacing static CI/CD tokens in config files with short-lived OIDC workload federation prevents lateral credential harvesting.',
        'How does secretless OIDC federation harden CI/CD pipelines compared to static API keys?',
        [
          'It issues short-lived, scope-bound tokens per job rather than leaving long-lived keys on disk.',
          'It disables TLS certificate validation.',
          'It stores secrets inside public Git commits.',
        ],
        0,
        'Short-lived OIDC tokens leave no persistent static secrets on runners to steal.'
      ]
    ),
  },
  {
    id: 'security-monitoring',
    category: 'defensive-ops',
    title: {
      en: 'Security Monitoring & Logging (SIEM)',
      ar: 'المراقبة الأمنية وإدارة السجلات (SIEM)',
      ckb: 'چاودێریکردنی ئاسایش و تۆمارەکان (SIEM)',
    },
    shortDesc: {
      en: 'Centralized logging, immutable remote forwarding, correlation rules, and reducing alert fatigue.',
      ar: 'جمع السجلات المركزي، الحفظ عن بُعد، ربط الأحداث، وتقليل التنبيهات الكاذبة.',
      ckb: 'تۆمارکردنی ناوەندی، ناردنی دەرەکی نەگۆڕ، بەستنەوەی ڕووداوەکان، و کەمکردنەوەی هەڵەئاگادارکردنەوە.',
    },
    estimatedMinutes: 8,
    xpReward: 50,
    levels: makeSteps(
      'Security Monitoring & Logging',
      [
        'Security logs record who logged in, from where, and what changed—acting like security cameras for digital systems.',
        'Sending logs to a separate central server ensures attackers cannot erase all traces locally.',
        ['Endpoint / App Logs', 'Central Log Collector', 'SOC Analyst Review'],
        'If someone logs into a company server at 02:00 AM from an unknown country, login logs make that visible.',
        'Why should critical security logs be forwarded immediately off the local machine?',
        [
          'So an attacker with local admin access cannot erase the evidence completely.',
          'To make local hard drives run faster.',
          'To turn off firewall rules.',
        ],
        0,
        'Immutable remote forwarding preserves evidence even when local logs are truncated.'
      ],
      [
        'SIEM correlation links identity events, endpoint processes, and network flows using synchronized UTC timestamps.',
        'High-signal alerts combine multiple weak indicators (e.g., off-hours login + `sudo` + unusual egress) rather than noisy single failed logins.',
        ['UTC Time Sync', 'Multi-Source Correlation', 'Tuned Detection Rule'],
        'Correlating SSO login IP + `aws-cli` S3 burst + outbound TLS upload reveals one intrusion chain.',
        'Why must all servers and network devices synchronize clocks via NTP in UTC?',
        [
          'Accurate event correlation across distributed logs requires a single shared timeline.',
          'UTC prevents passwords from expiring.',
          'NTP encrypts web traffic.',
        ],
        0,
        'Consistent UTC timestamps allow analysts to reconstruct multi-host attack sequences accurately.'
      ],
      [
        'Detection engineering applies the Pyramid of Pain—targeting TTP behaviors (`truncate` log clearing, anomalous ASN session reuse, `tar->openssl->curl`) rather than brittle IPs.',
        'Continuously validate telemetry coverage against ATT&CK gaps using purple-team replay tests.',
        ['Telemetry Coverage Audit', 'Behavioral Detection', 'False-Positive Tuning'],
        'Detecting CI service-principal API calls from non-runner subnets catches credential theft regardless of attacker IP rotation.',
        'Why are behavioral TTP detections more durable than static IP blocklists?',
        [
          'Attackers swap VPS IPs cheaply, whereas changing core operational techniques requires tooling rewrites.',
          'IP addresses never change.',
          'Behavioral rules disable EDR.',
        ],
        0,
        'Behavioral rules survive trivial infrastructure rotation.'
      ]
    ),
  },
  {
    id: 'digital-forensics',
    category: 'defensive-ops',
    title: {
      en: 'Digital Forensics Fundamentals',
      ar: 'أساسيات التحقيق الجنائي الرقمي',
      ckb: 'بنەماکانی فۆرێنزیکسی دیجیتاڵی',
    },
    shortDesc: {
      en: 'Order of volatility, chain of custody, SHA-256 evidence integrity, and timeline reconstruction.',
      ar: 'ترتيب التطاير، سلسلة العهدة، التحقق بـ SHA-256، وإعادة بناء الخط الزمني.',
      ckb: 'ڕیزبەندی لەناوچوون، زنجیرەی پاراستن، هاشی SHA-256، و دروستکردنەوەی هێڵی کات.',
    },
    estimatedMinutes: 9,
    xpReward: 55,
    levels: {
      beginner: {
        ...makeSteps(
          'Digital Forensics Fundamentals',
          [
            'Digital forensics investigates what happened after an incident without accidentally erasing or changing the evidence.',
            'Never reboot or clean a suspicious computer before preserving key evidence.',
            ['Identify', 'Preserve Safely', 'Analyze Copy', 'Report Facts'],
            'Analysts take an exact copy of a disk and analyze the copy—never the original evidence.',
            'Why do forensic investigators work on copies instead of the original compromised drive?',
            [
              'To avoid accidentally altering timestamps or overwriting deleted files on the original.',
              'Because copies run twice as fast.',
              'Because original drives cannot be read.',
            ],
            0,
            'Analyzing forensic copies preserves original evidence integrity.'
          ],
          ['', '', [], '', '', [''], 0, ''],
          ['', '', [], '', '', [''], 0, '']
        ).beginner,
        recommendedLabId: 'forensics',
      },
      intermediate: {
        ...makeSteps(
          'Digital Forensics Fundamentals',
          ['', '', [], '', '', [''], 0, ''],
          [
            'Follow the Order of Volatility (RFC 3227): capture registers/RAM and active network connections before non-volatile disk images.',
            'Document Chain of Custody and record cryptographic hashes (SHA-256) at acquisition and analysis.',
            ['Memory & Sockets (Volatile)', 'Disk Snapshot', 'SHA-256 Hash', 'Timeline'],
            'Active memory captures unlinked attacker scripts and active socket PIDs that disappear permanently on reboot.',
            'Which artifact is lost permanently if a compromised Linux server is rebooted before acquisition?',
            [
              'RAM contents, live socket mappings, and in-memory environment variables',
              'Files saved on `/etc/passwd`',
              'Cloud billing invoices',
            ],
            0,
            'Volatile RAM and live socket tables vanish upon reboot.'
          ],
          ['', '', [], '', '', [''], 0, '']
        ).intermediate,
        recommendedLabId: 'forensics',
      },
      advanced: {
        ...makeSteps(
          'Digital Forensics Fundamentals',
          ['', '', [], '', '', [''], 0, ''],
          ['', '', [], '', '', [''], 0, ''],
          [
            'Cross-artifact correlation combines inode timestamps (MACB), auditd syscalls, remote journald buffers, and NetFlow byte counts to expose anti-forensic tampering.',
            'Distinguish measured egress bytes from staged archive sizes when advising legal teams on breach scope.',
            ['Inode MACB', 'Remote Journald Diff', 'NetFlow Byte Accounting', 'Persistence Audit'],
            'When local `auth.log` shows a newer inode mtime and 1.2 KB size while remote journald holds earlier sequence IDs, tampering is proven.',
            'What proves local log truncation when `/var/log/auth.log` appears nearly empty?',
            [
              'Correlating missing local time windows with remote SIEM/journald records and `truncate` execution artifacts.',
              'Checking monitor resolution.',
              'Running `apt update`.',
            ],
            0,
            'Cross-referencing immutable remote logs against local inode anomalies proves tampering.'
          ]
        ).advanced,
        recommendedLabId: 'forensics',
      },
    },
  },
  {
    id: 'incident-response',
    category: 'defensive-ops',
    title: {
      en: 'Incident Response Lifecycle',
      ar: 'دورة حياة الاستجابة للحوادث',
      ckb: 'سوڕی وەڵامدانەوەی ڕووداوەکان',
    },
    shortDesc: {
      en: 'Preparation, Detection, Containment, Eradication, Recovery, and Post-Incident Lessons.',
      ar: 'التحضير، الاكتشاف، الاحتواء، الاستئصال، التعافي، والدروس المستفادة.',
      ckb: 'ئامادەکاری، دۆزینەوە، سنووردارکردن، بنەبڕکردن، چاکبوونەوە، و وانە وەرگرتن.',
    },
    estimatedMinutes: 9,
    xpReward: 55,
    levels: {
      beginner: {
        ...makeSteps(
          'Incident Response',
          [
            'Incident Response (IR) is the structured playbook organizations follow when something goes wrong: Prepare, Detect, Contain, Eradicate, Recover, and Learn.',
            'Calm, prioritized containment prevents panic mistakes like wiping evidence or unplugging critical healthy systems.',
            ['Prepare', 'Detect', 'Contain', 'Eradicate', 'Recover', 'Learn'],
            'Disconnecting an infected laptop from Wi-Fi contains spread immediately while preserving what is on the screen.',
            'What is the main goal of the Containment phase?',
            [
              'Stop the threat from spreading or causing more damage while preserving evidence.',
              'Delete all company backups.',
              'Blame a single employee publicly.',
            ],
            0,
            'Containment stops active damage safely so investigation and eradication can succeed.'
          ],
          ['', '', [], '', '', [''], 0, ''],
          ['', '', [], '', '', [''], 0, '']
        ).beginner,
        recommendedLabId: 'incident-response',
      },
      intermediate: {
        ...makeSteps(
          'Incident Response',
          ['', '', [], '', '', [''], 0, ''],
          [
            'Surgical containment isolates only affected hosts and revokes compromised tokens rather than taking healthy production systems offline.',
            'During eradication, confirm persistence mechanisms (SSH keys, cron, CI tokens) are eliminated before reconnecting hosts.',
            ['Surgical Isolation', 'Token Revocation', 'Persistence Sweep', 'Clean Restore'],
            'Isolating `bastion-eu-01` via host/VLAN rules keeps `gw-eu-prod-01` serving customers while stopping attacker egress.',
            'Why is revoking active SSO session tokens essential alongside resetting a compromised password?',
            [
              'Existing valid session cookies often remain usable until expiry unless explicitly revoked.',
              'Password resets automatically rebuild Linux kernels.',
              'Session revocation speeds up DNS.',
            ],
            0,
            'Active SAML/OAuth cookies must be explicitly invalidated during containment.'
          ],
          ['', '', [], '', '', [''], 0, '']
        ).intermediate,
        recommendedLabId: 'incident-response',
      },
      advanced: {
        ...makeSteps(
          'Incident Response',
          ['', '', [], '', '', [''], 0, ''],
          ['', '', [], '', '', [''], 0, ''],
          [
            'Enterprise IR coordinates technical containment, legal/GDPR 72-hour notification clocks, golden-image rebuilds, and blameless post-incident engineering fixes.',
            'Never restore backups captured inside the intrusion dwell window—validate clean baseline timestamps first.',
            ['Technical Containment', 'Legal/DPO Briefing', 'Golden Image Rebuild', 'Blameless Review'],
            'Rebuilding root-compromised VMs from verified immutable images + migrating CI to OIDC prevents re-entry.',
            'Why should root-compromised servers be rebuilt from verified golden images rather than cleaned in place?',
            [
              'Root-level attackers can plant hidden kernel/systemd/PAM persistence that is hard to guarantee gone in place.',
              'Golden images bypass firewall rules.',
              'Rebuilding deletes remote SIEM logs.',
            ],
            0,
            'Clean golden-image rebuilds provide high assurance that root persistence is eradicated.'
          ]
        ).advanced,
        recommendedLabId: 'incident-response',
      },
    },
  },
  {
    id: 'threat-intelligence',
    category: 'defensive-ops',
    title: {
      en: 'Threat Intelligence & Attribution Discipline',
      ar: 'استخبارات التهديدات وانضباط النسب',
      ckb: 'هەواڵگری هەڕەشە و دیسپلینی دەستنیشانکردن',
    },
    shortDesc: {
      en: 'Strategic vs. tactical intel, IOCs vs. TTPs, Diamond Model, and avoiding unverified attribution.',
      ar: 'الاستخبارات التكتيكية، مؤشرات الاختراق IOCs مقابل التكتيكات TTPs، وتجنب النسب غير المثبت.',
      ckb: 'جیاوازی نێوان IOC و TTP، مۆدێلی ئەڵماس، و خۆپاراستن لە تۆمەتبارکردنی بێ بەڵگە.',
    },
    estimatedMinutes: 8,
    xpReward: 50,
    levels: makeSteps(
      'Threat Intelligence',
      [
        'Threat intelligence turns raw threat clues (suspicious IPs, domains, behaviors) into practical guidance defenders can act on.',
        'Focus on verified facts rather than rumors or sensational headlines.',
        ['Collect Signals', 'Verify Context', 'Share Actionable Guidance'],
        'Knowing a phishing campaign uses fake delivery SMS messages helps staff spot and report them faster.',
        'What makes threat intelligence genuinely useful to defenders?',
        [
          'Actionable context explaining what to watch for and how to block or detect it.',
          'Dramatic hacker nicknames alone.',
          'Unverified social media rumors.',
        ],
        0,
        'Good threat intelligence directly informs detection, prevention, and response.'
      ],
      [
        'Distinguish atomic IOCs (IPs, hashes) from behavioral TTPs (MITRE ATT&CK techniques) using the Pyramid of Pain.',
        'Use structured confidence levels and never equate a hosting country IP with attacker nationality.',
        ['Atomic IOCs', 'Infrastructure Pivots', 'Behavioral TTPs', 'Confidence Level'],
        'A VPS IP in Europe can be rented anonymously by operators anywhere—treat hosting geo as infrastructure telemetry, not attribution.',
        'Why should analysts avoid attributing an attack to a country based solely on a VPS IP address?',
        [
          'Attackers routinely rent or compromise VPS infrastructure across unrelated countries.',
          'IP addresses never leave a country.',
          'WHOIS always lists the attacker’s real passport.',
        ],
        0,
        'VPS locations reflect rented staging infrastructure, not verified actor identity.'
      ],
      [
        'Apply the Diamond Model (Adversary, Infrastructure, Capability, Victim) and estimative language to separate confirmed mechanics from intelligence gaps.',
        'Deliver rapid operational handoffs linking identity/TTP scope so SOC can hunt beyond single IPs.',
        ['Diamond Model', 'TTPs & Hunt Hypotheses', 'Estimative Language', 'SOC Handoff'],
        'Correlating newly registered TLS cert patterns with lookalike subdomains uncovers companion staging infrastructure proactively.',
        'Which threat-intel deliverable gives SOC teams the highest immediate defensive leverage during an intrusion?',
        [
          'A concise cluster brief pairing active IOCs with observed TTPs, compromised identity patterns, and hunt queries.',
          'A 30-page geopolitical essay delivered two weeks later.',
          'A single uncontextualized IP address.',
        ],
        0,
        'Timely TTP + identity + infrastructure briefs empower immediate SOC hunting and containment.'
      ]
    ),
  },
  {
    id: 'secops-risk',
    category: 'defensive-ops',
    title: {
      en: 'Security Operations & Risk Management',
      ar: 'عمليات الأمن وإدارة المخاطر',
      ckb: 'ئۆپەراسیۆنی ئاسایش و بەڕێوەبردنی مەترسی',
    },
    shortDesc: {
      en: 'Balancing risk, likelihood, business impact, and measurable defensive maturity.',
      ar: 'تقييم المخاطر والاحتمالية والأثر التجاري وبناء نضج دفاعي قابل للقياس.',
      ckb: 'هاوسەنگکردنی مەترسی، ئەگەر، کاریگەری کار، و پێوانی پێگەیشتوویی بەرگری.',
    },
    estimatedMinutes: 8,
    xpReward: 50,
    levels: makeSteps(
      'Security Operations & Risk Management',
      [
        'Risk = Likelihood × Impact. Security teams focus first on protecting critical assets against realistic threats.',
        'No system is 100% risk-free, so smart security reduces risk to acceptable levels.',
        ['Identify Assets', 'Assess Likelihood & Impact', 'Apply Controls', 'Review'],
        'Protecting customer payment records requires stronger controls than protecting a public event flyer.',
        'Why do security teams prioritize risks instead of treating every issue identically?',
        [
          'Resources are finite, so high-impact, likely risks must be mitigated first.',
          'Low-impact systems should never have passwords.',
          'Risk management replaces backups.',
        ],
        0,
        'Risk-based prioritization focuses effort where potential harm is greatest.'
      ],
      [
        'Risk treatment options include Mitigate (add controls), Transfer (insurance/contracts), Avoid (retire risky service), or Accept (formally documented by leadership).',
        'Security Operations metrics track Mean Time to Detect (MTTD) and Mean Time to Contain (MTTC).',
        ['Mitigate / Avoid / Transfer / Accept', 'MTTD & MTTC Metrics', 'Tabletop Exercises'],
        'Running quarterly tabletop drills shortens MTTC during real incidents by clarifying escalation authority beforehand.',
        'Which metric measures how quickly a team limits an active threat after detection?',
        ['MTTC (Mean Time to Contain)', 'Monitor DPI', 'CPU Clock Speed'],
        0,
        'Mean Time to Contain tracks containment speed once an incident is detected.'
      ],
      [
        'Mature SecOps links threat-informed defense, compliance evidence, and executive risk governance without creating alert fatigue or brittle bureaucracy.',
        'Translate technical gaps (e.g., 14-day SAML cookies) into quantified business exposure and concrete architectural controls.',
        ['Threat-Informed Defense', 'Control Assurance', 'Executive Risk Framing'],
        'Framing FIDO2 rollout as eliminating the primary AiTM customer-data breach vector wins rapid engineering and leadership alignment.',
        'What distinguishes mature security risk reporting to executives?',
        [
          'Clear linkage between verified technical exposure, business impact, residual risk, and prioritized remediation.',
          'Raw dumps of 10,000 unprioritized scanner lines.',
          'Claiming 100% immunity after buying one tool.',
        ],
        0,
        'Decision-makers need clear impact, likelihood, and actionable remediation priorities.'
      ]
    ),
  },
];
