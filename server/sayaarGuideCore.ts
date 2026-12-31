import {
  checkRateLimit,
  isOriginAllowed,
  resolveServerVisionKey,
  ScanHttpResponse,
} from './scanFoodCore';

export interface SayaarGuideModes {
  search?: boolean;
  think?: boolean;
  canvas?: boolean;
}

export interface SayaarGuideContext {
  goal?: string;
  dietType?: string;
  caloriesTarget?: number;
  caloriesConsumed?: number;
  caloriesRemaining?: number;
  proteinTarget?: number;
  proteinConsumed?: number;
  proteinRemaining?: number;
  mealsLoggedCount?: number;
  activeSlotsSummary?: string[];
  languageCode?: string;
  languageName?: string;
  dir?: 'ltr' | 'rtl';
  region?: string;
}

export interface SayaarActionStep {
  label: string;
  actionType: 'log_food' | 'swap_slot' | 'open_planner' | 'open_library' | 'info';
  food?: {
    name: string;
    calories: number;
    protein: number;
    carbs: number;
    fats: number;
    portionLabel: string;
    slot?: 'breakfast' | 'snack' | 'lunch' | 'dinner';
  };
  slotToSwap?: 'breakfast' | 'snack' | 'lunch' | 'dinner';
}

export interface SayaarGuideSuccessPayload {
  directAnswer: string;
  macroImpact: string;
  nextSteps: SayaarActionStep[];
  languageCode: string;
  source: 'server';
  generatedAt: string;
}

const REQUEST_TIMEOUT_MS = 18_000;
const VALID_SLOTS = new Set(['breakfast', 'snack', 'lunch', 'dinner']);
const VALID_ACTIONS = new Set(['log_food', 'swap_slot', 'open_planner', 'open_library', 'info']);

function safeInt(val: unknown, fallback = 0, min = 0, max = 10_000): number {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, Math.round(n)));
}

function sanitizeContext(raw: unknown): Required<SayaarGuideContext> {
  const ctx = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const calTarget = safeInt(ctx.caloriesTarget, 2000, 800, 6000);
  const calConsumed = safeInt(ctx.caloriesConsumed, 0, 0, 10000);
  const proTarget = safeInt(ctx.proteinTarget, 120, 30, 400);
  const proConsumed = safeInt(ctx.proteinConsumed, 0, 0, 500);
  const rawSlots = Array.isArray(ctx.activeSlotsSummary) ? ctx.activeSlotsSummary : [];

  return {
    goal: String(ctx.goal || 'Maintenance').trim().slice(0, 48),
    dietType: String(ctx.dietType || 'Vegetarian').trim().slice(0, 32),
    caloriesTarget: calTarget,
    caloriesConsumed: calConsumed,
    caloriesRemaining: safeInt(ctx.caloriesRemaining, Math.max(0, calTarget - calConsumed), 0, 6000),
    proteinTarget: proTarget,
    proteinConsumed: proConsumed,
    proteinRemaining: safeInt(ctx.proteinRemaining, Math.max(0, proTarget - proConsumed), 0, 400),
    mealsLoggedCount: safeInt(ctx.mealsLoggedCount, 0, 0, 30),
    activeSlotsSummary: rawSlots
      .slice(0, 6)
      .map((s) => String(s || '').trim().slice(0, 90))
      .filter(Boolean),
    languageCode: String(ctx.languageCode || 'en').trim().slice(0, 12),
    languageName: String(ctx.languageName || 'English').trim().slice(0, 40),
    dir: ctx.dir === 'rtl' ? 'rtl' : 'ltr',
    region: String(ctx.region || 'India').trim().slice(0, 40),
  };
}

