import assert from 'node:assert/strict';
import { test } from 'node:test';

import { countWords, measureText, wordsPerMinute } from '../supabase/functions/_shared/text.ts';

test('countWords ignores loose symbols', () => {
  assert.equal(countWords(''), 0);
  assert.equal(countWords('  Hola —  ¿qué tal?\n\nBien. '), 4);
});

test('measureText counts sentences and finds the longest', () => {
  assert.deepEqual(measureText('Corrí 1.5 km hoy. ¿Y tú?\nCuéntame'), {
    words: 7,
    sentences: 3,
    average: 2,
    longest: { text: 'Corrí 1.5 km hoy.', words: 4 },
  });
  assert.deepEqual(measureText(' … '), { words: 0, sentences: 0, average: 0, longest: null });
});

test('wordsPerMinute needs words and a real time', () => {
  assert.equal(wordsPerMinute(70, 30), 140);
  assert.equal(wordsPerMinute(70, 0), null);
  assert.equal(wordsPerMinute(0, 30), null);
  assert.equal(wordsPerMinute(70, Number('abc')), null);
});
