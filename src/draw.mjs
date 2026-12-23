// Draws one SVG picture: the graph, the flying squares, the living body and the words.
import { pickEyeDays } from './body.mjs';
import { keysOfSquare, matrixOf, scatter } from './flight.mjs';
import { drawLiving, livingStyle } from './living.mjs';
import { STAGES, homeOf } from './stage.mjs';
import { styleOf, systemWords } from './look.mjs';
import { escapeXml, percent, short } from './text.mjs';
import { FALLBACK_GREETING, GREETINGS, languageCodes, storyLines } from './words.mjs';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// The front of the head is dark glass. The rest gets light from the top left.
function headColor({ s, t }, index) {
  const onGlass = Math.abs(s) ** 3 / 0.52 + Math.abs(t + 0.05) ** 3 / 0.2 < 1;
  if (onGlass) return t < -0.28 ? 'glass2' : 'glass';
  const shadow = 1.9 + s * 1.2 + t * 1.9 + (scatter(index + 77) - 0.5) * 0.9;
  return `k${Math.max(0, Math.min(4, Math.round(shadow)))}`;
}

function bodyColor(day, place, index) {
  if (place.part !== 'head') return 'eye';
  return day.level > 0 ? `c${day.level}` : headColor(place, index);
}

// Adds to every square where it lives in the graph, how it flies, and its two colors.
function prepareSquares(body, days, stage) {
  const eyeDays = pickEyeDays(days);
  const brightest = eyeDays.reduce((best, day) => (day.count > best.count ? day : best), eyeDays[0]);
  const eyeHomes = eyeDays.map((day) => homeOf(day, stage));
  return body.map(({ day, place }, index) => {
    const home = homeOf(day, stage);
    // The squares near the two eyes leave first.
    const distance = Math.min(1, ...eyeHomes.map((eye) => Math.hypot(home.x - eye.x, home.y - eye.y) / (stage.width / 2)));
    const angle = scatter(index) * Math.PI * 2, force = 20 + scatter(index + 500) * 70;
    return {
      place, home,
      isEyeStart: eyeDays.includes(day) && place.part === 'eye', wakesFirst: day === brightest,
      delay: distance * 0.8 + scatter(index + 900) * 0.2,
      spin: ((50 + scatter(index + 300) * 130) * Math.PI) / 180,
      push: { x: Math.cos(angle) * force, y: Math.sin(angle) * force * 0.7 },
      colors: [`c${day.level}`, bodyColor(day, place, index)],
    };
  });
}

const colorName = ({ colors: [from, to], isEyeStart }) => `${from}-${to}${isEyeStart ? '-early' : ''}`;

function drawFlight(squares, stage) {
  const rules = squares.map((square, i) => {
    const steps = keysOfSquare(square, stage).map(([second, shape]) => {
      const [a, b, c, d, x, y] = matrixOf(shape);
      return `${percent(second)}{transform:matrix(${[a, b, c, d].map((value) => short(value, 2)).join(',')},${short(x)},${short(y)})}`;
    });
    return `@keyframes s${i}{${steps.join('')}}`;
  });
  const rects = squares.map((square, i) => `<rect x="-5.5" y="-5.5" width="11" height="11" rx="1.8" transform="translate(${short(square.home.x)} ${short(square.home.y)})" style="animation-name:s${i},${colorName(square)}"/>`);
  return { css: rules.join('\n'), svg: `<g class="flying">${rects.join('\n')}</g>` };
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

const textTag = (name, x, y, { size, weight = 400, more = '' }, words) => `<text class="${name}" x="${x}" y="${y}" font-size="${size}" font-weight="${weight}"${more && ` ${more}`}>${words}</text>`;

function drawGreetings({ text, hello, see, facts }) {
  const one = (greeting, isFallback) => {
    const anchor = greeting.rightToLeft && text.anchor === 'start' ? 'end' : text.anchor;
    const more = `text-anchor="${anchor}"${greeting.rightToLeft ? ' direction="rtl"' : ''}`;
    return `<g${isFallback ? '' : ` systemLanguage="${languageCodes(greeting.codes)}"`}>`
      + textTag('hello', text.x, hello.y, { size: hello.size, weight: 700, more }, greeting.hello)
      + textTag('see soft', text.x, see.y, { size: see.size, more }, greeting.see)
      + textTag('fact0 green', facts.valueX, facts.y, { size: facts.size, weight: 600 }, greeting.name) + '</g>';
  };
  return `<switch>${GREETINGS.map((greeting) => one(greeting, false)).join('\n')}${one(FALLBACK_GREETING, true)}</switch>`;
}

function drawFacts(stage) {
  const { labelX, valueX, y, step, size } = stage.facts;
  const pick = (options) => Object.entries(options).map(([name, words]) => `<tspan class="${name}">${words}</tspan>`).join('');
  const machine = stage === STAGES.phone
    ? ['phone', [pick({ iphone: 'iPhone', android: 'Android, I think' })]]
    : ['computer', systemWords({ windows: 'Windows', mac: 'Mac', linux: 'Linux. One of us.', other: 'a mystery' })];
  const rows = [
    ['language', []],
    ['screen', [pick({ dark: 'dark mode. Good taste.', light: 'light mode. So bright.' })]],
    machine,
    ['browser', [pick({ chrome: 'Chrome, or its cousin', firefox: 'Firefox. Respect.', safari: 'Safari, or its cousin' })]],
    ['javascript', ['none. I am a picture.']],
  ];
  return rows.map(([label, values], i) => [
    textTag(`fact${i} soft`, labelX, y + i * step, { size }, label),
    ...values.map((value) => textTag(`fact${i} green gated`, valueX, y + i * step, { size, weight: 600, more: 'xml:space="preserve"' }, value)),
  ].join('')).join('\n');
}

const drawStories = ({ text, story }, stories) => stories.map((lines, i) => lines.map((line, row) => textTag(
  `story${i}`, text.x, story.y + row * story.step, { size: story.size, weight: 600, more: `text-anchor="${text.anchor}"` }, escapeXml(line),
)).join('')).join('\n');

export function drawPicture({ year, body, people = [], shape = 'wide', still = false }) {
  const stage = STAGES[shape];
  const squares = prepareSquares(body, year.days, stage);
  const flight = still ? { css: '', svg: '' } : drawFlight(squares, stage);
  const stories = storyLines({ dayCount: year.days.length, greenDayCount: year.days.filter(({ count }) => count > 0).length, starCount: people.length });
  const colorChanges = [...new Map(squares.map((square) => [colorName(square), square])).entries()];
  const { middle, width, height } = stage;
  const shadow = `<ellipse class="shadow" cx="${middle.x}" cy="${short(middle.y + 126 * stage.zoom)}" rx="84" ry="8" fill="var(--shade)"/>`;
  const film = still ? `${shadow}\n${drawLiving(squares, people)}` : `${drawCard(year, stage)}
${shadow}
${flight.svg}
<g class="living">${drawLiving(squares, people)}</g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img">
<title>${year.total} contributions wake up, become a small creature, and look back at you</title>
<style><![CDATA[${styleOf({ colorChanges, still })}
${livingStyle(stage, still)}
${flight.css}]]></style>
<radialGradient id="glow"><stop stop-color="var(--glow)" stop-opacity=".34"/><stop offset=".55" stop-color="var(--glow)" stop-opacity=".1"/><stop offset="1" stop-color="var(--glow)" stop-opacity="0"/></radialGradient>
${film}
${drawGreetings(stage)}
${drawFacts(stage)}
${still ? '' : drawStories(stage, stories)}
</svg>
`;
}
