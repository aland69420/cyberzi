export interface RadarIncidentItem {
  id: string;
  headline: string;
  summary: string;
  category: 'Ransomware' | 'Zero-Day' | 'Supply Chain' | 'Phishing & Identity' | 'Cloud & Infrastructure';
  publishedDate: string;
  sourceName: string;
  sourceUrl: string;
  region: string;
  verifiedStatus: 'Verified Advisory' | 'Reported Incident';
  coords: { x: number; y: number }; // Approximate SVG map coordinates (illustrative regional markers)
  locationNote: string;
}

export interface RadarVulnerabilityItem {
  cveId: string;
  title: string;
  vendorProduct: string;
  summary: string;
  severity: 'Critical' | 'High' | 'Medium';
  cvssScore?: number;
  publishedDate: string;
  knownExploited: boolean;
  sourceName: string;
  sourceUrl: string;
}

export interface MajorHistoricalEvent {
  id: string;
  year: string;
  title: string;
  attackType: string;
  summary: string;
  whyItMatters: string;
  referenceName: string;
  referenceUrl: string;
}

export interface RadarStatEntry {
  label: string;
  count: number;
  percentage: number;
}

export const DEMO_INCIDENTS: RadarIncidentItem[] = [
  {
    id: 'inc-cisa-edge-2026',
    headline: 'Edge Perimeter Appliance Credential & Session Bypass Advisory',
    summary:
      'Joint advisory highlights active exploitation targeting exposed management interfaces and unpatched perimeter VPN/firewall appliances lacking MFA isolation.',
    category: 'Zero-Day',
    publishedDate: '2026-11-18',
    sourceName: 'CISA Advisories',
    sourceUrl: 'https://www.cisa.gov/news-events/cybersecurity-advisories',
    region: 'North America & Europe (Multi-region advisory)',
    verifiedStatus: 'Verified Advisory',
    coords: { x: 240, y: 155 },
    locationNote: 'Illustrative regional marker for multi-region advisory; does not indicate attacker origin.',
  },
  {
    id: 'inc-ncsc-identity-2026',
    headline: 'Token-Replay & OAuth Consent Phishing Targeting Cloud Workspaces',
    summary:
      'Security teams observed adversaries abusing malicious OAuth app consents and adversary-in-the-middle proxies to bypass traditional SMS/TOTP authentication.',
    category: 'Phishing & Identity',
    publishedDate: '2026-11-10',
    sourceName: 'UK NCSC Guidance',
    sourceUrl: 'https://www.ncsc.gov.uk/section/keep-up-to-date/threat-reports',
    region: 'Western Europe (Enterprise SaaS sector)',
    verifiedStatus: 'Verified Advisory',
    coords: { x: 475, y: 135 },
    locationNote: 'Illustrative marker representing advisory publishing region, not attack attribution.',
  },
  {
    id: 'inc-cert-supply-2026',
    headline: 'Compromised Open-Source Build Action Exposes CI/CD Secrets',
    summary:
      'Maintainers disclosed unauthorized tag updates in a widely used CI workflow component designed to read environment tokens during automated builds.',
    category: 'Supply Chain',
    publishedDate: '2026-10-29',
    sourceName: 'CERT / US-CERT',
    sourceUrl: 'https://www.cisa.gov/known-exploited-vulnerabilities-catalog',
    region: 'Global Developer Ecosystem',
    verifiedStatus: 'Verified Advisory',
    coords: { x: 315, y: 175 },
    locationNote: 'Illustrative global ecosystem marker; affected repositories span multiple continents.',
  },
  {
    id: 'inc-ransom-health-2026',
    headline: 'Healthcare Managed File Transfer Disruption Report',
    summary:
      'Public incident notice describes unauthorized encryption of staging servers following exploitation of an internet-facing file transfer service without network segmentation.',
    category: 'Ransomware',
    publishedDate: '2026-10-14',
    sourceName: 'HHS HC3 Briefings',
    sourceUrl: 'https://www.hhs.gov/about/agencies/asa/ocio/hc3/index.html',
    region: 'North America (Healthcare Sector)',
    verifiedStatus: 'Reported Incident',
    coords: { x: 210, y: 170 },
    locationNote: 'Approximate sector-report region based on public disclosure.',
  },
  {
    id: 'inc-mena-cloud-2026',
    headline: 'Exposed Object-Storage & Misconfigured API Gateways Assessment',
    summary:
      'Regional CERT bulletin urges auditing public cloud storage policies and rotating long-lived API keys after automated credential-stuffing sweeps.',
    category: 'Cloud & Infrastructure',
    publishedDate: '2026-10-03',
    sourceName: 'FIRST / Regional CERT Advisories',
    sourceUrl: 'https://www.first.org/resources/guides/',
    region: 'Middle East & North Africa (Cloud Infrastructure)',
    verifiedStatus: 'Verified Advisory',
    coords: { x: 585, y: 198 },
    locationNote: 'Illustrative regional advisory marker for MENA cloud security guidance.',
  },
  {
    id: 'inc-apac-telecom-2026',
    headline: 'Telecom Core Router Configuration Hardening Bulletin',
    summary:
      'National cyber center published hardening guidance after detecting persistent unauthorized configuration changes on legacy BGP/SNMP-exposed edge routers.',
    category: 'Cloud & Infrastructure',
    publishedDate: '2026-09-21',
    sourceName: 'APCERT Advisories',
    sourceUrl: 'https://www.apcert.org/',
    region: 'Asia-Pacific (Telecommunications)',
    verifiedStatus: 'Verified Advisory',
    coords: { x: 765, y: 195 },
    locationNote: 'Illustrative regional marker representing APCERT guidance area.',
  },
];

