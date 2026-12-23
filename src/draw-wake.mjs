// The main picture: the graph, the flying squares, the living body and the words.
import { COLOR_STYLE, GLOW } from './colors.mjs';
import { clockOf } from './clock.mjs';
import { drawFacts, drawGreetings } from './draw-words.mjs';
import { AWAKE, EYES_WAKE, FILM_SECONDS, LEAVE, RETURN, STILL_POSE, WORDS, wakeFilm } from './film-wake.mjs';
import { drawFlight } from './flight.mjs';
import { hairStyle } from './hair.mjs';
import { drawLiving, holdPose, livingStyle, moveByFilm } from './living.mjs';
import { senseStyle } from './senses.mjs';
import { squaresOf } from './squares.mjs';
import { STAGES, homeOf } from './stage.mjs';
import { drawLines, short } from './text.mjs';
import { storyLines } from './words.mjs';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// A flying square keeps the color of its day in the graph and gets a new color in the body.
function colorChange({ colorName, colors: [from, to], isEyeStart }, { percent }) {
  const [start, end] = isEyeStart ? [EYES_WAKE.jump, EYES_WAKE.wait] : [LEAVE.from + 0.7, AWAKE.from - 0.1];
  const fill = (color) => `{fill:var(--${color})}`;
  return `@keyframes ${colorName}{0%,${percent(start)}${fill(from)}${percent(end)},${percent(RETURN.from + 0.2)}${fill(to)}`
    + `${percent(RETURN.from + 2.2)},100%${fill(from)}}`;
}

function filmStyle(squares, stage, clock) {
  const { play, opacity, appear, showOnly, hideOnly } = clock;
  const { from, to } = AWAKE;
  const oneOfEachColor = [...new Map(squares.map((square) => [square.colorName, square])).values()];
  return `${moveByFilm(wakeFilm(stage), clock)}
${oneOfEachColor.map((square) => colorChange(square, clock)).join('\n')}
.flying rect{animation:${clock.seconds}s linear infinite}
${showOnly('living', AWAKE)}
${hideOnly('flying', AWAKE)}
${opacity('card', [[0, 1], [LEAVE.from + 0.2, 1], [LEAVE.from + 1.1, 0], [RETURN.from + 1.4, 0], [RETURN.from + 2.4, 1]])}
.card{${play('card')}}
${opacity('shadow', [[0, 0], [from - 0.5, 0], [from + 0.3, 1], [to, 1], [to + 0.5, 0]])}
.shadow{opacity:0;${play('shadow')}}
${opacity('glass', [[0, 0], [from, 0], [from + 0.5, 1], [to - 0.5, 1], [to, 0]])}
.back,.shine{${play('glass')}}
${opacity('lit', [[0, 0], [from + 0.2, 0], [from + 0.44, 0.5], [from + 0.64, 0.1], [from + 0.84, 1], [to - 1.6, 1], [to - 0.4, 0]])}
.lit{opacity:0;${play('lit')}}
${hairStyle(clock, AWAKE)}
${appear('hello', ...WORDS.hello)}
${appear('see', ...WORDS.see)}
${WORDS.facts.map((time, i) => appear(`fact${i}`, ...time)).join('\n')}
${WORDS.stories.map((time, i) => appear(`story${i}`, ...time)).join('\n')}`;
}

// The first Sunday of each month, as on GitHub. A name with no room before the next name is left out.
function monthStarts(days) {
  const monthOf = (day) => day?.date.slice(5, 7);
  const sundays = days.filter(({ weekday }) => weekday === 0);
  const starts = sundays.filter((day, i) => monthOf(day) !== monthOf(sundays[i - 1]));
  return starts.filter(({ week }, i) => week < 52 && (i === starts.length - 1 || starts[i + 1].week - week >= 2));
}

function drawLabels({ days }, stage) {
  const { rows: [{ y: top }], tile, step } = stage;
  const label = (x, y, name) => `<text x="${short(x)}" y="${y}" font-size="12">${name}</text>`;
  const months = monthStarts(days).map((day) => label(homeOf(day, stage).x - tile / 2, top - 8, MONTHS[Number(day.date.slice(5, 7)) - 1]));
  const weekdays = ['Mon', 'Wed', 'Fri'].map((name, i) => label(12, top + 9 + step * (1 + i * 2), name));
  return [...months, ...weekdays].join('');
}

function drawCard(year, stage) {
  const { x, y, width, height } = stage.card;
  return `<g class="card"><text x="1" y="17" font-size="16">${year.total} contributions in the last year</text>
<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="6" fill="none" stroke="var(--line)"/>${stage.hasLabels ? drawLabels(year, stage) : ''}</g>`;
}

export function drawWake({ year, owner, starCount = 0, shape = 'wide', still = false }) {
  const stage = STAGES[shape];
  const { middle, width, height, zoom, device } = stage;
  const clock = clockOf(FILM_SECONDS);
  const squares = squaresOf(year.days, stage);
  const flight = still ? { style: '', svg: '' } : drawFlight(squares, stage, clock);
  const greenDayCount = year.days.filter(({ count }) => count > 0).length;
  const stories = storyLines({ dayCount: year.days.length, greenDayCount, device });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img">
<title>${year.total} contributions wake up, become a small creature, and look back at you</title>
<style><![CDATA[${COLOR_STYLE}
.fading{fill:url(#fade)}
${senseStyle()}
${livingStyle(stage)}
${still ? holdPose(STILL_POSE) : filmStyle(squares, stage, clock)}
${flight.style}]]></style>
${GLOW}
${still ? '' : drawCard(year, stage)}
<ellipse class="shadow" cx="${middle.x}" cy="${short(middle.y + 126 * zoom)}" rx="${short(84 * zoom)}" ry="8"/>
${flight.svg}
<g class="living">${drawLiving(squares, starCount)}</g>
${drawGreetings(stage)}
${drawFacts(stage, owner)}
${still ? '' : stories.map((lines, i) => drawLines(`story${i}`, lines, stage.text, stage.story)).join('\n')}
</svg>
`;
}
