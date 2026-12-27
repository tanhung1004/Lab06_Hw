import { createServer } from 'vite';

export default async function globalSetup() {
  const server = await createServer({
    configFile: 'homework-3/web/vite.config.ts',
    root: 'homework-3/web',
    server: { host: '127.0.0.1', port: 5174, strictPort: true }
  });
  await server.listen();
  return async () => { await server.close(); };
}
