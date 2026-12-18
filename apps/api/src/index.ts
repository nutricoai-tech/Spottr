import { buildServer } from './server.js';

const PORT = Number(process.env.PORT || 4000);
const HOST = process.env.HOST || '0.0.0.0';

const { app } = buildServer();

app
  .listen({ port: PORT, host: HOST })
  .then(() => {
    console.log(`AthleOS API running on http://${HOST}:${PORT} (region: ${process.env.AWS_REGION || 'me-central-1'})`);
  })
  .catch((err) => {
    console.error('Failed to start AthleOS API:', err);
    process.exit(1);
  });
