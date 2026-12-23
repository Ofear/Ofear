// The flight: every square leaves the graph, turns around the body like a storm, and finds its place.
// The 3D math of one square is here too, because a square must land exactly where the body will be.
import { TILE, eyePatch, radians } from './body.mjs';
import { FILM_SECONDS, LEAVE, POSE_AT_LANDING, POSE_AT_SLEEP, RETURN } from './acting.mjs';

const between = (from, to, share) => from + (to - from) * share;
const limit = (value, low, high) => Math.min(high, Math.max(low, value));

// The same number for the same square every night. The picture changes only when the data changes.
export const scatter = (n) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };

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

function faceShape({ part, side, dx, dy, half }, pose) {
  const { point, right, down } = eyePatch(side);
  const open = part === 'eye' ? pose.open : 1;
  return [
    ...rotate(point.map((value, i) => value + right[i] * dx + down[i] * dy * open), pose),
    ...rotate(right.map((value) => value * half), pose),
    ...rotate(down.map((value) => value * half * open), pose),
  ];
}

function handShape({ side, dx, dy, half }, pose) {
  return [side * pose.handX + dx, pose.handY + dy, half, 0, 0, half];
}

const shapeOf = { head: headShape, eye: faceShape, cheek: faceShape, hand: handShape };

function squareInFlight({ place, home, delay, spin, push }, share, pose, stage) {
  const body = shapeOf[place.part](place, pose).map((value, i) => value * stage.zoom * (i % 2 ? pose.stretch : 2 - pose.stretch));
  const half = stage.tile / 2;
  const graph = [home.x - stage.middle.x, home.y - stage.middle.y, half, 0, 0, half];
  const [x, y, a, b, c, d] = graph.map((value, i) => between(value, body[i], share));
  const storm = Math.sin(share * Math.PI), cos = Math.cos(storm * spin), sin = Math.sin(storm * spin);
  return [
    stage.middle.x + x * cos - y * sin + storm * push.x, stage.middle.y + x * sin + y * cos + storm * push.y,
    a * cos - b * sin, a * sin + b * cos, c * cos - d * sin, c * sin + d * cos,
  ];
}

// The moments of the film that are stored in the picture. Between two moments the browser moves the points itself.
function momentsOf({ from, seconds, spread }, count) {
  return Array.from({ length: count + 1 }, (_, i) => from + ((seconds + spread) * i) / count);
}
const leaveMoments = momentsOf(LEAVE, 24);
const returnMoments = momentsOf(RETURN, 20);
export const flightMoments = [0, ...leaveMoments, ...returnMoments, FILM_SECONDS];

export function squaresAt(squares, second, stage) {
  const isLeaving = second < RETURN.from - 1;
  const { from, seconds, spread } = isLeaving ? LEAVE : RETURN;
  return squares.map((square) => {
    const time = limit((second - from - square.delay * spread) / seconds, 0, 1);
    return isLeaving ? squareInFlight(square, takeOff(time), POSE_AT_LANDING, stage) : squareInFlight(square, 1 - goHome(time), POSE_AT_SLEEP, stage);
  });
}

// How round the corners are: round in the graph, sharper in the body.
export function cornerAt(second, stage) {
  const inGraph = (3.6 * stage.tile) / TILE, inBody = 1.6;
  if (second < RETURN.from - 1) return between(inGraph, inBody, limit((second - LEAVE.from - 0.6) / LEAVE.seconds, 0, 1));
  return between(inBody, inGraph, limit((second - RETURN.from - 0.5) / RETURN.seconds, 0, 1));
}
