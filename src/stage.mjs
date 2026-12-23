// Sizes and places. "wide" is for computers, "phone" for phones, "narrow" for a small window on a computer.

const wide = {
  device: 'computer', width: 846, height: 400, middle: { x: 214, y: 218 }, zoom: 1.04,
  tile: 11, step: 15, rows: [{ from: 0, to: 99, x: 46, y: 60 }],
  card: { x: 0.5, y: 30.5, width: 845, height: 158 }, monthLabels: true,
  text: { x: 452, anchor: 'start', width: 392 },
  hello: { y: 158, size: 54 }, see: { y: 200, size: 25 },
  facts: { y: 240, step: 25, size: 16, labelX: 452, valueX: 556 },
  story: { y: 194, step: 43, size: 32 },
};
const phone = {
  device: 'phone', width: 390, height: 590, middle: { x: 195, y: 216 }, zoom: 0.98,
  tile: 10, step: 13.5, rows: [{ from: 0, to: 26, x: 14, y: 46 }, { from: 27, to: 99, x: 14, y: 152 }],
  card: { x: 0.5, y: 30.5, width: 389, height: 232 }, monthLabels: false,
  text: { x: 195, anchor: 'middle', width: 380 },
  hello: { y: 402, size: 44 }, see: { y: 438, size: 22 },
  facts: { y: 474, step: 25, size: 16, labelX: 58, valueX: 156 },
  story: { y: 424, step: 38, size: 27 },
};
export const STAGES = { wide, phone, narrow: { ...phone, device: 'computer' } };

export const TOUCH_STAGES = {
  wide: { ...wide, height: 380, middle: { x: 256, y: 186 }, zoom: 1.2, text: { x: 542, anchor: 'start', width: 302 }, story: { y: 180, step: 38, size: 27 } },
  phone: { ...phone, height: 430, middle: { x: 195, y: 160 }, zoom: 0.98, story: { y: 340, step: 34, size: 25 } },
};

// The place of a day in the graph.
export function homeOf(day, stage) {
  const row = stage.rows.find(({ from, to }) => day.week >= from && day.week <= to);
  return { x: row.x + (day.week - row.from) * stage.step + stage.tile / 2, y: row.y + day.weekday * stage.step + stage.tile / 2 };
}
