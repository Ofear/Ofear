// The living body. The browser of the visitor turns it with CSS sin() and cos(), so every move is smooth.
import { EYE_TOP, eyePatch, patchOnHead } from './body.mjs';
import { FILM_SECONDS, STILL_POSE, blinks, hands, tracks } from './acting.mjs';
import { drawHair } from './hair.mjs';
import { percent, short } from './text.mjs';

const EASING = {
  hold: 'linear', soft: 'cubic-bezier(.45,0,.2,1)', snap: 'cubic-bezier(.3,1.5,.5,1)',
  wave: 'cubic-bezier(.37,0,.63,1)', in: 'ease-in', out: 'ease-out',
};
const CORNER = 3;

const handTrack = (side, column) => hands[side].map((key) => [key[0], key[column], 'soft']);
const moving = {
  yaw: ['deg', tracks.yaw], tip: ['deg', tracks.tip],
  'look-x': ['', tracks.lookX], 'look-y': ['', tracks.lookY], open: ['', tracks.open], blink: ['', [[0, 1, 'hold'], ...blinks]],
  smile: ['', tracks.smile], float: ['', tracks.float], stretch: ['', tracks.stretch],
  'left-x': ['', handTrack('left', 1)], 'left-y': ['', handTrack('left', 2)], 'left-turn': ['deg', handTrack('left', 3)],
  'right-x': ['', handTrack('right', 1)], 'right-y': ['', handTrack('right', 2)], 'right-turn': ['deg', handTrack('right', 3)],
};

function stillRules() {
  const { left, right, lookX, lookY, yaw, tip, ...rest } = STILL_POSE;
  const values = {
    ...rest, yaw: `${yaw}deg`, tip: `${tip}deg`, 'look-x': lookX, 'look-y': lookY,
    'left-x': left[0], 'left-y': left[1], 'left-turn': `${left[2]}deg`, 'right-x': right[0], 'right-y': right[1], 'right-turn': `${right[2]}deg`,
  };
  return `#me{${Object.entries(values).map(([name, value]) => `--${name}:${value}`).join(';')}}`;
}

function filmRules() {
  const keyframes = Object.entries(moving).map(([name, [unit, keys]]) => {
    const steps = keys.map(([second, value, move]) => `${percent(second)}{--${name}:${short(value, 3)}${unit};animation-timing-function:${EASING[move]}}`);
    return `@keyframes ${name}{${steps.join('')}100%{--${name}:${short(keys.at(-1)[1], 3)}${unit}}}`;
  });
  return `${keyframes.join('\n')}\n#me{animation:${Object.keys(moving).map((name) => `${name} ${FILM_SECONDS}s linear infinite`).join(',')}}`;
}

const property = (kind, start) => (name) => `@property --${name}{syntax:"<${kind}>";inherits:true;initial-value:${start}}`;

export function livingStyle({ middle, zoom }, still) {
  const angles = Object.keys(moving).filter((name) => moving[name][0] === 'deg');
  const numbers = Object.keys(moving).filter((name) => moving[name][0] === '');
  return `${[...angles.map(property('angle', '0deg')), ...[...numbers, 'cy', 'sy', 'cp', 'sp', 'C', 'S'].map(property('number', '0'))].join('\n')}
${still ? stillRules() : filmRules()}
#me{--cy:cos(var(--yaw));--sy:sin(var(--yaw));--cp:cos(var(--tip));--sp:sin(-1*var(--tip));
transform:translate(${middle.x}px,calc(1px*(${middle.y} + ${zoom}*var(--float)))) scale(calc(${zoom}*(2 - var(--stretch))),calc(${zoom}*var(--stretch)))}
.column{--C:cos(var(--f) + var(--yaw));--S:sin(var(--f) + var(--yaw))}
.plate{transform:matrix(calc(var(--C) + var(--g)*var(--S)),calc((var(--S) - var(--g)*var(--C))*var(--sp)),calc(var(--i)*var(--S)),calc(var(--cp) - var(--i)*var(--C)*var(--sp)),calc(var(--j)*var(--S)),calc(-1*var(--j)*var(--C)*var(--sp)))}
.look{transform:translate(calc(1px*var(--look-x)),calc(1px*var(--look-y))) scale(calc(1.14 - .14*var(--blink)),1)}
.lid{transform:matrix(1,0,0,calc(var(--open)*var(--blink)*(1 - var(--smile)*var(--l))),0,calc(-1*var(--open)*var(--blink)*var(--smile)*(${EYE_TOP}*var(--l) + 5)))}
.left-hand{transform:translate(calc(1px*var(--left-x)*(.55 + .45*var(--cy))),calc(1px*var(--left-y))) rotate(var(--left-turn))}
.right-hand{transform:translate(calc(1px*var(--right-x)*(.55 + .45*var(--cy))),calc(1px*var(--right-y))) rotate(var(--right-turn))}`;
}

