// Five small pictures. The same creature shows one sense in each of them.
import { COLOR_STYLE } from './colors.mjs';
import { clockOf } from './clock.mjs';
import { scatter } from './squares.mjs';
import { short } from './text.mjs';

const STEP = 7, SIZE = 6;
const HEAD_ROWS = [
  '...#######...',
  '.###########.',
  '##ooooooooo##',
  '#ooooooooooo#',
  '#ooooooooooo#',
  '#ooooooooooo#',
  '#ooooooooooo#',
  '##ooooooooo##',
  '.###########.',
  '...#######...',
];
const HEAD = { x: 30, y: 26, width: 13 * STEP - 1, height: 10 * STEP - 1 };
const CANVAS = { width: 150, height: 112 };

const square = (x, y, size = SIZE) => `M${short(x)} ${short(y)}h${size}v${size}h-${size}z`;
const dot = (x, y, color, more = '') => `<rect x="${x}" y="${y}" width="${SIZE}" height="${SIZE}" rx="1.2" class="${color}" stroke="none"${more && ` ${more}`}/>`;

function drawHead() {
  const byColor = {};
  HEAD_ROWS.forEach((row, r) => [...row].forEach((mark, c) => {
    if (mark === '.') return;
    const shadow = 1.9 + (c / 6 - 1) * 1.2 + (r / 4.5 - 1) * 1.9 + (scatter(r * 13 + c) - 0.5) * 0.9;
    const color = mark === 'o' ? (r < 4 ? 'glass2' : 'glass') : `k${Math.max(0, Math.min(4, Math.round(shadow)))}`;
    byColor[color] = (byColor[color] ?? '') + square(HEAD.x + c * STEP, HEAD.y + r * STEP);
  }));
  const back = `<rect class="back" x="${HEAD.x + 9}" y="${HEAD.y + 14}" width="${HEAD.width - 18}" height="${HEAD.height - 28}"/>`;
  return back + Object.entries(byColor).map(([color, d]) => `<path class="${color}" stroke="none" d="${d}"/>`).join('');
}

// An eye has nine squares. A happy eye hides the lower middle ones.
function drawEye(column, happy) {
  const x = HEAD.x + column * STEP, y = HEAD.y + 3 * STEP;
  const squares = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) if (!(happy && c === 1 && r > 0)) squares.push(square(x + c * STEP, y + r * STEP));
  return `<path class="eye blink" stroke="none" d="${squares.join('')}"/>`;
}
const drawEyes = (happy = false) => `<g class="look">${drawEye(2, happy)}${drawEye(8, happy)}</g>`;
const HAND = ['.##', '###', '###'];
const drawHand = (x, y) => `<path class="eye" stroke="none" d="${HAND.flatMap((row, r) => [...row].map((mark, c) => (mark === '#' ? square(x + c * STEP, y + r * STEP) : ''))).join('')}"/>`;

const keyframes = (clock, name, steps) => `@keyframes ${name}{${steps.map(([second, rule]) => `${clock.percent(second)}{${rule}}`).join('')}}`;
const SOFT = 'animation-timing-function:cubic-bezier(.45,0,.2,1)';
const moveTo = (x, y) => `transform:translate(${x}px,${y}px);${SOFT}`;

function blinkStyle(clock, seconds) {
  const steps = seconds.flatMap((second) => [[second, 'transform:none'], [second + 0.08, 'transform:scaleY(.1)'], [second + 0.24, 'transform:none']]);
  return `${keyframes(clock, 'blink', [[0, 'transform:none'], ...steps, [clock.seconds, 'transform:none']])}.blink{transform-box:fill-box;transform-origin:center;${clock.play('blink')}}`;
}

// See: a small app window flies around the head, and the eyes follow it.
function see() {
  const clock = clockOf(7);
  const window = `<g class="window"><rect x="-17" y="-12" width="34" height="24" rx="3" fill="var(--glass2)" stroke="var(--green)" stroke-width="1.5"/><path d="M-17-5h34" stroke="var(--green)" stroke-width="1.5"/><circle cx="-12" cy="-8.5" r="1.2" class="eye" stroke="none"/><circle cx="-8" cy="-8.5" r="1.2" class="eye" stroke="none"/><path d="M-11 1h15M-11 6h9" stroke="var(--eye)" stroke-width="2" stroke-linecap="round"/></g>`;
  const style = `${keyframes(clock, 'window', [[0, moveTo(19, 30)], [1.6, moveTo(19, 30)], [2.6, moveTo(75, 14)], [3.2, moveTo(75, 14)], [4.2, moveTo(131, 34)], [5.8, moveTo(131, 34)], [7, moveTo(19, 30)]])}
.window{transform:translate(131px,34px);${clock.play('window')}}
${keyframes(clock, 'look', [[0, moveTo(-6, -2)], [1.5, moveTo(-6, -2)], [2.4, moveTo(0, -6)], [3.1, moveTo(0, -6)], [4, moveTo(6, -2)], [5.7, moveTo(6, -2)], [6.8, moveTo(-6, -2)], [7, moveTo(-6, -2)]])}
.look{transform:translate(6px,-2px);${clock.play('look')}}
${blinkStyle(clock, [1, 4.9])}`;
  return { title: 'The creature follows a floating window with its eyes', style, svg: drawHead() + drawEyes() + window };
}

