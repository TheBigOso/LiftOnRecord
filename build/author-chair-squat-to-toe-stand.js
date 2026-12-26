// Chair Squat to Toe Stand:
// standing in front of a chair, arms reaching forward. Squat back until the buttocks just touch the seat, stand up, and
// continue straight up onto the balls of the feet (heels high), pause, then lower the heels. The feet stay in place: each
// foot pivots about the ball of the foot for the toe stand (ankle IK target on that arc, foot pitch in ik handRot, as in
// author-standing-calf-raise.js). Bilateral. Built on the squat family (build/families/squat.js); the seat height is taken
// from the rig buttocks at the bottom pose so the athlete sits on the seat top.
const L = require('./lib');
const { r1 } = L;
const H = require('./families/hips');
const SQ = require('./families/squat');
const G = require('./families/gear-g3attach');
const F = require('./families/b7-21');

const ID = 'chair-squat-to-toe-stand';
const meta = G.meta({
  id: ID, name: 'Chair Squat to Toe Stand', url: '',
  aliases: ['Chair squat to calf raise', 'Box squat to heel raise', 'Squat and rise onto the toes'], bodyPart: 'Thighs (quadriceps and glutes)', secondary: ['Calves', 'Core'], equipment: ['Chair'],
  mechanics: 'Compound (knee and hip extension)', plane: 'Sagittal', side: 'bilateral', cam: 'side',
  muscles: { target: [...G.both('quads', 'glute_max')], synergist: G.both('calves', 'hamstrings', 'adductors'), stabilizer: ['core', ...G.both('spinal_extensors', 'ant_deltoid')], lengthened: [] },
  notes: { quads_r: 'Straighten the knees to stand (Escamilla 1998).', quads_l: 'Straighten the knees to stand (Escamilla 1998).', glute_max_r: 'Extends the hip to stand up (Neto 2020).', glute_max_l: 'Extends the hip to stand up (Neto 2020).', hamstrings_r: 'Help extend the hip (clinical opinion).', hamstrings_l: 'Help extend the hip (clinical opinion).', adductors_r: 'Help extend the hip from the bottom (clinical opinion).', adductors_l: 'Help extend the hip from the bottom (clinical opinion).', core: 'Braces the trunk (clinical opinion).', spinal_extensors_r: 'Keep the back flat in the forward lean (clinical opinion).', spinal_extensors_l: 'Keep the back flat in the forward lean (clinical opinion).', calves_r: 'Lift the heels into the toe stand (clinical opinion).', calves_l: 'Lift the heels into the toe stand (clinical opinion).', ant_deltoid_r: 'Hold the arms forward as a counterweight (clinical opinion).', ant_deltoid_l: 'Hold the arms forward as a counterweight (clinical opinion).' },
  sources: ['neto2020'],
  breathing: { pattern: 'Breathe in as you squat down, breathe out as you stand and rise onto the toes.', cadence: 'About 1.6 s down, 1.2 s up, 0.8 s onto the toes' },
  rx: { reps: '8-15', tempo: '2-0-1-1', load: 'Bodyweight', progression: 'Longer toe-stand hold, then a held weight at the chest' },
  phases: [
    { id: 'setup', label: 'Stand in front of the chair', end: 0.6, cue: 'Stand with the chair just behind the calves, feet hip width, arms reaching forward.', w: 0.05 },
    { id: 'down', label: 'Squat to the chair', end: 2.2, breath: 'inhale', cue: 'Breathe in, push the hips back and squat until the buttocks just touch the seat.', w: 0.7 },
    { id: 'up', label: 'Stand up', end: 3.4, breath: 'exhale', cue: 'Drive through the feet and stand up without sitting down.', w: 1 },
    { id: 'toes', label: 'Rise onto the toes', end: 4.2, breath: 'exhale', cue: 'Keep going straight up onto the balls of the feet.', w: 0.8 },
    { id: 'hold', label: 'Toe stand', end: 4.7, breath: 'hold', cue: 'Pause tall on the toes, ankles straight, not rolling out.', w: 0.8 },
    { id: 'lower', label: 'Heels down', end: 5.5, breath: 'inhale', cue: 'Lower the heels slowly to the floor.', w: 0.05 },
    { id: 'reset', label: 'Stand tall', end: 6.0, cue: 'Stand tall; repeat.', w: 0.05 },
  ],
  mistakes: [['Sitting down and relaxing on the seat', 'Just touch the seat and stand straight back up.'], ['Knees caving in', 'Push the knees out in line with the toes.'], ['Heels lifting in the squat', 'Keep the whole foot down until you are standing.'], ['Ankles rolling out on the toes', 'Press through the big toe.']],
  kin: [['Knee flexion', 'About 90-105 degrees on a standard 45 cm chair (clinical opinion)', ['escamilla1998']], ['Trunk inclination', 'About 30-45 degrees forward as the hips leave the seat (clinical opinion)', []], ['Heel raise', 'Heels about 8-12 cm up in the toe stand (clinical opinion)', []], ['Tempo', 'About 1.6 s down, 1.2 s up, 0.8 s onto the toes, 0.5 s hold (clinical opinion)', []]],
  safety: { cautions: ['Use a sturdy chair that cannot slide; put its back against a wall.', 'Dizziness on standing: pause before walking away.'], modify: ['Use the hands on the thighs or armrests to help.'], regressions: ['Higher seat.', 'Hold the chair back for the toe stand.'], progressions: ['Lower seat.', 'Hold a weight at the chest.'] },
  act: { quads_r: [0.05, 0.65], quads_l: [0.05, 0.65], glute_max_r: [0.05, 0.6], glute_max_l: [0.05, 0.6], hamstrings_r: [0.05, 0.3], hamstrings_l: [0.05, 0.3], adductors_r: [0.05, 0.3], adductors_l: [0.05, 0.3], core: [0.1, 0.3], spinal_extensors_r: [0.1, 0.35], spinal_extensors_l: [0.1, 0.35], calves_r: [0.1, 0.2], calves_l: [0.1, 0.2], ant_deltoid_r: [0.15, 0.25], ant_deltoid_l: [0.15, 0.25] },
  guides: [{ id: 'hipPath', kind: 'path', joint: 'pelvis', from: 0.6, to: 2.2, label: 'Hips back and down to the seat' }],
  checks: {},
});

