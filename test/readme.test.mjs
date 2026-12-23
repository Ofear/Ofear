import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { drawAll } from '../src/wake.mjs';
import { readAnswer } from '../src/year.mjs';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const readme = read('../README.md');
const pictures = drawAll(readAnswer(JSON.parse(read('./fixtures/year.json')), 'Ofear'));

test('every picture in the README exists, and every picture is used', () => {
  const used = new Set([...readme.matchAll(/\/pictures\/([\w-]+\.svg)/g)].map(([, name]) => name));
  assert.deepEqual([...used].sort(), Object.keys(pictures).sort());
  const photos = [...readme.matchAll(/\/main\/(assets\/app\/[\w-]+\.png)/g)].map(([, path]) => path);
  assert.equal(photos.length, 7);
  for (const path of photos) assert.ok(existsSync(new URL(`../${path}`, import.meta.url)), path);
});

test('no rule about dark mode: the GitHub script breaks rules that mix it with other rules', () => {
  assert.doesNotMatch(readme, /<source[^>]*prefers-color-scheme/);
});

test('every picture has a still version for people who turned motion off, and it comes first', () => {
  for (const [picture] of readme.matchAll(/<picture>[\s\S]*?<\/picture>/g)) {
    const rules = [...picture.matchAll(/<source (.*?)srcset="[^"]*\/([\w-]+)\.svg"/g)].map(([, rule, name]) => ({ isCalm: rule.includes('prefers-reduced-motion'), isStill: name.endsWith('-still') }));
    assert.ok(rules.length >= 2);
    assert.ok(rules.every(({ isCalm, isStill }) => isCalm === isStill));
    assert.ok(rules.findLastIndex(({ isCalm }) => isCalm) < rules.findIndex(({ isCalm }) => !isCalm));
    assert.match(picture, /<img [^>]*src="[^"]*\.png">/, 'the GitHub app needs a photo');
  }
});

test('every big picture has words for people who cannot see it', () => {
  const [hero, touch] = [...readme.matchAll(/<img width="846" alt="([^"]*)"/g)].map(([, words]) => words);
  assert.ok(hero.length > 80 && touch.length > 40);
});
