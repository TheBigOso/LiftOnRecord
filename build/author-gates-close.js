// Gates Close:
// standing tall, hands on the hips. Shift onto the left leg, lift the right knee out to the side (hip flexed, abducted and
// turned out, knee bent 90 degrees: the gate is open), then sweep the knee around to the front (hip adduction and internal
// rotation with the thigh level: the gate closes) and lower the foot beside the other. Two reps per loop on the right; the
// player mirrors the side. The standing leg is planted (fitted channels); the lifted leg is FK (contact weight 0).
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const S = require('./families/b6-18');
const B = require('./families/b7-30');
const ID = 'gates-close';

const meta = B.meta({
  id: ID, name: 'Gates Close', aliases: ['Close the gate', 'Standing hip gate closer', 'Standing hip internal rotation sweep'],
  bodyPart: 'Hips (abductors, rotators)', secondary: ['Hips (hip flexors)', 'Waist (core, balance)'], equipment: ['Body weight'],
  difficulty: 'Beginner', mechanics: 'Isolation (hip circumduction: abduction to adduction with rotation), single-leg balance', plane: 'Transverse', laterality: 'Unilateral (authored on the right)', side: 'right',
  muscles: { target: ['hip_flexors_r', 'glute_med*', 'adductors_r'], synergist: ['glute_max_l', 'quads_l'], stabilizer: ['core', 'obliques*', 'calves_l'] },
  notes: { 'hip_flexors_r': 'Hip flexors hold the knee up at about hip height through the sweep (clinical opinion).', 'glute_med_r': 'Gluteus medius and minimus lift the knee out to the side and help turn the hip in as it sweeps forward (clinical opinion).', 'glute_med_l': 'The standing-side gluteus medius keeps the pelvis level on one leg (Distefano 2009 measured high activity in single-leg work).', 'adductors_r': 'The adductors draw the knee from the side to the front (clinical opinion).' },
  breathing: ['Breathe out as the knee sweeps to the front, breathe in as it lowers.', 'About 1 s out, 1 s around, 1 s down'],
  rx: ['2', '8-10 per side', 'Slow and controlled', 'Daily or as a warm-up', 'Slower sweeps, then a longer pause with the knee in front'],
  phases: [
    ['setup', 'Stand, hands on hips', 0, 0.6, 'natural', 0.1, 'Stand tall with the hands on the hips; shift the weight onto the left foot.'],
    ['open', 'Knee out to the side', 0.6, 1.6, 'inhale', 0.7, 'Lift the right knee out to the side to about hip height: the gate is open.'],
    ['close', 'Sweep to the front', 1.6, 2.6, 'exhale', 1, 'Sweep the knee around to the front, keeping it high and the pelvis level: close the gate.'],
    ['lower', 'Lower', 2.6, 3.3, 'natural', 0.3, 'Lower the foot beside the left one.'],
    ['rep2', 'Second rep', 3.3, 6.0, 'natural', 0.8, 'Open, sweep to the front and lower again.'],
    ['reset', 'Reset', 6.0, 6.6, 'natural', 0.1, 'Stand tall and repeat; then switch legs.'],
  ],
  mistakes: [['Leaning the trunk away from the moving leg', 'Stay tall; make the circle smaller.'], ['Knee dropping as it sweeps', 'Keep the thigh about level through the sweep.'], ['Standing knee locked or wobbling', 'Soft standing knee, weight over the middle of the foot.'], ['Rushing the circle', 'Slow, smooth sweeps.']],
  kin: [['Hip flexion (lifted leg)', 'Thigh about level, knee bent 90 degrees (clinical opinion)', []], ['Hip abduction (gate open)', 'Knee out to the side with the hip turned out (clinical opinion)', []], ['Hip rotation', 'From turned out (open) to neutral facing forward (closed) (clinical opinion)', []], ['Standing leg', 'Single-leg stance loads the standing-side gluteus medius (Distefano 2009)', ['distefano2009']], ['Tempo', 'About 1 s per segment (clinical opinion)', []]],
  sources: ['distefano2009'],
  safety: { cautions: ['Poor balance: hold a wall or chair back with one hand.', 'Hip pain or pinching in the groin: make the circle smaller.'], modify: ['Hold a support with the opposite hand.'], regressions: ['Supported version with one hand on a wall.', 'Smaller circle, knee lower.'], progressions: ['No hand support, slower circles.', 'Light ankle weight.'] },
  camera: 'threeQuarter', cameraOver: { threeQuarter: { yaw: 40, pitch: 14, label: '3/4' }, front: { yaw: 90, pitch: 10, label: 'Front' } }, planted: ['leg_l'], measure: 'hipFlexion',
});

