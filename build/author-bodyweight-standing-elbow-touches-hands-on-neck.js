// Bodyweight Standing Elbow Touches (Hands on neck):
// standing tall, feet hip width (planted leg contacts), fingertips on the back of the neck, elbows wide out to the
// sides with the shoulder blades squeezed. Keeping the hands on the neck, the elbows swing forward and in until they almost
// touch in front of the face, then open wide again. Bilateral and symmetric: right arm solved (wrist on the back of the neck,
// elbow point, palm forward on the neck, fingers toward the midline), left copied (family b7-25.js).
const L = require('./lib');
const { V, r1 } = L;
const S = require('./families/b7-25');

const ID = 'bodyweight-standing-elbow-touches-hands-on-neck';
const meta = S.spec({
  id: ID, name: 'Bodyweight Standing Elbow Touches (Hands on neck)', url: '',
  aliases: ['Standing elbow touches', 'Hands-behind-neck elbow closes', 'Elbow-to-elbow chest squeeze'], secondary: ['Shoulders', 'Upper Back'], plane: 'Transverse',
  mechanics: 'Isolation (horizontal shoulder adduction and abduction with the hands fixed at the neck)',
  muscles: { target: ['pec*'], synergist: ['ant_deltoid*', 'post_deltoid*', 'rhomboids_midtrap*'], stabilizer: ['lat_deltoid*', 'serratus*', 'core'] },
  notes: { pec: 'Main target: draws the elbows forward and together.', ant_deltoid: 'Helps bring the elbows forward.', post_deltoid: 'Pulls the elbows wide on the way back.', rhomboids_midtrap: 'Squeeze the shoulder blades together as the elbows open.', lat_deltoid: 'Holds the elbows up.', serratus: 'Lets the shoulder blades wrap forward as the elbows meet.', core: 'Holds the trunk still.' },
  breathing: ['Breathe out as the elbows come together, breathe in as they open.', 'About 1 s each way'],
  rx: ['2-3', '12-20', '1-0.5-1-0', '3-5 times a week', 'Slower reps with a squeeze at each end'],
  phases: [
    ['setup', 'Hands on the neck, elbows wide', 0, 0.6, 'natural', 0.25, 'Stand tall; fingertips on the back of the neck, elbows wide, shoulder blades squeezed.'],
    ['close', 'Elbows together', 0.6, 1.6, 'exhale', 0.8, 'Swing the elbows forward until they almost touch in front of the face.'],
    ['squeeze', 'Squeeze', 1.6, 2.0, 'exhale', 0.85, 'Squeeze the chest; do not pull on the neck.'],
    ['open', 'Elbows wide', 2.0, 3.1, 'inhale', 0.45, 'Open the elbows wide and squeeze the shoulder blades.'],
    ['reset', 'Reset', 3.1, 3.5, 'natural', 0.25, 'Reset and go again.'],
  ],
  mistakes: [['Pulling the head forward', 'Rest the fingertips lightly on the neck; the arms move, not the head.'], ['Elbows dropping', 'Keep them at about shoulder height.'], ['Arching the back as the elbows open', 'Brace the trunk.'], ['Shrugging', 'Keep the shoulders down.']],
  kin: [['Elbow travel', 'From wide out to the sides to nearly touching in front (clinical opinion)'], ['Hand position', 'Fingertips stay on the back of the neck (clinical opinion)']],
  safety: { cautions: ['Neck discomfort: rest the hands on the back of the head instead and never pull on the neck.'], modify: ['Hands on the back of the head.'], regressions: ['Smaller range.'], progressions: ['Pause with the elbows together.'] },
  guides: [{ id: 'elbowPath', kind: 'path', joint: 'elbow_r', from: 0.6, to: 1.6, label: 'Elbows swing forward' }],
});

const { base, contacts } = S.standBase();
const W0 = L.fk(base, contacts), Sh = W0.shoulder_r.p, N = W0.neck_c7.p, Hd = W0.head_c1.p;
const WR = [r1(N[0] - 7), r1((N[1] + Hd[1]) / 2 + 1), 7.5];     // wrist beside the back of the neck
const PHI0 = -14, PHI1 = 105;  // elbow azimuth: 0 out to the side, 90 straight ahead
const key = (u) => {
  const phi = (PHI0 + (PHI1 - PHI0) * u) * Math.PI / 180, E = V.add(Sh, [23.5 * Math.sin(phi), 6, 23.5 * Math.cos(phi)]);
  return { sc: { protract: r1(-8 + 16 * u), elevate: 4 }, r: { at: WR, wAt: 3, elbow: E, wE: 0.7, palm: V.norm([1, 0, -0.3]), fing: V.norm([-0.1, 0.25, -1]), wF: 1.2, wN: 1.5 }, l: 'mirror' };
};
const keys = { open: key(0), c1: key(0.25), c2: key(0.5), c3: key(0.75), closed: key(1), closedHold: key(0.98) };
const { poses, errs } = S.solveKeys(base, keys, contacts);
const P = meta.timeline.phases.map((p) => p.end), D = meta.timeline.duration, at = (a, b, f) => a + (b - a) * f;
const frames = [[0, 'open'], [P[0], 'open'], [at(P[0], P[1], 0.3), 'c1'], [at(P[0], P[1], 0.55), 'c2'], [at(P[0], P[1], 0.78), 'c3'], [P[1], 'closed'], [(P[1] + P[2]) / 2, 'closedHold'], [P[2], 'closed'],
  [at(P[2], P[3], 0.22), 'c3'], [at(P[2], P[3], 0.45), 'c2'], [at(P[2], P[3], 0.7), 'c1'], [P[3], 'open'], [D, 'open']];
let wd = 0;
const { ex, sw, clr } = S.standingModule(meta, contacts, poses, S.kf(frames), { clear: false, probe: (W) => { wd = Math.max(wd, V.len(V.sub(W.wrist_r.p, WR))); } });
const Wo = L.fk(poses.open, contacts), Wc = L.fk(poses.closed, contacts), set = require('./families/hips').setKin(ex);
set('Elbow travel', 'setup', `Elbows ${r1(Wo.elbow_r.p[2] - Wo.elbow_l.p[2])} cm apart, wide`); set('Elbow travel', 'peak', `Elbows ${r1(Wc.elbow_r.p[2] - Wc.elbow_l.p[2])} cm apart in front of the face`);
set('Hand position', 'setup', 'Wrists beside the back of the neck'); set('Hand position', 'peak', `Wrists stay within ${r1(wd)} cm of their place`);
S.finish(ex, ID, sw, null, `errs ${JSON.stringify(errs)} wristDrift ${wd.toFixed(2)} elbowsClosed ${r1(Wc.elbow_r.p[2] - Wc.elbow_l.p[2])}`);
if (wd > 3) { console.error('FAIL: hands leave the neck'); process.exitCode = 1; }
