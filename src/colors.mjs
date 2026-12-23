// The two sets of colors. The picture follows the theme that the visitor uses on GitHub.

const LIGHT = {
  text: '#1f2328', soft: '#59636e', line: '#d1d9e0', green: '#1a7f37', shade: '#1f232826', shine: '#ffffff30', glow: '#4ade6b',
  c0: '#eff2f5', c1: '#aceebb', c2: '#4ac26b', c3: '#2da44e', c4: '#116329',
  k0: '#eceff2', k1: '#e2e7ec', k2: '#d5dce3', k3: '#c3ccd5', k4: '#abb6c1',
  glass: '#1b222b', glass2: '#242d38', back: '#10151b', eye: '#4ade6b',
};
const DARK = {
  text: '#f0f6fc', soft: '#9198a1', line: '#3d444d', green: '#56d364', shade: '#01040999', shine: '#ffffff14', glow: '#6bea84',
  c0: '#151b23', c1: '#033a16', c2: '#196c2e', c3: '#2ea043', c4: '#56d364',
  k0: '#626d7a', k1: '#505a66', k2: '#404954', k3: '#323a44', k4: '#262d36',
  glass: '#0a0f16', glass2: '#111822', back: '#05080c', eye: '#6bea84',
};
const BODY_COLORS = ['k0', 'k1', 'k2', 'k3', 'k4', 'glass', 'glass2', 'eye', 'c1', 'c2', 'c3', 'c4'];
const TEXT_FONT = '-apple-system,BlinkMacSystemFont,"Segoe UI","Noto Sans",Helvetica,Arial,sans-serif';

const variables = (colors) => Object.entries(colors).map(([name, value]) => `--${name}:${value}`).join(';');

export const COLOR_STYLE = `:root{${variables(LIGHT)}}
@media (prefers-color-scheme:dark){:root{${variables(DARK)}}}
text{font-family:${TEXT_FONT};fill:var(--text)}.soft{fill:var(--soft)}.green{fill:var(--green)}
${BODY_COLORS.map((color) => `.${color}{fill:var(--${color});stroke:var(--${color})}`).join('')}
.back{fill:var(--back)}.shine{fill:var(--shine)}.shadow{fill:var(--shade)}`;

export const GLOW = '<radialGradient id="glow"><stop stop-color="var(--glow)" stop-opacity=".34"/><stop offset=".55" stop-color="var(--glow)" stop-opacity=".1"/><stop offset="1" stop-color="var(--glow)" stop-opacity="0"/></radialGradient>';
