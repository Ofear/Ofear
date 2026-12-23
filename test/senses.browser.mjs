// Opens the picture in real browsers and reads which words the visitor sees.
// Use: npm install --no-save playwright && npx playwright install && node test/senses.browser.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { chromium, firefox, webkit } from 'playwright';
import { drawWake } from '../src/draw-wake.mjs';
import { readAnswer } from '../src/year.mjs';

const story = readAnswer(JSON.parse(readFileSync(new URL('./fixtures/year.json', import.meta.url))), 'Ofear');
const svg = drawWake({ ...story, still: true });
const computer = { win32: 'Windows', darwin: 'Mac', linux: 'Linux. One of us.' }[process.platform];

const browsers = [
  { name: 'chromium', engine: chromium, launch: { channel: 'chromium' }, words: 'Chrome, or its cousin' },
  { name: 'firefox', engine: firefox, launch: {}, words: 'Firefox. Respect.' },
  { name: 'webkit', engine: webkit, launch: {}, words: 'Safari, or its cousin' },
];

// A word is visible when it has a size and starts inside the picture.
function visibleWords() {
  const { width } = document.documentElement.viewBox.baseVal;
  return [...document.querySelectorAll('text')].flatMap((text) => {
    const parts = [...text.querySelectorAll('tspan')].filter((part) => !part.querySelector('tspan') && part.textContent.trim());
    const words = text.textContent.trim();
    if (text.getClientRects().length === 0 || text.getBBox().width === 0) return [];
    const shown = parts.length > 1 ? parts.filter((part) => getComputedStyle(part).display !== 'none').map((part) => part.textContent.trim()).join(' ') : words;
    const first = [...text.textContent].findIndex((letter) => letter.trim());
    const visible = shown && text.getNumberOfChars() > 0 && [...Array(text.getNumberOfChars()).keys()].some((i) => i >= Math.min(first, text.getNumberOfChars() - 1) && text.getStartPositionOfChar(i).x < width);
    return visible ? [shown] : [];
  });
}

for (const { name, engine, launch, words } of browsers) {
  const browser = await engine.launch(launch);
  for (const colorScheme of ['dark', 'light']) {
    const page = await browser.newPage({ colorScheme });
    await page.goto(`data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`);
    const seen = await page.evaluate(visibleWords);
    console.log(`${process.platform} ${name} ${colorScheme}: ${seen.join(' | ')}`);
    assert.ok(seen.includes(words), `${name} must say "${words}"`);
    assert.ok(seen.includes(computer), `${name} must say "${computer}"`);
    assert.ok(seen.includes(colorScheme === 'dark' ? 'dark mode. Good taste.' : 'light mode. So bright.'));
    assert.equal(seen.filter((word) => ['Windows', 'Mac', 'Linux. One of us.', 'a mystery', 'iPad'].includes(word)).length, 1);
    await page.close();
  }
  await browser.close();
}
console.log('All browsers say the truth.');
