import { processFoodScanRequest } from '../server/scanFoodCore';

interface MinimalReq {
  method?: string;
  headers: Record<string, string | string[] | undefined>;
  body?: unknown;
  socket?: { remoteAddress?: string };
  on: (event: string, cb: (arg?: any) => void) => void;
  destroy?: () => void;
}

interface MinimalRes {
  statusCode: number;
  setHeader: (name: string, value: string) => void;
  end: (chunk?: string) => void;
}

const MAX_RAW_BODY_BYTES = 7_500_000; // Base64 overhead for <=5MB image

function readJsonBody(req: MinimalReq): Promise<unknown> {
  if (req.body !== undefined) {
    if (typeof req.body === 'string') {
      return Promise.resolve(JSON.parse(req.body));
    }
    return Promise.resolve(req.body);
  }

  return new Promise((resolve, reject) => {
    const chunks: Uint8Array[] = [];
    let total = 0;

    req.on('data', (chunk: Uint8Array) => {
      total += chunk.length;
      if (total > MAX_RAW_BODY_BYTES) {
        reject(Object.assign(new Error('Payload too large'), { statusCode: 413 }));
        req.destroy?.();
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      try {
        const merged = new Uint8Array(total);
        let offset = 0;
        for (const c of chunks) {
          merged.set(c, offset);
          offset += c.length;
        }
        const raw = new TextDecoder().decode(merged);
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(Object.assign(new Error('Malformed JSON'), { statusCode: 400 }));
      }
    });

    req.on('error', () => {
      reject(Object.assign(new Error('Stream error'), { statusCode: 400 }));
    });
  });
}

export default async function handler(req: MinimalReq, res: MinimalRes) {
  try {
    const contentTypeHeader = req.headers['content-type'];
    const contentType = Array.isArray(contentTypeHeader) ? contentTypeHeader[0] : contentTypeHeader;
    const rawBody =
      req.method === 'POST' && (contentType || '').toLowerCase().includes('application/json')
        ? await readJsonBody(req)
        : {};
    const forwardedFor = req.headers['x-forwarded-for'];
    const clientIp = Array.isArray(forwardedFor)
      ? forwardedFor[0]
      : forwardedFor?.split(',')[0]?.trim() || req.socket?.remoteAddress || 'remote';

    const result = await processFoodScanRequest({
      method: req.method || 'GET',
      contentType,
      origin: typeof req.headers.origin === 'string' ? req.headers.origin : undefined,
      host: typeof req.headers.host === 'string' ? req.headers.host : undefined,
      clientIp,
      rawBody,
      env: (globalThis as any).process?.env || {},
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
}
