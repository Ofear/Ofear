// Makes the photos in assets/app. The GitHub phone app often cannot show an SVG, so it gets these.
// They have no name and no numbers, so everybody who copies this project can use them.
// Run: npm install --no-save playwright && npx playwright install chromium && node tools/make-app-pictures.mjs
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import { COLOR_STYLE, GLOW } from '../src/colors.mjs';
import { MINI_NAMES, drawMini } from '../src/draw-minis.mjs';
import { STILL_POSE } from '../src/film-wake.mjs';
import { TOUCH_STILL } from '../src/film-touch.mjs';
import { drawLiving, holdPose, livingStyle } from '../src/living.mjs';
import { squaresOf } from '../src/squares.mjs';
import { STAGES } from '../src/stage.mjs';
import { textTag } from '../src/text.mjs';
import { readAnswer } from '../src/year.mjs';

const { year } = readAnswer(JSON.parse(readFileSync(new URL('../test/fixtures/year.json', import.meta.url))), 'someone');
const stage = { ...STAGES.phone, height: 440, middle: { x: 195, y: 160 } };
const line = (y, size, words, name = '') => textTag(name, 195, y, { size, weight: size > 30 ? 700 : 500, more: 'text-anchor="middle"' }, words);

const card = (pose, words) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 390 440" width="390" height="440">
<style><![CDATA[${COLOR_STYLE}
${livingStyle(stage)}
${holdPose(pose)}]]></style>${GLOW}
<rect width="390" height="440" rx="14" fill="#0d1117"/>
<ellipse cx="195" cy="283" rx="84" ry="8" fill="#010409"/>
${drawLiving(squaresOf(year.days, stage), 0)}
${words}</svg>`;

const pictures = {
  hello: card(STILL_POSE, line(336, 40, 'Hello.') + line(372, 18, 'This app shows me as a photo.', 'soft') + line(398, 18, 'Open this page in a browser:', 'soft') + line(424, 18, 'there I can see you.', 'green')),
  touch: card(TOUCH_STILL, line(350, 40, 'Hey!') + line(388, 18, 'I felt that.', 'soft')),
  ...Object.fromEntries(MINI_NAMES.map((name) => [`sense-${name}`, drawMini(name, { still: true })])),
};

const browser = await chromium.launch({ channel: 'chromium' });
for (const [name, svg] of Object.entries(pictures)) {
  const [width, height] = svg.match(/width="(\d+)" height="(\d+)"/).slice(1).map(Number);
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 2, colorScheme: 'dark' });
  await page.setContent(`<body style="margin:0;background:transparent">${svg}`);
  await page.waitForTimeout(150);
  await page.screenshot({ path: new URL(`../assets/app/${name}.png`, import.meta.url).pathname, omitBackground: true });
  await page.close();
}
await browser.close();
console.log(`${Object.keys(pictures).length} photos in assets/app`);
