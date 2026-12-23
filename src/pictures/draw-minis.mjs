// Five small pictures. The same creature shows one sense in each of them.
import { COLOR_STYLE } from '../robot/colors.mjs';
import { clockOf } from '../film/clock.mjs';
import { scatter } from '../robot/squares.mjs';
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
const HAND_ROWS = ['.##', '###', '###'];
const HEAD = { x: 30, y: 26, width: 13 * STEP - 1, height: 10 * STEP - 1 };
const CANVAS = { width: 150, height: 112 };
const PINK = '#e85aad', PURPLE = '#ab7df8', ORANGE = '#f0883e', YELLOW = '#e3b341';

const list = (length, build) => Array.from({ length }, (_, i) => build(i));
const square = (x, y) => `M${short(x)} ${short(y)}h${SIZE}v${SIZE}h-${SIZE}z`;

// The color of one square of the head. The light comes from the top left.
function headColor(mark, row, column) {
  if (mark === 'o') return row < 4 ? 'glass2' : 'glass';
  const shadow = 1.9 + (column / 6 - 1) * 1.2 + (row / 4.5 - 1) * 1.9 + (scatter(row * 13 + column) - 0.5) * 0.9;
  return `k${Math.max(0, Math.min(4, Math.round(shadow)))}`;
}

function drawHead() {
  const byColor = {};
  HEAD_ROWS.forEach((marks, row) => [...marks].forEach((mark, column) => {
    if (mark === '.') return;
    const color = headColor(mark, row, column);
    byColor[color] = (byColor[color] ?? '') + square(HEAD.x + column * STEP, HEAD.y + row * STEP);
  }));
  const back = `<rect class="back" x="${HEAD.x + 9}" y="${HEAD.y + 14}" width="${HEAD.width - 18}" height="${HEAD.height - 28}"/>`;
  return back + Object.entries(byColor).map(([color, d]) => `<path class="${color}" stroke="none" d="${d}"/>`).join('');
}

// An eye has nine squares. A happy eye hides the lower middle ones.
function drawEye(column, isHappy) {
  const isHidden = (r, c) => isHappy && c === 1 && r > 0;
  const x = HEAD.x + column * STEP, y = HEAD.y + 3 * STEP;
  const squares = list(9, (i) => ({ r: Math.floor(i / 3), c: i % 3 })).filter(({ r, c }) => !isHidden(r, c));
  return `<path class="eye blink" stroke="none" d="${squares.map(({ r, c }) => square(x + c * STEP, y + r * STEP)).join('')}"/>`;
}
const drawEyes = (isHappy = false) => `<g class="look">${drawEye(2, isHappy)}${drawEye(8, isHappy)}</g>`;

function drawHand(x, y) {
  const squares = HAND_ROWS.flatMap((marks, r) => [...marks].map((mark, c) => (mark === '#' ? square(x + c * STEP, y + r * STEP) : '')));
  return `<path class="eye" stroke="none" d="${squares.join('')}"/>`;
}

// Movement: every step is [second, CSS].
const SOFT = 'animation-timing-function:cubic-bezier(.45,0,.2,1)';
const moveTo = (x, y) => `transform:translate(${x}px,${y}px);${SOFT}`;
const keyframes = (clock, name, steps) => `@keyframes ${name}{${steps.map(([second, css]) => `${clock.percent(second)}{${css}}`).join('')}}`;
const FROM_MIDDLE = 'transform-box:fill-box;transform-origin:center;';

function blinkStyle(clock, seconds) {
  const steps = seconds.flatMap((second) => [[second, 'transform:none'], [second + 0.08, 'transform:scaleY(.1)'], [second + 0.24, 'transform:none']]);
  return `${keyframes(clock, 'blink', [[0, 'transform:none'], ...steps, [clock.seconds, 'transform:none']])}.blink{${FROM_MIDDLE}${clock.play('blink')}}`;
}

// See: a small app window flies around the head, and the eyes follow it.
function see() {
  const clock = clockOf(7);
  const left = moveTo(19, 30), top = moveTo(75, 14), right = moveTo(131, 34);
  const lookLeft = moveTo(-6, -2), lookUp = moveTo(0, -6), lookRight = moveTo(6, -2);
  const window = '<g class="window">'
    + '<rect x="-17" y="-12" width="34" height="24" rx="3" fill="var(--glass2)" stroke="var(--green)" stroke-width="1.5"/>'
    + '<path d="M-17-5h34" stroke="var(--green)" stroke-width="1.5"/>'
    + '<circle cx="-12" cy="-8.5" r="1.2" class="eye" stroke="none"/><circle cx="-8" cy="-8.5" r="1.2" class="eye" stroke="none"/>'
    + '<path d="M-11 1h15M-11 6h9" stroke="var(--eye)" stroke-width="2" stroke-linecap="round"/></g>';
  const style = `${keyframes(clock, 'window', [[0, left], [1.6, left], [2.6, top], [3.2, top], [4.2, right], [5.8, right], [7, left]])}
.window{transform:translate(131px,34px);${clock.play('window')}}
${keyframes(clock, 'look', [[0, lookLeft], [1.5, lookLeft], [2.4, lookUp], [3.1, lookUp], [4, lookRight], [5.7, lookRight], [6.8, lookLeft], [7, lookLeft]])}
.look{transform:translate(6px,-2px);${clock.play('look')}}
${blinkStyle(clock, [1, 4.9])}`;
  return { title: 'The creature follows a floating window with its eyes', style, svg: drawHead() + drawEyes() + window };
}

