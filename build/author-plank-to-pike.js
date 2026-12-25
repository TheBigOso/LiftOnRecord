// Plank to Pike: from a high plank
// (hands under the shoulders, arms straight, feet hip width on the balls of the feet, body in one line), drive the hips up
// and back into a pike (inverted V) with the legs and arms straight, pushing the chest toward the thighs; pause, then lower
// the hips back into the plank. Hands and feet stay planted (constant IK targets). Bilateral. Pike keys as in
// author-front-plank-to-toe-tap.js: each key solves the root (x, y, pitch), the hip flexion and the lumbar / thoracic
// flexion so the straight legs and straight arms keep their lengths at a given hip rise.
const L = require('./lib');
const { V, r1, clone } = L;
const PR = require('./families/prone');
const H = require('./families/hips');
const S = require('./families/b6-18');
const B = require('./families/b7-30');
const P = require('./families/b8-64');
const ID = 'plank-to-pike';
const both = P.M.both;
const meta = P.meta({
  id: ID, name: 'Plank to Pike', url: '',
  aliases: ['High plank to pike', 'Plank pike-up', 'Plank to downward dog (strength)'], bodyPart: 'Waist (abdominals)', secondary: ['Hips (hip flexors)', 'Shoulders', 'Serratus'], equipment: ['Body weight', 'Mat'], difficulty: 'Beginner',
  mechanics: 'Compound (hip flexion and shoulder flexion from a plank, trunk braced)', plane: 'Sagittal', side: 'bilateral',
  muscles: { target: ['core', ...both('hip_flexors')], synergist: both('ant_deltoid', 'serratus', 'quads'), stabilizer: both('triceps', 'lats', 'pec', 'obliques', 'upper_traps'), lengthened: both('hamstrings', 'calves') },
  notes: { core: 'The abdominals lift the hips and flex the trunk toward the legs (clinical opinion).', hip_flexors: 'Pull the trunk and legs together into the pike (clinical opinion).', ant_deltoid: 'Flexes the shoulders as the body moves back over the hands (clinical opinion).', serratus: 'Holds the shoulder blades against the ribs (clinical opinion).', quads: 'Keep the knees straight (clinical opinion).', triceps: 'Keep the elbows straight (clinical opinion).', lats: 'Control the shoulders on the way down (clinical opinion).', pec: 'Steadies the shoulders (clinical opinion).', obliques: 'Keep the hips square (clinical opinion).', upper_traps: 'Hold the shoulders up as the arms go overhead (clinical opinion).', hamstrings: 'Lengthened in the pike (clinical opinion).', calves: 'Lengthened as the heels press toward the floor (clinical opinion).' },
  breathing: { pattern: 'Breathe out as the hips lift, breathe in as you lower back into the plank.', cadence: 'About 1.2 s up, short pause, 1.2 s down' },
  rx: { reps: '8-12', tempo: 'About 1.2 s up, 1 s pause, 1.2 s down', progression: 'Slower lowering, then feet on sliders or a stability ball' },
  phases: [
    { id: 'setup', label: 'High plank', end: 0.6, cue: 'High plank: hands under the shoulders, arms straight, feet hip width, body in one line.', w: 0.5 },
    { id: 'pike', label: 'Pike up', end: 1.9, breath: 'exhale', cue: 'Drive the hips up and back into an inverted V, legs and arms straight, chest toward the thighs.', w: 1 },
    { id: 'hold', label: 'Pause in the pike', end: 2.5, breath: 'hold', cue: 'Pause with the hips high, heels pressing down.', w: 0.8 },
    { id: 'lower', label: 'Back to the plank', end: 3.8, breath: 'inhale', cue: 'Lower the hips under control into one straight line.', w: 0.6 },
    { id: 'reset', label: 'Plank', end: 4.4, cue: 'Hold the plank briefly, then repeat.', w: 0.5 },
  ],
  mistakes: [['Bending the knees or elbows', 'Keep both straight; pike less high if the hamstrings are tight.'], ['Sagging back into the plank', 'Lower under control and stop in a straight line.'], ['Shoulders shrugging to the ears', 'Push the floor away and keep the neck long.'], ['Hips swaying', 'Lift straight up and back.']],
  kin: [['Pike', 'Hips lifted high, trunk-to-leg angle closing toward 90 degrees or less (clinical opinion)', []], ['Arms', 'Straight; shoulders move from over the hands to in line with the trunk (clinical opinion)', []], ['Feet', 'Planted (clinical opinion)', []], ['Tempo', 'About 1.2 s each way (clinical opinion)', []]],
  safety: { cautions: ['Wrist or shoulder pain: shorten the range or do it on the forearms.', 'Low back or hamstring discomfort: bend the knees slightly.'], modify: ['Smaller pike.', 'Knees slightly bent.'], regressions: ['Forearm plank to pike.', 'Downward dog hold.'], progressions: ['Feet on sliders (pike slide).', 'Stability ball pike.', 'Pike push-up.'] },
  act: { core: [0.4, 0.8], hip_flexors: [0.2, 0.7], ant_deltoid: [0.3, 0.6], serratus: [0.3, 0.55], quads: [0.2, 0.35], triceps: [0.2, 0.35], lats: [0.1, 0.3], pec: [0.15, 0.3], obliques: [0.15, 0.35], upper_traps: [0.15, 0.35] },
  props: [{ id: 'mat', kind: 'mat', center: [3, 0, 0], size: [190, 0.6, 62] }], cam: 'side',
  guides: [{ id: 'hips', kind: 'path', joint: 'pelvis', from: 0.6, to: 1.9, label: 'Hips up and back' }],
  checks: { stillJoints: [], plantedContacts: ['arm_r', 'arm_l', 'leg_r', 'leg_l'], measure: { name: 'hipFlexion', min: 0, max: 0 } },
});
const PL = PR.plank();
const raw = clone(PL.pose); PR.head(raw, -14);
const W0r = L.fk(raw, PL.contacts);
const contacts = [
  Object.assign(clone(PL.contacts[0]), { pole: [-0.8, 0.1, 0.4] }), Object.assign(clone(PL.contacts[1]), { pole: [-0.8, 0.1, -0.4] }),
  Object.assign(L.legContact('r'), { pole: [0.3, -1, 0.08], handRot: PR.qArr(W0r.ankle_r.q) }), Object.assign(L.legContact('l'), { pole: [0.3, -1, -0.08], handRot: PR.qArr(W0r.ankle_l.q) }),
];
raw.ik.leg_r = { target: W0r.ankle_r.p.map(S.r3), weight: 1 }; raw.ik.leg_l = { target: W0r.ankle_l.p.map(S.r3), weight: 1 };
const plank0 = PR.fitAll(raw, contacts);
for (const s of ['r', 'l']) if (plank0.ch[`wrist_${s}`].pron <= -179.5) plank0.ch[`wrist_${s}`].pron = 180;
const W0 = L.fk(plank0, contacts);
const AR = plank0.ik.leg_r.target, AL = plank0.ik.leg_l.target, WL = plank0.ik.arm_l.target, WR = plank0.ik.arm_r.target;
const LEG = V.len(V.sub(W0.hip_r.p, W0.ankle_r.p)) - 0.4, ARML = V.len(V.sub(W0.shoulder_l.p, W0.wrist_l.p)) - 0.4;
const trunkLeg = (W) => 180 - V.angle(V.sub(W.neck_c7.p, W.pelvis.p), V.sub(W.ankle_r.p, W.hip_r.p));
function pike(rise) {
  const q = clone(plank0);
  const r = L.solvePose(q, ['root.pos.0', 'root.pos.1', 'root.rot.pitch', 'ch.hip_r.flex', 'ch.hip_l.flex', 'ch.spine_l5.flex', 'ch.spine_t12.flex'], [
    (W) => [(V.len(V.sub(W.hip_r.p, AR)) - LEG) * 4, (V.len(V.sub(W.hip_l.p, AL)) - LEG) * 4, (V.len(V.sub(W.shoulder_l.p, WL)) - ARML) * 4, (V.len(V.sub(W.shoulder_r.p, WR)) - ARML) * 4, (W.pelvis.p[1] - W0.pelvis.p[1] - rise) * 1],
    (W, p) => [(p.ch.spine_l5.flex - 0.3 * rise) * 0.1, (p.ch.spine_t12.flex - 0.2 * rise) * 0.1, Math.max(0, p.ch.spine_t12.flex - 25) * 3, Math.max(0, p.ch.spine_l5.flex - 30) * 3, (p.ch.hip_r.flex - p.ch.hip_l.flex) * 1],
  ], { iters: 600, contacts });
  let out = PR.fitAll(r.pose, contacts);
  for (const sd of ['r', 'l']) { for (const c of ['flex', 'abd', 'rot']) out.ch[`hip_${sd}`][c] = r1(L.wrap(out.ch[`hip_${sd}`][c])); out.ch[`knee_${sd}`].flex = r1(L.wrap(out.ch[`knee_${sd}`].flex)); out.ch[`ankle_${sd}`].dorsi = r1(L.wrap(out.ch[`ankle_${sd}`].dorsi)); }
  for (const [i, sd] of [[0, 'r'], [1, 'l']]) { const g = [{ [`shoulder_${sd}`]: clone(out.ch[`shoulder_${sd}`]), [`elbow_${sd}`]: clone(out.ch[`elbow_${sd}`]) }, { [`shoulder_${sd}`]: { plane: 90, elev: 120, axial: 0 }, [`elbow_${sd}`]: { flex: 5 } }]; out = H.fitArm(out, sd, contacts[i], out.ik[`arm_${sd}`].target, g); delete out.__cost; }
  out.__cost = r.cost;
  return out;
}
const RISE = +(process.env.RISE || 26);
const poses = { plank: plank0, p25: pike(RISE * 0.25), p50: pike(RISE * 0.5), p75: pike(RISE * 0.75), pk: pike(RISE), pkH: pike(RISE + 1) };
const costs = Object.fromEntries(Object.entries(poses).map(([k, p]) => [k, +(p.__cost || 0).toFixed(4)]));
for (const p of Object.values(poses)) delete p.__cost;
const keyframes = [[0, 'plank'], [0.6, 'plank'], [0.95, 'p25'], [1.25, 'p50'], [1.6, 'p75'], [1.9, 'pk'], [2.5, 'pkH'], [2.85, 'p75'], [3.15, 'p50'], [3.5, 'p25'], [3.8, 'plank'], [4.4, 'plank']].map(([t, pose]) => ({ t, pose }));
const ex = H.module_(meta, contacts, poses, keyframes);
const rep = H.loopReport(ex, { planted: ['arm_r', 'arm_l', 'leg_r', 'leg_l'] });
const Wt = L.fk(poses.pk, contacts);
const set = H.setKin(ex);
set('Pike', 'setup', `Plank line (trunk-to-leg ${S.deg(trunkLeg(W0))} off straight)`); set('Pike', 'peak', `Trunk-to-leg angle ${S.deg(180 - trunkLeg(Wt))}, hips ${r1(Wt.pelvis.p[1] - W0.pelvis.p[1])} cm higher, hip flexion ${S.deg(poses.pk.ch.hip_r.flex)}`);
set('Arms', 'setup', `Straight, shoulders ${r1(W0.shoulder_r.p[0] - WR[0])} cm from over the hands`); set('Arms', 'peak', `Straight; shoulders ${r1(WR[0] - Wt.shoulder_r.p[0])} cm behind the hands`);
set('Feet', 'setup', 'Hip width, on the balls of the feet'); set('Feet', 'peak', 'Planted');
set('Tempo', 'setup', '0.6 s plank'); set('Tempo', 'peak', '1.3 s up, 0.6 s pause, 1.3 s down');
B.setMeasure(ex, 'hipFlexion');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify({ costs, slide: rep.slide, floor: rep.floor, floorAt: rep.floorAt, hip: poses.pk.ch.hip_r, sp: [poses.pk.ch.spine_l5.flex, poses.pk.ch.spine_t12.flex], knee: poses.pk.ch.knee_r, lim: P.limits(poses) })}`);
P.fail(ID, [rep.slide > 0.05 && 'slide', rep.floor < -0.5 && 'floor', P.limits(poses).length && 'limits']);
