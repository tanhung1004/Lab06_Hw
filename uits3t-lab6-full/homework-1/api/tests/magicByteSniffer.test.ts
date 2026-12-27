import express from 'express';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { magicByteSniffer } from '../src/middleware/magicByteSniffer.js';

const app = express();
app.post('/inspect', express.raw({ type: () => true, limit: '25mb' }), magicByteSniffer, (_req, res) => res.json({ mimeType: res.locals.verifiedImageMime }));

describe('magic-byte image verification', () => {
  it('accepts JPEG and PNG signatures when the declared type matches', async () => {
    const jpeg = await request(app).post('/inspect').set('Content-Type', 'image/jpeg').send(Buffer.from([0xff, 0xd8, 0xff, 0x00, 0x00, 0x00, 0x00, 0x00]));
    const png = await request(app).post('/inspect').set('Content-Type', 'image/png').send(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
    expect(jpeg.status).toBe(200);
    expect(png.status).toBe(200);
  });

  it('rejects spoofed MIME types, short buffers, and unsupported signatures', async () => {
    const spoofed = await request(app).post('/inspect').set('Content-Type', 'image/png').send(Buffer.from([0xff, 0xd8, 0xff, 0x00, 0x00, 0x00, 0x00, 0x00]));
    const short = await request(app).post('/inspect').set('Content-Type', 'image/jpeg').send(Buffer.from([0xff, 0xd8]));
    const unsupported = await request(app).post('/inspect').set('Content-Type', 'image/gif').send(Buffer.from('GIF89a!!'));
    expect(spoofed.status).toBe(415);
    expect(short.status).toBe(415);
    expect(unsupported.status).toBe(415);
  });
});
