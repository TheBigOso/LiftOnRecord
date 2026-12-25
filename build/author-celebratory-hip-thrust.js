// Celebratory Hip Thrust.
// Stand with the feet a little wider
// than the hips (planted), knees soft. Sit the hips back into a small hinge with the elbows bent at the sides, then drive
// the hips forward hard, squeezing the glutes and tucking the pelvis, while both arms punch up overhead into a V; return.
// Bilateral. Body: hinge / thrust on planted feet (the medicine-ball slam body solve: root pitch and position, legs fitted
// to the foot spots); arms solved per key with b6-17 armReach.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const G = require('./families/gear-g3attach');
const F6 = require('./families/b6-17');
const B = require('./families/b7-36');

const NOTE = (t) => `${t} (clinical opinion).`;
const meta = G.meta({
  id: 'celebratory-hip-thrust', name: 'Celebratory Hip Thrust', url: '',
  aliases: ['Standing hip thrust with arms up', 'Touchdown hip thrust', 'Standing pelvic thrust with V-raise'], bodyPart: 'Waist (lower abdominals) and hips', secondary: ['Glutes', 'Shoulders'], equipment: ['Body weight'],
  mechanics: 'Compound (hip extension with posterior pelvic tilt, arm raise)', plane: 'Sagittal', side: 'bilateral', cam: 'side', difficulty: 'Beginner',
  muscles: { target: ['glute_max_r', 'glute_max_l', 'core'], synergist: ['hamstrings_r', 'hamstrings_l', 'ant_deltoid_r', 'ant_deltoid_l', 'lat_deltoid_r', 'lat_deltoid_l'], stabilizer: ['obliques_r', 'obliques_l', 'quads_r', 'quads_l', 'calves_r', 'calves_l'], lengthened: ['hip_flexors_r', 'hip_flexors_l'] },
  notes: { glute_max_r: NOTE('Drives the hips forward and squeezes at the end'), glute_max_l: NOTE('Drives the hips forward and squeezes at the end'), core: NOTE('Lower abdominals tuck the pelvis under (posterior tilt) at the end of the thrust'), hamstrings_r: NOTE('Assist the hip drive'), hamstrings_l: NOTE('Assist the hip drive'), ant_deltoid_r: NOTE('Raise the arms overhead'), ant_deltoid_l: NOTE('Raise the arms overhead'), lat_deltoid_r: NOTE('Open the arms into the V'), lat_deltoid_l: NOTE('Open the arms into the V'), obliques_r: NOTE('Brace the trunk'), obliques_l: NOTE('Brace the trunk'), quads_r: NOTE('Hold the soft knees'), quads_l: NOTE('Hold the soft knees'), calves_r: NOTE('Steady the stance'), calves_l: NOTE('Steady the stance'), hip_flexors_r: NOTE('Lengthen as the hips drive through'), hip_flexors_l: NOTE('Lengthen as the hips drive through') },
  breathing: { pattern: 'Exhale on the thrust and arm raise, inhale as you sit back.', cadence: 'About 0.6 s thrust, 0.3 s squeeze, 1 s back' },
  rx: { sets: '2-3', reps: '12-20 or 30 s', tempo: 'Quick thrust, short squeeze, controlled return', progression: 'Faster rhythm, then a glute bridge or hip thrust for load' },
  phases: [
    { id: 'setup', label: 'Sit back', end: 0.6, cue: 'Feet a little wider than the hips, knees soft; sit the hips back slightly with the elbows bent at your sides.', w: 0.2 },
    { id: 'thrust', label: 'Thrust and arms up', end: 1.3, breath: 'exhale', cue: 'Breathe out, drive the hips forward and tuck the pelvis while both arms punch up into a V.', w: 1 },
    { id: 'hold', label: 'Squeeze', end: 1.6, cue: 'Squeeze the glutes and abs; ribs down, no leaning back from the low back.', w: 1 },
    { id: 'return', label: 'Sit back', end: 2.6, breath: 'inhale', cue: 'Breathe in, bring the arms down and sit the hips back.', w: 0.25 },
    { id: 'reset', label: 'Reset', end: 3.0, cue: 'Repeat in a steady rhythm.', w: 0.2 },
  ],
  mistakes: [['Leaning back from the low back', 'Thrust from the hips and tuck the pelvis; the ribs stay down over the pelvis.'], ['Locking the knees hard', 'Keep the knees soft.'], ['Arms only, no hip drive', 'Lead with the hips; the arms finish the move.'], ['Shrugging the shoulders up', 'Reach long out of the shoulders.']],
  kin: [['Hip extension', 'From a small hinge to full hip extension with a posterior pelvic tilt (clinical opinion)', []], ['Pelvic tilt', 'Pelvis tucks under at the end of the thrust (clinical opinion)', []], ['Arms', 'Elbows bent at the sides, then both arms overhead in a V (clinical opinion)', []], ['Tempo', 'Quick thrust, short squeeze (clinical opinion)', []]],
  safety: { cautions: ['Low-back discomfort: keep the thrust small and avoid arching the low back.'], modify: ['Hands on the hips instead of the arm raise.', 'Smaller hinge.'], regressions: ['Standing glute squeeze.', 'Glute bridge.'], progressions: ['Faster rhythm.', 'Hip thrust (bench, loaded).'] },
  act: { glute_max_r: [0.1, 0.5], glute_max_l: [0.1, 0.5], core: [0.12, 0.4], hamstrings_r: [0.1, 0.3], hamstrings_l: [0.1, 0.3], ant_deltoid_r: [0.1, 0.35], ant_deltoid_l: [0.1, 0.35], lat_deltoid_r: [0.08, 0.3], lat_deltoid_l: [0.08, 0.3], obliques_r: [0.1, 0.25], obliques_l: [0.1, 0.25], quads_r: [0.2, 0.25], quads_l: [0.2, 0.25], calves_r: [0.15, 0.2], calves_l: [0.15, 0.2] },
  props: [{ id: 'mat', kind: 'mat', center: [5, 0, 0], size: [110, 0.6, 90] }],
  guides: [{ id: 'pelvisPath', kind: 'path', joint: 'pelvis', from: 0.6, to: 1.3, label: 'Hips drive forward' }, { id: 'hipAngle', kind: 'jointAngle', joint: 'hip_r', label: 'Hip extension' }],
  checks: { stillJoints: ['ankle_r', 'ankle_l'], plantedContacts: ['leg_r', 'leg_l'] },
});

