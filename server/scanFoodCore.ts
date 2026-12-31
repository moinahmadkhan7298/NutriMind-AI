import { foodDatabase, FoodItem } from '../src/data/food-database';

export type PortionUnit = 'katori' | 'roti' | 'glass' | 'plate' | 'g';

export interface ScannedFoodItem {
  name: string;
  estimatedGrams: number;
  portionUnit: PortionUnit;
  portionQuantity: number;
  confidence: number;
  ambiguous: boolean;
  ambiguityReason: string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  grounded: boolean;
  matchedFoodId?: string;
  matchedFoodName?: string;
}

export interface ScanFoodSuccessPayload {
  items: ScannedFoodItem[];
  overallConfidence: number;
  needsConfirmation: boolean;
  notes: string;
  scannedAt: string;
}

export interface ScanHttpResponse {
  status: number;
  headers?: Record<string, string>;
  body: Record<string, unknown>;
}

const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
const RATE_WINDOW_MS = 60 * 1000;
const RATE_LIMIT_MAX = 15;
const REQUEST_TIMEOUT_MS = 20_000;

const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const VALID_PORTION_UNITS = new Set<PortionUnit>(['katori', 'roti', 'glass', 'plate', 'g']);

const rateLimitStore = new Map<string, number[]>();

export function checkRateLimit(clientKey: string): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const timestamps = (rateLimitStore.get(clientKey) || []).filter((t) => now - t < RATE_WINDOW_MS);
  if (timestamps.length >= RATE_LIMIT_MAX) {
    const oldest = timestamps[0] || now;
    const retryAfterSec = Math.max(1, Math.ceil((RATE_WINDOW_MS - (now - oldest)) / 1000));
    rateLimitStore.set(clientKey, timestamps);
    return { allowed: false, retryAfterSec };
  }
  timestamps.push(now);
  rateLimitStore.set(clientKey, timestamps);
  return { allowed: true, retryAfterSec: 0 };
}

export function isOriginAllowed(origin: string | undefined, host: string | undefined, envAllowed?: string): boolean {
  if (!origin) return true; // Same-origin non-CORS or server calls without Origin header
  try {
    const parsed = new URL(origin);
    if (host && parsed.host === host) return true;
    if (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1') return true;
    if (envAllowed) {
      const allowedList = envAllowed
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      if (allowedList.includes(origin)) return true;
    }
    return false;
  } catch {
    return false;
  }
}

function base64ToUint8Array(base64: string): Uint8Array {
  const bin = atob(base64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    bytes[i] = bin.charCodeAt(i);
  }
  return bytes;
}

function verifyImageMagicBytes(buf: Uint8Array, mimeType: string): boolean {
  if (buf.length < 12) return false;
  if (mimeType === 'image/jpeg') {
    return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  }
  if (mimeType === 'image/png') {
    return (
      buf[0] === 0x89 &&
      buf[1] === 0x50 &&
      buf[2] === 0x4e &&
      buf[3] === 0x47
    );
  }
  if (mimeType === 'image/webp') {
    const riff = String.fromCharCode(buf[0], buf[1], buf[2], buf[3]);
    const webp = String.fromCharCode(buf[8], buf[9], buf[10], buf[11]);
    return riff === 'RIFF' && webp === 'WEBP';
  }
  return false;
}

function findBestCatalogMatch(rawName: string): FoodItem | null {
  const norm = rawName
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!norm) return null;

  const exact = foodDatabase.find((f) => f.name.toLowerCase() === norm);
  if (exact) return exact;

  const words = norm.split(' ').filter((w) => w.length >= 3);
  if (words.length === 0) return null;

  let bestFood: FoodItem | null = null;
  let bestScore = 0;

  for (const food of foodDatabase) {
    const fn = food.name.toLowerCase();
    if (fn === norm) {
      return food;
    }

    const foodWords = fn.split(/\s+/);
    const overlap = words.filter((w) => foodWords.some((fw) => fw === w || fw.startsWith(w))).length;
    // Only ground to catalog nutrition when the detected item matches the full food identity,
    // avoiding overwriting composite dishes (e.g. "Chicken Burger") with raw "Chicken Breast" macros.
    if (overlap === words.length && overlap === foodWords.length) {
      const score = overlap * 10;
      if (score > bestScore) {
        bestScore = score;
        bestFood = food;
      }
    }
  }

  return bestFood;
}

