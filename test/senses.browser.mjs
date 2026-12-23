// Opens the pictures in real browsers and checks what a visitor sees. The visitor reads French first, and then English.
// Use: npm install --no-save playwright && npx playwright install && npm run test:browsers
import assert from 'node:assert/strict';
import { after, before, describe, test } from 'node:test';
import { chromium, firefox, webkit } from 'playwright';
import { drawLive } from '../src/draw-live.mjs';
import { drawPlay } from '../src/draw-play.mjs';
import { drawWake } from '../src/draw-wake.mjs';
import { AWAKE } from '../src/film-wake.mjs';
import { FACTS, GOODBYE, LIVE_WORDS } from '../src/words.mjs';
import { story } from './story.mjs';

const COMPUTER_WORDS = FACTS.computer[{ win32: 'windows', darwin: 'mac', linux: 'linux' }[process.platform]];

const browsers = [
  {
    name: 'chromium', engine: chromium, launch: { channel: 'chromium', args: ['--accept-lang=fr-FR,fr,en'] },
    browserWords: FACTS.browser.chrome, languages: ['français', 'English'],
  },
  {
    name: 'firefox', engine: firefox, launch: { firefoxUserPrefs: { 'intl.accept_languages': 'fr-FR,fr,en' } },
    browserWords: FACTS.browser.firefox, languages: ['français', 'English'],
  },
  { name: 'webkit', engine: webkit, launch: {}, page: { locale: 'fr-FR' }, browserWords: FACTS.browser.safari, languages: ['français'] },
];