// Hear: headphones, a happy face, and light that jumps with the music.
function hear() {
  const clock = clockOf(4);
  const beat = Array.from({ length: 8 }, (_, i) => [[i * 0.5, `transform:none;${SOFT}`], [i * 0.5 + 0.22, `transform:translateY(3.5px) scaleY(.97);${SOFT}`]]).flat();
  const colors = ['#ab7df8', '#e85aad', '#f0883e', '#f0883e', '#e85aad', '#ab7df8'];
  const bars = colors.map((color, i) => {
    const x = i < 3 ? 3 + i * 7 : 128 + (i - 3) * 7;
    return `<rect class="bar bar${i}" x="${x}" y="40" width="5" height="44" rx="2.5" fill="${color}"/>`;
  }).join('');
  const barStyle = colors.map((_, i) => {
    const steps = Array.from({ length: 17 }, (_, n) => [n * 0.25, `transform:scaleY(${short(0.25 + scatter(i * 31 + (n % 16)) * 0.75, 2)})`]);
    return `${keyframes(clock, `bar${i}`, steps)}.bar${i}{transform:scaleY(${short(0.35 + scatter(i) * 0.5, 2)});${clock.play(`bar${i}`)}}`;
  }).join('\n');
  const phones = '<path d="M33 60C33 8 117 8 117 60" fill="none" stroke="#e85aad" stroke-width="5" stroke-linecap="round"/><rect x="25" y="48" width="12" height="26" rx="5" fill="#e85aad"/><rect x="113" y="48" width="12" height="26" rx="5" fill="#e85aad"/>';
  const style = `${keyframes(clock, 'beat', [...beat, [4, 'transform:none']])}.beat{transform-origin:75px 96px;${clock.play('beat')}}
.bar{transform-box:fill-box;transform-origin:center}
${barStyle}`;
  return { title: 'The creature hears music and moves with it', style, svg: `${bars}<g class="beat">${drawHead()}${drawEyes(true)}${phones}</g>` };
}

// Speak: a voice moves on the glass, and sound waves go out.
function speak() {
  const clock = clockOf(5);
  const heights = [0.4, 0.8, 1, 0.7, 0.5];
  const mouth = heights.map((height, i) => `<rect class="eye voice voice${i}" stroke="none" x="${58 + i * 7}" y="68" width="4.5" height="13" rx="2.2" style="--rest:${height}"/>`).join('');
  const voiceStyle = heights.map((_, i) => {
    const steps = Array.from({ length: 26 }, (_, n) => [n * 0.2, `transform:scaleY(${n > 17 && n < 24 ? 0.18 : short(0.2 + scatter(i * 17 + (n % 25)) * 0.8, 2)})`]);
    return `${keyframes(clock, `voice${i}`, steps)}.voice${i}{${clock.play(`voice${i}`)}}`;
  }).join('\n');
  const waves = [0, 1, 2].map((i) => `<path class="wave wave${i}" d="M${127 + i * 7} ${56 - i * 6}q${6 + i * 2} ${8 + i * 6} 0 ${16 + i * 12}" fill="none" stroke="var(--eye)" stroke-width="3" stroke-linecap="round"/>`).join('');
  const waveStyle = [0, 1, 2].map((i) => `${keyframes(clock, `wave${i}`, [[0, 'opacity:0'], ...[0.2, 1.3, 2.4].flatMap((start) => [[start + i * 0.18, 'opacity:0'], [start + i * 0.18 + 0.15, 'opacity:1'], [start + i * 0.18 + 0.55, 'opacity:0']]), [5, 'opacity:0']])}.wave${i}{${clock.play(`wave${i}`)}}`).join('\n');
  const style = `.voice{transform-box:fill-box;transform-origin:center;transform:scaleY(var(--rest))}
${voiceStyle}
${waveStyle}
${blinkStyle(clock, [0.9, 3.9])}`;
  return { title: 'The creature talks', style, svg: `${drawHead()}<g transform="translate(0 -5)">${drawEyes()}</g>${mouth}${waves}` };
}

