// Dumbbell Hammer Press on Exercise Ball:
// upper back on a 55 cm stability ball (gear pack stability_ball), hips lifted about level with the knees, feet
// flat (planted leg contacts) - the ball bridge of build/families/b8-45.js ballBridge. Neutral grip (palms facing): the
// dumbbells lower beside the chest with the elbows tucked about 30 degrees and press straight up over the shoulders. Press
// path from b6-04.js pressPathAx (neutral handle axis), rep keys from b3-chest.js repKeys, as
// author-dumbbell-lying-hammer-press.js; with no bench under the arms the upper arms may dip a little below the back line.
// Bilateral; the left arm mirrors the right.
const L = require('./lib');
const { V, r1 } = L;
const B = require('./families/b8-45');
const F = require('./families/b6-04');
const CH = require('./families/b3-chest');
const CU = require('./families/b3-curls');
const H = require('./families/hips');
const meta = require('./meta/dumbbell-hammer-press-on-exercise-ball.json');
const E = (k, d) => +(process.env[k] ?? d);
const { base, contacts, ball, sph, foot } = B.ballBridge({});
const T = CH.phaseT(meta), flare = E('FLARE', 30), dip = E('DIP', 18), topTilt = [0.03, 1, 0.06];
const raw = F.pressPathAx(base, { flare, dip, topDir: topTilt, axAt: F.AX.neutral, n: 6 });
const fin = (p) => CH.mirrorArm(CH.strip(p));
const path = raw.map((k) => ({ f: k.f, pose: fin(k.pose) }));
const settle = fin(F.pressPathAx(base, { flare, dip: dip - 1.5, topDir: topTilt, axAt: F.AX.neutral, n: 1, seeds: [{ shoulder_r: raw[0].pose.ch.shoulder_r, elbow_r: raw[0].pose.ch.elbow_r, wrist_r: raw[0].pose.ch.wrist_r }] })[0].pose);
const { poses, keyframes } = CH.repKeys(path, T, settle);
const ex = H.module_(meta, contacts, poses, keyframes);
ex.props = [ball, CH.dumbbellProp('r'), CH.dumbbellProp('l')];
const rep = CU.loopCheck(ex, {}), sl = B.sphereLoop(ex, sph, { sides: ['r', 'l'] });
const W0 = L.fk(base, contacts), Wt = L.fk(poses.top, contacts), Wb = L.fk(poses.bottom, contacts), set = H.setKin(ex), d = F.d0;
const dbT = CH.dbAt(Wt, 'r'), dbB = CH.dbAt(Wb, 'r');
set('Grip', 'setup', `Neutral: handles along the trunk, dumbbell centres ${r1(2 * dbT.c[2])} cm apart at the top`); set('Grip', 'peak', `Neutral beside the chest, centres ${r1(2 * dbB.c[2])} cm apart`);
set('Elbow flexion', 'setup', `${d(CH.elbowFlexOf(Wt))} (arms straight, not locked)`); set('Elbow flexion', 'peak', `${d(CH.elbowFlexOf(Wb))} at the bottom`);
set('Elbow tuck', 'setup', 'Arms vertical over the shoulders'); set('Elbow tuck', 'peak', `${d(CH.elbowFlare(Wb))} from the trunk at the bottom; upper arm ${d(CH.armDip(Wb))} below the back line`);
set('Knee flexion', 'setup', `${d(H.kneeOf(W0, 'r'))}, feet ${2 * foot[2]} cm apart; hips ${r1(W0.pelvis.p[1])} cm up (hip ${base.ch.hip_r.flex}°)`); set('Knee flexion', 'peak', 'Unchanged (feet planted, hips held up)');
set('Tempo', 'setup', `Top ${T.h} s`); set('Tempo', 'peak', `${r1(T.b - T.h)} s down, ${r1(T.p - T.b)} s pause, ${r1(T.r - T.p)} s up, ${r1(T.D - T.r)} s at the top`);
ex.checks.measure = { name: 'trunkFlexion', min: 0, max: 180 };
B.finish(ex, { pad: 4, extra: { rep, sl, costs: raw.map((k) => +k.pose.__cost.toFixed(3)) }, fails: [rep.body.d < -0.5 ? 'dumbbell into the body' : null, sl.body.d < -1.5 ? 'body into the ball' : null, sl.db < 0.5 ? 'dumbbell into the ball' : null, rep.dbFloor < 0 ? 'dumbbell floor' : null].filter(Boolean) });
