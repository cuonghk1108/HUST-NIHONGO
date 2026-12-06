import express from 'express';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { createApp } from './server/app.ts';
import { errorHandler } from './server/middleware/errorHandler.ts';
import { attachArenaWebSocketServer } from './server/services/arenaWsServer.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;

async function startServer(): Promise<void> {
  const app = createApp({ attachErrorHandler: false, autoSeed: true });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.use(errorHandler);

  const httpServer = http.createServer(app);
  attachArenaWebSocketServer(httpServer);

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`HUST Nihongo full-stack server running at http://localhost:${PORT} | Code by: Cuongdev1108`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start HUST Nihongo server:', err);
  process.exit(1);
});
