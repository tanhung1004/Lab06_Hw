import type { NextFunction, Request, Response } from 'express';
import { getAuth } from 'firebase-admin/auth';

declare global {
  namespace Express {
    interface Request { user?: { uid: string; name: string } }
  }
}

export async function verifyFirebaseToken(req: Request, res: Response, next: NextFunction) {
  const authorization = req.header('authorization');
  const token = authorization?.match(/^Bearer\s+(.+)$/i)?.[1];
  if (!token) return res.status(401).json({ error: 'A Firebase Bearer token is required.' });

  try {
    const decoded = await getAuth().verifyIdToken(token);
    req.user = { uid: decoded.uid, name: decoded.name ?? decoded.email?.split('@')[0] ?? 'Community member' };
    return next();
  } catch {
    return res.status(401).json({ error: 'The Firebase token is invalid or expired.' });
  }
}
