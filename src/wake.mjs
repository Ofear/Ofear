// Draws everything on the page from the real year of one GitHub user.
// Use: GITHUB_TOKEN=... node src/wake.mjs <user> <folder for the pictures> <README file>
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { MINI_NAMES, drawMini } from './pictures/draw-minis.mjs';
import { drawPlay } from './pictures/draw-play.mjs';
import { drawWake } from './pictures/draw-wake.mjs';
import { putLiveYomi } from './github/readme.mjs';
import { STAGES } from './film/stage.mjs';
import { fetchYear } from './github/year.mjs';

// The name of each picture file, and its content. A broken picture stops the job, so the good old ones stay.
export function drawAll(story) {
  const withStill = (name, draw) => [[`${name}.svg`, draw(false)], [`${name}-still.svg`, draw(true)]];
  const pictures = Object.fromEntries([
    ...Object.keys(STAGES).flatMap((shape) => withStill(shape, (still) => drawWake({ ...story, shape, still }))),
    ['play.svg', drawPlay(story)],
    ...MINI_NAMES.flatMap((name) => withStill(name, (still) => drawMini(name, { still }))),
  ]);
  checkPictures(pictures, story.year.days);
  return pictures;
}

export function checkPictures(pictures, days) {
  if (days.length < 365) throw new Error(`A year has at least 365 days, but GitHub sent ${days.length}.`);
  for (const [name, svg] of Object.entries(pictures)) {
    if (/NaN|undefined|Infinity/.test(svg)) throw new Error(`${name} has a broken number.`);
    if (/&(?!#?\w+;)|<(?![a-z/!?])/i.test(svg.replace(/<!\[CDATA\[.*?\]\]>/gs, ''))) throw new Error(`${name} has a bare "&" or "<" in its words.`);
  }
  for (const shape of Object.keys(STAGES)) {
    const squares = pictures[`${shape}.svg`].split('<rect x="-5.5"').length - 1;
    if (squares !== days.length) throw new Error(`${shape}.svg has ${squares} squares for ${days.length} days.`);
  }
}

async function main([login, folder, readmeFile]) {
  if (!login || !folder || !readmeFile || !process.env.GITHUB_TOKEN) {
    throw new Error('Use: GITHUB_TOKEN=... node src/wake.mjs <user> <folder for the pictures> <README file>');
  }
  const story = await fetchYear(login, process.env.GITHUB_TOKEN);
  const pictures = drawAll(story);
  await mkdir(folder, { recursive: true });
  await Promise.all(Object.entries(pictures).map(([name, svg]) => writeFile(join(folder, name), svg)));
  await writeFile(readmeFile, putLiveYomi(await readFile(readmeFile, 'utf8'), login, story));
  const { year, starCount } = story;
  console.log(`${Object.keys(pictures).length} pictures of ${login}: ${year.days.length} days, ${year.total} contributions, ${starCount} stars.`);
}

if (import.meta.main) await main(process.argv.slice(2));
