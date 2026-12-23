// A big picture that opens in its own tab. The head follows the mouse, and it feels a press.
// There is still no JavaScript: the picture is full of invisible fields, and CSS knows which field is under the mouse.
import { COLOR_STYLE, GLOW } from './colors.mjs';
import { clockOf } from './clock.mjs';
import { drawLiving, livingStyle } from './living.mjs';
import { squaresOf } from './squares.mjs';
import { STAGES } from './stage.mjs';
import { drawLines, short } from './text.mjs';

const WIDTH = 1280, HEIGHT = 720;
const stage = { ...STAGES.wide, width: WIDTH, height: HEIGHT, middle: { x: WIDTH / 2, y: 330 }, zoom: 1.7 };
const FIELDS = { columns: 24, rows: 14 };
// The fields go over the edges of the picture, because a window can be wider or higher than 1280 x 720.
const AREA = { x: -WIDTH, y: -HEIGHT, width: WIDTH * 3, height: HEIGHT * 3 };

const REST_POSE = 'yaw:0deg;tip:0deg;look-x:0;look-y:0;open:1;smile:0;stretch:1;near:1;left-x:-152;left-y:46;left-turn:0deg;right-x:152;right-y:46;right-turn:0deg';

function fields() {
  const width = WIDTH / FIELDS.columns, height = HEIGHT / FIELDS.rows;
  const list = [];
  for (let row = 0; row < FIELDS.rows; row++) {
    for (let column = 0; column < FIELDS.columns; column++) {
      const left = column === 0 ? AREA.x : column * width, right = column === FIELDS.columns - 1 ? AREA.x + AREA.width : (column + 1) * width;
      const top = row === 0 ? AREA.y : row * height, bottom = row === FIELDS.rows - 1 ? AREA.y + AREA.height : (row + 1) * height;
      const sideways = ((column + 0.5) * width - stage.middle.x) / (WIDTH / 2), down = ((row + 0.5) * height - stage.middle.y) / (HEIGHT / 2);
      list.push({ name: `f${row}-${column}`, left, top, width: right - left, height: bottom - top, sideways, down });
    }
  }
  return list;
}

function followStyle(list) {
  const turn = (share, most) => short(Math.sin(Math.max(-1, Math.min(1, share)) * (Math.PI / 2)) * most);
  return list.map(({ name, sideways, down }) => `#${name}:hover~#me{--yaw:${turn(sideways, 40)}deg;--tip:${turn(down, 24)}deg;--look-x:${turn(sideways, 11)};--look-y:${turn(down, 9)}}`).join('\n');
}

export function drawPlay({ year, starCount = 0 }) {
  const list = fields();
  const clock = clockOf(5.4);
  const { percent, play } = clock;
  const text = { x: WIDTH / 2, anchor: 'middle', width: 900 };
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" role="img">
<title>Move your mouse: the creature follows it. Press: it feels it. There is no JavaScript in this picture.</title>
<style><![CDATA[${COLOR_STYLE}
:root{background:#fff;cursor:pointer;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none}
@media (prefers-color-scheme:dark){:root{background:#0d1117}}
${livingStyle(stage)}
.field{fill:transparent}
#me{pointer-events:none;${REST_POSE.split(';').map((rule) => `--${rule}`).join(';')};
transition:--yaw .5s cubic-bezier(.2,.8,.3,1),--tip .5s cubic-bezier(.2,.8,.3,1),--look-x .18s ease-out,--look-y .18s ease-out,--open .1s,--smile .15s,--stretch .25s cubic-bezier(.3,1.9,.5,1),--left-x .3s cubic-bezier(.3,1.5,.5,1),--left-y .3s cubic-bezier(.3,1.5,.5,1),--right-x .3s cubic-bezier(.3,1.5,.5,1),--right-y .3s cubic-bezier(.3,1.5,.5,1);
animation:blink ${clock.seconds}s linear infinite,float 3.8s cubic-bezier(.37,0,.63,1) infinite alternate}
@keyframes blink{0%,${percent(2)}{--blink:1}${percent(2.08)}{--blink:.08}${percent(2.24)},${percent(4.7)}{--blink:1}${percent(4.78)}{--blink:.08}${percent(4.94)},100%{--blink:1}}
@keyframes float{0%{--float:2}100%{--float:-7}}
${followStyle(list)}
:root:active #me{--open:.9;--smile:1;--stretch:.86;--left-x:-98;--left-y:58;--right-x:98;--right-y:58}
.pressed{opacity:0;transition:opacity .15s}:root:active .pressed{opacity:1}:root:active .moved{opacity:0}
.moved{transition:opacity .15s}
@media (prefers-reduced-motion:reduce){#me{animation:none;--blink:1;--float:0;transition:none}}]]></style>
${GLOW}
${list.map(({ name, left, top, width, height }) => `<rect id="${name}" class="field" x="${short(left)}" y="${short(top)}" width="${short(width)}" height="${short(height)}"/>`).join('')}
<ellipse class="shadow" cx="${stage.middle.x}" cy="${short(stage.middle.y + 126 * stage.zoom)}" rx="${short(84 * stage.zoom)}" ry="13" pointer-events="none"/>
${drawLiving(squaresOf(year.days, stage), starCount)}
<g pointer-events="none"><g class="moved">${drawLines('soft', ['Move your mouse. Press me. Still no JavaScript.'], text, { y: 640, step: 40, size: 26 })}</g>
<g class="pressed">${drawLines('green', ['Hee hee. That tickles.'], text, { y: 640, step: 40, size: 26 })}</g></g>
</svg>
`;
}
