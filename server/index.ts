import { createApp } from './app.ts';

const PORT = Number(process.env.API_PORT || process.env.PORT) || 3001;
const app = createApp({ attachErrorHandler: true, autoSeed: true });

app.listen(PORT, '0.0.0.0', () => {
  console.log(`[HUST Nihongo API] Running on http://localhost:${PORT}/api/v1/health | Code by: Cuongdev1108`);
});
