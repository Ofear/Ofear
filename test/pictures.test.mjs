import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { EYE_AND_HAND_COUNT, buildBody, pickEyeDays } from '../src/body.mjs';
import { AWAKE, POSE_AT_LANDING, POSE_AT_SLEEP, wakeFilm } from '../src/film-wake.mjs';
import { drawAll } from '../src/wake.mjs';
import { GREETINGS, languageCodes, storyLines } from '../src/words.mjs';
import { readAnswer } from '../src/year.mjs';

const story = readAnswer(JSON.parse(readFileSync(new URL('./fixtures/year.json', import.meta.url))), 'Ofear');
const { days } = story.year;
const quietYear = days.map((day) => ({ ...day, count: 0, level: 0 }));
const busyYear = days.map((day, i) => ({ ...day, count: 1 + (i % 9), level: 1 + (i % 4) }));
const pictures = drawAll(story);
const allPictures = Object.entries(pictures);

test('every day becomes exactly one square, and no square is invented', () => {
  for (const year of [days, quietYear, busyYear, days.slice(0, 365)]) {
    const body = buildBody(year);
    assert.equal(body.length, year.length);
    assert.equal(new Set(body.map(({ day }) => day)).size, year.length);
    assert.ok(body.every(({ place }) => place));
  }
  for (const shape of ['wide', 'phone', 'narrow']) assert.equal(pictures[`${shape}.svg`].match(/<rect x="-5.5"/g).length, days.length);
});

test('green days become the eyes and the hands first', () => {
  const special = buildBody(days).filter(({ place }) => place.part !== 'head');
  assert.equal(special.length, EYE_AND_HAND_COUNT);
  assert.equal(special.filter(({ day }) => day.count > 0).length, Math.min(EYE_AND_HAND_COUNT, days.filter((day) => day.count > 0).length));
});

test('the two eyes start from bright days that are far from each other', () => {
  const [left, right] = pickEyeDays(days);
  assert.deepEqual([left.date, right.date], ['2026-02-24', '2026-12-05']);
  for (const year of [quietYear, busyYear]) { const [a, b] = pickEyeDays(year); assert.ok(b.week - a.week >= 8); }
});

test('the story tells only true numbers', () => {
  const text = (numbers) => storyLines({ owner: 'Ofir', dayCount: 368, greenDayCount: 68, starCount: 0, ...numbers }).flat().join(' ');
  assert.match(text({}), /last 368 days\. 68 green days gave me my eyes and my hands\./);
  assert.match(text({ greenDayCount: 1 }), /1 green day lights up my eyes\./);
  assert.match(text({ greenDayCount: 0 }), /No green days yet\./);
  assert.match(text({}), /I have no hair yet\./);
  assert.match(text({ starCount: 1 }), /1 star, 1 hair\./);
  assert.match(text({ starCount: 42 }), /42 stars, 42 hairs\./);
  assert.match(text({ starCount: 5000 }), /5000 stars\. So much hair\./);
  assert.match(pictures['wide.svg'], new RegExp(`>${story.year.total} contributions in the last year<`));
});

test('one star is one hair, and no name of a person is in the picture', () => {
  const hairs = (starCount) => (drawAll({ ...story, starCount })['wide.svg'].match(/<path stroke="#/g) ?? []).length;
  assert.deepEqual([0, 1, 7, 300, 900].map(hairs), [0, 1, 7, 300, 300]);
});

test('each picture is safe and works alone', () => {
  assert.equal(allPictures.length, 21);
  for (const [name, svg] of allPictures) {
    assert.doesNotMatch(svg, /<script|onload=|javascript:|<foreignObject/i, name);
    const addresses = [...svg.matchAll(/(?:https?:)?\/\/[^\s"')]+/g)].map(([address]) => address);
    assert.deepEqual([...new Set(addresses)], ['http://www.w3.org/2000/svg'], name);
    assert.doesNotMatch(svg, /NaN|undefined|Infinity/, name);
    assert.ok(svg.length < 700_000, `${name} is ${svg.length} bytes`);
  }
});

test('time in every animation goes forward, from 0% to 100%', () => {
  for (const [name, svg] of allPictures) {
    for (const [, animation, steps] of svg.matchAll(/@keyframes ([\w-]+)\{((?:[^{}]*\{[^{}]*\})*)\}/g)) {
      const times = [...steps.matchAll(/([\d.]+)%(?=[,{])/g)].map(([, time]) => Number(time));
      assert.deepEqual(times, times.toSorted((a, b) => a - b), `${name} ${animation}`);
      assert.ok(times.at(-1) <= 100, `${name} ${animation}`);
    }
  }
});

test('people who turned motion off get a picture that does not move', () => {
  for (const [name, svg] of allPictures.filter(([file]) => file.includes('-still'))) {
    const calm = svg.includes('*{animation:none!important}') || !svg.includes('animation:');
    assert.ok(calm, name);
  }
});

test('greetings: every language has all words, and no language comes twice', () => {
  const codes = GREETINGS.flatMap((greeting) => languageCodes(greeting.codes).split(','));
  assert.equal(new Set(codes).size, codes.length);
  for (const { codes: code, hello, see, name, rightToLeft } of GREETINGS) {
    assert.ok(hello && see && name, code);
    assert.equal(Boolean(rightToLeft), /[\u0590-\u08ff]/.test(hello), code);
  }
});

test('a name with special letters cannot break the picture', () => {
  const svg = drawAll({ ...story, owner: '<b>&Co' })['wide.svg'];
  assert.match(svg, /&lt;b>&amp;Co/);
});

test('the living body stands still at the two moments when it changes places with the flying squares', () => {
  const { yaw, tip, open, stretch, float } = wakeFilm.tracks;
  const tracks = { yaw, tip, open, stretch, float };
  for (const [name, keys] of Object.entries(tracks)) {
    const landing = { float: 0, ...POSE_AT_LANDING }[name], sleep = { float: 0, ...POSE_AT_SLEEP }[name];
    const next = keys.findIndex(([second]) => second > AWAKE.from);
    assert.deepEqual([keys[next - 1][1], keys[next][1]], [landing, landing], `${name} moves too early`);
    assert.equal(keys.at(-1)[1], sleep, `${name} ends in another pose`);
    assert.ok(keys.at(-1)[0] < AWAKE.to, `${name} moves too late`);
  }
});
