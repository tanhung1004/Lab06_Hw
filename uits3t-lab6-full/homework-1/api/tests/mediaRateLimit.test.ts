import { describe, expect, it, vi } from 'vitest';
import { readFile } from 'node:fs/promises';
import { createMediaRateLimit } from '../src/middleware/mediaRateLimit.js';

describe('optional Redis media-sign rate limit', () => {
  it('defines the append-only audit trigger and target/time composite index', async () => {
    const migration = await readFile(new URL('../../../bonus-homework-2/prisma/migrations/20261227000000_polyglot_identity_audit/migration.sql', import.meta.url), 'utf8');
    expect(migration).toContain('CREATE INDEX "audit_logs_target_id_action_timestamp_idx" ON "audit_logs"("target_id", "action_timestamp")');
    expect(migration).toContain('BEFORE UPDATE OR DELETE ON "audit_logs"');
    expect(migration).toContain("RAISE EXCEPTION 'audit_logs is append-only'");
  });

  it('uses one atomic Redis script and rejects requests over the configured limit', async () => {
    const evalScript = vi.fn().mockResolvedValue(3);
    const middleware = createMediaRateLimit({ eval: evalScript }, 2, 60);
    const req = { user: { uid: 'user-1' }, ip: '127.0.0.1' } as never;
    const headers = new Map<string, string>();
    const json = vi.fn();
    const status = vi.fn().mockReturnValue({ json });
    const res = { setHeader: (key: string, value: string) => headers.set(key, value), status } as never;
    const next = vi.fn();
    await middleware(req, res, next);
    expect(evalScript).toHaveBeenCalledWith(expect.stringContaining('redis.call(\'INCR\''), {
      keys: ['media-sign:user-1'], arguments: ['60']
    });
    expect(headers.get('RateLimit-Remaining')).toBe('0');
    expect(status).toHaveBeenCalledWith(429);
    expect(next).not.toHaveBeenCalled();
  });
});
