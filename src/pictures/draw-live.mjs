// The live Yomi: the same body inside a diagram. GitHub draws a "mermaid" diagram in the page itself, and a diagram can bring
// its own CSS. CSS feels the mouse. So here the creature sleeps until the real mouse of the visitor wakes it up, and then its
// head follows the mouse. There is still no JavaScript of ours.
import { timesUntilRest } from '../film/clock.mjs';
import { SQUARE_COLORS, bodyColor } from '../robot/colors.mjs';
import { HAIR_COLORS } from '../robot/hair.mjs';
import { TURN_RULES, drawLiving, placeRule } from '../robot/living.mjs';
import { squaresOf } from '../robot/squares.mjs';
import { STAGES } from '../film/stage.mjs';
import { escapeXml, short } from './text.mjs';
import { LIVE_WORDS } from '../words.mjs';

export const MOST_LETTERS = 50_000; // GitHub does not draw a longer diagram.
export const MOST_HAIRS_HERE = 100;

export const COMPUTER = { width: 846, height: 330, middle: { x: 214, y: 162 }, zoom: 1.2, words: { x: 452, y: 108, big: 30, small: 16 }, sleep: { x: 1, y: 32, hush: 21, call: 21 } };
// On a phone there is room between the words and the head for a lot of hair.
export const PHONE = { width: 360, height: 456, middle: { x: 180, y: 236 }, zoom: 1, words: { x: 8, y: 42, big: 26, small: 14.5 }, sleep: { x: 8, y: 28, hush: 15, call: 18 } };
// The stage is full of invisible cells. The cell under the mouse gives the numbers --x (its column) and --y (its row).
const COLUMNS = 30, ROWS = 11;
const CELL = { width: COMPUTER.width / COLUMNS, height: COMPUTER.height / ROWS };
const FONT = '-apple-system,BlinkMacSystemFont,Segoe UI,Noto Sans,Helvetica,Arial,sans-serif';

const upTo = (count) => Array.from({ length: count }, (_, i) => i);
// In a diagram a quote ends the text, and "#" starts a special letter. So both get their long names.
const escapeWords = (words) => escapeXml(words).replaceAll('#', '&num;').replaceAll('"', '#quot;');

// Everything is one SVG with no size. The CSS gives it a size, so without the CSS people see only one line of words.
// Safari makes a diagram smaller on a phone only if it is made of SVG shapes, so the words are SVG too.
function drawStage(year, starCount) {
  const body = drawLiving(squaresOf(year.days, STAGES.wide), Math.min(starCount, MOST_HAIRS_HERE))
    .replace(/<ellipse class="lit"[^>]*>/g, '')
    .replace(/stroke="(#\w+)"/g, (_, color) => `class="h${HAIR_COLORS.indexOf(color)}"`)
    .replace('id="me"', 'class="me"').replaceAll('"', "'").replaceAll('\n', '');
  // A screen reader reads only the words of the sleeping creature, and not all states at once.
  const say = (state) => {
    const [bigLine, ...smallLines] = LIVE_WORDS[state].map(escapeWords);
    return `<text class='say ${state}' aria-hidden=true><tspan class=big>${bigLine}</tspan>`
      + `${smallLines.map((line, i) => `<tspan class=small x=0 dy=${i ? 24 : 30}>${line}</tspan>`).join('')}</text>`;
  };
  // On a computer both parts stand in one line at the top. So the call is on the first screen of a laptop too.
  const sleep = (state, newLine = '') => {
    const [quietWords, call] = LIVE_WORDS[state].map(escapeWords);
    return `<text class='say sleeps ${state}'><tspan class=hush>${quietWords}</tspan> <tspan class=call${newLine}>${call}</tspan></text>`;
  };
  const snore = `<g class=snore aria-hidden=true>${'<text class=z>z</text>'.repeat(3)}</g>`;
  const cells = `<g class=cells>${`<g>${'<rect/>'.repeat(COLUMNS)}</g>`.repeat(ROWS)}</g>`;
  return `<div class=no>${escapeWords(LIVE_WORDS.noStyle)}</div><svg class=st width=0 height=0><g class=all>${body}${snore}`
    + `${sleep('sleep')}${sleep('sleepOnPhone', ' x=0 dy=26')}${say('awake')}${say('face')}${cells}</g></svg>`;
}

