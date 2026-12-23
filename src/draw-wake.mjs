// The main picture: the graph, the flying squares, the living body and the words.
import { COLOR_STYLE, GLOW } from './colors.mjs';
import { clockOf } from './clock.mjs';
import { AWAKE, EYES_WAKE, LEAVE, RETURN, STILL_POSE, WORDS, wakeFilm } from './film-wake.mjs';
import { drawFlight } from './flight.mjs';
import { hairStyle } from './hair.mjs';
import { drawLiving, holdPose, livingStyle, moveByFilm } from './living.mjs';
import { senseStyle, wordsByLanguage, wordsByRule, wordsBySystem } from './senses.mjs';
import { squaresOf } from './squares.mjs';
import { STAGES, homeOf } from './stage.mjs';
import { drawLines, short, textTag } from './text.mjs';
import { FALLBACK_GREETING, GREETINGS, LANGUAGES, languageCodes, storyLines } from './words.mjs';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// A flying square keeps the color of its day in the graph and gets a new color in the body.
function colorChange({ colorName, colors: [from, to], isEyeStart }, { percent }) {
  const [start, end] = isEyeStart ? [EYES_WAKE.jump, EYES_WAKE.wait] : [LEAVE.from + 0.7, AWAKE.from - 0.1];
  const fill = (color) => `{fill:var(--${color})}`;
  return `@keyframes ${colorName}{0%,${percent(start)}${fill(from)}${percent(end)},${percent(RETURN.from + 0.2)}${fill(to)}${percent(RETURN.from + 2.2)},100%${fill(from)}}`;
}

function filmStyle(squares, clock) {
  const { percent, play, appear, showOnly, hideOnly } = clock;
  const { from, to } = AWAKE;
  const oneOfEachColor = [...new Map(squares.map((square) => [square.colorName, square])).values()];
  return `${moveByFilm(wakeFilm, clock)}
${oneOfEachColor.map((square) => colorChange(square, clock)).join('\n')}
.flying rect{animation:${clock.seconds}s linear infinite}
${showOnly('living', AWAKE)}
${hideOnly('flying', AWAKE)}
@keyframes card{0%,${percent(LEAVE.from + 0.2)}{opacity:1}${percent(LEAVE.from + 1.1)},${percent(RETURN.from + 1.4)}{opacity:0}${percent(RETURN.from + 2.4)},100%{opacity:1}}.card{${play('card')}}
@keyframes shadow{0%,${percent(from - 0.5)}{opacity:0}${percent(from + 0.3)},${percent(to)}{opacity:1}${percent(to + 0.5)},100%{opacity:0}}.shadow{opacity:0;${play('shadow')}}
@keyframes glass{0%,${percent(from)}{opacity:0}${percent(from + 0.5)},${percent(to - 0.5)}{opacity:1}${percent(to)},100%{opacity:0}}.back,.shine{${play('glass')}}
@keyframes lit{0%,${percent(from + 0.2)}{opacity:0}${percent(from + 0.44)}{opacity:.5}${percent(from + 0.64)}{opacity:.1}${percent(from + 0.84)},${percent(to - 1.6)}{opacity:1}${percent(to - 0.4)},100%{opacity:0}}.lit{opacity:0;${play('lit')}}
${hairStyle(clock, AWAKE)}
${appear('hello', ...WORDS.hello)}
${appear('see', ...WORDS.see)}
${WORDS.facts.map((time, i) => appear(`fact${i}`, ...time)).join('\n')}
${WORDS.stories.map((time, i) => appear(`story${i}`, ...time)).join('\n')}`;
}

function drawCard(year, stage) {
  const { card, rows, tile, step } = stage;
  const labels = [];
  if (stage.monthLabels) {
    let lastMonth = '';
    for (const day of year.days.filter(({ weekday }) => weekday === 0)) {
      const month = day.date.slice(5, 7);
      if (month !== lastMonth && day.week < 52) labels.push(`<text x="${short(homeOf(day, stage).x - tile / 2)}" y="${rows[0].y - 8}" font-size="12">${MONTHS[Number(month) - 1]}</text>`);
      lastMonth = month;
    }
    ['Mon', 'Wed', 'Fri'].forEach((name, i) => labels.push(`<text x="12" y="${rows[0].y + 9 + step * (1 + i * 2)}" font-size="12">${name}</text>`));
  }
  return `<g class="card"><text x="1" y="17" font-size="16">${year.total} contributions in the last year</text>
<rect x="${card.x}" y="${card.y}" width="${card.width}" height="${card.height}" rx="6" fill="none" stroke="var(--line)"/>${labels.join('')}</g>`;
}

