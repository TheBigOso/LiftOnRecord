// Dumbbell Over Bench Reverse Wrist Curl:
// kneeling on both knees (toes tucked, planted leg contacts) facing the side of a flat bench set crosswise, trunk
// leaning forward from the hips, both forearms lying across the pad with the palms down (overhand), a light dumbbell in each
// hand, wrists just past the far edge. The forearms stay still; only the wrists move: from flexion (hands hanging down past
// the edge) to extension (knuckles lifted), short hold, slow lower. Bilateral. Family b6-05.js (wristCurl, kneeling base).
const F = require('./families/b6-05');
const { derive, GV } = require('./families/b8-18');
const meta = derive('dumbbell-over-bench-wrist-curl', {
  id: 'dumbbell-over-bench-revers-wrist-curl', name: 'Dumbbell Over Bench Reverse Wrist Curl', url: GV(11588, 'dumbbell-over-bench-revers-wrist-curl'),
  aliases: ['Dumbbell over-bench reverse wrist curl', 'Kneeling palms-down wrist curl over a bench', 'Over-bench dumbbell wrist extension'],
  ex: { muscles: { target: ['forearm_extensors_r', 'forearm_extensors_l'], synergist: [], stabilizer: ['forearm_flexors_r', 'forearm_flexors_l', 'biceps_r', 'biceps_l', 'core'] } },
  cues: {
    setup: 'Kneel facing the side of a flat bench and lean forward from the hips. Lay both forearms across the pad, palms down, wrists just past the far edge; let the dumbbells pull the hands down.',
    curl: 'Breathe out and lift the knuckles up, bending only at the wrists.',
    top: 'Hold the top briefly; the forearms stay flat on the bench.',
    lower: 'Breathe in and lower slowly until the hands hang down past the edge.',
    reset: 'Keep a firm grip at the bottom; repeat.',
  },
  mistakes: [['Forearms lifting off the bench', 'Keep both forearms pinned to the pad; only the hands move.'], ['Bouncing at the bottom', 'Lower slowly and pause before the next lift.'], ['Too heavy, short range', 'The wrist extensors are small: go light and use the full range.'], ['Wrists resting on the edge of the bench', 'Slide forward so the wrists are just past the edge.']],
  kin: { 'Wrist flexion': ['Wrist extension/flexion', 'Healthy adults used up to about 54 degrees of wrist flexion and 60 degrees of extension in daily tasks, functional range about 40 each way (Ryu 1991); the reverse curl lifts the hand into extension to a comfortable end range without pain (clinical opinion)', ['ryu1991']] },
  mod: (m) => {
    const a = m.activation; [a.forearm_flexors_r, a.forearm_extensors_r] = [a.forearm_extensors_r, a.forearm_flexors_r]; [a.forearm_flexors_l, a.forearm_extensors_l] = [a.forearm_extensors_l, a.forearm_flexors_l];
    const n = m.exercise.muscleNotes; [n.forearm_flexors_r, n.forearm_extensors_r] = [n.forearm_extensors_r, n.forearm_flexors_r]; [n.forearm_flexors_l, n.forearm_extensors_l] = [n.forearm_extensors_l, n.forearm_flexors_l];
  },
});
const LOW = +(process.env.LOW ?? 50), HIGH = +(process.env.HIGH ?? -45), mid = (f) => Math.round(LOW + (HIGH - LOW) * f);
F.wristCurl(meta, {
  base: 'kneel', baseOpt: { lean: +(process.env.LEAN ?? 44.5), uaFwd: 12, palm: 'down', over: +(process.env.OVER ?? 5.5), dz: +(process.env.DZ ?? -4) }, channel: 'flex',
  keys: [[0, LOW], [0.5, LOW], [1.0, mid(0.5)], [1.5, HIGH], [1.9, HIGH - 3], [2.75, mid(0.5)], [3.6, LOW], [4.0, LOW]],
  wristRow: 'Wrist extension/flexion', wristText: (lo, hi) => [F.degTxt.flex(hi), `${F.degTxt.flex(lo)} (arc ≈${Math.round(hi - lo)}°)`],
  tempo: ['Bottom 0.5 s', '1 s up, 0.4 s hold, 1.7 s down, 0.4 s at the bottom'], label: 'Dumbbell Over Bench Reverse Wrist Curl',
});
