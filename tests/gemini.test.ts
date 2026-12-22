import assert from 'node:assert/strict';
import { test } from 'node:test';

import { generateWithGemini } from '../supabase/functions/_shared/gemini.ts';
import { handleAiRequest } from '../supabase/functions/_shared/handler.ts';
import type { AiRequest } from '../supabase/functions/_shared/types.ts';

// These tests use a fake server: they never call Gemini and cost nothing.

const request: AiRequest = { feature: 'hooks', language: 'es', input: 'estudiar inglés' };
const suggestion = { text: 'a', pattern: 'b', why: 'c' };

const answer = (value: unknown, status = 'completed') => ({
  status,
  steps: [
    { type: 'thought' },
    { type: 'model_output', content: [{ type: 'text', text: JSON.stringify(value) }] },
  ],
});

const fakeFetch = (body: unknown, status = 200) => async () => Response.json(body, { status });

test('sends the key only as a header and reads the suggestions', async () => {
  let sent: { url: string; init: RequestInit } | undefined;
  const result = await generateWithGemini(request, 'test-key', async (url, init) => {
    sent = { url: String(url), init: init! };
    return Response.json(answer({ suggestions: [suggestion] }));
  });
  assert.deepEqual(result, { feature: 'hooks', suggestions: [suggestion] });
  assert.equal((sent!.init.headers as Record<string, string>)['x-goog-api-key'], 'test-key');
  assert.ok(!sent!.url.includes('test-key') && !String(sent!.init.body).includes('test-key'));
  assert.equal(JSON.parse(String(sent!.init.body)).store, false);
});

test('reads a review', async () => {
  const review = { strengths: [], improvements: [{ title: 'a', detail: 'b' }] };
  const result = await generateWithGemini({ ...request, feature: 'review' }, 'k', fakeFetch(answer(review)));
  assert.deepEqual(result, { feature: 'review', ...review });
});

test('rejects errors, cut answers and wrong shapes', async () => {
  const bad = [
    fakeFetch({}, 429),
    fakeFetch(answer({ suggestions: [suggestion] }, 'incomplete')),
    fakeFetch(answer({ suggestions: [{ text: 'a' }] })),
    fakeFetch(answer({ suggestions: 'none' })),
    fakeFetch(answer(null)),
  ];
  for (const fetcher of bad) await assert.rejects(generateWithGemini(request, 'k', fetcher));
});

test('a failed AI call becomes a clear error', async () => {
  const outcome = await handleAiRequest(request, {
    source: 'ai',
    consumeUse: async () => ({ used: 1, limit: 10 }),
    generate: (valid) => generateWithGemini(valid, 'k', fakeFetch({}, 500)),
  });
  assert.deepEqual(outcome, { ok: false, error: 'ai_failed' });
});
