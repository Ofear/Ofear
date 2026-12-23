// Turns a year of days into a body. Every day is one square, and every square gets one place.
// Green days become the eyes, then the hands, then the cheeks. Quiet days become the head.

export const TILE = 11;

const HEAD = { halfWidth: 122, halfHeight: 100, depth: 96, roundness: 2.7 };
const GRID = { columns: 23, rows: 19, sideAngle: 80, topAngle: 68 };
const BANDS = [-0.66, -0.3, 0.3, 0.66];

const EYE_ROWS = ['.###.', '#####', '#####', '#####', '#####', '.###.'];
const HAND_ROWS = ['.##', '###', '###'];
const CHEEK_ROWS = ['##'];
const EYE_STEP = 9.8, EYE_HALF = 4.65;
const HAND_STEP = 10.5, HAND_HALF = 4.95;
export const EYE_TOP = ((EYE_ROWS.length - 1) / 2) * EYE_STEP;
const EYE_HALF_WIDTH = ((EYE_ROWS[0].length - 1) / 2) * EYE_STEP;

export const radians = (degrees) => (degrees * Math.PI) / 180;
const minus = (a, b) => a.map((value, i) => value - b[i]);
const unit = (v) => { const length = Math.hypot(...v); return v.map((value) => value / length); };

// A point on the skin of the head. Both angles are 0 at the nose.
function pointOnHead(sideAngle, topAngle, lift = 1) {
  const [x, y, z] = unit([Math.tan(radians(sideAngle)), Math.tan(radians(topAngle)), 1]);
  const n = HEAD.roundness;
  const size = (Math.abs(x / HEAD.halfWidth) ** n + Math.abs(y / HEAD.halfHeight) ** n + Math.abs(z / HEAD.depth) ** n) ** (-1 / n);
  return [x, y, z].map((value) => value * size * lift);
}

// A flat patch that lies on the head: its middle point, and its two directions.
export function patchOnHead(sideAngle, topAngle, lift) {
  const step = 0.5;
  return {
    point: pointOnHead(sideAngle, topAngle, lift),
    right: unit(minus(pointOnHead(sideAngle + step, topAngle), pointOnHead(sideAngle - step, topAngle))),
    down: unit(minus(pointOnHead(sideAngle, topAngle + step), pointOnHead(sideAngle, topAngle - step))),
  };
}
export const eyePatch = (side) => patchOnHead(side * 27, -3, 1.04);

function cellsOf(rows) {
  const cells = [];
  rows.forEach((row, r) => [...row].forEach((mark, c) => {
    if (mark === '#') cells.push({ column: c, dx: c - (row.length - 1) / 2, dy: r - (rows.length - 1) / 2 });
  }));
  return cells.sort((a, b) => Math.hypot(a.dx, a.dy) - Math.hypot(b.dx, b.dy));
}

// Left, right, left, right: both sides fill at the same speed.
const inPairs = (cells, build) => cells.flatMap((cell) => [build(cell, -1), build(cell, 1)]);

// A smile lifts the lower edge of the eye, and most of all in the middle.
const smileLift = (dx) => 0.34 + 0.44 * (1 - (dx / EYE_HALF_WIDTH) ** 2);
const eyePlaces = () => inPairs(cellsOf(EYE_ROWS), ({ column, dx, dy }, side) => ({ part: 'eye', side, half: EYE_HALF, column, dx: dx * EYE_STEP, dy: dy * EYE_STEP, lift: smileLift(dx * EYE_STEP) }));
const handPlaces = () => inPairs(cellsOf(HAND_ROWS), ({ dx, dy }, side) => ({ part: 'hand', side, half: HAND_HALF, dx: dx * HAND_STEP * side, dy: dy * HAND_STEP }));
const cheekPlaces = () => inPairs(cellsOf(CHEEK_ROWS), ({ dx, dy }, side) => ({ part: 'cheek', side, half: EYE_HALF, dx: dx * EYE_STEP + side * 6, dy: 46 + dy * EYE_STEP }));

