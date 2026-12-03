import { Router } from 'express';
import {
  DEMO_INCIDENTS,
  DEMO_STATISTICS,
  DEMO_VULNERABILITIES,
  MAJOR_HISTORICAL_EVENTS,
  type RadarStatEntry,
  type RadarVulnerabilityItem,
} from '../data/radarDemoData.js';

export const radarRouter = Router();

interface CachedRadarState {
  expiresAt: number;
  data: {
    feedMode: 'live-cached' | 'demo-fallback';
    feedNotice: string;
    lastUpdated: string;
    cacheTtlMinutes: number;
    incidents: typeof DEMO_INCIDENTS;
    vulnerabilities: RadarVulnerabilityItem[];
    statistics: typeof DEMO_STATISTICS;
    majorEvents: typeof MAJOR_HISTORICAL_EVENTS;
  };
}

let radarCache: CachedRadarState | null = null;
const CACHE_TTL_MS = 30 * 60 * 1000;

interface CisaKevCatalog {
  catalogVersion?: string;
  dateReleased?: string;
  vulnerabilities?: Array<{
    cveID: string;
    vendorProject: string;
    product: string;
    vulnerabilityName: string;
    dateAdded: string;
    shortDescription: string;
    knownRansomwareCampaignUse?: string;
  }>;
}

async function fetchCisaKev(): Promise<{
  vulnerabilities: RadarVulnerabilityItem[];
  statistics: typeof DEMO_STATISTICS;
  catalogDate: string;
} | null> {
  try {
    const response = await fetch(
      'https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json',
      {
        signal: AbortSignal.timeout(4500),
        headers: {
          Accept: 'application/json',
          'User-Agent': 'Cyberzi-Exhibition-Platform/1.0',
        },
      }
    );
    if (!response.ok) return null;
    const json = (await response.json()) as CisaKevCatalog;
    if (!Array.isArray(json.vulnerabilities) || json.vulnerabilities.length === 0) {
      return null;
    }

    const sorted = [...json.vulnerabilities].sort((a, b) =>
      b.dateAdded.localeCompare(a.dateAdded)
    );
    const recent = sorted.slice(0, 8).map((item): RadarVulnerabilityItem => {
      const ransomwareFlag = item.knownRansomwareCampaignUse === 'Known';
      return {
        cveId: item.cveID,
        title: item.vulnerabilityName,
        vendorProduct: `${item.vendorProject} ${item.product}`.trim(),
        summary: item.shortDescription,
        severity: ransomwareFlag ? 'Critical' : 'High',
        publishedDate: item.dateAdded,
        knownExploited: true,
        sourceName: 'CISA KEV Catalog',
        sourceUrl: `https://nvd.nist.gov/vuln/detail/${encodeURIComponent(item.cveID)}`,
      };
    });

    // Aggregate top vendors across last 120 KEV entries honestly
    const slice120 = sorted.slice(0, 120);
    const vendorCounts = new Map<string, number>();
    for (const entry of slice120) {
      const vendor = entry.vendorProject || 'Other';
      vendorCounts.set(vendor, (vendorCounts.get(vendor) || 0) + 1);
    }
    const topVendors = [...vendorCounts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
    const totalTop = slice120.length || 1;
    const byCategory: RadarStatEntry[] = topVendors.map(([label, count]) => ({
      label,
      count,
      percentage: Math.round((count / totalTop) * 100),
    }));

    const oldestDate = slice120[slice120.length - 1]?.dateAdded || '';
    const newestDate = slice120[0]?.dateAdded || '';

    return {
      vulnerabilities: recent,
      catalogDate: json.dateReleased || new Date().toISOString(),
      statistics: {
        sourceName: 'CISA Known Exploited Vulnerabilities (KEV) Catalog',
        dateRange: oldestDate && newestDate ? `${oldestDate} to ${newestDate} (Latest 120 KEV additions)` : 'Latest 120 KEV additions',
        caveat:
          'Counts reflect vulnerabilities added to CISA KEV by affected vendor—not total cyber incidents or product insecurity rankings.',
        byCategory,
      },
    };
  } catch {
    return null;
  }
}

radarRouter.get('/', async (req, res) => {
  const forceDemo = req.query.mode === 'demo';
  const now = Date.now();

  if (!forceDemo && radarCache && radarCache.expiresAt > now) {
    return res.json(radarCache.data);
  }

  const liveKev = forceDemo ? null : await fetchCisaKev();
  const payload: CachedRadarState['data'] = liveKev
    ? {
        feedMode: 'live-cached',
        feedNotice:
          'Vulnerability feed and vendor counts refreshed from official CISA KEV API (cached 30 minutes). Incident summaries and illustrative regional markers remain curated advisory digests.',
        lastUpdated: new Date().toISOString(),
        cacheTtlMinutes: 30,
        incidents: DEMO_INCIDENTS,
        vulnerabilities: liveKev.vulnerabilities,
        statistics: liveKev.statistics,
        majorEvents: MAJOR_HISTORICAL_EVENTS,
      }
    : {
        feedMode: 'demo-fallback',
        feedNotice: forceDemo
          ? 'Demo mode active: displaying curated, source-attributed threat advisories and CVE snapshots.'
          : 'External CISA/NVD feeds are unreachable or offline in this environment. Displaying verified cached/demo dataset with source attribution.',
        lastUpdated: new Date().toISOString(),
        cacheTtlMinutes: 30,
        incidents: DEMO_INCIDENTS,
        vulnerabilities: DEMO_VULNERABILITIES,
        statistics: DEMO_STATISTICS,
        majorEvents: MAJOR_HISTORICAL_EVENTS,
      };

  if (!forceDemo) {
    radarCache = {
      expiresAt: now + CACHE_TTL_MS,
      data: payload,
    };
  }

  return res.json(payload);
});
