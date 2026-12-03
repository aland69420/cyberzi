export type OzRoleId = 'threat-intel' | 'forensics' | 'incident-response' | 'soc';

export interface OzEvidenceItem {
  label: string;
  type: 'log' | 'alert' | 'network' | 'intel' | 'context';
  content: string;
}

export interface OzConditionalEvidence {
  requiredFlag: string;
  label: string;
  content: string;
}

export interface OzDimensionWeights {
  evidenceIdentification: number;
  decisionMaking: number;
  technicalUnderstanding: number;
  incidentResponse: number;
  criticalThinking: number;
}

export interface OzChoiceInternal {
  id: string;
  label: string;
  scoreRatio: number; // 1.0, 0.8, 0.6, 0.4, 0.2, 0.0
  consequence: string;
  setsFlags?: string[];
  clearsFlags?: string[];
  qualityTier: 'best' | 'strong' | 'reasonable' | 'weak' | 'poor' | 'dangerous';
}

export interface OzQuestionInternal {
  id: string;
  role: OzRoleId;
  order: number; // 1..5
  title: string;
  prompt: string;
  evidence: OzEvidenceItem[];
  conditionalNotes?: OzConditionalEvidence[];
  dimensions: OzDimensionWeights; // Must sum to 20 per question; across 5 questions sums to 25/25/20/20/10
  choices: OzChoiceInternal[];
}

export interface OzRoleDefinition {
  id: OzRoleId;
  teamNumber: number;
  title: string;
  shortTitle: string;
  primaryResponsibility: string;
  briefing: string;
}

export const OPERATION_ZERO_CASE = {
  caseId: 'CASE-001',
  title: 'CASE 001: THE SILENT BREACH',
  fictionalOrganization: 'Aurelia Dynamics (Fictional Multinational Engineering & Cloud Services Provider)',
  disclaimer:
    'Simulated incident-response exercise using fictional company names, hosts, accounts, and logs. Inspired by public enterprise intrusion patterns documented in NIST SP 800-61r2 and MITRE ATT&CK.',
  facilitatorReferences: [
    { label: 'NIST SP 800-61 Rev. 2 — Computer Security Incident Handling Guide', url: 'https://csrc.nist.gov/pubs/sp/800/61/r2/final' },
    { label: 'MITRE ATT&CK Enterprise Matrix (Valid Accounts T1078, Exfiltration T1041, Indicator Removal T1070)', url: 'https://attack.mitre.org/' },
    { label: 'CISA Cybersecurity Incident & Vulnerability Response Playbooks', url: 'https://www.cisa.gov/resources-tools/resources/federal-government-cybersecurity-incident-and-vulnerability-response-playbooks' },
  ],
  executiveBrief:
    'At 02:44 UTC, automated monitoring at Aurelia Dynamics flagged unusual outbound HTTPS transfers from bastion-eu-01 alongside anomalous privileged-session behavior tied to a DevOps account and an automated deployment identity. Four specialist teams must investigate their assigned evidence stream without disrupting critical European customer telemetry pipelines unnecessarily.',
};

export const OZ_ROLES: OzRoleDefinition[] = [
  {
    id: 'threat-intel',
    teamNumber: 1,
    title: 'Threat Intelligence Analyst',
    shortTitle: 'Threat Intel',
    primaryResponsibility: 'Identify likely threats, analyze patterns, assess indicators, and develop threat hypotheses.',
    briefing:
      'You correlate external infrastructure indicators, adversary TTPs, and historical intrusion patterns to evaluate whether this activity reflects commodity scanning, insider misuse, or a targeted credential-driven intrusion.',
  },
  {
    id: 'forensics',
    teamNumber: 2,
    title: 'Digital Forensics Investigator',
    shortTitle: 'Forensics',
    primaryResponsibility: 'Preserve and examine evidence, analyze logs and artifacts, and reconstruct the incident timeline.',
    briefing:
      'You inspect host logs, process trees, archive artifacts, and tamper anomalies on bastion-eu-01 and build-runner-02 to prove what occurred and preserve admissible evidence.',
  },
  {
    id: 'incident-response',
    teamNumber: 3,
    title: 'Incident Response Analyst',
    shortTitle: 'Incident Response',
    primaryResponsibility: 'Triage the incident, contain the threat, coordinate response, and support recovery.',
    briefing:
      'You make high-stakes containment, credential revocation, and recovery decisions while balancing forensic preservation and production continuity.',
  },
  {
    id: 'soc',
    teamNumber: 4,
    title: 'Security Operations Center (SOC) Analyst',
    shortTitle: 'SOC Analyst',
    primaryResponsibility: 'Monitor alerts, correlate events, investigate suspicious activity, and escalate appropriately.',
    briefing:
      'You triage live SIEM telemetry, validate whether alerts represent true positives or routine automation, scope affected assets, and route accurate escalations.',
  },
];