const addressOf = (svg) => `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;

// The live Yomi without GitHub around it: its label and its CSS in an empty page.
function liveAddress() {
  const source = drawLive(story);
  const { themeCSS } = JSON.parse(/%%\{init: (.*)\}%%/.exec(source)[1]);
  const label = /A\["(.*)"\]:::m/.exec(source)[1];
  return `data:text/html;charset=utf-8;base64,${Buffer.from(`<style>body{margin:0}${themeCSS}</style><div class="node m">${label}</div>`).toString('base64')}`;
}

// Runs in the browser. It asks "what is at this point?" for every word, so it finds only words that a person can see.
// Reading the page is not enough: Firefox keeps every greeting that matches, and paints only the best one.
function visibleWords() {
  const isClear = (part) => !part || (Number(getComputedStyle(part).opacity) > 0.99 && isClear(part.parentElement));
  const isPainted = (part, textNode) => {
    const range = document.createRange();
    range.selectNodeContents(textNode);
    const [box] = range.getClientRects();
    return box && document.elementsFromPoint(box.left + Math.min(4, box.width / 2), box.top + box.height / 2).includes(part);
  };
  return [...document.querySelectorAll('text, tspan')].flatMap((part) => [...part.childNodes]
    .filter((node) => node.nodeType === Node.TEXT_NODE && node.data.trim() && !part.closest('.card') && isClear(part) && isPainted(part, node))
    .map((node) => node.data.trim()));
}

// Runs in the browser. Stops the film at one second.
function stopAt(second) {
  for (const animation of document.getAnimations()) { animation.pause(); animation.currentTime = second * 1000; }
}

// Runs in the browser. Tells the edges of the whole body and of the eyes, for the flying squares and for the living body.
function edges() {
  const edgesOf = (parts) => {
    const boxes = [...parts].map((part) => part.getBoundingClientRect());
    const all = (side) => boxes.map((box) => box[side]);
    return [Math.min(...all('left')), Math.min(...all('top')), Math.max(...all('right')), Math.max(...all('bottom'))];
  };
  const find = (names) => document.querySelectorAll(names);
  const eyes = [...find('.flying rect')].slice(-68, -16); // the last 68 squares are 52 of the eyes and 16 of the hands
  return {
    flying: [...edgesOf(find('.flying rect')), ...edgesOf(eyes)],
    living: [...edgesOf(find('#me .plate path:not(.back), #me [class$="-hand"] path')), ...edgesOf(find('.lid path'))],
  };
}
const bodiesOnStage = () => ['.flying', '.living'].filter((name) => getComputedStyle(document.querySelector(name)).visibility === 'visible');

// Waits until every soft move has ended. A slow computer needs more time than a fast one.
async function movesToEnd(page) {
  await page.waitForTimeout(200);
  await page.evaluate(async () => {
    const moves = document.getAnimations().filter((animation) => animation instanceof CSSTransition);
    await Promise.all(moves.map((move) => move.finished.catch(() => null)));
  });
}

// Runs in the browser. The state of the live Yomi.
function liveState() {
  const styleOf = (part) => getComputedStyle(part);
  const eyes = [...document.querySelectorAll('.lid')].map((part) => part.getBoundingClientRect());
  const middle = (from, size) => eyes.reduce((sum, eye) => sum + eye[from] + eye[size] / 2, 0) / eyes.length;
  const says = [...document.querySelectorAll('.say')].filter((text) => styleOf(text).display !== 'none' && styleOf(text).opacity === '1');
  return {
    says: says.map((text) => text.classList[1]).join(),
    headIsVisible: styleOf(document.querySelector('.column')).opacity === '1',
    headHeight: document.querySelector('.me').getBoundingClientRect().height,
    eyesAreOpen: Math.max(...eyes.map(({ height }) => height)) > 25,
    eyes: { x: middle('left', 'width'), y: middle('top', 'height') },
  };
}

function testBrowser({ name, engine, launch, page: pageOptions, browserWords, languages }) {
  let browser;
  before(async () => { browser = await engine.launch(launch); });
  after(() => browser.close());

  async function open(address, options = {}) {
    const page = await browser.newPage({ viewport: { width: 1200, height: 800 }, ...pageOptions, ...options });
    await page.goto(address);
    // The gates before the words are fonts, and they need a moment.
    await page.evaluate(async () => { document.documentElement.getBoundingClientRect(); await document.fonts.ready; });
    return page;
  }
  const facts = (screenWords) => [
    FACTS.languages.label, ...languages, FACTS.screen.label, screenWords, FACTS.computer.label, COMPUTER_WORDS,
    FACTS.browser.label, browserWords, FACTS.scripts.label, FACTS.scripts.none, FACTS.server.label, FACTS.server.none,
  ];

  for (const colorScheme of ['dark', 'light']) {
    test(`${name} says only true things in ${colorScheme} mode`, async () => {
      const page = await open(addressOf(drawWake({ ...story, still: true })), { colorScheme });
      const seen = await page.evaluate(visibleWords);
      assert.deepEqual(seen.toSorted(), ['Bonjour.', 'Je te vois.', ...facts(FACTS.screen[colorScheme])].toSorted());
    });
  }

  for (const shape of ['wide', 'phone']) {
    test(`${name}: the flying squares and the living body change places without a jump (${shape})`, async () => {
      const page = await open(addressOf(drawWake({ ...story, shape })));
      for (const second of [AWAKE.from, AWAKE.to]) {
        await page.evaluate(stopAt, second);
        const { flying, living } = await page.evaluate(edges);
        const farthest = Math.max(...flying.map((edge, i) => Math.abs(edge - living[i])));
        assert.ok(farthest < 3, `at second ${second} they are ${farthest.toFixed(1)} px from each other`);
      }
    });
  }

  test(`${name}: the film shows one body and one group of words at a time`, async () => {
    const page = await open(addressOf(drawWake(story)), { colorScheme: 'dark' });
    const moments = [
      [1, '.flying', []],
      [4, '.flying', []],
      [7.8, '.living', ['Bonjour.', 'Je te vois.']],
      [13, '.living', ['Bonjour.', 'Je te vois.', ...facts(FACTS.screen.dark)]],
      [17, '.living', GOODBYE],
      [21, '.flying', []],
      [5 * 22.9 + 1, '.flying', []], // after the last time it rests as a graph
    ];
    for (const [second, body, words] of moments) {
      await page.evaluate(stopAt, second);
      assert.deepEqual(await page.evaluate(bodiesOnStage), [body], `the body at second ${second}`);
      assert.deepEqual((await page.evaluate(visibleWords)).toSorted(), words.toSorted(), `the words at second ${second}`);
    }
  });

  test(`${name}: the live Yomi sleeps, wakes up when the mouse comes, laughs on its face, feels a press, and sleeps again`, async () => {
    const page = await open(liveAddress(), { viewport: { width: 1000, height: 500 } });
    const look = async (x, y) => { if (x !== undefined) await page.mouse.move(x, y); await movesToEnd(page); return page.evaluate(liveState); };
    const is = ({ says, headIsVisible, eyesAreOpen }) => ({ says, headIsVisible, eyesAreOpen });
    const asleep = { says: 'sleep', headIsVisible: false, eyesAreOpen: false }, awake = { says: 'awake', headIsVisible: true, eyesAreOpen: true };
    assert.deepEqual(is(await look()), asleep);
    assert.deepEqual(is(await look(800, 160)), awake);
    assert.deepEqual((await page.evaluate(visibleWords)).toSorted(), LIVE_WORDS.awake.toSorted());
    const face = await look(250, 160);
    assert.equal(face.says, 'face');
    await page.mouse.down();
    assert.ok((await look()).headHeight < face.headHeight * 0.92, 'a press makes the head flat');
    await page.mouse.up();
    assert.deepEqual(is(await look(980, 480)), asleep);
  });

  test(`${name}: the live Yomi looks at the mouse in every direction, and laughs only when the mouse is on its face`, async () => {
    const page = await open(liveAddress(), { viewport: { width: 1000, height: 500 } });
    const look = async (x, y) => { await page.mouse.move(x, y); await movesToEnd(page); return page.evaluate(liveState); };
    await look(420, 160);
    const [up, down, left, right] = [await look(420, 10), await look(420, 320), await look(5, 160), await look(800, 160)];
    assert.ok(up.eyes.y < down.eyes.y - 40, `up and down: ${up.eyes.y} ${down.eyes.y}`);
    assert.ok(left.eyes.x < right.eyes.x - 80, `left and right: ${left.eyes.x} ${right.eyes.x}`);
    const overTheHead = [await look(250, 10), await look(250, 160), await look(250, 325)].map(({ says }) => says);
    assert.deepEqual(overTheHead, ['awake', 'face', 'awake'], 'above the head, on the face, under the head');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    assert.equal(await page.evaluate(() => document.getAnimations().length), 0, 'motion is off, but something moves');
  });

  test(`${name}: in the big picture the head follows the mouse and feels a press`, async () => {
    const page = await open(addressOf(drawPlay(story)));
    const pose = async () => {
      await movesToEnd(page);
      return page.evaluate(() => {
        const numberOf = (selector, property) => Number.parseFloat(getComputedStyle(document.querySelector(selector)).getPropertyValue(property));
        const words = ['.calm', '.pressed'].filter((part) => numberOf(part, 'opacity') === 1).join();
        return { yaw: numberOf('#me', '--yaw'), tip: numberOf('#me', '--tip'), open: numberOf('#me', '--open'), smile: numberOf('#me', '--smile'), words };
      });
    };
    await page.mouse.move(1190, 400);
    const right = await pose();
    assert.ok(right.yaw > 30 && Math.abs(right.tip) < 8, `right: ${JSON.stringify(right)}`);
    await page.mouse.move(10, 790);
    const leftDown = await pose();
    assert.ok(leftDown.yaw < -30 && leftDown.tip > 15, `left and down: ${JSON.stringify(leftDown)}`);
    assert.deepEqual([leftDown.open, leftDown.smile, leftDown.words], [1, 0, '.calm']);
    await page.mouse.down();
    const pressed = await pose();
    assert.deepEqual([pressed.smile, pressed.words], [1, '.pressed']);
  });
}

describe(`browsers on ${process.platform}`, { concurrency: true }, () => {
  for (const visitor of browsers) describe(visitor.name, () => testBrowser(visitor));
});