// Hear: headphones, a happy face, and light that jumps with the music.
function hear() {
  const clock = clockOf(4);
  const nod = list(8, (i) => i * 0.5).flatMap((second) => [
    [second, `transform:none;${SOFT}`], [second + 0.22, `transform:translateY(3.5px) scaleY(.97);${SOFT}`],
  ]);
  const colors = [PURPLE, PINK, ORANGE, ORANGE, PINK, PURPLE];
  const bars = colors.map((color, i) => {
    const x = i < 3 ? 3 + i * 7 : 128 + (i - 3) * 7;
    return `<rect class="bar bar${i}" x="${x}" y="40" width="5" height="44" rx="2.5" fill="${color}"/>`;
  });
  const barStyle = colors.map((_, i) => {
    const heightAt = (n) => short(0.25 + scatter(i * 31 + (n % 16)) * 0.75, 2);
    const steps = list(17, (n) => [n * 0.25, `transform:scaleY(${heightAt(n)})`]);
    return `${keyframes(clock, `bar${i}`, steps)}.bar${i}{transform:scaleY(${short(0.35 + scatter(i) * 0.5, 2)});${clock.play(`bar${i}`)}}`;
  });
  const phones = `<path d="M33 60C33 8 117 8 117 60" fill="none" stroke="${PINK}" stroke-width="5" stroke-linecap="round"/>`
    + `<rect x="25" y="48" width="12" height="26" rx="5" fill="${PINK}"/><rect x="113" y="48" width="12" height="26" rx="5" fill="${PINK}"/>`;
  const style = `${keyframes(clock, 'beat', [...nod, [4, 'transform:none']])}.beat{transform-origin:75px 96px;${clock.play('beat')}}
.bar{transform-box:fill-box;transform-origin:center}
${barStyle.join('\n')}`;
  const svg = `${bars.join('')}<g class="beat">${drawHead()}${drawEyes(true)}${phones}</g>`;
  return { title: 'The creature hears music and moves with it', style, svg };
}

// Speak: a voice moves on the glass, and sound waves go out.
function speak() {
  const clock = clockOf(5);
  const restHeights = [0.4, 0.8, 1, 0.7, 0.5];
  const mouth = restHeights.map((height, i) => `<rect class="eye voice voice${i}" stroke="none"`
    + ` x="${58 + i * 7}" y="68" width="4.5" height="13" rx="2.2" style="--rest:${height}"/>`);
  const mouthStyle = restHeights.map((_, i) => {
    const isQuiet = (n) => n > 17 && n < 24;
    const heightAt = (n) => (isQuiet(n) ? 0.18 : short(0.2 + scatter(i * 17 + (n % 25)) * 0.8, 2));
    return `${keyframes(clock, `voice${i}`, list(26, (n) => [n * 0.2, `transform:scaleY(${heightAt(n)})`]))}.voice${i}{${clock.play(`voice${i}`)}}`;
  });
  const waves = list(3, (i) => `<path class="wave wave${i}" d="M${127 + i * 7} ${56 - i * 6}q${6 + i * 2} ${8 + i * 6} 0 ${16 + i * 12}"`
    + ' fill="none" stroke="var(--eye)" stroke-width="3" stroke-linecap="round"/>');
  const waveStyle = list(3, (i) => {
    const starts = [0.2, 1.3, 2.4].map((second) => second + i * 0.18);
    const steps = starts.flatMap((start) => [[start, 'opacity:0'], [start + 0.15, 'opacity:1'], [start + 0.55, 'opacity:0']]);
    return `${keyframes(clock, `wave${i}`, [[0, 'opacity:0'], ...steps, [5, 'opacity:0']])}.wave${i}{${clock.play(`wave${i}`)}}`;
  });
  const style = `.voice{transform-box:fill-box;transform-origin:center;transform:scaleY(var(--rest))}
${mouthStyle.join('\n')}
${waveStyle.join('\n')}
${blinkStyle(clock, [0.9, 3.9])}`;
  return { title: 'The creature talks', style, svg: `${drawHead()}<g transform="translate(0 -5)">${drawEyes()}</g>${mouth.join('')}${waves.join('')}` };
}