export const OZ_QUESTIONS: OzQuestionInternal[] = [
  // =========================================================================
  // TEAM 1: THREAT INTELLIGENCE ANALYST (5 Questions)
  // =========================================================================
  {
    id: 'ti-q1',
    role: 'threat-intel',
    order: 1,
    title: 'Initial Indicator & Infrastructure Assessment',
    prompt:
      'You receive an external destination IP and domain flagged during an off-hours transfer from bastion-eu-01. How do you classify this indicator set and form your initial hypothesis?',
    evidence: [
      {
        label: 'Proxy & DNS Telemetry (02:34 UTC)',
        type: 'network',
        content:
          'Host: bastion-eu-01 -> SNI/Host: cdn-metrics-sync[.]example -> Resolved IP: 198.51.100.77:443 (AS209854, leased VPS registered 9 days ago). Domain WHOIS shows privacy protection and newly issued Let’s Encrypt cert (valid 6 days).',
      },
      {
        label: 'Internal Threat Feed Lookup',
        type: 'intel',
        content:
          '198.51.100.77 has zero matches in known ransomware leak-site trackers, but passive DNS shows three unrelated lookalike subdomains ("telemetry-sync", "metrics-edge") hosted on the same /24 over the past 14 days.',
      },
    ],
    dimensions: { evidenceIdentification: 15, decisionMaking: 0, technicalUnderstanding: 0, incidentResponse: 0, criticalThinking: 5 },
    choices: [
      {
        id: 'ti-q1-a',
        label: 'Attribute the intrusion immediately to a named nation-state APT group based on the Bucharest VPS hosting.',
        scoreRatio: 0.0,
        qualityTier: 'dangerous',
        consequence:
          'Premature attribution to a state actor without malware or tactical corroboration misdirects leadership and violates threat-intelligence evidentiary standards.',
        setsFlags: ['ti_premature_attribution'],
      },
      {
        id: 'ti-q1-b',
        label: 'Dismiss the domain as benign CDN traffic because it uses valid HTTPS and is absent from ransomware feeds.',
        scoreRatio: 0.2,
        qualityTier: 'poor',
        consequence:
          'Treating TLS certificates and absence from public blocklists as proof of legitimacy leaves active staged staging infrastructure uninvestigated.',
      },
      {
        id: 'ti-q1-c',
        label: 'Assess the infrastructure as suspicious newly provisioned staging infrastructure consistent with covert exfiltration or C2, and pivot to auth/identity telemetry before attributing.',
        scoreRatio: 1.0,
        qualityTier: 'best',
        consequence:
          'Accurate, disciplined assessment: newly registered lookalike domain + short-lived VPS + off-hours transfer signals staging/exfiltration without unsupported attribution.',
        setsFlags: ['ti_hypothesis_valid', 'ti_pivoted_to_identity'],
      },
      {
        id: 'ti-q1-d',
        label: 'Submit 198.51.100.77 to public abuse contacts immediately and wait for external takedown before checking internal logs.',
        scoreRatio: 0.4,
        qualityTier: 'weak',
        consequence:
          'Tipping off an external VPS operator before scoping internal access risks burning visibility while leaving compromised internal credentials active.',
      },
      {
        id: 'ti-q1-e',
        label: 'Flag the IP for monitoring on the perimeter firewall and ask SOC whether any other hosts contacted AS209854 in the last 30 days.',
        scoreRatio: 0.8,
        qualityTier: 'strong',
        consequence:
          'Strong scoping instinct that expands historical visibility across AS209854, though forming a clear hypothesis about the lookalike domain aging adds vital context.',
        setsFlags: ['ti_pivoted_to_identity'],
      },
      {
        id: 'ti-q1-f',
        label: 'Assume an automated CI/CD backup job misrouted telemetry to a developer test domain and log a low-priority ticket.',
        scoreRatio: 0.6,
        qualityTier: 'reasonable',
        consequence:
          'Checking for shadow IT is sensible, but assuming benign developer error despite a 9-day-old lookalike domain underestimates intrusion risk.',
      },
    ],
  },
  {
    id: 'ti-q2',
    role: 'threat-intel',
    order: 2,
    title: 'Evaluating Identity & Session Replay Patterns',
    prompt:
      'Identity logs show DevOps engineer d.haddad authenticating from AS209854 without a fresh MFA challenge. Which attack mechanism best explains this pattern?',
    evidence: [
      {
        label: 'SSO Audit Record (01:42 UTC)',
        type: 'log',
        content:
          'User: d.haddad@aurelia-dynamics.example | AuthMethod: SAML_SESSION_COOKIE_REUSE | SourceIP: 198.51.100.42 (AS209854) | UserAgent: Mozilla/5.0 (X11; Linux x86_64) | MFA_Prompted: FALSE (Session MaxAge: 14d)',
      },
      {
        label: 'Baseline User Profile',
        type: 'context',
        content:
          'd.haddad normally connects from Berlin corporate VPN (macOS) between 07:30–17:00 UTC. Two days prior, d.haddad reported a suspicious "SSO Security Re-verification" email to the helpdesk, which was closed without token revocation.',
      },
    ],
    conditionalNotes: [
      {
        requiredFlag: 'ti_pivoted_to_identity',
        label: 'Pivoted Intel Correlation',
        content:
          'Because you pivoted early to identity telemetry, passive DNS reveals the reported "SSO Security Re-verification" link shared the same TLS issuer pattern as cdn-metrics-sync[.]example.',
      },
    ],
    dimensions: { evidenceIdentification: 5, decisionMaking: 0, technicalUnderstanding: 15, incidentResponse: 0, criticalThinking: 0 },
    choices: [
      {
        id: 'ti-q2-a',
        label: 'Brute-force password spraying against the SAML identity provider.',
        scoreRatio: 0.4,
        qualityTier: 'weak',
        consequence:
          'Password spraying generates failed login bursts and still triggers MFA when valid credentials succeed; here MFA_Prompted was FALSE via session reuse.',
      },
      {
        id: 'ti-q2-b',
        label: 'Adversary-in-the-Middle (AiTM) phishing or endpoint token theft resulting in valid session-cookie replay (MITRE T1539 / T1078).',
        scoreRatio: 1.0,
        qualityTier: 'best',
        consequence:
          'Exact match: reusing a valid long-lived SAML session cookie explains both the missing MFA prompt and the sudden switch from macOS Berlin to Linux on AS209854.',
        setsFlags: ['ti_identified_token_replay'],
      },
      {
        id: 'ti-q2-c',
        label: 'Local privilege escalation on the corporate SSO cloud tenant.',
        scoreRatio: 0.2,
        qualityTier: 'poor',
        consequence:
          'There is no evidence of identity-provider platform exploitation; the session reuse points squarely to stolen client session material.',
      },
      {
        id: 'ti-q2-d',
        label: 'Credential stuffing from a third-party consumer breach combined with SIM swapping.',
        scoreRatio: 0.6,
        qualityTier: 'reasonable',
        consequence:
          'SIM swapping explains MFA bypass on SMS-based systems, but SAML_SESSION_COOKIE_REUSE indicates token replay rather than a fresh MFA exchange.',
      },
      {
        id: 'ti-q2-e',
        label: 'Legitimate travel by d.haddad using a Linux hotel kiosk.',
        scoreRatio: 0.0,
        qualityTier: 'dangerous',
        consequence:
          'Dismissing an AS209854 VPS IP paired with an uninvestigated phishing report ignores critical indicators of account takeover.',
      },
      {
        id: 'ti-q2-f',
        label: 'Session fixation via an expired OAuth refresh token.',
        scoreRatio: 0.8,
        qualityTier: 'strong',
        consequence:
          'Close—focuses rightly on token abuse rather than passwords, though SAML_SESSION_COOKIE_REUSE points specifically to captured active session cookies.',
      },
    ],
  },
  {
    id: 'ti-q3',
    role: 'threat-intel',
    order: 3,
    title: 'Prioritizing Intelligence Collection & Handoff',
    prompt:
      'You now suspect token theft led to CI/CD pivot and staging on bastion-eu-01. What intelligence package should you prioritize sharing with Incident Response and SOC?',
    evidence: [
      {
        label: 'Observed Threat Cluster Indicators',
        type: 'intel',
        content:
          'IPs: 198.51.100.42 (SSO login), 198.51.100.77 (HTTPS egress) | Domain: cdn-metrics-sync[.]example | Compromised Identity: d.haddad | Secondary Identity: svc_ci_deploy | Technique chain: AiTM/Token Replay -> Secret Discovery -> Archive Staging.',
      },
    ],
    dimensions: { evidenceIdentification: 5, decisionMaking: 15, technicalUnderstanding: 0, incidentResponse: 0, criticalThinking: 0 },
    choices: [
      {
        id: 'ti-q3-a',
        label: 'Publish a company-wide email naming d.haddad and warning staff about Bucharest IP addresses.',
        scoreRatio: 0.0,
        qualityTier: 'dangerous',
        consequence:
          'Broadcasting unconfirmed blame publicly harms incident confidentiality, alerts any insider/attacker monitoring email, and adds zero operational containment.',
      },
      {
        id: 'ti-q3-b',
        label: 'Share only the two IP addresses for firewall blocking without mentioning session tokens or svc_ci_deploy.',
        scoreRatio: 0.4,
        qualityTier: 'weak',
        consequence:
          'Atomic IP blocks alone are easily bypassed when the adversary holds valid session cookies and CI/CD service credentials.',
      },
      {
        id: 'ti-q3-c',
        label: 'Deliver an actionable brief linking the AiTM phishing vector, active session/service-principal scope (d.haddad + svc_ci_deploy), and lookalike domain patterns for immediate hunting.',
        scoreRatio: 1.0,
        qualityTier: 'best',
        consequence:
          'High-value intelligence handoff: pairs behavioral TTPs and identity scope with network IOCs so SOC and IR can revoke tokens and hunt broadly.',
        setsFlags: ['ti_actionable_handoff'],
      },
      {
        id: 'ti-q3-d',
        label: 'Spend the next 4 hours writing a formal 20-page threat-actor dossier before alerting IR.',
        scoreRatio: 0.2,
        qualityTier: 'poor',
        consequence:
          'Delaying time-sensitive operational intelligence during an active exfiltration window compromises containment speed.',
      },
      {
        id: 'ti-q3-e',
        label: 'Provide the network IOCs and note the 14-day SAML session lifetime flaw to SOC while deferring CI/CD checks until after business hours.',
        scoreRatio: 0.6,
        qualityTier: 'reasonable',
        consequence:
          'Identifying the SAML lifetime gap helps, but deferring CI/CD credential scoping leaves prod-telemetry-bucket exposed.',
      },
      {
        id: 'ti-q3-f',
        label: 'Share the network IOCs and suspected AiTM phishing technique with SOC/IR, recommending urgent MFA/session audit on DevOps accounts.',
        scoreRatio: 0.8,
        qualityTier: 'strong',
        consequence:
          'Strong operational brief; adding explicit focus on downstream service principals like svc_ci_deploy makes it complete.',
      },
    ],
  },
  {
    id: 'ti-q4',
    role: 'threat-intel',
    order: 4,
    title: 'Evaluating Exfiltration Channel & Adversary Objectives',
    prompt:
      'Traffic telemetry shows encrypted transfers to cdn-metrics-sync[.]example plus anomalous DNS-over-HTTPS queries. Why would the intruder combine HTTPS staging with DoH?',
    evidence: [
      {
        label: 'Egress Anomaly Summary',
        type: 'network',
        content:
          'bastion-eu-01 initiated 4.8 GB outbound TLS POST bursts to 198.51.100.77:443 mimicking Prometheus telemetry headers, alongside periodic HTTPS POSTs to an external DoH resolver resolving rotating subdomains.',
      },
    ],
    dimensions: { evidenceIdentification: 0, decisionMaking: 5, technicalUnderstanding: 0, incidentResponse: 15, criticalThinking: 0 },
    choices: [
      {
        id: 'ti-q4-a',
        label: 'To blend command-and-control/exfiltration with normal HTTPS traffic and evade internal DNS logging/sinkholing.',
        scoreRatio: 1.0,
        qualityTier: 'best',
        consequence:
          'Correct tactical analysis: mimicking legitimate telemetry headers masks exfiltration, while external DoH bypasses corporate DNS visibility.',
        setsFlags: ['ti_mapped_evasion'],
      },
      {
        id: 'ti-q4-b',
        label: 'Because Linux bastion hosts cannot resolve domain names over UDP port 53.',
        scoreRatio: 0.0,
        qualityTier: 'dangerous',
        consequence:
          'Incorrect technical premise—standard Linux hosts resolve via corporate UDP/TCP 53; using external DoH is deliberate evasion.',
      },
      {
        id: 'ti-q4-c',
        label: 'To perform a volumetric DDoS amplification attack against external resolvers.',
        scoreRatio: 0.2,
        qualityTier: 'poor',
        consequence:
          '4.8 GB outbound POST bursts and rotating subdomain queries indicate covert data staging and C2 signaling, not DDoS amplification.',
      },
      {
        id: 'ti-q4-d',
        label: 'To bypass enterprise proxy inspection on DNS lookups while testing bandwidth capacity.',
        scoreRatio: 0.8,
        qualityTier: 'strong',
        consequence:
          'Captures the DNS inspection bypass accurately; recognizing the dual use of telemetry masquerading completes the picture.',
      },
      {
        id: 'ti-q4-e',
        label: 'Because Let’s Encrypt certificates require DoH validation during file uploads.',
        scoreRatio: 0.4,
        qualityTier: 'weak',
        consequence:
          'Confuses ACME certificate issuance with runtime client traffic; the DoH channel is an operational evasion choice.',
      },
      {
        id: 'ti-q4-f',
        label: 'To encrypt the local disk archive before uploading it.',
        scoreRatio: 0.6,
        qualityTier: 'reasonable',
        consequence:
          'TLS encrypts data in transit, not at rest, and DoH specifically hides name resolution from internal DNS sensors.',
      },
    ],
  },
  {
    id: 'ti-q5',
    role: 'threat-intel',
    order: 5,
    title: 'Post-Incident Intelligence & Strategic Recommendations',
    prompt:
      'As containment concludes, leadership asks for your strategic intelligence assessment on root cause and confidence level. Which conclusion is most defensible?',
    evidence: [
      {
        label: 'Consolidated Case Evidence',
        type: 'intel',
        content:
          'Confirmed: AiTM/cookie theft against d.haddad -> SAML 14-day session replay -> secret access on build-runner-02 -> svc_ci_deploy bucket reads -> staged 4.8 GB archive on bastion-eu-01 -> partial log truncation.',
      },
    ],
    dimensions: { evidenceIdentification: 0, decisionMaking: 5, technicalUnderstanding: 5, incidentResponse: 5, criticalThinking: 5 },
    choices: [
      {
        id: 'ti-q5-a',
        label: 'High confidence in financially/espionage-motivated credential-to-cloud intrusion via session hijacking; recommend phishing-resistant FIDO2 MFA, short SAML lifetimes, and short-lived CI/CD OIDC tokens—while noting attribution remains unconfirmed.',
        scoreRatio: 1.0,
        qualityTier: 'best',
        consequence:
          'Gold-standard intelligence conclusion: clearly separates confirmed technical mechanics from unverified actor attribution and targets systemic root causes.',
        setsFlags: ['ti_sound_conclusion'],
      },
      {
        id: 'ti-q5-b',
        label: 'Conclude with 100% certainty that a disgruntled insider leaked the data because valid DevOps credentials were used.',
        scoreRatio: 0.2,
        qualityTier: 'poor',
        consequence:
          'Valid credentials alone never prove insider threat; external AS209854 VPS access and phishing telemetry contradict a pure insider narrative.',
      },
      {
        id: 'ti-q5-c',
        label: 'Recommend blocking AS209854 permanently and closing the case without modifying SAML or CI/CD secret policies.',
        scoreRatio: 0.4,
        qualityTier: 'weak',
        consequence:
          'Blocking one VPS ASN does nothing to fix the 14-day SAML session lifetime or static CI/CD secrets that enabled the breach.',
      },
      {
        id: 'ti-q5-d',
        label: 'State that the intrusion was caused by an unknown zero-day in the Linux kernel and advise replacing all bastion hosts.',
        scoreRatio: 0.0,
        qualityTier: 'dangerous',
        consequence:
          'Fabricating an unsupported zero-day explanation wastes budget and leaves the real identity and CI/CD weaknesses wide open.',
      },
      {
        id: 'ti-q5-e',
        label: 'Identify session replay and static CI/CD credentials as the attack chain and recommend MFA enforcement plus firewall egress rules.',
        scoreRatio: 0.8,
        qualityTier: 'strong',
        consequence:
          'Solid technical summary and controls; explicitly stating confidence levels and adopting phishing-resistant FIDO2/OIDC hardens it further.',
      },
      {
        id: 'ti-q5-f',
        label: 'Advise waiting 30 days to see if stolen data appears on public forums before issuing any architecture recommendations.',
        scoreRatio: 0.6,
        qualityTier: 'reasonable',
        consequence:
          'Dark-web monitoring is a useful secondary check, but delaying core identity and CI/CD hardening invites repeat compromise.',
      },
    ],
  },

  // =========================================================================
  // TEAM 2: DIGITAL FORENSICS INVESTIGATOR (5 Questions)
  // =========================================================================
  {
    id: 'for-q1',
    role: 'forensics',
    order: 1,
    title: 'Evidence Preservation on bastion-eu-01',
    prompt:
      'You gain read access to bastion-eu-01 while suspicious processes and staging directories are still present. What is your first forensic action?',
    evidence: [
      {
        label: 'Host Status Snapshot (02:46 UTC)',
        type: 'context',
        content:
          'Host: bastion-eu-01 (Ubuntu 22.04 VM) | Active memory holds live SSH/TLS sockets and process environment variables. Disk contains /var/tmp/.cache-sync/telemetry_dump_q4.tar.gz.enc. Operations suggests rebooting immediately to kick off the intruder.',
      },
    ],
    dimensions: { evidenceIdentification: 15, decisionMaking: 0, technicalUnderstanding: 0, incidentResponse: 0, criticalThinking: 5 },
    choices: [
      {
        id: 'for-q1-a',
        label: 'Reboot bastion-eu-01 immediately to terminate active attacker sessions before collecting any artifacts.',
        scoreRatio: 0.0,
        qualityTier: 'dangerous',
        consequence:
          'Rebooting destroys volatile RAM, active socket mappings, unlinked process binaries, and in-memory keys before acquisition.',
        setsFlags: ['for_evidence_contaminated'],
      },
      {
        id: 'for-q1-b',
        label: 'Capture volatile state (memory image/process list, open sockets, network state) and snapshot the VM disk with SHA-256 hashes before containment changes.',
        scoreRatio: 1.0,
        qualityTier: 'best',
        consequence:
          'Follows forensic order of volatility and chain-of-custody best practices: preserves RAM and creates hash-verified disk snapshots.',
        setsFlags: ['for_evidence_preserved'],
      },
      {
        id: 'for-q1-c',
        label: 'Delete /var/tmp/.cache-sync/ right away so the staged file cannot be transferred further.',
        scoreRatio: 0.2,
        qualityTier: 'poor',
        consequence:
          'Deleting the staged archive destroys critical evidence needed to determine exactly which customer datasets were exposed.',
      },
      {
        id: 'for-q1-d',
        label: 'Copy /var/log/auth.log over SCP to your laptop without hashing or isolating memory.',
        scoreRatio: 0.6,
        qualityTier: 'reasonable',
        consequence:
          'Preserves one log file, but skips volatile memory, ignores disk snapshot integrity, and misses potential log tampering.',
      },
      {
        id: 'for-q1-e',
        label: 'Take a hypervisor VM snapshot first, then inspect logs directly on the live production host using root.',
        scoreRatio: 0.8,
        qualityTier: 'strong',
        consequence:
          'Taking a VM snapshot is very good, though running live commands on the production host alters timestamps; analyzing mounted copies is cleaner.',
        setsFlags: ['for_evidence_preserved'],
      },
      {
        id: 'for-q1-f',
        label: 'Run `apt upgrade` and a full antivirus scan across /var/tmp before collecting logs.',
        scoreRatio: 0.4,
        qualityTier: 'weak',
        consequence:
          'Modifying system packages and running active AV quarantine overwrites timestamps and may delete forensic artifacts.',
      },
    ],
  },
  {
    id: 'for-q2',
    role: 'forensics',
    order: 2,
    title: 'Detecting Log Tampering & Sequence Gaps',
    prompt:
      'Comparing local /var/log/auth.log against the central remote journald collector reveals an anomaly. What does the forensic comparison prove?',
    evidence: [
      {
        label: 'Local /var/log/auth.log (bastion-eu-01)',
        type: 'log',
        content:
          'File size: 1.2 KB | Earliest entry: 02:41:18 UTC systemd-logind: New session 912 of user root.\n[No entries visible between 01:30 UTC and 02:41:17 UTC; file inode mtime=02:41:15 UTC]',
      },
      {
        label: 'Remote SIEM / Journald Forwarder Buffer',
        type: 'log',
        content:
          '01:44:09 UTC sshd[4412]: Accepted publickey for d.haddad from 198.51.100.42 port 51922\n02:05:31 UTC sudo: d.haddad : TTY=pts/2 ; USER=root ; COMMAND=/usr/bin/cat /opt/ci/runner.env\n02:41:14 UTC bash[6102]: truncate -s 0 /var/log/auth.log',
      },
    ],
    conditionalNotes: [
      {
        requiredFlag: 'for_evidence_preserved',
        label: 'Preserved Memory & Journal Bonus',
        content:
          'Because you preserved volatile state early, /proc/6102/cmdline and bash memory buffers confirm `truncate -s 0 /var/log/auth.log` was executed from pts/2.',
      },
    ],
    dimensions: { evidenceIdentification: 5, decisionMaking: 0, technicalUnderstanding: 15, incidentResponse: 0, criticalThinking: 0 },
    choices: [
      {
        id: 'for-q2-a',
        label: 'Routine automated logrotate rotated /var/log/auth.log cleanly at 02:41 UTC.',
        scoreRatio: 0.2,
        qualityTier: 'poor',
        consequence:
          'logrotate archives compressed `.1` files on schedule; here remote telemetry shows an interactive `truncate -s 0` command (MITRE T1070.002).',
      },
      {
        id: 'for-q2-b',
        label: 'The intruder deliberately zeroed local auth.log after lateral/privilege actions, but immutable remote log forwarding preserved the true timeline.',
        scoreRatio: 1.0,
        qualityTier: 'best',
        consequence:
          'Spot-on forensic finding: proves intentional anti-forensics (`truncate -s 0`) while reconstructing SSH entry and `/opt/ci/runner.env` access from remote logs.',
        setsFlags: ['for_proved_tampering'],
      },
      {
        id: 'for-q2-c',
        label: 'The remote SIEM clock is skewed by 60 minutes, creating false entries.',
        scoreRatio: 0.0,
        qualityTier: 'dangerous',
        consequence:
          'Dismissing corroborated SSH and sudo events as clock skew ignores explicit `truncate -s 0` evidence.',
      },
      {
        id: 'for-q2-d',
        label: 'Only root accessed the host at 02:41 UTC, so d.haddad could not have been involved earlier.',
        scoreRatio: 0.4,
        qualityTier: 'weak',
        consequence:
          'Overlooks the remote forwarder records showing d.haddad logged in at 01:44 and escalated via sudo at 02:05.',
      },
      {
        id: 'for-q2-e',
        label: 'Log tampering occurred on bastion-eu-01, indicating local logs are unreliable and forcing reliance on remote telemetry for reconstruction.',
        scoreRatio: 0.8,
        qualityTier: 'strong',
        consequence:
          'Sound forensic conclusion; explicitly tying the `runner.env` secret read to the pivot onto build-runner-02 unlocks the full chain.',
        setsFlags: ['for_proved_tampering'],
      },
      {
        id: 'for-q2-f',
        label: 'Filesystem corruption caused auth.log truncation during a backup.',
        scoreRatio: 0.6,
        qualityTier: 'reasonable',
        consequence:
          'Considering filesystem faults is prudent in general, but `bash[6102]: truncate -s 0` rules out accidental corruption.',
      },
    ],
  },
  {
    id: 'for-q3',
    role: 'forensics',
    order: 3,
    title: 'Reconstructing Lateral Movement & Data Staging',
    prompt:
      'You inspect build-runner-02 and object-storage audit logs. Which artifact sequence establishes how the staged archive was created?',
    evidence: [
      {
        label: 'build-runner-02 Bash & Auditd Extract',
        type: 'log',
        content:
          '02:07:12 UTC uid=0 (via d.haddad SSH) read /etc/gitlab-runner/config.toml -> extracted AWS_SECRET / S3_TOKEN for svc_ci_deploy.\n02:18:04 UTC aws-cli/2.15 s3api list-objects-v2 --bucket prod-telemetry-bucket (SourceIP: 10.24.8.15 [bastion-eu-01])',
      },
      {
        label: 'bastion-eu-01 Inode & File Metadata',
        type: 'log',
        content:
          'Path: /var/tmp/.cache-sync/telemetry_dump_q4.tar.gz.enc | Size: 5,153,960,755 bytes | Birth: 02:29:41 UTC | Process: tar -czf - /mnt/s3_stage | openssl enc -aes-256-cbc',
      },
    ],
    dimensions: { evidenceIdentification: 5, decisionMaking: 15, technicalUnderstanding: 0, incidentResponse: 0, criticalThinking: 0 },
    choices: [
      {
        id: 'for-q3-a',
        label: 'Correlate runner secret extraction (02:07), svc_ci_deploy object-storage reads from bastion IP (02:18), and encrypted tar archive birth (02:29) to scope exact accessed S3 keys.',
        scoreRatio: 1.0,
        qualityTier: 'best',
        consequence:
          'Complete causal timeline connecting credential theft on build-runner-02 to bucket enumeration and encrypted staging, enabling exact data-impact scoping.',
        setsFlags: ['for_scoped_exfil_data'],
      },
      {
        id: 'for-q3-b',
        label: 'Attempt to brute-force the AES-256-CBC password on telemetry_dump_q4.tar.gz.enc for 48 hours before checking S3 audit logs.',
        scoreRatio: 0.2,
        qualityTier: 'poor',
        consequence:
          'AES-256 cannot be feasibly brute-forced, whereas S3 server access logs already record every object key read by svc_ci_deploy.',
      },
      {
        id: 'for-q3-c',
        label: 'Conclude that only source code on build-runner-02 was touched because S3 reads came from bastion-eu-01.',
        scoreRatio: 0.4,
        qualityTier: 'weak',
        consequence:
          'Misreads the pivot: the attacker stole svc_ci_deploy credentials from build-runner-02 and used them from bastion-eu-01 to read prod-telemetry-bucket.',
      },
      {
        id: 'for-q3-d',
        label: 'Confirm the archive matches a standard nightly CI build artifact and stop timeline analysis.',
        scoreRatio: 0.0,
        qualityTier: 'dangerous',
        consequence:
          'Nightly CI jobs do not stage 4.8 GB hidden under `/var/tmp/.cache-sync` with manual `openssl enc`.',
      },
      {
        id: 'for-q3-e',
        label: 'Document the S3 reads by svc_ci_deploy and inspect /mnt/s3_stage directory listings while leaving build-runner-02 unexamined.',
        scoreRatio: 0.8,
        qualityTier: 'strong',
        consequence:
          'Establishes data impact accurately; tying it back to `/etc/gitlab-runner/config.toml` on build-runner-02 ensures no other secrets are missed.',
        setsFlags: ['for_scoped_exfil_data'],
      },
      {
        id: 'for-q3-f',
        label: 'Recover deleted temp files with photorec before examining cloud object-storage audit logs.',
        scoreRatio: 0.6,
        qualityTier: 'reasonable',
        consequence:
          'Carving local temp files can help, but cloud S3 access logs provide immediate authoritative proof of every accessed object.',
      },
    ],
  },
  {
    id: 'for-q4',
    role: 'forensics',
    order: 4,
    title: 'Measuring Exfiltration Volume & Impact Certainty',
    prompt:
      'Management asks whether all 4.8 GB of `telemetry_dump_q4.tar.gz.enc` actually left the network. What evidence answers this honestly?',
    evidence: [
      {
        label: 'Firewall NetFlow & Proxy Byte Counts (02:34–02:44 UTC)',
        type: 'network',
        content:
          'Flow 1 (02:34:10–02:39:48 UTC): bastion-eu-01 -> 198.51.100.77:443 | Bytes Out: 1,924,132,864 (~1.79 GB) | TCP FIN.\nFlow 2 (02:40:02–02:44:11 UTC): bastion-eu-01 -> 198.51.100.77:443 | Bytes Out: 412,614,400 (~393 MB) | RST (interrupted by containment/alert).',
      },
    ],
    dimensions: { evidenceIdentification: 0, decisionMaking: 5, technicalUnderstanding: 0, incidentResponse: 15, criticalThinking: 0 },
    choices: [
      {
        id: 'for-q4-a',
        label: 'Report that zero data left because Flow 2 ended with TCP RST.',
        scoreRatio: 0.0,
        qualityTier: 'dangerous',
        consequence:
          'Flow 1 completed cleanly with ~1.79 GB transferred outbound; claiming zero exfiltration misleads legal and leadership teams.',
      },
      {
        id: 'for-q4-b',
        label: 'Report that ~2.18 GB total outbound bytes were transferred to 198.51.100.77 before interruption, while the entire 4.8 GB dataset must be treated as staged/at-risk pending packet/chunk verification.',
        scoreRatio: 1.0,
        qualityTier: 'best',
        consequence:
          'Forensically rigorous and transparent: distinguishes measured NetFlow egress (~2.18 GB) from total staged volume (4.8 GB) without guessing.',
        setsFlags: ['for_accurate_impact'],
      },
      {
        id: 'for-q4-c',
        label: 'Report that all 4.8 GB definitely exfiltrated because the archive exists on disk.',
        scoreRatio: 0.6,
        qualityTier: 'reasonable',
        consequence:
          'Conservative, but ignores NetFlow byte counters showing the transfer was interrupted around ~2.18 GB.',
      },
      {
        id: 'for-q4-d',
        label: 'Estimate exfiltration by subtracting free disk space on bastion-eu-01.',
        scoreRatio: 0.2,
        qualityTier: 'poor',
        consequence:
          'Disk space measures local staging, not network egress.',
      },
      {
        id: 'for-q4-e',
        label: 'Report ~2.18 GB transferred via Flows 1 and 2 and correlate the 02:34–02:44 window with proxy TLS logs.',
        scoreRatio: 0.8,
        qualityTier: 'strong',
        consequence:
          'Accurate NetFlow accounting; clearly flagging the full 4.8 GB staged scope as potentially exposed ensures compliant breach notification assessment.',
        setsFlags: ['for_accurate_impact'],
      },
      {
        id: 'for-q4-f',
        label: 'Decrypt the NetFlow TLS payload using the server private key to read the customer names.',
        scoreRatio: 0.4,
        qualityTier: 'weak',
        consequence:
          'Modern TLS 1.3 with ECDHE forward secrecy cannot be passively decrypted with a server private key, and NetFlow lacks full packet payloads.',
      },
    ],
  },
  {
    id: 'for-q5',
    role: 'forensics',
    order: 5,
    title: 'Validating Absence of Persistence Before Recovery',
    prompt:
      'Before clearing bastion-eu-01 and build-runner-02 for rebuild or return to service, which forensic check best verifies no hidden persistence remains?',
    evidence: [
      {
        label: 'Post-Containment Host Checklist',
        type: 'context',
        content:
          'Both Linux VMs are isolated in quarantine VLAN. Engineering asks whether they can simply delete `.cache-sync`, reset passwords, and reconnect the existing VMs.',
      },
    ],
    dimensions: { evidenceIdentification: 0, decisionMaking: 5, technicalUnderstanding: 5, incidentResponse: 5, criticalThinking: 5 },
    choices: [
      {
        id: 'for-q5-a',
        label: 'Audit SSH `authorized_keys`, systemd units, cron/at jobs, SUID binaries, and runner configs—then recommend clean golden-image rebuilds over cleaning compromised root hosts in place.',
        scoreRatio: 1.0,
        qualityTier: 'best',
        consequence:
          'Best practice: root access was obtained (`USER=root`), so forensic persistence checks inform scope while golden-image rebuild guarantees eradication.',
        setsFlags: ['for_verified_eradication'],
      },
      {
        id: 'for-q5-b',
        label: 'Delete `.cache-sync` and run `ps aux` to confirm no `curl` process is running, then reconnect immediately.',
        scoreRatio: 0.0,
        qualityTier: 'dangerous',
        consequence:
          'Checking only active processes misses SSH keys, cron jobs, systemd timers, and modified PAM/binaries left by a root-level intruder.',
      },
      {
        id: 'for-q5-c',
        label: 'Check only `/etc/crontab` and `~/.ssh/authorized_keys` for d.haddad.',
        scoreRatio: 0.4,
        qualityTier: 'weak',
        consequence:
          'Attackers with root access commonly place keys in `/root/.ssh/authorized_keys` or create systemd service units outside `/etc/crontab`.',
      },
      {
        id: 'for-q5-d',
        label: 'Inspect all persistence mechanisms across systemd, cron, SSH keys, and kernel modules, and allow in-place reuse if none appear.',
        scoreRatio: 0.8,
        qualityTier: 'strong',
        consequence:
          'Thorough persistence sweep, though after verified root compromise, rebuilding from trusted immutable images is much safer than in-place reuse.',
      },
      {
        id: 'for-q5-e',
        label: 'Verify SHA-256 hashes of `/bin/ls` and `/usr/bin/ssh` and skip checking CI runner configurations.',
        scoreRatio: 0.2,
        qualityTier: 'poor',
        consequence:
          'Ignoring CI runner configs and scheduled tasks misses the primary persistence vectors in DevOps environments.',
      },
      {
        id: 'for-q5-f',
        label: 'Schedule a weekly vulnerability scan after reconnecting the hosts.',
        scoreRatio: 0.6,
        qualityTier: 'reasonable',
        consequence:
          'Vulnerability scanning finds missing patches, not attacker-planted SSH backdoors or rogue systemd services.',
      },
    ],
  },

  // =========================================================================
  // TEAM 3: INCIDENT RESPONSE ANALYST (5 Questions)
  // =========================================================================
  {
    id: 'ir-q1',
    role: 'incident-response',
    order: 1,
    title: 'Initial Triage & Containment Strategy',
    prompt:
      'SOC escalates an active off-hours data transfer from bastion-eu-01 to 198.51.100.77 alongside anomalous root sudo usage by d.haddad. What is your immediate containment move?',
    evidence: [
      {
        label: 'Escalation Ticket #IR-409 (02:45 UTC)',
        type: 'alert',
        content:
          'Confirmed unauthorized outbound HTTPS transfer from bastion-eu-01 (10.24.8.15) to unknown external IP 198.51.100.77. Note: Production European customer telemetry flows through separate gateway gw-eu-prod-01, NOT bastion-eu-01.',
      },
    ],
    dimensions: { evidenceIdentification: 15, decisionMaking: 0, technicalUnderstanding: 0, incidentResponse: 0, criticalThinking: 5 },
    choices: [
      {
        id: 'ir-q1-a',
        label: 'Shut down the entire European production gateway (gw-eu-prod-01) and bastion-eu-01 simultaneously.',
        scoreRatio: 0.0,
        qualityTier: 'dangerous',
        consequence:
          'Unnecessarily takes down healthy production customer pipelines while wiping volatile memory on bastion-eu-01.',
        setsFlags: ['ir_disrupted_prod'],
      },
      {
        id: 'ir-q1-b',
        label: 'Apply targeted network isolation to bastion-eu-01 (preserving host state), block 198.51.100.77 at the perimeter, and revoke active sessions for d.haddad.',
        scoreRatio: 1.0,
        qualityTier: 'best',
        consequence:
          'Surgical containment: halts active exfiltration and attacker session access while keeping gw-eu-prod-01 online and preserving bastion memory for forensics.',
        setsFlags: ['ir_surgical_containment', 'egress_blocked'],
      },
      {
        id: 'ir-q1-c',
        label: 'Send a Slack message to d.haddad asking if they are working late and wait until 08:00 UTC for a reply.',
        scoreRatio: 0.2,
        qualityTier: 'poor',
        consequence:
          'Waiting 5+ hours during active outbound gigabyte transfers allows complete exfiltration and further lateral movement.',
      },
      {
        id: 'ir-q1-d',
        label: 'Block 198.51.100.77 at the firewall only, without isolating bastion-eu-01 or revoking d.haddad sessions.',
        scoreRatio: 0.6,
        qualityTier: 'reasonable',
        consequence:
          'Stops the current destination IP temporarily, but the attacker still retains live SSO/SSH access and can pivot to a new IP.',
      },
      {
        id: 'ir-q1-e',
        label: 'Power off bastion-eu-01 via the cloud console right away and rotate d.haddad’s password.',
        scoreRatio: 0.4,
        qualityTier: 'weak',
        consequence:
          'Stops the host, but powering off destroys volatile memory evidence and rotating only the password may not invalidate active SAML cookies.',
      },
      {
        id: 'ir-q1-f',
        label: 'Isolate bastion-eu-01 on the host firewall and alert Forensics to snapshot memory/disk before further changes.',
        scoreRatio: 0.8,
        qualityTier: 'strong',
        consequence:
          'Great host-isolation and forensic coordination; adding immediate SSO session revocation closes the entry vector simultaneously.',
        setsFlags: ['ir_surgical_containment'],
      },
    ],
  },
  {
    id: 'ir-q2',
    role: 'incident-response',
    order: 2,
    title: 'Containing Credential & CI/CD Blast Radius',
    prompt:
      'Investigation confirms the intruder read `/etc/gitlab-runner/config.toml` on `build-runner-02` and used `svc_ci_deploy` to query `prod-telemetry-bucket`. Which containment sequence is most effective?',
    evidence: [
      {
        label: 'Cloud IAM & Secret Inventory',
        type: 'context',
        content:
          'svc_ci_deploy holds a static access key with Read/List permissions on prod-telemetry-bucket and Write permissions on staging-artifacts. 14 active CI pipelines use svc_ci_deploy during European business hours.',
      },
    ],
    conditionalNotes: [
      {
        requiredFlag: 'ir_surgical_containment',
        label: 'Preserved Telemetry Advantage',
        content:
          'Because bastion-eu-01 was isolated rather than powered off, IAM session correlation immediately pinpointed svc_ci_deploy and build-runner-02.',
      },
    ],
    dimensions: { evidenceIdentification: 5, decisionMaking: 15, technicalUnderstanding: 0, incidentResponse: 0, criticalThinking: 0 },
    choices: [
      {
        id: 'ir-q2-a',
        label: 'Revoke svc_ci_deploy static keys, isolate build-runner-02, audit all other secrets stored on build-runner-02, and issue scoped replacement credentials for authorized pipelines.',
        scoreRatio: 1.0,
        qualityTier: 'best',
        consequence:
          'Comprehensive blast-radius containment: stops unauthorized bucket access, isolates the compromised runner, and rotates every exposed secret cleanly.',
        setsFlags: ['ir_contained_cicd'],
      },
      {
        id: 'ir-q2-b',
        label: 'Leave svc_ci_deploy active until Friday’s maintenance window so CI pipelines do not fail.',
        scoreRatio: 0.0,
        qualityTier: 'dangerous',
        consequence:
          'Leaving known-compromised cloud credentials active guarantees continued unauthorized access to production telemetry.',
      },
      {
        id: 'ir-q2-c',
        label: 'Delete `prod-telemetry-bucket` entirely to deny the attacker any further data.',
        scoreRatio: 0.2,
        qualityTier: 'poor',
        consequence:
          'Deleting production storage destroys business data and forensic state instead of simply revoking the compromised IAM key.',
      },
      {
        id: 'ir-q2-d',
        label: 'Rotate svc_ci_deploy’s key in IAM without inspecting build-runner-02 or checking other runner secrets.',
        scoreRatio: 0.6,
        qualityTier: 'reasonable',
        consequence:
          'Stops svc_ci_deploy misuse, but if the attacker still has access to build-runner-02 or other tokens in `config.toml`, they will steal the new or neighboring keys.',
      },
      {
        id: 'ir-q2-e',
        label: 'Revoke svc_ci_deploy keys and quarantine build-runner-02, scheduling an audit of sibling runners next.',
        scoreRatio: 0.8,
        qualityTier: 'strong',
        consequence:
          'Strong containment; explicitly enumerating all other secrets on build-runner-02 ensures complete credential hygiene.',
        setsFlags: ['ir_contained_cicd'],
      },
      {
        id: 'ir-q2-f',
        label: 'Change the bucket ACL to private while keeping the existing svc_ci_deploy key active.',
        scoreRatio: 0.4,
        qualityTier: 'weak',
        consequence:
          'An authenticated IAM principal retains access regardless of public-ACL settings; the compromised key itself must be revoked.',
      },
    ],
  },
  {
    id: 'ir-q3',
    role: 'incident-response',
    order: 3,
    title: 'Handling SAML Session Lifetime Vulnerability',
    prompt:
      'You learn the attacker bypassed MFA using a 14-day SAML session cookie stolen via AiTM phishing. What identity remediation must occur immediately across the organization?',
    evidence: [
      {
        label: 'Identity Provider Policy Check',
        type: 'log',
        content:
          'Current SSO Policy: Session Cookie Lifetime = 14 days | Bound to IP = FALSE | Hardware FIDO2 = Optional (only enforced for initial login, not high-risk actions).',
      },
    ],
    dimensions: { evidenceIdentification: 5, decisionMaking: 0, technicalUnderstanding: 15, incidentResponse: 0, criticalThinking: 0 },
    choices: [
      {
        id: 'ir-q3-a',
        label: 'Reset only d.haddad’s Windows password without revoking active SSO refresh/session tokens.',
        scoreRatio: 0.2,
        qualityTier: 'poor',
        consequence:
          'Password resets alone frequently leave active SAML/OAuth session cookies valid until expiration.',
      },
      {
        id: 'ir-q3-b',
        label: 'Revoke all active SSO sessions for d.haddad and privileged DevOps roles, shorten session lifetimes, and enforce phishing-resistant MFA (FIDO2/WebAuthn) for administrative access.',
        scoreRatio: 1.0,
        qualityTier: 'best',
        consequence:
          'Directly neutralizes stolen session tokens across privileged accounts and closes the AiTM/session-replay architectural gap.',
        setsFlags: ['ir_hardened_identity'],
      },
      {
        id: 'ir-q3-c',
        label: 'Disable SSO entirely across the company for 72 hours.',
        scoreRatio: 0.4,
        qualityTier: 'weak',
        consequence:
          'Causes severe company-wide operational outage when targeted session revocation and policy hardening achieve containment cleanly.',
      },
      {
        id: 'ir-q3-d',
        label: 'Enable SMS one-time codes as the mandatory replacement for authenticator apps.',
        scoreRatio: 0.0,
        qualityTier: 'dangerous',
        consequence:
          'Downgrading to SMS weakens authentication against both SIM-swapping and AiTM proxies.',
      },
      {
        id: 'ir-q3-e',
        label: 'Revoke d.haddad’s active SSO sessions and force re-authentication for all DevOps engineers, flagging FIDO2 rollout for Phase 2.',
        scoreRatio: 0.8,
        qualityTier: 'strong',
        consequence:
          'Effective immediate containment for DevOps tokens; shortening the 14-day cookie lifetime right away reduces exposure before full FIDO2 rollout.',
        setsFlags: ['ir_hardened_identity'],
      },
      {
        id: 'ir-q3-f',
        label: 'Send a mandatory phishing-awareness quiz to d.haddad before unlocking their account.',
        scoreRatio: 0.6,
        qualityTier: 'reasonable',
        consequence:
          'Training helps long term, but fails to revoke active session cookies or address the 14-day token policy.',
      },
    ],
  },
  {
    id: 'ir-q4',
    role: 'incident-response',
    order: 4,
    title: 'Stakeholder Communication & Escalation',
    prompt:
      'Forensics reports ~2.18 GB outbound transfer from a bucket holding European customer telemetry. Who must you notify now, and with what framing?',
    evidence: [
      {
        label: 'Legal & Compliance Context',
        type: 'context',
        content:
          'prod-telemetry-bucket contains equipment diagnostics plus customer contact/account metadata subject to contractual SLAs and GDPR 72-hour notification assessment windows.',
      },
    ],
    dimensions: { evidenceIdentification: 0, decisionMaking: 5, technicalUnderstanding: 0, incidentResponse: 15, criticalThinking: 0 },
    choices: [
      {
        id: 'ir-q4-a',
        label: 'Brief CISO, Legal/DPO, and Executive Incident Lead immediately with verified facts (~2.18 GB egress observed, 4.8 GB staged, exact bucket scope under review) to start regulatory/customer impact assessment.',
        scoreRatio: 1.0,
        qualityTier: 'best',
        consequence:
          'Responsible incident governance: activates Legal/DPO within statutory assessment clocks using accurate, uninflated technical facts.',
        setsFlags: ['ir_proper_governance'],
      },
      {
        id: 'ir-q4-b',
        label: 'Hide the exfiltration metrics from Legal until recovery is 100% finished next week.',
        scoreRatio: 0.0,
        qualityTier: 'dangerous',
        consequence:
          'Withholding confirmed exfiltration indicators jeopardizes legal compliance (e.g., GDPR 72-hour clock) and executive trust.',
      },
      {
        id: 'ir-q4-c',
        label: 'Email all Aurelia Dynamics customers immediately saying all company databases were stolen.',
        scoreRatio: 0.2,
        qualityTier: 'poor',
        consequence:
          'Unverified mass panic based on inaccurate scope ("all databases") causes severe reputational and legal harm.',
      },
      {
        id: 'ir-q4-d',
        label: 'Notify the IT Helpdesk manager only and ask them to draft a customer FAQ.',
        scoreRatio: 0.4,
        qualityTier: 'weak',
        consequence:
          'Under-escalates a confirmed data-staging/egress incident that requires Legal/DPO and executive oversight.',
      },
      {
        id: 'ir-q4-e',
        label: 'Notify Legal and CISO with a summary of the containment actions and promise exact data volume numbers once forensics completes final checks.',
        scoreRatio: 0.8,
        qualityTier: 'strong',
        consequence:
          'Good timely escalation to Legal/CISO; including the already-observed 2.18 GB / 4.8 GB bounds helps them assess urgency accurately.',
        setsFlags: ['ir_proper_governance'],
      },
      {
        id: 'ir-q4-f',
        label: 'Post an unreviewed technical incident summary on the public status page.',
        scoreRatio: 0.6,
        qualityTier: 'reasonable',
        consequence:
          'Transparency is valuable once verified, but publishing raw technical details without Legal/Comms review risks disclosing active gaps.',
      },
    ],
  },
  {
    id: 'ir-q5',
    role: 'incident-response',
    order: 5,
    title: 'Eradication, Recovery & Lessons Learned',
    prompt:
      'Which recovery plan safely restores operations without reintroducing the breach?',
    evidence: [
      {
        label: 'Recovery Readiness Summary',
        type: 'context',
        content:
          'bastion-eu-01 and build-runner-02 had confirmed root escalation and local log truncation. Engineering needs CI deployments restored safely.',
      },
    ],
    dimensions: { evidenceIdentification: 0, decisionMaking: 5, technicalUnderstanding: 5, incidentResponse: 5, criticalThinking: 5 },
    choices: [
      {
        id: 'ir-q5-a',
        label: 'Rebuild bastion-eu-01 and build-runner-02 from verified golden images, migrate CI/CD to short-lived OIDC workload identities, enforce egress allowlisting + DNS controls, and conduct a blameless post-incident review.',
        scoreRatio: 1.0,
        qualityTier: 'best',
        consequence:
          'Gold-standard eradication and recovery: eliminates persistence via rebuilds, replaces static secrets with OIDC, restricts egress, and institutionalizes lessons learned.',
        setsFlags: ['ir_clean_recovery'],
      },
      {
        id: 'ir-q5-b',
        label: 'Unplug the quarantine firewall rule on bastion-eu-01 once CPU usage drops to normal.',
        scoreRatio: 0.0,
        qualityTier: 'dangerous',
        consequence:
          'Reconnecting a root-compromised host without rebuilding or rotating runner secrets invites immediate re-compromise.',
      },
      {
        id: 'ir-q5-c',
        label: 'Rebuild bastion-eu-01, restore build-runner-02 from last night’s backup (taken at 02:30 UTC), and reuse old runner tokens.',
        scoreRatio: 0.2,
        qualityTier: 'poor',
        consequence:
          'A 02:30 UTC backup was captured mid-intrusion! Restoring it reintroduces attacker access.',
      },
      {
        id: 'ir-q5-d',
        label: 'Rebuild both hosts from clean images and rotate static keys into an encrypted `.env` file on the runner.',
        scoreRatio: 0.8,
        qualityTier: 'strong',
        consequence:
          'Strong eradication via clean rebuilds; migrating to short-lived OIDC/vaulted secrets rather than static `.env` files further reduces blast radius.',
      },
      {
        id: 'ir-q5-e',
        label: 'Reinstall `sshd` on both hosts and add an IDS alert for `truncate`.',
        scoreRatio: 0.4,
        qualityTier: 'weak',
        consequence:
          'Partial patching and a single signature rule do not guarantee a clean root host or secure CI/CD secrets.',
      },
      {
        id: 'ir-q5-f',
        label: 'Keep both hosts offline permanently and ask developers to deploy manually from personal laptops.',
        scoreRatio: 0.6,
        qualityTier: 'reasonable',
        consequence:
          'Deploying production code from unmanaged laptops introduces greater supply-chain risk than a properly rebuilt, hardened CI runner.',
      },
    ],
  },

  // =========================================================================
  // TEAM 4: SECURITY OPERATIONS CENTER (SOC) ANALYST (5 Questions)
  // =========================================================================
  {
    id: 'soc-q1',
    role: 'soc',
    order: 1,
    title: 'Initial SIEM Alert Triage (Signal vs. Noise)',
    prompt:
      'At 02:44 UTC, the SIEM queue shows four simultaneous alerts. Which alert cluster represents the highest-priority true-positive intrusion signal to investigate first?',
    evidence: [
      {
        label: 'Active SIEM Queue (02:44 UTC)',
        type: 'alert',
        content:
          '[A1 - High] bastion-eu-01: Outbound TLS 1.79 GB to newly observed domain cdn-metrics-sync[.]example + EDR child proc `tar -> openssl -> curl`.\n[A2 - Medium] marketing-web-01: 42 failed SSH password attempts from random internet scanner.\n[A3 - Low] office-printer-04: Expired self-signed TLS cert on internal admin page.\n[A4 - Medium] corp-vpn: Failed MFA push by user a.karim (Berlin), followed 2 min later by approved push from same Berlin IP.',
      },
    ],
    dimensions: { evidenceIdentification: 15, decisionMaking: 0, technicalUnderstanding: 0, incidentResponse: 0, criticalThinking: 5 },
    choices: [
      {
        id: 'soc-q1-a',
        label: 'Investigate A2 first because 42 failed SSH attempts represent the highest raw event count.',
        scoreRatio: 0.4,
        qualityTier: 'weak',
        consequence:
          'Failed external SSH scans on an internet-facing host are high-noise background chatter; chasing count over impact delays real breach detection.',
      },
      {
        id: 'soc-q1-b',
        label: 'Prioritize A1 immediately: correlate the outbound transfer + `tar -> openssl -> curl` chain with recent auth/sudo events on bastion-eu-01.',
        scoreRatio: 1.0,
        qualityTier: 'best',
        consequence:
          'Sharp SOC triage: recognizes multi-signal archive-encrypt-exfiltrate behavior to an unknown domain as a critical true positive.',
        setsFlags: ['soc_prioritized_a1'],
      },
      {
        id: 'soc-q1-c',
        label: 'Suppress A1 as a false positive because outbound port 443 is permitted on Linux servers.',
        scoreRatio: 0.0,
        qualityTier: 'dangerous',
        consequence:
          'Closing an active exfiltration chain (`tar -> openssl -> curl`) just because port 443 is allowed misses the breach entirely.',
      },
      {
        id: 'soc-q1-d',
        label: 'Work A3 first so internal certificate compliance stays green before shift handover.',
        scoreRatio: 0.2,
        qualityTier: 'poor',
        consequence:
          'Routine printer cert hygiene is low-impact maintenance and should never precede an active egress anomaly.',
      },
      {
        id: 'soc-q1-e',
        label: 'Investigate A1 and A4 together, assuming the failed MFA in Berlin is tied to the bastion transfer.',
        scoreRatio: 0.6,
        qualityTier: 'reasonable',
        consequence:
          'Good instinct to check A1, though A4 is consistent with a normal user mistapping and retrying from the same Berlin IP rather than the bastion incident.',
      },
      {
        id: 'soc-q1-f',
        label: 'Escalate A1 right away to Tier 2/IR while keeping A2–A4 in queue, though without checking upstream auth logs first.',
        scoreRatio: 0.8,
        qualityTier: 'strong',
        consequence:
          'Fast prioritization of A1; spending 60 seconds correlating upstream auth logs provides vital context in the escalation ticket.',
        setsFlags: ['soc_prioritized_a1'],
      },
    ],
  },
  {
    id: 'soc-q2',
    role: 'soc',
    order: 2,
    title: 'Correlating Identity, Host, and Cloud Telemetry',
    prompt:
      'Pivoting from A1 across SIEM indexes reveals related events on SSO, bastion-eu-01, and prod-telemetry-bucket. What is the single most critical correlation finding?',
    evidence: [
      {
        label: 'Cross-Index SIEM Pivot (01:42–02:35 UTC)',
        type: 'log',
        content:
          '01:42 UTC SSO: d.haddad session cookie reused from 198.51.100.42 (AS209854).\n01:44 UTC SSH: d.haddad logged into bastion-eu-01 from 198.51.100.42.\n02:05 UTC sudo: d.haddad -> root on bastion-eu-01 -> SSH to build-runner-02.\n02:18 UTC CloudTrail: svc_ci_deploy GetObject burst (4,120 files) from bastion-eu-01 IP.',
      },
    ],
    conditionalNotes: [
      {
        requiredFlag: 'soc_prioritized_a1',
        label: 'Rapid Pivot Bonus',
        content:
          'Early triage of A1 preserved live SIEM query window before log-rotation rollups, surfacing the exact 01:42 UTC SSO cookie-reuse origin.',
      },
    ],
    dimensions: { evidenceIdentification: 5, decisionMaking: 0, technicalUnderstanding: 15, incidentResponse: 0, criticalThinking: 0 },
    choices: [
      {
        id: 'soc-q2-a',
        label: 'A single external actor hijacked d.haddad’s SSO session, pivoted through bastion-eu-01 and build-runner-02, and leveraged svc_ci_deploy to harvest prod-telemetry-bucket.',
        scoreRatio: 1.0,
        qualityTier: 'best',
        consequence:
          'Accurate end-to-end correlation connecting identity entry, lateral movement, service-account abuse, and staging.',
        setsFlags: ['soc_correlated_chain'],
      },
      {
        id: 'soc-q2-b',
        label: 'Two unrelated incidents occurred: an SSH user logged in normally and CI/CD ran a scheduled telemetry backup.',
        scoreRatio: 0.2,
        qualityTier: 'poor',
        consequence:
          'A regular CI/CD backup runs from build-runner-02, not via manual `aws-cli` bursts from bastion-eu-01 at 02:18 UTC.',
      },
      {
        id: 'soc-q2-c',
        label: 'The root cause is a compromised S3 bucket public policy allowing anonymous internet downloads.',
        scoreRatio: 0.0,
        qualityTier: 'dangerous',
        consequence:
          'Logs explicitly show authenticated requests by `svc_ci_deploy` originating from bastion-eu-01’s internal IP.',
      },
      {
        id: 'soc-q2-d',
        label: 'd.haddad’s SSH key was stolen, so SSO and CloudTrail logs do not need to be included in the incident scope.',
        scoreRatio: 0.4,
        qualityTier: 'weak',
        consequence:
          'Omitting SSO and CloudTrail leaves both the initial SAML cookie-theft entry vector and the cloud data impact uncontained.',
      },
      {
        id: 'soc-q2-e',
        label: 'Connect the bastion-eu-01 SSH login and svc_ci_deploy bucket reads as a unified intrusion requiring joint IR + Cloud containment.',
        scoreRatio: 0.8,
        qualityTier: 'strong',
        consequence:
          'Captures the core pivot and cloud impact; including the 01:42 UTC SSO session reuse completes the full kill chain.',
        setsFlags: ['soc_correlated_chain'],
      },
      {
        id: 'soc-q2-f',
        label: 'Wait for a malware hash match from EDR before linking the SSH and S3 events.',
        scoreRatio: 0.6,
        qualityTier: 'reasonable',
        consequence:
          'Living-off-the-land intrusions (`ssh`, `aws-cli`, `tar`, `openssl`, `curl`) rarely drop traditional malware hashes.',
      },
    ],
  },
  {
    id: 'soc-q3',
    role: 'soc',
    order: 3,
    title: 'Alert Verification & Detecting Evasion',
    prompt:
      'While monitoring bastion-eu-01, local auth logs stop updating while remote DNS telemetry shows repeated HTTPS POSTs to `1.1.1.1`/`dns.example`. What does this indicate?',
    evidence: [
      {
        label: 'EDR & DNS Sensor Feed (02:41 UTC)',
        type: 'network',
        content:
          'EDR Process Alert: bash executed `truncate -s 0 /var/log/auth.log`.\nNetwork Sensor: Host bypassed internal corporate DNS (10.24.0.10:53) and sent encrypted DoH queries to external resolver.',
      },
    ],
    dimensions: { evidenceIdentification: 5, decisionMaking: 15, technicalUnderstanding: 0, incidentResponse: 0, criticalThinking: 0 },
    choices: [
      {
        id: 'soc-q3-a',
        label: 'Active defense evasion (log clearing + DoH DNS bypass) confirming live adversary hands-on-keyboard activity—escalate to Severity-1 immediately.',
        scoreRatio: 1.0,
        qualityTier: 'best',
        consequence:
          'Correct SOC judgment: `truncate` + external DoH proves deliberate evasion and active intrusion, justifying immediate Severity-1 escalation.',
        setsFlags: ['soc_escalated_sev1'],
      },
      {
        id: 'soc-q3-b',
        label: 'The EDR agent crashed and stopped forwarding logs cleanly.',
        scoreRatio: 0.2,
        qualityTier: 'poor',
        consequence:
          'The EDR agent explicitly alerted on `truncate -s 0 /var/log/auth.log`—it did not crash.',
      },
      {
        id: 'soc-q3-c',
        label: 'Linux automatically switches to external DoH when `/var/log/auth.log` is rotated.',
        scoreRatio: 0.0,
        qualityTier: 'dangerous',
        consequence:
          'Completely false; external DoH connections paired with log truncation are classic attacker evasion behavior.',
      },
      {
        id: 'soc-q3-d',
        label: 'Create a SIEM exclusion rule so `truncate` alerts do not page the on-call team.',
        scoreRatio: 0.4,
        qualityTier: 'weak',
        consequence:
          'Suppressing log-tampering detections blinds the SOC to anti-forensic activity.',
      },
      {
        id: 'soc-q3-e',
        label: 'Flag the host for Tier-2 review and begin blocking external DoH endpoints across the subnet.',
        scoreRatio: 0.8,
        qualityTier: 'strong',
        consequence:
          'Very good response; triggering an immediate Severity-1 IR escalation ensures simultaneous identity and host containment.',
        setsFlags: ['soc_escalated_sev1'],
      },
      {
        id: 'soc-q3-f',
        label: 'Check if any user ran `nslookup` earlier in the day before deciding whether to escalate.',
        scoreRatio: 0.6,
        qualityTier: 'reasonable',
        consequence:
          'Extra context is nice, but active `truncate` of auth logs already crosses the Severity-1 escalation threshold.',
      },
    ],
  },
  {
    id: 'soc-q4',
    role: 'soc',
    order: 4,
    title: 'Scoping Additional Compromised Assets',
    prompt:
      'Before closing the initial hunt, you search across all Aurelia Dynamics endpoints and identity logs for the attacker’s indicators. Which hunting query yields the highest assurance?',
    evidence: [
      {
        label: 'Available Hunting Telemetry',
        type: 'log',
        content:
          'Known IOCs & Behaviors: IP 198.51.100.42 & 198.51.100.77, domain cdn-metrics-sync[.]example, SAML session reuse from AS209854, `truncate -s 0`, `tar -> openssl -> curl`, and `svc_ci_deploy` CloudTrail API calls.',
      },
    ],
    dimensions: { evidenceIdentification: 0, decisionMaking: 5, technicalUnderstanding: 0, incidentResponse: 15, criticalThinking: 0 },
    choices: [
      {
        id: 'soc-q4-a',
        label: 'Search only for the exact filename `telemetry_dump_q4.tar.gz.enc` across Windows laptops.',
        scoreRatio: 0.2,
        qualityTier: 'poor',
        consequence:
          'Focusing only on one mutable Linux archive filename across Windows laptops misses every behavioral TTP and network indicator.',
      },
      {
        id: 'soc-q4-b',
        label: 'Hunt across 30 days for AS209854 logins, SAML cookie reuse anomalies, `svc_ci_deploy` / sibling CI token anomalies, DoH bypasses, and `truncate` / archive-encrypt process chains.',
        scoreRatio: 1.0,
        qualityTier: 'best',
        consequence:
          'Pyramid-of-Pain aligned hunt: combines network IOCs with durable behavioral TTPs across identity, endpoint, and cloud.',
        setsFlags: ['soc_thorough_hunt'],
      },
      {
        id: 'soc-q4-c',
        label: 'Check whether 198.51.100.77 appears in yesterday’s firewall blocks and skip historical logs.',
        scoreRatio: 0.4,
        qualityTier: 'weak',
        consequence:
          'Checking only yesterday’s blocks misses earlier reconnaissance or other hosts contacting the same ASN.',
      },
      {
        id: 'soc-q4-d',
        label: 'Assume only bastion-eu-01 was affected because no other host generated an A1 alert.',
        scoreRatio: 0.0,
        qualityTier: 'dangerous',
        consequence:
          'Absence of an identical threshold alert does not prove absence of compromise—especially since build-runner-02 was already accessed.',
      },
      {
        id: 'soc-q4-e',
        label: 'Query all firewall/proxy logs for AS209854 and cdn-metrics-sync[.]example plus all CloudTrail activity for svc_ci_deploy.',
        scoreRatio: 0.8,
        qualityTier: 'strong',
        consequence:
          'Strong IOC and cloud hunt; adding behavioral hunts for SAML session anomalies and `truncate` catches any rotated attacker infrastructure.',
        setsFlags: ['soc_thorough_hunt'],
      },
      {
        id: 'soc-q4-f',
        label: 'Run a port scan across all internal servers to see if port 443 is open.',
        scoreRatio: 0.6,
        qualityTier: 'reasonable',
        consequence:
          'Outbound 443 is a client-side egress behavior, not an inbound listening service on internal servers.',
      },
    ],
  },
  {
    id: 'soc-q5',
    role: 'soc',
    order: 5,
    title: 'Detection Engineering & Durable SOC Improvements',
    prompt:
      'Post-incident, which set of new SIEM/EDR detection rules most effectively prevents a repeat of "The Silent Breach"?',
    evidence: [
      {
        label: 'Detection Gap Review',
        type: 'context',
        content:
          'Gap 1: AiTM/cookie replay from new ASN without MFA went unalerted for 62 minutes.\nGap 2: `svc_ci_deploy` ran from bastion-eu-01 instead of build-runner-02.\nGap 3: External DoH + local log truncation occurred prior to containment.',
      },
    ],
    dimensions: { evidenceIdentification: 0, decisionMaking: 5, technicalUnderstanding: 5, incidentResponse: 5, criticalThinking: 5 },
    choices: [
      {
        id: 'soc-q5-a',
        label: 'Create detections for impossible/anomalous ASN session-cookie reuse, CI service-principal calls from non-runner IPs, local log truncation (`truncate`/log clearing), and unauthorized external DoH egress.',
        scoreRatio: 1.0,
        qualityTier: 'best',
        consequence:
          'Addresses all three observed detection gaps with high-signal, behavior-based rules resilient to simple IP or filename changes.',
        setsFlags: ['soc_durable_detections'],
      },
      {
        id: 'soc-q5-b',
        label: 'Alert solely on the exact IP `198.51.100.77` and exact filename `telemetry_dump_q4.tar.gz.enc`.',
        scoreRatio: 0.2,
        qualityTier: 'poor',
        consequence:
          'Trivially bypassed on the next intrusion simply by renting a different IP or renaming the archive.',
      },
      {
        id: 'soc-q5-c',
        label: 'Turn off SIEM alerts between 00:00 and 06:00 UTC to avoid alert fatigue.',
        scoreRatio: 0.0,
        qualityTier: 'dangerous',
        consequence:
          'Disabling overnight monitoring hands attackers an unmonitored operating window.',
      },
      {
        id: 'soc-q5-d',
        label: 'Alert on any `sudo` command used by any DevOps engineer.',
        scoreRatio: 0.4,
        qualityTier: 'weak',
        consequence:
          'Normal DevOps administration generates thousands of legitimate `sudo` events, causing massive alert fatigue.',
      },
      {
        id: 'soc-q5-e',
        label: 'Deploy alerts for log truncation and `svc_ci_deploy` source-IP anomalies, while leaving SSO session alerts to the identity team.',
        scoreRatio: 0.8,
        qualityTier: 'strong',
        consequence:
          'Strong host and cloud rules; integrating identity session telemetry directly into SOC SIEM closes the earliest detection gap.',
      },
      {
        id: 'soc-q5-f',
        label: 'Increase the outbound transfer alert threshold from 1 GB to 10 GB to reduce false positives.',
        scoreRatio: 0.6,
        qualityTier: 'reasonable',
        consequence:
          'Raising the threshold to 10 GB would have completely missed the 1.79 GB exfiltration flow in this breach.',
      },
    ],
  },
];

