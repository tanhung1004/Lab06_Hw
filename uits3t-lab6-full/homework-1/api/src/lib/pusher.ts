import Pusher from 'pusher';
import { env, pusherConfigured } from '../config.js';

export const pusher = pusherConfigured ? new Pusher({
  appId: env.PUSHER_APP_ID!,
  key: env.PUSHER_KEY!,
  secret: env.PUSHER_SECRET!,
  cluster: env.PUSHER_CLUSTER!,
  useTLS: true
}) : null;

export async function publishPost(post: unknown) {
  if (!pusher) return;
  await pusher.trigger('evidence-feed', 'post-created', post);
}
