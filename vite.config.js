import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// Runs api/ai.js locally the same way Vercel runs it in production.
function localApi() {
  return {
    name: 'local-api',
    configureServer(server) {
      server.middlewares.use('/api/ai', (req, res) => {
        let raw = '';
        req.on('data', (chunk) => (raw += chunk));
        req.on('end', async () => {
          try { req.body = raw ? JSON.parse(raw) : {}; } catch { req.body = {}; }
          res.status = (code) => { res.statusCode = code; return res; };
          res.json = (obj) => {
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify(obj));
          };
          const mod = await server.ssrLoadModule('/api/ai.js');
          await mod.default(req, res);
        });
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  Object.assign(process.env, loadEnv(mode, process.cwd(), ''));
  return { plugins: [react(), localApi()] };
});
