// The film: the graph wakes up, becomes a creature, and looks back at the visitor.
// A track is a list of keys: [second, value, how to move to the next key].

export const FILM_SECONDS = 29.2;

// First two squares wake up and jump out: they are the eyes. Then the whole year flies after them.
export const EYES_WAKE = { firstBlink: 0.35, bothBlink: 0.8, lookAround: 1.15, jump: 1.75, wait: 2.45, blinkInTheDark: 2.75, close: 4.35 };
export const LEAVE = { from: 2.85, seconds: 1.25, spread: 1 };
export const RETURN = { from: 26, seconds: 1.4, spread: 1.1 };
// Between these two seconds the living body is on the stage. Outside of them we see the flying squares.
export const AWAKE = { from: 5.12, to: 25.92 };

// The flight must end, and start again, in exactly the pose of the body at that second.
export const POSE_AT_LANDING = { yaw: 0, tip: 12, open: 0.1, stretch: 1, handX: 152, handY: 46 };
export const POSE_AT_SLEEP = { yaw: 0, tip: 18, open: 0.1, stretch: 0.95, handX: 152, handY: 46 };

// When each group of words is on the stage.
export const WORDS = {
  hello: [6.15, 15.2],
  see: [6.9, 15.2],
  facts: [7.9, 8.35, 8.8, 9.25, 9.8, 11.7].map((from) => [from, 15.2]),
  stories: [[15.5, 18.3], [18.6, 21.1], [21.4, 24.7]],
};

const REST = [152, 46, 0];
const wave = Array.from({ length: 6 }, (_, i) => [6.4 + i * 0.24, 160, -58, i % 2 ? 26 : -16]);
const onTheLeft = ([second, x, y, turn]) => [second, -x, y, -turn];
// Both hands go up to show that there is no trick. Later they touch the big head, and at the end they point down.
const noTrick = [[9.9, ...REST], [10.25, 158, -26, 18], [11.3, 156, -30, 14], [11.7, ...REST]];
const bigHead = [[18.9, ...REST], [19.35, 118, -52, 30], [19.7, 128, -58, 36], [20.05, 118, -52, 30], [20.4, 128, -58, 36], [20.95, ...REST]];
const pointDown = [[22.3, ...REST], [22.7, 62, 100, 40], [23, 62, 114, 40], [23.3, 62, 100, 40], [23.6, 62, 114, 40], [23.9, 62, 100, 40], [24.5, ...REST]];

// The words stand on the right of the creature, and on a phone above it. It looks at them, and at the photo of its owner.
const PLACES = {
  right: { facts: { yaw: [20, 18], tip: [-5, 9], lookX: 9, lookY: [-6, -3, 0, 3, 6] }, photo: { yaw: -36, tip: -4, lookX: -8 } },
  above: { facts: { yaw: [-7, 7], tip: [-20, -15], lookX: 0, lookY: [-9, -8, -7, -6, -5] }, photo: { yaw: -20, tip: -20, lookX: -7 } },
};

