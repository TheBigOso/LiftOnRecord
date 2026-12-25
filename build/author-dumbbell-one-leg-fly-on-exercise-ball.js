// Dumbbell One Leg Fly on Exercise Ball:
// upper back on a 55 cm stability ball (gear pack stability_ball), hips lifted level with the shoulders and
// knees, left foot flat (planted leg contact), right leg lifted straight in line with the body (build/families/b8-45.js
// ballBridge raise 'r'). Neutral grip; the arms open in a wide arc with the elbows held at a soft fixed bend until the
// upper arms are about level with the shoulders, pause, then sweep back up. Fly path from b3-chest.js flyPath, keys from
// repKeys (as author-dumbbell-fly.js). Arms bilateral; authored with the right leg raised (the player mirrors).
const L = require('./lib');
const { V, r1 } = L;
const B = require('./families/b8-45');
const CH = require('./families/b3-chest');
const CU = require('./families/b3-curls');
const H = require('./families/hips');
const meta = require('./meta/dumbbell-one-leg-fly-on-exercise-ball.json');
const E = (k, d) => +(process.env[k] ?? d);
const { base, contacts, ball, sph, foot } = B.ballBridge({ raise: 'r' });
const T = CH.phaseT(meta), elbow = 22, dip = E('DIP', 6), toFeet = 10, topOut = 0.06;
const W0 = L.fk(base, contacts), Fr = CH.trunkFrame(W0);
const dTop = V.norm(V.add([0, 1, 0], V.scale(Fr.w, topOut))), dBot = CH.upperArmDir(Fr, 90 - toFeet, dip);
const path = CH.flyPath(base, { dTop, dBot, elbow, n: 6 }).map((k) => ({ f: 1 - k.f, pose: CH.mirrorArm(CH.strip(k.pose)) })).reverse();
const settle = CH.mirrorArm(CH.strip(CH.flyPath(base, { dTop, dBot: CH.upperArmDir(Fr, 90 - toFeet, dip - 1.5), elbow, n: 1 })[1].pose));
const { poses, keyframes } = CH.repKeys(path, T, settle);
const ex = H.module_(meta, contacts, poses, keyframes);
ex.props = [ball, CH.dumbbellProp('r'), CH.dumbbellProp('l')];
const rep = CU.loopCheck(ex, {}), sl = B.sphereLoop(ex, sph, { sides: ['r', 'l'] });
const Wt = L.fk(poses.top, contacts), Wb = L.fk(poses.bottom, contacts), set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
const fromVert = (W) => V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), [0, 1, 0]);
const row = ex.exercise.kinematics.find((k) => k.measure.startsWith('Bench angle')); row.measure = 'Support (ball bridge)'; row.norm = 'Upper back on the ball, hips held about level with the shoulders and knees (clinical opinion)'; row.sources = [];
set('Support', 'setup', `55 cm ball under the shoulder blades; hips ${r1(W0.pelvis.p[1])} cm up (left hip ${base.ch.hip_l.flex}°), right leg straight in line`); set('Support', 'peak', 'Unchanged (the trunk and legs do not move)');
set('Elbow flexion', 'setup', `${d(CH.elbowFlexOf(Wt))} flexion`); set('Elbow flexion', 'peak', `${d(CH.elbowFlexOf(Wb))} at the bottom (fixed soft bend)`);
set('Arm opening', 'setup', `Upper arm ${d(fromVert(Wt))} from vertical`); set('Arm opening', 'peak', `${d(fromVert(Wb))} from vertical at the bottom, ${toFeet}° toward the hips`);
set('Upper arm depth', 'setup', '–'); set('Upper arm depth', 'peak', `${d(CH.armDip(Wb))} below the back line`);
set('Grip', 'setup', 'Neutral (palms facing) over the chest'); set('Grip', 'peak', 'Palms up at the bottom');
set('Knee flexion', 'setup', `Left knee ${d(H.kneeOf(W0, 'l'))} (foot planted); right knee ${d(H.kneeOf(W0, 'r'))}`); set('Knee flexion', 'peak', 'Unchanged');
set('Tempo', 'setup', `Top ${T.h} s`); set('Tempo', 'peak', `${r1(T.b - T.h)} s down, ${r1(T.p - T.b)} s stretch, ${r1(T.r - T.p)} s up, ${r1(T.D - T.r)} s squeeze`);
ex.checks.plantedContacts = ['leg_l'];
B.finish(ex, { pad: 4, extra: { rep, sl }, fails: [rep.body.d < -0.5 ? 'dumbbell into the body' : null, sl.body.d < -1.5 ? 'body into the ball' : null, sl.db < 0.5 ? 'dumbbell into the ball' : null, rep.dbFloor < 0 ? 'dumbbell floor' : null].filter(Boolean) });
