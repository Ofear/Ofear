// The style of the picture: colors, the timing of the words, and the rules that sense the visitor.
import { readFileSync } from 'node:fs';
import { AWAKE, FILM_SECONDS, LEAVE, RETURN } from './acting.mjs';
import { hairStyle } from './hair.mjs';
import { percent } from './text.mjs';

const readFont = (name) => readFileSync(new URL(`../assets/${name}.woff2`, import.meta.url)).toString('base64');
const TEXT_FONT = '-apple-system,BlinkMacSystemFont,"Segoe UI","Noto Sans",Helvetica,Arial,sans-serif';

const LIGHT = {
  text: '#1f2328', soft: '#59636e', line: '#d1d9e0', green: '#1a7f37', shade: '#1f232826', shine: '#ffffff30', glow: '#4ade6b',
  c0: '#eff2f5', c1: '#aceebb', c2: '#4ac26b', c3: '#2da44e', c4: '#116329',
  k0: '#eceff2', k1: '#e2e7ec', k2: '#d5dce3', k3: '#c3ccd5', k4: '#abb6c1', glass: '#1b222b', glass2: '#242d38', back: '#10151b', eye: '#4ade6b',
};
const DARK = {
  text: '#f0f6fc', soft: '#9198a1', line: '#3d444d', green: '#56d364', shade: '#01040999', shine: '#ffffff14', glow: '#6bea84',
  c0: '#151b23', c1: '#033a16', c2: '#196c2e', c3: '#2ea043', c4: '#56d364',
  k0: '#626d7a', k1: '#505a66', k2: '#404954', k3: '#323a44', k4: '#262d36', glass: '#0a0f16', glass2: '#111822', back: '#05080c', eye: '#6bea84',
};
const BODY_COLORS = ['k0', 'k1', 'k2', 'k3', 'k4', 'glass', 'glass2', 'back', 'eye', 'c1', 'c2', 'c3', 'c4'];

const variables = (colors) => Object.entries(colors).map(([name, value]) => `--${name}:${value}`).join(';');
const playForever = (name) => `animation:${name} ${FILM_SECONDS}s linear infinite`;
const paint = (color) => `fill:var(--${color});stroke:var(--${color})`;

function appear(name, from, to) {
  return `@keyframes ${name}{0%,${percent(from)}{opacity:0;transform:translateY(7px)}${percent(from + 0.35)},${percent(to)}{opacity:1;transform:none}${percent(to + 0.3)},100%{opacity:0;transform:none}}
.${name}{opacity:0;${playForever(name)}}`;
}

// A flying square keeps the color of its day in the graph and gets a new color in the body.
function changeColor([from, to]) {
  const name = `${from}-${to}`;
  return `@keyframes ${name}{0%,${percent(LEAVE.from + 0.7)}{${paint(from)}}${percent(AWAKE.from - 0.1)},${percent(RETURN.from + 0.2)}{${paint(to)}}${percent(RETURN.from + 2.2)},100%{${paint(from)}}}
.${name}{${playForever(name)}}`;
}

// The fonts of a computer tell its system. A space has no ink, so we use spaces as gates before each word.
// A closed gate is a very wide space: it pushes the word out of the picture.
const SYSTEM_FONTS = {
  windows: ['Segoe UI', 'Segoe UI Semibold', 'Segoe UI Bold'],
  mac: ['Helvetica Neue', 'HelveticaNeue', 'HelveticaNeue-Bold', 'Geneva'],
  linux: ['Noto Sans', 'NotoSans-Regular', 'Ubuntu', 'Ubuntu Sans', 'Cantarell', 'Cantarell Regular', 'Adwaita Sans', 'DejaVu Sans', 'DejaVuSans', 'Liberation Sans', 'LiberationSans', 'FreeSans', 'Droid Sans'],
};

function senseComputer() {
  const font = (name, fonts, size) => `@font-face{font-family:${name};src:${fonts.map((f) => `local("${f}")`).join(',')};size-adjust:${size}}`;
  const ownFont = (name) => `@font-face{font-family:${name};src:url(data:font/woff2;base64,${readFont(name)})}`;
  return `${Object.entries(SYSTEM_FONTS).map(([system, fonts]) => font(`open-${system}`, fonts, '0%') + font(`shut-${system}`, fonts, '40000%')).join('\n')}
${ownFont('wide-space')}
${ownFont('no-space')}
.gated{white-space:pre}
${Object.keys(SYSTEM_FONTS).map((system) => `.if-${system}{font-family:open-${system},wide-space}.not-${system}{font-family:shut-${system},no-space}`).join('')}`;
}

