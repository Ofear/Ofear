// Opens the pictures in real browsers and checks what a visitor sees. The visitor reads French first, and then English.
// Use: npm install --no-save playwright && npx playwright install && npm run test:browsers
import assert from 'node:assert/strict';
import { after, before, describe, test } from 'node:test';
import { chromium, firefox, webkit } from 'playwright';
import { drawLive } from '../src/draw-live.mjs';
import { drawPlay } from '../src/draw-play.mjs';
import { drawWake } from '../src/draw-wake.mjs';
import { AWAKE } from '../src/film-wake.mjs';
import { story } from './story.mjs';

const COMPUTER_WORDS = { win32: 'Windows. Be strong.', darwin: 'Mac. Fancy.', linux: 'Linux. One of us.' }[process.platform];

const browsers = [
  {
    name: 'chromium', engine: chromium, launch: { channel: 'chromium', args: ['--accept-lang=fr-FR,fr,en'] },
    browserWords: 'Chromium, like everybody', languages: ['français', 'English'],
  },
  {
    name: 'firefox', engine: firefox, launch: { firefoxUserPrefs: { 'intl.accept_languages': 'fr-FR,fr,en' } },
    browserWords: 'Firefox. Respect.', languages: ['français', 'English'],
  },
  { name: 'webkit', engine: webkit, launch: {}, page: { locale: 'fr-FR' }, browserWords: 'WebKit. Smooth.', languages: ['français'] },
];

