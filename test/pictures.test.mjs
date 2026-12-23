import assert from 'node:assert/strict';
import { test } from 'node:test';
import { drawWake } from '../src/draw-wake.mjs';
import { checkPictures, drawAll } from '../src/wake.mjs';
import { SHAPES, days, story, withYear } from './story.mjs';

const pictures = drawAll(story);
const allPictures = Object.entries(pictures);

test('each picture is safe and works alone', () => {
  assert.equal(allPictures.length, 17);
  for (const [name, svg] of allPictures) {
    assert.doesNotMatch(svg, /<script|\son\w+=|javascript:|<foreignObject/i, name);
    const addresses = [...svg.matchAll(/(?:https?:)?\/\/[^\s"')]+/g)].map(([address]) => address);
    assert.deepEqual([...new Set(addresses)], ['http://www.w3.org/2000/svg'], name);
    assert.ok(svg.length < 700_000, `${name} is ${svg.length} bytes`);
  }
});

test('one star is one hair, up to 300', () => {
  const hairs = (starCount) => drawWake({ ...story, starCount }).split('<path stroke="#').length - 1;
  assert.deepEqual([0, 1, 7, 300, 900].map(hairs), [0, 1, 7, 300, 300]);
});

test('time in every animation goes forward, from 0% to 100%', () => {
  for (const [name, svg] of allPictures) {
    for (const [, animation, steps] of svg.matchAll(/@keyframes ([\w-]+)\{((?:[^{}]*\{[^{}]*\})*)\}/g)) {
      const times = [...steps.matchAll(/([\d.]+)%(?=[,{])/g)].map(([, time]) => Number(time));
      assert.deepEqual(times, times.toSorted((a, b) => a - b), `${name} ${animation}`);
      assert.equal(times[0], 0, `${name} ${animation}`);
      assert.ok(times.at(-1) <= 100, `${name} ${animation}`);
    }
  }
});

test('people who turned motion off get a picture that does not move', () => {
  const stillPictures = allPictures.filter(([name]) => name.endsWith('-still.svg'));
  assert.equal(stillPictures.length, 8);
  for (const [name, svg] of stillPictures) assert.ok(svg.includes('*{animation:none!important}') || !svg.includes('animation:'), name);
  assert.match(pictures['play.svg'], /@media \(prefers-reduced-motion:reduce\)\{#me\{animation:none/);
});

// A year of days that starts on another Sunday. The graph on GitHub always starts on a Sunday.
function yearFrom(firstSunday) {
  return days.map((day, i) => ({ ...day, date: new Date(firstSunday + i * 86_400_000).toISOString().slice(0, 10) }));
}

test('the names of the months never touch each other, on any week of the year', () => {
  for (let week = 0; week < 53; week++) {
    const svg = drawWake(withYear(yearFrom(Date.parse('2025-12-21') + week * 7 * 86_400_000)));
    const places = [...svg.matchAll(/<text x="([\d.]+)" y="[\d.]+" font-size="12">(?!Mon|Wed|Fri)\w{3}</g)].map(([, x]) => Number(x));
    assert.ok(places.length >= 11, `week ${week} has only ${places.length} names`);
    for (const [i, x] of places.entries()) if (i > 0) assert.ok(x - places[i - 1] >= 28, `week ${week}: two names are only ${x - places[i - 1]} apart`);
    assert.ok(places.at(-1) < 820, `week ${week}: the last name does not fit`);
  }
});

test('broken pictures never replace good pictures', () => {
  checkPictures(pictures, days);
  assert.throws(() => checkPictures(pictures, days.slice(0, 300)), /at least 365 days/);
  assert.throws(() => checkPictures({ ...pictures, 'see.svg': '<svg x="NaN"/>' }, days), /see\.svg has a broken number/);
  for (const shape of SHAPES) {
    const oneSquareLess = pictures[`${shape}.svg`].replace(/<rect x="-5.5".*\n/, '');
    assert.throws(() => checkPictures({ ...pictures, [`${shape}.svg`]: oneSquareLess }, days), new RegExp(`${shape}\\.svg has 367 squares for 368 days`));
  }
});
