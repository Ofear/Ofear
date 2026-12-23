// The same body inside a diagram. GitHub draws a "mermaid" diagram in the page itself, and a diagram can bring its own CSS.
// CSS feels the mouse. So here the head follows the real mouse of the visitor, and there is still no JavaScript of ours.
import { SQUARE_COLORS, bodyColor } from './colors.mjs';
import { HAIR_COLORS } from './hair.mjs';
import { bodyRules, drawLiving } from './living.mjs';
import { squaresOf } from './squares.mjs';
import { STAGES } from './stage.mjs';

export const MOST_LETTERS = 50_000; // GitHub does not draw a longer diagram.
export const MOST_HAIRS_HERE = 100;

const COMPUTER = { width: 846, height: 330, middle: { x: 250, y: 162 }, zoom: 1.2, words: { x: 512, y: 104, title: 30, text: 16 } };
const PHONE = { width: 360, height: 435, middle: { x: 180, y: 216 }, zoom: 1, words: { x: 8, y: 30, title: 26, text: 14.5 } };
// The stage is full of invisible cells. The cell under the mouse gives the numbers --x (its column) and --y (its row).
const COLUMNS = 30, ROWS = 11;
const CELL = { width: COMPUTER.width / COLUMNS, height: COMPUTER.height / ROWS };

const WORDS = {
  rest: ['Move your mouse.', 'Here, over me. I can feel it.'],
  finger: ['Touch me.', 'Tap around me. I can feel it.'],
  hover: ['There you are.', 'I am only a diagram, but I feel you.'],
  face: ['That tickles!', 'Nobody ever touched me before.'],
  noStyle: 'I cannot feel your mouse today. GitHub changed how it draws diagrams.',
};
const FONT = '-apple-system,BlinkMacSystemFont,Segoe UI,Noto Sans,Helvetica,Arial,sans-serif';

// Everything is one SVG with no size. The CSS gives it a size, so without the CSS people see only one line of words.
function drawStage(year, starCount) {
  const body = drawLiving(squaresOf(year.days, STAGES.wide), Math.min(starCount, MOST_HAIRS_HERE))
    .replace(/<ellipse class="lit"[^>]*>/g, '')
    .replace(/stroke="(#\w+)"/g, (_, color) => `class="h${HAIR_COLORS.indexOf(color)}"`)
    .replace('id="me"', 'class="me"').replaceAll('"', "'").replaceAll('\n', '');
  const say = (name) => `<text class='say ${name}'><tspan class=big>${WORDS[name][0]}</tspan><tspan x=0 dy=26>${WORDS[name][1]}</tspan></text>`;
  const cells = `<g>${'<rect/>'.repeat(COLUMNS)}</g>`.repeat(ROWS);
  return `<div class=no>${WORDS.noStyle}</div><svg class=st width=0 height=0>${body}`
    + `${['rest', 'finger', 'hover', 'face'].map(say).join('')}<g class=cells>${cells}</g></svg>`;
}

// A diagram has its own boxes and arrows. These rules hide them and make place for the stage. The empty box Z holds the far corner.
const DIAGRAM_RULES = `.edgePaths,.edgeLabels,.label-container,.no{display:none}.node,.node .label{transform:translate(0,0)!important}
.node foreignObject{width:1px;height:1px;overflow:visible}.z div{display:none!important}
.m div:has(.st){display:block!important;width:1px!important;height:1px;line-height:0}.st{display:block;overflow:visible;cursor:default}`;

// GitHub colors every shape in a diagram. These rules are stronger, because they are !important.
function colorRules() {
  const squares = SQUARE_COLORS.map((name) => `.me .${name}{fill:${bodyColor(name)}!important;stroke:${bodyColor(name)}!important;stroke-width:3px!important}`);
  const flat = ['back', 'shine'].map((name) => `.me .${name}{fill:${bodyColor(name)}!important;stroke:none!important}`);
  const hair = HAIR_COLORS.map((color, i) => `.me .h${i}{fill:none!important;stroke:${color}!important;stroke-width:2.6px!important}`);
  return [...squares, ...flat, ...hair].join('');
}

function cellRules() {
  const columns = Array.from({ length: COLUMNS }, (_, i) => `.cells rect:nth-child(${i + 1}){x:${i * CELL.width}px}.st:has(rect:nth-child(${i + 1}):hover){--x:${i}}`);
  const rows = Array.from({ length: ROWS }, (_, i) => `.cells g:nth-child(${i + 1}){transform:translateY(${i * CELL.height}px)}.st:has(g:nth-child(${i + 1}) rect:hover){--y:${i}}`);
  return `.cells rect{width:${CELL.width}px;height:${CELL.height}px;fill:transparent!important;stroke:none!important;pointer-events:all}${columns.join('')}${rows.join('')}`;
}