export function wakeFilm({ wordsAre }) {
  const { facts, photo } = PLACES[wordsAre];
  return {
    blinkSeconds: [7.75, 9.75, 11.65, 13.6, 15.35, 17.9, 21.2, 23.1],
    tracks: {
      // Turn the head: minus is to the left, plus is to the right.
      yaw: [
        [0, 0, 'hold'], [7.6, 0, 'soft'], [8.05, facts.yaw[0], 'soft'], [9.7, facts.yaw[1], 'soft'], [10.15, -3, 'hold'], [11.85, -3, 'soft'],
        [12.35, photo.yaw, 'hold'], [13.4, photo.yaw, 'soft'], [13.9, 5, 'soft'], [15.6, 3, 'soft'], [16.2, -20, 'hold'], [17.6, -20, 'soft'],
        [18.2, 5, 'soft'], [21.3, -3, 'soft'], [22.4, 4, 'soft'], [24.6, -2, 'soft'], [25.7, 0, 'hold'],
      ],
      // Nod: minus is up, plus is down.
      tip: [
        [0, 12, 'hold'], [5.3, 12, 'soft'], [5.7, 0, 'hold'], [7.6, -2, 'soft'], [8, facts.tip[0], 'soft'], [9.7, facts.tip[1], 'soft'],
        [10.15, -3, 'hold'], [11.85, -3, 'soft'], [12.35, photo.tip, 'hold'], [13.4, photo.tip, 'soft'], [13.9, -3, 'hold'], [15.6, -3, 'soft'],
        [16.2, 9, 'hold'], [17.6, 9, 'soft'], [18.2, -3, 'hold'], [21.8, -3, 'soft'], [22.4, 22, 'hold'], [24.2, 22, 'soft'], [24.7, 6, 'soft'],
        [25.7, 18, 'hold'],
      ],
      // The eyes move first, then the head follows.
      lookX: [
        [0, 0, 'hold'], [7.45, 0, 'soft'], [7.7, facts.lookX, 'hold'], [9.6, facts.lookX, 'soft'], [9.85, 0, 'hold'], [11.7, 0, 'soft'],
        [11.95, photo.lookX, 'hold'], [13.25, photo.lookX, 'soft'], [13.5, 0, 'hold'], [15.5, 0, 'soft'], [15.75, -8, 'hold'], [17.5, -8, 'soft'],
        [17.8, 0, 'hold'],
      ],
      lookY: [
        [0, 0, 'hold'], [7.5, 0, 'soft'], ...[7.8, 8.25, 8.65, 9.05, 9.4].map((second, line) => [second, facts.lookY[line], 'soft']),
        [9.6, facts.lookY[4], 'soft'], [9.9, 0, 'hold'], [15.5, 0, 'soft'], [15.85, 7, 'hold'], [17.5, 7, 'soft'], [17.8, 0, 'hold'], [18.8, 0, 'soft'],
        [19.1, -6, 'hold'], [20.7, -6, 'soft'], [21, 0, 'hold'], [21.6, 0, 'soft'], [22, 9, 'hold'], [24.1, 9, 'soft'], [24.5, 0, 'hold'],
      ],
      // 0 is closed, 1 is open, more than 1 is surprised.
      open: [
        [0, 0.1, 'hold'], [5.2, 0.1, 'soft'], [5.4, 0.5, 'soft'], [5.52, 0.14, 'soft'], [5.7, 1, 'hold'], [5.85, 1, 'snap'], [6, 1.24, 'hold'],
        [6.45, 1.24, 'soft'], [6.6, 1, 'hold'], [7.7, 1, 'soft'], [7.95, 0.74, 'hold'], [9.7, 0.74, 'soft'], [9.95, 1, 'hold'], [16.2, 1, 'snap'],
        [16.4, 1.14, 'hold'], [17.3, 1.14, 'soft'], [17.5, 1, 'hold'], [21.4, 1, 'snap'], [21.6, 1.16, 'hold'], [22.1, 1.16, 'soft'], [22.4, 1, 'hold'],
        [24.6, 1, 'soft'], [25, 0.4, 'soft'], [25.25, 0.62, 'soft'], [25.65, 0.1, 'hold'],
      ],
      smile: [
        [0, 0, 'hold'], [6.45, 0, 'soft'], [6.65, 1, 'hold'], [7.4, 1, 'soft'], [7.6, 0, 'hold'], [10.3, 0, 'soft'], [10.55, 1, 'hold'], [11.5, 1, 'soft'],
        [11.75, 0, 'hold'], [13.9, 0, 'soft'], [14.15, 1, 'hold'], [15, 1, 'soft'], [15.25, 0, 'hold'], [19.2, 0, 'soft'], [19.45, 1, 'hold'],
        [20.6, 1, 'soft'], [20.85, 0, 'hold'],
      ],
      // The body floats up and down. At 5.85 it jumps, because it sees you.
      float: [
        [0, 0, 'hold'], [5.16, 0, 'soft'], [5.4, 5, 'soft'], [5.7, 2, 'in'], [5.85, 8, 'snap'], [6.1, -18, 'soft'], [6.5, 1, 'wave'],
        ...Array.from({ length: 9 }, (_, i) => [8.3 + i * 1.8, i % 2 ? 1 : -6, 'wave']), [24.9, 0, 'soft'], [25.8, 0, 'hold'],
      ],
      stretch: [
        [0, 1, 'hold'], [5.16, 1, 'out'], [5.27, 0.92, 'snap'], [5.55, 1, 'hold'], [5.7, 1, 'in'], [5.85, 0.91, 'snap'], [6.03, 1.08, 'soft'],
        [6.3, 0.96, 'soft'], [6.55, 1, 'hold'], [24.6, 1, 'soft'], [25, 1.05, 'soft'], [25.7, 0.95, 'hold'],
      ],
    },
    // Hands: [second, x, y, turn], measured from the middle of the head.
    hands: {
      left: [
        [0, ...REST], ...noTrick, [15.7, ...REST], [16.3, 146, 12, -20], [16.8, 150, 4, 16], [17.3, 146, 10, -18], [17.8, ...REST], ...bigHead, ...pointDown,
      ].map(onTheLeft),
      right: [[0, ...REST], [6.1, ...REST], ...wave, [7.9, ...REST], ...noTrick, ...bigHead, ...pointDown],
    },
  };
}

// The still picture for people who turned motion off: awake, looks at you, one hand up.
export const STILL_POSE = {
  yaw: -4, tip: 0, lookX: 0, lookY: 0, open: 1, smile: 0, float: 0, stretch: 1, blink: 1, left: [-152, 46, 0], right: [160, -58, 14],
};
