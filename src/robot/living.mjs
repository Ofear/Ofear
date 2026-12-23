// The living body. The browser of the visitor turns it with CSS sin() and cos(), so every move is smooth.
import { EYE_TOP, eyePatch, patchOnHead } from './body.mjs';
import { drawHair } from './hair.mjs';
import { short } from '../pictures/text.mjs';

const EASING = {
  hold: 'linear', soft: 'cubic-bezier(.45,0,.2,1)', snap: 'cubic-bezier(.3,1.5,.5,1)',
  wave: 'cubic-bezier(.37,0,.63,1)', in: 'ease-in', out: 'ease-out',
};
const CORNER = 3;

// The numbers that move the body, with their CSS names. "deg" marks the angles.
const UNITS = {
  yaw: 'deg', tip: 'deg', 'look-x': '', 'look-y': '', open: '', blink: '', smile: '', float: '', stretch: '',
  'left-x': '', 'left-y': '', 'left-turn': 'deg', 'right-x': '', 'right-y': '', 'right-turn': 'deg',
};

const blinkKeys = (seconds) => [[0, 1, 'hold'], ...seconds.flatMap((second) => [[second, 1, 'in'], [second + 0.08, 0.08, 'out'], [second + 0.24, 1, 'hold']])];
const handKeys = (keys, column) => keys.map((key) => [key[0], key[column], 'soft']);

function keysOfFilm({ tracks, hands, blinkSeconds }) {
  return {
    yaw: tracks.yaw, tip: tracks.tip, 'look-x': tracks.lookX, 'look-y': tracks.lookY, open: tracks.open, blink: blinkKeys(blinkSeconds),
    smile: tracks.smile, float: tracks.float, stretch: tracks.stretch,
    'left-x': handKeys(hands.left, 1), 'left-y': handKeys(hands.left, 2), 'left-turn': handKeys(hands.left, 3),
    'right-x': handKeys(hands.right, 1), 'right-y': handKeys(hands.right, 2), 'right-turn': handKeys(hands.right, 3),
  };
}

export function moveByFilm(film, clock) {
  const keyframes = Object.entries(keysOfFilm(film)).map(([name, keys]) => {
    const steps = keys.map(([second, value, move]) => `${clock.percent(second)}{--${name}:${short(value, 3)}${UNITS[name]};animation-timing-function:${EASING[move]}}`);
    return `@keyframes ${name}{${steps.join('')}100%{--${name}:${short(keys.at(-1)[1], 3)}${UNITS[name]}}}`;
  });
  const animations = Object.keys(UNITS).map((name) => `${name} ${clock.often}`);
  return `${keyframes.join('\n')}\n#me{animation:${animations.join(',')}}`;
}

export function holdPose({ lookX, lookY, left, right, ...pose }) {
  const values = {
    ...pose, 'look-x': lookX, 'look-y': lookY,
    'left-x': left[0], 'left-y': left[1], 'left-turn': left[2], 'right-x': right[0], 'right-y': right[1], 'right-turn': right[2],
  };
  return `#me{${Object.entries(values).map(([name, value]) => `--${name}:${value}${UNITS[name]}`).join(';')}}`;
}

// Where the body stands, and how big it is.
export const placeRule = ({ middle, zoom }) => `#me{transform:translate(${middle.x}px,calc(1px*(${middle.y} + ${zoom}*var(--float)))) \
scale(calc(${zoom}*(2 - var(--stretch))),calc(${zoom}*var(--stretch)))}`;

// How each part of the body turns. The rules read the numbers above, for example --yaw and --tip.
// The other names are short, because a diagram has a limit of letters:
//   --cy --sy --cp --sp   the cos and sin of --yaw (left and right) and of --tip (up and down)
//   --f                   the angle of one column of the head, and --C --S are its cos and sin after the turn
//   --i --j --g           the slope, the start and the bend of one plate (see buildPlate in body.mjs)
// A plate of the head is flat. "matrix" moves its corners to the place where they are after the turn.
export const PLATE_RULE = `.plate{transform:matrix(\
calc(var(--C) + var(--g)*var(--S)),calc((var(--S) - var(--g)*var(--C))*var(--sp)),\
calc(var(--i)*var(--S)),calc(var(--cp) - var(--i)*var(--C)*var(--sp)),\
calc(var(--j)*var(--S)),calc(-1*var(--j)*var(--C)*var(--sp)))}`;
export const TURN_RULES = `#me{--cy:cos(var(--yaw));--sy:sin(var(--yaw));--cp:cos(var(--tip));--sp:sin(-1*var(--tip))}
.column{--C:cos(var(--f) + var(--yaw));--S:sin(var(--f) + var(--yaw))}
.look{transform:translate(calc(1px*var(--look-x)),calc(1px*var(--look-y))) scale(calc(1.14 - .14*var(--blink)),1)}
.lid{transform:matrix(1,0,0,calc(var(--open)*var(--blink)*(1 - var(--smile)*var(--l))),\
0,calc(-1*var(--open)*var(--blink)*var(--smile)*(${EYE_TOP}*var(--l) + 5)))}
.left-hand{transform:translate(calc(1px*var(--left-x)*(.55 + .45*var(--cy))),calc(1px*var(--left-y))) rotate(var(--left-turn))}
.right-hand{transform:translate(calc(1px*var(--right-x)*(.55 + .45*var(--cy))),calc(1px*var(--right-y))) rotate(var(--right-turn))}`;

