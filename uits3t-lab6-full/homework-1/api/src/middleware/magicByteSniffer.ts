import type { RequestHandler } from 'express';

export type VerifiedImageMime = 'image/jpeg' | 'image/png';

export function detectImageMime(buffer: Uint8Array): VerifiedImageMime | null {
  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return 'image/jpeg';
  if (buffer.length >= 8 && buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47 && buffer[4] === 0x0d && buffer[5] === 0x0a && buffer[6] === 0x1a && buffer[7] === 0x0a) return 'image/png';
  return null;
}

export const magicByteSniffer: RequestHandler = (req, res, next) => {
  if (!Buffer.isBuffer(req.body) || req.body.length < 8) return res.status(415).json({ error: 'Image bytes are missing or too short.' });
  const detected = detectImageMime(req.body);
  if (!detected) return res.status(415).json({ error: 'Only JPEG and PNG image signatures are accepted.' });
  const declared = req.headers['content-type']?.split(';', 1)[0]?.trim().toLowerCase();
  if (declared !== detected) return res.status(415).json({ error: 'Image content does not match its declared media type.' });
  res.locals.verifiedImageMime = detected;
  return next();
};