// A diagram has its own boxes and arrows. These rules hide them and make place for the stage.
const DIAGRAM_RULES = `
.edgePaths,.edgeLabels,.label-container,.no,.corner div{display:none!important}
.node,.node .label{transform:translate(0,0)!important}
.node foreignObject{overflow:visible}
.m div:has(.st){display:block!important;line-height:0}
.st{display:block;overflow:visible;cursor:default}`;

// GitHub colors every shape in a diagram. These rules are stronger, because they are !important.
const colorRules = () => [
  ...SQUARE_COLORS.map((name) => `.me .${name}{fill:${bodyColor(name)}!important;stroke:${bodyColor(name)}!important;stroke-width:3px!important}`),
  ...['back', 'shine'].map((name) => `.me .${name}{fill:${bodyColor(name)}!important;stroke:none!important}`),
  ...HAIR_COLORS.map((color, i) => `.me .h${i}{fill:none!important;stroke:${color}!important;stroke-width:2.6px!important}`),
];

const cellRules = () => [
  `.cells rect{width:${CELL.width}px;height:${CELL.height}px;fill:transparent!important;stroke:none!important;pointer-events:all}`,
  ...upTo(COLUMNS).map((i) => `.cells rect:nth-child(${i + 1}){x:${short(i * CELL.width)}px}`),
  ...upTo(COLUMNS).map((i) => `.st:has(.cells rect:nth-child(${i + 1}):hover){--x:${i}}`),
  ...upTo(ROWS).map((i) => `.cells g:nth-child(${i + 1}){transform:translateY(${i * CELL.height}px)}`),
  ...upTo(ROWS).map((i) => `.st:has(.cells g:nth-child(${i + 1}) rect:hover){--y:${i}}`),
];

// The same turn of a plate as PLATE_RULE, but in four steps. Here the browser moves each plate softly from one turn to the next.
// With one "matrix" it mixes the two turns badly, and thin lines fly out of the head when the mouse is fast.
const PLATE_IN_STEPS_RULE = `
.plate{--d:calc(var(--cp) - var(--i)*var(--C)*var(--sp));transform:
translate(calc(1px*var(--j)*var(--S)),calc(-1px*var(--j)*var(--C)*var(--sp))) 
skewX(atan(var(--i)*var(--S)/var(--d))) 
scale(calc((var(--cp)*(var(--C) + var(--g)*var(--S)) - var(--i)*var(--sp))/var(--d)),var(--d)) 
skewY(atan((var(--S) - var(--g)*var(--C))*var(--sp)/var(--d)))}`;

// Asleep: a dark head with two closed eyes. After the mouse left, the creature waits a moment and then it falls asleep again.
const SLEEP_RULES = `
.me{--open:.07;--blink:1;--smile:0;--float:0;--stretch:1;--yaw:0deg;--tip:0deg;--look-x:0;--look-y:0}
.me{--left-x:-152;--left-y:46;--left-turn:0deg;--right-x:152;--right-y:46;--right-turn:0deg}
.me,.me g,.shine{transition:transform .5s cubic-bezier(.4,0,.2,1) 2.5s}
.me .hair,.me .head,.me .shine,.me .left-hand,.me .right-hand{opacity:0;transition:opacity .5s 2.6s,transform .5s 2.5s}
.me .head{opacity:.25}
.me{animation:breathe 3.8s cubic-bezier(.37,0,.63,1) ${timesUntilRest(3.8)} alternate}
@keyframes breathe{from{translate:0 2px}to{translate:0 -6px}}`;

