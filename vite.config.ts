import { defineConfig, loadEnv, Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, URL } from 'node:url';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { processFoodScanRequest } from './server/scanFoodCore';
import { processSayaarGuideRequest } from './server/sayaarGuideCore';

const MAX_RAW_BODY_BYTES = 7_500_000;

function parseDotEnvFile(filePath: string): Record<string, string> {
  if (!existsSync(filePath)) return {};
  try {
    const raw = readFileSync(filePath, 'utf8').replace(/^\uFEFF/, '');
    const out: Record<string, string> = {};
    for (const line of raw.split(/\r?\n/)) {
      let trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      if (trimmed.startsWith('export ')) trimmed = trimmed.slice(7).trim();
      const eqIdx = trimmed.indexOf('=');
      if (eqIdx <= 0) continue;
      const key = trimmed.slice(0, eqIdx).trim();
      let val = trimmed.slice(eqIdx + 1).trim();

      if (val.startsWith('"') && val.endsWith('"') && val.length >= 2) {
        val = val.slice(1, -1);
      } else if (val.startsWith("'") && val.endsWith("'") && val.length >= 2) {
        val = val.slice(1, -1);
      } else {
        const hashIdx = val.indexOf(' #');
        if (hashIdx >= 0) val = val.slice(0, hashIdx).trim();
      }

      if (key && val) out[key] = val;
    }
    return out;
  } catch {
    return {};
  }
}

function mergeNonEmptyEnv(
  ...sources: Array<Record<string, string | undefined>>
): Record<string, string | undefined> {
  const merged: Record<string, string | undefined> = {};
  for (const src of sources) {
    for (const [k, v] of Object.entries(src)) {
      if (typeof v === 'string' && v.trim() !== '') {
        merged[k] = v.trim();
      }
    }
  }
  return merged;
}

function getFreshServerEnv(
  mode: string,
  baseEnv: Record<string, string | undefined>
): Record<string, string | undefined> {
  const cwd = process.cwd();
  const viteLoaded = loadEnv(mode, cwd, '');
  const envFilesPresent = [
    '.env',
    '.env.local',
    `.env.${mode}`,
    `.env.${mode}.local`,
  ].filter((name) => existsSync(join(cwd, name)));

  return {
    ...mergeNonEmptyEnv(
      baseEnv,
      viteLoaded,
      parseDotEnvFile(join(cwd, '.env')),
      parseDotEnvFile(join(cwd, '.env.local')),
      parseDotEnvFile(join(cwd, `.env.${mode}`)),
      parseDotEnvFile(join(cwd, `.env.${mode}.local`)),
      process.env
    ),
    __NUTRI_ENV_FILES: envFilesPresent.join(',') || 'none',
  };
}

function readDevBody(req: IncomingMessage): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let total = 0;

    req.on('data', (chunk: Buffer) => {
      total += chunk.length;
      if (total > MAX_RAW_BODY_BYTES) {
        reject(Object.assign(new Error('Payload too large'), { statusCode: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      try {
        const text = Buffer.concat(chunks).toString('utf8');
        resolve(text ? JSON.parse(text) : {});
      } catch {
        reject(Object.assign(new Error('Malformed JSON'), { statusCode: 400 }));
      }
    });

    req.on('error', () => {
      reject(Object.assign(new Error('Stream error'), { statusCode: 400 }));
    });
  });
}

function scanFoodApiPlugin(
  mode: string,
  baseEnv: Record<string, string | undefined>
): Plugin {
  const registerJsonEndpoint = (
    middlewares: any,
    route: string,
    handler: typeof processFoodScanRequest
  ) => {
    middlewares.use(route, async (req: IncomingMessage, res: ServerResponse) => {
      try {
        const ct =
          typeof req.headers['content-type'] === 'string'
            ? req.headers['content-type'].toLowerCase()
            : '';
        const rawBody =
          req.method === 'POST' && ct.includes('application/json') ? await readDevBody(req) : {};
        const clientIp = req.socket?.remoteAddress || 'dev-local';
        const result = await handler({
          method: req.method || 'GET',
          contentType: req.headers['content-type'],
          origin: typeof req.headers.origin === 'string' ? req.headers.origin : undefined,
          host: typeof req.headers.host === 'string' ? req.headers.host : undefined,
          clientIp,
          rawBody,
          env: getFreshServerEnv(mode, baseEnv),
        });

        res.statusCode = result.status;
        res.setHeader('Content-Type', 'application/json');
        if (result.headers) {
          for (const [k, v] of Object.entries(result.headers)) {
            res.setHeader(k, v);
          }
        }
        res.end(JSON.stringify(result.body));
      } catch (err: any) {
        const status = typeof err?.statusCode === 'number' ? err.statusCode : 400;
        res.statusCode = status;
        res.setHeader('Content-Type', 'application/json');
        res.end(
          JSON.stringify({
            error: status === 413 ? 'Payload exceeds 5 MB limit.' : 'Invalid request payload.',
          })
        );
      }
    });
  };

  const attachMiddleware = (middlewares: any) => {
    registerJsonEndpoint(middlewares, '/api/scan-food', processFoodScanRequest);
    registerJsonEndpoint(middlewares, '/api/sayaar-guide', processSayaarGuideRequest);
  };

  return {
    name: 'nutri-mind-ai-scan-food-api',
    configureServer(server) {
      attachMiddleware(server.middlewares);
    },
    configurePreviewServer(server) {
      attachMiddleware(server.middlewares);
    },
  };
}

export default defineConfig(({ mode }) => {
  // Loaded strictly in Node config for server-side /api/scan-food only; never exposed to client bundle
  const serverEnv = mergeNonEmptyEnv(process.env, loadEnv(mode, process.cwd(), ''));

  return {
    plugins: [react(), tailwindcss(), scanFoodApiPlugin(mode, serverEnv)],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
  };
});
