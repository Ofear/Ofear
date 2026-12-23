// All CSS that depends on time. Every film has one clock, and everything in the film repeats with it.

// Everything moves for about two minutes. Then it rests, so an open page does not use the battery for hours.
const PLAY_SECONDS = 120;
export const timesUntilRest = (seconds) => Math.max(1, Math.round(PLAY_SECONDS / seconds));

// At the end a film stops at the second "restAt".
export function clockOf(seconds, restAt = 0) {
  const percent = (second) => `${Number(((100 * second) / seconds).toFixed(3))}%`;
  const often = `${seconds}s linear ${Number((timesUntilRest(seconds) + restAt / seconds).toFixed(3))} forwards`;
  const play = (name) => `animation:${name} ${often}`;

  // How clear a thing is over time: 0 is not visible, 1 is fully visible. Each key is [second, opacity].
  const opacity = (name, keys) => {
    const steps = keys.map(([second, value]) => `${percent(second)}{opacity:${value}}`);
    return `@keyframes ${name}{${steps.join('')}100%{opacity:${keys.at(-1)[1]}}}`;
  };

  // Words that come up softly and go away.
  const appear = (name, from, to) => {
    const before = `0%,${percent(from)}{opacity:0;transform:translateY(7px)}`;
    const during = `${percent(from + 0.35)},${percent(to)}{opacity:1;transform:none}`;
    const after = `${percent(to + 0.3)},100%{opacity:0;transform:none}`;
    return `@keyframes ${name}{${before}${during}${after}}\n.${name}{opacity:0;${play(name)}}`;
  };

  // Things that go in and out with no in-between.
  const change = (name, from, to, before, during) => {
    const start = `0%{visibility:${before};animation-timing-function:step-end}`;
    const middle = `${percent(from)}{visibility:${during};animation-timing-function:step-end}`;
    return `@keyframes ${name}{${start}${middle}${percent(to)},100%{visibility:${before}}}\n.${name}{${play(name)}}`;
  };

  return {
    seconds, often, percent, play, opacity, appear,
    showOnly: (name, { from, to }) => change(name, from, to, 'hidden', 'visible'),
    hideOnly: (name, { from, to }) => change(name, from, to, 'visible', 'hidden'),
  };
}
