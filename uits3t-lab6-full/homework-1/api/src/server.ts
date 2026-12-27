import dotenv from 'dotenv';
import { resolve } from 'node:path';

// All workspaces load the same local environment file from the monorepo root.
dotenv.config({ path: resolve(process.cwd(), '../../.env') });

const [{ default: mongoose }, { app }, { env }, { Post }, { startPostChangeStream }, { connectRateLimitStore, closeRateLimitStore }] = await Promise.all([
  import('mongoose'),
  import('./app.js'),
  import('./config.js'),
  import('./models/Post.js'),
  import('./lib/postChangeStream.js'),
  import('./middleware/mediaRateLimit.js')
]);

if (env.MONGODB_URI) {
  await mongoose.connect(env.MONGODB_URI);
}
await connectRateLimitStore();
const stopPostChangeStream = env.POSTS_CHANGE_STREAMS_ENABLED === 'true' && mongoose.connection.readyState === 1
  ? startPostChangeStream(resumeAfter => Post.watch([], {
    fullDocument: 'updateLookup',
    ...(resumeAfter ? { resumeAfter } : {})
  }), {
    load: async () => (await mongoose.connection.collection<{ _id: string; resumeToken?: unknown }>('change_stream_checkpoints').findOne({ _id: 'posts' }))?.resumeToken,
    save: async resumeToken => { await mongoose.connection.collection<{ _id: string; resumeToken?: unknown; updatedAt?: Date }>('change_stream_checkpoints').updateOne({ _id: 'posts' }, { $set: { resumeToken, updatedAt: new Date() } }, { upsert: true }); }
  })
  : undefined;

const server = app.listen(env.PORT, () => {
  console.info(`HW1 API listening on http://localhost:${env.PORT}`);
});

const shutdown = async () => {
  await new Promise<void>(resolve => server.close(() => resolve()));
  await stopPostChangeStream?.();
  await mongoose.disconnect();
  await closeRateLimitStore();
};

process.on('SIGINT', () => void shutdown());
process.on('SIGTERM', () => void shutdown());
