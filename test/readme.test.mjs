import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { putLiveYomi } from '../src/readme.mjs';
import { drawAll } from '../src/wake.mjs';
import { story } from './story.mjs';

const readme = readFileSync(new URL('../README.md', import.meta.url), 'utf8');
const pictures = drawAll(story);
const allPictureTags = [...readme.matchAll(/<picture>[\s\S]*?<\/picture>/g)].map(([tag]) => tag);

test('every picture that the README uses exists', () => {
  const used = [...readme.matchAll(/\/pictures\/([\w-]+\.svg)/g)].map(([, name]) => name);
  assert.deepEqual(used.filter((name) => !(name in pictures)), []);
  const photos = [...readme.matchAll(/\/main\/(assets\/[\w/-]+\.\w+)/g)].map(([, path]) => path);
  assert.deepEqual(photos.filter((path) => !existsSync(new URL(`../${path}`, import.meta.url))), []);
  assert.ok(used.length > 0 && photos.length > 0);
});

test('the live Yomi in the README is the one that the code draws now', () => {
  const hairs = Number(/<!-- Yomi of Ofear, hairs: (\d+), look: \w+ -->/.exec(readme)[1]);
  assert.equal(putLiveYomi(readme, 'Ofear', { ...story, starCount: hairs }), readme, 'the job "Wake up" must run once');
});

test('no rule about dark mode: the GitHub script breaks rules that mix it with other rules', () => {
  assert.doesNotMatch(readme, /<source[^>]*prefers-color-scheme/);
});

test('every picture has a still version for people who turned motion off, and it comes first', () => {
  for (const tag of allPictureTags) {
    const sources = [...tag.matchAll(/<source (.*?)srcset="[^"]*\/([\w-]+)\.svg"/g)]
      .map(([, rule, name]) => ({ isCalm: rule.includes('prefers-reduced-motion'), isStill: name.endsWith('-still') }));
    assert.ok(sources.length >= 2);
    assert.ok(sources.every(({ isCalm, isStill }) => isCalm === isStill));
    assert.ok(sources.findLastIndex(({ isCalm }) => isCalm) < sources.findIndex(({ isCalm }) => !isCalm));
    assert.match(tag, /<img [^>]*src="[^"]*\.png">/, 'the GitHub app needs a photo');
  }
});

test('people can hide the film, and people who cannot see it get words', () => {
  assert.match(readme, /^<details open>\n<summary>[^<]+<\/summary>/);
  const [, words] = /<img width="846" alt="([^"]*)"/.exec(readme);
  assert.ok(words.length > 80);
});

test('the name of the owner of a copy goes into all picture links, and only one link stays with this project', () => {
  const workflow = readFileSync(new URL('../.github/workflows/wake.yml', import.meta.url), 'utf8');
  // The two sed rules of the workflow: /only lines with this text/s#from#to#
  const rules = [...workflow.matchAll(/-e "(?:\/([\w ]+)\/)?s#([^#]+)#([^#]+)#g?"/g)]
    .map(([, onlyIn = '', from, to]) => ({ onlyIn, from, to: to.replace('$GITHUB_REPOSITORY', 'ada/ada') }));
  assert.equal(rules.length, 2);
  const change = (line) => rules.reduce((now, { onlyIn, from, to }) => (now.includes(onlyIn) ? now.replaceAll(from, to) : now), line);
  const copy = readme.split('\n').map(change).join('\n');
  assert.equal(copy.match(/githubusercontent\.com\/Ofear/g), null);
  assert.match(copy, /\[Give it a hair\]\(https:\/\/github\.com\/ada\/ada\)/);
  assert.match(copy, /Open \[this project\]\(https:\/\/github\.com\/Ofear\/Ofear\) and press/);
});
