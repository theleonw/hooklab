import assert from 'node:assert/strict';
import { test } from 'node:test';

import { handleAiRequest, parseAiRequest } from '../supabase/functions/_shared/handler.ts';
import { generateMock, reviewScript } from '../supabase/functions/_shared/mock.ts';
import { scoreHook } from '../supabase/functions/_shared/mock-score.ts';
import { countWords } from '../supabase/functions/_shared/text.ts';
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
  assert.equal(parseAiRequest({ ...request, feature: 'toString' }), null);
  assert.equal(parseAiRequest({ ...request, language: 'fr' }), null);
  assert.equal(parseAiRequest({ ...request, input: '  a  ' }), null);
  assert.equal(parseAiRequest({ ...request, input: 'a'.repeat(121) }), null);
  assert.equal(parseAiRequest({ ...request, input: '  café  ' })?.input, 'café');
});

test('a script needs one of the known lengths', () => {
  const script = { ...request, feature: 'script' };
  assert.equal(parseAiRequest(script), null);
  assert.equal(parseAiRequest({ ...script, seconds: 600 }), null);
  assert.equal(parseAiRequest({ ...script, seconds: '30' }), null);
  assert.equal(parseAiRequest({ ...script, seconds: 60 })?.seconds, 60);
  assert.equal('seconds' in parseAiRequest({ ...request, seconds: 60 })!, false);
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

test('mock ideas, hooks and titles are five different suggestions about the topic', async () => {
  for (const feature of ['ideas', 'hooks', 'titles'] as const) {
    for (const language of ['es', 'en'] as const) {
      for (const random of [0, 0.5, 0.999]) {
        const result = await generateMock({ feature, language, input: 'café' }, () => random);
        assert.ok('suggestions' in result);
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

const scoresOf = (hook: string, language: 'es' | 'en') => {
  const result = scoreHook(hook, language);
  assert.ok(result.feature === 'score');
  return Object.fromEntries(result.criteria.map(({ name, score }) => [name, score]));
};

test('the hook score reacts to what the hook says', () => {
  assert.deepEqual(scoresOf('Hola a todos, hoy les traigo algo garantizado', 'es'), {
    clarity: 1,
    specificity: 1,
    curiosity: 1,
    honesty: 1,
  });
  assert.deepEqual(scoresOf('Why did I read 10 pages a day?', 'en'), {
    clarity: 3,
    specificity: 3,
    curiosity: 3,
    honesty: 3,
  });
  // "métodos" contains "todos", but it is not an absolute word.
  assert.equal(scoresOf('Dos métodos para estudiar', 'es').honesty, 3);
  assert.equal(scoresOf('Nadie te cuenta cómo estudiar', 'es').honesty, 2);
});

test('mock scripts are about the topic and grow with the length', async () => {
  for (const language of ['es', 'en'] as const) {
    for (const random of [0, 0.999]) {
      const write = async (seconds: 30 | 60) => {
        const result = await generateMock(
          { feature: 'script', language, input: 'café', seconds },
          () => random,
        );
        assert.ok(result.feature === 'script');
        assert.ok(result.hook.toLowerCase().includes('café'));
        return countWords([result.hook, ...result.body, result.close].join(' '));
      };
      const [short, long] = [await write(30), await write(60)];
      assert.ok(short >= 35 && short <= 70, `30 seconds: ${short} words`);
      assert.ok(long > short && long <= 140, `60 seconds: ${long} words`);
    }
  }
});
