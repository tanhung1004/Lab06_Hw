import type { NextFunction, Request, Response } from 'express';
import { createClient } from 'redis';
import { env } from '../config.js';

interface RedisEvalClient {
  eval(script: string, options: { keys: string[]; arguments: string[] }): Promise<unknown>;
}

const INCREMENT_AND_EXPIRE = `
local count = redis.call('INCR', KEYS[1])
if count == 1 then redis.call('EXPIRE', KEYS[1], ARGV[1]) end
return count
`;

export function createMediaRateLimit(client: RedisEvalClient, limit = 10, windowSeconds = 60) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const identity = req.user?.uid ?? req.ip ?? 'unknown';
      const count = Number(await client.eval(INCREMENT_AND_EXPIRE, {
        keys: [`media-sign:${identity}`], arguments: [String(windowSeconds)]
      }));
      res.setHeader('RateLimit-Limit', String(limit));
      res.setHeader('RateLimit-Remaining', String(Math.max(0, limit - count)));
      if (count > limit) return res.status(429).json({ error: 'Media signing rate limit exceeded.' });
      return next();
    } catch {
      return res.status(503).json({ error: 'Rate limit service is unavailable.' });
    }
  };
}

const client = env.REDIS_URL ? createClient({ url: env.REDIS_URL }) : null;
client?.on('error', error => console.error('Redis rate limiter error:', error.message));

export async function connectRateLimitStore() {
  if (!client || client.isOpen) return;
  try { await client.connect(); }
  catch (error) { console.error('Redis rate limiter unavailable:', error instanceof Error ? error.message : 'Unknown error'); }
}

export async function closeRateLimitStore() {
  if (client?.isOpen) await client.quit();
}

export const mediaSignRateLimit = (req: Request, res: Response, next: NextFunction) => {
  if (!client) return next();
  if (!client.isReady) return res.status(503).json({ error: 'Rate limit service is unavailable.' });
  return createMediaRateLimit(client)(req, res, next);
};