const gate = (rule) => `<tspan class="${rule}"> </tspan>`;
export const systemWords = (words) => [
  gate('if-windows') + words.windows,
  gate('not-windows') + gate('if-mac') + words.mac,
  gate('not-windows') + gate('not-mac') + gate('if-linux') + words.linux,
  gate('not-windows') + gate('not-mac') + gate('not-linux') + words.other,
];

// Each browser knows one CSS rule that the others do not know.
const SENSE_BROWSER = `.dark,.firefox,.safari,.iphone{display:none}
@media (prefers-color-scheme:dark){.dark{display:inline}.light{display:none}}
@supports (-moz-orient:inline){.firefox{display:inline}.chrome{display:none}}
@supports (background:-webkit-named-image(i)) or (font:-apple-system-body){.safari{display:inline}.chrome{display:none}}
@supports (-webkit-touch-callout:none){.iphone{display:inline}.android{display:none}}`;

const FACT_SECONDS = [10.4, 11.2, 12, 12.8, 13.7];

const onStage = (name, from, to) => `@keyframes ${name}{0%{visibility:hidden;animation-timing-function:step-end}${percent(from)}{visibility:visible;animation-timing-function:step-end}${percent(to)},100%{visibility:hidden}}.${name}{${playForever(name)}}`;
const offStage = (name, from, to) => onStage(name, from, to).replaceAll('hidden', 'x').replaceAll('visible', 'hidden').replaceAll('x', 'visible');

export function styleOf({ colorPairs, stories, still }) {
  const shared = `:root{${variables(LIGHT)}}
@media (prefers-color-scheme:dark){:root{${variables(DARK)}}}
text{font-family:${TEXT_FONT};fill:var(--text)}.soft{fill:var(--soft)}.green{fill:var(--green)}
${BODY_COLORS.map((color) => `.${color}{${paint(color)}}`).join('')}.back{stroke:none}
${senseComputer()}
${SENSE_BROWSER}`;
  if (still) return shared;
  return `${shared}
${colorPairs.map(changeColor).join('\n')}
${onStage('living', AWAKE.from, AWAKE.to)}
${offStage('flying', AWAKE.from, AWAKE.to)}
@keyframes card{0%,${percent(LEAVE.from + 0.2)}{opacity:1}${percent(LEAVE.from + 1.1)},${percent(RETURN.from + 1.4)}{opacity:0}${percent(RETURN.from + 2.4)},100%{opacity:1}}.card{${playForever('card')}}
@keyframes ping{0%,${percent(0.6)}{opacity:0;transform:scale(1)}${percent(0.7)}{opacity:.9;transform:scale(1)}${percent(1.05)}{opacity:0;transform:scale(3.4)}${percent(1.1)}{opacity:.9;transform:scale(1)}${percent(1.5)}{opacity:0;transform:scale(4.6)}100%{opacity:0}}
.ping{opacity:0;transform-box:fill-box;transform-origin:center;${playForever('ping')}}
@keyframes shadow{0%,${percent(AWAKE.from - 0.5)}{opacity:0}${percent(AWAKE.from + 0.3)},${percent(AWAKE.to)}{opacity:1}${percent(AWAKE.to + 0.5)},100%{opacity:0}}.shadow{opacity:0;${playForever('shadow')}}
@keyframes back{0%,${percent(AWAKE.from)}{opacity:0}${percent(AWAKE.from + 0.5)},${percent(AWAKE.to - 0.5)}{opacity:1}${percent(AWAKE.to)},100%{opacity:0}}.back{stroke:none;${playForever('back')}}
@keyframes lit{0%,${percent(4.6)}{opacity:0}${percent(4.8)}{opacity:.5}${percent(5)}{opacity:.1}${percent(5.2)},${percent(34.8)}{opacity:1}${percent(36)},100%{opacity:0}}.lit{opacity:0;${playForever('lit')}}
${hairStyle(playForever, percent)}
${appear('hello', 7.5, 18)}
${appear('see', 8.7, 18)}
${FACT_SECONDS.map((from, i) => appear(`fact${i}`, from, 18)).join('\n')}
${stories.map(({ from, to }, i) => appear(`story${i}`, from, to)).join('\n')}`;
}
