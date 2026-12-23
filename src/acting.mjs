// The film: what the creature does at each second.
// A track is a list of keys: [second, value, how to move to the next key].

export const FILM_SECONDS = 40;

// The squares leave the graph one after the other, and they go home the same way.
export const LEAVE = { from: 1.6, seconds: 1.5, spread: 1.2 };
export const RETURN = { from: 36.5, seconds: 1.4, spread: 1.1 };
// Between these two seconds the living body is on the stage. Outside of them we see the flying squares.
export const AWAKE = { from: 4.36, to: 36.42 };

// The flight must end, and start again, in exactly the pose of the body at that second.
export const POSE_AT_LANDING = { yaw: 0, tip: 12, open: 0.1, stretch: 1, handX: 152, handY: 46 };
export const POSE_AT_SLEEP = { yaw: 0, tip: 18, open: 0.1, stretch: 0.95, handX: 152, handY: 46 };

const blinkSeconds = [6.2, 10, 12.6, 17.9, 18.3, 21.2, 25.7, 28.2, 30.7, 33.2];
export const blinks = blinkSeconds.flatMap((second) => [[second, 1, 'in'], [second + 0.08, 0.08, 'out'], [second + 0.24, 1, 'hold']]);

export const tracks = {
  // Turn the head: minus is to the avatar on the left, plus is to the words on the right.
  yaw: [
    [0, 0, 'hold'], [5.3, 0, 'soft'], [5.8, -36, 'hold'], [6.7, -36, 'soft'], [7.2, 0, 'hold'], [10.2, 0, 'soft'], [10.7, 25, 'soft'],
    [14.5, 22, 'soft'], [15, -3, 'soft'], [18, 3, 'soft'], [18.6, 9, 'soft'], [21.9, 7, 'soft'], [22.5, -20, 'hold'], [24.7, -20, 'soft'],
    [25.3, 10, 'soft'], [28.4, 6, 'soft'], [29, -8, 'soft'], [30.1, 9, 'soft'], [31.3, -4, 'soft'], [32.3, 6, 'soft'], [35.2, 2, 'soft'], [36.2, 0, 'hold'],
  ],
  // Nod: minus is up, plus is down.
  tip: [
    [0, 12, 'hold'], [4.8, 12, 'soft'], [5.5, 0, 'hold'], [6.8, 0, 'soft'], [7.2, -2, 'hold'], [10.2, -2, 'soft'], [10.6, -5, 'soft'], [14.4, 9, 'soft'],
    [15, -3, 'hold'], [21.9, -3, 'soft'], [22.5, 9, 'hold'], [24.6, 9, 'soft'], [25.2, -3, 'hold'], [28.4, -3, 'soft'], [29, 23, 'hold'],
    [31.5, 22, 'soft'], [32.2, 17, 'hold'], [34.6, 15, 'soft'], [36.2, 18, 'hold'],
  ],
  // The eyes move first, then the head follows.
  lookX: [
    [0, 0, 'hold'], [5.15, 0, 'soft'], [5.4, -8, 'hold'], [6.55, -8, 'soft'], [6.8, 0, 'hold'], [10.05, 0, 'soft'], [10.3, 9, 'hold'], [14.4, 9, 'soft'],
    [14.65, 0, 'hold'], [21.7, 0, 'soft'], [22, -8, 'hold'], [24.5, -8, 'soft'], [24.8, 0, 'hold'], [28.8, 0, 'soft'], [29.2, -5, 'hold'], [30, -5, 'soft'],
    [30.3, 5, 'hold'], [31.2, 5, 'soft'], [31.5, 0, 'hold'],
  ],
  lookY: [
    [0, 0, 'hold'], [10.1, 0, 'soft'], [10.4, -6, 'hold'], [11.1, -6, 'soft'], [11.3, -2, 'hold'], [11.9, -2, 'soft'], [12.1, 1, 'hold'], [12.7, 1, 'soft'],
    [12.9, 4, 'hold'], [13.6, 4, 'soft'], [13.8, 7, 'hold'], [14.4, 7, 'soft'], [14.7, 0, 'hold'], [21.7, 0, 'soft'], [22.1, 7, 'hold'], [24.5, 7, 'soft'],
    [24.9, 0, 'hold'], [28.7, 0, 'soft'], [29, -9, 'hold'], [31.5, -9, 'soft'], [31.9, 8, 'hold'], [34.6, 8, 'soft'], [35.2, 2, 'hold'],
  ],
  // 0 is closed, 1 is open, more than 1 is surprised.
  open: [
    [0, 0.1, 'hold'], [4.5, 0.1, 'soft'], [4.8, 0.5, 'soft'], [5, 0.14, 'soft'], [5.2, 1, 'hold'], [7.2, 1, 'snap'], [7.35, 1.24, 'hold'], [8, 1.24, 'soft'],
    [8.2, 1, 'hold'], [10.3, 1, 'soft'], [10.6, 0.7, 'hold'], [14.5, 0.7, 'soft'], [14.8, 1, 'hold'], [22.6, 1, 'snap'], [22.8, 1.16, 'hold'], [24, 1.16, 'soft'],
    [24.2, 1, 'hold'], [29, 1, 'soft'], [29.3, 0.82, 'hold'], [31.8, 0.82, 'soft'], [32.1, 1, 'hold'], [34.7, 1, 'soft'], [35.2, 0.4, 'soft'], [35.5, 0.62, 'soft'], [36.1, 0.1, 'hold'],
  ],
  smile: [
    [0, 0, 'hold'], [8.1, 0, 'soft'], [8.35, 1, 'hold'], [9.6, 1, 'soft'], [9.85, 0, 'hold'], [15.3, 0, 'soft'], [15.6, 1, 'hold'], [17.4, 1, 'soft'],
    [17.7, 0, 'hold'], [25.9, 0, 'soft'], [26.2, 1, 'hold'], [27.8, 1, 'soft'], [28.05, 0, 'hold'], [33.6, 0, 'soft'], [33.9, 1, 'hold'], [34.5, 1, 'soft'], [34.7, 0, 'hold'],
  ],
  // The body floats up and down. At 7.2 it jumps, because it sees you.
  float: [
    [0, 0, 'hold'], [4.4, 0, 'soft'], [4.7, 6, 'soft'], [5.2, 1, 'wave'], [7.05, 2, 'in'], [7.2, 8, 'snap'], [7.45, -18, 'soft'], [7.9, 1, 'wave'],
    ...Array.from({ length: 14 }, (_, i) => [9 + i * 1.9, i % 2 ? 1 : -6, 'wave']), [35.4, 0, 'soft'], [36.3, 0, 'hold'],
  ],
  stretch: [
    [0, 1, 'hold'], [4.4, 1, 'out'], [4.52, 0.92, 'snap'], [4.95, 1, 'hold'], [7.05, 1, 'in'], [7.2, 0.91, 'snap'], [7.38, 1.08, 'soft'], [7.7, 0.96, 'soft'], [8, 1, 'hold'],
    [34.8, 1, 'soft'], [35.3, 1.05, 'soft'], [36.2, 0.95, 'hold'],
  ],
};

