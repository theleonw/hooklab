import assert from 'node:assert/strict';
import { test } from 'node:test';

import { handleAiRequest, parseAiRequest } from '../supabase/functions/_shared/handler.ts';
import { generateMock, reviewScript } from '../supabase/functions/_shared/mock.ts';
import type { AiRequest } from '../supabase/functions/_shared/types.ts';

const request: AiRequest = { feature: 'hooks', language: 'es', input: 'estudiar inglés' };

function counter(limit: number) {
  let used = 0;
  return {
    used: () => used,
    consumeUse: async () => (used >= limit ? null : { used: ++used, limit }),
  };
}

test('rejects bad requests and trims good ones', () => {
  assert.equal(parseAiRequest(null), null);
  assert.equal(parseAiRequest({ ...request, feature: 'poems' }), null);
  assert.equal(parseAiRequest({ ...request, language: 'fr' }), null);
  assert.equal(parseAiRequest({ ...request, input: '  a  ' }), null);
  assert.equal(parseAiRequest({ ...request, input: 'a'.repeat(121) }), null);
  assert.equal(parseAiRequest({ ...request, input: '  café  ' })?.input, 'café');
});

test('an invalid request does not spend a use', async () => {
  const uses = counter(5);
  const outcome = await handleAiRequest({}, { source: 'mock', generate: generateMock, consumeUse: uses.consumeUse });
  assert.deepEqual(outcome, { ok: false, error: 'invalid_input' });
  assert.equal(uses.used(), 0);
});

test('stops at the daily limit without generating', async () => {
  const uses = counter(1);
  let generated = 0;
  const deps = {
    source: 'mock' as const,
    consumeUse: uses.consumeUse,
    generate: (valid: AiRequest) => {
      generated++;
      return generateMock(valid);
    },
  };
  assert.equal((await handleAiRequest(request, deps)).ok, true);
  assert.deepEqual(await handleAiRequest(request, deps), { ok: false, error: 'daily_limit' });
  assert.equal(generated, 1);
});

test('mock hooks and titles are five different suggestions about the topic', async () => {
  for (const feature of ['hooks', 'titles'] as const) {
    for (const language of ['es', 'en'] as const) {
      for (const random of [0, 0.5, 0.999]) {
        const result = await generateMock({ feature, language, input: 'café' }, () => random);
        assert.ok(result.feature !== 'review');
        assert.equal(new Set(result.suggestions.map((s) => s.text)).size, 5);
        assert.ok(result.suggestions.every((s) => s.text.toLowerCase().includes('café')));
      }
    }
  }
});

test('the review reacts to what the script says', () => {
  const weak = reviewScript(
    'Hola a todos, bienvenidos a mi canal. Este método es garantizado. Eso es todo.',
    'es',
  );
  assert.ok(weak.feature === 'review');
  assert.deepEqual(
    weak.improvements.map((note) => note.title),
    [
      'Empieza por la idea, no por el saludo',
      'Agrega un ejemplo',
      'Revisa las promesas grandes',
      'Cierra con un siguiente paso',
    ],
  );

  const strong = reviewScript(
    'I read 10 pages a day. For example, today I read on the bus. What will you read?',
    'en',
  );
  assert.ok(strong.feature === 'review');
  assert.equal(strong.improvements.length, 0);
  assert.equal(strong.strengths.length, 3);
});
