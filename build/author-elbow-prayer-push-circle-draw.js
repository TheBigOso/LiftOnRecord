// Elbow Prayer Push Circle Draw:
// standing tall, feet hip width (planted leg contacts), forearms and palms
// pressed together in front of the face with the elbows touching at chest height (an elbow prayer). Keeping the forearms
// squeezed together, the joined hands draw slow circles in front of the face (up, across, down, back), two circles per loop,
// the elbows following on a smaller circle. Bilateral: each arm is solved on its own from the same right-arm solver with a
// z-mirrored left spec, the hands' inner surfaces kept on a common plane that moves with the circle (family b7-25.js).
const L = require('./lib');
const { V, r1 } = L;
const S = require('./families/b7-25');

const ID = 'elbow-prayer-push-circle-draw';
const meta = S.spec({
  id: ID, name: 'Elbow Prayer Push Circle Draw', url: '',
  aliases: ['Elbow prayer circles', 'Forearm squeeze circles', 'Prayer elbows circle draw'], secondary: ['Shoulders'], plane: 'Multiplanar',
  mechanics: 'Isolation (isometric horizontal adduction with small circling shoulder movements)',
  muscles: { target: ['pec*'], synergist: ['ant_deltoid*'], stabilizer: ['lat_deltoid*', 'serratus*', 'core', 'forearm_flexors*'] },
  notes: { pec: 'Main target: keeps the forearms squeezed together (isometric horizontal adduction) while they circle.', ant_deltoid: 'Holds the elbows up in front.', lat_deltoid: 'Helps steer the circles.', serratus: 'Holds the shoulder blades forward.', core: 'Keeps the trunk still while the arms circle.', forearm_flexors: 'Keep the palms pressed together.' },
  breathing: ['Breathe slowly and steadily through the circles; do not hold your breath.', 'About 2 s per circle'],
  rx: ['2-3', '5-8 circles each way', 'Slow circles', '3-5 times a week', 'Bigger circles, longer sets'],
  phases: [
    ['setup', 'Elbow prayer', 0, 0.6, 'natural', 0.5, 'Stand tall; forearms and palms pressed together in front of the face, elbows touching at chest height.'],
    ['circle1', 'Circle', 0.6, 2.8, 'exhale', 0.85, 'Squeeze the forearms together and draw a slow circle with the hands.'],
    ['circle2', 'Circle again', 2.8, 5.0, 'inhale', 0.85, 'Draw a second circle; keep the elbows together.'],
    ['reset', 'Reset', 5.0, 5.4, 'natural', 0.5, 'Settle back to the middle and go again.'],
  ],
  mistakes: [['Elbows coming apart', 'Squeeze the forearms together the whole time.'], ['Turning the trunk', 'Keep the chest facing forward; only the arms circle.'], ['Shrugging', 'Keep the shoulders down.'], ['Holding the breath', 'Breathe slowly.']],
  kin: [['Forearm squeeze', 'Forearms and palms pressed together throughout (clinical opinion)'], ['Circle size', 'Small circles in front of the face (clinical opinion)']],
  safety: { regressions: ['Hold the elbow prayer without circles.'], progressions: ['Bigger circles.', 'Reverse direction.'] },
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.6, to: 2.8, label: 'Hands draw a circle' }],
});

const { base, contacts } = S.standBase();
const W0 = L.fk(base, contacts), Sh = W0.shoulder_r.p, D2R = Math.PI / 180, RAD = 8;
const EY = Sh[1] - 7, EX = r1(Sh[0] + Math.sqrt(23.5 ** 2 - (Sh[2] - 4.6) ** 2 - 7 * 7) + 1);
const key = (a) => {   // a: circle angle (deg); hands offset (dy, dz) = RAD (cos a, sin a), elbows half as much
  const dy = a == null ? 0 : RAD * Math.cos(a * D2R), dz = a == null ? 0 : RAD * Math.sin(a * D2R);
  const sc = { protract: 9, elevate: 2 };
  const side = (s) => ({ at: [EX + 3, EY + 25 + dy, dz + s * 3.1], wAt: 2, elbow: [EX, EY + dy * 0.4, dz * 0.4 + s * 4.6], wE: 1, palm: [0, 0, -s], fing: V.norm([0.1, 1, (dz * 0.6) / 25]), touch: dz + s * 0.35, wF: 1.2 });
  return { sc, r: side(1), l: side(-1) };
};
const keys = { mid: key(null) }, order = ['mid'];
for (let i = 0; i < 8; i++) { keys[`c${i}`] = key(i * 45); order.push(`c${i}`); }
const { poses, errs } = S.solveKeys(base, keys, contacts);
S.unwrap(poses, order);
const P = meta.timeline.phases.map((p) => p.end), D = meta.timeline.duration;
const frames = [[0, 'mid'], [P[0], 'mid']], per = (P[2] - P[0]) / 2;
for (let k = 0; k < 2; k++) for (let i = 0; i < 8; i++) frames.push([P[0] + per * k + (per * (i + 0.5)) / 8.5, `c${i}`]);
frames.push([P[2], 'mid'], [D, 'mid']);
let gap = [99, -99], eg = 99;
const { ex, sw, clr } = S.standingModule(meta, contacts, poses, S.kf(frames), { probe: (W) => { const g = S.handGap(W); gap = [Math.min(gap[0], g), Math.max(gap[1], g)]; eg = Math.min(eg, W.elbow_r.p[2] - W.elbow_l.p[2]); } });
const Wm = L.fk(poses.mid, contacts), set = require('./families/hips').setKin(ex);
set('Forearm squeeze', 'setup', `Elbow joints ${r1(Wm.elbow_r.p[2] - Wm.elbow_l.p[2])} cm apart (forearms touching), palms together`); set('Forearm squeeze', 'peak', `Hand gap ${gap[0].toFixed(1)} to ${gap[1].toFixed(1)} cm through the circles`);
set('Circle size', 'setup', `Hands ${r1(Wm.wrist_r.p[1] - Wm.shoulder_r.p[1])} cm above the shoulders`); set('Circle size', 'peak', `Hands on a ${2 * RAD} cm circle, elbows on a ${r1(0.8 * RAD)} cm circle`);
S.finish(ex, ID, sw, clr, `errs ${JSON.stringify(errs)} gap ${gap.map((v) => v.toFixed(2))} elbowGapMin ${eg.toFixed(1)}`);
if (gap[0] < -0.8 || gap[1] > 3) { console.error('FAIL: hands apart or through each other'); process.exitCode = 1; }
