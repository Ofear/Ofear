import assert from 'node:assert/strict';
import { test } from 'node:test';
import { COMPUTER, MOST_HAIRS_HERE, MOST_LETTERS, PHONE, drawLive } from '../src/pictures/draw-live.mjs';
import { putLiveYomi } from '../src/github/readme.mjs';
import { STAGES } from '../src/film/stage.mjs';
import { LIVE_WORDS } from '../src/words.mjs';
import { busyYear, days, quietYear, story, withYear } from './story.mjs';

const source = drawLive(story);
const { themeCSS } = JSON.parse(/%%\{init: (.*)\}%%/.exec(source)[1]);
const label = /A\["(.*)"\]:::m/.exec(source)[1];

test('the diagram is never too long for GitHub', () => {
  for (const year of [story.year.days, quietYear, busyYear]) {
    for (const starCount of [0, 7, 100, 5000]) assert.ok(drawLive({ ...withYear(year), starCount }).length < MOST_LETTERS - 500);
  }
});

test('the diagram has no letters that GitHub takes out or reads as something else', () => {
  for (const bad of ["'", '<', '>', 'url(', '@import', '\\']) assert.ok(!themeCSS.includes(bad), `the CSS has ${bad}`);
  for (const bad of ['"', '#', '<script', 'NaN', 'undefined']) assert.ok(!label.includes(bad), `the label has ${bad}`);
  assert.equal(themeCSS.split('{').length, themeCSS.split('}').length);
});

