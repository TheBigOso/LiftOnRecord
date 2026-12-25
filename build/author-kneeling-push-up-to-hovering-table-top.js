// Kneeling Push-up to Hovering Table Top:
// on hands and knees in a table top (hands under the shoulders, knees under the hips, toes tucked under).
// Bend the elbows and lower the chest toward the floor (kneeling push-up from the table top), press back up, then press
// the toes and hands into the floor and lift the knees a few centimetres to hover (bear plank), hold, and set the knees
// back down. Hands planted (arm contacts, palms flat), feet planted on the balls of the feet with the heels up (leg
// contacts, lunge-family heel-up foot); each key solves the root (x, y, pitch) for a knee height, the knee staying over
// its floor spot, and the arm length; the leg and arm IK do the rest. Bilateral.
const L = require('./lib');
const { R, V, r1, clone, rig } = L;
const H = require('./families/hips');
const P = require('./families/prone');
const B = require('./families/b4-floorpush');
const LU = require('./families/lunge');
const X14 = require('./families/b6-14');
const F = require('./families/b7-17');
const ID = 'kneeling-push-up-to-hovering-table-top', ENV = (k, d) => +(process.env[k] ?? d);

const meta = F.meta({
  id: ID, name: 'Kneeling Push-up to Hovering Table Top', url: '', refTitle: 'Kneeling Push-up to Hovering Table Top',
  aliases: ['Table-top push-up to bear hover', 'Quadruped push-up with knee hover', 'Box push-up to bear plank'], bodyPart: 'Chest', secondary: ['Shoulders', 'Triceps', 'Core'], equipment: ['Body weight', 'Exercise mat'],
  mechanics: 'Compound (push-up plus isometric core hold)', plane: 'Sagittal', side: 'bilateral', cam: 'side', difficulty: 'Beginner',
  muscles: { target: ['pec*', 'triceps*', 'core'], synergist: ['ant_deltoid*', 'serratus*', 'quads*', 'hip_flexors*'], stabilizer: ['obliques*', 'spinal_extensors*', 'glute_max*', 'forearm_flexors*'] },
  notes: { pec: 'Lowers and presses the chest (Kim 2016).', triceps: 'Straighten the elbows.', core: 'Holds the back flat in the hover (Oliva-Lozano 2020).', ant_deltoid: 'Helps press.', serratus: 'Keeps the shoulder blades on the ribs.', quads: 'Hold the knees just off the floor.', hip_flexors: 'Hold the hips at 90 degrees in the hover.', obliques: 'Resist twisting.', spinal_extensors: 'Keep the back flat.', glute_max: 'Steadies the hips.', forearm_flexors: 'Press the fingers into the floor.' },
  breathing: ['Breathe in as you lower, breathe out as you press and lift the knees; breathe steadily in the hover.', 'About 1.2 s down, 0.9 s up, 1.2 s hover'],
  rx: { sets: '2-3', reps: '6-10', tempo: '2-0-1-2 (hover)', progression: 'Longer hovers, then full push-ups' },
  phases: [
    { id: 'setup', label: 'Table top', end: 0.6, cue: 'Hands under the shoulders, knees under the hips, toes tucked, back flat.', w: 0.2 },
    { id: 'lower', label: 'Lower the chest', end: 1.8, breath: 'inhale', cue: 'Bend the elbows and lower the chest toward the floor.', w: 0.65 },
    { id: 'bottom', label: 'Bottom', end: 2.1, breath: 'hold', cue: 'Elbows about 45 degrees from the body.', w: 0.7 },
    { id: 'press', label: 'Press up', end: 3.0, breath: 'exhale', cue: 'Press back up to long arms.', w: 0.75 },
    { id: 'hover', label: 'Lift the knees', end: 3.6, breath: 'exhale', cue: 'Press the hands and toes down and lift the knees a few centimetres.', w: 0.9 },
    { id: 'hold', label: 'Hover', end: 4.8, cue: 'Hold with a flat back; knees just off the floor.', w: 1 },
    { id: 'down', label: 'Knees down', end: 5.3, breath: 'inhale', cue: 'Set the knees back down softly.', w: 0.4 },
    { id: 'reset', label: 'Table top', end: 5.8, cue: 'Reset; repeat.', w: 0.2 },
  ],
  mistakes: [['Hips shooting up in the hover', 'Lift the knees only a few centimetres; hips stay level with the shoulders.'], ['Elbows flaring out', 'Keep them about 45 degrees from the body.'], ['Back sagging', 'Brace the abs.'], ['Dropping the knees hard', 'Set them down with control.']],
  kin: [['Elbow flexion', 'About 90 degrees at the bottom (Kim 2016)', ['kim2016']], ['Knee height', 'Knees 2-5 cm off the floor in the hover (standard technique)', []], ['Back', 'Flat, level with the floor (clinical opinion)', []], ['Hip angle', 'About 90 degrees in the table top and hover', []], ['Tempo', 'Controlled push-up, 1-2 s hover (clinical opinion)', []]],
  sources: ['kim2016', 'oliva2020'],
  safety: { cautions: ['Wrist pain: press through the knuckles or use push-up handles (clinical opinion).'], modify: ['Skip the hover.'], regressions: ['Table-top push-up only.'], progressions: ['Longer hover; push-up from the hover.'] },
  props: [{ id: 'mat', kind: 'mat', center: [5, 0, 0], size: [150, 0.6, 70] }],
  checks: { stillJoints: ['wrist_r', 'wrist_l', 'ankle_r', 'ankle_l'], plantedContacts: ['arm_r', 'arm_l', 'leg_r', 'leg_l'] },
});