export async function processSayaarGuideRequest(params: {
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
    return { status: 403, body: { error: 'Origin not allowed for /api/sayaar-guide.' } };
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
      body: { error: 'Unsupported Content-Type. Send application/json.' },
    };
  }

  const rate = checkRateLimit(`sayaar:${clientIp}`);
  if (!rate.allowed) {
    return {
      status: 429,
      headers: { 'Retry-After': String(rate.retryAfterSec) },
      body: { error: `Too many requests. Retry in ${rate.retryAfterSec}s.` },
    };
  }

  const keyCheck = resolveServerVisionKey(env);
  if (keyCheck.reason !== 'ok') {
    return {
      status: 503,
      body: {
        error: 'SAYAAR cloud guide is not configured on the server. Using grounded offline mode.',
        code: 'GUIDE_NOT_CONFIGURED',
      },
    };
  }

  const body = (rawBody && typeof rawBody === 'object' ? rawBody : {}) as Record<string, unknown>;
  const question = typeof body.question === 'string' ? body.question.trim().slice(0, 600) : '';
  if (!question) {
    return { status: 400, body: { error: 'Please provide a nutrition question.' } };
  }

  const ctx = sanitizeContext(body.context);
  const rawModes = (body.modes && typeof body.modes === 'object' ? body.modes : {}) as Record<string, unknown>;
  const modes: Required<SayaarGuideModes> = {
    search: Boolean(rawModes.search),
    think: Boolean(rawModes.think),
    canvas: Boolean(rawModes.canvas),
  };
  const requestedModel = (env.GEMINI_VISION_MODEL || 'gemini-3.5-flash-lite').trim();
  const candidateModels = Array.from(
    new Set([requestedModel, 'gemini-3.5-flash-lite', 'gemini-flash-latest'])
  );

  const modeDirectives = [
    modes.search
      ? '- Mode SEARCH active: highlight concrete high-protein / nutrient-matched everyday food alternatives with exact household portion sizes.'
      : '',
    modes.think
      ? '- Mode THINK active: include deeper clinical reasoning on satiety, glycemic stability, or recovery timing inside macroImpact.'
      : '',
    modes.canvas
      ? '- Mode PLAN CANVAS active: prioritize balanced slot-level swaps or loggable multi-macro mini-meal adjustments in nextSteps.'
      : '',
  ].filter(Boolean);

  const systemPrompt = [
    'You are SAYAAR, a concise, clinically grounded nutrition agent.',
    `Always reply in the user's selected language: ${ctx.languageName} (locale "${ctx.languageCode}", direction "${ctx.dir}"). Use native script cleanly (for Urdu/Kashmiri write natural Perso-Arabic script; for Kannada write Kannada script; for Hindi write Devanagari).`,
    'Never output raw markdown headings or filler disclaimers. Respect diet preference strictly and recommend practical everyday Indian & whole foods with concrete household portions (katori, roti, glass, eggs, g).',
    ...modeDirectives,
    'User daily privacy-safe snapshot:',
    `- Goal: ${ctx.goal}`,
    `- Diet type: ${ctx.dietType}`,
    `- Calories: ${ctx.caloriesConsumed}/${ctx.caloriesTarget} kcal consumed (${ctx.caloriesRemaining} kcal left)`,
    `- Protein: ${ctx.proteinConsumed}/${ctx.proteinTarget}g consumed (${ctx.proteinRemaining}g left)`,
    `- Meals logged today: ${ctx.mealsLoggedCount}`,
    `- Planned meal slots: ${ctx.activeSlotsSummary.length > 0 ? ctx.activeSlotsSummary.join(' | ') : 'None planned yet'}`,
    `- Region context: ${ctx.region}`,
    'Return JSON with:',
    '- directAnswer: crisp 1-2 sentence direct answer tailored to the snapshot.',
    '- macroImpact: crisp 1-2 sentence summary showing exact calorie and protein impact against today remaining targets.',
    '- nextSteps: 1 or 2 actionable next step items. When suggesting a food to log (actionType="log_food"), include realistic food{name, calories, protein, carbs, fats, portionLabel, slot}. When suggesting swapping a slot (actionType="swap_slot"), set slotToSwap.',
  ].join('\n');

  const requestPayload = JSON.stringify({
    contents: [
      {
        role: 'user',
        parts: [{ text: `${systemPrompt}\n\nUser question: ${question}` }],
      },
    ],
    generationConfig: {
      temperature: 0.25,
      responseMimeType: 'application/json',
      responseSchema: {
        type: 'OBJECT',
        properties: {
          directAnswer: { type: 'STRING' },
          macroImpact: { type: 'STRING' },
          nextSteps: {
            type: 'ARRAY',
            items: {
              type: 'OBJECT',
              properties: {
                label: { type: 'STRING' },
                actionType: {
                  type: 'STRING',
                  enum: ['log_food', 'swap_slot', 'open_planner', 'open_library', 'info'],
                },
                slotToSwap: {
                  type: 'STRING',
                  enum: ['breakfast', 'snack', 'lunch', 'dinner'],
                },
                food: {
                  type: 'OBJECT',
                  properties: {
                    name: { type: 'STRING' },
                    calories: { type: 'NUMBER' },
                    protein: { type: 'NUMBER' },
                    carbs: { type: 'NUMBER' },
                    fats: { type: 'NUMBER' },
                    portionLabel: { type: 'STRING' },
                    slot: {
                      type: 'STRING',
                      enum: ['breakfast', 'snack', 'lunch', 'dinner'],
                    },
                  },
                },
              },
              required: ['label', 'actionType'],
            },
          },
        },
        required: ['directAnswer', 'macroImpact', 'nextSteps'],
      },
    },
  });

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    let response: Response | null = null;
    for (const model of candidateModels) {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        model
      )}:generateContent?key=${encodeURIComponent(keyCheck.apiKey)}`;
      response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: requestPayload,
      });
      if (response.status !== 404) break;
    }

    if (!response || !response.ok) {
      return {
        status: response?.status === 429 ? 429 : 502,
        body: { error: 'SAYAAR agent could not reach provider. Switched to offline guide.' },
      };
    }

    const data = (await response.json()) as any;
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (typeof rawText !== 'string' || !rawText.trim()) {
      return { status: 502, body: { error: 'Empty SAYAAR guide response.' } };
    }

    const parsed = JSON.parse(rawText);
    const rawSteps = Array.isArray(parsed?.nextSteps) ? parsed.nextSteps : [];
    const nextSteps: SayaarActionStep[] = rawSteps.slice(0, 2).map((s: any) => {
      const actionType = VALID_ACTIONS.has(s?.actionType)
        ? (s.actionType as SayaarActionStep['actionType'])
        : 'info';
      const step: SayaarActionStep = {
        label: String(s?.label || 'Review daily macros').trim().slice(0, 90),
        actionType,
      };
      if (s?.slotToSwap && VALID_SLOTS.has(s.slotToSwap)) {
        step.slotToSwap = s.slotToSwap;
      }
      if (actionType === 'log_food' && s?.food && typeof s.food === 'object') {
        const f = s.food as Record<string, unknown>;
        step.food = {
          name: String(f.name || step.label).trim().slice(0, 70),
          calories: safeInt(f.calories, 120, 0, 2000),
          protein: safeInt(f.protein, 8, 0, 150),
          carbs: safeInt(f.carbs, 10, 0, 250),
          fats: safeInt(f.fats, 4, 0, 100),
          portionLabel: String(f.portionLabel || '1 serving').trim().slice(0, 40),
          slot: VALID_SLOTS.has(String(f.slot)) ? (f.slot as any) : 'snack',
        };
      }
      return step;
    });

    const reply: SayaarGuideSuccessPayload = {
      directAnswer: String(parsed?.directAnswer || '').trim().slice(0, 520),
      macroImpact: String(parsed?.macroImpact || '').trim().slice(0, 360),
      nextSteps,
      languageCode: ctx.languageCode,
      source: 'server',
      generatedAt: new Date().toISOString(),
    };

    return {
      status: 200,
      body: reply as unknown as Record<string, unknown>,
    };
  } catch {
    return { status: 502, body: { error: 'SAYAAR guide request failed.' } };
  } finally {
    clearTimeout(timeoutId);
  }
}
