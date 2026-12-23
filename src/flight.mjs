// The flight: every square leaves the graph, turns around the body like a storm, and finds its place.
// The 3D math of one square is here too, because a square must land exactly where the body will be.
import { TILE, eyePatch, radians } from './body.mjs';
import { EYES_WAKE, FILM_SECONDS, LEAVE, POSE_AT_LANDING, POSE_AT_SLEEP, RETURN } from './film-wake.mjs';
import { short } from './text.mjs';

const HALF = TILE / 2;
const between = (from, to, share) => from + (to - from) * share;
const limit = (value, low, high) => Math.min(high, Math.max(low, value));

// A CSS-like easing curve. It gives the share of the way (0 to 1) for a share of the time (0 to 1).
function bezier(x1, y1, x2, y2) {
  const curve = (a, b, t) => 3 * a * t * (1 - t) ** 2 + 3 * b * t * t * (1 - t) + t ** 3;
  return (time) => {
    if (time <= 0 || time >= 1) return limit(time, 0, 1);
    let low = 0, high = 1;
    for (let i = 0; i < 24; i++) { const middle = (low + high) / 2; if (curve(x1, x2, middle) < time) low = middle; else high = middle; }
    return curve(y1, y2, low);
  };
}
const takeOff = bezier(0.5, 0, 0.2, 1);
const goHome = bezier(0.55, 0, 0.25, 1);
const jumpUp = bezier(0.3, 0.1, 0.35, 1);

function rotate([x, y, z], pose) {
  const yaw = radians(pose.yaw), tip = radians(pose.tip);
  const turnedX = x * Math.cos(yaw) + z * Math.sin(yaw);
  const turnedZ = z * Math.cos(yaw) - x * Math.sin(yaw);
  return [turnedX, y * Math.cos(tip) + turnedZ * Math.sin(tip)];
}

// Every shape is [x, y, rightX, rightY, downX, downY]: the middle of the square and its two half edges.
function headShape({ plate, y, halfWidth, halfHeight }, pose) {
  const angle = radians(plate.angle), sin = Math.sin(angle), cos = Math.cos(angle);
  const out = plate.start + plate.slope * y;
  return [
    ...rotate([out * sin, y, out * cos], pose),
    ...rotate([(cos + plate.bend * sin) * halfWidth, 0, (plate.bend * cos - sin) * halfWidth], pose),
    ...rotate([plate.slope * sin * halfHeight, halfHeight, plate.slope * cos * halfHeight], pose),
  ];
}

function eyeShape({ side, dx, dy, half }, pose) {
  const { point, right, down } = eyePatch(side);
  return [
    ...rotate(point.map((value, i) => value + right[i] * dx + down[i] * dy * pose.open), pose),
    ...rotate(right.map((value) => value * half), pose),
    ...rotate(down.map((value) => value * half * pose.open), pose),
  ];
}

const handShape = ({ side, dx, dy, half }, pose) => [side * pose.handX + dx, pose.handY + dy, half, 0, 0, half];

const shapeOf = { head: headShape, eye: eyeShape, hand: handShape };

function shapeInBody(place, pose, stage) {
  const shape = shapeOf[place.part](place, pose).map((value, i) => value * stage.zoom * (i % 2 ? pose.stretch : 2 - pose.stretch));
  return [stage.middle.x + shape[0], stage.middle.y + shape[1], ...shape.slice(2)];
}
const shapeInGraph = ({ home }, stage) => [home.x, home.y, stage.tile / 2, 0, 0, stage.tile / 2];

// share 0 = in the graph, share 1 = in the body. In between the square turns around the body.
function shapeInStorm(square, share, body, stage) {
  const { middle } = stage;
  const [x, y, a, b, c, d] = shapeInGraph(square, stage).map((value, i) => between(value, body[i], share));
  const storm = Math.sin(share * Math.PI), cos = Math.cos(storm * square.spin), sin = Math.sin(storm * square.spin);
  return [
    middle.x + (x - middle.x) * cos - (y - middle.y) * sin + storm * square.push.x,
    middle.y + (x - middle.x) * sin + (y - middle.y) * cos + storm * square.push.y,
    a * cos - b * sin, a * sin + b * cos, c * cos - d * sin, c * sin + d * cos,
  ];
}

const inSteps = (count, build) => Array.from({ length: count + 1 }, (_, i) => build(i / count));

function goHomeKeys(square, stage) {
  const body = shapeInBody(square.place, POSE_AT_SLEEP, stage);
  const start = RETURN.from + square.delay * RETURN.spread;
  return inSteps(10, (time) => [start + time * RETURN.seconds, shapeInStorm(square, 1 - goHome(time), body, stage)]);
}

