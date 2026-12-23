import assert from 'node:assert/strict';
import { test } from 'node:test';
import { drawWake } from '../src/pictures/draw-wake.mjs';
import { checkPictures, drawAll } from '../src/wake.mjs';
import { STAGES } from '../src/film/stage.mjs';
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

test('each file has its own picture', () => {
  const widthOf = (name) => /viewBox="0 -?\d+ (\d+)/.exec(pictures[name])[1];
  assert.deepEqual(['wide', 'wide-still', 'phone', 'phone-still', 'narrow', 'narrow-still'].map((name) => widthOf(`${name}.svg`)), ['846', '846', '390', '390', '390', '390']);
  assert.equal(new Set(Object.values(pictures)).size, allPictures.length, 'two files have the same picture');
});

test('the graph is the same as on GitHub: the months, and the place and the light of each day', () => {
  const months = [...pictures['wide.svg'].matchAll(/font-size="12">(?!Mon|Wed|Fri)(\w{3})</g)].map(([, month]) => month);
  assert.deepEqual(months, ['Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']);
  const squares = [...pictures['wide.svg'].matchAll(/<rect x="-5\.5"[^>]*translate\(([\d.]+) ([\d.]+)\)" style="animation-name:s\d+,(c\d)/g)];
  const wanted = days.map(({ week, weekday, level }) => `${51.5 + week * 15} ${65.5 + weekday * 15} c${level}`);
  assert.deepEqual(squares.map(([, x, y, color]) => `${x} ${y} ${color}`).toSorted(), wanted.toSorted());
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

test('every picture rests after about two minutes, so an open page does not use the battery', () => {
  for (const [name, svg] of allPictures) {
    assert.doesNotMatch(svg, /infinite/, name);
    for (const [, seconds, times] of svg.matchAll(/([\d.]+)s linear ([\d.]+) forwards/g)) {
      assert.ok(seconds * times > 90 && seconds * times < 150, `${name} plays for ${seconds * times} seconds`);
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
  assert.throws(() => drawAll(withYear(days.slice(0, 300))), /at least 365 days/);
  assert.throws(() => checkPictures({ ...pictures, 'see.svg': '<svg x="NaN"/>' }, days), /see\.svg has a broken number/);
  for (const shape of SHAPES) {
    const oneSquareLess = pictures[`${shape}.svg`].replace(/<rect x="-5.5".*\n/, '');
    assert.throws(() => checkPictures({ ...pictures, [`${shape}.svg`]: oneSquareLess }, days), new RegExp(`${shape}\\.svg has 367 squares for 368 days`));
  }
});

test('every group of words has its own place', () => {
  for (const [shape, { hello, see, facts }] of Object.entries(STAGES)) {
    assert.ok(see.y - see.size > hello.y, `${shape}: "I can see you" is on top of "Hello"`);
    assert.ok(facts.y - facts.size > see.y, `${shape}: the facts are on top of "I can see you"`);
  }
});

test('small helpers: dark mode in a tab of its own, the end of a long list, and a phone in the big picture', () => {
  for (const [name, svg] of allPictures) assert.match(svg, /color-scheme:light dark/, `${name} has a white page in dark mode`);
  assert.match(pictures['wide.svg'], /\.fading\{fill:url\(#fade\)\}/);
  assert.match(pictures['play.svg'], /@media \(pointer:coarse\)\{\.finger\{display:inline\}\.mouse\{display:none\}\}/, 'a phone has no mouse');
});