export interface DimensionBreakdown {
  evidenceIdentification: number; // out of 25
  decisionMaking: number;         // out of 25
  technicalUnderstanding: number; // out of 20
  incidentResponse: number;       // out of 20
  criticalThinking: number;       // out of 10
}

export interface ParticipantEvaluation {
  totalScore: number; // out of 100
  performanceLevel: 'Exemplary Lead' | 'Proficient Analyst' | 'Developing Responder' | 'Needs Guided Review';
  dimensions: DimensionBreakdown;
  strongestDecision: string;
  missedOpportunity: string;
  summary: string;
  recommendedLinks: { label: string; path: string }[];
}

export function getQuestionsForRole(role: OzRoleId): OzQuestionInternal[] {
  return OZ_QUESTIONS.filter((q) => q.role === role).sort((a, b) => a.order - b.order);
}

export function getPublicQuestionView(
  question: OzQuestionInternal,
  participantFlags: string[]
) {
  const activeNotes = (question.conditionalNotes || []).filter((n) =>
    participantFlags.includes(n.requiredFlag)
  );
  return {
    id: question.id,
    role: question.role,
    order: question.order,
    title: question.title,
    prompt: question.prompt,
    evidence: question.evidence,
    conditionalNotes: activeNotes.map(({ label, content }) => ({ label, content })),
    choices: question.choices.map((c) => ({
      id: c.id,
      label: c.label,
    })),
  };
}

