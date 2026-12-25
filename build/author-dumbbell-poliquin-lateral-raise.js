// Dumbbell Poliquin Lateral Raise:
// standing tall, feet hip width (planted leg contacts), elbows bent about 80 degrees with the dumbbells in
// front of the hips, palms in. Raise the bent arms out to the sides (scapular plane, 30 degrees in front of the frontal
// plane) until the elbows reach shoulder height, straighten the arms out to the sides at the top, then lower the straight
// arms slowly (about 2.7 s) and bend the elbows again at the bottom. Bilateral, a dumbbell in each hand (handle grip).
// Arm channels set directly (b8-22.js armCh), mirrored to the left.
const L = require('./lib');
const { V, clone } = L;
const H = require('./families/hips');
const F = require('./families/b3-shoulders');
const B = require('./families/b8-22');
const ID = 'dumbbell-poliquin-lateral-raise';
const meta = require('./families/b8-22-meta').write(ID);

const base = F.standing({ stance: 12, knee: 6 });
const sc = (f) => ({ protract: +(2 + 2 * f).toFixed(1), elevate: +(6 * f * f).toFixed(1) });
const BENT0 = { plane: 30, elev: 10, axial: -18, flex: 80, pron: 90, sc: sc(0) };
const BENT1 = { plane: 30, elev: 84, axial: 2, flex: 82, pron: 90, sc: sc(1) };
const STR1 = { plane: 30, elev: 86, axial: -20, flex: 14, pron: 90, sc: sc(1) };
const STR0 = { plane: 30, elev: 9, axial: -20, flex: 14, pron: 90, sc: sc(0) };
const poses = {
  bent0: B.armCh(base.pose, BENT0), b33: B.armCh(base.pose, B.mixArm(BENT0, BENT1, 0.33)), b66: B.armCh(base.pose, B.mixArm(BENT0, BENT1, 0.66)), bent1: B.armCh(base.pose, BENT1),
  e50: B.armCh(base.pose, B.mixArm(BENT1, STR1, 0.5)), str1: B.armCh(base.pose, STR1),
  s66: B.armCh(base.pose, B.mixArm(STR0, STR1, 0.66)), s33: B.armCh(base.pose, B.mixArm(STR0, STR1, 0.33)), str0: B.armCh(base.pose, STR0),
  r50: B.armCh(base.pose, B.mixArm(STR0, BENT0, 0.5)),
};
const P = B.ph(meta);
const keyframes = [{ t: 0, pose: 'bent0' }, { t: P.raise.start, pose: 'bent0' }, { t: 1.07, pose: 'b33' }, { t: 1.53, pose: 'b66' }, { t: P.extend.start, pose: 'bent1' },
  { t: 2.35, pose: 'e50' }, { t: P.lower.start, pose: 'str1' }, { t: 3.6, pose: 's66' }, { t: 4.5, pose: 's33' }, { t: P.reset.start, pose: 'str0' }, { t: 5.8, pose: 'r50' }, { t: P.reset.end, pose: 'bent0' }];
const ex = H.module_(meta, base.contacts, poses, keyframes);
ex.props = clone(F.DUMBBELLS);
const rep = F.scan(ex);
F.gate(ID, rep);
B.fit(ex, 'kneeFlexion', 5);
const W = (n) => L.fk(poses[n], base.contacts);
const humElev = (w) => V.angle(V.sub(w.elbow_r.p, w.shoulder_r.p), V.sub(w.pelvis.p, w.neck_c7.p));
const elb = (w) => 180 - V.angle(V.sub(w.shoulder_r.p, w.elbow_r.p), V.sub(w.wrist_r.p, w.elbow_r.p));
const set = H.setKin(ex);
set('Shoulder abduction', 'setup', `≈${Math.round(humElev(W('bent0')))}° (elbows by the sides)`); set('Shoulder abduction', 'peak', `≈${Math.round(humElev(W('str1')))}° (elbows at shoulder height, ${Math.round(W('bent1').elbow_r.p[1] - W('bent1').shoulder_r.p[1])} cm)`);
set('Elbow flexion', 'setup', `≈${Math.round(elb(W('bent0')))}° on the way up`); set('Elbow flexion', 'peak', `≈${Math.round(elb(W('str1')))}° on the straight-arm lowering`);
set('Plane of elevation', 'setup', '30° in front of the frontal plane'); set('Plane of elevation', 'peak', 'unchanged');
set('Tempo', 'setup', 'Pause 0.6 s'); set('Tempo', 'peak', '1.4 s bent-arm up, 0.7 s straighten, 2.7 s straight-arm down, 0.8 s bend');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} measure ${JSON.stringify(ex.checks.measure)}`);
