import dotenv from 'dotenv';
import { resolve } from 'node:path';

// All workspaces load the same local environment file from the monorepo root.
dotenv.config({ path: resolve(process.cwd(), '../../.env') });

const [{ default: mongoose }, { app }, { env }] = await Promise.all([
  import('mongoose'),
  import('./app.js'),
  import('./config.js')
]);

if (env.MONGODB_URI) {
  await mongoose.connect(env.MONGODB_URI);
}

const server = app.listen(env.PORT, () => {
  console.info(`HW1 API listening on http://localhost:${env.PORT}`);
});

const shutdown = async () => {
  server.close();
  await mongoose.disconnect();
};

process.on('SIGINT', () => void shutdown());
process.on('SIGTERM', () => void shutdown());