// Touch: a hand presses a button, and the button lights up.
function touch() {
  const clock = clockOf(5);
  const place = 'x="120" y="86" width="26" height="17" rx="5"';
  const button = `<rect class="button" ${place} fill="var(--glass2)" stroke="var(--soft)" stroke-width="1.5"/>`
    + `<rect class="light" ${place} fill="var(--eye)"/><rect class="ring" ${place} fill="none" stroke="var(--eye)" stroke-width="2"/>`;
  const rest = moveTo(0, 0), over = moveTo(8, -12), lookAtButton = moveTo(6, 5);
  const handSteps = [[0, rest], [0.9, rest], [1.5, over], [1.9, over], [2.05, moveTo(8, 4)], [2.35, moveTo(8, 2)], [2.8, over], [3.6, rest], [5, rest]];
  const lightSteps = [[0, 0], [2.03, 0], [2.08, 1], [3.4, 1], [4.2, 0], [5, 0]].map(([second, light]) => [second, `opacity:${light}`]);
  const noRing = 'opacity:0;transform:none';
  const ringSteps = [[0, noRing], [2.05, noRing], [2.1, 'opacity:1;transform:none'], [2.8, 'opacity:0;transform:scale(1.7,2)'], [5, noRing]];
  const lookSteps = [[0, rest], [0.7, rest], [1.1, lookAtButton], [3.3, lookAtButton], [3.8, rest], [5, rest]];
  const style = `${keyframes(clock, 'hand', handSteps)}.hand{${clock.play('hand')}}
${keyframes(clock, 'light', lightSteps)}.light{${clock.play('light')}}
${keyframes(clock, 'ring', ringSteps)}.ring{opacity:0;${FROM_MIDDLE}${clock.play('ring')}}
${keyframes(clock, 'look', lookSteps)}.look{transform:translate(6px,5px);${clock.play('look')}}
${blinkStyle(clock, [2.02, 4.3])}`;
  return { title: 'The creature presses a button', style, svg: `${drawHead()}${drawEyes()}${button}<g class="hand">${drawHand(114, 70)}</g>` };
}

// Think: three squares wait, then one bright idea.
function think() {
  const clock = clockOf(6);
  const dots = list(3, (i) => `<rect x="${61 + i * 11}" y="8" width="${SIZE}" height="${SIZE}" rx="1.2"`
    + ` class="eye dots" stroke="none" style="animation-name:dot${i}"/>`);
  const dotStyle = list(3, (i) => {
    const starts = [0, 1.1, 2.2].map((second) => second + i * 0.25);
    const steps = starts.flatMap((start) => [[start + 0.05, 'opacity:.2'], [start + 0.2, 'opacity:1'], [start + 0.5, 'opacity:.2']]);
    return keyframes(clock, `dot${i}`, [[0, 'opacity:.2'], ...steps, [3.95, 'opacity:0'], [5.7, 'opacity:0'], [6, 'opacity:.2']]);
  });
  const idea = `<g class="idea"><rect x="69" y="3" width="12" height="12" rx="2.5" fill="${YELLOW}"/>`
    + `<path d="M62 9h-5M88 9h5M66 1l-3-3M84 1l3-3" stroke="${YELLOW}" stroke-width="2.5" stroke-linecap="round"/></g>`;
  const noIdea = 'opacity:0;transform:scale(.2)', clearIdea = 'opacity:1;transform:none';
  const ideaSteps = [[0, noIdea], [3.95, noIdea], [4.15, 'opacity:1;transform:scale(1.35)'], [4.35, clearIdea], [5.5, clearIdea], [5.7, noIdea], [6, noIdea]];
  const lookRight = moveTo(4, -6), lookLeft = moveTo(-4, -6), lookUp = moveTo(0, -5), surprise = `transform:translate(0,-7px) scaleY(1.12);${SOFT}`;
  const lookSteps = [
    [0, lookRight], [1.4, lookRight], [1.8, lookLeft], [3, lookLeft], [3.4, lookUp], [3.95, lookUp], [4.1, surprise], [5.4, moveTo(0, 0)], [6, lookRight],
  ];
  const style = `${dotStyle.join('\n')}
.dots{animation:${clock.often}}
${keyframes(clock, 'idea', ideaSteps)}.idea{opacity:0;${FROM_MIDDLE}${clock.play('idea')}}
${keyframes(clock, 'look', lookSteps)}.look{transform:translate(4px,-6px);transform-origin:75px 58px;${clock.play('look')}}
${blinkStyle(clock, [2.4, 4.9])}`;
  return { title: 'The creature thinks and gets an idea', style, svg: `${drawHead()}${drawEyes()}${dots.join('')}${idea}` };
}

const minis = { see, hear, speak, touch, think };
export const MINI_NAMES = Object.keys(minis);

export function drawMini(name, { still = false } = {}) {
  const { title, style, svg } = minis[name]();
  const { width, height } = CANVAS;
  const calm = still ? '*{animation:none!important}' : '';
  // xMinYMid: in a wide place the creature stands on the left, and in a high place in the middle.
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -4 ${width} ${height}" width="${width}" height="${height}" preserveAspectRatio="xMinYMid" role="img">
<title>${title}</title>
<style><![CDATA[${COLOR_STYLE}
${style}
${calm}]]></style>
${svg}
</svg>
`;
}
