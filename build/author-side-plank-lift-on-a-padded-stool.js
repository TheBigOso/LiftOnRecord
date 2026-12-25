// Side Plank Lift on a Padded Stool: forearm side plank on the
// right forearm with the forearm on a padded stool 45 cm high and the feet stacked on the floor (the body inclined), top arm
// resting along the side. The hips lower toward the floor (about 12 cm, the trunk side-bending toward the floor) and lift
// back to a straight line. The right forearm and both feet stay planted. Authored right side down (the player mirrors). The
// side plank frame is build/families/b7-35.js sidePlank with the elbow and wrist raised onto the stool (family b8-23
// sidePlankElev); the dip keys use its key() (hip height, side bend, knees, elbow); the stool is a box prop.
const L = require('./lib');
const { V, r1, clone } = L;
const P8 = require('./families/b8-23');
const B = require('./families/b7-31');
const H = require('./families/hips');
const BK = require('./families/b3-back');
const meta = require('./families/b8-23-meta').write('side-plank-lift-on-a-padded-stool');
const ID = meta.exercise.id, ELEV = 45;

const S = P8.sidePlankElev({ elev: ELEV });
const KH = S.KEY.hold, DROP = +(process.env.DROP || 12);
const mk = (u) => S.key({ sag: -9 * u, hip: KH.hip - DROP * u, abd: KH.abd - 6 * u, knee: KH.knee, elbow: KH.elbow });
const poses = {}; const N = 4;
for (let i = 0; i <= N; i++) { const q = mk(B.G.ease(i / N)); delete q.__cost; delete q.__fit; poses[`h${i}`] = q; }
const P = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p])), Dur = meta.timeline.duration;
const kf = [{ t: 0, pose: 'h0' }, { t: P.setup.end, pose: 'h0' }];
for (let i = 1; i <= N; i++) kf.push({ t: +(P.lower.start + (P.lower.end - P.lower.start) * i / N).toFixed(3), pose: `h${i}` });
kf.push({ t: P.bottom.end, pose: `h${N}` });
for (let i = N - 1; i >= 0; i--) kf.push({ t: +(P.lift.start + (P.lift.end - P.lift.start) * (N - i) / N).toFixed(3), pose: `h${i}` });
kf.push({ t: Dur, pose: 'h0' });
const ex = B.H.module_(meta, S.contacts, poses, kf);
// stool under the forearm: top at ELEV, from just behind the elbow to past the hand
const zMid = r1((S.E[2] + S.WT[2]) / 2 + 2), stool = { id: 'stool', kind: 'box', center: [r1(S.E[0]), 0, zMid], size: [34, ELEV, 44] };
ex.props = [stool];
const top = ELEV, bx = [S.E[0] - 17, S.E[0] + 17], bz = [zMid - 22, zMid + 22];
let inBox = 1e9, armGap = [1e9, -1e9];
const rep = H.loopReport(ex, { planted: ['arm_r', 'leg_r', 'leg_l'], probe: (W) => {
  inBox = Math.min(inBox, BK.bodyBoxClear(W, [{ id: 'stool', c: [stool.center[0], ELEV / 2, zMid], ax: [[1, 0, 0], [0, 1, 0], [0, 0, 1]], h: [17, ELEV / 2, 22] }], ['forearm_r', 'hand_r', 'thumb_r', 'upperarm_r']).d);
  const g = H.bottomOf(W, 'forearm_r') - top; armGap = [Math.min(armGap[0], g), Math.max(armGap[1], g)]; } });
const W0 = L.fk(poses.h0, S.contacts), Wb = L.fk(poses[`h${N}`], S.contacts);
const line = (W) => 180 - V.angle(V.sub(W.shoulder_r.p, W.hip_r.p), V.sub(W.ankle_r.p, W.hip_r.p));
B.kin(ex, {
  'Hip drop': ['Hips up in line', `${r1(S.lowHip(W0) - S.lowHip(Wb))} cm lower at the bottom`],
  'Body line': [`${Math.round(line(W0))}° off straight; body inclined ${Math.round(90 - poses.h0.root.rot.roll)}° by the stool`, `${Math.round(line(Wb))}° off straight at the bottom`],
  Elbow: [`Under the shoulder on a ${ELEV} cm padded stool`, 'Planted'],
  Tempo: ['Hold 0.6 s', '1.5 s down, 0.3 s pause, 1.2 s up, 0.6 s hold'],
});
B.fitMeasure(ex);
console.log(`${ID}: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} inBox ${inBox.toFixed(2)} forearmGap ${armGap.map((v) => v.toFixed(2))} roll ${poses.h0.root.rot.roll}`);
const bad = [rep.slide > 0.05 && 'slide', rep.floor < -0.5 && 'floor', inBox < -0.5 && 'body into the stool', armGap[0] < -1.5 && 'forearm sunk into the stool', armGap[1] > 2.5 && 'forearm off the stool', ...B.G.limits(ex.poses)].filter(Boolean);
if (bad.length) { console.error('FAIL: ' + bad.join('; ')); process.exitCode = 1; }
