// Dumbbell Rotation Reverse Fly: bent-over standing form as the
// rear delt fly (feet hip width and planted, knees soft, hip hinge with a flat back, trunk about 17 degrees above
// horizontal). The dumbbells hang under the shoulders with the palms facing back (pronated, handles in line across the
// body). The arms sweep out to the sides with soft elbows to about level with the back while the forearms rotate so the
// palms end facing the floor with the thumbs toward the head (neutral-to-the-trunk); the rotation reverses on the way
// down. Bilateral, a dumbbell in each hand (handle grip). Built as author-dumbbell-rear-delt-fly.js with the bottom solved
// palms back and the forearm rotation interpolated through the sweep.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const F = require('./families/b3-shoulders');
const meta = require('./meta/dumbbell-rotation-reverse-fly.json');

const TRUNK = 17; // pelvis-to-C7 line above horizontal
const base = F.hinge({ stance: 13, knee: 24, trunk: TRUNK });
const W0 = L.fk(base.pose, base.contacts), D2R = Math.PI / 180;
const PLANE0 = 86, PLANE1 = -4, ELEV0 = 90 - TRUNK - 2, ELEV1 = 78;
const bottom = F.armKeys(base.pose, [{ name: 'bottom', plane: PLANE0, elev: ELEV0, axial: -PLANE0, flex: 16, pron: 160, palm: [-1, 0, 0], sc: { protract: 6, elevate: 0 } }], base.contacts);
const B = bottom.poses.bottom, AX = B.ch.shoulder_r.axial, PRON = B.ch.wrist_r.pron, P0 = B.ch.shoulder_r.plane, E0 = B.ch.shoulder_r.elev;
const PRON_T = PRON - 85; // palms down, thumbs toward the head at the top
const err = bottom.err, poses = { bottom: B };
for (const [name, f] of [['r25', 0.25], ['r50', 0.5], ['r75', 0.75], ['top', 1]]) {
  const p = clone(B), k = f * f * (3 - 2 * f) * 0.3 + f * 0.7;
  p.ch.shoulder_r = { plane: r1(P0 + (PLANE1 - P0) * f), elev: r1(E0 + (ELEV1 - E0) * k), axial: AX };
  p.ch.elbow_r = { flex: r1(16 + 4 * f) }; p.ch.wrist_r = { pron: r1(PRON + (PRON_T - PRON) * f), flex: 0, dev: 0 };
  p.ch.sc_r = { protract: r1(6 - 20 * f), elevate: 0 };
  poses[name] = F.mirrorArm(p);
}
poses.squeeze = clone(poses.top); poses.squeeze.ch.sc_r.protract = poses.squeeze.ch.sc_l.protract = r1(poses.top.ch.sc_r.protract - 2);
const keyframes = [{ t: 0, pose: 'bottom' }, { t: 0.8, pose: 'bottom' }, { t: 1.2, pose: 'r25' }, { t: 1.55, pose: 'r50' }, { t: 1.9, pose: 'r75' }, { t: 2.3, pose: 'top' },
  { t: 2.55, pose: 'squeeze' }, { t: 2.8, pose: 'top' }, { t: 3.3, pose: 'r75' }, { t: 3.8, pose: 'r50' }, { t: 4.3, pose: 'r25' }, { t: 4.8, pose: 'bottom' }, { t: 5.6, pose: 'bottom' }];

const ex = H.module_(meta, base.contacts, poses, keyframes);
ex.props = clone(F.DUMBBELLS);
const rep = F.scan(ex);
F.gate('dumbbell-rotation-reverse-fly', rep);

const Wb = L.fk(poses.bottom, base.contacts), Wt = L.fk(poses.top, base.contacts);
const elbowAng = (W) => 180 - V.angle(V.sub(W.shoulder_r.p, W.elbow_r.p), V.sub(W.wrist_r.p, W.elbow_r.p));
const trunkUp = (W) => Math.atan2(W.neck_c7.p[1] - W.pelvis.p[1], W.neck_c7.p[0] - W.pelvis.p[0]) / D2R;
const armFromDown = (W) => V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), [0, -1, 0]); // world: 0 = hanging, 90 = level
const set = H.setKin(ex);
set('Trunk inclination', 'setup', `≈${Math.round(trunkUp(Wb))}° above horizontal (≈${Math.round(90 - trunkUp(Wb))}° from vertical)`); set('Trunk inclination', 'peak', 'unchanged');
set('Horizontal abduction', 'setup', `arms hanging (upper arm ≈${Math.round(armFromDown(Wb))}° from vertical)`); set('Horizontal abduction', 'peak', `upper arm ≈${Math.round(armFromDown(Wt))}° from vertical, about level with the back`);
set('Elbow flexion', 'setup', `≈${Math.round(elbowAng(Wb))}°`); set('Elbow flexion', 'peak', `≈${Math.round(elbowAng(Wt))}°`);
set('Grip', 'setup', `palms facing back, handles in line (pron ${PRON})`); set('Grip', 'peak', `palms down, thumbs toward the head (pron ${PRON_T}): about 85° of forearm rotation`);
set('Knee flexion', 'setup', `≈${Math.round(rep.kneeR[0])}°`); set('Knee flexion', 'peak', 'unchanged');
set('Tempo', 'setup', 'Hold the hinge 0.8 s'); set('Tempo', 'peak', '1.5 s up, 0.5 s squeeze, 2.0 s down');
console.log(`Dumbbell Rotation Reverse Fly: wrote ${L.write(ex)}\n  ${JSON.stringify({ err, root: base.pose.root, ...rep })}`);
