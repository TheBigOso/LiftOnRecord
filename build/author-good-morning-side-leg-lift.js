// Good Morning Side Leg Lift:
// bodyweight good morning followed by a standing side leg lift. Stand with the feet hip width, hands lightly behind the
// head. Hinge at the hips with a long spine and soft knees until the trunk is about 60 degrees forward, then drive the
// hips forward to stand tall; shift onto the left leg and lift the straight right leg out to the side, lower it, and
// repeat. Authored with the right leg lifting (the player mirrors). The left foot is planted (leg contact); the right
// leg is channel-driven (gear-g3attach standLeg: root height from the stance knee). In the hinge both legs carry the same
// channels so the right foot rests flat beside the left.
const L = require('./lib');
const { r1, clone, V } = L;
const H = require('./families/hips');
const F = require('./families/b7-22');
const G = require('./families/gear-g3attach');
const B16 = require('./families/b7-16');

const ID = 'good-morning-side-leg-lift';
const meta = F.meta({
  id: ID, name: 'Good Morning Side Leg Lift', url: '',
  aliases: ['Good morning to side leg raise', 'Hip hinge with lateral leg lift', 'Bodyweight good morning and abduction'], bodyPart: 'Hips (glutes, hamstrings)', secondary: ['Hamstrings', 'Gluteus medius (hip abductors)', 'Lower back (erectors)', 'Core'],
  equipment: ['Body weight'], difficulty: 'Beginner', mechanics: 'Compound (hip hinge, then hip abduction)', plane: 'Sagittal', side: 'right', cam: 'threeQuarter',
  muscles: { target: ['glute_max_r', 'glute_max_l', 'hamstrings_r', 'hamstrings_l', 'glute_med_r'], synergist: ['spinal_extensors_r', 'spinal_extensors_l', 'glute_med_l'], stabilizer: ['core', 'obliques_r', 'obliques_l', 'quads_l', 'calves_l'], lengthened: ['hamstrings_r', 'hamstrings_l'] },
  notes: { glute_max_r: 'Drives the hips forward out of the hinge (Boren 2011).', glute_max_l: 'Drives the hips forward out of the hinge (Boren 2011).', hamstrings_r: 'Lengthen under load in the hinge and pull the hips back up (clinical opinion).', hamstrings_l: 'Lengthen under load in the hinge and pull the hips back up (clinical opinion).', glute_med_r: 'Lifts the leg out to the side (Distefano 2009).', glute_med_l: 'Holds the pelvis level on the stance leg (Distefano 2009).', spinal_extensors_r: 'Hold the spine long in the hinge (clinical opinion).', spinal_extensors_l: 'Hold the spine long in the hinge (clinical opinion).', core: 'Braces the trunk (clinical opinion).', obliques_r: 'Keep the pelvis level during the lift (clinical opinion).', obliques_l: 'Keep the pelvis level during the lift (clinical opinion).', quads_l: 'Hold the stance knee (clinical opinion).', calves_l: 'Balance on the stance foot (clinical opinion).' },
  breathing: { pattern: 'Breathe in as you hinge, out as you stand; breathe out as the leg lifts.', cadence: 'About 2 s down, 1 s up, 1 s lift, 1 s lower' },
  rx: { sets: '2-3', reps: '8-12 per side', tempo: 'Controlled', rest: '45-60 s', load: 'Bodyweight', progression: 'More reps, then an ankle weight or a band above the knees' },
  phases: [
    { id: 'stand', label: 'Stand', end: 0.6, cue: 'Feet hip width, hands behind the head, elbows wide.', w: 0.2 },
    { id: 'hinge', label: 'Hinge', end: 2.2, breath: 'inhale', cue: 'Push the hips back with soft knees; spine long.', w: 0.9 },
    { id: 'bottom', label: 'Bottom', end: 2.5, breath: 'hold', cue: 'Feel the stretch in the back of the thighs.', w: 1 },
    { id: 'rise', label: 'Stand up', end: 3.6, breath: 'exhale', cue: 'Squeeze the glutes and drive the hips forward.', w: 0.6 },
    { id: 'shift', label: 'Shift', end: 4.1, cue: 'Shift onto the left leg.', w: 0.4 },
    { id: 'lift', label: 'Side lift', end: 5.0, breath: 'exhale', cue: 'Lift the straight right leg out to the side, toes forward.', w: 1 },
    { id: 'hold', label: 'Hold', end: 5.3, cue: 'Pelvis level; do not lean.', w: 1 },
    { id: 'lower', label: 'Lower', end: 6.2, breath: 'inhale', cue: 'Lower the leg with control.', w: 0.4 },
    { id: 'reset', label: 'Reset', end: 6.8, cue: 'Both feet down; repeat.', w: 0.2 },
  ],
  mistakes: [['Rounding the back in the hinge', 'Hinge only as far as the spine stays long.'], ['Squatting instead of hinging', 'Hips go back, knees stay soft.'], ['Leaning away from the lifting leg', 'Stay tall; lift only as high as the pelvis stays level.'], ['Turning the toes up', 'Keep the knee and toes facing forward.']],
  kin: [['Hip hinge', 'Trunk about 45-70 degrees forward with soft knees (clinical opinion)', []], ['Knees', 'Soft, about 10-20 degrees (clinical opinion)', []], ['Side lift', 'About 30-45 degrees of hip abduction (clinical opinion)', ['distefano2009']], ['Pelvis', 'Level during the lift (clinical opinion)', []], ['Tempo', 'About 2 s down, 1 s up, 1 s lift, 1 s lower (clinical opinion)', []]],
  safety: { cautions: ['Low-back pain: hinge less deep (clinical opinion).', 'Do not pull on the neck with the hands.'], modify: ['Hands on the hips.', 'Hold a support for the side lift.'], regressions: ['Hip hinge drill.', 'Standing side leg raise with support.'], progressions: ['Dumbbell good morning.', 'Band around the knees for the side lift.'] },
  act: { glute_max_r: [0.05, 0.55], glute_max_l: [0.05, 0.55], hamstrings_r: [0.05, 0.55], hamstrings_l: [0.05, 0.55], glute_med_r: [0.05, 0.6], spinal_extensors_r: [0.1, 0.5], spinal_extensors_l: [0.1, 0.5], glute_med_l: [0.1, 0.45], core: [0.1, 0.3], obliques_r: [0.1, 0.25], obliques_l: [0.1, 0.25], quads_l: [0.1, 0.25], calves_l: [0.1, 0.25] },
  cite: ['boren2011', 'distefano2009'],
  guides: [{ id: 'hips', kind: 'path', joint: 'pelvis', from: 0.6, to: 2.2, label: 'Hips push back' }, { id: 'leg', kind: 'path', joint: 'ankle_r', from: 4.1, to: 5.0, label: 'Leg lifts to the side' }],
  checks: { plantedContacts: ['leg_l'], stillJoints: [] },
});
const HINGE = 62, KNEE_H = 16, ABD = 38, LEAN = +(process.env.LN ?? 4);
const sm = (u) => u * u * (3 - 2 * u);
// hinge stance: pelvis centred (shiftZ 0); the right leg copies the left leg's fitted channels (foot flat beside it)
const A = G.standLeg({ shiftZ: 0, hinge: (f) => HINGE * f, kneeL: (f) => 4 + (KNEE_H - 4) * f, hands: 'free', lift: null, spineFlex: (f) => 4 * f, leg: () => ({ hip: { flex: 0, abd: 0, rot: 0 }, knee: 4, ankle: 0 }) });
const Bs = G.standLeg({ shiftZ: -3.5, hinge: 0, kneeL: 5, hands: 'free', lift: 1.5, lean: (f) => LEAN + 2 * f, leg: (f) => ({ hip: { flex: 2 + 6 * (1 - f), abd: ABD * f, rot: 0 }, knee: 3 + 14 * (1 - f), ankle: 1 + 8 * (1 - f) - 4 * f }) });
const Cs = G.standLeg({ shiftZ: -1.8, hinge: 0, kneeL: 4.5, hands: 'free', lift: 1.0, lean: LEAN / 2, leg: () => ({ hip: { flex: 6, abd: 2, rot: 0 }, knee: 14, ankle: 9 }) });
const arms = (q) => { const o = B16.handsBehindHead(q); o.ik = q.ik; return o; };
const hingeAt = (f) => { let q = A.poseAt(f); for (const j of ['hip', 'knee', 'ankle']) q.ch[`${j}_r`] = clone(q.ch[`${j}_l`]); q.ch.hip_r.rot = -q.ch.hip_l.rot; q.ch.hip_r.abd = -q.ch.hip_l.abd; q = arms(q); q.ik.leg_l.weight = 1; return q; };
const liftAt = (f) => arms(Bs.poseAt(f));
const poses = { stand: hingeAt(0), h1: hingeAt(sm(0.33)), h2: hingeAt(sm(0.66)), bottom: hingeAt(1), pre: arms(Cs.poseAt(0)), shift: liftAt(0.05), l0: liftAt(0.22), l1: liftAt(0.5), top: liftAt(1), topHold: liftAt(1.03) };
for (const p of Object.values(poses)) { delete p.ik.__fit; p.root.rot.yaw = 0; p.root.rot.roll = p.root.rot.roll || 0; }
const keyframes = [['stand', 0], ['stand', 0.6], ['h1', 1.15], ['h2', 1.7], ['bottom', 2.2], ['bottom', 2.5], ['h2', 2.95], ['h1', 3.3], ['stand', 3.6], ['pre', 3.85], ['shift', 4.1], ['l0', 4.3], ['l1', 4.55], ['top', 5.0], ['topHold', 5.15], ['top', 5.3], ['l1', 5.75], ['l0', 6.0], ['shift', 6.2], ['pre', 6.45], ['stand', 6.8]].map(([pose, t]) => ({ t, pose }));
const contacts = A.contacts;
const ex = H.module_(meta, contacts, poses, keyframes);
const rep = H.loopReport(ex, { planted: ['leg_l'] });
// right foot during the hinge: on the floor, beside the left (not planted, but should not sink or float)
const Wb = L.fk(poses.bottom, contacts), Wt = L.fk(poses.top, contacts), Ws = L.fk(poses.stand, contacts);
const footR = (W) => H.bottomOf(W, 'foot_r');
const set = H.setKin(ex);
set('Hip hinge', 'setup', 'Upright'); set('Hip hinge', 'peak', `Trunk ${Math.round(G.trunkLean(Wb))}° forward`);
set('Knees', 'setup', `≈${Math.round(H.kneeOf(Ws, 'l'))}°`); set('Knees', 'peak', `≈${Math.round(H.kneeOf(Wb, 'l'))}° at the bottom of the hinge`);
set('Side lift', 'setup', 'Feet hip width'); set('Side lift', 'peak', `Leg ${Math.round(G.legAbd(Wt))}° out from vertical (hip abduction ${ABD}°)`);
set('Pelvis', 'setup', 'Level'); set('Pelvis', 'peak', `Tilt ${Math.abs(Wt.hip_r.p[1] - Wt.hip_l.p[1]).toFixed(1)} cm across the hips at the top`);
set('Tempo', 'setup', 'Stand 0.6 s'); set('Tempo', 'peak', '1.6 s hinge, 0.3 s pause, 1.1 s up, 0.5 s shift, 0.9 s lift, 0.3 s hold, 0.9 s lower');
F.setMeasure(ex, 'trunkFlexion', 4);
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} footR stand ${footR(Ws).toFixed(1)} bottom ${footR(Wb).toFixed(1)} top ${footR(Wt).toFixed(1)} measure ${JSON.stringify(ex.checks.measure)}`);
F.gate(ID, [rep.slide > 0.05 && 'stance foot slides', rep.floor < -0.5 && `below the floor ${JSON.stringify(rep.floorAt)}`, Math.abs(footR(Wb)) > 1.5 && 'right foot off the floor in the hinge', F.limits(ex.poses).length && `limits ${F.limits(ex.poses).join(',')}`]);
