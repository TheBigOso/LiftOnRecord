// Deep Hindu Squat: feet hip width, arms
// forward; squat all the way down (about 135 degrees of knee flexion) with the heels rising onto the balls of the feet
// in the lower half while the arms sweep down beside the legs; drive up through the balls of the feet, heels returning
// to the floor and the arms swinging forward again. Bilateral.
// Upper half: the squat family (squat.js author, feet flat, planted). Lower half: the b6-03 squatAuthor with the heels
// raised 35 degrees about the ball of the foot; those keys drop the foot contacts (IK weight 0) and hold the fitted leg
// channels, so the heels lift and lower smoothly between the two sets.
const L = require('./lib');
const { r1, clone } = L;
const F = require('./families/squat');
const S3 = require('./families/b6-03');
const B = require('./families/b7-34');
const H = require('./families/hips');
const meta = require('./meta/deep-hindu-squat.json');
const ID = 'deep-hindu-squat', E = (k, d) => +(process.env[k] ?? d);
const STANCE = 12, TOE = 8, PITCH = E('PITCH', 35), KB = E('KB', 135);
const arms = (p, f) => { for (const s of ['r', 'l']) { p.ch[`shoulder_${s}`] = { plane: r1(88 - 70 * f), elev: r1(86 - 58 * f), axial: 0 }; p.ch[`elbow_${s}`] = { flex: r1(8 + 6 * f) }; p.ch[`wrist_${s}`] = { pron: r1(10 + 60 * f), flex: 0, dev: 0 }; } p.ch.sc_r = { protract: r1(8 - 6 * f), elevate: 2 }; p.ch.sc_l = clone(p.ch.sc_r); return p; };
const common = { stance: STANCE, toe: TOE, kneeTop: 3, pitchBottom: -E('PIT', 22), backBottom: -E('BACK', 16), kneeOut: 1, spine: { l5: -6, t12: -4, t6: 2 }, lead: 1.4, armsFn: arms, settle: 0 };
// flat-foot squat to the knee angle where the heels start to rise
const flat = F.author(Object.assign({}, common, { kneeBottom: E('KF', 80), pitchBottom: -E('PIT', 22) * 0.5, backBottom: -E('BACK', 16) * 0.5, depths: { stand: 0, f20: 0.5, bottom: 1 }, keyframes: [{ t: 0, pose: 'stand' }] }), meta);
flat.poses.f40 = flat.poses.bottom; delete flat.poses.bottom;
const heel = S3.squatAuthor(Object.assign({}, common, { heel: { pitch: PITCH }, footX: E('FX', 4), kneeBottom: KB, depths: { stand: 0, h60: 0.6, h80: 0.8, bottom: 1 }, keyframes: [{ t: 0, pose: 'bottom' }] }), meta);
const poses = Object.assign({}, flat.poses);
for (const n of ['h60', 'h80', 'bottom']) { const p = clone(heel.poses[n]); for (const k of Object.values(p.ik)) k.weight = 0; poses[n] = p; }
const keyframes = [{ t: 0, pose: 'stand' }, { t: 0.6, pose: 'stand' }, { t: 1.0, pose: 'f20' }, { t: 1.4, pose: 'f40' }, { t: 1.8, pose: 'h60' }, { t: 2.2, pose: 'h80' }, { t: 2.6, pose: 'bottom' },
  { t: 2.9, pose: 'bottom' }, { t: 3.25, pose: 'h80' }, { t: 3.6, pose: 'h60' }, { t: 3.95, pose: 'f40' }, { t: 4.3, pose: 'f20' }, { t: 4.7, pose: 'stand' }, { t: 6, pose: 'stand' }];
const ex = Object.assign(clone(flat.ex), { poses, keyframes, contacts: flat.contacts });
ex.timeline = Object.assign({}, meta.timeline, { phases: [
  { id: 'setup', label: 'Stand tall, arms forward', start: 0, end: 0.6, breath: 'natural', cue: 'c1' },
  { id: 'lower', label: 'Squat deep, heels rise', start: 0.6, end: 2.6, breath: 'inhale', cue: 'c2' },
  { id: 'bottom', label: 'Deep, on the balls of the feet', start: 2.6, end: 2.9, breath: 'hold', cue: 'c3' },
  { id: 'rise', label: 'Drive up, heels down, arms forward', start: 2.9, end: 4.7, breath: 'exhale', cue: 'c4' },
  { id: 'reset', label: 'Stand tall', start: 4.7, end: 6, breath: 'natural', cue: 'c5' }] });
ex.checks = Object.assign({}, ex.checks, { stillJoints: ['toe_r', 'toe_l'] });
// loop scan: floor, planted feet (flat part), toe-joint drift, ankle range
const rep = H.loopReport(ex, { planted: ['leg_r', 'leg_l'] });
let toe = 0; const tl = L.R.buildTimeline(ex), W0 = L.R.evalPose(L.rig, tl.pose(0), ex.contacts);
for (let i = 0; i <= 600; i++) { const W = L.R.evalPose(L.rig, tl.pose((i / 600) * 6), ex.contacts); for (const j of ['toe_r', 'toe_l']) toe = Math.max(toe, L.V.len(L.V.sub(W[j].p, W0[j].p))); }
if (toe > 0.05) ex.checks.stillJoints = [];
const Wt = L.fk(poses.stand, ex.contacts), Wb = L.fk(poses.bottom, ex.contacts);
const set = B.setKin(ex);
set('Stance width', 'setup', `${2 * STANCE} cm (hip width), toes out ${TOE}°`);
set('Knee flexion', 'setup', `≈${Math.round(F.kneeOf(Wt, 'r'))}°`); set('Knee flexion', 'peak', `≈${Math.round(F.kneeOf(Wb, 'r'))}° with the heels ${PITCH}° up`);
set('Hip flexion', 'setup', `≈${Math.round(poses.stand.ch.hip_r.flex)}°`); set('Hip flexion', 'peak', `≈${Math.round(poses.bottom.ch.hip_r.flex)}° (joint channel, as in the HUD)`);
set('Trunk inclination', 'setup', `≈${Math.round(F.trunkLean(Wt))}°`); set('Trunk inclination', 'peak', `≈${Math.round(F.trunkLean(Wb))}° forward`);
set('Arms', 'setup', 'Reaching forward at shoulder height'); set('Arms', 'peak', 'Swept down beside the legs at the bottom, forward again on the way up');
set('Tempo', 'setup', 'Stand 0.6 s'); set('Tempo', 'peak', '2.0 s down, 0.3 s at the bottom, 1.8 s up, 1.3 s reset');
const pk = B.peak(ex);
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} toe ${toe.toFixed(3)} ${JSON.stringify(pk)} flat ${JSON.stringify({ dorsi: flat.report.dorsi, knee: flat.report.knee })}`);
B.fail(ID, [rep.floor < -0.5 && 'floor', rep.slide > 0.05 && 'feet slide', rep.dorsiR[1] > 35 && 'ankle past dorsiflexion limit', (pk.peak < ex.checks.measure.min || pk.peak > ex.checks.measure.max) && `measure ${pk.peak}`, ...B.limits(ex)]);
