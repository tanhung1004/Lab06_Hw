import { v2 as cloudinary } from 'cloudinary';
import express, { Router } from 'express';
import { cloudinaryConfigured, env } from '../config.js';
import { verifyFirebaseToken } from '../middleware/auth.js';
import { mediaSignRateLimit } from '../middleware/mediaRateLimit.js';
import { magicByteSniffer } from '../middleware/magicByteSniffer.js';
import { z } from 'zod';

export const mediaRouter = Router();
export const SIGN_FOLDER = 'evidence-feed';
export const SIGN_TTL_SECONDS = 3600;
export const signInputSchema = z.object({
  resourceType: z.enum(['image', 'video']).default('image'),
  fileName: z.string().trim().min(1).max(255).optional()
}).strict();

export function createUploadSignature(timestamp: number, apiSecret: string) {
  const paramsToSign = { folder: SIGN_FOLDER, timestamp };
  return cloudinary.utils.api_sign_request(paramsToSign, apiSecret);
}

mediaRouter.post('/sign', verifyFirebaseToken, mediaSignRateLimit, (req, res) => {
  if (!cloudinaryConfigured) return res.status(503).json({ error: 'Cloudinary upload is not configured.' });
  const parsed = signInputSchema.safeParse(req.body ?? {});
  if (!parsed.success) return res.status(400).json({ error: 'Upload input is invalid.' });

  const { resourceType } = parsed.data;
  const timestamp = Math.floor(Date.now() / 1000);
  const folder = SIGN_FOLDER;
  const signature = createUploadSignature(timestamp, env.CLOUDINARY_API_SECRET!);

  return res.json({
    signature,
    timestamp,
    folder,
    apiKey: env.CLOUDINARY_API_KEY,
    cloudName: env.CLOUDINARY_CLOUD_NAME,
    resourceType,
    ttl: SIGN_TTL_SECONDS
  });
});

mediaRouter.post('/upload-verified-image', verifyFirebaseToken, mediaSignRateLimit, (req, res, next) => {
  express.raw({ type: () => true, limit: '25mb' })(req, res, error => error ? next(error) : next());
}, magicByteSniffer, (req, res, next) => {
  if (!cloudinaryConfigured) return res.status(503).json({ error: 'Cloudinary upload is not configured.' });
  const mimeType = res.locals.verifiedImageMime as 'image/jpeg' | 'image/png';
  const upload = cloudinary.uploader.upload_stream({ folder: SIGN_FOLDER, resource_type: 'image' }, (error, result) => {
    if (error || !result?.secure_url) return next(new Error('Verified image upload failed.'));
    return res.status(201).json({ mediaUrl: result.secure_url, mediaType: mimeType });
  });
  upload.end(req.body as Buffer);
});
