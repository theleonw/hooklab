import { withSupabase } from 'npm:@supabase/server@1';

import { generateWithGemini } from '../_shared/gemini.ts';
import { handleAiRequest } from '../_shared/handler.ts';
import { DEFAULT_DAILY_LIMIT } from '../_shared/limits.ts';
import { generateMock } from '../_shared/mock.ts';
import type { AiErrorCode } from '../_shared/types.ts';

const STATUS: Record<AiErrorCode, number> = {
  invalid_input: 400,
  daily_limit: 429,
  adults_only: 403,
  ai_unavailable: 503,
  ai_failed: 502,
  server_error: 500,
};

const fail = (error: AiErrorCode) => Response.json({ error }, { status: STATUS[error] });

function getDailyLimit(): number {
  const value = Number(Deno.env.get('AI_DAILY_LIMIT') ?? DEFAULT_DAILY_LIMIT);
  return Number.isInteger(value) && value >= 0 ? value : DEFAULT_DAILY_LIMIT;
}

export default {
  // auth: 'user' rejects any request without a valid session before this code runs.
  fetch: withSupabase({ auth: 'user' }, async (req, ctx) => {
    const userId = ctx.userClaims?.id;
    if (!userId) return fail('server_error');
    const limit = getDailyLimit();

    try {
      if (req.method === 'GET') {
        const { data, error } = await ctx.supabaseAdmin.rpc('get_ai_use', { p_user_id: userId });
        if (error) throw error;
        return Response.json({ used: data, limit });
      }

      // "mock" is the default, so the real AI never turns on by accident.
      const mode = Deno.env.get('AI_MODE') ?? 'mock';
      const apiKey = Deno.env.get('GEMINI_API_KEY');
      if (mode !== 'mock' && (mode !== 'gemini' || !apiKey)) return fail('ai_unavailable');

      // Gemini's terms do not allow apps for people under 18.
      if (mode === 'gemini' && ctx.jwtClaims?.user_metadata?.is_adult !== true) {
        return fail('adults_only');
      }

      const body = await req.json().catch(() => null);
      const outcome = await handleAiRequest(body, {
        source: mode === 'gemini' ? 'ai' : 'mock',
        generate: (request) =>
          mode === 'gemini' && apiKey ? generateWithGemini(request, apiKey) : generateMock(request),
        consumeUse: async () => {
          const { data, error } = await ctx.supabaseAdmin.rpc('consume_ai_use', {
            p_user_id: userId,
            p_limit: limit,
          });
          if (error) throw error;
          return data === null ? null : { used: data as number, limit };
        },
      });

      return outcome.ok ? Response.json(outcome.data) : fail(outcome.error);
    } catch (error) {
      // Log the technical reason, never the user's text.
      console.error('ai function failed', error instanceof Error ? error.message : error);
      return fail('server_error');
    }
  }),
};
