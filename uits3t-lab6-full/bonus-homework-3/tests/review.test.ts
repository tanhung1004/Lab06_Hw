import { describe, expect, it } from 'vitest';
import { reviewDiff } from '../src/review.js';
import { auditPreviewRoute } from '../src/webAudit.js';

describe('read-only PR review helpers', () => {
  it('uses a deterministic offline review when Gemini is not configured', async () => {
    expect(await reviewDiff('const label = "Submit";', '')).toContain('model review was skipped');
    expect(await reviewDiff('const api_key = "0123456789abcdef";', '')).toContain('hard-coded credential');
  });

  it('rejects preview hosts outside the allowlist before opening a browser', async () => {
    await expect(auditPreviewRoute('https://attacker.example', new Set(['localhost']))).rejects.toThrow('not allowlisted');
  });
});