function drawGreetings({ text, hello, see, facts }) {
  const one = (greeting, languages) => {
    const anchor = greeting.rightToLeft && text.anchor === 'start' ? 'end' : text.anchor;
    const more = `text-anchor="${anchor}"${greeting.rightToLeft ? ' direction="rtl"' : ''}`;
    return `<g${languages}>`
      + textTag('hello', text.x, hello.y, { size: hello.size, weight: 700, more }, greeting.hello)
      + textTag('see soft', text.x, see.y, { size: see.size, more }, greeting.see)
      + textTag('fact0 green', facts.valueX, facts.y, { size: facts.size, weight: 600 }, wordsByRule({ safari: greeting.name })) + '</g>';
  };
  // The browser shows the first group whose language the visitor reads.
  return `<switch>${GREETINGS.map((greeting) => one(greeting, ` systemLanguage="${languageCodes(greeting.codes)}"`)).join('\n')}${one(FALLBACK_GREETING, '')}</switch>`;
}

const COMPUTER = { windows: 'Windows', mac: 'Mac', linux: 'Linux. One of us.', other: 'a mystery' };

function machineRow(device) {
  if (device === 'phone') return ['phone', [wordsByRule({ 'apple-touch': 'iPhone', 'not-apple-touch': 'Android, I think' })]];
  const words = wordsBySystem(COMPUTER).map((word) => `<tspan class="not-apple-touch">${word}</tspan>`);
  return ['computer', [...words, '<tspan class="apple-touch">iPad</tspan>']];
}

function drawFacts({ facts, device }) {
  const { labelX, valueX, y, step, size } = facts;
  const rows = [
    ['languages', [`<tspan class="not-safari">${wordsByLanguage(LANGUAGES.map(({ codes, name }) => ({ codes: languageCodes(codes), word: name })))}</tspan>`]],
    ['screen', [wordsByRule({ dark: 'dark mode. Good taste.', light: 'light mode. So bright.' })]],
    machineRow(device),
    ['browser', [wordsByRule({ chrome: 'Chrome, or its cousin', firefox: 'Firefox. Respect.', safari: 'Safari, or its cousin' })]],
    ['javascript', ['none. I am a picture.']],
  ];
  return rows.map(([label, values], i) => [
    textTag(`fact${i} soft`, labelX, y + i * step, { size }, label),
    ...values.map((value) => textTag(`fact${i} green gated`, valueX, y + i * step, { size, weight: 600, more: 'xml:space="preserve"' }, value)),
  ].join('')).join('\n');
}

export function drawWake({ year, owner, starCount = 0, shape = 'wide', still = false }) {
  const stage = STAGES[shape];
  const clock = clockOf(wakeFilm.seconds);
  const squares = squaresOf(year.days, stage);
  const flight = still ? { style: '', svg: '' } : drawFlight(squares, stage, clock);
  const stories = storyLines({ owner, dayCount: year.days.length, greenDayCount: year.days.filter(({ count }) => count > 0).length, starCount });
  const { middle, width, height, zoom } = stage;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img">
<title>${year.total} contributions wake up, become a small creature, and look back at you</title>
<style><![CDATA[${COLOR_STYLE}
${senseStyle()}
${livingStyle(stage)}
${still ? holdPose(STILL_POSE) : filmStyle(squares, clock)}
${flight.style}]]></style>
${GLOW}
${still ? '' : drawCard(year, stage)}
<ellipse class="shadow" cx="${middle.x}" cy="${short(middle.y + 126 * zoom)}" rx="84" ry="8"/>
${flight.svg}
<g class="living">${drawLiving(squares, starCount)}</g>
${drawGreetings(stage)}
${drawFacts(stage)}
${still ? '' : stories.map((lines, i) => drawLines(`story${i}`, lines, stage.text, stage.story)).join('\n')}
</svg>
`;
}
