import assert from 'node:assert/strict';
import { test } from 'node:test';
import { drawWake } from '../src/draw-wake.mjs';
import { wordsBySystem } from '../src/senses.mjs';
import { GREETINGS, LANGUAGES, languageCodes, storyLines } from '../src/words.mjs';
import { SHAPES, days, story } from './story.mjs';

const pictures = Object.fromEntries(SHAPES.map((shape) => [shape, drawWake({ ...story, shape })]));

test('the story tells only true numbers', () => {
  const text = (numbers) => storyLines({ dayCount: 368, greenDayCount: 68, device: 'computer', ...numbers }).flat().join(' ');
  assert.equal(text({}), 'The 68 brightest days are my eyes and hands. The other 300 days? My big head. I can feel your mouse, too. Look down.');
  assert.match(text({ greenDayCount: 200, dayCount: 371 }), /The 68 brightest days are my eyes and hands\. The other 303 days\?/);
  assert.match(text({ greenDayCount: 67 }), /67 green days light up my eyes\./);
  assert.match(text({ greenDayCount: 1 }), /1 green day lights up my eyes\./);
  assert.match(text({ greenDayCount: 0 }), /No green days yet\./);
  assert.match(text({ device: 'phone' }), /You can touch me, too\. Look down\.$/);
});

test('every layout shows the real numbers, and says what works on this device', () => {
  for (const shape of SHAPES) {
    for (const words of ['492 contributions in the last year', 'Ofir Hadad’s last year', 'The 68 brightest days', `The other ${days.length - 68} days?`]) {
      assert.ok(pictures[shape].includes(`>${words}<`), `${shape}: ${words}`);
    }
  }
  assert.deepEqual(SHAPES.map((shape) => pictures[shape].includes('>your mouse, too.<')), [true, false, true]);
  assert.deepEqual(SHAPES.map((shape) => pictures[shape].includes('>You can touch me, too.<')), [false, true, false]);
  assert.deepEqual(SHAPES.map((shape) => /viewBox="0 0 (\d+)/.exec(pictures[shape])[1]), ['846', '390', '390']);
});

test('a name with special letters cannot break the picture', () => {
  assert.match(drawWake({ ...story, owner: '<b>&Co' }), />&lt;b>&amp;Co’s last year</);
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
