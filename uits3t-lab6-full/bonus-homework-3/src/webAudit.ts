import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';

export async function auditPreviewRoute(url: string, allowedHosts: ReadonlySet<string>) {
  const parsed = new URL(url);
  if (!['http:', 'https:'].includes(parsed.protocol) || !allowedHosts.has(parsed.hostname)) throw new Error('Preview host is not allowlisted.');
  const browser = await chromium.launch({ headless: true });
  try {
    const context = await browser.newContext();
    const page = await context.newPage();
    await page.goto(parsed.toString(), { waitUntil: 'domcontentloaded', timeout: 20_000 });
    const snapshot = await page.locator('body').ariaSnapshot();
    const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
    await page.evaluate(() => {
      const values: { lcp?: number; inp?: number; cls?: number } = {};
      Object.assign(window, { __hwVitals: values });
      try {
        new PerformanceObserver(list => {
          const entry = list.getEntries().at(-1);
          if (entry) values.lcp = Math.round(entry.startTime);
        }).observe({ type: 'largest-contentful-paint', buffered: true });
        new PerformanceObserver(list => {
          const entries = list.getEntries() as PerformanceEventTiming[];
          const longest = entries.reduce((duration, entry) => Math.max(duration, entry.duration), 0);
          if (longest) values.inp = Math.round(longest);
        }).observe({ type: 'event', buffered: true, durationThreshold: 16 } as PerformanceObserverInit & { durationThreshold: number });
        new PerformanceObserver(list => {
          const shifts = list.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean })[];
          values.cls = Number(shifts.filter(entry => !entry.hadRecentInput).reduce((sum, entry) => sum + entry.value, values.cls ?? 0).toFixed(3));
        }).observe({ type: 'layout-shift', buffered: true });
      } catch { /* The browser can lack one entry type in some environments. */ }
    });
    await page.getByRole('button').first().click({ timeout: 2_000 }).catch(() => undefined);
    await page.waitForTimeout(1_000);
    const vitals = await page.evaluate(() => (window as Window & { __hwVitals?: { lcp?: number; inp?: number; cls?: number } }).__hwVitals ?? {});
    return { url: parsed.toString(), title: await page.title(), snapshot, violations: axe.violations.map(item => ({ id: item.id, impact: item.impact, help: item.help })), vitals };
  } finally {
    await browser.close();
  }
}
