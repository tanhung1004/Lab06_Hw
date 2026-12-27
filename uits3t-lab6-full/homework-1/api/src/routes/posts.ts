import { Router } from 'express';
import { z } from 'zod';
import { Post } from '../models/Post.js';
import { publishPost } from '../lib/pusher.js';
import { persistIdempotently } from '../lib/idempotency.js';
import { verifyFirebaseToken } from '../middleware/auth.js';
import { env } from '../config.js';

export const postsRouter = Router();

export const createPostSchema = z.object({
  clientRequestId: z.string().uuid(),
  caption: z.string().trim().min(1).max(600),
  mediaUrl: z.string().url().max(2048).optional(),
  mediaType: z.enum(['image', 'video']).optional()
}).strict();

postsRouter.get('/', async (_req, res) => {
  if (Post.db.readyState !== 1) return res.status(503).json({ error: 'Post storage is unavailable.' });
  const posts = await Post.find().sort({ createdAt: -1 }).limit(50).lean();
  return res.json({ posts });
});

postsRouter.post('/', verifyFirebaseToken, async (req, res) => {
  if (Post.db.readyState !== 1) return res.status(503).json({ error: 'Post storage is unavailable.' });
  const parsed = createPostSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Post input is invalid.', issues: parsed.error.issues });
  if (!req.user) return res.status(401).json({ error: 'Authentication is required.' });

  const { record: created, duplicate } = await persistIdempotently(parsed.data.clientRequestId, {
    findByRequestId: async clientRequestId => await Post.findOne({ clientRequestId, userId: req.user!.uid }),
    insert: async () => await Post.create({ ...parsed.data, userId: req.user!.uid, username: req.user!.name })
  });
  const post = created.toObject();
  if (duplicate) return res.status(200).json({ post, duplicate: true });
  if (env.POSTS_CHANGE_STREAMS_ENABLED !== 'true') {
    try {
      await publishPost(post);
    } catch {
      console.warn('Post saved, but its realtime notification could not be published.');
    }
  }
  return res.status(201).json({ post });
});
