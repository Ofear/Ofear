// The page has a light and a dark theme, and the picture follows the theme that the visitor uses on GitHub.
// The body looks the same in both: silver, with dark glass and green light.

const BODY = {
  k0: '#d8dfe7', k1: '#c0c9d3', k2: '#a3aeba', k3: '#84909d', k4: '#667280',
  glass: '#121820', glass2: '#1b232d', back: '#0a0e13', eye: '#5ce67a', glow: '#5ce67a', shine: '#ffffff20',
};
const LIGHT = {
  text: '#1f2328', soft: '#59636e', line: '#d1d9e0', green: '#1a7f37', shade: '#1f232826',
  c0: '#eff2f5', c1: '#aceebb', c2: '#4ac26b', c3: '#2da44e', c4: '#116329',
};
const DARK = {
  text: '#f0f6fc', soft: '#9198a1', line: '#3d444d', green: '#56d364', shade: '#01040999',
  c0: '#151b23', c1: '#033a16', c2: '#196c2e', c3: '#2ea043', c4: '#56d364',
};
// The colors of the squares in the body. A green day at the edge of the head stays green.
export const SQUARE_COLORS = ['k0', 'k1', 'k2', 'k3', 'k4', 'glass', 'glass2', 'eye', 'c1', 'c2', 'c3', 'c4'];
export const bodyColor = (name) => BODY[name] ?? LIGHT[name];
const TEXT_FONT = '-apple-system,BlinkMacSystemFont,"Segoe UI","Noto Sans",Helvetica,Arial,sans-serif';

const variables = (colors) => Object.entries(colors).map(([name, value]) => `--${name}:${value}`).join(';');
export const DARK_COLORS = variables(DARK);

// "color-scheme" gives the picture a dark page when somebody opens it alone in dark mode.
export const COLOR_STYLE = `:root{color-scheme:light dark;${variables({ ...BODY, ...LIGHT })}}
@media (prefers-color-scheme:dark){:root{${DARK_COLORS}}}
text{font-family:${TEXT_FONT};fill:var(--text)}.soft{fill:var(--soft)}.green{fill:var(--green)}
${SQUARE_COLORS.map((color) => `.${color}{fill:var(--${color});stroke:var(--${color})}`).join('')}
.back{fill:var(--back)}.shine{fill:var(--shine)}.shadow{fill:var(--shade)}`;

export const GLOW = '<radialGradient id="glow"><stop stop-color="var(--glow)" stop-opacity=".34"/>'
  + '<stop offset=".55" stop-color="var(--glow)" stop-opacity=".1"/><stop offset="1" stop-color="var(--glow)" stop-opacity="0"/></radialGradient>';
