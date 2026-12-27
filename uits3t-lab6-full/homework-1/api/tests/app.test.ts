import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { app } from '../src/app.js';
import { Post } from '../src/models/Post.js';
import { createPostSchema } from '../src/routes/posts.js';
import { createUploadSignature, SIGN_FOLDER, SIGN_TTL_SECONDS, signInputSchema } from '../src/routes/media.js';
import { persistIdempotently } from '../src/lib/idempotency.js';

describe('Homework 1 API contracts', () => {
  it('rejects unsigned media-sign requests with HTTP 401', async () => {
    const response = await request(app).post('/api/v2/media/sign').send({ resourceType: 'image' });
    expect(response.status).toBe(401);
  });

  it('rejects unauthenticated post mutations with HTTP 401', async () => {
    const response = await request(app).post('/api/v2/posts').send({ caption: 'Evidence' });
    expect(response.status).toBe(401);
  });

  it('sends baseline anti-sniffing and API-only content policy headers', async () => {
    const response = await request(app).get('/health');
    expect(response.headers['x-content-type-options']).toBe('nosniff');
    expect(response.headers['content-security-policy']).toContain("default-src 'none'");
  });

  it('allows configured browser origins and omits CORS approval for other origins', async () => {
    const allowed = await request(app).get('/health').set('Origin', 'http://localhost:5173');
    const blocked = await request(app).get('/health').set('Origin', 'https://untrusted.example');
    expect(allowed.headers['access-control-allow-origin']).toBe('http://localhost:5173');
    expect(blocked.headers['access-control-allow-origin']).toBeUndefined();
  });

  it('defines timestamps and the newest-first feed index', () => {
    expect(Post.schema.options.timestamps).toBe(true);
    expect(Post.schema.indexes().some(([keys]) => JSON.stringify(keys) === JSON.stringify({ createdAt: -1 }))).toBe(true);
    expect(Post.schema.indexes().some(([keys, options]) => JSON.stringify(keys) === JSON.stringify({ clientRequestId: 1 }) && options.unique === true)).toBe(true);
  });

  it('accepts valid post input and rejects blank captions and unknown fields', () => {
    const clientRequestId = '7f9b1a30-d467-4f3d-83e4-71a3b2c48c50';
    expect(createPostSchema.safeParse({ clientRequestId, caption: 'A documented update' }).success).toBe(true);
    expect(createPostSchema.safeParse({ clientRequestId, caption: '   ' }).success).toBe(false);
    expect(createPostSchema.safeParse({ clientRequestId, caption: 'Valid', admin: true }).success).toBe(false);
  });

  it('signs only the fixed upload folder and timestamp contract', () => {
    const timestamp = 1_800_000_000;
    const signature = createUploadSignature(timestamp, 'test-secret');
    expect(signature).toMatch(/^[a-f0-9]{40}$/);
    expect(SIGN_FOLDER).toBe('evidence-feed');
    expect(SIGN_TTL_SECONDS).toBe(3600);
    expect(signInputSchema.safeParse({ resourceType: 'video', fileName: 'clip.mp4' }).success).toBe(true);
    expect(signInputSchema.safeParse({ resourceType: 'video', folder: 'other' }).success).toBe(false);
  });

  it('reports unavailable storage instead of hanging when MongoDB is not connected', async () => {
    const response = await request(app).get('/api/v2/posts');
    expect(response.status).toBe(503);
  });

  it('returns an existing result for a repeated idempotency key', async () => {
    const existing = { id: 'saved-once' };
    let inserted = false;
    const result = await persistIdempotently('request-key', {
      findByRequestId: async () => existing,
      insert: async () => { inserted = true; return { id: 'duplicate' }; }
    });
    expect(result).toEqual({ record: existing, duplicate: true });
    expect(inserted).toBe(false);
  });

  it('recovers a duplicate-key race by reading the first stored result', async () => {
    const existing = { id: 'winner' };
    let lookups = 0;
    const result = await persistIdempotently('request-key', {
      findByRequestId: async () => (++lookups === 1 ? null : existing),
      insert: async () => { throw Object.assign(new Error('duplicate key'), { code: 11000 }); }
    });
    expect(result).toEqual({ record: existing, duplicate: true });
    expect(lookups).toBe(2);
  });
});
