import type { LearningLevel } from '../types/core';
import { CASE_001_INFO, type OpZeroRoleId } from '../data/opZeroData';

export interface EvaluationReport {
  name: string;
  role: OpZeroRoleId;
  difficulty: LearningLevel;
  totalScore: number;
  performanceLevel: string;
  dimensions: {
    evidence: number;
    decision: number;
    technical: number;
    response: number;
    critical: number;
  };
  dimensionMax: {
    evidence: number;
    decision: number;
    technical: number;
    response: number;
    critical: number;
  };
  strongestDecision: { questionIndex: number; choiceId: string; pct: number; consequence: string } | null;
  missedOpportunity: { questionIndex: number; choiceId: string; pct: number; consequence: string } | null;
  mistakes: string[];
  improvements: string[];
  summary: string;
  recommendedLessons: string[];
  recommendedLabs: string[];
}

export interface ParticipantState {
  id: string;
  displayName: string;
  role: OpZeroRoleId;
  difficulty: LearningLevel;
  answers: string[];
  consequences: string[];
  caseState: Record<string, boolean>;
  evaluation: EvaluationReport | null;
}

export interface LeaderboardEntry {
  rank: number;
  alias: string;
  role: OpZeroRoleId;
  difficulty: LearningLevel;
  totalScore: number | null;
  performanceLevel: string | null;
  completed: boolean;
}

export interface PublicSessionSummary {
  code: string;
  caseTitle: string;
  status: 'waiting' | 'active' | 'paused' | 'ended';
  outcomeRevealed: boolean;
  participantCount: number;
  completedCount: number;
  inProgressCount: number;
  totalQuestionsAnswered: number;
  roleStats: Record<
    OpZeroRoleId,
    { participants: number; completed: number; avgScore: number; questionsAnswered: number }
  >;
  difficultyStats: Record<
    LearningLevel,
    { participants: number; completed: number; avgScore: number }
  >;
  leaderboard: LeaderboardEntry[];
  caseExplanation: {
    title: string;
    summary: string;
    keyLessons?: string[];
  } | null;
  participants?: {
    id: string;
    displayName: string;
    role: OpZeroRoleId;
    difficulty: LearningLevel;
    answeredCount: number;
    completed: boolean;
    totalScore: number | null;
    performanceLevel: string | null;
    evaluation?: EvaluationReport | null;
  }[];
  mode?: 'server' | 'local-demo';
}

const LOCAL_STORE_KEY = 'cyberzi_opzero_local_sessions_v2';
const LOCAL_PARTICIPANT_KEY = 'cyberzi_opzero_participant_token_v2';
const DEMO_PIN = '2026';

type LocalQSpec = {
  weights: { evidence: number; decision: number; technical: number; response: number; critical: number };
  tiers: Record<string, { tier: number; flag?: string; msg: string }>;
  mistake: string;
};