// The browser can move a number smoothly only if it knows what kind of number it is.
export function livingStyle(stage) {
  const property = (name, kind, start) => `@property --${name}{syntax:"<${kind}>";inherits:true;initial-value:${start}}`;
  const properties = [
    ...Object.entries(UNITS).map(([name, unit]) => (unit === 'deg' ? property(name, 'angle', '0deg') : property(name, 'number', '0'))),
    ...['cy', 'sy', 'cp', 'sp', 'C', 'S'].map((name) => property(name, 'number', '0')),
  ];
  return [...properties, placeRule(stage), TURN_RULES, PLATE_RULE].join('\n');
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

const isGlass = ({ colors }) => colors[1].startsWith('glass');
const plateName = (column, band) => `${column}:${band}`;

// A dark plate behind the glass squares, so the lines between them are dark. It also closes the gap to the next plate of glass.
function drawGlassBack(inPlate, platesWithGlass) {
  const glass = inPlate.filter(isGlass).map(({ place }) => place);
  if (glass.length === 0) return '';
  const { halfWidth, plate } = glass[0];
  const hasGlassNext = platesWithGlass.has(plateName(plate.column + 1, plate.band));
  const left = -halfWidth - 0.4, right = halfWidth + (hasGlassNext ? plate.gapRight + 1.2 : 0);
  const top = Math.min(...glass.map(({ y, halfHeight }) => y - halfHeight));
  const bottom = Math.max(...glass.map(({ y, halfHeight }) => y + halfHeight)) + plate.gapDown + 0.6;
  return `<path class="back" stroke="none" d="M${short(left)} ${short(top)}h${short(right - left)}v${short(bottom - top)}h${short(left - right)}z"/>`;
}

function drawHead(squares) {
  const platesWithGlass = new Set(squares.filter(isGlass).map(({ place: { plate } }) => plateName(plate.column, plate.band)));
  const drawPlate = ([{ slope, start, bend }, inPlate]) => `<g class="plate" style="--i:${short(slope, 3)};--j:${short(start, 1)};--g:${short(bend, 3)}">`
    + drawGlassBack(inPlate, platesWithGlass)
    + pathsByColor(inPlate, ({ y, halfWidth, halfHeight }) => box(0, y, halfWidth, halfHeight)) + '</g>';
  const drawColumn = ([angle, inColumn]) => `<g class="column" style="--f:${short(angle, 2)}deg">`
    + [...Map.groupBy(inColumn, ({ place }) => place.plate)].map(drawPlate).join('') + '</g>';
  const columns = Map.groupBy(squares, ({ place }) => place.plate.angle);
  return `<g class="head">${[...columns].sort(([a], [b]) => a - b).map(drawColumn).join('\n')}</g>`;
}

function drawEye(squares, side) {
  const lids = [...Map.groupBy(squares.filter(({ place }) => place.side === side), ({ place }) => place.column)].sort(([a], [b]) => a - b)
    .map(([, list]) => `<g class="lid" style="--l:${short(list[0].place.lift, 3)}">${pathsByColor(list, ({ dx, dy, half }) => box(dx, dy, half, half))}</g>`);
  return `<g style="${turnedPatch(eyePatch(side))}"><ellipse class="lit" rx="60" ry="56" fill="url(#glow)"/><g class="look">${lids.join('')}</g></g>`;
}

function drawHand(squares, side) {
  const inHand = squares.filter(({ place }) => place.side === side);
  return `<g class="${side === 1 ? 'right' : 'left'}-hand">${pathsByColor(inHand, ({ dx, dy, half }) => box(dx, dy, half, half))}</g>`;
}

export function drawLiving(squares, starCount) {
  const pick = (part) => squares.filter(({ place }) => place.part === part);
  return `<g id="me" stroke-width="${CORNER}" stroke-linejoin="round">
${drawHair(starCount, pick('head').map(({ place }) => place))}
${drawHead(pick('head'))}
<path class="shine" style="${turnedPatch(patchOnHead(-19, -25, 1.02), 0.65)}" stroke="none" d="M-40 5Q-6-9 38-3Q-4-5-34 11Q-39 11-40 5z"/>
${drawEye(pick('eye'), -1)}
${drawEye(pick('eye'), 1)}
${drawHand(pick('hand'), -1)}${drawHand(pick('hand'), 1)}
</g>`;
}
