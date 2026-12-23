// The main film: the graph wakes up, becomes a creature, and looks back at the visitor.
// A track is a list of keys: [second, value, how to move to the next key].

const FILM_SECONDS = 42;

// First two squares wake up and jump out: they are the eyes. Then the whole year flies after them.
export const EYES_WAKE = { firstBlink: 0.7, bothBlink: 1.25, lookAround: 1.65, jump: 2.42, wait: 3.2, blinkInTheDark: 3.5, close: 5.2 };
export const LEAVE = { from: 3.6, seconds: 1.35, spread: 1.1 };
export const RETURN = { from: 38.15, seconds: 1.4, spread: 1.1 };
// Between these two seconds the living body is on the stage. Outside of them we see the flying squares.
export const AWAKE = { from: 6.08, to: 38.07 };

// The flight must end, and start again, in exactly the pose of the body at that second.
export const POSE_AT_LANDING = { yaw: 0, tip: 12, open: 0.1, stretch: 1, handX: 152, handY: 46 };
export const POSE_AT_SLEEP = { yaw: 0, tip: 18, open: 0.1, stretch: 0.95, handX: 152, handY: 46 };

// When each group of words is on the stage.
export const WORDS = {
  hello: [9.15, 19.65],
  see: [10.35, 19.65],
  facts: [12.05, 12.85, 13.65, 14.45, 15.35].map((from) => [from, 19.65]),
  stories: [[20.25, 23.45], [23.75, 26.85], [27.15, 30.05], [30.35, 33.55], [33.85, 37.05]],
};

const REST = [152, 46, 0];
const wave = Array.from({ length: 6 }, (_, i) => [9.65 + i * 0.26, 160, -58, i % 2 ? 26 : -16]);
const onTheLeft = ([second, x, y, turn]) => [second, -x, y, -turn];

