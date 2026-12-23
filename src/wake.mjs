// Draws all pictures of the page from the real year of one GitHub user.
// Use: GITHUB_TOKEN=... node src/wake.mjs <user> <folder>
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { MINI_NAMES, drawMini } from './draw-minis.mjs';
import { drawPlay } from './draw-play.mjs';
import { drawTouch } from './draw-touch.mjs';
import { drawWake } from './draw-wake.mjs';
import { STAGES, TOUCH_STAGES } from './stage.mjs';
import { fetchYear } from './year.mjs';

// The name of each picture file, and its content.
export function drawAll(story) {
  const withStill = (name, draw) => [[`${name}.svg`, draw(false)], [`${name}-still.svg`, draw(true)]];
  return Object.fromEntries([
    ...Object.keys(STAGES).flatMap((shape) => withStill(shape, (still) => drawWake({ ...story, shape, still }))),
    ...Object.keys(TOUCH_STAGES).flatMap((shape) => withStill(`touch-${shape}`, (still) => drawTouch({ ...story, shape, still }))),
    ['play.svg', drawPlay(story)],
    ...MINI_NAMES.flatMap((name) => withStill(name, (still) => drawMini(name, { still }))),
  ]);
}

async function main([login, folder]) {
  if (!login || !folder || !process.env.GITHUB_TOKEN) throw new Error('Use: GITHUB_TOKEN=... node src/wake.mjs <user> <folder>');
  const story = await fetchYear(login, process.env.GITHUB_TOKEN);
  await mkdir(folder, { recursive: true });
  const pictures = Object.entries(drawAll(story));
  await Promise.all(pictures.map(([name, svg]) => writeFile(join(folder, name), svg)));
  console.log(`${pictures.length} pictures of ${login}: ${story.year.days.length} days, ${story.year.total} contributions, ${story.starCount} stars.`);
}

if (import.meta.main) await main(process.argv.slice(2));