// Local fallback rubric mirror (used ONLY when backend server is unreachable on pure static hosting)
const LOCAL_RUBRIC: Record<OpZeroRoleId, LocalQSpec[]> = {
  'threat-intel': [
    {
      weights: { evidence: 4, decision: 4, technical: 3, response: 2, critical: 2 },
      tiers: {
        C: { tier: 1.0, flag: 'ti_context_verified', msg: 'Optimal passive triage: passive DNS & WHOIS correlation uncovered staging infrastructure safely.' },
        E: { tier: 0.75, flag: 'ti_context_verified', msg: 'Good passive enrichment, though waiting 48h slows SOC triage.' },
        B: { tier: 0.5, msg: 'Blocking the whole VPS ASN disrupted legitimate European B2B webhooks.' },
        D: { tier: 0.25, msg: 'Dismissing the IP missed the 9-day-old lookalike domain.' },
        A: { tier: 0.0, msg: 'Premature nation-state attribution lacked corroborating evidence.' },
      },
      mistake: 'Relying on rented VPS IPs for instant attribution or broad ASN blocks.',
    },
    {
      weights: { evidence: 4, decision: 3, technical: 3, response: 2, critical: 2 },
      tiers: {
        B: { tier: 1.0, flag: 'ti_infra_mapped', msg: 'Pivoting via CT logs and passive DNS inside isolated tooling uncovered auth-vanguardia-sso.example safely.' },
        D: { tier: 0.75, msg: 'Checking local DNS helped, though CT logs and passive DNS reveal external clusters faster.' },
        A: { tier: 0.5, msg: 'Uploading internal script names to a public sandbox leaked naming conventions.' },
        E: { tier: 0.25, msg: 'Single-IP reputation feeds missed newly created lookalike domains.' },
        C: { tier: 0.0, msg: 'Visiting suspect infrastructure from a corporate browser exposed analyst telemetry.' },
      },
      mistake: 'Tipping off suspect infrastructure or leaking internal identifiers externally.',
    },
    {
      weights: { evidence: 4, decision: 4, technical: 3, response: 2, critical: 2 },
      tiers: {
        D: { tier: 1.0, msg: 'Synthesized lookalike SSO + 02:14 UTC MFA push as credential/AiTM targeting alongside service-account abuse.' },
        B: { tier: 0.75, msg: 'Cautious credential hypothesis, though distinguishing SSO phishing vs service abuse sharpens hunts.' },
        C: { tier: 0.5, msg: 'Assumed imminent ransomware without supporting endpoint telemetry.' },
        A: { tier: 0.25, msg: 'Opportunistic internet scanners do not register custom lookalike SSO domains.' },
        E: { tier: 0.0, msg: 'Blaming the employee who reported an unsolicited MFA push damages reporting culture.' },
      },
      mistake: 'Blaming staff for reporting unsolicited MFA prompts or misreading targeted domains.',
    },
    {
      weights: { evidence: 4, decision: 3, technical: 4, response: 3, critical: 1 },
      tiers: {
        A: { tier: 1.0, msg: 'Guided SOC/Forensics toward behavioral TTPs (renamed dual-use sync tools, POST volume to young domains).' },
        C: { tier: 0.75, msg: 'Historical context helped, though specific Vanguardia detection logic is stronger.' },
        E: { tier: 0.5, msg: 'Static SHA-256 hashes alone break on trivial recompilation.' },
        B: { tier: 0.25, msg: 'Open-source utilities like rclone are frequently abused in real breaches.' },
        D: { tier: 0.0, msg: 'Suppressing dual-use utilities in /var/tmp leaves exfiltration unmonitored.' },
      },
      mistake: 'Depending solely on static hashes rather than Pyramid-of-Pain behavioral TTPs.',
    },
    {
      weights: { evidence: 4, decision: 4, technical: 2, response: 3, critical: 1 },
      tiers: {
        E: { tier: 1.0, msg: 'Assigned Moderate Confidence to build-data exfiltration, refused unverified attribution, and flagged the 15-min log gap.' },
        B: { tier: 0.75, msg: 'Withholding attribution was sound, though executives still need a working confidence rating.' },
        C: { tier: 0.5, msg: 'Confused VPS datacenter city with threat-actor identity.' },
        D: { tier: 0.25, msg: '1.8 GB encrypted outbound POST is a strong exfiltration signal, not harmless padding.' },
        A: { tier: 0.0, msg: 'Overstating High-Confidence attribution without proof distorted executive priorities.' },
      },
      mistake: 'Inferring threat actor identity from VPS hosting city or overstating confidence.',
    },
    {
      weights: { evidence: 3, decision: 4, technical: 2, response: 4, critical: 1 },
      tiers: {
        B: { tier: 1.0, msg: 'Sanitized internal secrets and shared external IOCs with trusted sector peers under TLP:AMBER.' },
        A: { tier: 0.75, msg: 'Protected confidentiality, though missed sector ISAC sinkholing correlation.' },
        D: { tier: 0.5, msg: 'Unredacted internal hostnames on an open list breached operational confidentiality.' },
        C: { tier: 0.25, msg: 'Waiting 30 days reduced defensive value for sector partners.' },
        E: { tier: 0.0, msg: 'Publishing raw customer-adjacent logs created severe privacy exposure.' },
      },
      mistake: 'Sharing internal identifiers externally without TLP sanitization.',
    },
    {
      weights: { evidence: 2, decision: 3, technical: 3, response: 4, critical: 1 },
      tiers: {
        C: { tier: 1.0, msg: 'Delivered MITRE ATT&CK mappings, confidence ratings, indicator TTLs, and MFA/egress priorities.' },
        D: { tier: 0.75, msg: 'Good summary, though ATT&CK mappings and TTLs make detections durable.' },
        A: { tier: 0.5, msg: 'Flat IP lists decay rapidly once attackers rotate VPS hosts.' },
        B: { tier: 0.25, msg: 'Server renaming relies on security by obscurity.' },
        E: { tier: 0.0, msg: 'Purging indicators erases institutional threat memory.' },
      },
      mistake: 'Delivering ephemeral IP lists instead of ATT&CK-mapped detections with TTLs.',
    },
  ],
  forensics: [
    {
      weights: { evidence: 5, decision: 4, technical: 3, response: 3, critical: 1 },
      tiers: {
        C: { tier: 1.0, flag: 'forensics_preserved', msg: 'Order of volatility: captured RAM & active sockets first, then hashed disk snapshot before isolation.' },
        E: { tier: 0.75, msg: 'Disk snapshot with hashes helped, though skipping RAM lost unlinked process memory.' },
        B: { tier: 0.5, msg: 'Live recursive disk sweeps altered timestamps before imaging.' },
        D: { tier: 0.25, msg: 'Immediate reboot wiped volatile memory and unlinked descriptors.' },
        A: { tier: 0.0, msg: 'Deleting svcupd directly destroyed primary malware artifact integrity.' },
      },
      mistake: 'Violating order of volatility before RAM and hash acquisition.',
    },
    {
      weights: { evidence: 4, decision: 3, technical: 4, response: 2, critical: 2 },
      tiers: {
        B: { tier: 1.0, msg: 'Correlated local inode/ctime metadata & auditd against off-host SIEM streams to prove log truncation.' },
        D: { tier: 0.75, msg: 'Archived local logs safely, though off-host SIEM correlation resolves the 19-min gap.' },
        E: { tier: 0.5, msg: 'Assumed NTP drift without checking chronyd telemetry.' },
        A: { tier: 0.25, msg: 'Local ls -l timestamps alone can be manipulated.' },
        C: { tier: 0.0, msg: 'Assuming logrotate skipped 19 minutes missed the persistence window.' },
      },
      mistake: 'Trusting local timestamps without correlating immutable off-host SIEM logs.',
    },
    {
      weights: { evidence: 4, decision: 3, technical: 4, response: 3, critical: 1 },
      tiers: {
        D: { tier: 1.0, msg: 'Mapped dual persistence: rogue SSH authorized_keys entry plus scheduled systemd timer executing svcupd.' },
        A: { tier: 0.75, msg: 'Documented the timer, though omitting authorized_keys ownership left a re-entry path.' },
        C: { tier: 0.5, msg: 'Systemd timers persist across reboots reliably.' },
        E: { tier: 0.25, msg: 'Hidden /var/tmp/.cache executable binaries are not browser/build caches.' },
        B: { tier: 0.0, msg: 'Misclassifying telemetry-sync.timer as vendor OS update leaves persistence active.' },
      },
      mistake: 'Overlooking dual persistence mechanisms across SSH keys and systemd units.',
    },
    {
      weights: { evidence: 4, decision: 4, technical: 3, response: 3, critical: 2 },
      tiers: {
        A: { tier: 1.0, msg: 'Verified 1.8 GB staging/egress, audited tar/bash/inode trails for .env secrets, and noted zero PROD-DB-01 queries.' },
        C: { tier: 0.75, msg: 'Confirmed outbound volume, though assuming source-code-only understated .env exposure.' },
        B: { tier: 0.5, msg: 'Archive remaining on disk does not negate the completed 1.8 GB POST transfer.' },
        E: { tier: 0.25, msg: 'Claiming PROD-DB-01 theft contradicted zero-query database audit logs.' },
        D: { tier: 0.0, msg: 'TLS handshake overhead is kilobytes, never 1.8 GB.' },
      },
      mistake: 'Claiming customer DB theft without database log support or missing .env exposure.',
    },
    {
      weights: { evidence: 3, decision: 4, technical: 3, response: 3, critical: 2 },
      tiers: {
        E: { tier: 1.0, flag: 'forensics_lateral_checked', msg: 'Swept sibling nodes BUILD-LNX-01/02 for shared svc-deploy-eu auth, SSH keys, and timers.' },
        B: { tier: 0.75, msg: 'Checked IdP logs, though disk checks on sibling CI hosts are still required.' },
        A: { tier: 0.5, msg: 'Assumed single-host compromise purely from alert volume.' },
        C: { tier: 0.25, msg: 'Checking only /home on one host missed /etc/systemd/system.' },
        D: { tier: 0.0, msg: 'Deleting stage.tar.enc destroyed scope evidence.' },
      },
      mistake: 'Failing to scope sibling hosts sharing the same compromised service credential.',
    },
    {
      weights: { evidence: 3, decision: 3, technical: 2, response: 3, critical: 1 },
      tiers: {
        B: { tier: 1.0, msg: 'Flagged ctime vs mtime timestomping, trusted off-host SIEM, and disclosed the 15-min VPN gap honestly.' },
        D: { tier: 0.75, msg: 'Noted VPN gap, though checking ctime vs mtime exposes timestomping.' },
        E: { tier: 0.5, msg: 'Excluded valid off-host SIEM records instead of reconciling UTC offsets.' },
        A: { tier: 0.25, msg: 'Presented inferred timeline guesses as directly observed disk facts.' },
        C: { tier: 0.0, msg: 'Editing working evidence timestamps compromised chain of custody.' },
      },
      mistake: 'Mixing inferred gaps with observed facts or modifying evidence copies.',
    },
    {
      weights: { evidence: 2, decision: 4, technical: 1, response: 3, critical: 1 },
      tiers: {
        C: { tier: 1.0, msg: 'Delivered UTC-normalized timeline, SHA-256 acquisition hashes, chain-of-custody log, and explicit gaps.' },
        A: { tier: 0.75, msg: 'Accurate timeline, though omitting SHA-256 hashes weakens legal defensibility.' },
        D: { tier: 0.5, msg: 'Raw log dump lacked synthesis or fact-vs-hypothesis distinction.' },
        B: { tier: 0.25, msg: 'Chat summary lacked UTC timestamps and hashes.' },
        E: { tier: 0.0, msg: 'Included speculative actor motives inside formal forensic findings.' },
      },
      mistake: 'Omitting SHA-256 hashes, UTC normalization, or chain-of-custody logs.',
    },
  ],
  soc: [
    {
      weights: { evidence: 4, decision: 4, technical: 3, response: 3, critical: 2 },
      tiers: {
        C: { tier: 1.0, flag: 'soc_correlated', msg: 'Correlated off-hours svc-deploy-eu login with BUILD-LNX-03 DNS query to new external domain.' },
        B: { tier: 0.75, msg: 'Flagged DNS query, though missed correlating with svc-deploy-eu SSH login.' },
        E: { tier: 0.5, msg: 'Prioritized single user VPN typo over anomalous service-account access.' },
        A: { tier: 0.25, msg: 'DMZ port-443 scanner hits are routine internet background noise.' },
        D: { tier: 0.0, msg: 'Bulk-closed off-hours alerts, allowing active exfiltration.' },
      },
      mistake: 'Chasing high-volume scanner noise or single typos instead of correlated service anomalies.',
    },
    {
      weights: { evidence: 4, decision: 3, technical: 4, response: 3, critical: 1 },
      tiers: {
        A: { tier: 1.0, msg: 'Verified proxy baseline, traced EDR lineage (bash -> svcupd), and linked the 02:14 UTC MFA denial.' },
        D: { tier: 0.75, msg: 'Escalated 1.8 GB transfer fast, though skipped EDR process-tree verification.' },
        B: { tier: 0.5, msg: 'Spent hours on m.ali typo before checking the 1.8 GB upload.' },
        C: { tier: 0.25, msg: 'apt-get uses signed GET repos, never 1.8 GB POSTs to unknown domains.' },
        E: { tier: 0.0, msg: 'Suppressed proxy alert without verifying destination.' },
      },
      mistake: 'Skipping EDR process lineage before classifying large outbound POST traffic.',
    },
    {
      weights: { evidence: 4, decision: 4, technical: 3, response: 2, critical: 2 },
      tiers: {
        D: { tier: 1.0, msg: 'Validated nightly signed S3 backup as benign baseline while isolating svcupd POST + MFA push as genuine threat.' },
        A: { tier: 0.75, msg: 'Caught svcupd, though unnecessarily escalated routine backup-cron.' },
        C: { tier: 0.5, msg: 'Waited for a second 1.8 GB exfiltration before classifying.' },
        B: { tier: 0.25, msg: 'Ignored domain age and process path differences.' },
        E: { tier: 0.0, msg: 'Contacted external domain owner, tipping off the attacker.' },
      },
      mistake: 'Confusing established baseline backups with anomalous young-domain uploads.',
    },
    {
      weights: { evidence: 3, decision: 4, technical: 3, response: 4, critical: 1 },
      tiers: {
        B: { tier: 1.0, flag: 'soc_escalated_clean', msg: 'Structured Sev-1 escalation packet with host, identity, IP, domain, UTC timeline, and do-not-reboot warning.' },
        E: { tier: 0.75, msg: 'Fast Sev-1 escalation, though omitted the do-not-reboot warning.' },
        C: { tier: 0.5, msg: 'Verbal-only page without structured ticket or timestamps.' },
        A: { tier: 0.25, msg: 'Routed confirmed server compromise to general helpdesk.' },
        D: { tier: 0.0, msg: 'Rebooted BUILD-LNX-03 via EDR before RAM acquisition.' },
      },
      mistake: 'Rebooting live compromised endpoints or escalating without structured IOCs.',
    },
    {
      weights: { evidence: 4, decision: 3, technical: 3, response: 3, critical: 2 },
      tiers: {
        E: { tier: 1.0, msg: 'Hunted across all EDR, cloud audit, DNS/proxy, and IdP logs for svc-deploy-eu, both domains, and persistence.' },
        C: { tier: 0.75, msg: 'Checked cloud IdP logs, though missed host-level systemd sweeps.' },
        B: { tier: 0.5, msg: 'Checked only /home on BUILD-LNX-03.' },
        D: { tier: 0.25, msg: 'Searched unrelated guest Wi-Fi logs.' },
        A: { tier: 0.0, msg: 'Stopped SIEM hunting immediately after isolating one host.' },
      },
      mistake: 'Halting cross-environment hunting after isolating only the first alerted node.',
    },
    {
      weights: { evidence: 3, decision: 3, technical: 2, response: 3, critical: 1 },
      tiers: {
        A: { tier: 1.0, msg: 'Verified off-host syslog forwarding across sibling CI hosts and escalated VPN collector buffer sizing.' },
        D: { tier: 0.75, msg: 'Flagged VPN buffer gap, though left sibling syslog health unchecked.' },
        B: { tier: 0.5, msg: 'Relied on local log files despite truncation risk.' },
        C: { tier: 0.25, msg: 'Increased retention solely for scanner traffic.' },
        E: { tier: 0.0, msg: 'Disabled verbose service-account logging.' },
      },
      mistake: 'Leaving syslog forwarding health and VPN buffer limits unaddressed.',
    },
    {
      weights: { evidence: 3, decision: 4, technical: 2, response: 2, critical: 1 },
      tiers: {
        C: { tier: 1.0, msg: 'Built high-signal rules: anomalous-ASN service logins, log truncation, large POSTs to <30d domains, MFA fatigue.' },
        A: { tier: 0.75, msg: 'Covered young-domain POSTs, though missed ASN service login and log-tampering rules.' },
        D: { tier: 0.5, msg: 'Static rule on 198.51.100.77 only decays as soon as VPS rotates.' },
        B: { tier: 0.25, msg: 'Alerting on every HTTP 200 GET creates overwhelming noise.' },
        E: { tier: 0.0, msg: 'Suppressing night-shift alerts opens an overnight blind spot.' },
      },
      mistake: 'Building brittle static-IP rules or noisy rules that cause alert fatigue.',
    },
  ],
  'ops-lead': [
    {
      weights: { evidence: 3, decision: 5, technical: 2, response: 4, critical: 2 },
      tiers: {
        B: { tier: 1.0, flag: 'ops_sev1_declared', msg: 'Declared Sev-1, mobilized Forensics & SOC, and scoped targeted containment without halting customer APIs.' },
        D: { tier: 0.75, msg: 'Started coordination, though waiting on engineering sign-off delayed Forensics.' },
        A: { tier: 0.5, msg: 'Shutting down all datacenters and 1,500 accounts caused severe unnecessary outage.' },
        E: { tier: 0.25, msg: 'Unencrypted all-staff email risked tipping off adversaries.' },
        C: { tier: 0.0, msg: 'Deferring until morning stand-up prolonged active data egress.' },
      },
      mistake: 'Causing global outages or delaying Sev-1 mobilization for overnight convenience.',
    },
    {
      weights: { evidence: 4, decision: 4, technical: 3, response: 3, critical: 1 },
      tiers: {
        D: { tier: 1.0, flag: 'ops_evidence_protected', msg: 'Authorized time-boxed 15-min live RAM/socket capture before immediate isolation and snapshot.' },
        B: { tier: 0.75, msg: 'Isolated fast, though skipped volatile RAM acquisition.' },
        C: { tier: 0.5, msg: 'Rebooted before Forensics connected, wiping RAM.' },
        A: { tier: 0.25, msg: 'Left host unrestricted 4 hours for queued deployments.' },
        E: { tier: 0.0, msg: 'Re-imaged host before any forensic acquisition.' },
      },
      mistake: 'Wiping/rebooting before volatile RAM capture or leaving active egress open.',
    },
    {
      weights: { evidence: 4, decision: 4, technical: 3, response: 4, critical: 2 },
      tiers: {
        A: { tier: 1.0, msg: 'Isolated BUILD-LNX-03, blocked domain/IP, rotated svc-deploy-eu tokens across sibling hosts, stood up clean runner.' },
        E: { tier: 0.75, msg: 'Isolated host & domain, though delayed cross-host token revocation.' },
        B: { tier: 0.5, msg: 'Took public customer cloud API offline 48h unnecessarily.' },
        D: { tier: 0.25, msg: 'Enabled verbose logging without blocking active egress.' },
        C: { tier: 0.0, msg: 'Deferred token rotation until next week.' },
      },
      mistake: 'Omitting cross-host token revocation or imposing unrelated customer outages.',
    },
    {
      weights: { evidence: 4, decision: 3, technical: 4, response: 3, critical: 1 },
      tiers: {
        C: { tier: 1.0, msg: 'Mandated golden-image rebuild, sibling persistence sweep, and full .env secret rotation.' },
        A: { tier: 0.75, msg: 'Rebuilt cleanly, though left .env build secrets unrotated.' },
        D: { tier: 0.5, msg: 'Restored yesterday’s backup snapshot risking persistent backdoors.' },
        B: { tier: 0.25, msg: 'Deleted timer in place without sweeping sibling hosts or rotating secrets.' },
        E: { tier: 0.0, msg: 'Renamed svcupd and left compromised host running.' },
      },
      mistake: 'Restoring potentially tainted snapshots or skipping .env secret rotation.',
    },
    {
      weights: { evidence: 3, decision: 4, technical: 3, response: 3, critical: 1 },
      tiers: {
        E: { tier: 1.0, msg: 'Rotated final webhook secret, enforced CI egress allow-lists & OIDC tokens, and set 72h SOC watch.' },
        C: { tier: 0.75, msg: 'Rotated final secret, though skipped outbound CI egress allow-lists.' },
        B: { tier: 0.5, msg: 'Kept engineering offline 30 days after clean rebuild.' },
        A: { tier: 0.25, msg: 'Reconnected pipelines with unrotated webhook secret and disabled MFA.' },
        D: { tier: 0.0, msg: 'Copied old /var/tmp/.cache onto clean runner.' },
      },
      mistake: 'Restoring pipelines with unrotated secrets or tainted cache artifacts.',
    },
    {
      weights: { evidence: 4, decision: 3, technical: 2, response: 2, critical: 2 },
      tiers: {
        B: { tier: 1.0, msg: 'Reported confirmed 1.8 GB CI exposure, noted zero PROD-DB-01 queries, and disclosed 15-min VPN gap.' },
        D: { tier: 0.75, msg: 'Accurate facts, though omitted the 15-min VPN visibility gap.' },
        A: { tier: 0.5, msg: 'Assured board zero sensitive data was touched before auditing .env usage.' },
        C: { tier: 0.25, msg: 'Declared full customer DB breach despite zero-query logs.' },
        E: { tier: 0.0, msg: 'Withheld findings from engineering leads and legal counsel.' },
      },
      mistake: 'Misstating breach scope to executives or hiding visibility gaps.',
    },
    {
      weights: { evidence: 3, decision: 2, technical: 3, response: 1, critical: 1 },
      tiers: {
        D: { tier: 1.0, msg: 'Adopted short-lived OIDC identities, CI egress allow-lists, immutable off-host logs, and 90-day tabletop drill.' },
        B: { tier: 0.75, msg: 'Locked egress & logging, though kept static long-lived service tokens.' },
        C: { tier: 0.5, msg: 'Bought dashboard without fixing static .env secret handling.' },
        A: { tier: 0.25, msg: 'Reprimanded employee who reported the 02:14 UTC MFA push.' },
        E: { tier: 0.0, msg: 'Closed Case 001 with zero tracked action items.' },
      },
      mistake: 'Closing an incident without architectural OIDC/egress/logging remediation.',
    },
  ],
};

