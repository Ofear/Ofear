// The words next to the body: the greeting and the list of facts.
import { wordsByLanguage, wordsByRule, wordsBySystem } from '../senses.mjs';
import { escapeXml, textTag } from './text.mjs';
import { FACTS, FALLBACK_GREETING, GREETINGS, LANGUAGES, languageCodes, languageRules } from '../words.mjs';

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
      + textTag('hello', text.x, hello.y, { size: hello.size, weight: 700, more }, escapeXml(greeting.hello))
      + textTag('see soft', text.x, see.y, { size: see.size, more }, escapeXml(greeting.see)) + '</g>';
  };
  return firstMatch(GREETINGS, drawOne, drawOne(FALLBACK_GREETING, ''));
}

// Chrome and Firefox tell all languages of the visitor, so there the names stand in one line. Safari tells only one language.
function drawLanguages(fact, { valueX, size }, y, pictureWidth) {
  const drawName = (name, languageRule = '') => `<text class="green" x="${valueX}" y="${y}"${languageRule}>${escapeXml(name)}</text>`;
  const unknown = drawName(FACTS.languages.unknown);
  const names = wordsByLanguage(LANGUAGES.map(({ codes, name }) => ({ codes: languageCodes(codes), word: name })));
  const allCodes = LANGUAGES.map(({ codes }) => languageCodes(codes)).join(',');
  // A long list fades out at the edge of the picture.
  return `<linearGradient id="fade" gradientUnits="userSpaceOnUse" x1="${pictureWidth - 80}" x2="${pictureWidth - 4}">`
    + '<stop stop-color="var(--green)"/><stop offset="1" stop-color="var(--green)" stop-opacity="0"/></linearGradient>'
    + `<g class="${fact}" font-size="${size}" font-weight="600">`
    + `<g class="not-safari"><text class="fading gated" x="${valueX}" y="${y}" xml:space="preserve">${names}</text>`
    + `<switch><g systemLanguage="${allCodes}"/>${unknown}</switch></g>`
    + `<g class="safari">${firstMatch(LANGUAGES, ({ name }, languageRule) => drawName(name, languageRule), unknown)}</g></g>`;
}

function machineRow(device) {
  const { phone, computer } = FACTS;
  if (device === 'phone') return [phone.label, [wordsByRule({ 'apple-touch': phone.apple, 'not-apple-touch': phone.other })]];
  const words = wordsBySystem(computer).map((word) => `<tspan class="not-apple-touch">${word}</tspan>`);
  return [computer.label, [...words, wordsByRule({ 'apple-touch': computer.apple })]];
}

export function drawFacts({ facts, device, width }) {
  const { labelX, valueX, y, step, size } = facts;
  const { languages, screen, browser, scripts, server } = FACTS;
  // The computer comes first, because nobody expects that a picture knows it.
  const rows = [
    machineRow(device),
    [browser.label, [wordsByRule({ chrome: browser.chrome, firefox: browser.firefox, safari: browser.safari })]],
    // If Safari says "dark" to a picture, it is true. If it says "light", nobody knows.
    [screen.label, [wordsByRule({ dark: screen.dark, 'light not-safari': screen.light, 'light safari': screen.safari })]],
    [languages.label, []],
    [scripts.label, [escapeXml(scripts.none)]],
    [server.label, [escapeXml(server.none)]],
  ];
  const languageRow = rows.findIndex(([label]) => label === languages.label);
  const drawRow = ([label, values], i) => textTag(`fact${i} soft`, labelX, y + i * step, { size }, escapeXml(label))
    + values.map((value) => textTag(`fact${i} green gated`, valueX, y + i * step, { size, weight: 600, more: 'xml:space="preserve"' }, value)).join('');
  return `${rows.map(drawRow).join('\n')}\n${drawLanguages(`fact${languageRow}`, facts, y + languageRow * step, width)}`;
}