const KB = +(process.env.KB || 102);
const { ex: e0, report: r, contacts, poses } = SQ.author({
  stance: 12, toe: 10, kneeTop: 4, kneeBottom: KB, pitchBottom: -36, backBottom: -26, kneeOut: 1, spine: { l5: -2, t12: -1, t6: 1 }, arms: 'forward', lead: 1.4,
  depths: { stand: 0, l25: 0.25, l50: 0.5, l75: 0.75, l92: 0.92, bottom: 1, rise60: 0.6, rise25: 0.25 },
  keyframes: [{ t: 0, pose: 'stand' }],
}, meta);
// toe stand: each foot pivots about its ball point (sole point 14 cm ahead of the ankle, foot frame)
const Qm = L.Q, Vm = L.V, TOE = 10, footShape = L.rig.shapes.find((x) => x.id === 'foot_r');
const solY = (lx) => footShape.c[1] - footShape.r[1] * Math.sqrt(1 - ((lx - footShape.c[0]) / footShape.r[0]) ** 2), B_LOCAL = [14, solY(14), 0];
const yawOf = (s) => (s === 'r' ? -TOE : TOE), ANK = { r: poses.stand.ik.leg_r.target.slice(), l: poses.stand.ik.leg_l.target.slice() };
const ankleFor = (s, pitch) => { const ball = Vm.add(ANK[s], Qm.rot(H.footQ(0, yawOf(s)), B_LOCAL)); return Vm.sub(ball, Qm.rot(H.footQ(pitch, yawOf(s)), B_LOCAL)).map((v) => +v.toFixed(3)); };
const PITCH = +(process.env.PITCH || 32);
const toe = (k) => { const p = L.clone(poses.stand), d = Vm.sub(ankleFor('r', PITCH * k), ANK.r); p.root.pos = [r1(p.root.pos[0] + d[0]), +(p.root.pos[1] + d[1]).toFixed(2), p.root.pos[2]]; p.ik = {}; for (const s of ['r', 'l']) p.ik[`leg_${s}`] = { target: ankleFor(s, PITCH * k), weight: 1, handRot: H.qArr(H.footQ(PITCH * k, yawOf(s))) }; return p; };
for (const s of ['r', 'l']) poses.stand.ik[`leg_${s}`].handRot = H.qArr(H.footQ(0, yawOf(s)));
Object.assign(poses, { t30: toe(0.3), t70: toe(0.7), top: toe(1), topHold: toe(1.02) });
const kfs = [{ t: 0, pose: 'stand' }, { t: 0.6, pose: 'stand' }, { t: 1.0, pose: 'l25' }, { t: 1.4, pose: 'l50' }, { t: 1.8, pose: 'l75' }, { t: 2.05, pose: 'l92' }, { t: 2.2, pose: 'bottom' },
  { t: 2.7, pose: 'rise60' }, { t: 3.05, pose: 'rise25' }, { t: 3.4, pose: 'stand' }, { t: 3.65, pose: 't30' }, { t: 3.95, pose: 't70' }, { t: 4.2, pose: 'top' }, { t: 4.45, pose: 'topHold' }, { t: 4.7, pose: 'top' },
  { t: 5.0, pose: 't70' }, { t: 5.3, pose: 't30' }, { t: 5.5, pose: 'stand' }, { t: 6.0, pose: 'stand' }];
