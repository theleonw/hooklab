import assert from 'node:assert/strict';
import { test } from 'node:test';

import { collectTags, parseTags } from '../src/backend/ideas.ts';

test('parseTags cleans, lowercases and removes repeats', () => {
  assert.deepEqual(parseTags('Estudio, #rutina, estudio, , inglés '), ['estudio', 'rutina', 'inglés']);
  assert.deepEqual(parseTags(''), []);
  assert.equal(parseTags(Array.from({ length: 20 }, (_, i) => `t${i}`).join(',')).length, 10);
});

test('collectTags joins the tags of all ideas', () => {
  assert.deepEqual(collectTags([{ tags: ['b', 'a'] }, { tags: ['a'] }]), ['a', 'b']);
});
