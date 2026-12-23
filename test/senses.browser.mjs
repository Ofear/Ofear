// Opens the pictures in real browsers and checks what a visitor sees. The visitor reads French first, and then English.
// Use: npm install --no-save playwright && npx playwright install && npm run test:browsers
import assert from 'node:assert/strict';
import { after, before, describe, test } from 'node:test';
import { chromium, firefox, webkit } from 'playwright';
import { drawLive } from '../src/pictures/draw-live.mjs';
import { drawPlay } from '../src/pictures/draw-play.mjs';
import { drawWake } from '../src/pictures/draw-wake.mjs';
import { AWAKE, REST_AT, WORDS } from '../src/film/film-wake.mjs';
import { FACTS, GOODBYE, LIVE_WORDS } from '../src/words.mjs';
import { story } from './story.mjs';

const COMPUTER_WORDS = FACTS.computer[{ win32: 'windows', darwin: 'mac', linux: 'linux' }[process.platform]];

const browsers = [
  {
    name: 'chromium', engine: chromium, launch: { channel: 'chromium', args: ['--accept-lang=fr-FR,fr,en'] },
    browserWords: FACTS.browser.chrome, screenWords: FACTS.screen, languages: ['français', 'English'],
  },
  {
    name: 'firefox', engine: firefox, launch: { firefoxUserPrefs: { 'intl.accept_languages': 'fr-FR,fr,en' } },
    browserWords: FACTS.browser.firefox, screenWords: FACTS.screen, languages: ['français', 'English'],
  },
  {
    name: 'webkit', engine: webkit, launch: {}, page: { locale: 'fr-FR' }, browserWords: FACTS.browser.safari,
    screenWords: { dark: FACTS.screen.dark, light: FACTS.screen.safari }, languages: ['français'],
  },
];

