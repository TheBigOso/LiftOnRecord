// Dumbbell Over Bench Neutral Wrist Curl:
// kneeling on both knees (toes tucked, planted leg contacts) facing the side of a flat bench set crosswise, trunk
// leaning forward from the hips, both forearms lying across the pad with the thumbs up (neutral grip), a light dumbbell
// upright in each hand, wrists just past the far edge. The forearms stay still; both wrists move in deviation, from ulnar
// deviation (hands tipped down toward the little finger) to radial deviation (hands cocked up toward the thumb), short
// hold, slow lower. Bilateral version of the one-arm neutral wrist curl (family b6-05.js wristCurl, kneeling base).
const F = require('./families/b6-05');
const { derive, bothSides, GV } = require('./families/b8-18');
const meta = derive('dumbbell-over-bench-one-arm-neutral-wrist-curl', {
  id: 'dumbbell-over-bench-neutral-wrist-curl', name: 'Dumbbell Over Bench Neutral Wrist Curl', url: GV(22772, 'dumbbell-over-bench-neutral-wrist-curl'),
  aliases: ['Kneeling two-arm hammer wrist curl', 'Over-bench radial deviation curl (both arms)', 'Thumbs-up wrist curl on a bench'],
  cues: {
    setup: 'Kneel facing the side of a flat bench and lean forward from the hips. Lay both forearms across the pad, thumbs up, wrists just past the far edge, a light dumbbell upright in each hand.',
    curl: 'Breathe out and cock both hands up toward the thumbs, bending only at the wrists.',
    top: 'Hold the top briefly; the forearms stay on the bench.',
    lower: 'Breathe in and lower slowly until the hands tip down toward the little-finger side.',
    reset: 'Keep a firm grip at the bottom; repeat.',
  },
  mistakes: [['Forearms lifting off the bench', 'Keep both forearms pinned to the pad; only the hands move.'], ['Bouncing at the bottom', 'Lower slowly and pause before the next lift.'], ['Turning the forearms to help', 'Keep the thumbs pointing up the whole set.'], ['Dumbbells knocking together', 'Set the forearms about shoulder width apart.']],
  kin: { 'Free arm': null, 'Forearm on the bench': ['Forearm on the bench', 'Both forearms lie across the bench on their little-finger edges and stay still; the wrists just past the edge so the hands move freely (clinical opinion)', []] },
  mod: (m) => { bothSides(m); m.props = [{ id: 'dbR', kind: 'dumbbell', size: [28, 10, 10], attach: { joint: 'wrist_r', grip: 'handle' } }, { id: 'dbL', kind: 'dumbbell', size: [28, 10, 10], attach: { joint: 'wrist_l', grip: 'handle' } }]; },
});
const LOW = +(process.env.LOW ?? -18), HIGH = +(process.env.HIGH ?? 17), mid = (f) => Math.round(LOW + (HIGH - LOW) * f);
F.wristCurl(meta, {
  base: 'kneel', baseOpt: { lean: +(process.env.LEAN ?? 44.5), uaFwd: 12, palm: 'in', over: +(process.env.OVER ?? 4), dz: +(process.env.DZ ?? -2) }, channel: 'dev',
  keys: [[0, LOW], [0.5, LOW], [1.0, mid(0.5)], [1.5, HIGH], [1.9, HIGH + 1], [2.75, mid(0.5)], [3.6, LOW], [4.0, LOW]],
  wristRow: 'Wrist deviation', wristText: (lo, hi) => [F.degTxt.dev(lo), `${F.degTxt.dev(hi)} (arc ≈${Math.round(hi - lo)}°)`],
  tempo: ['Bottom 0.5 s', '1 s up, 0.4 s hold, 1.7 s down, 0.4 s at the bottom'], label: 'Dumbbell Over Bench Neutral Wrist Curl',
});