function clampConfidence(val: unknown): number {
  const num = Number(val);
  if (!Number.isFinite(num)) return 0.5;
  return Math.max(0, Math.min(1, Number(num.toFixed(2))));
}

function sanitizePositive(val: unknown, fallback = 0): number {
  const num = Number(val);
  if (!Number.isFinite(num) || num < 0) return fallback;
  return Math.round(num * 10) / 10;
}

export function resolveServerVisionKey(env: Record<string, string | undefined>): {
  apiKey: string;
  keySource: string | null;
  reason: 'ok' | 'missing_key' | 'placeholder_key' | 'client_prefixed_key';
} {
  const serverKeys = ['GEMINI_API_KEY', 'GOOGLE_GEMINI_API_KEY', 'GOOGLE_API_KEY', 'GEMINI_KEY'];
  for (const keyName of serverKeys) {
    const val = (env[keyName] || '').trim();
    if (!val) continue;
    if (val === 'your_gemini_api_key_here' || /^your_.*_key/i.test(val)) {
      return { apiKey: '', keySource: keyName, reason: 'placeholder_key' };
    }
    return { apiKey: val, keySource: keyName, reason: 'ok' };
  }

  if ((env.VITE_GEMINI_API_KEY || '').trim()) {
    return { apiKey: '', keySource: 'VITE_GEMINI_API_KEY', reason: 'client_prefixed_key' };
  }

  return { apiKey: '', keySource: null, reason: 'missing_key' };
}