export const DEMO_VULNERABILITIES: RadarVulnerabilityItem[] = [
  {
    cveId: 'CVE-2024-3400',
    title: 'PAN-OS GlobalProtect Command Injection Vulnerability',
    vendorProduct: 'Palo Alto Networks PAN-OS',
    summary:
      'An arbitrary file creation and OS command injection flaw in the GlobalProtect gateway feature allows an unauthenticated attacker to execute commands with root privileges when telemetry is enabled.',
    severity: 'Critical',
    cvssScore: 10.0,
    publishedDate: '2024-04-12',
    knownExploited: true,
    sourceName: 'NVD / CISA KEV',
    sourceUrl: 'https://nvd.nist.gov/vuln/detail/CVE-2024-3400',
  },
  {
    cveId: 'CVE-2024-21762',
    title: 'FortiOS SSL VPN Out-of-Bounds Write Vulnerability',
    vendorProduct: 'Fortinet FortiOS',
    summary:
      'An out-of-bounds write in the SSL VPN daemon may allow a remote unauthenticated attacker to execute arbitrary code or commands via specially crafted HTTP requests.',
    severity: 'Critical',
    cvssScore: 9.8,
    publishedDate: '2024-02-09',
    knownExploited: true,
    sourceName: 'NVD / CISA KEV',
    sourceUrl: 'https://nvd.nist.gov/vuln/detail/CVE-2024-21762',
  },
  {
    cveId: 'CVE-2024-1709',
    title: 'ConnectWise ScreenConnect Authentication Bypass',
    vendorProduct: 'ConnectWise ScreenConnect',
    summary:
      'Path traversal in the setup wizard allows an unauthenticated attacker to create a new administrator account and gain full remote administration access.',
    severity: 'Critical',
    cvssScore: 10.0,
    publishedDate: '2024-02-19',
    knownExploited: true,
    sourceName: 'NVD / CISA KEV',
    sourceUrl: 'https://nvd.nist.gov/vuln/detail/CVE-2024-1709',
  },
  {
    cveId: 'CVE-2023-4966',
    title: 'Citrix Bleed Session Token Leakage Vulnerability',
    vendorProduct: 'Citrix NetScaler ADC & Gateway',
    summary:
      'Sensitive memory buffer over-read enables remote attackers to extract active session tokens without authentication, bypassing MFA on hijacked sessions.',
    severity: 'Critical',
    cvssScore: 9.4,
    publishedDate: '2023-10-10',
    knownExploited: true,
    sourceName: 'NVD / CISA KEV',
    sourceUrl: 'https://nvd.nist.gov/vuln/detail/CVE-2023-4966',
  },
  {
    cveId: 'CVE-2024-27198',
    title: 'JetBrains TeamCity Web Authentication Bypass',
    vendorProduct: 'JetBrains TeamCity',
    summary:
      'Authentication bypass in the web server component allows an unauthenticated attacker to perform administrative actions and compromise CI/CD pipelines.',
    severity: 'Critical',
    cvssScore: 9.8,
    publishedDate: '2024-03-04',
    knownExploited: true,
    sourceName: 'NVD / CISA KEV',
    sourceUrl: 'https://nvd.nist.gov/vuln/detail/CVE-2024-27198',
  },
  {
    cveId: 'CVE-2024-3094',
    title: 'XZ Utils Backdoor Supply-Chain Compromise (liblzma)',
    vendorProduct: 'XZ Utils 5.6.0 / 5.6.1',
    summary:
      'Malicious code inserted into upstream release tarballs interfered with OpenSSH authentication via systemd linkage before widespread distribution.',
    severity: 'Critical',
    cvssScore: 10.0,
    publishedDate: '2024-03-29',
    knownExploited: false,
    sourceName: 'NVD Advisory',
    sourceUrl: 'https://nvd.nist.gov/vuln/detail/CVE-2024-3094',
  },
];