function leaveKeys(square, stage) {
  const body = shapeInBody(square.place, POSE_AT_LANDING, stage);
  const start = LEAVE.from + square.delay * LEAVE.spread;
  return [[0, shapeInGraph(square, stage)], ...inSteps(12, (time) => [start + time * LEAVE.seconds, shapeInStorm(square, takeOff(time), body, stage)])];
}

// A real blink: it shuts fast and opens slower. Each pair is [seconds after the start, height].
const BLINK = [[0, 1], [0.035, 0.85], [0.07, 0.55], [0.1, 0.1], [0.14, 0.08], [0.17, 0.2], [0.22, 0.75], [0.3, 1]];

// The two eye squares have their own story: blink, look around, jump into the dark, wait, rise to the face, and close.
function eyeStoryKeys(square, stage) {
  const { firstBlink, bothBlink, lookAround, jump, wait, blinkInTheDark, close } = EYES_WAKE;
  const { x: homeX, y: homeY } = square.home;
  const half = stage.tile / 2, big = 12.5 * stage.zoom;
  const box = (x, y, wide, tall = wide) => [x, y, wide, 0, 0, tall];
  const blinkAt = (second, x, y, size) => BLINK.map(([after, height]) => [second + after, box(x, y, size * (1.25 - 0.25 * height), size * height)]);
  const body = shapeInBody(square.place, POSE_AT_LANDING, stage);
  const [darkX, faceY] = shapeInBody(square.place, { ...POSE_AT_LANDING, tip: 0 }, stage);
  const darkY = stage.eyesWaitAt;
  const flying = inSteps(8, (time) => {
    const share = jumpUp(time), size = between(half, big, time ** 2);
    return [jump + 0.14 + time * (wait - jump - 0.14), box(between(homeX, darkX, share), between(homeY, darkY, share) - Math.sin(time * Math.PI) * 26, size)];
  });
  const rising = inSteps(6, (time) => [blinkInTheDark + 0.5 + time * 0.9, box(darkX, between(darkY, faceY, takeOff(time)), big)]);
  return [
    [0, box(homeX, homeY, half)],
    ...(square.wakesFirst ? blinkAt(firstBlink, homeX, homeY, half) : []),
    ...blinkAt(bothBlink, homeX, homeY, half),
    [lookAround, box(homeX, homeY, half)], [lookAround + 0.09, box(homeX - 4, homeY, half, half * 0.9)], [lookAround + 0.26, box(homeX - 4, homeY, half)],
    [lookAround + 0.36, box(homeX + 4, homeY, half, half * 0.9)], [lookAround + 0.54, box(homeX + 4, homeY, half)],
    [jump, box(homeX, homeY, half)], [jump + 0.12, box(homeX, homeY + 2, half * 1.3, half * 0.6)],
    ...flying,
    [wait + 0.08, box(darkX, darkY, big * 1.16)], [wait + 0.18, box(darkX, darkY, big * 0.95)], [wait + 0.27, box(darkX, darkY, big)],
    ...blinkAt(blinkInTheDark, darkX, darkY, big),
    ...rising,
    [close, box(darkX, faceY, big)], [close + 0.18, [body[0], body[1], big * 1.3, 0, 0, big * 0.12]], [close + 0.6, body],
  ];
}

// All moments of one square, from second 0 to the end of the film.
function keysOfSquare(square, stage) {
  const leave = square.isEyeStart ? eyeStoryKeys(square, stage) : leaveKeys(square, stage);
  return [...leave, ...goHomeKeys(square, stage), [FILM_SECONDS, shapeInGraph(square, stage)]];
}

const matrixOf = ([x, y, ...halves]) => `matrix(${halves.map((value) => short(value / HALF, 2)).join(',')},${short(x)},${short(y)})`;

export function drawFlight(squares, stage, { percent }) {
  const rules = squares.map((square, i) => {
    const steps = keysOfSquare(square, stage).map(([second, shape]) => `${percent(second)}{transform:${matrixOf(shape)}}`);
    return `@keyframes s${i}{${steps.join('')}}`;
  });
  const rects = squares.map(({ home, colorName }, i) => '<rect x="-5.5" y="-5.5" width="11" height="11" rx="1.8"'
    + ` transform="translate(${short(home.x)} ${short(home.y)})" style="animation-name:s${i},${colorName}"/>`);
  return { style: rules.join('\n'), svg: `<g class="flying">${rects.join('\n')}</g>` };
}
