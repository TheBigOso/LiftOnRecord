// Bent Knee Abduction Crunch with Arms Through:
// supine on a mat with the hips and knees bent about 90 degrees (shins level, tabletop), knees
// together, arms reaching straight up toward the ceiling. Curl the head and shoulders up while the knees open out to the sides (hip abduction
// with a little outward rotation, feet staying close) and bring both straight arms forward and down through the gap between the
// knees; squeeze, then lower and close the knees. Pelvis on the mat; legs channel-driven (no contacts). Built on core-a
// (lie, spine, neck) and b7-39 (legThigh, armsTo, armsSide).
const L = require('./lib');
const { V, r1, clone } = L;
const C = require('./families/core-a');
const F = require('./families/b7-39');
const F7 = require('./families/b7-22');
const K = require('./families/b8-52');
const ID = 'bent-knee-abduction-crunch-with-arms-through';
const meta = F7.meta({
  id: ID, name: 'Bent Knee Abduction Crunch with Arms Through', url: K.GV(17835, 'bent-knee-abduction-crunch-with-arms-through-female'), refTitle: 'Bent Knee Abduction Crunch with Arms Through (female)',
  aliases: ['Tabletop crunch with knees open and arms through', 'Butterfly crunch reach-through', 'Knee-open crunch with arm reach'], bodyPart: 'Waist (abdominals)', secondary: ['Hips (abductors, hip flexors)'],
  equipment: ['Body weight', 'Exercise mat'], difficulty: 'Beginner', mechanics: 'Compound (trunk flexion with hip abduction, legs held in tabletop)', plane: 'Sagittal', side: 'bilateral', cam: 'threeQuarter',
  camPresets: { threeQuarter: { yaw: 40, pitch: 18, label: '3/4' }, front: { yaw: 90, pitch: 16, label: 'Front' } },
  muscles: { target: ['core'], synergist: [...F7.both('obliques', 'hip_flexors', 'glute_med')], stabilizer: F7.both('ant_deltoid', 'adductors'), lengthened: [] },
  notes: { core: 'Rectus abdominis curls the head and shoulders up (crunch: Escamilla 2006).', obliques_r: 'Help curl the trunk (Escamilla 2006).', obliques_l: 'Help curl the trunk (Escamilla 2006).', hip_flexors_r: 'Hold the thighs up in tabletop (clinical opinion).', hip_flexors_l: 'Hold the thighs up in tabletop (clinical opinion).', glute_med_r: 'Open the knees out to the side (clinical opinion).', glute_med_l: 'Open the knees out to the side (clinical opinion).', ant_deltoid_r: 'Hold the arms forward through the knees (clinical opinion).', ant_deltoid_l: 'Hold the arms forward through the knees (clinical opinion).', adductors_r: 'Control the knees closing (clinical opinion).', adductors_l: 'Control the knees closing (clinical opinion).' },
  breathing: { pattern: 'Breathe out as you curl up and reach through, in as you lower.', cadence: 'About 1 s up, 1 s down' },
  rx: { sets: '2-3', reps: '10-15', tempo: '1-1-1-0', rest: '45-60 s', load: 'Bodyweight', progression: 'Longer squeeze; hold a light plate in both hands' },
  phases: [
    { id: 'rest', label: 'Tabletop', end: 0.6, cue: 'Lie on your back, hips and knees bent to 90 degrees, knees together, arms straight up toward the ceiling.', w: 0.25 },
    { id: 'up', label: 'Curl and reach', end: 1.6, breath: 'exhale', cue: 'Curl the head and shoulders up, open the knees and reach both arms through between them.', w: 1 },
    { id: 'hold', label: 'Squeeze', end: 2.0, breath: 'hold', cue: 'Squeeze the abs, reaching long through the knees.', w: 1 },
    { id: 'down', label: 'Lower', end: 3.0, breath: 'inhale', cue: 'Lower the shoulders and bring the knees back together.', w: 0.3 },
    { id: 'reset', label: 'Tabletop', end: 3.5, cue: 'Keep the legs in tabletop and repeat.', w: 0.25 },
  ],
  mistakes: [['Pulling with the neck', 'Lead with the chest; chin a fist away from the chest.'], ['Legs dropping toward the floor', 'Keep the hips and knees at 90 degrees.'], ['Low back arching', 'Keep the low back pressed into the mat.'], ['Feet flying apart', 'Keep the feet close; the knees open.']],
  kin: [['Trunk lift', 'Shoulder blades curl off the mat (clinical opinion)', ['escamilla2006']], ['Hip abduction', 'Knees open about 25-35 degrees each side (clinical opinion)', []], ['Arm reach', 'Both arms reach straight forward between the knees (clinical opinion)', []], ['Hips and knees', 'About 90 degrees each, shins level (clinical opinion)', []], ['Tempo', 'About 1 s up, a short squeeze, 1 s down (clinical opinion)', []]],
  safety: { cautions: ['Neck strain: rest the head between reps.', 'Hip or groin pain: open the knees less.'], modify: ['Feet on the floor, knees falling out.'], regressions: ['Crunch with the feet on the floor.'], progressions: ['Light plate held in both hands.', 'Slower lowering.'] },
  act: Object.assign({ core: [0.1, 0.6] }, F7.act2({ obliques: [0.05, 0.35], hip_flexors: [0.2, 0.35], glute_med: [0.05, 0.3], ant_deltoid: [0.03, 0.2], adductors: [0.05, 0.15] })),
  cite: ['escamilla2006'],
  props: [F.MAT],
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.6, to: 1.6, label: 'Arms reach through the knees' }],
  checks: { stillJoints: ['pelvis'], plantedContacts: [] },
});
const B = C.lie({ kneeFlex: 0, headRest: 'floor' });
let lie = clone(B.pose);
const NECK0 = r1(lie.ch.neck_c7.flex + lie.ch.head_c1.flex);
const ABD = 28, ROT = 14;
const legs = (p, f) => { let q = p; for (const s of ['r', 'l']) q = F.legThigh(q, s, { thigh: 90, knee: 90, dorsi: -10, abd: r1(ABD * f), rot: r1(-ROT * f) }); return q; };
lie = legs(lie, 0);
const W0 = L.fk(lie);
function key(f, { curl = 1, neck = 28 } = {}) {
  let p = C.spine(clone(lie), lie, { l5: 2 * curl, t12: 18 * curl, t6: 14 * curl });
  C.neck(p, curl ? neck : NECK0);
  p = legs(p, f);
  p.ch.sc_r = { protract: r1(4 + 12 * curl), elevate: 4 }; p.ch.sc_l = clone(p.ch.sc_r);
  const W = L.fk(p), Km = V.scale(V.add(W.knee_r.p, W.knee_l.p), 0.5);
  // rest: arms straight up toward the ceiling; mid: hands above the knees; top: wrists between the knees, just past the
  // knee line (hands through the gap), arms long. The arms come down into the gap from above, after the knees open.
  let tR, tL;
  if (!curl) { const S = W.shoulder_r.p; tR = [S[0] + 3, S[1] + L.reach(6) - 1, S[2] - 3]; tL = [tR[0], tR[1], -tR[2]]; }
  else if (curl < 0.9) { tR = [Km[0] - 6, Km[1] + 14, 7]; tL = [tR[0], tR[1], -7]; }
  else { tR = [Km[0] + 4, Km[1] - 10, 5]; tL = [Km[0] + 4, Km[1] - 10, -5]; }
  return F.armsTo(p, tR, tL, { guess: [90, 80, 0], flex: 6, wrist: { pron: 80, flex: 0, dev: 0 } });
}
const poses = { rest: key(0, { curl: 0 }), mid: key(0.85, { curl: 0.5, neck: 16 }), top: key(1), hold: key(1.03, { curl: 1.04, neck: 29 }) };
const keyframes = F.byPhases(meta, 'rest', [['rest', 'rest'], ['up', 'top', 'mid'], ['hold', 'hold'], ['down', 'rest', 'mid'], ['reset', 'rest']]);
const ex = C.buildModule(meta, poses, keyframes, []);
const pk = Math.max(...Object.values(poses).map((p) => p.ch.hip_r.flex));
ex.checks.measure = { name: 'hipFlexion', min: Math.floor(pk - 4), max: Math.ceil(pk + 4) };
const G20 = require('./families/b6-20');
const gaps = Object.fromEntries(['mid', 'top'].map((n) => [n, G20.shapeGap(L.fk(poses[n]), ['forearm_r', 'forearm_l', 'hand_r', 'hand_l', 'upperarm_r', 'upperarm_l'], ['thigh_r', 'thigh_l', 'quad_r', 'quad_l', 'shank_r', 'shank_l'])]));
const rep = C.scan(ex, { shoulderLift: (W) => W.shoulder_r.p[1] - W0.shoulder_r.p[1] });
const Wt = L.fk(poses.top), set = F.setKin(ex), d = F.deg;
set('Trunk lift', 'Head and shoulders on the mat', `Shoulders ${r1(Wt.shoulder_r.p[1] - W0.shoulder_r.p[1])} cm up, upper trunk ${d(C.upperFromFloor(Wt))} from the floor`);
set('Hip abduction', 'Knees together', `${d(ABD)} each side with ${d(ROT)} outward rotation; knees ${r1(V.len(V.sub(Wt.knee_r.p, Wt.knee_l.p)))} cm apart`);
set('Arm reach', 'Arms straight up toward the ceiling', `Wrists ${r1(Wt.wrist_r.p[0] - V.scale(V.add(Wt.knee_r.p, Wt.knee_l.p), 0.5)[0])} cm past the knee line, between the knees`);
set('Hips and knees', `Hip ${d(lie.ch.hip_r.flex)} (thighs vertical), knee ${d(C.kneeOf(W0, 'r'))}`, 'Unchanged');
set('Tempo', 'Tabletop 0.6 s', '1 s up, 0.4 s squeeze, 1 s down, 0.5 s reset');
F.finish(meta.exercise.name, ex, rep, [Object.entries(gaps).filter(([, g]) => g.d < -0.8).map(([n, g]) => `${n}: arms into the legs ${JSON.stringify(g)}`).join('; ')]);
console.log('  gaps', JSON.stringify(gaps));
