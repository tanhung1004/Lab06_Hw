import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import { z } from 'zod';

export const auditWcagRouteInput = z.object({
  url: z.string().url().refine(value => ['http:', 'https:'].includes(new URL(value).protocol), 'URL must use HTTP or HTTPS'),
  timeoutMs: z.number().int().min(1000).max(30000).default(10000)
});

export async function auditWcagRoute(input: z.infer<typeof auditWcagRouteInput>) {
  const browser = await chromium.launch({ headless: true });
  try {
    const context = await browser.newContext();
    const page = await context.newPage();
    await page.goto(input.url, { waitUntil: 'domcontentloaded', timeout: input.timeoutMs });
    const snapshot = await page.locator('body').ariaSnapshot();
    const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
    const violations = axe.violations.map(violation => ({
      id: violation.id,
      impact: violation.impact,
      description: violation.description,
      help: violation.help,
      nodes: violation.nodes.map(node => ({ target: node.target, summary: node.failureSummary }))
    }));
    return { url: input.url, title: await page.title(), snapshot, violationCount: violations.length, violations };
  } finally {
    await browser.close();
  }
}