// The head, the eyes and the hands turn to the mouse. --mx and --my tell how far the mouse is from the middle of the head.
const POSE_RULES = `.me{--open:1;--blink:1;--smile:0;--float:0;--stretch:1;--left-turn:0deg;--right-turn:0deg;
--yaw:calc(.74*atan(var(--mx)/240));--tip:calc(.7*atan(var(--my)/240));--look-x:calc(11*sin(atan(var(--mx)/130)));--look-y:calc(10*sin(atan(var(--my)/90)));
--left-x:clamp(-184,var(--mx) + 40,-146);--right-x:clamp(146,var(--mx) - 40,184);--left-y:clamp(-72,46 + var(--my)*.6,72);--right-y:var(--left-y)}
.me,.me g,.shine{transition:transform .3s cubic-bezier(.2,.8,.3,1)}.look{transition-duration:.12s}
.st:active .me{--stretch:.84}.me{animation:float 3.8s cubic-bezier(.37,0,.63,1) infinite alternate}
@keyframes float{from{translate:0 2px}to{translate:0 -6px}}
.look{animation:wink 4.7s infinite,around 9s infinite}@keyframes wink{0%,93.5%,98%,100%{scale:1 1}95%,96.5%{scale:1 .08}}
@keyframes around{0%,30%,64%,100%{translate:0 0}36%,45%{translate:-9px 2px}50%,59%{translate:9px 2px}}
.st:hover .look{animation-name:wink}`;

const SAY_RULES = `.say{font-family:${FONT};fill:var(--fgColor-muted)!important;stroke:none!important;text-anchor:start!important;opacity:0;transition:opacity .2s}
.say .big{font-weight:700;fill:var(--fgColor-default)!important}.finger{display:none}.rest,.finger{opacity:1}
.st:hover .rest,.st:hover .finger{opacity:0}.st:hover .hover{opacity:1}`;

// Everything that depends on the size: the corner of the diagram, the place of the head and of the words, and the cells over the face.
function layoutRules(layout) {
  const { width, height, middle, zoom, words } = layout;
  const cellWidth = width / COLUMNS, cellHeight = height / ROWS;
  const middleColumn = (middle.x / cellWidth - 0.5).toFixed(2), middleRow = (middle.y / cellHeight - 0.5).toFixed(2);
  const between = (center, half, size) => `:nth-child(n+${Math.ceil((center - half) / size) + 1}):nth-child(-n+${Math.floor((center + half) / size)})`;
  const onFace = `.st:has(g${between(middle.y, 92 * zoom, cellHeight)} rect${between(middle.x, 114 * zoom, cellWidth)}:hover)`;
  return `.z{transform:translate(${width - 1}px,${height - 1}px)!important}.st{width:${width}px;height:${height}px;`
    + `--mx:calc((var(--x,${middleColumn}) - ${middleColumn})*${(cellWidth / zoom).toFixed(2)});`
    + `--my:calc((var(--y,${middleRow}) - ${middleRow})*${(cellHeight / zoom).toFixed(2)})}`
    + `.cells{transform:scale(${width / COMPUTER.width},${height / COMPUTER.height})}`
    + `.say{transform:translate(${words.x}px,${words.y}px);font-size:${words.text}px}.say .big{font-size:${words.title}px}`
    + bodyRules(layout).split('\n').slice(0, 2).join('').replace('#me', '.me')
    + `${onFace} .me{--smile:1}${onFace} .hover{opacity:0}${onFace} .face{opacity:1}`;
}
const CALM_RULES = '@media(prefers-reduced-motion:reduce){.me,.look{animation:none!important}.me,.me g,.shine{transition:none!important}}';

// The source of the diagram. The first line is for apps that show the source and not the diagram.
export function drawLive({ year, starCount = 0 }) {
  const rules = [
    DIAGRAM_RULES, colorRules(), cellRules(), bodyRules(COMPUTER).split('\n').slice(2).join(''), POSE_RULES, SAY_RULES, layoutRules(COMPUTER),
    `@media(hover:none){${layoutRules(PHONE)}.rest{display:none}.finger{display:inline}}`, CALM_RULES,
  ];
  const config = { themeCSS: rules.join('').replaceAll('\n', ''), flowchart: { htmlLabels: true, padding: 0, diagramPadding: 0, wrappingWidth: 2000 } };
  return `%% This app shows me as code. Open this page in a browser: there I can feel your mouse.
%%{init: ${JSON.stringify(config)}}%%
flowchart LR
  accTitle: Yomi, a small robot
  accDescr: The robot turns its head to your mouse. When the mouse is on its face, it laughs.
  A["${drawStage(year, starCount)}"]:::m ~~~ Z[" "]:::z
`;
}
