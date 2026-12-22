import { INPUT_LIMITS, SCRIPT_SECONDS } from './limits.ts';
import type { AiErrorCode, AiFeature, AiRequest, AiResponse, AiResult, Usage } from './types.ts';

export type AiOutcome =
  | { ok: true; data: AiResponse }
  | { ok: false; error: AiErrorCode };

export type AiDependencies = {
  source: AiResponse['source'];
  /** Counts one use. Returns null when the user has already reached the daily limit. */
  consumeUse: () => Promise<Usage | null>;
  generate: (request: AiRequest) => Promise<AiResult>;
};

const isFeature = (value: unknown): value is AiFeature =>
  typeof value === 'string' && Object.hasOwn(INPUT_LIMITS, value);

/** Returns a clean request, or null when the data coming from the app is not valid. */
export function parseAiRequest(body: unknown): AiRequest | null {
  if (typeof body !== 'object' || body === null) return null;
  const { feature, language, input, seconds } = body as Record<string, unknown>;

  if (!isFeature(feature)) return null;
  if (language !== 'es' && language !== 'en') return null;
  if (typeof input !== 'string') return null;

  const text = input.trim();
  const { min, max } = INPUT_LIMITS[feature];
  if (text.length < min || text.length > max) return null;

  if (feature !== 'script') return { feature, language, input: text };
  const length = SCRIPT_SECONDS.find((option) => option === seconds);
  return length ? { feature, language, input: text, seconds: length } : null;
}

/**
 * The order matters: validate first, so a bad request never spends a use,
 * and check the limit before generating, so nobody can go over it.
 */
export async function handleAiRequest(body: unknown, deps: AiDependencies): Promise<AiOutcome> {
  const request = parseAiRequest(body);
  if (!request) return { ok: false, error: 'invalid_input' };

  const usage = await deps.consumeUse();
  if (!usage) return { ok: false, error: 'daily_limit' };

  // A failed call still counts: it may have cost money, so it must not allow endless retries.
  try {
    const result = await deps.generate(request);
    return { ok: true, data: { result, usage, source: deps.source } };
  } catch (error) {
    console.error('generation failed', error instanceof Error ? error.message : 'unknown error');
    return { ok: false, error: 'ai_failed' };
  }
}
