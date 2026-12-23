import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MOST_HAIRS_HERE, MOST_LETTERS, drawLive } from '../src/draw-live.mjs';
import { putLiveYomi } from '../src/readme.mjs';
import { busyYear, quietYear, story, withYear } from './story.mjs';

const source = drawLive(story);
const { themeCSS } = JSON.parse(/%%\{init: (.*)\}%%/.exec(source)[1]);
const label = /A\["(.*)"\]:::m/.exec(source)[1];

test('the diagram is never too long for GitHub', () => {
  for (const days of [story.year.days, quietYear, busyYear]) {
    for (const starCount of [0, 7, 100, 5000]) assert.ok(drawLive({ ...withYear(days), starCount }).length < MOST_LETTERS - 500);
  }
});

test('the diagram has no letters that GitHub takes out or reads as something else', () => {
  for (const bad of ["'", '<', '>', 'url(', '@import', '\\']) assert.ok(!themeCSS.includes(bad), `the CSS has ${bad}`);
  for (const bad of ['"', '#', '<script', 'NaN', 'undefined']) assert.ok(!label.includes(bad), `the label has ${bad}`);
  assert.equal(themeCSS.split('{').length, themeCSS.split('}').length);
});

test('every cell under the mouse has a rule', () => {
  const columns = label.match(/<g>(<rect\/>)+<\/g>/)[0].split('<rect/>').length - 1, rows = label.match(/<g>(?:<rect\/>)+<\/g>/g).length;
  assert.deepEqual([themeCSS.match(/\{--x:\d+\}/g).length, themeCSS.match(/\{--y:\d+\}/g).length], [columns, rows]);
});

test('apps that cannot draw it show words for people first', () => {
  assert.match(source, /^%% This app shows me as code\. Open this page in a browser/);
  assert.match(label, /^<div class=no>I cannot feel your mouse today\./);
  assert.match(source, /accTitle: Yomi.*\n\s+accDescr: The robot turns its head to your mouse\./);
});

test('the README gets a new Yomi only for a new owner, new hair or new code', () => {
  const put = (readme, login, starCount) => putLiveYomi(readme, login, { ...story, starCount });
  const first = put('Before\n<!-- Yomi of nobody -->\n<!-- end of Yomi -->\nAfter\n', 'ada', 3);
  assert.match(first, /^Before\n<!-- Yomi of ada, hairs: 3, look: \w{7} -->\n```mermaid\n%% This app[\s\S]*```\n<!-- end of Yomi -->\nAfter\n$/);
  assert.equal(put(first, 'ada', 3), first, 'nothing is new');
  assert.match(put(first, 'ada', 4), /<!-- Yomi of ada, hairs: 4,/);
  assert.match(put(first, 'grace', 3), /<!-- Yomi of grace, hairs: 3,/);
  assert.equal(put(first.replace(/look: \w+/, 'look: old'), 'ada', 3), first, 'new code');
  const full = put(first, 'ada', MOST_HAIRS_HERE);
  assert.equal(put(full, 'ada', 5000), full, 'more stars than hairs change nothing');
});

test('an owner can take the live Yomi out of the README', () => {
  assert.equal(putLiveYomi('Only words\n', 'ada', story), 'Only words\n');
});
