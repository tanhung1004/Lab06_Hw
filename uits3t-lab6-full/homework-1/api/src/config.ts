import { z } from 'zod';

const optionalNonEmpty = z.string().trim().transform(value => value || undefined).optional();

const envSchema = z.object({
  PORT: z.coerce.number().int().min(1).max(65535).default(4001),
  MONGODB_URI: optionalNonEmpty,
  DATABASE_URL: optionalNonEmpty,
  REDIS_URL: optionalNonEmpty,
  POSTS_CHANGE_STREAMS_ENABLED: z.enum(['true', 'false']).default('false'),
  FIREBASE_PROJECT_ID: optionalNonEmpty,
  FIREBASE_SERVICE_ACCOUNT_JSON: optionalNonEmpty,
  CLOUDINARY_CLOUD_NAME: optionalNonEmpty,
  CLOUDINARY_API_KEY: optionalNonEmpty,
  CLOUDINARY_API_SECRET: optionalNonEmpty,
  PUSHER_APP_ID: optionalNonEmpty,
  PUSHER_KEY: optionalNonEmpty,
  PUSHER_SECRET: optionalNonEmpty,
  PUSHER_CLUSTER: optionalNonEmpty,
  WEB_ORIGIN: z.string().default('http://localhost:5173')
});

const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
  throw new Error(`Invalid API environment: ${parsed.error.issues.map(issue => issue.path.join('.')).join(', ')}`);
}

export const env = parsed.data;
export const firebaseConfigured = Boolean(env.FIREBASE_PROJECT_ID && env.FIREBASE_SERVICE_ACCOUNT_JSON);
export const cloudinaryConfigured = Boolean(env.CLOUDINARY_CLOUD_NAME && env.CLOUDINARY_API_KEY && env.CLOUDINARY_API_SECRET);
export const pusherConfigured = Boolean(env.PUSHER_APP_ID && env.PUSHER_KEY && env.PUSHER_SECRET && env.PUSHER_CLUSTER);
