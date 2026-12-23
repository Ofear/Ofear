// All CSS that depends on time. Every film has one clock, and everything in the film repeats with it.

export function clockOf(seconds) {
  const percent = (second) => `${Number(((100 * second) / seconds).toFixed(3))}%`;
  const play = (name) => `animation:${name} ${seconds}s linear infinite`;

  // Words that come up softly and go away.
  const appear = (name, from, to) => `@keyframes ${name}{0%,${percent(from)}{opacity:0;transform:translateY(7px)}${percent(from + 0.35)},${percent(to)}{opacity:1;transform:none}${percent(to + 0.3)},100%{opacity:0;transform:none}}
.${name}{opacity:0;${play(name)}}`;

  // Things that go in and out with no in-between.
  const change = (name, from, to, before, during) => `@keyframes ${name}{0%{visibility:${before};animation-timing-function:step-end}${percent(from)}{visibility:${during};animation-timing-function:step-end}${percent(to)},100%{visibility:${before}}}
.${name}{${play(name)}}`;

  return {
    seconds, percent, play, appear,
    showOnly: (name, { from, to }) => change(name, from, to, 'hidden', 'visible'),
    hideOnly: (name, { from, to }) => change(name, from, to, 'visible', 'hidden'),
  };
}
