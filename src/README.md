# How Yomi works

One command reads a year from GitHub and draws everything. It needs Node 24 and no packages.

```bash
GITHUB_TOKEN=... node src/wake.mjs <user> pictures README.md
```

It writes the pictures into the folder `pictures`, and it puts the live Yomi into the README.

| Place | What is inside |
| --- | --- |
| [`words.mjs`](words.mjs) | Everything that Yomi says. Change the words here. |
| [`senses.mjs`](senses.mjs) | How a picture with no JavaScript knows the computer, the browser, the theme and the language. |
| [`robot/`](robot) | From days to a head: which day goes where, the colors, the hair, and the CSS that turns it. |
| [`film/`](film) | The story of the film: what happens when, the flight of the squares, and the sizes for computers and phones. |
| [`pictures/`](pictures) | Draws the files: the film, the live Yomi, the big picture and the five small robots. |
| [`github/`](github) | Reads the year, and puts the live Yomi into the README. |

## Three tricks to look at

- **The gates** in `senses.mjs`. A font that only one system has decides how wide a space is. A very wide space pushes the wrong word out of the picture.
- **The plates** in `robot/living.mjs`. Every square of the head is a flat plate. Two numbers turn the whole head: `--yaw` to the side and `--tip` up and down. CSS does the math.
- **The cells** in `pictures/draw-live.mjs`. The live Yomi is a Mermaid diagram with its own CSS. 330 invisible cells lie over it, and `:has(:hover)` tells the CSS which one is under the mouse.

## Tests

```bash
npm test                    # quick tests, no packages
npm install --no-save playwright && npx playwright install
npm run test:browsers       # reads the real pictures in Chrome, Firefox and WebKit
```
