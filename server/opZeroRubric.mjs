// Server-authoritative Operation Zero Case 001 Rubric & Deterministic State Engine
// 4 Specialist Roles × 7 Sequential Questions × 5 Plausible Choices (A-E)
// 100-Point Role-Aware Evaluation across 5 dimensions:
// - evidence (25 pts) | decision (25 pts) | technical (20 pts) | response (20 pts) | critical (10 pts)

export const DIMENSION_MAX = {
  evidence: 25,
  decision: 25,
  technical: 20,
  response: 20,
  critical: 10,
};

export const VALID_ROLES = ['threat-intel', 'forensics', 'soc', 'ops-lead'];
export const VALID_DIFFICULTIES = ['beginner', 'intermediate', 'advanced'];

export const CASE_001_GROUND_TRUTH = {
  title: 'CASE 001: THE SILENT BREACH — Ground Truth Summary',
  summary:
    'At 01:41 UTC, an unauthorized actor authenticated to Vanguardia Cloud Systems build node BUILD-LNX-03 using a compromised SSH/service identity (svc-deploy-eu) originating from VPS IP 198.51.100.77 (ASN 209999). Between 01:41 and 01:58 UTC, the actor truncated local /var/log/auth.log (leaving a 19-minute gap still visible in off-host SIEM), added a rogue SSH authorized_keys entry, and deployed a renamed dual-use sync binary (/var/tmp/.cache/svcupd) triggered by a systemd timer (telemetry-sync.timer). At 02:03–02:05 UTC, 1.8 GB of staged build/cache artifacts (.env secrets and CI artifacts) were uploaded to lookalike domain sync-cdn-assets.example. At 02:14 UTC, a separate MFA push fatigue attempt targeted a finance employee via lookalike SSO infrastructure (auth-vanguardia-sso.example), which the employee denied. PROD-DB-01 showed zero direct queries from BUILD-LNX-03, and threat actor attribution remains unconfirmed.',
  keyLessons: [
    'Replace long-lived static service secrets with short-lived OIDC workload identities and phishing-resistant MFA.',
    'Follow order of volatility (RAM & sockets before disk imaging) and correlate local logs against off-host SIEM streams.',
    'Contain surgically (host isolation + egress block + cross-host token revocation) without causing unnecessary company-wide outages.',
    'Separate confirmed forensic facts from unverified attribution claims.',
  ],
};

