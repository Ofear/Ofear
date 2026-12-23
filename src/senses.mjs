// How a picture with no JavaScript can know something about its visitor.
// All of it happens in the browser of the visitor. Nothing is sent anywhere.
import { readFileSync } from 'node:fs';
import { escapeXml } from './pictures/text.mjs';

const readFont = (name) => readFileSync(new URL(`../assets/${name}.woff2`, import.meta.url)).toString('base64');

// Safari, and every browser on an iPhone.
export const IN_SAFARI = '@supports (background:-webkit-named-image(i)) or (font:-apple-system-body)';

// Firefox and Safari each know a CSS rule that the others do not know. No rule? Then it is Chromium.
const BROWSER_STYLE = `.dark,.firefox,.safari,.apple-touch{display:none}
@supports (-moz-orient:inline){.firefox{display:inline}.chrome{display:none}}
${IN_SAFARI}{.safari{display:inline}.chrome,.not-safari{display:none}}
@media (prefers-color-scheme:dark){.dark{display:inline}.light{display:none}}
@supports (-webkit-touch-callout:none){.apple-touch{display:inline}.not-apple-touch{display:none}}`;

// The fonts of a computer tell its system. A space has no ink, so spaces work as gates before a word.
// An open gate is a space with no width. A shut gate is a very wide space: it pushes the word out of the picture.
// If a browser blocks all fonts of pages, only the words "a mystery" stay.
const SYSTEM_FONTS = {
  windows: ['Segoe UI', 'Segoe UI Semibold', 'Segoe UI Bold'],
  mac: ['Helvetica Neue', 'HelveticaNeue', 'HelveticaNeue-Bold', 'Geneva'],
  linux: [
    'Noto Sans', 'NotoSans-Regular', 'Ubuntu', 'Ubuntu Sans', 'Cantarell', 'Cantarell Regular', 'Adwaita Sans',
    'DejaVu Sans', 'DejaVuSans', 'Liberation Sans', 'LiberationSans', 'FreeSans', 'Droid Sans',
  ],
};

function systemStyle() {
  const computerFonts = Object.entries(SYSTEM_FONTS).map(([system, fonts]) => {
    const places = fonts.map((font) => `local("${font}")`).join(',');
    const face = (name, size) => `@font-face{font-family:${name}-${system};src:${places};size-adjust:${size}}`;
    return face('open', '0%') + face('shut', '40000%');
  });
  // "if" is a gate that is open only on this system. In a font of 1600 px every normal space is wide enough to shut it.
  // "not" is a gate that is open on all other systems. There our own tiny font gives a space with no width.
  const gates = Object.keys(SYSTEM_FONTS).map((system) => (
    `.if-${system}{font-family:open-${system},sans-serif;font-size:1600px}.not-${system}{font-family:shut-${system},no-space}`
  ));
  return `${computerFonts.join('\n')}
@font-face{font-family:no-space;src:url(data:font/woff2;base64,${readFont('no-space')})}
.gated{white-space:pre}
${gates.join('')}`;
}

export const senseStyle = () => `${BROWSER_STYLE}\n${systemStyle()}`;

// Chrome and Firefox know all languages of the visitor, so they can show several words here.
// Safari tells only one language and shows all words of such a line, so it gets a line of its own.
export const wordsByLanguage = (words) => words.map(({ codes, word }) => `<tspan systemLanguage="${codes}">${escapeXml(word)}  </tspan>`).join('');

const gate = (rule) => `<tspan class="${rule}"> </tspan>`;

// Four words on the same place. Only the word of the visitor's system stays in the picture.
export const wordsBySystem = ({ windows, mac, linux, other }) => [
  gate('if-windows') + escapeXml(windows),
  gate('not-windows') + gate('if-mac') + escapeXml(mac),
  gate('not-windows') + gate('not-mac') + gate('if-linux') + escapeXml(linux),
  gate('not-windows') + gate('not-mac') + gate('not-linux') + escapeXml(other),
];

// Several words in one place. The class rules above show only one of them.
export const wordsByRule = (words) => Object.entries(words).map(([rule, word]) => `<tspan class="${rule}">${escapeXml(word)}</tspan>`).join('');