export function computeParticipantEvaluation(
  role: OzRoleId,
  answers: Array<{ questionId: string; choiceId: string; scoreEarned: number }>
): ParticipantEvaluation {
  const roleQuestions = getQuestionsForRole(role);
  const dims: DimensionBreakdown = {
    evidenceIdentification: 0,
    decisionMaking: 0,
    technicalUnderstanding: 0,
    incidentResponse: 0,
    criticalThinking: 0,
  };

  let bestChoiceRecord: { ratio: number; title: string; label: string } | null = null;
  let worstChoiceRecord: { ratio: number; title: string; consequence: string } | null = null;

  for (const ans of answers) {
    const q = roleQuestions.find((item) => item.id === ans.questionId);
    if (!q) continue;
    const choice = q.choices.find((c) => c.id === ans.choiceId);
    if (!choice) continue;

    dims.evidenceIdentification += Math.round(q.dimensions.evidenceIdentification * choice.scoreRatio * 10) / 10;
    dims.decisionMaking += Math.round(q.dimensions.decisionMaking * choice.scoreRatio * 10) / 10;
    dims.technicalUnderstanding += Math.round(q.dimensions.technicalUnderstanding * choice.scoreRatio * 10) / 10;
    dims.incidentResponse += Math.round(q.dimensions.incidentResponse * choice.scoreRatio * 10) / 10;
    dims.criticalThinking += Math.round(q.dimensions.criticalThinking * choice.scoreRatio * 10) / 10;

    if (!bestChoiceRecord || choice.scoreRatio > bestChoiceRecord.ratio) {
      bestChoiceRecord = { ratio: choice.scoreRatio, title: q.title, label: choice.label };
    }
    if (!worstChoiceRecord || choice.scoreRatio < worstChoiceRecord.ratio) {
      worstChoiceRecord = { ratio: choice.scoreRatio, title: q.title, consequence: choice.consequence };
    }
  }

  // Round dimensions cleanly to integers summing to totalScore
  const roundedDims: DimensionBreakdown = {
    evidenceIdentification: Math.min(25, Math.round(dims.evidenceIdentification)),
    decisionMaking: Math.min(25, Math.round(dims.decisionMaking)),
    technicalUnderstanding: Math.min(20, Math.round(dims.technicalUnderstanding)),
    incidentResponse: Math.min(20, Math.round(dims.incidentResponse)),
    criticalThinking: Math.min(10, Math.round(dims.criticalThinking)),
  };

  const totalScore = Math.min(
    100,
    Math.round(answers.reduce((acc, a) => acc + a.scoreEarned, 0))
  );

  let performanceLevel: ParticipantEvaluation['performanceLevel'] = 'Needs Guided Review';
  if (totalScore >= 85) performanceLevel = 'Exemplary Lead';
  else if (totalScore >= 70) performanceLevel = 'Proficient Analyst';
  else if (totalScore >= 50) performanceLevel = 'Developing Responder';

  const strongestDecision = bestChoiceRecord
    ? `${bestChoiceRecord.title}: "${bestChoiceRecord.label}"`
    : 'Completed investigation steps.';

  const missedOpportunity =
    worstChoiceRecord && worstChoiceRecord.ratio < 1.0
      ? `${worstChoiceRecord.title} — ${worstChoiceRecord.consequence}`
      : 'None — you consistently chose the highest-value professional action across every stage.';

  const summaryByLevel: Record<ParticipantEvaluation['performanceLevel'], string> = {
    'Exemplary Lead':
      'You consistently prioritized high-signal evidence, preserved forensic integrity, and balanced rapid containment with operational continuity.',
    'Proficient Analyst':
      'You demonstrated strong investigative instincts and solid defensive judgment, with minor opportunities to sharpen escalation timing or root-cause scope.',
    'Developing Responder':
      'You identified key threats in the scenario, though several choices either missed upstream identity/log evidence or introduced avoidable operational risk.',
    'Needs Guided Review':
      'Review the incident timeline and defensive trade-offs carefully—focus on preserving volatile evidence, verifying identity scope, and avoiding premature disruption.',
  };

  const roleRecommendations: Record<OzRoleId, { label: string; path: string }[]> = {
    'threat-intel': [
      { label: 'Lesson: Threat Intelligence & TTP Mapping', path: '/education/threat-intelligence' },
      { label: 'Cyber Lab: Phishing Detection Lab', path: '/lab/phishing' },
    ],
    forensics: [
      { label: 'Lesson: Digital Forensics Fundamentals', path: '/education/digital-forensics' },
      { label: 'Cyber Lab: Digital Forensics Investigation', path: '/lab/forensics' },
    ],
    'incident-response': [
      { label: 'Lesson: Incident Response Lifecycle', path: '/education/incident-response' },
      { label: 'Cyber Lab: Incident Response Simulator', path: '/lab/incident-response' },
    ],
    soc: [
      { label: 'Lesson: Security Monitoring & SIEM Logging', path: '/education/security-monitoring' },
      { label: 'Cyber Lab: Network Security Simulator', path: '/lab/network' },
    ],
  };

  return {
    totalScore,
    performanceLevel,
    dimensions: roundedDims,
    strongestDecision,
    missedOpportunity,
    summary: summaryByLevel[performanceLevel],
    recommendedLinks: roleRecommendations[role],
  };
}

