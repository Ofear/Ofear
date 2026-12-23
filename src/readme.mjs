// The live Yomi is a diagram, and the source of a diagram must stand inside the README. This puts it there.
import { createHash } from 'node:crypto';
import { MOST_HAIRS_HERE, drawLive } from './draw-live.mjs';

const OLD_YOMI = /<!-- Yomi of [\s\S]*?<!-- end of Yomi -->/;

// The first line tells who it is, how much hair it has, and which code drew it. If all three are the same, nothing is new.
function firstLineOf(login, starCount, source) {
  const style = /%%\{init: .*\}%%/.exec(source)[0];
  const look = createHash('sha1').update(style).digest('hex').slice(0, 7);
  return `<!-- Yomi of ${login}, hairs: ${Math.min(starCount, MOST_HAIRS_HERE)}, look: ${look} -->`;
}

export function putLiveYomi(readme, login, story) {
  if (!OLD_YOMI.test(readme)) return readme; // the owner took it out
  const source = drawLive(story);
  const firstLine = firstLineOf(login, story.starCount, source);
  if (readme.includes(firstLine)) return readme;
  return readme.replace(OLD_YOMI, () => `${firstLine}\n\`\`\`mermaid\n${source}\`\`\`\n<!-- end of Yomi -->`);
}
