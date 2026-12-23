import assert from 'node:assert/strict';
import { test } from 'node:test';
import { drawPlay } from '../src/pictures/draw-play.mjs';
import { drawWake } from '../src/pictures/draw-wake.mjs';
import { wordsBySystem } from '../src/senses.mjs';
import { FACTS, GOODBYE, GREETINGS, LANGUAGES, PLAY_WORDS, languageCodes } from '../src/words.mjs';
import { SHAPES, story, withYear } from './story.mjs';

const pictures = Object.fromEntries(SHAPES.map((shape) => [shape, drawWake({ ...story, shape })]));

test('every layout has its own size and all of its words', () => {
  assert.deepEqual(SHAPES.map((shape) => /viewBox="0 0 (\d+)/.exec(pictures[shape])[1]), ['846', '390', '390']);
  const { phone, computer, ...forAll } = FACTS;
  for (const shape of SHAPES) {
    const [machine, otherMachine] = shape === 'phone' ? [phone, computer] : [computer, phone];
    const words = [...[...Object.values(forAll), machine].flatMap((row) => Object.values(row)), ...GOODBYE, '492 contributions in the last year'];
    for (const word of words) assert.ok(pictures[shape].includes(`${word}<`), `${shape}: ${word}`);
    assert.ok(!pictures[shape].includes(`>${otherMachine.label}<`), `${shape}: ${otherMachine.label}`);
  }
});

test('one contribution is not "1 contributions", and a big number has a comma', () => {
  const { year } = withYear(story.year.days);
  assert.match(drawWake({ ...story, year: { ...year, total: 1 } }), />1 contribution in the last year</);
  assert.match(drawWake({ ...story, year: { ...year, total: 12345 } }), />12,345 contributions in the last year</);
});

test('the big picture has words for a mouse, for a finger and for a press', () => {
  const svg = drawPlay(story);
  for (const [name, state] of [['mouse', 'calm mouse'], ['finger', 'calm finger'], ['pressed', 'pressed']]) {
    assert.match(svg, new RegExp(`<g class="${state}"><text [^>]*>${PLAY_WORDS[name]}</text></g>`));
  }
});

test('every language has all words, and no language comes twice', () => {
  for (const list of [GREETINGS, LANGUAGES]) {
    const codes = list.flatMap(({ codes: some }) => languageCodes(some).split(','));
    assert.equal(new Set(codes).size, codes.length);
  }
  for (const { codes, hello, see, name, rightToLeft } of GREETINGS) {
    assert.ok(hello && see && name, codes);
    assert.equal(Boolean(rightToLeft), /[\u0590-\u08ff]/.test(hello), codes);
  }
  for (const { codes, name } of LANGUAGES) assert.notEqual(name, codes, 'a language needs its own name');
});

// The three ways of browsers to choose one child of a <switch>. "visitor" is the list of languages in the settings.
const choices = [...pictures.wide.matchAll(/<g systemLanguage="([^"]*)"><text class="hello"[^>]*>([^<]*)</g)]
  .map(([, codes, hello]) => ({ codes: codes.split(','), hello }));
const matches = (language) => ({ codes }) => codes.some((code) => code === language || code.startsWith(`${language}-`));
const chooseLikeChrome = (visitor) => choices.find((choice) => visitor.some((language) => matches(language)(choice)))?.hello;
const chooseLikeFirefox = (visitor) => visitor.map((language) => choices.find(matches(language))).find(Boolean)?.hello;
const chooseLikeOldSafari = ([first]) => choices.find(({ codes }) => codes.length === 1 && codes[0] === first.split('-')[0])?.hello;

test('a visitor gets the greeting in their own language', () => {
  // The language lists of a new Chrome, from components/strings/components_locale_settings_*.xtb in its source.
  const visitors = {
    'he-IL,he,en-US,en': 'שלום.', 'nb-NO,nb,no,nn,en-US,en': 'Hei.', 'tr-TR,tr,en-US,en': 'Merhaba.',
    'vi-VN,vi,fr-FR,fr,en-US,en': 'Xin chào.', 'sk-SK,sk,cs,en-US,en': 'Ahoj.', 'lt,en-US,en,ru,pl': 'Labas.', 'uk-UA,uk,en-US,en': 'Привіт.',
    'pt-BR,pt,en-US,en': 'Olá.', 'zh-TW,zh,en-US,en': '你好。', 'es-419,es': 'Hola.', 'de-DE,de,en-US,en': 'Hallo.', 'sr-RS,sr,en-US,en': 'Здраво.',
    'hi-IN,hi,en-US,en': 'नमस्ते।', 'ar,en-US,en': 'مرحبا.', 'ja,en-US,en': 'こんにちは。', 'en-GB,en-US,en': 'Hello.', 'en-US,en': 'Hello.',
  };
  for (const [languages, hello] of Object.entries(visitors)) {
    const visitor = languages.split(',');
    assert.deepEqual([chooseLikeChrome(visitor), chooseLikeFirefox(visitor), chooseLikeOldSafari(visitor)], [hello, hello, hello], languages);
  }
  assert.equal(chooseLikeChrome(['xx']), undefined, 'an unknown language gets the last child, and that is English');
  assert.match(pictures.wide, /<g><text class="hello"[^>]*>Hello\.<.*<\/g><\/switch>/);
});

test('Safari tells the name of the language, or says that it does not know it', () => {
  const [, names, last] = /<g class="safari"><switch>([\s\S]*?)<text class="green"[^>]*>([^<]*)<\/text><\/switch>/.exec(pictures.wide);
  assert.match(names, /systemLanguage="ka"[^>]*>ქართული</);
  assert.equal(last, FACTS.languages.unknown);
});

test('every computer sees exactly one word for its system', () => {
  const words = wordsBySystem({ windows: 'Windows', mac: 'Mac', linux: 'Linux', other: 'a mystery' });
  const isOpen = (word, fonts) => [...word.matchAll(/class="(if|not)-(\w+)"/g)].every(([, kind, system]) => fonts.includes(system) === (kind === 'if'));
  const seenWith = (...fonts) => words.filter((word) => isOpen(word, fonts)).map((word) => word.replace(/<[^>]*>/g, '').trim());
  assert.deepEqual(seenWith('windows'), ['Windows']);
  assert.deepEqual(seenWith('mac'), ['Mac']);
  assert.deepEqual(seenWith('linux'), ['Linux']);
  assert.deepEqual(seenWith(), ['a mystery']);
  // Some people install fonts of other systems. Windows wins over Mac, and Mac wins over Linux.
  assert.deepEqual(seenWith('windows', 'mac', 'linux'), ['Windows']);
  assert.deepEqual(seenWith('windows', 'linux'), ['Windows']);
  assert.deepEqual(seenWith('mac', 'linux'), ['Mac']);
});

test('each system is known by its own fonts', () => {
  const fontsOf = (system) => new RegExp(`font-family:open-${system};src:([^;]*)`).exec(pictures.wide)[1];
  assert.match(fontsOf('windows'), /Segoe UI/);
  assert.match(fontsOf('mac'), /Helvetica Neue/);
  assert.match(fontsOf('linux'), /DejaVu Sans/);
});

test('each word is for the right visitor', () => {
  const { screen, computer, phone, browser } = FACTS;
  const wanted = [[screen.dark, 'dark'], [screen.light, 'light'], [computer.windows, 'Windows'], [computer.mac, 'Mac'], [computer.linux, 'Linux'],
    [phone.other, 'not an'], [browser.chrome, 'Chrom'], [browser.firefox, 'Firefox'], [browser.safari, 'WebKit']];
  for (const [words, start] of wanted) assert.ok(words.startsWith(start), `${words} must start with ${start}`);
  assert.ok(pictures.phone.includes(`<tspan class="apple-touch">${phone.apple}</tspan><tspan class="not-apple-touch">${phone.other}</tspan>`));
});
