// One star on GitHub grows one hair. The colors come from the order of the stars, never from names.
import { scatter } from './squares.mjs';
import { short } from './text.mjs';

const COLORS = ['#e85aad', '#f85149', '#f0883e', '#e3b341', '#3fb950', '#2bb3c0', '#4493f8', '#7d8cff', '#ab7df8', '#ff6f91'];
export const MOST_HAIRS = 300;

// Hair grows from the highest square of each column of the head. The first hair stands in the middle.
function rootsOf(headPlaces) {
  const columns = [...Map.groupBy(headPlaces, ({ plate }) => plate.column).values()]
    .map((places) => places.reduce((highest, place) => (place.y < highest.y ? place : highest)))
    .map(({ plate, s, y, halfHeight }) => ({ side: s, angle: plate.angle, top: y - halfHeight, out: plate.start + plate.slope * (y - halfHeight) }))
    .filter(({ side }) => Math.abs(side) < 0.75);
  return columns.sort((a, b) => Math.abs(a.side) - Math.abs(b.side));
}

function drawStrand(index, side) {
  const start = index === 0 ? 0 : (scatter(index) - 0.5) * 11;
  const length = 20 + scatter(index + 1000) * 15 - Math.abs(side) * 9;
  const lean = index === 0 ? 8 : (scatter(index + 2000) - 0.5) * 22 + side * 16;
  return `<path stroke="${COLORS[(index * 7) % COLORS.length]}" d="M${short(start)} 4q${short(-lean * 0.3)} ${short(-length * 0.7)} ${short(lean)} ${short(-length)}"/>`;
}

export function drawHair(starCount, headPlaces) {
  if (starCount === 0) return '';
  const roots = rootsOf(headPlaces);
  const hairs = Array.from({ length: Math.min(starCount, MOST_HAIRS) }, (_, index) => ({ index, root: Math.floor(((index * 0.618034) % 1) * roots.length) }));
  const groups = [...Map.groupBy(hairs, ({ root }) => root)].map(([root, list]) => {
    const { angle, top, out, side } = roots[root];
    return `<g class="column" style="--f:${short(angle, 2)}deg"><g class="plate" style="--i:0;--j:${short(out)};--g:0"><g transform="translate(0 ${short(top)})">${list.map(({ index }) => drawStrand(index, side)).join('')}</g></g></g>`;
  });
  return `<g class="hair" fill="none" stroke-width="2.6" stroke-linecap="round">${groups.join('')}</g>`;
}

// The hair jumps out when the creature opens its eyes, and hides when it falls asleep.
export function hairStyle({ percent, play }, { from, to }) {
  return `@keyframes hair{0%,${percent(from + 0.84)}{transform:scale(1,0)}${percent(from + 1.09)}{transform:scale(1,1.35)}${percent(from + 1.29)}{transform:scale(1,.85)}${percent(from + 1.49)},${percent(to - 0.8)}{transform:none}${percent(to - 0.2)},100%{transform:scale(1,0)}}
.hair{transform-origin:0 -80px;${play('hair')}}`;
}