const addressOf = (svg) => `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;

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

function testBrowser({ name, engine, launch, page: pageOptions, browserWords, languages }) {
  let browser;
  before(async () => { browser = await engine.launch(launch); });
  after(() => browser.close());

  async function open(svg, options = {}) {
    const page = await browser.newPage({ viewport: { width: 1200, height: 800 }, ...pageOptions, ...options });
    await page.goto(addressOf(svg));
    return page;
  }
  const facts = (screenWords) => [
    'languages', ...languages, 'screen', screenWords, 'computer', COMPUTER_WORDS, 'browser', browserWords,
    'javascript', 'none. I am a picture.', 'made of', 'Ofir Hadad’s last year',
  ];

  for (const [colorScheme, screenWords] of [['dark', 'dark mode. Good taste.'], ['light', 'light mode. My eyes!']]) {
    test(`${name} says only true things in ${colorScheme} mode`, async () => {
      const page = await open(drawWake({ ...story, still: true }), { colorScheme });
      const seen = await page.evaluate(visibleWords);
      assert.deepEqual(seen.toSorted(), ['Bonjour.', 'Je te vois.', ...facts(screenWords)].toSorted());
    });
  }

  for (const shape of ['wide', 'phone']) {
    test(`${name}: the flying squares and the living body change places without a jump (${shape})`, async () => {
      const page = await open(drawWake({ ...story, shape }));
      for (const second of [AWAKE.from, AWAKE.to]) {
        await page.evaluate(stopAt, second);
        const { flying, living } = await page.evaluate(edges);
        const farthest = Math.max(...flying.map((edge, i) => Math.abs(edge - living[i])));
        assert.ok(farthest < 3, `at second ${second} they are ${farthest.toFixed(1)} px from each other`);
      }
    });
  }

  test(`${name}: the film shows one body and one group of words at a time`, async () => {
    const page = await open(drawWake(story), { colorScheme: 'dark' });
    const moments = [
      [1, '.flying', []],
      [4, '.flying', []],
      [7.8, '.living', ['Bonjour.', 'Je te vois.']],
      [13.5, '.living', ['Bonjour.', 'Je te vois.', ...facts('dark mode. Good taste.')]],
      [17, '.living', ['The 68 brightest days', 'are my eyes and hands.']],
      [20, '.living', ['The other 300 days?', 'My big head.']],
      [23.5, '.living', ['I can feel', 'your mouse, too.', 'Look down.']],
      [27, '.flying', []],
    ];
    for (const [second, body, words] of moments) {
      await page.evaluate(stopAt, second);
      assert.deepEqual(await page.evaluate(bodiesOnStage), [body], `the body at second ${second}`);
      assert.deepEqual((await page.evaluate(visibleWords)).toSorted(), words.toSorted(), `the words at second ${second}`);
    }
  });

  test(`${name}: the live Yomi looks at the mouse, laughs when it is on the face, and feels a press`, async () => {
    const page = await browser.newPage({ viewport: { width: 1000, height: 500 } });
    await page.goto(livePage());
    const look = async () => {
      await page.waitForTimeout(700);
      return page.evaluate(() => {
        const middleOf = (names) => { const boxes = [...document.querySelectorAll(names)].map((part) => part.getBoundingClientRect()); return boxes.reduce((sum, box) => sum + box.left + box.width / 2, 0) / boxes.length; };
        const words = [...document.querySelectorAll('.say')].filter((text) => getComputedStyle(text).display !== 'none' && getComputedStyle(text).opacity === '1').map((text) => text.firstChild.textContent);
        return { eyes: middleOf('.lid'), headHeight: document.querySelector('.me').getBoundingClientRect().height, words };
      });
    };
    const rest = await look();
    await page.mouse.move(800, 60);
    const right = await look();
    await page.mouse.move(5, 200);
    const left = await look();
    assert.ok(right.eyes > rest.eyes + 40 && left.eyes < rest.eyes - 40, `the eyes: ${left.eyes} ${rest.eyes} ${right.eyes}`);
    await page.mouse.move(250, 160);
    const face = await look();
    await page.mouse.down();
    const pressed = await look();
    assert.ok(pressed.headHeight < face.headHeight * 0.92, 'a press makes the head flat');
    assert.deepEqual([rest, right, left, face].map(({ words }) => words), [['Move your mouse.'], ['There you are.'], ['There you are.'], ['That tickles!']]);
  });

  test(`${name}: in the big picture the head follows the mouse and feels a press`, async () => {
    const page = await open(drawPlay(story));
    const pose = async () => {
      await page.waitForTimeout(800);
      return page.evaluate(() => {
        const numberOf = (selector, property) => Number.parseFloat(getComputedStyle(document.querySelector(selector)).getPropertyValue(property));
        const words = ['.calm', '.pressed'].filter((name) => numberOf(name, 'opacity') === 1).join();
        return { yaw: numberOf('#me', '--yaw'), tip: numberOf('#me', '--tip'), smile: numberOf('#me', '--smile'), words };
      });
    };
    await page.mouse.move(1190, 400);
    const right = await pose();
    assert.ok(right.yaw > 30 && Math.abs(right.tip) < 8, `right: ${JSON.stringify(right)}`);
    await page.mouse.move(10, 790);
    const leftDown = await pose();
    assert.ok(leftDown.yaw < -30 && leftDown.tip > 15, `left and down: ${JSON.stringify(leftDown)}`);
    assert.deepEqual([leftDown.smile, leftDown.words], [0, '.calm']);
    await page.mouse.down();
    const pressed = await pose();
    assert.deepEqual([pressed.smile, pressed.words], [1, '.pressed']);
  });
}

// The live Yomi without GitHub around it: its label and its CSS in an empty page.
function livePage() {
  const source = drawLive(story);
  const { themeCSS } = JSON.parse(/%%\{init: (.*)\}%%/.exec(source)[1]);
  const label = /A\["(.*)"\]:::m/.exec(source)[1];
  return `data:text/html;charset=utf-8;base64,${Buffer.from(`<style>body{margin:0}${themeCSS}</style><div class="node m">${label}</div>`).toString('base64')}`;
}

describe(`browsers on ${process.platform}`, { concurrency: true }, () => {
  for (const visitor of browsers) describe(visitor.name, () => testBrowser(visitor));
});
