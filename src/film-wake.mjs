// The film: the graph wakes up, becomes a creature, looks back at the visitor, and falls asleep again.
// A track is a list of keys: [second, value, how to move to the next key].

export const FILM_SECONDS = 21.8;
// The film also plays in a tab that nobody looks at. A visitor who comes late finds it here: awake, with all its words.
export const REST_AT = 12.36;

// First two squares wake up and jump out: they are the eyes. Then the whole year flies after them.
export const EYES_WAKE = { firstBlink: 0.35, bothBlink: 0.8, jump: 1.15, wait: 1.85, blinkInTheDark: 2.35, close: 4.35 };
export const LEAVE = { from: 2.85, seconds: 1.25, spread: 1 };
export const RETURN = { from: 18.6, seconds: 1.4, spread: 1.1 };
// Between these two seconds the living body is on the stage. Outside of them we see the flying squares.
export const AWAKE = { from: 5.12, to: 18.52 };

// The flight must end, and start again, in exactly the pose of the body at that second.
export const POSE_AT_LANDING = { yaw: 0, tip: 12, open: 0.1, stretch: 1, handX: 152, handY: 46 };
export const POSE_AT_SLEEP = { yaw: 0, tip: 18, open: 0.1, stretch: 0.95, handX: 152, handY: 46 };

// When each group of words is on the stage.
export const WORDS = {
  hello: [6.15, 13.5],
  see: [6.9, 13.5],
  facts: [7.9, 8.35, 8.8, 9.25, 10.2, 10.9].map((from) => [from, 13.5]),
  goodbye: [13.9, 17.3],
};

const REST = [152, 46, 0];
const wave = Array.from({ length: 6 }, (_, i) => [6.4 + i * 0.24, 160, -58, i % 2 ? 26 : -16]);
const onTheLeft = ([second, x, y, turn]) => [second, -x, y, -turn];
// Both hands go up to show that there is no trick. At the end they point down.
const noTrick = [[10, ...REST], [10.35, 158, -26, 18], [11.8, 156, -30, 14], [12.2, ...REST]];
const pointDown = [[14.8, ...REST], [15.2, 62, 100, 40], [15.5, 62, 114, 40], [15.8, 62, 100, 40], [16.1, 62, 114, 40], [16.4, 62, 100, 40], [17, ...REST]];

// The words stand on the right of the creature, and on a phone above it. It looks at the list of facts while it tells them.
const FACTS_AT = {
  right: { yaw: [20, 18], tip: [-5, 6], lookX: 9, lookY: [-6, -3, 0, 3] },
  above: { yaw: [-7, 7], tip: [-20, -16], lookX: 0, lookY: [-9, -8, -7, -6] },
};