// A flat patch on the head, turned together with the head. "share" below 1 makes a reflection that moves less.
function turnedPatch({ point, right, down }, share = 1) {
  const [cy, sy, cp, sp] = share === 1
    ? ['var(--cy)', 'var(--sy)', 'var(--cp)', 'var(--sp)']
    : ['cos', 'sin'].flatMap((name) => [`${name}(${share}*var(--yaw))`]).concat(`cos(${share}*var(--tip))`, `sin(-${share}*var(--tip))`);
  const turned = ([x, y, z]) => [
    `calc(${short(x, 3)}*${cy} + ${short(z, 3)}*${sy})`,
    `calc(${short(y, 3)}*${cp} - (${short(z, 3)}*${cy} - ${short(x, 3)}*${sy})*${sp})`,
  ];
  return `transform:matrix(${[...turned(right), ...turned(down), ...turned(point)].join(',')})`;
}

const box = (x, y, halfWidth, halfHeight) => {
  const w = Math.max(0, halfWidth - CORNER / 2), h = Math.max(0, halfHeight - CORNER / 2);
  return `M${short(x - w)} ${short(y - h)}h${short(2 * w)}v${short(2 * h)}h${short(-2 * w)}z`;
};
const pathsByColor = (squares, boxOf) => [...Map.groupBy(squares, ({ colors }) => colors[1])]
  .map(([color, list]) => `<path class="${color}" d="${list.map(({ place }) => boxOf(place)).join('')}"/>`).join('');

// A dark plate behind the glass squares. It also closes the gap to the next plate.
function drawGlassBack(inPlate) {
  const glass = inPlate.filter(({ colors }) => colors[1].startsWith('glass')).map(({ place }) => place);
  if (glass.length === 0) return '';
  const top = Math.min(...glass.map(({ y, halfHeight }) => y - halfHeight)), bottom = Math.max(...glass.map(({ y, halfHeight }) => y + halfHeight));
  const { halfWidth, plate } = glass[0];
  const width = 2 * halfWidth + plate.gapRight + 0.4, height = bottom - top + plate.gapDown + 0.4;
  return `<path class="back" d="M${short(-halfWidth)} ${short(top)}h${short(width)}v${short(height)}h${short(-width)}z"/>`;
}

function drawHead(squares) {
  const columns = Map.groupBy(squares, ({ place }) => place.plate.angle);
  return [...columns].sort(([a], [b]) => a - b).map(([angle, inColumn]) => {
    const plates = [...Map.groupBy(inColumn, ({ place }) => place.plate)].map(([{ slope, start, bend }, inPlate]) => `<g class="plate" style="--i:${short(slope, 3)};--j:${short(start, 1)};--g:${short(bend, 3)}">${drawGlassBack(inPlate)}${pathsByColor(inPlate, ({ y, halfWidth, halfHeight }) => box(0, y, halfWidth, halfHeight))}</g>`);
    return `<g class="column" style="--f:${short(angle, 2)}deg">${plates.join('')}</g>`;
  }).join('\n');
}

function drawEye(squares, side) {
  const own = squares.filter(({ place }) => place.side === side);
  const lids = [...Map.groupBy(own.filter(({ place }) => place.part === 'eye'), ({ place }) => place.column)].sort(([a], [b]) => a - b)
    .map(([, list]) => `<g class="lid" style="--l:${short(list[0].place.lift, 3)}">${pathsByColor(list, ({ dx, dy, half }) => box(dx, dy, half, half))}</g>`);
  const cheek = own.filter(({ place }) => place.part === 'cheek');
  return `<g style="${turnedPatch(eyePatch(side))}"><ellipse class="lit" rx="60" ry="56" fill="url(#glow)"/><g class="look">${lids.join('')}</g>${pathsByColor(cheek, ({ dx, dy, half }) => box(dx, dy, half, half))}</g>`;
}

const drawHand = (squares, side) => `<g class="${side === 1 ? 'right' : 'left'}-hand">${pathsByColor(squares.filter(({ place }) => place.side === side), ({ dx, dy, half }) => box(dx, dy, half, half))}</g>`;

export function drawLiving(squares, people) {
  const pick = (...parts) => squares.filter(({ place }) => parts.includes(place.part));
  const face = pick('eye', 'cheek'), hand = pick('hand');
  return `<g id="me" stroke-width="${CORNER}" stroke-linejoin="round">
${drawHair(people, pick('head').map(({ place }) => place))}
${drawHead(pick('head'))}
<path class="shine" style="${turnedPatch(patchOnHead(-19, -25, 1.02), 0.65)}" fill="var(--shine)" d="M-40 5Q-6-9 38-3Q-4-5-34 11Q-39 11-40 5z"/>
${drawEye(face, -1)}
${drawEye(face, 1)}
${drawHand(hand, -1)}${drawHand(hand, 1)}
</g>`;
}
