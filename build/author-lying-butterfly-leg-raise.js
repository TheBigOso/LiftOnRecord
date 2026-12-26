// Lying Butterfly Leg Raise:
// supine, low back flat, arms along the sides with the palms down. The legs are held in a butterfly shape (knees bent
// and wide, soles of the feet together, hips abducted and externally rotated) with the feet hovering just above the mat.
// Keeping the soles together, raise the legs by flexing the hips until the thighs point up and out, then lower until the
// feet hover again. No planted contacts; the trunk stays still (lying base of author-dead-bug.js, core-b). The leg shape
// is solved once so the ankles meet at the midline; the hip flexion is the only channel that changes.
const B = require('./families/b8-57');
const { L, r1, clone, keys, deg, H } = B;
const C = require('./families/core-b');

const meta = B.bm({
  id: 'lying-butterfly-leg-raise', name: 'Lying Butterfly Leg Raise', url: '',
  aliases: ['Butterfly leg raise', 'Frog leg raise', 'Supine frog-leg lift'], bodyPart: 'Hips (hip flexors) and lower abdominals', secondary: ['Waist (abdominals)', 'Adductors'],
  difficulty: 'Beginner', mechanics: 'Isolation (hip flexion in abduction and external rotation)', sources: ['mcgill2012'],
  muscles: { target: ['hip_flexors*', 'core'], synergist: ['glute_med*', 'obliques*'], stabilizer: ['quads*', 'adductors*'], lengthened: ['adductors*'] },
  notes: { 'hip_flexors*': 'Lift the legs; the frog shape brings in sartorius as well (clinical opinion).', core: 'Lower abdominals keep the low back flat as the legs move (McGill 2012).', 'glute_med*': 'Deep rotators and gluteus medius hold the knees out (clinical opinion).', 'obliques*': 'Help keep the pelvis still (clinical opinion).', 'quads*': 'Hold the knee angle (clinical opinion).', 'adductors*': 'Lengthened by the wide knees; press the soles together (clinical opinion).' },
  breathing: ['Exhale as the legs rise, inhale as they lower.', 'About 1.2 s up, 0.4 s pause, 1.6 s down'],
  rx: ['2-3', '10-15', '1-0.5-1.5', '3 times a week', 'Slower lowering, then a pause just above the floor'],
  phases: [['setup', 'Butterfly legs', 0, 0.8, 'natural', 0.4, 'Lie on your back, arms by your sides, soles together and knees wide, feet just off the floor.'],
    ['up', 'Raise', 0.8, 2.0, 'exhale', 1, 'Keep the soles together and lift the legs until the thighs point up.'],
    ['hold', 'Pause', 2.0, 2.4, 'hold', 1, 'Low back flat on the mat.'],
    ['down', 'Lower', 2.4, 4.0, 'inhale', 0.5, 'Lower slowly until the feet hover just above the mat.'],
    ['reset', 'Hover', 4.0, 4.6, 'natural', 0.4, 'Hover, then repeat.']],
  mistakes: [['Low back arching as the legs lower', 'Lower only as far as the back stays flat.'], ['Feet coming apart', 'Press the soles together.'], ['Using momentum', 'Lift and lower slowly.']],
  kin: [['Hip flexion', 'From the feet just above the floor to the thighs pointing up (clinical opinion)'], ['Leg shape', 'Soles together, knees wide and well bent (clinical opinion)'], ['Low back', 'Flat on the mat (McGill 2012)', ['mcgill2012']], ['Tempo', 'Controlled (clinical opinion)']],
  safety: { cautions: ['Groin or hip pinch: bring the knees in a little.', 'Low back pain: smaller range.'], modify: ['Hands under the hips.'], regressions: ['Bent-knee leg raise.'], progressions: ['Pause with the feet just off the floor.'] },
  still: ['pelvis'],
});

let base = C.lie({ kneeFlex: 90, spine: { l5: 3, t12: 2, t6: 4 }, pitch: 93 });
base = C.headDown(base, 0.2);
const ABD = 44, ROT = -39;
function legs(hf, knee) { const p = clone(base); for (const s of ['r', 'l']) { p.ch[`hip_${s}`] = { flex: r1(hf), abd: ABD, rot: ROT }; p.ch[`knee_${s}`] = { flex: r1(knee) }; p.ch[`ankle_${s}`] = { dorsi: -15 }; } return p; }
// knee bend that brings the ankles together at the midline (abduction and external rotation near their limits)
const KNEE = r1(L.solvePose(legs(50, 110), ['ch.knee_r.flex'], [(W) => [(W.ankle_r.p[2] - 5.5) * 2]]).pose.ch.knee_r.flex);
const at = (hf) => legs(hf, KNEE);
let lo = 0, hi = 70;   // lowest hip flexion with the feet hovering 5 cm
for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2, W = L.fk(at(m)); if (Math.min(H.bottomOf(W, 'foot_r'), H.bottomOf(W, 'calf_r'), H.bottomOf(W, 'shank_r')) < 5) lo = m; else hi = m; }
const LOW = r1(hi), TOP = 88;
const E = B.ease, hf = (f) => LOW + (TOP - LOW) * f;
const poses = { low: at(LOW), u25: at(hf(E(0.25))), u50: at(hf(0.5)), u75: at(hf(E(0.75))), top: at(TOP), topH: at(TOP + 2) };
const seq = [['low', 0], ['low', 0.8], ['u25', 1.1], ['u50', 1.4], ['u75', 1.7], ['top', 2.0], ['topH', 2.2], ['top', 2.4], ['u75', 2.8], ['u50', 3.2], ['u25', 3.6], ['low', 4.0], ['low', 4.6]];
const Wl = L.fk(poses.low), Wt = L.fk(poses.top);
B.run(meta, [], poses, keys(seq), {
  kin: {
    'Hip flexion': [`${deg(LOW)}, feet ${r1(H.bottomOf(Wl, 'foot_r'))} cm above the mat`, `${deg(TOP)}, knees ${Math.round(Wt.knee_r.p[1])} cm up`],
    'Leg shape': [`Hip abduction ${ABD}°, external rotation ${-ROT}°, knees ${Math.round(KNEE)}°; ankles ${r1(2 * Wl.ankle_r.p[2])} cm apart`, 'Unchanged'],
    'Low back': [`Lumbar segment ${deg(base.ch.spine_l5.flex)} (flat)`, 'Unchanged: pelvis still'],
    'Tempo': ['Hover 0.8 s', '1.2 s up, 0.4 s pause, 1.6 s down'],
  },
  extra: (rep, ex) => { const W = L.fk(poses.u50); const g = W.ankle_r.p[2] - W.ankle_l.p[2]; return [g < 6 && `feet overlap ${g}`]; },
});
