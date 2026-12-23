// Opens the real page on GitHub and checks that it still works. GitHub can change how it draws pictures and diagrams.
// Use: npm install --no-save playwright && npx playwright install && node test/page.browser.mjs <user>
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { after, before, describe, test } from 'node:test';
import { chromium, firefox, webkit } from 'playwright';

// The owner can take the live Yomi out of the README. Then there is nothing to check.
const hasLiveYomi = readFileSync(new URL('../README.md', import.meta.url), 'utf8').includes('<!-- Yomi of');
const user = process.argv[2] ?? process.env.GITHUB_REPOSITORY_OWNER ?? 'Ofear';

function testPage(engine, launch) {
  let browser, page;
  before(async () => {
    browser = await engine.launch(launch);
    page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await page.goto(`https://github.com/${user}`, { waitUntil: 'load' });
  });
  after(() => browser.close());

  test('every picture of the README is there', async () => {
    const pictures = page.locator('.profile-readme article img');
    assert.ok(await pictures.count() > 0, 'the README has no pictures');
    for (const picture of await pictures.all()) await picture.scrollIntoViewIfNeeded();
    const missing = await pictures.evaluateAll((all) => all.filter((picture) => picture.naturalWidth === 0).map((picture) => picture.currentSrc || picture.src));
    assert.deepEqual(missing, []);
  });

  test('the live Yomi wakes up and looks at the mouse', { skip: !hasLiveYomi }, async () => {
    const diagram = await page.waitForSelector('.profile-readme iframe[src*="mermaid"]');
    await diagram.scrollIntoViewIfNeeded();
    const frame = await diagram.contentFrame();
    await frame.waitForSelector('.me');
    await page.waitForTimeout(2000); // the diagram gets its final size a moment after it is drawn
    const eyesWithMouseAt = async (share) => {
      const box = await diagram.boundingBox();
      await page.mouse.move(box.x + box.width * share, box.y + box.height / 4, { steps: 3 });
      await page.waitForTimeout(800);
      return frame.evaluate(() => document.querySelector('.lid').getBoundingClientRect().left);
    };
    const left = await eyesWithMouseAt(0.02), right = await eyesWithMouseAt(0.7);
    assert.ok(right > left + 40, `the eyes are at ${left} and at ${right}`);
  });
}

// A project can get a new name, or become private.
function testLinks() {
  test('every GitHub link in the README opens a page', async () => {
    const readme = readFileSync(new URL('../README.md', import.meta.url), 'utf8');
    const links = new Set([...readme.matchAll(/https:\/\/github\.com\/[\w./-]+/g)].map(([link]) => link));
    const answers = await Promise.all([...links].map(async (link) => ({ link, status: (await fetch(link)).status })));
    assert.deepEqual(answers.filter(({ status }) => status !== 200), []);
  });
}

// The browsers work at the same time, but the checks of one browser share a page, so they go one after the other.
const inOrder = { concurrency: false };
describe(`the page of ${user}`, { concurrency: true, timeout: 90_000 }, () => {
  testLinks();
  describe('chromium', inOrder, () => testPage(chromium, { channel: 'chromium' }));
  describe('firefox', inOrder, () => testPage(firefox));
  describe('webkit', inOrder, () => testPage(webkit));
});
