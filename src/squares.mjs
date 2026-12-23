// Joins a day with its place in the body, and gives the square its colors and its way to fly.
import { buildBody, pickEyeDays } from './body.mjs';
import { homeOf } from './stage.mjs';

// The same number for the same square every night. The picture changes only when the data changes.
export const scatter = (n) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };

// The front of the head is dark glass. The rest gets light from the top left.
function headColor({ s, t }, index) {
  const onGlass = Math.abs(s) ** 3 / 0.52 + Math.abs(t + 0.05) ** 3 / 0.2 < 1;
  if (onGlass) return t < -0.28 ? 'glass2' : 'glass';
  const shadow = 1.9 + s * 1.2 + t * 1.9 + (scatter(index + 77) - 0.5) * 0.9;
  return `k${Math.max(0, Math.min(4, Math.round(shadow)))}`;
}

function colorInBody(day, place, index) {
  if (place.part !== 'head') return 'eye';
  return day.level > 0 ? `c${day.level}` : headColor(place, index);
}

export function squaresOf(days, stage) {
  const eyeDays = pickEyeDays(days);
  const brightest = eyeDays.reduce((best, day) => (day.count > best.count ? day : best), eyeDays[0]);
  const eyeHomes = eyeDays.map((day) => homeOf(day, stage));
  return buildBody(days).map(({ day, place }, index) => {
    const home = homeOf(day, stage);
    const isEyeStart = eyeDays.includes(day) && place.part === 'eye';
    const colors = [`c${day.level}`, colorInBody(day, place, index)];
    // The squares near the two eyes leave first.
    const distance = Math.min(1, ...eyeHomes.map((eye) => Math.hypot(home.x - eye.x, home.y - eye.y) / (stage.width / 2)));
    const angle = scatter(index) * Math.PI * 2, force = 20 + scatter(index + 500) * 70;
    return {
      place, home, colors, isEyeStart, wakesFirst: day === brightest,
      colorName: `${colors.join('-')}${isEyeStart ? '-early' : ''}`,
      delay: distance * 0.8 + scatter(index + 900) * 0.2,
      spin: ((50 + scatter(index + 300) * 130) * Math.PI) / 180,
      push: { x: Math.cos(angle) * force, y: Math.sin(angle) * force * 0.7 },
    };
  });
}
