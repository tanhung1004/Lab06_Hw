import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { app } from '../src/app.js';
import { Post } from '../src/models/Post.js';
import { createPostSchema } from '../src/routes/posts.js';
import { createUploadSignature, SIGN_FOLDER, SIGN_TTL_SECONDS, signInputSchema } from '../src/routes/media.js';

describe('Homework 1 API contracts', () => {
  it('rejects unsigned media-sign requests with HTTP 401', async () => {
    const response = await request(app).post('/api/v2/media/sign').send({ resourceType: 'image' });
    expect(response.status).toBe(401);
  });

  it('rejects unauthenticated post mutations with HTTP 401', async () => {
    const response = await request(app).post('/api/v2/posts').send({ caption: 'Evidence' });
    expect(response.status).toBe(401);
  });

  it('defines timestamps and the newest-first feed index', () => {
    expect(Post.schema.options.timestamps).toBe(true);
    expect(Post.schema.indexes().some(([keys]) => JSON.stringify(keys) === JSON.stringify({ createdAt: -1 }))).toBe(true);
  });

  it('accepts valid post input and rejects blank captions and unknown fields', () => {
    expect(createPostSchema.safeParse({ caption: 'A documented update' }).success).toBe(true);
    expect(createPostSchema.safeParse({ caption: '   ' }).success).toBe(false);
    expect(createPostSchema.safeParse({ caption: 'Valid', admin: true }).success).toBe(false);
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
});