export function computeSharedCaseOutcome(params: {
  teamStats: Record<OzRoleId, { count: number; completedCount: number; averageScore: number }>;
  allFlags: string[];
}) {
  const activeRoles = (Object.keys(params.teamStats) as OzRoleId[]).filter(
    (r) => params.teamStats[r].count > 0
  );
  const missingRoles = (Object.keys(params.teamStats) as OzRoleId[]).filter(
    (r) => params.teamStats[r].count === 0
  );

  const avgScores = activeRoles.map((r) => params.teamStats[r].averageScore);
  const overallTeamAverage =
    avgScores.length > 0 ? Math.round(avgScores.reduce((a, b) => a + b, 0) / avgScores.length) : 0;

  const hasContamination = params.allFlags.includes('for_evidence_contaminated');
  const hasProdDisruption = params.allFlags.includes('ir_disrupted_prod');
  const preservedEvidence = params.allFlags.includes('for_evidence_preserved');
  const containedCicd = params.allFlags.includes('ir_contained_cicd');
  const hardenedIdentity = params.allFlags.includes('ir_hardened_identity');

  let outcomeGrade: 'Decisive Containment' | 'Effective Recovery with Gaps' | 'Partial Containment' =
    'Partial Containment';

  if (overallTeamAverage >= 78 && !hasContamination && !hasProdDisruption) {
    outcomeGrade = 'Decisive Containment';
  } else if (overallTeamAverage >= 58) {
    outcomeGrade = 'Effective Recovery with Gaps';
  }

  const narrativeParts: string[] = [];
  if (outcomeGrade === 'Decisive Containment') {
    narrativeParts.push(
      'Joint team coordination swiftly contained the Silent Breach at Aurelia Dynamics. Egress to 198.51.100.77 was severed, volatile forensic evidence on bastion-eu-01 remained intact, compromised SAML and svc_ci_deploy credentials were revoked, and European production pipelines stayed online.'
    );
  } else if (outcomeGrade === 'Effective Recovery with Gaps') {
    narrativeParts.push(
      'The joint response halted the active exfiltration and identified the stolen DevOps session path, though delays or trade-offs left temporary visibility gaps during containment.'
    );
  } else {
    narrativeParts.push(
      'While teams investigated the alerts, early missteps—such as lost volatile evidence, incomplete credential rotation, or missed correlation—allowed prolonged exposure before full recovery.'
    );
  }

  if (preservedEvidence) {
    narrativeParts.push('Forensics preserved memory and disk hashes cleanly, proving log truncation via remote journald records.');
  }
  if (hasContamination) {
    narrativeParts.push('Early rebooting of bastion-eu-01 erased volatile memory artifacts before full acquisition.');
  }
  if (hasProdDisruption) {
    narrativeParts.push('Shutting down gw-eu-prod-01 caused avoidable disruption to healthy European customer pipelines.');
  }
  if (containedCicd && hardenedIdentity) {
    narrativeParts.push('Identity and CI/CD teams closed both the 14-day SAML cookie weakness and static runner secrets.');
  }

  return {
    outcomeGrade,
    overallTeamAverage,
    activeRoles,
    missingRoles,
    narrative: narrativeParts.join(' '),
    groundTruthSummary:
      'Ground Truth: An external operator hijacked d.haddad’s 14-day SAML session cookie via AiTM phishing, pivoted from bastion-eu-01 (AS209854) to build-runner-02, stole svc_ci_deploy keys, staged 4.8 GB from prod-telemetry-bucket, exfiltrated ~2.18 GB before interruption, and truncated local /var/log/auth.log.',
  };
}
