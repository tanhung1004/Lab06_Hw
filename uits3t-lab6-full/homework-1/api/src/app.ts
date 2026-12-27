import { initializeApp, cert, getApps } from 'firebase-admin/app';
import cors from 'cors';
import express, { type ErrorRequestHandler } from 'express';
import { v2 as cloudinary } from 'cloudinary';
import { env, firebaseConfigured, cloudinaryConfigured } from './config.js';
import mongoose from 'mongoose';
import { mediaRouter } from './routes/media.js';
import { postsRouter } from './routes/posts.js';
import { securityHeaders } from './middleware/securityHeaders.js';

if (firebaseConfigured && getApps().length === 0) {
  const account = JSON.parse(env.FIREBASE_SERVICE_ACCOUNT_JSON!) as {
    project_id: string; client_email: string; private_key: string;
  };
  initializeApp({
    credential: cert({
      projectId: account.project_id,
      clientEmail: account.client_email,
      privateKey: account.private_key.replace(/\\n/g, '\n')
    })
  });
}

if (cloudinaryConfigured) {
  cloudinary.config({
    cloud_name: env.CLOUDINARY_CLOUD_NAME,
    api_key: env.CLOUDINARY_API_KEY,
    api_secret: env.CLOUDINARY_API_SECRET,
    secure: true
  });
}

export const app = express();
const allowedOrigins = env.WEB_ORIGIN.split(',').map(origin => origin.trim()).filter(Boolean);
app.disable('x-powered-by');
app.use(securityHeaders);
app.use(cors({ origin: allowedOrigins }));
app.use(express.json({ limit: '32kb' }));

app.get('/health', (_req, res) => res.json({
  status: 'ok',
  services: { database: mongoose.connection.readyState === 1, firebase: firebaseConfigured, cloudinary: cloudinaryConfigured }
}));
app.use('/api/v2/media', mediaRouter);
app.use('/api/v2/posts', postsRouter);

app.use((_req, res) => res.status(404).json({ error: 'Route not found.' }));

const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  void _next;
  console.error('Request failed:', error instanceof Error ? error.name : 'Unknown error');
  const status = error && typeof error === 'object' && 'status' in error && typeof error.status === 'number'
    ? Math.min(599, Math.max(400, error.status))
    : 500;
  return res.status(status).json({ error: status === 413 ? 'The request body is too large.' : 'The request could not be completed.' });
};
app.use(errorHandler);