// The best straight line through points [x, y].
function fitLine(points) {
  const mean = (list) => list.reduce((sum, value) => sum + value, 0) / list.length;
  const middleX = mean(points.map(([x]) => x)), middleY = mean(points.map(([, y]) => y));
  const slope = points.reduce((sum, [x, y]) => sum + (x - middleX) * (y - middleY), 0) / points.reduce((sum, [x]) => sum + (x - middleX) ** 2, 0);
  return { slope, start: middleY - slope * middleX };
}

// The head is made of columns, and every column of up to five flat plates. Only plates move, so the browser has little work.
// "out" is how far the plate is from the middle line of the head: out = start + slope * y + bend * x.
function buildPlate(column, angle, cells) {
  const tiles = cells.map((cell) => {
    const { point: [x, y, z], down } = patchOnHead(angle, cell.t * GRID.topAngle, 1);
    const downOut = down[0] * Math.sin(radians(angle)) + down[2] * Math.cos(radians(angle));
    return { cell, y, halfHeight: down[1] * (TILE / 2), out: Math.hypot(x, z), halfOut: downOut * (TILE / 2) };
  });
  const { slope, start } = fitLine(tiles.flatMap(({ y, halfHeight, out, halfOut }) => [[y - halfHeight, out - halfOut], [y + halfHeight, out + halfOut]]));
  const middleRow = tiles[Math.floor(tiles.length / 2)].cell.t * GRID.topAngle;
  const outAt = (side) => { const [x, , z] = pointOnHead(side, middleRow); return Math.hypot(x, z); };
  const bend = (outAt(angle + 1) - outAt(angle - 1)) / (2 * radians(1) * outAt(angle));
  const halfWidth = TILE / 2 / Math.hypot(1, bend);
  const step = (2 * GRID.sideAngle) / (GRID.columns - 1), rowStep = (2 * GRID.topAngle) / (GRID.rows - 1);
  const gapRight = Math.hypot(...minus(pointOnHead(angle + step, middleRow), pointOnHead(angle, middleRow))) - TILE;
  const gapDown = Math.hypot(...minus(pointOnHead(angle, middleRow + rowStep), pointOnHead(angle, middleRow))) - TILE;
  const plate = { column, angle, slope, start, bend, gapRight, gapDown };
  return tiles.map(({ cell, y, halfHeight }) => ({ part: 'head', plate, s: cell.s, t: cell.t, distance: cell.distance, y, halfWidth, halfHeight }));
}

function headPlaces(count) {
  const cells = [];
  for (let row = 0; row < GRID.rows; row++) {
    for (let column = 0; column < GRID.columns; column++) {
      const s = (2 * column) / (GRID.columns - 1) - 1, t = (2 * row) / (GRID.rows - 1) - 1;
      cells.push({ column, s, t, distance: Math.abs(s) ** 3.4 + Math.abs(t) ** 3.4 });
    }
  }
  const nearest = cells.sort((a, b) => a.distance - b.distance || Math.abs(a.s) - Math.abs(b.s) || a.s - b.s).slice(0, count);
  const plates = Map.groupBy(nearest, ({ column, t }) => `${column}:${BANDS.filter((edge) => t > edge).length}`);
  return [...plates.values()].flatMap((list) => buildPlate(list[0].column, list[0].s * GRID.sideAngle, list)).sort((a, b) => a.distance - b.distance);
}

// The two eyes start from two bright days that are far from each other in the graph.
export function pickEyeDays(days) {
  const [first, ...others] = days.filter((day) => day.count > 0).sort((a, b) => b.count - a.count);
  if (others.length === 0) return first ? [first] : [];
  const second = others.find((day) => Math.abs(day.week - first.week) >= 8) ?? others[0];
  return [first, second].sort((a, b) => a.week - b.week);
}

export function buildBody(days) {
  const eyeDays = pickEyeDays(days);
  const greenDays = [...eyeDays, ...days.filter((day) => day.count > 0 && !eyeDays.includes(day)).sort((a, b) => b.count - a.count)];
  const quietDays = days.filter((day) => day.count === 0);
  const special = [...eyePlaces(), ...handPlaces(), ...cheekPlaces()].slice(0, greenDays.length);
  const rest = [...greenDays.slice(special.length), ...quietDays];
  const head = headPlaces(rest.length);
  return [
    ...rest.map((day, i) => ({ day, place: head[i] })),
    ...greenDays.slice(0, special.length).map((day, i) => ({ day, place: special[i] })),
  ];
}
