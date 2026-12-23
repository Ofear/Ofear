// A big picture that opens in its own tab. The head follows the mouse, and it feels a press.
// There is still no JavaScript: the picture is full of invisible fields, and CSS knows which field is under the mouse.
import { COLOR_STYLE, GLOW } from '../robot/colors.mjs';
import { clockOf, timesUntilRest } from '../film/clock.mjs';
import { drawLiving, livingStyle } from '../robot/living.mjs';
import { squaresOf } from '../robot/squares.mjs';
import { STAGES } from '../film/stage.mjs';
import { drawLines, short } from './text.mjs';
import { PLAY_WORDS } from '../words.mjs';

const WIDTH = 660, HEIGHT = 700;
const stage = { ...STAGES.wide, width: WIDTH, height: HEIGHT, middle: { x: WIDTH / 2, y: 320 }, zoom: 1.66 };
const TEXT = { x: WIDTH / 2, anchor: 'middle', width: WIDTH - 20 };

const FIELDS = { columns: 14, rows: 14 };
// The outer fields go far over the edges, because a window can be much wider or higher than the picture.
const FAR = 6000;

const REST_POSE = {
  yaw: '0deg', tip: '0deg', 'look-x': 0, 'look-y': 0, open: 1, smile: 0, stretch: 1,
  'left-x': -152, 'left-y': 46, 'left-turn': '0deg', 'right-x': 152, 'right-y': 46, 'right-turn': '0deg',
};
const PRESSED_POSE = { open: 0.9, smile: 1, stretch: 0.86, 'left-x': -98, 'left-y': 58, 'right-x': 98, 'right-y': 58 };
const HEAD_MOVES = 'cubic-bezier(.2,.8,.3,1)', JUMPS = 'cubic-bezier(.3,1.7,.5,1)';
const TRANSITIONS = [
  `--yaw .5s ${HEAD_MOVES}`, `--tip .5s ${HEAD_MOVES}`, '--look-x .18s ease-out', '--look-y .18s ease-out', '--open .1s', '--smile .15s',
  `--stretch .25s ${JUMPS}`, `--left-x .3s ${JUMPS}`, `--left-y .3s ${JUMPS}`, `--right-x .3s ${JUMPS}`, `--right-y .3s ${JUMPS}`,
];

const poseRules = (pose) => Object.entries(pose).map(([name, value]) => `--${name}:${value}`).join(';');

// One line of fields from left to right (or from top to bottom). Neighbors share half a unit, so there is no gap between them.
function slices(count, size) {
  return Array.from({ length: count }, (_, i) => {
    const from = i === 0 ? -FAR : (i * size) / count - 0.5, to = i === count - 1 ? size + FAR : ((i + 1) * size) / count + 0.5;
    return { from, length: to - from, middle: ((i + 0.5) * size) / count };
  });
}

function fields() {
  return slices(FIELDS.rows, HEIGHT).flatMap((row, r) => slices(FIELDS.columns, WIDTH).map((column, c) => ({
    name: `f${r}-${c}`, x: column.from, y: row.from, width: column.length, height: row.length,
    sideways: (column.middle - stage.middle.x) / (WIDTH / 2), down: (row.middle - stage.middle.y) / (HEIGHT / 2),
  })));
}

// While the mouse is over this field, the head and the eyes turn to it.
function lookAt({ name, sideways, down }) {
  const turn = (share, most) => short(Math.sin(Math.max(-1, Math.min(1, share)) * (Math.PI / 2)) * most);
  const pose = { yaw: `${turn(sideways, 36)}deg`, tip: `${turn(down, 24)}deg`, 'look-x': turn(sideways, 8), 'look-y': turn(down, 9) };
  return `#${name}:hover~#me{${poseRules(pose)}}`;
}

const drawField = ({ name, x, y, width, height }) => (
  `<rect id="${name}" class="field" x="${short(x)}" y="${short(y)}" width="${short(width)}" height="${short(height)}"/>`
);
const say = (words, size, color = 'soft') => drawLines(color, [words], TEXT, { y: 640, step: 40, size });

export function drawPlay({ year, starCount = 0 }) {
  const allFields = fields();
  const { percent, play } = clockOf(5.4);
  const { middle, zoom } = stage;
  // An iPhone sends a tap only to a thing that can get the focus, so the picture has a tabindex.
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" role="img" tabindex="-1">
<title>Move your mouse and the creature follows it. Press and it laughs. There is no JavaScript in this picture.</title>
<style><![CDATA[${COLOR_STYLE}
:root{background:#fff;cursor:pointer;outline:none;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none}
@media (prefers-color-scheme:dark){:root{background:#0d1117}}
${livingStyle(stage)}
.field{fill:transparent}
#me{pointer-events:none;${poseRules(REST_POSE)};transition:${TRANSITIONS.join(',')};${play('blink')},float 3.8s cubic-bezier(.37,0,.63,1) ${timesUntilRest(3.8)} alternate}
@keyframes blink{0%,${percent(2)}{--blink:1}${percent(2.08)}{--blink:.08}${percent(2.24)},${percent(4.7)}{--blink:1}\
${percent(4.78)}{--blink:.08}${percent(4.94)},100%{--blink:1}}
@keyframes float{0%{--float:2}100%{--float:-7}}
${allFields.map(lookAt).join('\n')}
:root:active #me{${poseRules(PRESSED_POSE)}}
.calm,.pressed{transition:opacity .15s}.pressed{opacity:0}
:root:active .pressed{opacity:1}:root:active .calm{opacity:0}
.finger{display:none}
@media (pointer:coarse){.finger{display:inline}.mouse{display:none}}
@media (prefers-reduced-motion:reduce){#me{animation:none;--blink:1;--float:0;transition:none}}]]></style>
${GLOW}
${allFields.map(drawField).join('')}
<ellipse class="shadow" cx="${middle.x}" cy="${short(middle.y + 126 * zoom)}" rx="${short(84 * zoom)}" ry="13" pointer-events="none"/>
${drawLiving(squaresOf(year.days, stage), starCount)}
<g pointer-events="none">
<g class="calm mouse">${say(PLAY_WORDS.mouse, 25)}</g>
<g class="calm finger">${say(PLAY_WORDS.finger, 33)}</g>
<g class="pressed">${say(PLAY_WORDS.pressed, 34, 'green')}</g>
</g>
</svg>
`;
}
