// Stick Standing Behind Neck Press:
// standing tall, feet hip width, a light stick (dowel) held overhand with the hands wider than the shoulders, resting
// behind the neck on the upper trapezius, elbows under the hands. Press the stick straight up behind the head to straight
// arms overhead, pause, and lower it back behind the neck. The head stays neutral (chin slightly tucked) so the stick
// passes behind it. Both hands are solved onto the stick with b7-31 twoGrip (grip points a constant width apart, palms
// forward). Gear: held 'stick' (src/gear/b7-31-stick.js). Bilateral.
const L = require('./lib');
const { V, r1, clone } = L;
const B = require('./families/b7-31');
const C = require('./families/b8-25');
const ID = 'stick-standing-behind-neck-press';
const meta = C.spec({
  id: ID, name: 'Stick Standing Behind Neck Press', url: '', bodyPart: 'Shoulders',
  aliases: ['Dowel behind-the-neck press', 'PVC behind-neck press', 'Stick behind-the-head press'], secondary: ['Upper arms', 'Back'], equipment: ['Stick (dowel)'], difficulty: 'Beginner',
  mechanics: 'Compound (shoulder abduction, elbow extension, scapular upward rotation)', plane: 'Frontal',
  muscles: { target: ['lat_deltoid*', 'ant_deltoid*'], synergist: ['triceps*', 'upper_traps*', 'serratus*'], stabilizer: ['core', 'rhomboids_midtrap*', 'infraspinatus*'] },
  notes: { lat_deltoid: 'Main driver of the press behind the head.', ant_deltoid: 'Helps raise the arms overhead.', triceps: 'Straighten the elbows at the top.', upper_traps: 'Rotate the shoulder blades up as the stick rises.', serratus: 'Rotates the shoulder blades up overhead.', core: 'Keeps the ribs down and the back from arching.', infraspinatus: 'Holds the shoulder in external rotation behind the head.' },
  breathing: ['Breathe out as you press, breathe in as you lower.', 'About 1.2 s up, short pause, 1.8 s down'],
  rx: ['2-3', '10-15', '1-1-2-0', '2-3 times a week', 'Only if the shoulders are comfortable: then a light barbell behind-neck press'],
  phases: [
    ['setup', 'Stick behind the neck', 0, 0.6, 'inhale', 0.2, 'Stand tall, stick behind the neck on the upper back, hands wider than the shoulders, elbows under the hands.'],
    ['raise', 'Press', 0.6, 1.8, 'exhale', 0.85, 'Press the stick straight up behind the head; keep the head neutral and the ribs down.'],
    ['top', 'Lockout', 1.8, 2.2, 'hold', 0.7, 'Arms straight overhead, the stick over the back of the head.'],
    ['lower', 'Lower', 2.2, 4.0, 'inhale', 0.5, 'Lower the stick under control to the base of the neck.'],
    ['reset', 'Reset', 4.0, 4.5, 'natural', 0.2, 'Stick resting behind the neck; reset the grip.'],
  ],
  mistakes: [['Pushing the head forward hard', 'Keep the head neutral; tuck the chin a little.'], ['Arching the lower back', 'Brace and keep the ribs down.'], ['Grip too narrow', 'Hands wider than the shoulders so the forearms stay vertical.'], ['Forcing the range', 'Only lower as far as the shoulders are comfortable.']],
  kin: [['Shoulder abduction', 'From about 90 degrees behind the neck to overhead (clinical opinion)'], ['Elbow flexion', 'Bent at the bottom, straight at the top (clinical opinion)'], ['Grip', 'Overhand, wider than the shoulders (clinical opinion)'], ['Trunk', 'Upright, ribs down (clinical opinion)'], ['Tempo', 'About 1.2 s up, 1.8 s down (clinical opinion)']],
  sources: [],
  safety: { cautions: ['Behind-the-neck pressing needs good shoulder mobility; skip it with shoulder impingement or instability.'], modify: ['Press in front of the face instead.'], regressions: ['Stick front press.'], progressions: ['Light barbell behind-neck press (seated or Smith).'] },
  planted: ['leg_r', 'leg_l'], measure: 'shoulderLineIncl', camera: 'back',
});
const base = B.F.standing({ stance: 12, knee: 4 });
base.pose.ch.neck_c7 = { rot: 0, flex: 6 }; base.pose.ch.head_c1 = { rot: 0, flex: 6 };
const N = +(process.env.NK ?? 16), HW = +(process.env.HW ?? 42);
const W00 = L.fk(base.pose, base.contacts), S = W00.shoulder_r.p, HD = W00.head_c1.p;
const ref = clone(base.pose); ref.ch.shoulder_r = { plane: 0, elev: 170, axial: 0 }; ref.ch.elbow_r = { flex: 4 };
const Wr = L.fk(ref, base.contacts), REACH = V.len(V.sub(B.EQ.gripPoint(Wr, 'r').p, Wr.shoulder_r.p));
// stick centre path: from behind the neck (over the upper trapezius, behind the head) straight up to lockout
const C0 = [r1(HD[0] - +(process.env.BX ?? 11)), r1(S[1] + +(process.env.BY ?? 8)), 0];
const topY = S[1] + 6 + Math.sqrt(REACH * REACH - (HW - S[2]) ** 2) + +(process.env.TOPD ?? 0), C1 = [r1(S[0] - 6), r1(topY), 0];
const poses = {}, err = {};
let prev = null;
B.fsOf(N).forEach((f, i) => {
  const c = V.add(C0, V.scale(V.sub(C1, C0), f)), palm = [1, 0, 0];
  const p = clone(base.pose); p.ch.sc_r = { protract: r1(-6 + 4 * f), elevate: r1(4 + 16 * f) }; p.ch.sc_l = clone(p.ch.sc_r);
  const we = 0.6 * Math.max(0, 1 - f / 0.8), el = (z) => [r1(c[0]), r1(c[1] - 26 * (1 - f) - 8), z];
  const q = B.twoGrip(p, { r: { g: V.add(c, [0, 0, HW]), axis: [0, 0, 1], palm, elbow: we ? el(HW - 1) : null, wElbow: we }, l: { g: V.add(c, [0, 0, -HW]), axis: [0, 0, 1], palm, elbow: we ? el(-HW + 1) : null, wElbow: we } }, { guess: prev, seeds: [[10, 60, 70, 95, 0], [10, 60, -70, 95, 0], [0, 80, 90, 90, 90]], contacts: base.contacts });
  err[`k${i}`] = q.__err; delete q.__err; delete q.__cost; poses[`k${i}`] = q; prev = q;
});
B.unwrapKeys(poses, Object.keys(poses));
const ex = B.H.module_(meta, base.contacts, poses, B.raiseFrames(meta, N));
const stick = B.stickProp({ length: 120 });
ex.props = [stick];
const W0 = L.fk(poses.k0, base.contacts), W1 = L.fk(poses[`k${N}`], base.contacts);
B.kin(ex, {
  'Shoulder abduction': [`${B.deg(B.humElev(W0))} (stick behind the neck)`, `${B.deg(B.humElev(W1))} (overhead)`],
  'Elbow flexion': [B.deg(B.elbowAng(W0)), B.deg(B.elbowAng(W1))],
  Grip: [`Overhand, ${r1(2 * HW)} cm between the grip points`, 'Unchanged'],
  Trunk: ['Upright, head neutral', 'Unchanged'],
  Tempo: ['Pause 0.6 s behind the neck', '1.2 s up, 0.4 s lockout, 1.8 s down'],
});
B.fitMeasure(ex);
// head clearance of the stick over the loop
const tl = L.R.buildTimeline(ex); let headClr = 1e9;
for (let i = 0; i <= 90; i++) { const W = L.R.evalPose(L.rig, tl.pose((i / 90) * ex.timeline.duration), base.contacts); const g = B.stickGeom(W, stick).caps[0]; headClr = Math.min(headClr, B.EQ.segmentClear(W, g[0], g[1], g[2], { skip: /^(hand|thumb|forearm|upperarm|biceps|deltoid)_/, n: 30 }).d); }
console.log(`  stick head/body clearance ${r1(headClr)} C0 ${C0} C1 ${C1}`);
B.finish2(ID, ex, { geom: (W) => B.stickGeom(W, stick), log: { err, HW } });
if (headClr < -0.3) { console.error(`FAIL ${ID}: stick through the head or neck`); process.exitCode = 1; }