export async function processFoodScanRequest(params: {
  method: string;
  contentType?: string;
  origin?: string;
  host?: string;
  clientIp?: string;
  rawBody: unknown;
  env: Record<string, string | undefined>;
}): Promise<ScanHttpResponse> {
  const { method, contentType, origin, host, clientIp = 'local', rawBody, env } = params;

  if (!isOriginAllowed(origin, host, env.ALLOWED_ORIGIN)) {
    return {
      status: 403,
      body: { error: 'Origin not allowed for /api/scan-food.' },
    };
  }

  if (method !== 'POST') {
    return {
      status: 405,
      headers: { Allow: 'POST' },
      body: { error: 'Method not allowed. Use POST.' },
    };
  }

  if (!contentType || !contentType.toLowerCase().includes('application/json')) {
    return {
      status: 415,
      body: { error: 'Unsupported Content-Type. Send application/json with a base64 image.' },
    };
  }

  const rate = checkRateLimit(clientIp);
  if (!rate.allowed) {
    return {
      status: 429,
      headers: { 'Retry-After': String(rate.retryAfterSec) },
      body: { error: `Too many scan requests. Retry in ${rate.retryAfterSec}s.` },
    };
  }

  const keyCheck = resolveServerVisionKey(env);
  if (keyCheck.reason !== 'ok') {
    const errorMsg =
      keyCheck.reason === 'client_prefixed_key'
        ? 'Found VITE_GEMINI_API_KEY, which is blocked for security. Rename it to server-only GEMINI_API_KEY in .env.local and restart/retry.'
        : keyCheck.reason === 'placeholder_key'
        ? `Placeholder value detected for ${keyCheck.keySource}. Replace it with a real GEMINI_API_KEY in .env.local.`
        : 'Vision meal scanner is not configured on the server. Add GEMINI_API_KEY to .env.local or server environment variables.';

    return {
      status: 503,
      body: {
        error: errorMsg,
        code: 'VISION_NOT_CONFIGURED',
        diagnostics: {
          reason: keyCheck.reason,
          envFilesFound: env.__NUTRI_ENV_FILES || 'server-runtime',
          keyConfigured: false,
        },
      },
    };
  }
  const apiKey = keyCheck.apiKey;

  const body = (rawBody && typeof rawBody === 'object' ? rawBody : {}) as Record<string, unknown>;
  const rawImage = typeof body.imageBase64 === 'string' ? body.imageBase64.trim() : '';
  let mimeType = typeof body.mimeType === 'string' ? body.mimeType.trim().toLowerCase() : '';

  if (!rawImage) {
    return {
      status: 400,
      body: { error: 'Missing imageBase64 payload.' },
    };
  }

  let base64Data = rawImage;
  const dataUrlMatch = rawImage.match(/^data:([^;]+);base64,(.+)$/i);
  if (dataUrlMatch) {
    mimeType = mimeType || dataUrlMatch[1].toLowerCase();
    base64Data = dataUrlMatch[2];
  }

  if (!ALLOWED_MIME_TYPES.has(mimeType)) {
    return {
      status: 400,
      body: { error: 'Invalid image MIME type. Allowed formats: JPEG, PNG, WebP.' },
    };
  }

  let imageBuffer: Uint8Array;
  try {
    imageBuffer = base64ToUint8Array(base64Data);
  } catch {
    return {
      status: 400,
      body: { error: 'Malformed base64 image payload.' },
    };
  }

  if (imageBuffer.length === 0) {
    return {
      status: 400,
      body: { error: 'Uploaded image is empty.' },
    };
  }

  if (imageBuffer.length > MAX_IMAGE_BYTES) {
    return {
      status: 413,
      body: { error: 'Image exceeds the maximum allowed size of 5 MB.' },
    };
  }

  if (!verifyImageMagicBytes(imageBuffer, mimeType)) {
    return {
      status: 400,
      body: { error: 'File contents do not match declared JPEG, PNG, or WebP format.' },
    };
  }

  const requestedModel = (env.GEMINI_VISION_MODEL || 'gemini-3.5-flash-lite').trim();
  const candidateModels = Array.from(
    new Set([requestedModel, 'gemini-3.5-flash-lite', 'gemini-flash-latest'])
  );

  const systemInstruction =
    'You are a clinical nutritionist analyzing a meal photograph. Identify each distinct visible food item, estimate portion weight in grams and practical Indian household units (katori=150g, roti=40g, glass=250ml, plate=300g, or g), provide realistic calories, protein (g), carbs (g), and fats (g), assign honest confidence (0 to 1), and flag ambiguity (e.g., hidden oil/ghee, unknown sauce, obscured items). Never fabricate non-food items as food; if unclear or non-food, return empty items and low confidence with explanatory notes.';

  const requestPayload = JSON.stringify({
    contents: [
      {
        role: 'user',
        parts: [
          { text: systemInstruction },
          {
            inlineData: {
              mimeType,
              data: base64Data,
            },
          },
        ],
      },
    ],
    generationConfig: {
      temperature: 0.15,
      responseMimeType: 'application/json',
      responseSchema: {
        type: 'OBJECT',
        properties: {
          items: {
            type: 'ARRAY',
            items: {
              type: 'OBJECT',
              properties: {
                name: { type: 'STRING' },
                estimatedGrams: { type: 'NUMBER' },
                portionUnit: {
                  type: 'STRING',
                  enum: ['katori', 'roti', 'glass', 'plate', 'g'],
                },
                portionQuantity: { type: 'NUMBER' },
                confidence: { type: 'NUMBER' },
                ambiguous: { type: 'BOOLEAN' },
                ambiguityReason: { type: 'STRING' },
                calories: { type: 'NUMBER' },
                protein: { type: 'NUMBER' },
                carbs: { type: 'NUMBER' },
                fats: { type: 'NUMBER' },
              },
              required: [
                'name',
                'estimatedGrams',
                'portionUnit',
                'portionQuantity',
                'confidence',
                'ambiguous',
                'calories',
                'protein',
                'carbs',
                'fats',
              ],
            },
          },
          overallConfidence: { type: 'NUMBER' },
          notes: { type: 'STRING' },
        },
        required: ['items', 'overallConfidence', 'notes'],
      },
    },
  });

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    let response: Response | null = null;
    let activeModel = candidateModels[0];

    for (const model of candidateModels) {
      activeModel = model;
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        model
      )}:generateContent?key=${encodeURIComponent(apiKey)}`;

      response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: requestPayload,
      });

      if (response.status !== 404) {
        break;
      }
    }

    if (!response) {
      return {
        status: 502,
        body: { error: 'Vision model could not be reached. Please retry.' },
      };
    }

    const model = activeModel;

    if (!response.ok) {
      if (response.status === 401 || response.status === 403) {
        return {
          status: 503,
          body: {
            error: 'Server vision credentials were rejected by the provider.',
            code: 'VISION_AUTH_REJECTED',
            diagnostics: { upstreamStatus: response.status, model },
          },
        };
      }
      if (response.status === 429) {
        return {
          status: 429,
          body: {
            error: 'Vision provider quota temporarily reached. Please try again shortly.',
            code: 'VISION_RATE_LIMITED',
            diagnostics: { upstreamStatus: response.status, model },
          },
        };
      }
      return {
        status: 502,
        body: {
          error: 'Vision provider returned an upstream error. Please retry.',
          code: 'VISION_UPSTREAM_ERROR',
          diagnostics: { upstreamStatus: response.status, model },
        },
      };
    }

    const data = (await response.json()) as any;
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (typeof rawText !== 'string' || !rawText.trim()) {
      return {
        status: 502,
        body: { error: 'Vision model returned an empty analysis.' },
      };
    }

    let parsed: any;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      return {
        status: 502,
        body: { error: 'Vision model returned malformed structured output.' },
      };
    }

    const rawItems = Array.isArray(parsed?.items) ? parsed.items : [];
    const groundedItems: ScannedFoodItem[] = rawItems.slice(0, 12).map((raw: any) => {
      const name = String(raw?.name || 'Detected Meal').trim().slice(0, 80);
      const estimatedGrams = Math.max(5, Math.min(2000, Math.round(sanitizePositive(raw?.estimatedGrams, 100))));
      const portionUnit: PortionUnit = VALID_PORTION_UNITS.has(raw?.portionUnit)
        ? raw.portionUnit
        : 'g';
      const portionQuantity = Math.max(0.25, sanitizePositive(raw?.portionQuantity, 1));
      const confidence = clampConfidence(raw?.confidence);
      const ambiguous = Boolean(raw?.ambiguous) || confidence < 0.75;
      const ambiguityReason = String(raw?.ambiguityReason || '').trim().slice(0, 160);

      // Cross-check & ground macros against local USDA/IFCT foodDatabase when matched
      const catalogMatch = findBestCatalogMatch(name);
      if (catalogMatch) {
        const scale = estimatedGrams / 100;
        return {
          name,
          estimatedGrams,
          portionUnit,
          portionQuantity,
          confidence,
          ambiguous,
          ambiguityReason,
          calories: Math.round(catalogMatch.calories * scale),
          protein: Number((catalogMatch.protein * scale).toFixed(1)),
          carbs: Number((catalogMatch.carbs * scale).toFixed(1)),
          fats: Number((catalogMatch.fats * scale).toFixed(1)),
          grounded: true,
          matchedFoodId: catalogMatch.id,
          matchedFoodName: catalogMatch.name,
        };
      }

      return {
        name,
        estimatedGrams,
        portionUnit,
        portionQuantity,
        confidence,
        ambiguous,
        ambiguityReason,
        calories: Math.round(sanitizePositive(raw?.calories, 0)),
        protein: sanitizePositive(raw?.protein, 0),
        carbs: sanitizePositive(raw?.carbs, 0),
        fats: sanitizePositive(raw?.fats, 0),
        grounded: false,
      };
    });

    const overallConfidence = clampConfidence(parsed?.overallConfidence);
    const needsConfirmation =
      overallConfidence < 0.75 ||
      groundedItems.some((item) => item.ambiguous || item.confidence < 0.75 || !item.grounded);

    const payload: ScanFoodSuccessPayload = {
      items: groundedItems,
      overallConfidence,
      needsConfirmation,
      notes: String(parsed?.notes || '').trim().slice(0, 280),
      scannedAt: new Date().toISOString(),
    };

    return {
      status: 200,
      body: payload as unknown as Record<string, unknown>,
    };
  } catch (err: any) {
    if (err?.name === 'AbortError') {
      return {
        status: 504,
        body: { error: 'Vision scan timed out. Please retry with a clearer or smaller image.' },
      };
    }
    return {
      status: 502,
      body: { error: 'Failed to reach vision analysis service. Please retry.' },
    };
  } finally {
    clearTimeout(timeoutId);
  }
}