const ex = H.module_(meta, contacts, poses, kfs);
const Wb = L.fk(poses.bottom, contacts), Wt = L.fk(poses.stand, contacts);
const SEAT_Y = r1(Math.min(H.bottomOf(Wb, 'buttock_r'), H.bottomOf(Wb, 'buttock_l'))), lp = H.lowPoint(Wb, 'buttock_r');
const chair = F.chair({ axis: 'x', backX: r1(lp[0] - 22), seatH: SEAT_Y, depth: 34, width: 44, backTop: 88 }); ex.props = chair;
let heel = 0; const W00 = L.fk(poses.stand, contacts);
const rep = F.scan(ex, { boxes: chair, skip: /^(buttock|thigh|quad|pelvis|calf|shank)/, probe: (W) => { heel = Math.max(heel, H.bottomOf(W, 'foot_r')); } });
const Wtop = L.fk(poses.top, contacts), ballMove = Vm.len(Vm.sub(Vm.add(Wtop.ankle_r.p, Qm.rot(Wtop.ankle_r.q, B_LOCAL)), Vm.add(W00.ankle_r.p, Qm.rot(W00.ankle_r.q, B_LOCAL))));
const set = H.setKin(ex);
set('Knee flexion', 'setup', `≈${Math.round(SQ.kneeOf(Wt, 'r'))}° standing`); set('Knee flexion', 'peak', `≈${Math.round(rep.kneeR[1])}° with the buttocks touching the seat`);
set('Trunk inclination', 'setup', `≈${Math.round(r.trunkTop)}°`); set('Trunk inclination', 'peak', `≈${Math.round(r.trunkBottom)}° forward at the seat`);
set('Heel raise', 'setup', 'Feet flat'); set('Heel raise', 'peak', `Foot pitched ${PITCH}° about the ball; heel about ${Math.round(Math.sin(PITCH * Math.PI / 180) * 20)} cm up (seat ${SEAT_Y} cm)`);
set('Tempo', 'setup', 'Stand 0.6 s'); set('Tempo', 'peak', '1.6 s down, 1.2 s up, 0.8 s onto the toes, 0.5 s hold, 0.8 s down');
ex.checks.measure = { name: 'kneeFlexion', min: KB - 8, max: KB + 10 };
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify({ knee: r.knee, feet: r.feet, dorsi: r.dorsi, floor: r.floor })} seat ${SEAT_Y} ${JSON.stringify(rep)}`);
console.log('  ball point moves', ballMove.toFixed(3));
F.report(ID, rep, [rep.box.d < -1.5 && `body into the chair ${JSON.stringify(rep.box)}`, ballMove > 0.3 && 'ball of the foot slides']);
