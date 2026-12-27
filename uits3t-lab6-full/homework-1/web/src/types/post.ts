import { z } from 'zod';

export const PostSchema = z.object({
  _id: z.string(),
  clientRequestId: z.string().uuid().optional(),
  syncState: z.enum(['pending', 'retry-exhausted', 'draft']).optional(),
  username: z.string(),
  handle: z.string(),
  initials: z.string(),
  tone: z.string(),
  createdAt: z.string(),
  caption: z.string(),
  category: z.string(),
  likes: z.number().int().nonnegative(),
  comments: z.number().int().nonnegative(),
  mediaUrl: z.string().optional()
});

export type Post = z.infer<typeof PostSchema>;
