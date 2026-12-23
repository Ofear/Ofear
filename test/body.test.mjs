import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildBody, pickEyeDays } from '../src/robot/body.mjs';
import { AWAKE, EYES_WAKE, FILM_SECONDS, LEAVE, POSE_AT_LANDING, POSE_AT_SLEEP, RETURN, WORDS, wakeFilm } from '../src/film/film-wake.mjs';
import { busyYear, days, quietYear } from './story.mjs';

test('every day becomes exactly one square, and no square is invented', () => {
  for (const year of [days, quietYear, busyYear, days.slice(0, 365)]) {
    const body = buildBody(year);
    assert.equal(body.length, year.length);
    assert.equal(new Set(body.map(({ day }) => day)).size, year.length);
    assert.ok(body.every(({ place }) => place));
  }
});

test('the brightest days are the eyes and the hands', () => {
  const body = buildBody(days);
  const inFaceAndHands = body.filter(({ place }) => place.part !== 'head').map(({ day }) => day.count);
  const inHead = body.filter(({ place }) => place.part === 'head').map(({ day }) => day.count);
  assert.equal(inFaceAndHands.length, 2 * 26 + 2 * 8, 'an eye has 26 squares, and a hand has 8');
  assert.ok(Math.min(...inFaceAndHands) >= Math.max(...inHead));
});

test('the two eyes start from bright days that are far from each other', () => {
  assert.deepEqual(pickEyeDays(days).map(({ date }) => date), ['2026-02-24', '2026-12-05']);
  for (const year of [quietYear, busyYear]) {
    const [left, right] = pickEyeDays(year);
    assert.ok(right.week - left.week >= 8);
  }
});

const layouts = [{ wordsAre: 'right' }, { wordsAre: 'above' }];

test('the living body stands still at the two moments when it changes places with the flying squares', () => {
  for (const layout of layouts) {
    const { yaw, tip, open, stretch, float } = wakeFilm(layout).tracks;
    for (const [name, keys] of Object.entries({ yaw, tip, open, stretch, float })) {
      const landing = { float: 0, ...POSE_AT_LANDING }[name], sleep = { float: 0, ...POSE_AT_SLEEP }[name];
      const next = keys.findIndex(([second]) => second > AWAKE.from);
      assert.deepEqual([keys[next - 1][1], keys[next][1]], [landing, landing], `${name} moves too early`);
      assert.equal(keys.at(-1)[1], sleep, `${name} ends in another pose`);
      assert.ok(keys.at(-1)[0] < AWAKE.to, `${name} moves too late`);
    }
  }
});

test('the squares land before the body wakes up, and are at home before the film starts again', () => {
  assert.ok(LEAVE.from + LEAVE.spread + LEAVE.seconds <= AWAKE.from);
  assert.ok(EYES_WAKE.close + 0.6 <= AWAKE.from);
  assert.ok(RETURN.from >= AWAKE.to);
  assert.ok(RETURN.from + RETURN.spread + RETURN.seconds <= FILM_SECONDS);
});

test('the creature looks at its words: to the right on a computer, and up on a phone', () => {
  const [onComputer, onPhone] = layouts.map((layout) => {
    const { yaw, tip } = wakeFilm(layout).tracks;
    const valueAt = (keys) => keys.findLast(([second]) => second <= WORDS.facts[1][0])[1];
    return { yaw: valueAt(yaw), tip: valueAt(tip) };
  });
  assert.ok(onComputer.yaw > 15, 'to the right');
  assert.ok(onPhone.tip < -10 && Math.abs(onPhone.yaw) < 10, 'up');
});

test('only one group of words is on the stage at a time', () => {
  const { hello, see, facts, goodbye } = WORDS;
  for (const [, to] of [hello, see, ...facts]) assert.ok(to + 0.3 <= goodbye[0], 'the goodbye comes too early');
  assert.ok(facts.at(-1)[0] + 2.5 < facts.at(-1)[1], 'people need time to read the last fact');
  assert.ok(goodbye[1] < AWAKE.to);
});