const addressOf = (svg) => `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;

// The live Yomi with some hair and without GitHub around it: its label and its CSS in an empty page.
function liveAddress() {
  const source = drawLive({ ...story, starCount: 7 });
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

// Runs in the browser. How well can people read the words on a dark or light page of GitHub? 21 is the best, 1 is not visible.
function contrastOfWords(colorScheme) {
  const lightOf = (color) => {
    const [red, green, blue] = color.match(/\d+/g).map((part) => (part / 255 <= 0.03928 ? part / 255 / 12.92 : ((part / 255 + 0.055) / 1.055) ** 2.4));
    return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
  };
  const screen = getComputedStyle(document.querySelector('.screen'));
  const page = screen.display === 'none' ? { dark: 'rgb(13, 17, 23)', light: 'rgb(255, 255, 255)' }[colorScheme] : screen.fill;
  const [more, less] = [lightOf(getComputedStyle(document.querySelector('.hello')).fill), lightOf(page)].toSorted((a, b) => b - a);
  return (more + 0.05) / (less + 0.05);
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

// Runs in the browser. What the creature in the film does with its eyes and hands.
function filmState() {
  const boxOf = (part) => part.getBoundingClientRect();
  return {
    bigSquares: [...document.querySelectorAll('.flying rect')].filter((square) => boxOf(square).width > 20).length,
    eyeHeight: boxOf(document.querySelector('.lid')).height,
    handY: boxOf(document.querySelector('.left-hand')).top,
  };
}

// Waits until every soft move has ended. A slow computer needs more time than a fast one.
async function movesToEnd(page) {
  await page.waitForTimeout(200);
  await page.evaluate(async () => {
    const moves = document.getAnimations().filter((animation) => animation instanceof CSSTransition);
    await Promise.all(moves.map((move) => move.finished.catch(() => null)));
  });
}

// Runs in the browser. It starts to count when the mouse leaves. A slow computer cannot change the result.
function countUntilTheHeadIsDark() {
  const head = document.querySelector('.head');
  window.secondsAwake = new Promise((done) => {
    document.querySelector('.st').addEventListener('mouseleave', ({ timeStamp }) => {
      const look = (now) => (Number(getComputedStyle(head).opacity) < 0.9 ? done((now - timeStamp) / 1000) : requestAnimationFrame(look));
      requestAnimationFrame(look);
    }, { once: true });
  });
}

// Runs in the browser. The state of the live Yomi.
function liveState() {
  const styleOf = (part) => getComputedStyle(part);
  const eyes = [...document.querySelectorAll('.lid')].map((part) => part.getBoundingClientRect());
  const middle = (from, size) => eyes.reduce((sum, eye) => sum + eye[from] + eye[size] / 2, 0) / eyes.length;
  const says = [...document.querySelectorAll('.say')].filter((text) => styleOf(text).display !== 'none' && styleOf(text).opacity === '1');
  const isVisible = (name) => styleOf(document.querySelector(name)).opacity === '1';
  const rightEnd = (name) => Math.max(...[...document.querySelectorAll(name)].map((part) => part.getBoundingClientRect().right));
  const { m41: lookX, m42: lookY } = new DOMMatrix(styleOf(document.querySelector('.look')).transform); // the eyes move inside the head too
  return {
    mood: {
      says: says.map((text) => [...text.classList].at(-1)).join(), headIsVisible: Number(styleOf(document.querySelector('.head')).opacity) > 0.2, headIsBright: isVisible('.head'), hairIsVisible: isVisible('.hair'),
      snores: isVisible('.snore'), eyesAreOpen: Math.max(...eyes.map(({ height }) => height)) > 25,
      smiles: styleOf(document.querySelector('.me')).getPropertyValue('--smile').trim() === '1',
    },
    headHeight: document.querySelector('.me').getBoundingClientRect().height,
    eyes: { x: middle('left', 'width'), y: middle('top', 'height'), lookX, lookY },
    handY: document.querySelector('.left-hand').getBoundingClientRect().top,
    farEyeIsInside: rightEnd('.lid') < rightEnd('.column') + 1,
  };
}

function testBrowser({ name, engine, launch, page: pageOptions, browserWords, screenWords, languages }) {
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
  const facts = (colorScheme) => [
    FACTS.languages.label, ...languages, FACTS.screen.label, screenWords[colorScheme], FACTS.computer.label, COMPUTER_WORDS,
    FACTS.browser.label, browserWords, FACTS.scripts.label, FACTS.scripts.none, FACTS.server.label, FACTS.server.none,
  ];

  for (const colorScheme of ['dark', 'light']) {
    test(`${name} says only true things in ${colorScheme} mode`, async () => {
      const page = await open(addressOf(drawWake({ ...story, still: true })), { colorScheme });
      const seen = await page.evaluate(visibleWords);
      assert.deepEqual(seen.toSorted(), ['Bonjour.', 'Je te vois.', ...facts(colorScheme)].toSorted());
      assert.ok(await page.evaluate(contrastOfWords, colorScheme) > 7, 'the words are hard to read on this page');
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
      [WORDS.hello[1] - 1, '.living', ['Bonjour.', 'Je te vois.', ...facts('dark')]],
      [WORDS.goodbye[1] - 1, '.living', GOODBYE],
      [AWAKE.to + 1, '.flying', []],
      [9999, '.living', ['Bonjour.', 'Je te vois.', ...facts('dark')]], // after the last time it rests, and it is awake
    ];
    for (const [second, body, words] of moments) {
      await page.evaluate(stopAt, second);
      assert.deepEqual(await page.evaluate(bodiesOnStage), [body], `the body at second ${second}`);
      assert.deepEqual((await page.evaluate(visibleWords)).toSorted(), words.toSorted(), `the words at second ${second}`);
    }
    const stateAt = async (second) => { await page.evaluate(stopAt, second); return page.evaluate(filmState); };
    assert.equal((await stateAt(2.2)).bigSquares, 2, 'first only two eyes come out');
    const [atRest, sleepy] = [await stateAt(REST_AT), await stateAt(WORDS.goodbye[1] - 1.5)];
    assert.ok(atRest.eyeHeight > 38 && sleepy.eyeHeight < 30, `first awake, then sleepy: ${atRest.eyeHeight} ${sleepy.eyeHeight}`);
    assert.ok(sleepy.handY > atRest.handY + 40, 'at the end the hands point down at the live Yomi');
  });

  test(`${name}: the live Yomi sleeps, wakes up when the mouse comes, laughs on its face, feels a press, and sleeps again`, async () => {
    const page = await open(liveAddress(), { viewport: { width: 1000, height: 500 } });
    const look = async (x, y) => { if (x !== undefined) await page.mouse.move(x, y); await movesToEnd(page); return page.evaluate(liveState); };
    const asleep = { says: 'sleep', headIsVisible: true, headIsBright: false, hairIsVisible: false, snores: true, eyesAreOpen: false, smiles: false };
    const awake = { says: 'awake', headIsVisible: true, headIsBright: true, hairIsVisible: true, snores: false, eyesAreOpen: true, smiles: false };
    assert.deepEqual((await look()).mood, asleep);
    await page.waitForFunction(() => [...document.querySelectorAll('.z')].some((z) => Number(getComputedStyle(z).opacity) > 0.5), null, { timeout: 20_000 });
    assert.deepEqual((await page.evaluate(visibleWords)).filter((word) => word !== 'z').toSorted(), LIVE_WORDS.sleep.toSorted());
    assert.deepEqual((await look(800, 160)).mood, awake);
    assert.deepEqual((await page.evaluate(visibleWords)).toSorted(), LIVE_WORDS.awake.toSorted());
    const face = await look(214, 160);
    assert.equal(face.mood.says, 'face');
    assert.ok(face.mood.smiles);
    await page.mouse.down();
    assert.ok((await look()).headHeight < face.headHeight * 0.92, 'a press makes the head flat');
    await page.mouse.up();
    await look(800, 160);
    await page.evaluate(countUntilTheHeadIsDark);
    await page.mouse.move(980, 480);
    assert.ok(await page.evaluate(() => window.secondsAwake) > 2, 'it waits a moment before it falls asleep');
    assert.deepEqual((await look()).mood, asleep);

    // A finger jumps: it is away for a moment, and then it is at another place. The old words must be gone at once.
    await look(800, 160);
    for (const [x, words] of [[214, LIVE_WORDS.face], [800, LIVE_WORDS.awake]]) {
      await page.mouse.move(980, 480);
      await page.waitForTimeout(100);
      await page.mouse.move(x, 160);
      await page.waitForTimeout(400);
      assert.deepEqual((await page.evaluate(visibleWords)).toSorted(), words.toSorted());
    }
  });

  test(`${name}: the live Yomi looks at the mouse in every direction, and laughs only when the mouse is on its face`, async () => {
    const page = await open(liveAddress(), { viewport: { width: 1000, height: 500 } });
    const look = async (x, y) => { await page.mouse.move(x, y); await movesToEnd(page); return page.evaluate(liveState); };
    await look(400, 160);
    const [up, down, left, right] = [await look(400, 10), await look(400, 320), await look(5, 160), await look(800, 160)];
    assert.ok(up.eyes.y < down.eyes.y - 40, `up and down: ${up.eyes.y} ${down.eyes.y}`);
    assert.ok(left.eyes.x < right.eyes.x - 80, `left and right: ${left.eyes.x} ${right.eyes.x}`);
    assert.ok(up.eyes.lookY < -4 && down.eyes.lookY > 4 && left.eyes.lookX < -4 && right.eyes.lookX > 4, 'the eyes look away from the mouse');
    assert.ok(up.handY < down.handY - 40, 'the hands follow the mouse up and down');
    for (const y of [10, 160, 320]) assert.ok((await look(840, y)).farEyeIsInside, 'the far eye goes over the edge of the head');
    const overTheHead = [await look(214, 10), await look(214, 160), await look(305, 230), await look(214, 325), await look(370, 160)].map(({ mood }) => mood.says);
    assert.deepEqual(overTheHead, ['awake', 'face', 'face', 'awake', 'awake'], 'above the head, on the face, at the edge of the face, under the head, next to the head');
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

// Many pages at once hang on Windows (they all wait for the fonts) and on a Mac. So there one test goes after the other.
const atTheSameTime = process.platform === 'linux';
describe(`browsers on ${process.platform}`, { concurrency: atTheSameTime, timeout: 600_000 }, () => {
  for (const visitor of browsers) describe(visitor.name, { concurrency: atTheSameTime }, () => testBrowser(visitor));
});