// Each question has role-aware dimension weights summing to (25, 25, 20, 20, 10) across 7 questions,
// 5 realistic professional choices (A..E), deterministic state flags, consequences, and critique notes.
export const RUBRIC = {
  'threat-intel': [
    {
      weights: { evidence: 4, decision: 4, technical: 3, response: 2, critical: 2 },
      tiers: { C: 1.0, E: 0.75, B: 0.5, D: 0.25, A: 0.0 },
      setFlagOn: { C: 'ti_context_verified', E: 'ti_context_verified' },
      consequences: {
        C: 'Optimal passive triage: WHOIS age and passive DNS correlation uncovered two sibling lookalike domains without tipping off the adversary or disrupting production.',
        E: 'Solid passive enrichment discipline, though waiting 48 hours before sharing initial context slows urgent SOC correlation.',
        B: 'Blocking the entire VPS ASN 209999 /16 immediately halted traffic from that IP, but also disrupted legitimate European customer webhooks hosted on the same provider.',
        D: 'Logging the IP solely because it sits on a common European VPS provider missed the newly registered 9-day-old domain correlation.',
        A: 'Publishing early nation-state APT attribution based on a single rented VPS IP damaged executive credibility when evidence was still uncorroborated.',
      },
      mistakeNote: 'Relying on rented VPS IPs for immediate attribution or broad ASN blocking without passive DNS/WHOIS verification.',
    },
    {
      weights: { evidence: 4, decision: 3, technical: 3, response: 2, critical: 2 },
      tiers: { B: 1.0, D: 0.75, A: 0.5, E: 0.25, C: 0.0 },
      setFlagOn: { B: 'ti_infra_mapped' },
      consequences: {
        B: 'High-signal pivoting: correlating TLS certificate issuers, passive DNS, and registrant patterns surfaced `auth-vanguardia-sso.example` safely from isolated intel tooling.',
        D: 'Useful defensive DNS check, though checking certificate transparency and passive DNS together reveals shared adversary staging faster.',
        A: 'Submitting an internal suspicious URL to a public sandbox exposed internal Vanguardia naming conventions externally before containment.',
        E: 'Checking only single-IP reputation feeds missed the newly minted lookalike domain cluster.',
        C: 'Connecting directly to the suspect login page from an analyst workstation leaked browser fingerprint and analyst IP telemetry to attacker logs.',
      },
      mistakeNote: 'Interacting directly with suspect infrastructure or leaking internal hostnames to public tools before scoping.',
    },
    {
      weights: { evidence: 4, decision: 4, technical: 3, response: 2, critical: 2 },
      tiers: { D: 1.0, B: 0.75, C: 0.5, A: 0.25, E: 0.0 },
      consequences: {
        D: 'Accurate threat hypothesis: linking the lookalike SSO infrastructure with the 02:14 UTC MFA push points directly to credential harvesting / AiTM targeting alongside service-account abuse.',
        B: 'Cautious credential-compromise hypothesis, though separating the SSO phishing attempt from the build-server service-account path would guide SOC hunting better.',
        C: 'Focusing immediately on ransomware deployment assumed capabilities not yet observed in telemetry.',
        A: 'Classifying the activity as opportunistic internet port scanning failed to account for Vanguardia-specific lookalike domains.',
        E: 'Treating the finance employee who reported an unsolicited 02:14 UTC MFA prompt as an insider attacker undermined early threat reporting.',
      },
      mistakeNote: 'Misattributing targeted lookalike infrastructure to automated noise or blaming employees who report MFA prompts.',
    },
    {
      weights: { evidence: 4, decision: 3, technical: 4, response: 3, critical: 1 },
      tiers: { A: 1.0, C: 0.75, E: 0.5, B: 0.25, D: 0.0 },
      consequences: {
        A: 'Strong Pyramid-of-Pain intelligence: guided SOC and Forensics to hunt behavioral TTPs (renamed dual-use cloud sync binaries, unusual HTTPS POST volume to young domains).',
        C: 'Providing historical sync-tool threat profiles gave helpful background, though pairing them with specific behavioral detection logic is far more actionable.',
        E: 'Distributing only the single SHA-256 hash of `svcupd.exe` catches that exact file but breaks if the actor recompiles or switches tools.',
        B: 'Treating open-source `rclone` usage as benign admin activity overlooked living-off-the-land adversary tradecraft.',
        D: 'Advising teams to ignore dual-use tools in `/var/tmp` left active exfiltration tooling unmonitored.',
      },
      mistakeNote: 'Over-relying on static file hashes at the bottom of the Pyramid of Pain instead of behavioral TTPs.',
    },
    {
      weights: { evidence: 4, decision: 4, technical: 2, response: 3, critical: 1 },
      tiers: { E: 1.0, B: 0.75, C: 0.5, D: 0.25, A: 0.0 },
      consequences: {
        E: 'Exemplary analytic integrity: assigned Moderate Confidence to targeted credential-enabled exfiltration of build data, left attribution unconfirmed, and highlighted the 15-minute log gap.',
        B: 'Reasonable analytical restraint in withholding attribution, though executives still need a clear working confidence statement for confirmed exfiltration.',
        C: 'Leaning toward a rival competitor based solely on VPS hosting country confused infrastructure location with actor identity.',
        D: 'Downplaying encrypted archive exfiltration as "likely empty test traffic" underestimated verified 1.8 GB egress.',
        A: 'Claiming High-Confidence attribution to a named syndicate without forensic proof distorted legal and executive priorities.',
      },
      mistakeNote: 'Confusing VPS hosting geography with attacker attribution or overstating confidence despite log gaps.',
    },
    {
      weights: { evidence: 3, decision: 4, technical: 2, response: 4, critical: 1 },
      tiers: { B: 1.0, A: 0.75, D: 0.5, C: 0.25, E: 0.0 },
      consequences: {
        B: 'Disciplined TLP:AMBER sharing: sanitized internal secrets before sharing IOCs with trusted sector peers and requested passive-DNS sightings under clear sharing boundaries.',
        A: 'Sharing only internally kept secrets safe, though missing vetted peer-ISAC correlation slowed external domain sinkholing.',
        D: 'Sending unredacted internal hostnames and build details to an open mailing list breached confidentiality.',
        C: 'Waiting until 30 days after case closure to share verified domain IOCs reduced protective value for sector partners.',
        E: 'Publishing raw customer-adjacent logs publicly created secondary compliance and privacy exposure.',
      },
      mistakeNote: 'Neglecting Traffic Light Protocol (TLP) sanitization before sharing indicators externally.',
    },
    {
      weights: { evidence: 2, decision: 3, technical: 3, response: 4, critical: 1 },
      tiers: { C: 1.0, D: 0.75, A: 0.5, B: 0.25, E: 0.0 },
      consequences: {
        C: 'High-impact strategic handoff: mapped Case 001 TTPs to MITRE ATT&CK, added indicator TTLs, and prioritized phishing-resistant MFA and newly-registered-domain egress rules.',
        D: 'Useful executive threat summary, though adding concrete ATT&CK detection mappings and indicator expiration dates makes it durable for SOC.',
        A: 'Handing over an expiring list of raw IP addresses without TTP context decays quickly once the VPS rotates.',
        B: 'Focusing the strategic brief solely on renaming internal servers relies on obscurity rather than identity/egress hardening.',
        E: 'Closing intelligence records immediately after containment erases institutional threat memory.',
      },
      mistakeNote: 'Delivering ephemeral IP lists instead of MITRE ATT&CK-mapped detections with indicator TTLs.',
    },
  ],

  forensics: [
    {
      weights: { evidence: 5, decision: 4, technical: 3, response: 3, critical: 1 },
      tiers: { C: 1.0, E: 0.75, B: 0.5, D: 0.25, A: 0.0 },
      setFlagOn: { C: 'forensics_preserved', E: 'forensics_partial' },
      consequences: {
        C: 'Textbook order of volatility: captured RAM, live socket table, and process descriptors first, then took a write-blocked disk snapshot with SHA-256 hashes before network isolation.',
        E: 'Took a clean disk image with hashes, though skipping live RAM acquisition meant unlinked process command lines were lost.',
        B: 'Running interactive `find /` and `stat` sweeps across the live suspect host altered access timestamps before imaging.',
        D: 'Isolating and rebooting the VM cleared active connections quickly, but wiped volatile memory and unlinked file handles.',
        A: 'Deleting `/var/tmp/.cache/svcupd` directly before hashing destroyed primary malware artifact integrity.',
      },
      mistakeNote: 'Violating the forensic order of volatility by rebooting or modifying live files before RAM/hash acquisition.',
    },
    {
      weights: { evidence: 4, decision: 3, technical: 4, response: 2, critical: 2 },
      tiers: { B: 1.0, D: 0.75, E: 0.5, A: 0.25, C: 0.0 },
      consequences: {
        B: 'Rigorous correlation: compared local inode/ctime metadata and `auditd` records against off-host SIEM syslog and IdP UTC timestamps, proving deliberate log truncation.',
        D: 'Preserving local logs safely protected chain of custody, though cross-checking the off-host SIEM stream is essential to resolve the 19-minute gap.',
        E: 'Hypothesizing NTP clock drift without inspecting `chronyd`/NTP telemetry left tampering unverified.',
        A: 'Relying solely on local `ls -l` timestamps missed potential timestomping or truncation.',
        C: 'Assuming logrotate caused the 19-minute gap without verification skipped the exact window of persistence installation.',
      },
      mistakeNote: 'Trusting local filesystem timestamps alone without correlating against immutable off-host SIEM telemetry.',
    },
    {
      weights: { evidence: 4, decision: 3, technical: 4, response: 3, critical: 1 },
      tiers: { D: 1.0, A: 0.75, C: 0.5, E: 0.25, B: 0.0 },
      consequences: {
        D: 'Exact artifact analysis: mapped both the unauthorized SSH `authorized_keys` backdoor (interactive re-entry) and the systemd timer executing `/var/tmp/.cache/svcupd` (scheduled persistence).',
        A: 'Identified the systemd timer accurately, though failing to trace `authorized_keys` file ownership left a secondary SSH re-entry path undocumented.',
        C: 'Treating the systemd timer as a temporary one-off script missed that systemd timers persist cleanly across reboots.',
        E: 'Dismissing `/var/tmp/.cache` as harmless build-tool cache ignored anomalous executable binaries outside standard package paths.',
        B: 'Classifying `/etc/systemd/system/telemetry-sync.timer` as a standard vendor update left attacker persistence intact.',
      },
      mistakeNote: 'Overlooking dual persistence mechanisms (SSH keys + scheduled systemd units) during host triage.',
    },
    {
      weights: { evidence: 4, decision: 4, technical: 3, response: 3, critical: 2 },
      tiers: { A: 1.0, C: 0.75, B: 0.5, E: 0.25, D: 0.0 },
      consequences: {
        A: 'Disciplined scope verification: proved 1.8 GB staged in `stage.tar.enc` matched the outbound POST, audited tar/bash/inode trails for contents, and accurately noted zero queries to `PROD-DB-01`.',
        C: 'Reasonable direction confirming outbound volume, though asserting "source code only" without checking `.env`/shell trails understated credential exposure.',
        B: 'Assuming `stage.tar.enc` remaining on disk meant no data left the network overlooked the completed 1.8 GB proxy POST.',
        E: 'Claiming all production customer tables in `PROD-DB-01` were stolen contradicted zero-query database audit logs.',
        D: 'Attributing 1.8 GB outbound traffic to TLS handshake overhead misread basic network telemetry.',
      },
      mistakeNote: 'Drawing broad breach-scope conclusions (like customer DB theft) that contradict verified database audit logs.',
    },
    {
      weights: { evidence: 3, decision: 4, technical: 3, response: 3, critical: 2 },
      tiers: { E: 1.0, B: 0.75, A: 0.5, C: 0.25, D: 0.0 },
      setFlagOn: { E: 'forensics_lateral_checked' },
      consequences: {
        E: 'Thorough enterprise scoping: checked sibling staging nodes (`BUILD-LNX-01/02`) for shared SSH key usage, `authorized_keys` edits, and matching systemd unit hashes.',
        B: 'Checked IdP login history for `svc-deploy-eu`, though inspecting sibling filesystems is still needed to rule out offline key persistence.',
        A: 'Declared `BUILD-LNX-03` the sole affected host based purely on alert volume without sweeping sibling CI nodes.',
        C: 'Checked only `/home` directories on `BUILD-LNX-03`, missing `/etc/systemd/system` and `/var/tmp` across sibling hosts.',
        D: 'Deleted `stage.tar.enc` during triage to reclaim disk space, erasing proof of what secrets were packaged.',
      },
      mistakeNote: 'Scoping forensic checks to a single alerted machine when service credentials are shared across sibling hosts.',
    },
    {
      weights: { evidence: 3, decision: 3, technical: 2, response: 3, critical: 1 },
      tiers: { B: 1.0, D: 0.75, E: 0.5, A: 0.25, C: 0.0 },
      consequences: {
        B: 'Sound artifact reliability assessment: flagged timestamp anomalies (`ctime` vs `mtime`), verified immutable SIEM ingestion, and documented the 15-minute VPN buffer rotation gap transparently.',
        D: 'Noted the VPN gap accurately, though verifying whether `ctime` mismatches indicated `touch` timestomping would strengthen timeline certainty.',
        E: 'Excluded off-host SIEM timestamps because they differed from local truncated logs rather than reconciling UTC offsets.',
        A: 'Presented reconstructed guesses for the 19-minute gap as directly observed disk records.',
        C: 'Modified timestamps in a working copy of `auth.log` to "normalize" the report, compromising evidentiary integrity.',
      },
      mistakeNote: 'Failing to separate observed artifact facts from inferred timeline gaps or altering working evidence.',
    },
    {
      weights: { evidence: 2, decision: 4, technical: 1, response: 3, critical: 1 },
      tiers: { C: 1.0, A: 0.75, D: 0.5, B: 0.25, E: 0.0 },
      consequences: {
        C: 'Defensible forensic deliverable: UTC-normalized chronological timeline, SHA-256 acquisition hashes, signed chain-of-custody log, and explicit documentation of gaps and scope.',
        A: 'Accurate host timeline, though omitting SHA-256 evidence hashes and custody transfers weakens audit and legal defensibility.',
        D: 'Delivered an unparsed archive of raw logs without chronological synthesis or fact-vs-hypothesis separation.',
        B: 'Sent a brief chat recap lacking UTC timestamps and artifact verification hashes.',
        E: 'Included speculative motive claims about the intruder in the formal forensic findings section.',
      },
      mistakeNote: 'Omitting SHA-256 verification hashes, UTC normalization, or chain-of-custody records in final reports.',
    },
  ],

  soc: [
    {
      weights: { evidence: 4, decision: 4, technical: 3, response: 3, critical: 2 },
      tiers: { C: 1.0, B: 0.75, E: 0.5, A: 0.25, D: 0.0 },
      setFlagOn: { C: 'soc_correlated' },
      consequences: {
        C: 'Sharp multi-alert triage: prioritized the correlated off-hours `svc-deploy-eu` login from ASN 209999 alongside `BUILD-LNX-03` DNS queries to a newly registered domain.',
        B: 'Flagged the DNS lookup appropriately, though failing to correlate it with the `svc-deploy-eu` SSH login delayed identity scoping.',
        E: 'Escalated the single failed user VPN password (`m.ali`) as top priority while leaving the service-account alert in queue.',
        A: 'Focused on routine internet port-443 scanner hits, which represent constant background noise.',
        D: 'Bulk-closed off-hours alerts as maintenance noise, allowing staging and exfiltration to proceed.',
      },
      mistakeNote: 'Treating isolated failed-password or port-scan noise as higher priority than correlated anomalous service-account activity.',
    },
    {
      weights: { evidence: 4, decision: 3, technical: 4, response: 3, critical: 1 },
      tiers: { A: 1.0, D: 0.75, B: 0.5, C: 0.25, E: 0.0 },
      consequences: {
        A: 'Disciplined telemetry correlation: checked baseline proxy history for `BUILD-LNX-03`, inspected the EDR parent-child process tree (`bash -> svcupd`), and linked the 02:14 UTC MFA denial.',
        D: 'Identified the 1.8 GB upload quickly, though skipping EDR process-tree verification left the initiating binary unknown during escalation.',
        B: 'Spent excessive time investigating `m.ali`’s single VPN typo before inspecting the 1.8 GB outbound transfer.',
        C: 'Assumed 1.8 GB HTTPS POST traffic was routine OS package updates (`apt-get` uses signed GET requests, not unknown POSTs).',
        E: 'Dismissed the alert rule in the SIEM to clear the console without verifying the outbound destination.',
      },
      mistakeNote: 'Skipping EDR process-lineage and baseline proxy verification before classifying large outbound HTTPS transfers.',
    },
    {
      weights: { evidence: 4, decision: 4, technical: 3, response: 2, critical: 2 },
      tiers: { D: 1.0, A: 0.75, C: 0.5, B: 0.25, E: 0.0 },
      consequences: {
        D: 'Accurate false-positive discrimination: separated benign nightly `backup-cron` S3 sync (signed bucket, baseline volume) from rogue `svcupd` POST to `sync-cdn-assets.example` and MFA push fatigue.',
        A: 'Correctly identified `svcupd` as malicious, though unnecessarily flagging routine `backup-cron` S3 sync wasted IR triage cycles.',
        C: 'Waited for a second 1.8 GB upload before confirming the first transfer was anomalous.',
        B: 'Treated both transfers as routine CI/CD mirror traffic without comparing destination domain age or process lineage.',
        E: 'Contacted the external domain owner directly via email/chat, tipping off the adversary.',
      },
      mistakeNote: 'Failing to distinguish established baseline automation from newly introduced unverified destinations.',
    },
    {
      weights: { evidence: 3, decision: 4, technical: 3, response: 4, critical: 1 },
      tiers: { B: 1.0, E: 0.75, C: 0.5, A: 0.25, D: 0.0 },
      setFlagOn: { B: 'soc_escalated_clean' },
      consequences: {
        B: 'Model Sev-1 escalation packet: supplied host (`BUILD-LNX-03`), identity (`svc-deploy-eu`), source IP, destination domain, UTC timeline, and an explicit do-not-reboot warning to protect RAM/log-gap evidence.',
        E: 'Escalated promptly as Sev-1, though omitting the do-not-reboot warning risked volatile evidence loss during initial containment.',
        C: 'Paged Incident Response verbally without a structured ticket, hostnames, or UTC timestamps.',
        A: 'Routed the alert as a standard priority server-disk ticket to general IT helpdesk.',
        D: 'Triggered an immediate EDR host reboot before Forensics or Operations Lead could capture volatile memory.',
      },
      mistakeNote: 'Escalating without structured IOCs/UTC timelines or rebooting a live compromised host before memory capture.',
    },
    {
      weights: { evidence: 4, decision: 3, technical: 3, response: 3, critical: 2 },
      tiers: { E: 1.0, C: 0.75, B: 0.5, D: 0.25, A: 0.0 },
      consequences: {
        E: 'Comprehensive cross-environment hunt: swept all hosts, cloud audit logs, and IdP/VPN telemetry for `svc-deploy-eu` sessions, `198.51.100.77`, `sync-cdn-assets.example`, and new systemd/SSH persistence.',
        C: 'Searched cloud IdP logs for `svc-deploy-eu`, though missing host-level EDR sweeps for systemd timers left sibling build nodes unchecked.',
        B: 'Searched only inside `/home` on `BUILD-LNX-03`, missing system directories and peer build servers.',
        D: 'Reviewed guest Wi-Fi logs unrelated to the build subnet or service identity.',
        A: 'Paused proactive SIEM hunting as soon as `BUILD-LNX-03` was isolated.',
      },
      mistakeNote: 'Limiting threat hunting to a single host after service-account compromise.',
    },
    {
      weights: { evidence: 3, decision: 3, technical: 2, response: 3, critical: 1 },
      tiers: { A: 1.0, D: 0.75, B: 0.5, C: 0.25, E: 0.0 },
      consequences: {
        A: 'Resilient telemetry mitigation: verified remote syslog forwarding integrity, flagged the 15-minute VPN buffer gap to Infrastructure, and enabled heightened logging across sibling CI hosts.',
        D: 'Reported the VPN buffer gap to Infrastructure, though leaving syslog retention settings unverified on sibling servers left residual blind spots.',
        B: 'Accepted local `/var/log/auth.log` gaps without checking off-host SIEM retention or agent health.',
        C: 'Increased SIEM alert retention only for port-443 scanner events.',
        E: 'Disabled service-account verbose logging to save SIEM ingestion quota during the incident.',
      },
      mistakeNote: 'Ignoring log-pipeline blind spots and buffer-rotation gaps exposed during live incident triage.',
    },
    {
      weights: { evidence: 3, decision: 4, technical: 2, response: 2, critical: 1 },
      tiers: { C: 1.0, A: 0.75, D: 0.5, B: 0.25, E: 0.0 },
      consequences: {
        C: 'High-signal detection engineering: deployed rules for anomalous-ASN service-account logins, local log truncation/`auditd` tampering, large HTTPS POSTs to young domains, and MFA-fatigue correlation.',
        A: 'Added alerts for new-domain large uploads, though omitting service-account ASN and log-tampering rules left entry/evasion blind spots.',
        D: 'Created a static IP rule solely for `198.51.100.77`, which breaks as soon as the actor spins up a fresh VPS.',
        B: 'Enabled alerting on every HTTP 200 GET request across all employees, flooding the SOC queue.',
        E: 'Muted off-hours alerts between 00:00 and 06:00 UTC to reduce night-shift fatigue.',
      },
      mistakeNote: 'Writing brittle single-IP signatures or noisy rules that create alert fatigue instead of TTP-based detections.',
    },
  ],

  'ops-lead': [
    {
      weights: { evidence: 3, decision: 5, technical: 2, response: 4, critical: 2 },
      tiers: { B: 1.0, D: 0.75, A: 0.5, E: 0.25, C: 0.0 },
      setFlagOn: { B: 'ops_sev1_declared' },
      consequences: {
        B: 'Decisive Sev-1 leadership: declared a formal incident, balanced CI/CD business impact (120 engineers) with active exfiltration risk, and initiated coordinated containment + forensic capture.',
        D: 'Triggered incident coordination cleanly, though waiting on full engineering sign-off before alerting Forensics cost several minutes of dwell time.',
        A: 'Powered down all corporate data centers and revoked all 1,500 employee accounts, halting unrelated customer operations unnecessarily.',
        E: 'Sent an unencrypted all-staff email asking about `sync-cdn-assets.example`, risking operational leak.',
        C: 'Deferred escalation until the morning stand-up to avoid disrupting night builds, extending data exposure.',
      },
      mistakeNote: 'Either causing disproportionate company-wide outages or delaying Sev-1 action to avoid routine developer inconvenience.',
    },
    {
      weights: { evidence: 4, decision: 4, technical: 3, response: 3, critical: 1 },
      tiers: { D: 1.0, B: 0.75, C: 0.5, A: 0.25, E: 0.0 },
      setFlagOn: { D: 'ops_evidence_protected' },
      consequences: {
        D: 'Disciplined operational coordination: authorized a brief 15-minute window for Forensics to capture volatile RAM/sockets before isolating `BUILD-LNX-03`, protecting both evidence and containment.',
        B: 'Isolated the host at the firewall before RAM capture—stopping network egress immediately, though leaving volatile process memory uncollected.',
        C: 'Directed IT Ops to reboot `BUILD-LNX-03` before Forensics review, wiping active RAM artifacts.',
        A: 'Allowed `BUILD-LNX-03` to remain unrestricted on the network for 4 hours while engineers finished queued deployments.',
        E: 'Instructed admins to wipe and re-image `BUILD-LNX-03` before any forensic acquisition.',
      },
      mistakeNote: 'Sacrificing volatile forensic evidence via hasty reboots/wipes or leaving active exfiltration unrestricted.',
    },
    {
      weights: { evidence: 4, decision: 4, technical: 3, response: 4, critical: 2 },
      tiers: { A: 1.0, E: 0.75, B: 0.5, D: 0.25, C: 0.0 },
      consequences: {
        A: 'Surgical containment & continuity: network-isolated `BUILD-LNX-03`, blocked `sync-cdn-assets.example` & `198.51.100.77`, revoked/rotated `svc-deploy-eu` tokens across sibling hosts, and stood up a clean temporary runner.',
        E: 'Isolated `BUILD-LNX-03` and blocked the C2 domain cleanly, though delaying `svc-deploy-eu` token revocation left sibling staging hosts exposed.',
        B: 'Took Vanguardia’s entire public customer cloud API offline for 48 hours despite `PROD-DB-01` showing zero compromise.',
        D: 'Enabled verbose logging on `BUILD-LNX-03` without blocking the outbound exfiltration route.',
        C: 'Asked the `svc-deploy-eu` owner to schedule a password update next week.',
      },
      mistakeNote: 'Failing to revoke compromised service tokens across all sibling hosts or imposing unnecessary customer-facing outages.',
    },
    {
      weights: { evidence: 4, decision: 3, technical: 4, response: 3, critical: 1 },
      tiers: { C: 1.0, A: 0.75, D: 0.5, B: 0.25, E: 0.0 },
      consequences: {
        C: 'Complete eradication governance: mandated golden-image rebuild of `BUILD-LNX-03`, enterprise sweep for rogue timers/SSH keys, and rotation of every `.env` secret exposed in the build cache.',
        A: 'Rebuilt the server from a golden image and rotated the main service password, though leaving leaked `.env` secrets intact risked re-entry.',
        D: 'Restored `BUILD-LNX-03` from yesterday’s backup snapshot (which predated detection, risking re-introducing persistence).',
        B: 'Deleted `telemetry-sync.timer` in place without rotating exposed CI secrets or checking sibling nodes.',
        E: 'Renamed `/var/tmp/.cache/svcupd` and kept the host running to preserve build uptime.',
      },
      mistakeNote: 'Restoring potentially tainted snapshots or skipping rotation of secrets exposed in build caches.',
    },
    {
      weights: { evidence: 3, decision: 4, technical: 3, response: 3, critical: 1 },
      tiers: { E: 1.0, C: 0.75, B: 0.5, A: 0.25, D: 0.0 },
      consequences: {
        E: 'Safe return-to-service under pressure: held restoration briefly to rotate the final legacy webhook secret, enforced CI egress allow-lists and short-lived OIDC tokens, and mandated 72-hour SOC watch.',
        C: 'Rotated the final secret before launch, though skipping outbound egress allow-lists on the new CI runner left future exfiltration paths open.',
        B: 'Kept all engineering operations frozen for 30 days even after clean rebuild and full secret rotation.',
        A: 'Reconnected CI pipelines with the unrotated legacy webhook secret and relaxed MFA to clear the engineering backlog faster.',
        D: 'Copied `/var/tmp/.cache` from the compromised host to the new runner to speed up builds.',
      },
      mistakeNote: 'Bowings to delivery pressure by restoring production pipelines with unrotated secrets or tainted caches.',
    },
    {
      weights: { evidence: 4, decision: 3, technical: 2, response: 2, critical: 2 },
      tiers: { B: 1.0, D: 0.75, A: 0.5, C: 0.25, E: 0.0 },
      consequences: {
        B: 'Evidence-grounded executive & legal briefing: clearly separated confirmed 1.8 GB build/cache exposure from unverified customer DB claims, noted the 15-minute VPN log gap, and coordinated legal notification review.',
        D: 'Delivered accurate technical facts to executives, though omitting explicit mention of the 15-minute log gap understated remaining uncertainty.',
        A: 'Assured the board that zero sensitive data was touched before `.env` secret exposure was audited.',
        C: 'Declared a confirmed full customer-database breach to regulators before checking `PROD-DB-01` query logs.',
        E: 'Restricted all incident facts from internal engineering leads and security counsel until after quarter-end.',
      },
      mistakeNote: 'Over-claiming or under-reporting scope to executives and legal counsel without grounding in verified evidence.',
    },
    {
      weights: { evidence: 3, decision: 2, technical: 3, response: 1, critical: 1 },
      tiers: { D: 1.0, B: 0.75, C: 0.5, A: 0.25, E: 0.0 },
      consequences: {
        D: 'Durable security governance: replaced static `.env` secrets with short-lived OIDC workload identities, enforced CI egress allow-lists, shipped immutable off-host logs, and scheduled a 90-day blameless tabletop drill.',
        B: 'Enforced egress allow-lists and immutable logging, though keeping static long-lived service tokens left credential hygiene incomplete.',
        C: 'Purchased a new executive dashboard without remediating the static `.env` secret workflow.',
        A: 'Issued a reprimand to the finance employee who reported the 02:14 UTC MFA push.',
        E: 'Marked Case 001 closed without documented post-incident action items or owner deadlines.',
      },
      mistakeNote: 'Closing an incident without architectural fixes (OIDC, egress controls, immutable logs) or blameless post-mortem actions.',
    },
  ],
};

