import { serve } from '@hono/node-server';
import { serveStatic } from '@hono/node-server/serve-static';
import app from './src/app.js';

// Serve static frontend files from ./public in local Node.js environment
app.use('/*', serveStatic({ root: './public' }));

const port = Number(process.env.PORT) || 3000;
const hostname = process.env.HOST || '127.0.0.1';

console.log(`QA Playground server running on http://${hostname}:${port}`);

serve({
  fetch: app.fetch,
  port,
  hostname
});