// Awake: the head, the eyes and the hands turn to the mouse. --mx and --my tell how far the mouse is from the middle of the head.
// The head never turns more than about 38 degrees. With more, the far eye goes over the edge of the head.
// "float" is the same move as "breathe". A new name starts the move again, also when "breathe" already rests.
const AWAKE_RULES = `
.st:hover .me{--open:1;--yaw:calc(.55*atan(var(--mx)/190));--tip:calc(.7*atan(var(--my)/240))}
.st:hover .me{--look-x:calc(8*sin(atan(var(--mx)/130)));--look-y:calc(10*sin(atan(var(--my)/90)))}
.st:hover .me{--left-x:clamp(-165,var(--mx) + 40,-146);--right-x:clamp(146,var(--mx) - 40,165)}
.st:hover .me{--left-y:clamp(-72,46 + var(--my)*.6,72);--right-y:var(--left-y)}
.st:hover .me,.st:hover .me g,.st:hover .shine{transition:transform .3s cubic-bezier(.2,.8,.3,1),opacity .25s}
.st:hover .look{transition-duration:.12s;animation:wink 4.7s 1s ${timesUntilRest(4.7)}}
.st:hover .hair,.st:hover .head,.st:hover .shine,.st:hover .left-hand,.st:hover .right-hand{opacity:1}
.st:hover .me{animation:jump .5s cubic-bezier(.3,1.5,.5,1),float 3.8s .5s cubic-bezier(.37,0,.63,1) ${timesUntilRest(3.8)} alternate}
.st:active .me{--stretch:.84}
@keyframes jump{from{translate:0 14px}40%{translate:0 -16px}to{translate:0 2px}}
@keyframes float{from{translate:0 2px}to{translate:0 -6px}}
@keyframes wink{0%,93.5%,98%,100%{scale:1 1}95%,96.5%{scale:1 .08}}`;

// While the mouse is here, the words change at once. After it left, the last words stay until the creature sleeps again.
const WORD_RULES = `
.say,.z{font-family:${FONT};stroke:none!important;text-anchor:start!important}
.say{fill:var(--fgColor-muted)!important;opacity:0;transition:opacity .3s 2.5s}
.say .big,.call{font-weight:700;fill:var(--fgColor-default)!important}
.sleepOnPhone{display:none}
.sleeps,.snore{opacity:1;transition:opacity .4s 3s}
.st:hover .say{transition:opacity .15s}
.st:hover .sleeps,.st:hover .snore{opacity:0;transition:none}
.st:hover .awake{opacity:1}
.st:hover .face{display:none}
.z{font-weight:700;fill:${bodyColor('eye')}!important;opacity:0;animation:snore 4.2s ${timesUntilRest(4.2)}}
.st:hover .z{animation:none}
.z:nth-child(2){animation-delay:1.4s}
.z:nth-child(3){animation-delay:2.8s}
@keyframes snore{0%{opacity:0;translate:0 0}25%{opacity:.75}100%{opacity:0;translate:34px -72px}}`;