function buildLocalEvaluation(p: ParticipantState): EvaluationReport {
  const roleRubric = LOCAL_RUBRIC[p.role];
  const dims = { evidence: 0, decision: 0, technical: 0, response: 0, critical: 0 };
  let strongest: EvaluationReport['strongestDecision'] = null;
  let missed: EvaluationReport['missedOpportunity'] = null;
  const mistakes: string[] = [];
  const improvements: string[] = [];

  roleRubric.forEach((qSpec, idx) => {
    const ch = p.answers[idx];
    const spec = qSpec.tiers[ch] || { tier: 0, msg: 'Recorded.' };
    dims.evidence += qSpec.weights.evidence * spec.tier;
    dims.decision += qSpec.weights.decision * spec.tier;
    dims.technical += qSpec.weights.technical * spec.tier;
    dims.response += qSpec.weights.response * spec.tier;
    dims.critical += qSpec.weights.critical * spec.tier;

    const entry = { questionIndex: idx + 1, choiceId: ch, pct: Math.round(spec.tier * 100), consequence: spec.msg };
    if (!strongest || entry.pct > strongest.pct) strongest = entry;
    if (!missed || entry.pct < missed.pct) missed = entry;
    if (spec.tier < 0.75) mistakes.push(`Stage ${idx + 1}: ${qSpec.mistake}`);
    if (spec.tier < 1.0) {
      const optEntry = Object.values(qSpec.tiers).find((t) => t.tier === 1.0);
      if (optEntry) improvements.push(`Stage ${idx + 1}: ${optEntry.msg}`);
    }
  });

  const rounded = {
    evidence: Math.round(dims.evidence),
    decision: Math.round(dims.decision),
    technical: Math.round(dims.technical),
    response: Math.round(dims.response),
    critical: Math.round(dims.critical),
  };
  const totalScore = Math.min(100, rounded.evidence + rounded.decision + rounded.technical + rounded.response + rounded.critical);
  const performanceLevel =
    totalScore >= 88
      ? 'Lead Responder'
      : totalScore >= 72
        ? 'Effective Defender'
        : totalScore >= 52
          ? 'Developing Analyst'
          : 'Needs Guided Practice';

  const recMap: Record<OpZeroRoleId, { lessons: string[]; labs: string[] }> = {
    'threat-intel': { lessons: ['threat-intelligence', 'phishing-social-engineering'], labs: ['phishing-lab', 'forensics-lab'] },
    forensics: { lessons: ['digital-forensics', 'monitoring-logging'], labs: ['forensics-lab', 'encryption-lab'] },
    soc: { lessons: ['monitoring-logging', 'network-security'], labs: ['forensics-lab', 'network-lab'] },
    'ops-lead': { lessons: ['incident-response', 'secops-risk'], labs: ['ir-lab', 'network-lab'] },
  };

  return {
    name: p.displayName,
    role: p.role,
    difficulty: p.difficulty,
    totalScore,
    performanceLevel,
    dimensions: rounded,
    dimensionMax: { evidence: 25, decision: 25, technical: 20, response: 20, critical: 10 },
    strongestDecision: strongest,
    missedOpportunity: missed,
    mistakes: mistakes.slice(0, 4),
    improvements: improvements.slice(0, 3),
    summary:
      totalScore >= 85
        ? `Strong ${p.difficulty}-level individual investigation: disciplined evidence analysis and prioritized defensive judgment.`
        : totalScore >= 65
          ? `Solid ${p.difficulty}-level investigation with room to sharpen verification and containment trade-offs.`
          : `Developing ${p.difficulty}-level investigation: review your missed stage decisions and practice the recommended Cyber Academy & Cyber Lab modules.`,
    recommendedLessons: recMap[p.role].lessons,
    recommendedLabs: recMap[p.role].labs,
  };
}

