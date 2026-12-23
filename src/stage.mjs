// Sizes and places. "wide" is for computers, "phone" for phones, "narrow" for a small window on a computer.

const wide = {
  device: 'computer', width: 846, height: 350, middle: { x: 214, y: 186 }, zoom: 1.2, eyesWaitAt: 236, wordsAre: 'right',
  tile: 11, step: 15, rows: [{ from: 0, to: 99, x: 46, y: 60 }],
  card: { x: 0.5, y: 30.5, width: 845, height: 158 }, hasLabels: true,
  text: { x: 452, anchor: 'start', width: 392 },
  hello: { y: 124, size: 54 }, see: { y: 164, size: 25 },
  facts: { y: 204, step: 24.5, size: 16, labelX: 452, valueX: 584 },
  goodbye: { y: 172, step: 43, size: 32 },
};

// On a phone the words are at the top, so a visitor sees them before scrolling down.
const phone = {
  device: 'phone', width: 390, height: 540, middle: { x: 195, y: 394 }, zoom: 1.06, eyesWaitAt: 386, wordsAre: 'above',
  tile: 10, step: 13.5, rows: [{ from: 0, to: 26, x: 14, y: 46 }, { from: 27, to: 99, x: 14, y: 152 }],
  card: { x: 0.5, y: 30.5, width: 389, height: 226 }, hasLabels: false,
  text: { x: 195, anchor: 'middle', width: 380 },
  hello: { y: 52, size: 44 }, see: { y: 86, size: 22 },
  facts: { y: 122, step: 24, size: 16, labelX: 26, valueX: 157 },
  goodbye: { y: 84, step: 40, size: 29 },
};
export const STAGES = { wide, phone, narrow: { ...phone, device: 'computer' } };

// The place of a day in the graph.
export function homeOf(day, stage) {
  const row = stage.rows.find(({ from, to }) => day.week >= from && day.week <= to);
  return {
    x: row.x + (day.week - row.from) * stage.step + stage.tile / 2,
    y: row.y + day.weekday * stage.step + stage.tile / 2,
  };
}