test('every cell has a place and a rule for the mouse', () => {
  const cellRows = label.match(/<g>(?:<rect\/>)+<\/g>/g);
  const rows = cellRows.length, columns = cellRows[0].match(/<rect\/>/g).length;
  for (const [name, size, move] of [['x', columns, 'rect'], ['y', rows, 'g']]) {
    const numbers = [...themeCSS.matchAll(new RegExp(`\\.st:has\\(\\.cells ${move}:nth-child\\((\\d+)\\)[^{]*\\{--${name}:(\\d+)\\}`, 'g'))];
    assert.deepEqual(numbers.map(([, child, value]) => child - value), Array(size).fill(1), name);
  }
  assert.equal(themeCSS.match(/\.cells rect:nth-child\(\d+\)\{x:/g).length, columns);
  assert.equal(themeCSS.match(/\.cells g:nth-child\(\d+\)\{transform:/g).length, rows);
});

test('the corner of the diagram, the stage and the cells belong together, on a computer and on a phone', () => {
  for (const [device, width, height] of [['all', 846, 330], ['not all', 360, 456]]) {
    const rules = themeCSS.split(`@media ${device} and (hover:hover) and (pointer:fine){`)[1];
    assert.ok(rules.startsWith(`.corner{transform:translate(${width - 1}px,${height - 1}px)!important}`), device);
    assert.ok(rules.includes(`.m foreignObject,.m div:has(.st){width:${width}px!important;height:${height}px}`), `${device}: no part of Yomi is outside of the frame`);
    assert.ok(rules.includes(`.st{width:${width}px;height:${height}px}`), device);
    assert.ok(rules.includes(`.cells{transform:scale(${width / 846},${height / 330})}`), device);
  }
});

test('the live Yomi rests after about two minutes, so an open page does not use the battery', () => {
  assert.doesNotMatch(themeCSS, /infinite/);
  assert.match(themeCSS, /animation:snore 4\.2s 29[;}]/);
});

test('every star is a hair here too, up to 100, and every color of the body has a rule', () => {
  const hairs = (starCount) => drawLive({ ...story, starCount }).split("<path class='h").length - 1;
  assert.deepEqual([0, 1, 7, 100, 900].map(hairs), [0, 1, 7, MOST_HAIRS_HERE, MOST_HAIRS_HERE]);
  const colorsOf = (year) => [...drawLive({ ...withYear(year), starCount: 100 }).matchAll(/<path class='(\w+)'/g)].map(([, color]) => color);
  for (const color of new Set([...colorsOf(quietYear), ...colorsOf(busyYear)])) assert.ok(themeCSS.includes(`.me .${color}{`), `no rule for ${color}`);
});

test('people who cannot see it, and apps that cannot draw it, get words', () => {
  assert.ok(source.startsWith(`%% ${LIVE_WORDS.forApps}\n`));
  assert.ok(label.startsWith(`<div class=no>${LIVE_WORDS.noStyle}</div>`));
  assert.match(source, /accTitle: Yomi.*\n\s+accDescr: The robot sleeps until your mouse wakes it up\./);
  const readAloud = [...label.matchAll(/<text class='say sleeps (\w+)'>/g)].map(([, state]) => state);
  assert.deepEqual(readAloud, ['sleep', 'sleepOnPhone']);
  assert.equal(label.match(/<text class='say \w+' aria-hidden=true>/g).length, 2, 'a screen reader must not read all states at once');
});

test('the README gets a new Yomi only for a new owner, new hair, a new month or new code', () => {
  const put = (readme, login, starCount, year = days) => putLiveYomi(readme, login, { ...withYear(year), starCount });
  const first = put('Before\n<!-- Yomi of nobody -->\n<!-- end of Yomi -->\nAfter\n', 'ada', 3);
  const [firstLine] = first.split('\n').slice(1);
  assert.match(firstLine, /^<!-- Yomi of ada, hairs: 3, days until: 2026-12, look: \w{7} -->$/);
  assert.equal(first, `Before\n${firstLine}\n\`\`\`mermaid\n${drawLive({ ...story, starCount: 3 })}\`\`\`\n<!-- end of Yomi -->\nAfter\n`);

  const quietDay = days.findIndex(({ count }) => count === 0);
  const nextDay = days.with(quietDay, { ...days[quietDay], count: 5, level: 2 });
  assert.notEqual(drawLive(withYear(nextDay)), drawLive(withYear(days)), 'the next day must look different, or this test sees nothing');
  const nextMonth = [...days.slice(1), { ...days.at(-1), date: '2027-01-01' }];
  assert.equal(put(first, 'ada', 3, nextDay), first, 'one more day is not enough');
  assert.match(put(first, 'ada', 3, nextMonth), /days until: 2027-01,/);
  assert.match(put(first, 'ada', 4), /<!-- Yomi of ada, hairs: 4,/);
  assert.match(put(first, 'grace', 3), /<!-- Yomi of grace, hairs: 3,/);
  assert.equal(put(first.replace(/look: \w+/, 'look: old'), 'ada', 3), first, 'new code');
  const full = put(first, 'ada', MOST_HAIRS_HERE);
  assert.equal(put(full, 'ada', 5000), full, 'more stars than hairs change nothing');
});

test('an owner can take the live Yomi out of the README', () => {
  assert.equal(putLiveYomi('Only words\n', 'ada', story), 'Only words\n');
});

test('the live Yomi keeps its helpers: a slow network, a fast mouse, small and growing windows, strong colors, phones', () => {
  const config = JSON.parse(/%%\{init: (.*)\}%%/.exec(source)[1]);
  assert.equal(config.layout, 'dagre', 'the big engine is too late on a slow network');
  assert.match(themeCSS, /\.plate\{[^}]*skewX\(/, 'with one "matrix" thin lines fly out of the head');
  assert.match(themeCSS, /and \(max-width:600px\)\{\.awake \.small,\.face \.small,\.hush\{display:none\}/, 'buttons cover the words in a small window');
  assert.match(themeCSS, /and \(max-width:420px\)\{\.awake,\.face\{transform:/, 'buttons cover the words in a very small window');
  assert.match(themeCSS, /\.all\{transform:scale\(min\(1,/, 'the robot is cut when the window grows');
  assert.match(themeCSS, /\.call\{font-weight:700;fill:var\(--fgColor-default\)!important\}/, 'black words in dark mode');
  assert.match(themeCSS, /\.z\{font-weight:700;fill:/, 'the snoring has the color of the eyes');
  assert.match(themeCSS, /@media\(forced-colors:active\)\{[^@]*fill:CanvasText!important/, 'white words on white');
  assert.match(themeCSS, /@media not all [^{]*\{.*\.sleep\{display:none\}\.sleepOnPhone\{display:inline\}\}/, 'a phone has no mouse');
});

test('the live Yomi has the right places', () => {
  assert.ok(COMPUTER.sleep.y < 50, 'the call must stand at the top, or a laptop does not show it');
  assert.equal(COMPUTER.middle.x, STAGES.wide.middle.x, 'the film and the live Yomi stand in one line');
  const [, farthest] = /--right-x:clamp\(146,var\(--mx\) - 40,(\d+)\)/.exec(themeCSS);
  assert.ok(Number(farthest) + 15 <= PHONE.width / 2, 'the edge of a phone cuts the hand');
});

test('asleep and awake the body floats with two names: one name would stay at rest after the first two minutes', () => {
  assert.match(themeCSS, /\.me\{animation:breathe /);
  assert.match(themeCSS, /:hover \.me\{animation:jump [^}]*,float /);
});