export const MAJOR_HISTORICAL_EVENTS: MajorHistoricalEvent[] = [
  {
    id: 'hist-morris-1988',
    year: '1988',
    title: 'The Morris Worm',
    attackType: 'Self-Propagating Network Worm',
    summary:
      'One of the earliest internet worms exploited weak passwords and Unix service flaws (`fingerd`, `sendmail`), inadvertently slowing down a large portion of the early internet.',
    whyItMatters:
      'Led directly to the creation of CERT/CC (Computer Emergency Response Team) and established coordinated incident response.',
    referenceName: 'FBI / CISA Historical Overview',
    referenceUrl: 'https://www.fbi.gov/history/famous-cases/morris-worm',
  },
  {
    id: 'hist-stuxnet-2010',
    year: '2010',
    title: 'Stuxnet',
    attackType: 'Targeted ICS / Cyber-Physical Malware',
    summary:
      'Sophisticated malware propagated via USB drives and Windows zero-days to manipulate programmable logic controllers (PLCs) in industrial centrifuges.',
    whyItMatters:
      'Demonstrated that software vulnerabilities can cause physical infrastructure damage and highlighted air-gap limitations.',
    referenceName: 'IEEE / ICS-CERT Analysis',
    referenceUrl: 'https://www.cisa.gov/topics/industrial-control-systems',
  },
  {
    id: 'hist-wannacry-2017',
    year: '2017',
    title: 'WannaCry Ransomware Outbreak',
    attackType: 'Ransomware Worm (EternalBlue / SMBv1)',
    summary:
      'Exploited an unpatched Windows SMBv1 vulnerability (MS17-010) to encrypt hundreds of thousands of systems worldwide, severely disrupting hospitals and logistics.',
    whyItMatters:
      'Showed the catastrophic speed of unsegmented wormable ransomware and the importance of timely patching and network segmentation.',
    referenceName: 'UK NCSC WannaCry Review',
    referenceUrl: 'https://www.ncsc.gov.uk/news/wannacry-one-year-on',
  },
  {
    id: 'hist-solarwinds-2020',
    year: '2020',
    title: 'SolarWinds Orion Supply-Chain Compromise',
    attackType: 'Software Build & Supply-Chain Intrusion',
    summary:
      'Attackers compromised build infrastructure to insert a signed backdoor (`SUNBURST`) into legitimate software updates distributed to thousands of organizations.',
    whyItMatters:
      'Transformed global software supply-chain security standards, SBOM adoption, and build-pipeline zero-trust controls.',
    referenceName: 'CISA Emergency Directive 21-01',
    referenceUrl: 'https://www.cisa.gov/news-events/directives/ed-21-01-mitigate-solarwinds-orion-code-compromise',
  },
  {
    id: 'hist-log4shell-2021',
    year: '2021',
    title: 'Log4Shell (CVE-2021-44228)',
    attackType: 'Remote Code Execution via JNDI Lookup',
    summary:
      'A critical flaw in Apache Log4j2 allowed attackers to trigger remote code execution simply by having an application log a crafted string.',
    whyItMatters:
      'Exposed how deeply hidden transitive open-source dependencies affect global enterprise risk and incident response readiness.',
    referenceName: 'NVD CVE-2021-44228',
    referenceUrl: 'https://nvd.nist.gov/vuln/detail/CVE-2021-44228',
  },
];

export const DEMO_STATISTICS: {
  sourceName: string;
  dateRange: string;
  caveat: string;
  byCategory: RadarStatEntry[];
} = {
  sourceName: 'Cyberzi Curated CISA KEV / NVD Sample Baseline (Demo Mode)',
  dateRange: 'Representative Multi-Year Advisory Subset (2023–2026)',
  caveat:
    'Represents publicly cataloged advisories in this curated dataset only—not the total volume of global cyber incidents.',
  byCategory: [
    { label: 'Perimeter & VPN Flaws', count: 38, percentage: 32 },
    { label: 'Identity & Token Abuse', count: 29, percentage: 24 },
    { label: 'Ransomware / Extortion', count: 24, percentage: 20 },
    { label: 'Supply Chain & CI/CD', count: 16, percentage: 13 },
    { label: 'Cloud Misconfiguration', count: 13, percentage: 11 },
  ],
};
