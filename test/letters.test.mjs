// People can change every word. Letters with a special meaning in SVG or in a diagram must not break the pictures.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { drawLive } from '../src/pictures/draw-live.mjs';
import { checkPictures, drawAll } from '../src/wake.mjs';
import * as words from '../src/words.mjs';
import { days, story } from './story.mjs';

const STRANGE = ' & <3 "#';
const NOT_WORDS = ['codes', 'rightToLeft'];

// Puts the strange letters at the end of every word that a visitor can see.
function makeStrange(group) {
  for (const [key, value] of Object.entries(group)) {
    if (NOT_WORDS.includes(key)) continue;
    if (typeof value === 'string') group[key] = value + STRANGE;
    else if (typeof value === 'object') makeStrange(value);
  }
}
for (const group of [words.GREETINGS, words.LANGUAGES, words.FACTS, words.GOODBYE, words.LIVE_WORDS, words.PLAY_WORDS]) makeStrange(group);

test('every word can have the letters & < " #', () => {
  const pictures = drawAll(story);
  for (const name of ['wide.svg', 'phone.svg', 'play.svg']) assert.ok(pictures[name].includes(' &amp; &lt;3 "#'), name);
});

test('the diagram has no bare quote and no bare "#" in its text', () => {
  const [, label] = /A\["(.*)"\]:::m/.exec(drawLive(story));
  assert.ok(label.includes(' &amp; &lt;3 #quot;&num;'));
  assert.doesNotMatch(label.replaceAll('#quot;', ''), /["#]/);
});

test('a picture with a bare letter stops the job', () => {
  const pictures = drawAll(story);
  for (const letters of ['Tom & Jerry', 'I <3 you']) {
    assert.throws(() => checkPictures({ ...pictures, 'see.svg': `<svg><text>${letters}</text></svg>` }, days), /see\.svg has a bare/);
  }
});
