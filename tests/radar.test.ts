import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { createApp } from '../server/app.js';
import { SqliteOzStore } from '../server/storage/sqliteStore.js';

describe('Cyber Radar API', () => {
  it('returns curated demo dataset with source links, caveats, and separated historical events', async () => {
    const store = new SqliteOzStore(':memory:');
    const app = createApp({ store, serveStatic: false });

    const res = await request(app).get('/api/radar?mode=demo');
    expect(res.status).toBe(200);
    expect(res.body.feedMode).toBe('demo-fallback');
    expect(res.body.incidents.length).toBeGreaterThan(0);
    expect(res.body.vulnerabilities.length).toBeGreaterThan(0);
    expect(res.body.majorEvents.length).toBeGreaterThan(0);
    expect(res.body.statistics.caveat).toBeTruthy();

    for (const inc of res.body.incidents) {
      expect(inc.sourceUrl).toMatch(/^https:\/\//);
    }
    for (const v of res.body.vulnerabilities) {
      expect(v.cveId).toMatch(/^CVE-/);
      expect(v.sourceUrl).toMatch(/^https:\/\//);
    }
  });
});