// Everything that depends on the size: the corner of the diagram, the place of the head and of the words, and the cells over the face.
function layoutRules({ width, height, middle, zoom, words, sleep }) {
  const cellWidth = width / COLUMNS, cellHeight = height / ROWS;
  const middleColumn = (middle.x / cellWidth - 0.5).toFixed(2), middleRow = (middle.y / cellHeight - 0.5).toFixed(2);
  // Two rules together pick the cells from one edge of the face to the other.
  const between = (center, half, size) => `:nth-child(n+${Math.ceil((center - half) / size) + 1}):nth-child(-n+${Math.floor((center + half) / size)})`;
  const onFace = `.st:has(.cells g${between(middle.y, 92 * zoom, cellHeight)} rect${between(middle.x, 114 * zoom, cellWidth)}:hover)`;
  return [
    `.corner{transform:translate(${width - 1}px,${height - 1}px)!important}`,
    // The frame and the box around the stage have the real size too. So no part of Yomi is outside of them, where a browser may skip it.
    `.m foreignObject,.m div:has(.st){width:${width}px!important;height:${height}px}`,
    `.st{width:${width}px;height:${height}px}`,
    `.st{--mx:calc((var(--x,${middleColumn}) - ${middleColumn})*${(cellWidth / zoom).toFixed(2)})}`,
    `.st{--my:calc((var(--y,${middleRow}) - ${middleRow})*${(cellHeight / zoom).toFixed(2)})}`,
    `.cells{transform:scale(${width / COMPUTER.width},${height / COMPUTER.height})}`,
    `.say{transform:translate(${words.x}px,${words.y}px)}.say .big{font-size:${words.big}px}.say .small{font-size:${words.small}px}`,
    `.sleeps{transform:translate(${sleep.x}px,${sleep.y}px);font-size:${sleep.hush}px}.call{font-size:${sleep.call}px}`,
    `.z{transform:translate(${middle.x + 92 * zoom}px,${middle.y - 26 * zoom}px);font-size:${22 * zoom}px}`,
    placeRule({ middle, zoom }).replace('#me', '.me'),
    // "display" changes at once. So two texts never stand on top of each other, also when a finger jumps to the face.
    `${onFace} .me{--smile:1}${onFace} .awake{display:none}${onFace} .face{display:inline;opacity:1}`,
  ].join('');
}

// Some phones say that they can hover, so the size of the pointer counts too. "not" makes the second rule the exact opposite.
const HAS_MOUSE = 'all and (hover:hover) and (pointer:fine)';

const SPECIAL_RULES = [
  `@media ${HAS_MOUSE}{${layoutRules(COMPUTER)}}`,
  `@media not ${HAS_MOUSE}{${layoutRules(PHONE)}.sleep{display:none}.sleepOnPhone{display:inline}}`,
  // In a small window GitHub's buttons cover the words. So only one line stays, bigger and between the buttons.
  `@media ${HAS_MOUSE} and (max-width:600px){.awake .small,.face .small,.hush{display:none}.say .big{font-size:36px}.call{font-size:32px}}`,
  // In a very small window there is room for the words only under the head.
  `@media ${HAS_MOUSE} and (max-width:420px){.awake,.face{transform:translate(1px,322px)}}`,
  // GitHub never changes the height of the frame again. If the window grows later, everything gets smaller and stays in view.
  // tan(atan2(a, b)) is a / b without the unit. The frame is 330 px high, or 39 % of its width when it is small.
  `@media ${HAS_MOUSE}{.all{transform:scale(min(1,tan(atan2(100vh,min(39.01vw,330px)))))}}`,
  '@media(forced-colors:active){.say,.say .big{fill:CanvasText!important}}',
  '@media(prefers-reduced-motion:reduce){.me,.look,.z{animation:none!important}.me,.me g,.shine,.say{transition:none!important}}',
];

// The source of the diagram. The first line is for apps that show the source and not the diagram.
export function drawLive({ year, starCount = 0 }) {
  const rules = [
    DIAGRAM_RULES, ...colorRules(), ...cellRules(), TURN_RULES.replace('#me', '.me'), PLATE_IN_STEPS_RULE,
    SLEEP_RULES, AWAKE_RULES, WORD_RULES, ...SPECIAL_RULES,
  ];
  // "dagre" is the small engine for the places of the boxes. The big one makes the diagram too late on a slow network.
  const config = {
    layout: 'dagre', themeCSS: rules.join('').replaceAll('\n', ''), flowchart: { htmlLabels: true, padding: 0, diagramPadding: 0, wrappingWidth: 2000 },
  };
  return `%% ${LIVE_WORDS.forApps}
%%{init: ${JSON.stringify(config)}}%%
flowchart LR
  accTitle: Yomi, a small robot
  accDescr: The robot sleeps until your mouse wakes it up. Then it turns its head to your mouse. When the mouse is on its face, it laughs.
  A["${drawStage(year, starCount)}"]:::m ~~~ Z[" "]:::corner
`;
}