export function wakeFilm({ wordsAre }) {
  const facts = FACTS_AT[wordsAre];
  return {
    blinkSeconds: [7.75, 9.65, 12.1, 13.3, 16.1],
    tracks: {
      // Turn the head: minus is to the left, plus is to the right.
      yaw: [
        [0, 0, 'hold'], [7.6, 0, 'soft'], [8.05, facts.yaw[0], 'soft'], [9.55, facts.yaw[1], 'soft'], [10.05, -3, 'soft'], [11.6, 3, 'soft'],
        [12.6, -5, 'soft'], [13.5, 4, 'soft'], [14.9, -4, 'soft'], [16.5, 3, 'soft'], [17.5, -2, 'soft'], [18.3, 0, 'hold'],
      ],
      // Nod: minus is up, plus is down.
      tip: [
        [0, 12, 'hold'], [5.3, 12, 'soft'], [5.7, 0, 'hold'], [7.6, -2, 'soft'], [8, facts.tip[0], 'soft'], [9.55, facts.tip[1], 'soft'],
        [10.05, -3, 'hold'], [13.8, -3, 'soft'], [14.4, 8, 'soft'], [14.9, 22, 'hold'], [16.8, 22, 'soft'], [17.4, 8, 'soft'], [18.3, 18, 'hold'],
      ],
      // The eyes move first, then the head follows.
      lookX: [[0, 0, 'hold'], [7.45, 0, 'soft'], [7.7, facts.lookX, 'hold'], [9.5, facts.lookX, 'soft'], [9.75, 0, 'hold']],
      lookY: [
        [0, 0, 'hold'], [7.5, 0, 'soft'], ...[7.8, 8.25, 8.65, 9.05].map((second, line) => [second, facts.lookY[line], 'soft']),
        [9.5, facts.lookY[3], 'soft'], [9.8, 0, 'hold'], [14.5, 0, 'soft'], [14.9, 9, 'hold'], [16.7, 9, 'soft'], [17.1, 0, 'hold'],
      ],
      // 0 is closed, 1 is open, more than 1 is surprised. From second 13.6 it is sleepy.
      open: [
        [0, 0.1, 'hold'], [5.2, 0.1, 'soft'], [5.4, 0.5, 'soft'], [5.52, 0.14, 'soft'], [5.7, 1, 'hold'], [5.85, 1, 'snap'], [6, 1.24, 'hold'],
        [6.45, 1.24, 'soft'], [6.6, 1, 'hold'], [7.7, 1, 'soft'], [7.95, 0.74, 'hold'], [9.55, 0.74, 'soft'], [9.8, 1, 'hold'],
        [13.6, 1, 'soft'], [14, 0.5, 'soft'], [14.4, 0.82, 'soft'], [15.1, 0.6, 'hold'], [16.8, 0.6, 'soft'], [17.25, 0.85, 'soft'],
        [17.7, 0.35, 'soft'], [18.25, 0.1, 'hold'],
      ],
      smile: [
        [0, 0, 'hold'], [6.45, 0, 'soft'], [6.65, 1, 'hold'], [7.4, 1, 'soft'], [7.6, 0, 'hold'], [10.15, 0, 'soft'], [10.4, 1, 'hold'],
        [11.7, 1, 'soft'], [11.95, 0, 'hold'], [12.4, 0, 'soft'], [12.65, 1, 'hold'], [13.2, 1, 'soft'], [13.45, 0, 'hold'],
      ],
      // The body floats up and down. At 5.85 it jumps, because it sees you.
      float: [
        [0, 0, 'hold'], [5.16, 0, 'soft'], [5.4, 5, 'soft'], [5.7, 2, 'in'], [5.85, 8, 'snap'], [6.1, -18, 'soft'], [6.5, 1, 'wave'],
        ...Array.from({ length: 5 }, (_, i) => [8.3 + i * 1.8, i % 2 ? 1 : -6, 'wave']), [17.6, 0, 'soft'], [18.4, 0, 'hold'],
      ],
      stretch: [
        [0, 1, 'hold'], [5.16, 1, 'out'], [5.27, 0.92, 'snap'], [5.55, 1, 'hold'], [5.7, 1, 'in'], [5.85, 0.91, 'snap'], [6.03, 1.08, 'soft'],
        [6.3, 0.96, 'soft'], [6.55, 1, 'hold'], [17.3, 1, 'soft'], [17.7, 1.05, 'soft'], [18.35, 0.95, 'hold'],
      ],
    },
    // Hands: [second, x, y, turn], measured from the middle of the head.
    hands: {
      left: [[0, ...REST], ...noTrick, ...pointDown].map(onTheLeft),
      right: [[0, ...REST], [6.1, ...REST], ...wave, [7.9, ...REST], ...noTrick, ...pointDown],
    },
  };
}

// The still picture for people who turned motion off: awake, looks at you, one hand up.
export const STILL_POSE = {
  yaw: -4, tip: 0, lookX: 0, lookY: 0, open: 1, smile: 0, float: 0, stretch: 1, blink: 1, left: [-152, 46, 0], right: [160, -58, 14],
};