export const wakeFilm = {
  seconds: FILM_SECONDS,
  blinkSeconds: [7.85, 11.65, 14.25, 19.55, 19.95, 22.85, 27.35, 29.85, 32.35, 34.85],
  tracks: {
    // Turn the head: minus is to the avatar on the left, plus is to the words on the right.
    yaw: [
      [0, 0, 'hold'], [6.95, 0, 'soft'], [7.45, -36, 'hold'], [8.35, -36, 'soft'], [8.85, 0, 'hold'], [11.85, 0, 'soft'], [12.35, 25, 'soft'],
      [16.15, 22, 'soft'], [16.65, -3, 'soft'], [19.65, 3, 'soft'], [20.25, 9, 'soft'], [23.55, 7, 'soft'], [24.15, -20, 'hold'], [26.35, -20, 'soft'],
      [26.95, 10, 'soft'], [30.05, 6, 'soft'], [30.65, -8, 'soft'], [31.75, 9, 'soft'], [32.95, -4, 'soft'], [33.95, 6, 'soft'], [36.85, 2, 'soft'], [37.85, 0, 'hold'],
    ],
    // Nod: minus is up, plus is down.
    tip: [
      [0, 12, 'hold'], [6.45, 12, 'soft'], [7.15, 0, 'hold'], [8.45, 0, 'soft'], [8.85, -2, 'hold'], [11.85, -2, 'soft'], [12.25, -5, 'soft'], [16.05, 9, 'soft'],
      [16.65, -3, 'hold'], [23.55, -3, 'soft'], [24.15, 9, 'hold'], [26.25, 9, 'soft'], [26.85, -3, 'hold'], [30.05, -3, 'soft'], [30.65, 23, 'hold'],
      [33.15, 22, 'soft'], [33.85, 17, 'hold'], [36.25, 15, 'soft'], [37.85, 18, 'hold'],
    ],
    // The eyes move first, then the head follows.
    lookX: [
      [0, 0, 'hold'], [6.8, 0, 'soft'], [7.05, -8, 'hold'], [8.2, -8, 'soft'], [8.45, 0, 'hold'], [11.7, 0, 'soft'], [11.95, 9, 'hold'], [16.05, 9, 'soft'],
      [16.3, 0, 'hold'], [23.35, 0, 'soft'], [23.65, -8, 'hold'], [26.15, -8, 'soft'], [26.45, 0, 'hold'], [30.45, 0, 'soft'], [30.85, -5, 'hold'], [31.65, -5, 'soft'],
      [31.95, 5, 'hold'], [32.85, 5, 'soft'], [33.15, 0, 'hold'],
    ],
    lookY: [
      [0, 0, 'hold'], [11.75, 0, 'soft'], [12.05, -6, 'hold'], [12.75, -6, 'soft'], [12.95, -2, 'hold'], [13.55, -2, 'soft'], [13.75, 1, 'hold'], [14.35, 1, 'soft'],
      [14.55, 4, 'hold'], [15.25, 4, 'soft'], [15.45, 7, 'hold'], [16.05, 7, 'soft'], [16.35, 0, 'hold'], [23.35, 0, 'soft'], [23.75, 7, 'hold'], [26.15, 7, 'soft'],
      [26.55, 0, 'hold'], [30.35, 0, 'soft'], [30.65, -9, 'hold'], [33.15, -9, 'soft'], [33.55, 8, 'hold'], [36.25, 8, 'soft'], [36.85, 0, 'hold'],
    ],
    // 0 is closed, 1 is open, more than 1 is surprised.
    open: [
      [0, 0.1, 'hold'], [6.15, 0.1, 'soft'], [6.45, 0.5, 'soft'], [6.65, 0.14, 'soft'], [6.85, 1, 'hold'], [8.85, 1, 'snap'], [9, 1.24, 'hold'], [9.65, 1.24, 'soft'],
      [9.85, 1, 'hold'], [11.95, 1, 'soft'], [12.25, 0.7, 'hold'], [16.15, 0.7, 'soft'], [16.45, 1, 'hold'], [24.25, 1, 'snap'], [24.45, 1.16, 'hold'], [25.65, 1.16, 'soft'],
      [25.85, 1, 'hold'], [30.65, 1, 'soft'], [30.95, 0.82, 'hold'], [33.45, 0.82, 'soft'], [33.75, 1, 'hold'], [36.35, 1, 'soft'], [36.85, 0.4, 'soft'], [37.15, 0.62, 'soft'], [37.75, 0.1, 'hold'],
    ],
    smile: [
      [0, 0, 'hold'], [9.75, 0, 'soft'], [10, 1, 'hold'], [11.25, 1, 'soft'], [11.5, 0, 'hold'], [16.95, 0, 'soft'], [17.25, 1, 'hold'], [19.05, 1, 'soft'],
      [19.35, 0, 'hold'], [27.55, 0, 'soft'], [27.85, 1, 'hold'], [29.45, 1, 'soft'], [29.7, 0, 'hold'], [35.25, 0, 'soft'], [35.55, 1, 'hold'], [36.15, 1, 'soft'], [36.35, 0, 'hold'],
    ],
    // The body floats up and down. At 8.85 it jumps, because it sees you.
    float: [
      [0, 0, 'hold'], [6.05, 0, 'soft'], [6.35, 6, 'soft'], [6.85, 1, 'wave'], [8.7, 2, 'in'], [8.85, 8, 'snap'], [9.1, -18, 'soft'], [9.55, 1, 'wave'],
      ...Array.from({ length: 14 }, (_, i) => [10.65 + i * 1.9, i % 2 ? 1 : -6, 'wave']), [37.05, 0, 'soft'], [37.95, 0, 'hold'],
    ],
    stretch: [
      [0, 1, 'hold'], [6.05, 1, 'out'], [6.17, 0.92, 'snap'], [6.6, 1, 'hold'], [8.7, 1, 'in'], [8.85, 0.91, 'snap'], [9.03, 1.08, 'soft'], [9.35, 0.96, 'soft'], [9.65, 1, 'hold'],
      [36.45, 1, 'soft'], [36.95, 1.05, 'soft'], [37.85, 0.95, 'hold'],
    ],
  },
  // Hands: [second, x, y, turn], measured from the middle of the head.
  hands: {
    left: [
      [0, ...REST], [16.35, ...REST], [16.75, 158, -26, 18], [19.05, 156, -30, 14], [19.55, ...REST], [23.45, ...REST], [24.05, 146, 12, -20], [24.85, 150, 4, 16],
      [25.65, 146, 10, -18], [26.45, ...REST], [30.35, ...REST], [30.95, 58, -100, -34], [31.45, 46, -93, -24], [31.95, 60, -101, -36], [32.75, 48, -93, -26], [33.45, ...REST],
    ].map(onTheLeft),
    right: [
      [0, ...REST], [9.25, ...REST], ...wave, [11.45, ...REST], [16.35, ...REST], [16.75, 158, -26, 18], [19.05, 156, -30, 14], [19.55, ...REST], [27.15, ...REST],
      [27.55, 170, 6, 20], [29.45, 168, 2, 14], [29.85, ...REST], [33.45, ...REST], [33.95, 146, 78, 60], [34.35, 146, 94, 60], [34.75, 146, 78, 60], [35.15, 146, 94, 60],
      [35.55, 146, 78, 60], [36.15, ...REST],
    ],
  },
};

// The still picture for people who turned motion off: awake, looks at you, one hand up.
export const STILL_POSE = { yaw: -4, tip: 0, lookX: 0, lookY: 0, open: 1, smile: 0, float: 0, stretch: 1, blink: 1, near: 1, left: [-152, 46, 0], right: [160, -58, 14] };