const HALF = 16, TOE = 10;
const contacts = ['r', 'l'].map((s) => H.legC(s, { rot: H.footQ(0, s === 'r' ? -TOE : TOE), pole: [1, 0.1, s === 'r' ? 0.3 : -0.3] }));
const st = L.POSES.standing({ stance: HALF, toeOut: TOE }).pose;
const FOOT = { r: [0, L.ANKLE_H, HALF], l: [0, L.ANKLE_H, -HALF] };
function body(o) {
  const p = clone(st); p.root.pos = [r1(o.x), r1(o.y), 0]; p.root.rot = { pitch: r1(-o.hinge) };
  Object.assign(p.ch, { spine_l5: { rot: 0, flex: r1(o.l5), latFlex: 0 }, spine_t12: { rot: 0, flex: r1(o.t12), latFlex: 0 }, spine_t6: { rot: 0, flex: 0, latFlex: 0 } });
  p.ch.neck_c7 = { rot: 0, flex: r1(o.neck * 0.5) }; p.ch.head_c1 = { rot: 0, flex: r1(o.neck * 0.5) };
  p.ik = { leg_r: { target: FOOT.r.slice(), weight: 1 }, leg_l: { target: FOOT.l.slice(), weight: 1 } };
  let q = H.fitLeg(p, 'r', contacts[0], FOOT.r, { rot: -TOE }); q = H.fitLeg(q, 'l', contacts[1], FOOT.l, { rot: -TOE });
  q.ch.sc_r = { protract: 2, elevate: r1(o.elev) }; q.ch.sc_l = clone(q.ch.sc_r);
  return q;
}
// arms: f = 0 elbows bent at the sides (fists by the ribs), 1 = straight overhead in a V
function arms(p, f, ref) {
  let q = p;
  for (const s of ['r', 'l']) {
    const W = L.fk(q, contacts), S = W[`shoulder_${s}`].p, sg = s === 'r' ? 1 : -1;
    const lowW = V.add(S, [14, -28, 2 * sg]);                                  // fist in front of the ribs, elbow bent
    const up = V.norm([0.05, 1, 0.5 * sg]), highW = V.add(S, V.scale(up, L.reach(6)));
    const wrist = V.lerp(lowW, highW, f), mid = f > 0.15 && f < 0.85 ? V.add(wrist, [6, 0, 6 * sg]) : wrist;
    const g = ref ? { [`shoulder_${s}`]: ref[s].shoulder, [`elbow_${s}`]: ref[s].elbow, [`wrist_${s}`]: ref[s].wrist, [`sc_${s}`]: ref[s].sc } : null;
    q = F6.armReach(q, s, { wrist: mid, elbow: 6 + 90 * (1 - f), elbowW: 0.05, guess: g, ref: g }); delete q.__cost;
  }
  return q;
}
const K = {
  back: { x: -5, y: 88, hinge: 16, l5: 4, t12: 2, neck: -6, elev: 2, arm: 0 },
  mid: { x: -1, y: 89.5, hinge: 4, l5: 0, t12: 0, neck: -2, elev: 6, arm: 0.5 },
  thrust: { x: 4, y: 90, hinge: -8, l5: 8, t12: 2, neck: 2, elev: 12, arm: 1 },
  hold: { x: 4.3, y: 90, hinge: -9, l5: 8.5, t12: 2, neck: 2, elev: 12, arm: 1.02 },
};
const refs = (p) => ({ r: B.armRef(p, 'r'), l: B.armRef(p, 'l') });
const poses = {}; let ref = null;
for (const n of ['back', 'mid', 'thrust', 'hold']) { const k = K[n]; poses[n] = arms(body(k), k.arm, ref); ref = refs(poses[n]); }
poses.down = arms(body(K.mid), 0.45, refs(poses.hold));
const keyframes = [{ t: 0, pose: 'back' }, { t: 0.6, pose: 'back' }, { t: 0.95, pose: 'mid' }, { t: 1.3, pose: 'thrust' }, { t: 1.6, pose: 'hold' }, { t: 2.1, pose: 'down' }, { t: 2.6, pose: 'back' }, { t: 3.0, pose: 'back' }];
const ex = H.module_(meta, contacts, poses, keyframes);
const rep = H.loopReport(ex, { planted: ['leg_r', 'leg_l'] });
const sc = require('./families/core-a').scan(ex);
const Wb = L.fk(poses.back, contacts), Wt = L.fk(poses.thrust, contacts);
B.kinRow(ex, 'Hip extension', `Hip ≈${Math.round(poses.back.ch.hip_r.flex)}° flexion (small hinge), knee ≈${Math.round(H.kneeOf(Wb, 'r'))}°`, `Hip ≈${Math.round(poses.thrust.ch.hip_r.flex)}° (fully extended), pelvis ${Math.round(Wt.pelvis.p[0] - Wb.pelvis.p[0])} cm forward`);
B.kinRow(ex, 'Pelvic tilt', 'Neutral', `Tucked under ≈${Math.round(K.thrust.l5)}° at the lumbar segment`);
B.kinRow(ex, 'Arms', 'Elbows bent at the sides', `Overhead in a V (shoulder elevation ≈${Math.round(poses.thrust.ch.shoulder_r.elev)}°)`);
B.kinRow(ex, 'Tempo', 'Sit back 0.6 s', '0.7 s thrust and raise, 0.3 s squeeze, 1 s back');
ex.checks.measure = { name: 'hipFlexion', min: Math.floor(Math.min(...Object.values(poses).map((p) => p.ch.hip_r.flex)) - 3), max: Math.ceil(Math.max(...Object.values(poses).map((p) => p.ch.hip_r.flex)) + 3) };
console.log(`Celebratory hip thrust: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} scan ${JSON.stringify(sc)} hip ${poses.back.ch.hip_r.flex}->${poses.thrust.ch.hip_r.flex}`);
if (rep.slide > 0.05 || sc.floor < -0.5 || sc.limits.length) { console.error('FAIL celebratory-hip-thrust', sc.limits.slice(0, 4)); process.exitCode = 1; }
