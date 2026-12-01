import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import { createServer as createViteServer } from 'vite';
import { serviceRequestSchema, type ServiceRequest } from './src/lib/service-request.ts';

interface StoredRequest {
  referenceCode: string;
  receivedAt: string;
  request: ServiceRequest;
}

const PORT = 3000;
const recentRequests: StoredRequest[] = [];
const MAX_STORED_REQUESTS = 200;

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '32kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/service-request', (req, res) => {
    const parsed = serviceRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      const fieldErrors: Partial<Record<keyof ServiceRequest, string>> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof ServiceRequest | undefined;
        if (key && !fieldErrors[key]) {
          fieldErrors[key] = issue.message;
        }
      }
      res.status(400).json({
        ok: false,
        error: 'Please check the highlighted fields and try again.',
        fieldErrors,
      });
      return;
    }

    const referenceCode = `VE-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const receivedAt = new Date().toISOString();

    recentRequests.unshift({
      referenceCode,
      receivedAt,
      request: parsed.data,
    });
    if (recentRequests.length > MAX_STORED_REQUESTS) {
      recentRequests.length = MAX_STORED_REQUESTS;
    }

    res.status(201).json({
      ok: true,
      referenceCode,
      receivedAt,
    });
  });

  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Application build not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
