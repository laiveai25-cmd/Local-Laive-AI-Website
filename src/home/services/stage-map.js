/* The services animation: what happens when, and where everything stands.
   Change timings and positions here; ServiceStage.jsx only draws them. */

/** When each chapter starts, on a scale of 0 to `end` that follows the scroll through the section.
    How much scrolling that takes is set in styles/services.css (--svc-pace). */
export const T = { intro: 0, sell: 62, run: 146, control: 230, ai: 314, answers: 366, sorts: 426, processes: 486, all: 544, end: 600 };
/** The three AI scenes, in the order of the three rows beside them, then all together. */
export const JOBS = [T.answers, T.sorts, T.processes, T.all];
/** Where a hard flick on a phone comes to rest, each with its picture complete, and how long the way
    there from the stop before takes, in milliseconds (chapter-steps.js). */
export const STOPS = [
  { at: 10, ms: 900 },                       // We fix
  { at: T.sell + 62, ms: 2000 },
  { at: T.run + 62, ms: 2000 },
  { at: T.control + 62, ms: 2000 },
  { at: T.end - 12, ms: 6500 },              // Automate with AI: its three scenes, one after the other
];

/* The block: three plates, one above the other, in a 600 × 620 drawing. */
export const CX = 300, RX = 178, RY = 94, WALL = 40;      // middle, half-width, half-depth, thickness
export const CLOSED = [262, 303, 344], OPEN = [122, 302, 482], LINKED = [142, 306, 470];
export const SPOTS = [[-88, 8], [0, 48], [88, 8]];        // where the three service tokens stand on a plate

/** The loose work around the closed block, and where it waits once the block has opened. */
export const LOOSE = [
  { key: 'chat', plate: 0, from: [92, 128], open: [96, 120], tilt: -7, leaves: T.sell - 6 },
  { key: 'sheet', plate: 1, from: [474, 116], open: [500, 262], tilt: 6, leaves: T.run - 8 },
  { key: 'copies', plate: 1, from: [120, 508], open: [112, 478], tilt: 5, leaves: T.run + 4 },
  { key: 'paper', plate: 2, from: [484, 522], open: [492, 528], tilt: -6, leaves: T.control - 6 },
];

/** The same work coming back solved. `job` is its place in JOBS, `side` the side of the plate it
    leaves from. Positions are [x, y, size]: on show, then docked. `wide` is for a stage with room
    at its sides, as on phones. */
export const AI_CARDS = [
  { key: 'logged', job: 0, plate: 0, side: -1, show: [98, 78, 1.1], dock: [104, 84, 0.92], wide: { show: [54, 92, 1.5], dock: [44, 92, 1.05] } },
  { key: 'reply', job: 0, plate: 0, side: 1, show: [506, 172, 1.2], dock: [524, 116, 0.84], wide: { show: [560, 236, 1.7], dock: [556, 124, 1] } },
  { key: 'once', job: 1, plate: 1, side: -1, show: [58, 298, 0.94], dock: [66, 304, 0.8], wide: { show: [40, 292, 1.18], dock: [36, 314, 0.96] } },
  { key: 'closed', job: 1, plate: 1, side: 1, show: [500, 294, 1], dock: [508, 300, 0.8], wide: { show: [540, 292, 1.24], dock: [560, 306, 0.94] } },
  { key: 'approved', job: 2, plate: 2, side: 1, show: [456, 498, 1.22], dock: [494, 508, 0.88], wide: { show: [500, 470, 1.6], dock: [548, 510, 1.05] } },
];