const A = P.allFours({ HAND_BACK: -3 });
const KY = r1(A.Wf.knee_r.p[1] + 0.3), KX = 0, HZ = r1(A.Wf.hip_r.p[2]);
const PITCH = ENV('PITCH', 82), FQ = H.footQ(PITCH, 0), SHANK = V.len(rig.byId.ankle_r.offset);
const ANK = r1(20 - B.footMin([0, 20, 10], FQ, 'r') + 0.1);
const AT = { r: [r1(KX - Math.sqrt(SHANK * SHANK - (ANK - KY) ** 2)), ANK, HZ], l: [r1(KX - Math.sqrt(SHANK * SHANK - (ANK - KY) ** 2)), ANK, -HZ] };
const qm = L.Q.mirrorZ(FQ);
const contacts = [A.contacts[0], A.contacts[1],
  Object.assign(L.legContact('r'), { label: 'Right foot (ball, toes tucked)', pole: [0.4, -1, 0], handRot: H.qArr(FQ) }),
  Object.assign(L.legContact('l'), { label: 'Left foot (ball, toes tucked)', pole: [0.4, -1, 0], handRot: H.qArr(qm) })];
const HT = A.HT;
function key({ knee, elbow, protract = 6, neck = -8 }) {
  const p = clone(A.fours); delete p.ik;
  p.ch.sc_r = { protract, elevate: 2 }; p.ch.sc_l = clone(p.ch.sc_r);
  p.ch.neck_c7 = { rot: 0, flex: r1(neck * 0.45) }; p.ch.head_c1 = { rot: 0, flex: r1(neck * 0.55) };
  p.ik = { leg_r: { target: AT.r, weight: 1 }, leg_l: { target: AT.l, weight: 1 } };
  const legOnly = contacts.slice(2);
  const s = L.solvePose(p, ['root.pos.0', 'root.pos.1', 'root.rot.pitch'], [
    (W) => [(W.knee_r.p[1] - (KY + knee)) * 3, (W.knee_r.p[0] - (AT.r[0] + Math.sqrt(SHANK * SHANK - (KY + knee - ANK) ** 2))) * 2, (V.len(V.sub(W.shoulder_r.p, HT.r)) - L.reach(elbow)) * 3],
  ], { iters: 500, contacts: legOnly });
  let q = s.pose;
  q.ik = { arm_r: { target: HT.r, weight: 1 }, arm_l: { target: HT.l, weight: 1 }, leg_r: { target: AT.r, weight: 1 }, leg_l: { target: AT.l, weight: 1 } };
  for (const sd of ['r', 'l']) { q = B.matchLeg(q, sd, contacts); q = B.matchArm(q, sd, contacts); }
  if (process.env.DBG) { const W = L.fk(q, contacts); console.log('key', knee, elbow, s.cost.toFixed(3), 'knee', W.knee_r.p.map(r1), 'sh-hand', r1(V.len(V.sub(W.shoulder_r.p, HT.r))), r1(L.reach(elbow))); }
  q.__cost = s.cost; return q;
}
const ease = (x) => x * x * (3 - 2 * x);
const TOP = 12, BOT = ENV('BOT', 95), HOV = ENV('HOV', 4);
const poses = {}, keyframes = []; let cost = 0;
const mk = (name, o) => { if (!poses[name]) { const q = key(o); cost = Math.max(cost, q.__cost); delete q.__cost; poses[name] = q; } return name; };
const add = (t, name) => keyframes.push({ t: +t.toFixed(3), pose: name });
const ph = meta.timeline.phases.map((p) => p.end);
mk('top', { knee: 0, elbow: TOP });
add(0, 'top'); add(ph[0], 'top');
for (let i = 1; i <= 4; i++) add(ph[0] + (ph[1] - ph[0]) * i / 4, mk(i === 4 ? 'bottom' : `d${i}`, { knee: 0, elbow: TOP + (BOT - TOP) * ease(i / 4), protract: r1(6 - 8 * ease(i / 4)), neck: -8 - 6 * ease(i / 4) }));
add(ph[2], 'bottom');
for (let i = 1; i <= 3; i++) add(ph[2] + (ph[3] - ph[2]) * i / 3, i === 3 ? 'top' : `d${4 - i}`);
for (let i = 1; i <= 3; i++) add(ph[3] + (ph[4] - ph[3]) * i / 3, mk(i === 3 ? 'hover' : `h${i}`, { knee: HOV * ease(i / 3), elbow: TOP, protract: 8 }));
add(ph[5] - 0.6, mk('hover2', { knee: HOV + 0.3, elbow: TOP, protract: 9 })); add(ph[5], 'hover');
add(ph[5] + (ph[6] - ph[5]) * 0.5, 'h2'); add(ph[6] - 0.08, mk('touch', { knee: 0.2, elbow: TOP })); add(ph[6], 'top'); add(ph[7], 'top');
X14.wrapPoses(poses);
const ex = H.module_(meta, contacts, poses, keyframes);
const rep = H.loopReport(ex, { planted: ['arm_r', 'arm_l', 'leg_r', 'leg_l'] });
const Wt = L.fk(poses.top, contacts), Wb = L.fk(poses.bottom, contacts), Wh = L.fk(poses.hover, contacts);
const elbowOf = (W) => Math.round(180 - V.angle(V.sub(W.shoulder_r.p, W.elbow_r.p), V.sub(W.wrist_r.p, W.elbow_r.p)));
const kneeGap = (W) => r1(Math.min(H.bottomOf(W, 'knee_r') ?? 99, 99));
const back = (W) => Math.round(Math.atan2(W.neck_c7.p[1] - W.pelvis.p[1], W.neck_c7.p[0] - W.pelvis.p[0]) / R.DEG);
const hipAng = (W) => Math.round(V.angle(V.sub(W.neck_c7.p, W.pelvis.p), V.sub(W.knee_r.p, W.hip_r.p)));
const set = H.setKin(ex);
set('Elbow flexion', 'setup', `≈${elbowOf(Wt)}° (arms long)`); set('Elbow flexion', 'peak', `≈${elbowOf(Wb)}° at the bottom; chest ${r1(B.chestMinY(Wb))} cm off the floor`);
set('Knee height', 'setup', `Knees on the mat (knee joint ${r1(Wt.knee_r.p[1])} cm up)`); set('Knee height', 'peak', `Knees lifted ${r1(Wh.knee_r.p[1] - Wt.knee_r.p[1])} cm in the hover`);
set('Back', 'setup', `Pelvis-to-neck line ${back(Wt)}° from level`); set('Back', 'peak', `${back(Wh)}° in the hover; ${back(Wb)}° at the bottom of the push-up`);
set('Hip angle', 'setup', `Trunk-to-thigh ≈${hipAng(Wt)}°`); set('Hip angle', 'peak', `≈${hipAng(Wh)}° in the hover`);
set('Tempo', 'setup', 'Table top 0.6 s'); set('Tempo', 'peak', '1.2 s down, 0.3 s pause, 0.9 s up, 0.6 s lift, 1.2 s hover, 0.5 s down');
const pk = F.fit(ex, 'rootTravel', 2);
console.log(`${ID}: wrote ${L.write(ex)} solve ${cost.toFixed(3)} elbow ${elbowOf(Wt)}->${elbowOf(Wb)} back ${back(Wt)}/${back(Wb)}/${back(Wh)} hip ${hipAng(Wt)} hover ${r1(Wh.knee_r.p[1] - Wt.knee_r.p[1])} travel ${pk.toFixed(1)}\n  ${JSON.stringify(rep)}`);
X14.finishChecks(ex, ID, rep);
F.fail(ID, [...(rep.slide > 0.05 ? [`planted contacts slide ${rep.slide}`] : []), ...(cost > 0.5 ? [`root solve off (${cost.toFixed(2)})`] : [])]);
