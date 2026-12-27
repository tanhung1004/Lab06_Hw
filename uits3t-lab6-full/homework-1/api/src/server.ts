import 'dotenv/config';
import mongoose from 'mongoose';
import { app } from './app.js';
import { env } from './config.js';

if (env.MONGODB_URI) {
  await mongoose.connect(env.MONGODB_URI);
  console.info('MongoDB connected.');
} else {
  console.warn('MONGODB_URI is not set; post routes will report the database as unavailable.');
}

const server = app.listen(env.PORT, '127.0.0.1', () => {
  console.info(`Homework 1 API listening on http://127.0.0.1:${env.PORT}`);
});

async function shutdown() {
  server.close();
  await mongoose.disconnect();
  process.exit(0);
}
process.on('SIGINT', () => { void shutdown(); });
process.on('SIGTERM', () => { void shutdown(); });