// Hands: [second, x, y, turn], measured from the middle of the head.
const REST = [152, 46, 0];
const wave = Array.from({ length: 6 }, (_, i) => [8 + i * 0.26, 160, -58, i % 2 ? 26 : -16]);
const onTheLeft = ([second, x, y, turn]) => [second, -x, y, -turn];

export const hands = {
  left: [
    [0, ...REST], [14.7, ...REST], [15.1, 158, -26, 18], [17.4, 156, -30, 14], [17.9, ...REST], [21.8, ...REST], [22.4, 146, 12, -20], [23.2, 150, 4, 16],
    [24, 146, 10, -18], [24.8, ...REST], [28.7, ...REST], [29.3, 58, -100, -34], [29.8, 46, -93, -24], [30.3, 60, -101, -36], [31.1, 48, -93, -26], [31.8, ...REST],
  ].map(onTheLeft),
  right: [
    [0, ...REST], [7.6, ...REST], ...wave, [9.8, ...REST], [14.7, ...REST], [15.1, 158, -26, 18], [17.4, 156, -30, 14], [17.9, ...REST], [25.5, ...REST],
    [25.9, 170, 6, 20], [27.8, 168, 2, 14], [28.2, ...REST], [31.8, ...REST], [32.3, 146, 78, 60], [32.7, 146, 94, 60], [33.1, 146, 78, 60], [33.5, 146, 94, 60],
    [33.9, 146, 78, 60], [34.5, ...REST],
  ],
};

// The still picture for people who turned motion off: awake, looks at you, one hand up.
export const STILL_POSE = { yaw: -4, tip: 0, lookX: 0, lookY: 0, open: 1, smile: 0, float: 0, stretch: 1, blink: 1, left: [-152, 46, 0], right: [160, -58, 14] };