// Touch: a hand presses a button, and the button lights up.
function touch() {
  const clock = clockOf(5);
  const button = '<rect class="button" x="120" y="86" width="26" height="17" rx="5" fill="var(--glass2)" stroke="var(--soft)" stroke-width="1.5"/><rect class="light" x="120" y="86" width="26" height="17" rx="5" fill="var(--eye)"/><rect class="ring" x="120" y="86" width="26" height="17" rx="5" fill="none" stroke="var(--eye)" stroke-width="2"/>';
  const style = `${keyframes(clock, 'hand', [[0, moveTo(0, 0)], [0.9, moveTo(0, 0)], [1.5, moveTo(8, -12)], [1.9, moveTo(8, -12)], [2.05, moveTo(8, 4)], [2.35, moveTo(8, 2)], [2.8, moveTo(8, -12)], [3.6, moveTo(0, 0)], [5, moveTo(0, 0)]])}.hand{${clock.play('hand')}}
${keyframes(clock, 'light', [[0, 'opacity:0'], [2.03, 'opacity:0'], [2.08, 'opacity:1'], [3.4, 'opacity:1'], [4.2, 'opacity:0'], [5, 'opacity:0']])}.light{${clock.play('light')}}
${keyframes(clock, 'ring', [[0, 'opacity:0;transform:none'], [2.05, 'opacity:0;transform:none'], [2.1, 'opacity:1;transform:none'], [2.8, 'opacity:0;transform:scale(1.7,2)'], [5, 'opacity:0;transform:none']])}.ring{opacity:0;transform-box:fill-box;transform-origin:center;${clock.play('ring')}}
${keyframes(clock, 'look', [[0, moveTo(0, 0)], [0.7, moveTo(0, 0)], [1.1, moveTo(6, 5)], [3.3, moveTo(6, 5)], [3.8, moveTo(0, 0)], [5, moveTo(0, 0)]])}.look{transform:translate(6px,5px);${clock.play('look')}}
${blinkStyle(clock, [2.02, 4.3])}`;
  return { title: 'The creature presses a button', style, svg: `${drawHead()}${drawEyes()}${button}<g class="hand">${drawHand(114, 70)}</g>` };
}

// Think: three squares wait, then one bright idea.
function think() {
  const clock = clockOf(6);
  const dots = [0, 1, 2].map((i) => dot(61 + i * 11, 8, 'eye', `style="animation-name:dot${i}"`).replace('class="eye"', 'class="eye dots"')).join('');
  const idea = `<g class="idea"><rect x="69" y="3" width="12" height="12" rx="2.5" fill="#e3b341"/><path d="M62 9h-5M88 9h5M66 1l-3-3M84 1l3-3" stroke="#e3b341" stroke-width="2.5" stroke-linecap="round"/></g>`;
  const dotStyle = [0, 1, 2].map((i) => keyframes(clock, `dot${i}`, [[0, 'opacity:.2'], ...[0, 1, 2].flatMap((round) => [[round * 1.1 + i * 0.25 + 0.05, 'opacity:.2'], [round * 1.1 + i * 0.25 + 0.2, 'opacity:1'], [round * 1.1 + i * 0.25 + 0.5, 'opacity:.2']]), [3.95, 'opacity:0'], [5.7, 'opacity:0'], [6, 'opacity:.2']])).join('\n');
  const style = `${dotStyle}
.dots{animation:${clock.seconds}s linear infinite}
${keyframes(clock, 'idea', [[0, 'opacity:0;transform:scale(.2)'], [3.95, 'opacity:0;transform:scale(.2)'], [4.15, 'opacity:1;transform:scale(1.35)'], [4.35, 'opacity:1;transform:none'], [5.5, 'opacity:1;transform:none'], [5.7, 'opacity:0;transform:scale(.2)'], [6, 'opacity:0;transform:scale(.2)']])}.idea{opacity:0;transform-box:fill-box;transform-origin:center;${clock.play('idea')}}
${keyframes(clock, 'look', [[0, moveTo(4, -6)], [1.4, moveTo(4, -6)], [1.8, moveTo(-4, -6)], [3, moveTo(-4, -6)], [3.4, moveTo(0, -5)], [3.95, moveTo(0, -5)], [4.1, `transform:translate(0,-7px) scaleY(1.12);${SOFT}`], [5.4, moveTo(0, 0)], [6, moveTo(4, -6)]])}.look{transform:translate(4px,-6px);transform-origin:75px 58px;${clock.play('look')}}
${blinkStyle(clock, [2.4, 4.9])}`;
  return { title: 'The creature thinks and gets an idea', style, svg: `${drawHead()}${drawEyes()}${dots}${idea}` };
}

const minis = { see, hear, speak, touch, think };
export const MINI_NAMES = Object.keys(minis);

export function drawMini(name, { still = false } = {}) {
  const { title, style, svg } = minis[name]();
  const calm = still ? '*{animation:none!important}' : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -4 ${CANVAS.width} ${CANVAS.height}" width="${CANVAS.width}" height="${CANVAS.height}" role="img">
<title>${title}</title>
<style><![CDATA[${COLOR_STYLE}
${style}
${calm}]]></style>
${svg}
</svg>
`;
}
