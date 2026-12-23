// The live Yomi is a diagram, and the source of a diagram must stand inside the README. This puts it there.
import { createHash } from 'node:crypto';
import { MOST_HAIRS_HERE, drawLive } from '../pictures/draw-live.mjs';

const OLD_YOMI = /<!-- Yomi of [\s\S]*?<!-- end of Yomi -->/;

// A made-up year. If the code draws it in a new way, the code is new.
const SAMPLE_DAYS = Array.from({ length: 371 }, (_, i) => ({ week: Math.floor(i / 7), weekday: i % 7, count: i % 5, level: i % 5 }));

// The first line tells who it is, how much hair it has, from which month its days are, and which code drew it.
// If all of this is the same, nothing is new. So the README changes about once a month and not every day.
function firstLineOf(login, { year, starCount }) {
  const look = createHash('sha1').update(drawLive({ year: { days: SAMPLE_DAYS }, starCount: MOST_HAIRS_HERE })).digest('hex').slice(0, 7);
  return `<!-- Yomi of ${login}, hairs: ${Math.min(starCount, MOST_HAIRS_HERE)}, days until: ${year.days.at(-1).date.slice(0, 7)}, look: ${look} -->`;
}

export function putLiveYomi(readme, login, story) {
  if (!OLD_YOMI.test(readme)) return readme; // the owner took it out
  const firstLine = firstLineOf(login, story);
  if (readme.includes(firstLine)) return readme;
  return readme.replace(OLD_YOMI, () => `${firstLine}\n\`\`\`mermaid\n${drawLive(story)}\`\`\`\n<!-- end of Yomi -->`);
}
