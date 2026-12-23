// The words next to the body: the greeting and the list of facts about the visitor.
import { wordsByLanguage, wordsByRule, wordsBySystem } from './senses.mjs';
import { escapeXml, textTag } from './text.mjs';
import { FALLBACK_GREETING, GREETINGS, LANGUAGES, languageCodes, languageRules } from './words.mjs';

// The browser shows only the first child of <switch> whose language the visitor reads.
// The last child has no language rule, so it is for everybody else.
function firstMatch(items, draw, lastChild) {
  const children = items.flatMap((item) => languageRules(item.codes).map((codes) => draw(item, ` systemLanguage="${codes}"`)));
  return `<switch>${children.join('\n')}${lastChild}</switch>`;
}

export function drawGreetings({ text, hello, see }) {
  const drawOne = (greeting, languageRule) => {
    const anchor = greeting.rightToLeft && text.anchor === 'start' ? 'end' : text.anchor;
    const more = `text-anchor="${anchor}"${greeting.rightToLeft ? ' direction="rtl"' : ''}`;
    return `<g${languageRule}>`
      + textTag('hello', text.x, hello.y, { size: hello.size, weight: 700, more }, greeting.hello)
      + textTag('see soft', text.x, see.y, { size: see.size, more }, greeting.see) + '</g>';
  };
  return firstMatch(GREETINGS, drawOne, drawOne(FALLBACK_GREETING, ''));
}

// Chrome and Firefox tell all languages of the visitor, so there the names stand in one line. Safari tells only one language.
function drawLanguages({ valueX, y, size }, pictureWidth) {
  const drawName = (name, languageRule = '') => `<text class="green" x="${valueX}" y="${y}"${languageRule}>${name}</text>`;
  const unknown = drawName('one I do not know yet');
  const names = wordsByLanguage(LANGUAGES.map(({ codes, name }) => ({ codes: languageCodes(codes), word: name })));
  const allCodes = LANGUAGES.map(({ codes }) => languageCodes(codes)).join(',');
  return `<linearGradient id="fade" gradientUnits="userSpaceOnUse" x1="${pictureWidth - 80}" x2="${pictureWidth - 4}">`
    + '<stop stop-color="var(--green)"/><stop offset="1" stop-color="var(--green)" stop-opacity="0"/></linearGradient>'
    + `<g class="fact0" font-size="${size}" font-weight="600">`
    + `<g class="not-safari"><text class="fading gated" x="${valueX}" y="${y}" xml:space="preserve">${names}</text>`
    + `<switch><g systemLanguage="${allCodes}"/>${unknown}</switch></g>`
    + `<g class="safari">${firstMatch(LANGUAGES, ({ name }, languageRule) => drawName(name, languageRule), unknown)}</g></g>`;
}

const COMPUTERS = { windows: 'Windows. Be strong.', mac: 'Mac. Fancy.', linux: 'Linux. One of us.', other: 'a mystery' };

function machineRow(device) {
  if (device === 'phone') return ['phone', [wordsByRule({ 'apple-touch': 'iPhone', 'not-apple-touch': 'not an iPhone. Rebel.' })]];
  const computers = wordsBySystem(COMPUTERS).map((word) => `<tspan class="not-apple-touch">${word}</tspan>`);
  return ['computer', [...computers, '<tspan class="apple-touch">an iPhone or an iPad</tspan>']];
}

export function drawFacts({ facts, device, width }, owner) {
  const { labelX, valueX, y, step, size } = facts;
  // Each row is: the label, the possible words, and the color of the words. A long name fades out at the edge of the picture.
  const rows = [
    ['languages', []],
    ['screen', [wordsByRule({ dark: 'dark mode. Good taste.', light: 'light mode. My eyes!' })]],
    machineRow(device),
    ['browser', [wordsByRule({ chrome: 'Chromium, like everybody', firefox: 'Firefox. Respect.', safari: 'WebKit. Smooth.' })]],
    ['javascript', ['none. I am a picture.']],
    ['made of', [`${escapeXml(owner)}’s last year`], 'fading'],
  ];
  const drawRow = ([label, values, color = 'green'], i) => textTag(`fact${i} soft`, labelX, y + i * step, { size }, label)
    + values.map((value) => textTag(`fact${i} ${color} gated`, valueX, y + i * step, { size, weight: 600, more: 'xml:space="preserve"' }, value)).join('');
  return `${rows.map(drawRow).join('\n')}\n${drawLanguages(facts, width)}`;
}
