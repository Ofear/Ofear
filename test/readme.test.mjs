import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { putLiveYomi } from '../src/github/readme.mjs';
import { drawAll } from '../src/wake.mjs';
import { story } from './story.mjs';

const readme = readFileSync(new URL('../README.md', import.meta.url), 'utf8');
const pictures = drawAll(story);
const drawings = [...readme.matchAll(/<picture>[\s\S]*?<\/picture>/g)].map(([tag]) => tag).filter((tag) => tag.includes('.svg'));

test('every picture that the README uses exists', () => {
  const used = [...readme.matchAll(/\/pictures\/([\w-]+\.svg)/g)].map(([, name]) => name);
  assert.deepEqual(used.filter((name) => !(name in pictures)), []);
  const photos = [...readme.matchAll(/\/main\/(assets\/[\w/-]+\.\w+)/g)].map(([, path]) => path);
  assert.deepEqual(photos.filter((path) => !existsSync(new URL(`../${path}`, import.meta.url))), []);
  assert.ok(used.length > 0 && photos.length > 0);
});

const liveYomi = /<!-- Yomi of Ofear, hairs: (\d+), days until: [\d-]+, look: \w+ -->/.exec(readme);

test('the live Yomi in the README is the one that the code draws now', { skip: !readme.includes('<!-- Yomi of') && 'the owner took it out' }, () => {
  const lookOf = (text) => /look: \w+/.exec(text)[0];
  const freshReadme = putLiveYomi(readme.replace(/<!-- Yomi of [^>]*-->/, '<!-- Yomi of nobody -->'), 'Ofear', { ...story, starCount: Number(liveYomi[1]) });
  assert.equal(lookOf(readme), lookOf(freshReadme), 'the job "Wake up" must run once');
});

test('no rule about dark mode: the GitHub script breaks rules that mix it with other rules', () => {
  assert.doesNotMatch(readme, /<source[^>]*prefers-color-scheme/);
});

test('every moving picture has a still version for people who turned motion off, and it comes first', () => {
  for (const tag of drawings) {
    const sources = [...tag.matchAll(/<source (.*?)srcset="[^"]*\/([\w-]+)\.svg"/g)]
      .map(([, rule, name]) => ({ isCalm: rule.includes('prefers-reduced-motion'), isStill: name.endsWith('-still') }));
    assert.ok(sources.length >= 2);
    assert.ok(sources.every(({ isCalm, isStill }) => isCalm === isStill));
    assert.ok(sources.findLastIndex(({ isCalm }) => isCalm) < sources.findIndex(({ isCalm }) => !isCalm));
    assert.match(tag, /<img [^>]*src="[^"]*\.png">/, 'the GitHub app needs a photo');
  }
});

test('the film is a link to the big picture, people can hide it, and people who cannot see it get words', () => {
  assert.match(readme, /^<details open>\n<summary>[^<]+<\/summary>\n<a href="[^"]*\/pictures\/play\.svg">\n<picture>/);
  const [, words] = /<img width="846" alt="([^"]*)"/.exec(readme);
  assert.ok(words.length > 80);
});

test('the name of the owner of a copy goes into all picture links, and only one link stays with this project', () => {
  const workflow = readFileSync(new URL('../.github/workflows/wake.yml', import.meta.url), 'utf8');
  // The sed rules of the workflow: /only lines with this text/s#from#to#
  const rules = [...workflow.matchAll(/-e "(?:\/([\w ]+)\/)?s#([^#]+)#([^#]+)#g?"/g)]
    .map(([, onlyIn = '', from, to]) => ({ onlyIn, from, to: to.replace('$GITHUB_REPOSITORY', 'ada/ada') }));
  assert.equal(rules.length, 3);
  const change = (line) => rules.reduce((now, { onlyIn, from, to }) => (now.includes(onlyIn) ? now.replaceAll(from, to) : now), line);
  const copy = readme.split('\n').map(change).join('\n');
  assert.equal(copy.match(/githubusercontent\.com\/Ofear/g), null);
  assert.match(copy, /\[One star on this project\]\(https:\/\/github\.com\/ada\/ada\)/);
  assert.match(copy, /\[See the code\]\(https:\/\/github\.com\/ada\/ada\/tree\/main\/src\)/);
  assert.match(copy, /Open \[this project\]\(https:\/\/github\.com\/Ofear\/Ofear\) and press/);
});

test('the jobs save their work, and they do not disturb other people', () => {
  const job = (name) => readFileSync(new URL(`../.github/workflows/${name}.yml`, import.meta.url), 'utf8');
  assert.match(job('wake'), /continue-on-error: \$\{\{ github\.event_name == 'watch' \}\}/);
  assert.match(job('wake'), /ref: \$\{\{ github\.ref_name \}\}/, 'two stars at the same time: the second job needs the newest commit');
  assert.match(job('wake'), /git commit [^\n]*\n +git push --quiet \|\| echo/, 'a change of somebody else in the same minute does not stop the pictures');
  assert.match(job('wake'), /git push --quiet --force origin pictures/);
  assert.match(job('page'), /if: github\.repository == 'Ofear\/Ofear'/);
});

test('on a tablet the photo of Robin has its own row', () => {
  assert.match(readme, /<source media="[^"]*\(min-width: 768px\) and \(max-width: 1011px\)" width="640" srcset="[^"]*robin\.webp">/);
});

test('links inside the page have the long form: on a profile page the short form works only in Firefox', () => {
  const headings = [...readme.matchAll(/^#+ (.*)$/gm)].map(([, words]) => `#user-content-${words.toLowerCase().replace(/[^\w ]/g, '').replaceAll(' ', '-')}`);
  const links = [...readme.matchAll(/\]\((#[^)]*)\)/g)].map(([, link]) => link);
  assert.ok(links.length > 0);
  assert.deepEqual(links.filter((link) => !headings.includes(link)), []);
});
