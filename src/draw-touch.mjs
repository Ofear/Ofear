// The picture behind the click: the creature feels that somebody touched it.
import { COLOR_STYLE, GLOW } from './colors.mjs';
import { clockOf } from './clock.mjs';
import { TOUCH_STILL, TOUCH_WORDS, touchFilm } from './film-touch.mjs';
import { drawLiving, holdPose, livingStyle, moveByFilm } from './living.mjs';
import { squaresOf } from './squares.mjs';
import { TOUCH_STAGES } from './stage.mjs';
import { drawLines, short } from './text.mjs';

const LINES = [
  ['Hey!'],
  ['That tickles.'],
  ['Who are you?', 'Nobody ever touched', 'a README before.'],
  ['Do it again.'],
];

export function drawTouch({ year, starCount = 0, shape = 'wide', still = false }) {
  const stage = TOUCH_STAGES[shape];
  const clock = clockOf(touchFilm.seconds);
  const { middle, width, height, zoom, text, story } = stage;
  const words = still
    ? drawLines('said', LINES[0], text, story)
    : LINES.map((lines, i) => drawLines(`said${i}`, lines, text, story)).join('\n');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img">
<title>The creature feels your click and jumps</title>
<style><![CDATA[${COLOR_STYLE}
${livingStyle(stage)}
${still ? holdPose(TOUCH_STILL) : `${moveByFilm(touchFilm, clock)}\n${TOUCH_WORDS.map((time, i) => clock.appear(`said${i}`, ...time)).join('\n')}`}]]></style>
${GLOW}
<ellipse class="shadow" cx="${middle.x}" cy="${short(middle.y + 126 * zoom)}" rx="${short(84 * zoom)}" ry="${short(8 * zoom)}"/>
${drawLiving(squaresOf(year.days, stage), starCount)}
${words}
</svg>
`;
}