const ST = S.standing({ stance: 10, knee: 3 });
const contacts = ST.contacts, cl = contacts[1];
// hands on hips, pelvis shifted 3 cm over the left foot
let st = H.handsOnHips(ST.pose);
st = ST.fit(st);
let sh = clone(st); sh.root.pos[2] = r1(sh.root.pos[2] - 3); sh.root.pos[1] = r1(sh.root.pos[1] - 0.8); sh = ST.fit(sh);
const legR = (p, hip, knee, ankle = -12) => { const q = clone(p); q.ch.hip_r = { flex: r1(hip[0]), abd: r1(hip[1]), rot: r1(hip[2]) }; q.ch.knee_r = { flex: r1(knee) }; q.ch.ankle_r = { dorsi: ankle }; q.ik.leg_r.weight = 0; return q; };
const fk0 = clone(sh); fk0.ik.leg_r.weight = 0;           // same pose, right leg on its stored (fitted) channels
const OPEN = [52, 40, -34], FRONT = [88, 2, 6];
const blend = (a, b, f) => a.map((v, i) => v + (b[i] - v) * f);
const poses = {
  stand: st, shift: sh, fk0,
  lift: legR(sh, [30, 22, -18], 60, -6), open: legR(sh, OPEN, 92), sweep1: legR(sh, blend(OPEN, FRONT, 0.33).map((v, i) => v + (i === 0 ? 2 : 0)), 92), sweep2: legR(sh, blend(OPEN, FRONT, 0.66).map((v, i) => v + (i === 0 ? 2 : 0)), 92),
  front: legR(sh, FRONT, 92), down: legR(sh, [40, 2, 2], 50, -6),
};
const kf = [[0, 'stand'], [0.4, 'shift'], [0.6, 'fk0'], [1.05, 'lift'], [1.6, 'open'], [1.95, 'sweep1'], [2.3, 'sweep2'], [2.6, 'front'], [3.0, 'down'], [3.3, 'fk0'],
  [3.75, 'lift'], [4.3, 'open'], [4.65, 'sweep1'], [5.0, 'sweep2'], [5.3, 'front'], [5.7, 'down'], [6.0, 'fk0'], [6.2, 'shift'], [6.6, 'stand']];
const ex = H.module_(meta, contacts, poses, kf.map(([t, pose]) => ({ t, pose })));
let footMin = 1e9;
const rep = H.loopReport(ex, { planted: ['leg_l'], probe: (W, pz) => { if (pz.ik.leg_r.weight < 0.999) footMin = Math.min(footMin, H.bottomOf(W, 'foot_r')); } });
const Wo = L.fk(poses.open, contacts), Wf = L.fk(poses.front, contacts);
const kneeOut = (W) => Math.atan2(W.knee_r.p[2] - W.hip_r.p[2], W.knee_r.p[0] - W.hip_r.p[0]) / (Math.PI / 180);
const set = H.setKin(ex);
set('Hip flexion', 'setup', 'Standing'); set('Hip flexion', 'peak', `${FRONT[0]}° with the knee in front (thigh level), ${OPEN[0]}° with it out to the side; knee 92°`);
set('Hip abduction', 'setup', 'Feet hip width'); set('Hip abduction', 'peak', `Abduction ${OPEN[1]}°: knee ${B.deg(kneeOut(Wo))} out from straight ahead`);
set('Hip rotation', 'setup', 'Neutral'); set('Hip rotation', 'peak', `${-OPEN[2]}° turned out (open) to ${FRONT[2]}° (closed, knee ${B.deg(kneeOut(Wf))} from straight ahead)`);
set('Standing leg', 'setup', 'Both feet down'); set('Standing leg', 'peak', 'Left leg planted, pelvis shifted 3 cm over it');
set('Tempo', 'setup', '0.6 s'); set('Tempo', 'peak', '1 s out, 1 s around, 0.7 s down; two reps');
B.setMeasure(ex, 'hipFlexion');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify({ slide: rep.slide, floor: rep.floor, footMin: r1(footMin), knee: [r1(kneeOut(Wo)), r1(kneeOut(Wf))], jump: B.jumps(ex), lim: B.limits(poses) })}`);
B.fail(ID, [rep.slide > 0.05 && 'slide', rep.floor < -0.5 && 'floor', footMin < -0.3 && 'lifted foot scrapes the floor', B.limits(poses).length && 'limits']);