export function evaluateParticipant({ name, role, difficulty = 'intermediate', answers, caseState }) {
  const roleRubric = RUBRIC[role];
  if (!roleRubric) throw new Error(`Unknown role: ${role}`);
  const safeDifficulty = VALID_DIFFICULTIES.includes(difficulty) ? difficulty : 'intermediate';

  const dimensions = {
    evidence: 0,
    decision: 0,
    technical: 0,
    response: 0,
    critical: 0,
  };

  let strongest = null;
  let missed = null;
  const mistakes = [];
  const improvements = [];

  roleRubric.forEach((qSpec, idx) => {
    const choiceId = answers[idx];
    const pct = qSpec.tiers[choiceId] ?? 0;

    dimensions.evidence += qSpec.weights.evidence * pct;
    dimensions.decision += qSpec.weights.decision * pct;
    dimensions.technical += qSpec.weights.technical * pct;
    dimensions.response += qSpec.weights.response * pct;
    dimensions.critical += qSpec.weights.critical * pct;

    const entry = {
      questionIndex: idx + 1,
      choiceId,
      pct: Math.round(pct * 100),
      consequence: qSpec.consequences[choiceId] || 'Recorded decision.',
    };

    if (!strongest || entry.pct > strongest.pct) strongest = entry;
    if (!missed || entry.pct < missed.pct) missed = entry;

    if (pct < 0.75 && qSpec.mistakeNote) {
      mistakes.push(`Stage ${idx + 1}: ${qSpec.mistakeNote}`);
    }
    if (pct < 1.0) {
      const optimalId = Object.keys(qSpec.tiers).find((k) => qSpec.tiers[k] === 1.0);
      if (optimalId && qSpec.consequences[optimalId]) {
        improvements.push(`Stage ${idx + 1}: ${qSpec.consequences[optimalId]}`);
      }
    }
  });

  const roundedDimensions = {
    evidence: Math.round(dimensions.evidence),
    decision: Math.round(dimensions.decision),
    technical: Math.round(dimensions.technical),
    response: Math.round(dimensions.response),
    critical: Math.round(dimensions.critical),
  };

  const totalScore = Math.min(
    100,
    roundedDimensions.evidence +
      roundedDimensions.decision +
      roundedDimensions.technical +
      roundedDimensions.response +
      roundedDimensions.critical,
  );

  const performanceLevel =
    totalScore >= 88
      ? 'Lead Responder'
      : totalScore >= 72
        ? 'Effective Defender'
        : totalScore >= 52
          ? 'Developing Analyst'
          : 'Needs Guided Practice';

  const recommendedByRole = {
    'threat-intel': {
      lessons: ['threat-intelligence', 'phishing-social-engineering'],
      labs: ['phishing-lab', 'forensics-lab'],
    },
    forensics: {
      lessons: ['digital-forensics', 'monitoring-logging'],
      labs: ['forensics-lab', 'encryption-lab'],
    },
    soc: {
      lessons: ['monitoring-logging', 'network-security'],
      labs: ['forensics-lab', 'network-lab'],
    },
    'ops-lead': {
      lessons: ['incident-response', 'secops-risk'],
      labs: ['ir-lab', 'network-lab'],
    },
  };

  const roleFocusLabel = {
    'threat-intel': 'indicator verification, TTP correlation, and attribution restraint',
    forensics: 'evidence preservation, log-gap correlation, and chain-of-custody rigor',
    soc: 'multi-alert triage, EDR/proxy correlation, and clean Sev-1 escalation',
    'ops-lead': 'risk-balanced containment, business continuity, and secret/architecture governance',
  };

  const rec = recommendedByRole[role] || { lessons: ['fundamentals-cia'], labs: ['ir-lab'] };

  return {
    name,
    role,
    difficulty: safeDifficulty,
    totalScore,
    performanceLevel,
    dimensions: roundedDimensions,
    dimensionMax: DIMENSION_MAX,
    strongestDecision: strongest,
    missedOpportunity: missed,
    mistakes: mistakes.slice(0, 4),
    improvements: improvements.slice(0, 3),
    caseState,
    summary:
      totalScore >= 85
        ? `Strong ${safeDifficulty}-level investigation as ${role}: you demonstrated disciplined ${roleFocusLabel[role]}.`
        : totalScore >= 65
          ? `Solid ${safeDifficulty}-level performance with clear opportunities to sharpen ${roleFocusLabel[role]}.`
          : `Developing ${safeDifficulty}-level investigation: review your missed stage decisions below and practice the recommended Cyber Academy topics and Cyber Labs.`,
    recommendedLessons: rec.lessons,
    recommendedLabs: rec.labs,
  };
}