function readLocalSessions(): Record<string, any> {
  try {
    const raw = localStorage.getItem(LOCAL_STORE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function writeLocalSessions(map: Record<string, any>) {
  try {
    localStorage.setItem(LOCAL_STORE_KEY, JSON.stringify(map));
    if (typeof BroadcastChannel !== 'undefined') {
      const ch = new BroadcastChannel('cyberzi_opzero_sync');
      ch.postMessage({ type: 'update', at: Date.now() });
      ch.close();
    }
  } catch {
    // ignore
  }
}

function ensureLocalSession(code: string) {
  const all = readLocalSessions();
  const clean = code.toUpperCase() || 'OZ-2026';
  if (!all[clean]) {
    all[clean] = {
      code: clean,
      caseTitle: 'CASE 001: THE SILENT BREACH',
      status: 'active',
      outcomeRevealed: false,
      participants: {},
    };
    writeLocalSessions(all);
  }
  return { all, session: all[clean] };
}

function summarizeLocal(session: any, includeDetails = false): PublicSessionSummary {
  const roles: OpZeroRoleId[] = ['threat-intel', 'forensics', 'soc', 'ops-lead'];
  const diffs: LearningLevel[] = ['beginner', 'intermediate', 'advanced'];
  const roleStats: any = {};
  const difficultyStats: any = {};
  for (const r of roles) roleStats[r] = { participants: 0, completed: 0, avgScore: 0, _sum: 0, questionsAnswered: 0 };
  for (const d of diffs) difficultyStats[d] = { participants: 0, completed: 0, avgScore: 0, _sum: 0 };

  const list = Object.values(session.participants || {}) as ParticipantState[];
  let completedCount = 0;
  let totalQuestionsAnswered = 0;

  for (const p of list) {
    totalQuestionsAnswered += p.answers.length;
    const rSt = roleStats[p.role];
    const dSt = difficultyStats[p.difficulty || 'intermediate'];
    if (rSt) {
      rSt.participants += 1;
      rSt.questionsAnswered += p.answers.length;
      if (p.evaluation) {
        rSt.completed += 1;
        rSt._sum += p.evaluation.totalScore;
      }
    }
    if (dSt) {
      dSt.participants += 1;
      if (p.evaluation) {
        dSt.completed += 1;
        dSt._sum += p.evaluation.totalScore;
      }
    }
    if (p.evaluation) completedCount += 1;
  }

  for (const r of roles) {
    roleStats[r].avgScore = roleStats[r].completed > 0 ? Math.round(roleStats[r]._sum / roleStats[r].completed) : 0;
    delete roleStats[r]._sum;
  }
  for (const d of diffs) {
    difficultyStats[d].avgScore =
      difficultyStats[d].completed > 0 ? Math.round(difficultyStats[d]._sum / difficultyStats[d].completed) : 0;
    delete difficultyStats[d]._sum;
  }

  const leaderboard: LeaderboardEntry[] = list
    .filter((p) => p.evaluation)
    .sort((a, b) => (b.evaluation?.totalScore ?? 0) - (a.evaluation?.totalScore ?? 0))
    .map((p, idx) => ({
      rank: idx + 1,
      alias: p.displayName,
      role: p.role,
      difficulty: p.difficulty || 'intermediate',
      totalScore: p.evaluation?.totalScore ?? null,
      performanceLevel: p.evaluation?.performanceLevel ?? null,
      completed: true,
    }));

  return {
    code: session.code,
    caseTitle: session.caseTitle,
    status: session.status,
    outcomeRevealed: Boolean(session.outcomeRevealed),
    participantCount: list.length,
    completedCount,
    inProgressCount: list.length - completedCount,
    totalQuestionsAnswered,
    roleStats,
    difficultyStats,
    leaderboard,
    caseExplanation:
      session.outcomeRevealed || includeDetails
        ? {
            title: CASE_001_INFO.groundTruth.title.en,
            summary: CASE_001_INFO.groundTruth.summary,
          }
        : null,
    participants: includeDetails
      ? list.map((p) => ({
          id: p.id,
          displayName: p.displayName,
          role: p.role,
          difficulty: p.difficulty || 'intermediate',
          answeredCount: p.answers.length,
          completed: Boolean(p.evaluation),
          totalScore: p.evaluation?.totalScore ?? null,
          performanceLevel: p.evaluation?.performanceLevel ?? null,
          evaluation: p.evaluation,
        }))
      : undefined,
    mode: 'local-demo',
  };
}

export function saveLocalParticipantToken(sessionCode: string, participantId: string) {
  try {
    localStorage.setItem(LOCAL_PARTICIPANT_KEY, JSON.stringify({ sessionCode, participantId }));
  } catch {
    // ignore
  }
}

export function loadLocalParticipantToken(): { sessionCode: string; participantId: string } | null {
  try {
    const raw = localStorage.getItem(LOCAL_PARTICIPANT_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function clearLocalParticipantToken() {
  try {
    localStorage.removeItem(LOCAL_PARTICIPANT_KEY);
  } catch {
    // ignore
  }
}

async function parseJsonResponse<T = any>(res: Response): Promise<T> {
  const contentType = res.headers.get('content-type') || '';
  const text = await res.text();
  if (!contentType.includes('application/json') && /^\s*</.test(text)) {
    throw new Error('API returned HTML instead of JSON. Check that /api/* functions are deployed.');
  }
  try {
    return (text ? JSON.parse(text) : {}) as T;
  } catch {
    throw new Error(`Invalid JSON response from server (HTTP ${res.status})`);
  }
}

export async function fetchSessionPublic(code: string): Promise<PublicSessionSummary> {
  try {
    const res = await fetch(`/api/opzero/session/${encodeURIComponent(code)}`);
    if (res.ok) {
      const data = await parseJsonResponse<any>(res);
      return { ...data, mode: 'server' };
    }
    if (res.status === 404) throw new Error('Session not found');
  } catch (err: any) {
    if (err?.message === 'Session not found') throw err;
  }
  const { session } = ensureLocalSession(code);
  return summarizeLocal(session, false);
}

export async function joinOrResumeParticipant(payload: {
  sessionCode: string;
  displayName?: string;
  role?: OpZeroRoleId;
  difficulty?: LearningLevel;
  participantId?: string;
}): Promise<{ participant: ParticipantState; session: PublicSessionSummary }> {
  try {
    const res = await fetch('/api/opzero/join', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await parseJsonResponse<any>(res);
    if (!res.ok) throw new Error(data.error || 'Unable to join session');
    saveLocalParticipantToken(payload.sessionCode, data.participant.id);
    return { participant: data.participant, session: { ...data.session, mode: 'server' } };
  } catch (err: any) {
    if (err instanceof TypeError || /fetch|network/i.test(String(err?.message))) {
      const { all, session } = ensureLocalSession(payload.sessionCode);
      if (payload.participantId && session.participants[payload.participantId]) {
        return { participant: session.participants[payload.participantId], session: summarizeLocal(session, false) };
      }
      if (!payload.displayName || !payload.role) throw new Error('Name and role required');
      const id = `local-${Math.random().toString(36).slice(2, 10)}`;
      const p: ParticipantState = {
        id,
        displayName: payload.displayName.trim().slice(0, 32),
        role: payload.role,
        difficulty: payload.difficulty || 'intermediate',
        answers: [],
        consequences: [],
        caseState: {},
        evaluation: null,
      };
      session.participants[id] = p;
      all[session.code] = session;
      writeLocalSessions(all);
      saveLocalParticipantToken(session.code, id);
      return { participant: p, session: summarizeLocal(session, false) };
    }
    throw err;
  }
}

export async function submitSequentialAnswer(payload: {
  sessionCode: string;
  participantId: string;
  questionIndex: number;
  choiceId: string;
}): Promise<{ consequence: string; participant: ParticipantState; session: PublicSessionSummary }> {
  try {
    const res = await fetch('/api/opzero/answer', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await parseJsonResponse<any>(res);
    if (!res.ok) throw new Error(data.error || 'Submission failed');
    return {
      consequence: data.consequence,
      participant: data.participant,
      session: { ...data.session, mode: 'server' },
    };
  } catch (err: any) {
    if (err instanceof TypeError || /fetch|network/i.test(String(err?.message))) {
      const { all, session } = ensureLocalSession(payload.sessionCode);
      if (session.status !== 'active') throw new Error(`Session is currently ${session.status}`);
      const p: ParticipantState = session.participants[payload.participantId];
      if (!p) throw new Error('Participant not found');
      if (payload.questionIndex !== p.answers.length) throw new Error('Question sequence mismatch');
      const qSpec = LOCAL_RUBRIC[p.role][payload.questionIndex];
      const spec = qSpec?.tiers[payload.choiceId];
      if (!spec) throw new Error('Invalid choice');
      p.answers.push(payload.choiceId);
      p.consequences.push(spec.msg);
      if (spec.flag) p.caseState[spec.flag] = true;
      if (p.answers.length === 7) p.evaluation = buildLocalEvaluation(p);
      all[session.code] = session;
      writeLocalSessions(all);
      return { consequence: spec.msg, participant: p, session: summarizeLocal(session, false) };
    }
    throw err;
  }
}

export async function fetchFacilitatorState(sessionCode: string, pin: string): Promise<PublicSessionSummary> {
  try {
    const res = await fetch(`/api/opzero/facilitator/state?session=${encodeURIComponent(sessionCode)}`, {
      headers: { 'X-Facilitator-Pin': pin },
    });
    const data = await parseJsonResponse<any>(res);
    if (!res.ok) throw new Error(data.error || 'Unauthorized');
    return { ...data, mode: 'server' };
  } catch (err: any) {
    if (err instanceof TypeError || /fetch|network/i.test(String(err?.message))) {
      if (pin !== DEMO_PIN) throw new Error('Invalid demo organizer PIN (demo PIN is 2026)');
      const { session } = ensureLocalSession(sessionCode);
      return summarizeLocal(session, true);
    }
    throw err;
  }
}

export async function runFacilitatorAction(
  sessionCode: string,
  pin: string,
  action: 'create' | 'start' | 'pause' | 'end' | 'reveal' | 'hide' | 'reset',
): Promise<PublicSessionSummary> {
  try {
    const res = await fetch('/api/opzero/facilitator/action', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Facilitator-Pin': pin },
      body: JSON.stringify({ sessionCode, action }),
    });
    const data = await parseJsonResponse<any>(res);
    if (!res.ok) throw new Error(data.error || 'Action failed');
    return { ...data, mode: 'server' };
  } catch (err: any) {
    if (err instanceof TypeError || /fetch|network/i.test(String(err?.message))) {
      if (pin !== DEMO_PIN) throw new Error('Invalid demo organizer PIN');
      const { all, session } = ensureLocalSession(sessionCode);
      if (action === 'reset' || action === 'create') {
        all[session.code] = {
          code: session.code,
          caseTitle: 'CASE 001: THE SILENT BREACH',
          status: action === 'create' ? 'waiting' : 'active',
          outcomeRevealed: false,
          participants: {},
        };
      } else if (action === 'start') session.status = 'active';
      else if (action === 'pause') session.status = 'paused';
      else if (action === 'end') session.status = 'ended';
      else if (action === 'reveal') session.outcomeRevealed = true;
      else if (action === 'hide') session.outcomeRevealed = false;
      writeLocalSessions(all);
      return summarizeLocal(all[session.code], true);
    }
    throw err;
  }
}

export interface FacilitatorSessionMeta {
  code: string;
  status: string;
  created_at?: string;
}

export async function fetchFacilitatorSessions(pin: string): Promise<FacilitatorSessionMeta[]> {
  try {
    const res = await fetch('/api/opzero/facilitator/sessions', {
      headers: { 'X-Facilitator-Pin': pin },
    });
    if (!res.ok) return [];
    const data = await parseJsonResponse<any>(res);
    return Array.isArray(data.sessions) ? data.sessions : [];
  } catch {
    const all = readLocalSessions();
    return Object.values(all).map((s: any) => ({ code: s.code, status: s.status }));
  }
}

export async function deleteFacilitatorSession(sessionCode: string, pin: string): Promise<void> {
  try {
    const res = await fetch('/api/opzero/facilitator/action', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Facilitator-Pin': pin },
      body: JSON.stringify({ sessionCode, action: 'delete' }),
    });
    if (!res.ok) {
      const data = await parseJsonResponse<any>(res).catch(() => ({}));
      throw new Error(data.error || 'Delete failed');
    }
  } catch (err: any) {
    if (err instanceof TypeError || /fetch|network/i.test(String(err?.message))) {
      if (pin !== DEMO_PIN) throw new Error('Invalid demo organizer PIN');
      const all = readLocalSessions();
      delete all[sessionCode.toUpperCase()];
      ensureLocalSession('OZ-2026');
      writeLocalSessions(all);
      return;
    }
    throw err;
  }
}
