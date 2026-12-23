// The second film: the visitor clicked on the creature, and it felt the click.
// A track is a list of keys: [second, value, how to move to the next key].

const REST = [152, 46, 0];
const onTheLeft = ([second, x, y, turn]) => [second, -x, y, -turn];
const surprised = [[0, ...REST], [0.3, ...REST], [0.46, 172, -46, 34], [1.5, 168, -34, 24], [2.1, ...REST]];
const hug = [[3.2, ...REST], [3.7, 96, 58, -40], [4.4, 88, 54, -48], [5, 96, 58, -40], [5.6, ...REST]];

export const TOUCH_WORDS = [[0.55, 2.7], [3, 5.6], [5.9, 9], [9.3, 12.2]];

export const touchFilm = {
  seconds: 12.6,
  blinkSeconds: [2.5, 6.05, 7.9, 9.2, 11.4],
  tracks: {
    yaw: [
      [0, -18, 'hold'], [0.3, -18, 'out'], [0.42, 15, 'soft'], [0.58, -13, 'soft'], [0.74, 9, 'soft'], [0.9, -5, 'soft'], [1.06, 0, 'hold'], [2.6, 0, 'soft'],
      [3.1, 8, 'wave'], [3.7, -8, 'wave'], [4.3, 8, 'wave'], [4.9, -6, 'wave'], [5.5, 0, 'soft'], [6.4, -22, 'hold'], [7.1, -22, 'soft'], [7.6, 22, 'hold'],
      [8.3, 22, 'soft'], [8.8, 0, 'hold'], [12, 0, 'soft'], [12.6, -18, 'hold'],
    ],
    tip: [
      [0, 6, 'hold'], [0.3, 6, 'out'], [0.45, -12, 'soft'], [1.1, -16, 'hold'], [2.2, -16, 'soft'], [2.7, 4, 'hold'], [5.4, 4, 'soft'], [5.9, 0, 'hold'],
      [9.2, 0, 'soft'], [9.6, -12, 'hold'], [11.9, -12, 'soft'], [12.6, 6, 'hold'],
    ],
    lookX: [[0, -7, 'hold'], [0.3, -7, 'out'], [0.4, 0, 'hold'], [6.1, 0, 'soft'], [6.3, -9, 'hold'], [7.2, -9, 'soft'], [7.4, 9, 'hold'], [8.4, 9, 'soft'], [8.6, 0, 'hold'], [12.1, 0, 'soft'], [12.5, -7, 'hold']],
    lookY: [[0, 4, 'hold'], [0.3, 4, 'out'], [0.45, -8, 'hold'], [2.2, -8, 'soft'], [2.5, 0, 'hold'], [9.2, 0, 'soft'], [9.5, -8, 'hold'], [11.9, -8, 'soft'], [12.4, 4, 'hold']],
    open: [[0, 0.8, 'hold'], [0.26, 0.8, 'in'], [0.32, 0.1, 'out'], [0.44, 1.28, 'hold'], [1.9, 1.28, 'soft'], [2.2, 1, 'hold'], [6.1, 1, 'soft'], [6.4, 0.75, 'hold'], [8.6, 0.75, 'soft'], [8.8, 1.1, 'hold'], [12, 1.1, 'soft'], [12.5, 0.8, 'hold']],
    smile: [[0, 0, 'hold'], [2.9, 0, 'soft'], [3.15, 1, 'hold'], [5.4, 1, 'soft'], [5.65, 0, 'hold'], [10.2, 0, 'soft'], [10.45, 1, 'hold'], [11.6, 1, 'soft'], [11.8, 0, 'hold']],
    float: [
      [0, 0, 'hold'], [0.28, 0, 'in'], [0.34, 9, 'snap'], [0.56, -24, 'soft'], [1, 0, 'wave'], [2, -5, 'wave'], [3, 0, 'wave'], [3.4, -8, 'wave'], [3.8, 0, 'wave'], [4.2, -8, 'wave'],
      [4.6, 0, 'wave'], [5, -6, 'wave'], [5.6, 0, 'wave'], [7, -4, 'wave'], [8.6, 0, 'wave'], [10.4, -6, 'wave'], [12.6, 0, 'hold'],
    ],
    stretch: [[0, 1, 'hold'], [0.26, 1, 'in'], [0.34, 0.82, 'snap'], [0.52, 1.12, 'soft'], [0.8, 0.95, 'soft'], [1.05, 1, 'hold']],
    // It comes close to the glass of the screen to look for the person who touched it.
    near: [[0, 1, 'hold'], [5.7, 1, 'soft'], [6.4, 1.26, 'hold'], [8.5, 1.26, 'soft'], [9.1, 1, 'hold']],
  },
  hands: { left: [...surprised, ...hug].map(onTheLeft), right: [...surprised, ...hug] },
};

export const TOUCH_STILL = { yaw: 0, tip: -8, lookX: 0, lookY: -6, open: 1.2, smile: 0, float: 0, stretch: 1, blink: 1, near: 1, left: [-168, -34, -24], right: [168, -34, 24] };
