// Bodyweight Front Slam. Built
// from the medicine ball overhead slam, with no ball: standing with the feet a little wider than the hips (planted), hands
// clasped together at the chest. Reach the clasped hands up overhead with long arms, then "slam" them down hard in front:
// the abs crunch the trunk down, hips hinge back and the knees bend as the hands drive down between the knees to about
// shin height. Stand back up tall and return the hands to the chest. Bilateral. The hands stay clasped (arms solved onto a
// small virtual ball between the palms each key, build/families/gear-g3attach.js armsOnBall); no prop is held.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const G = require('./families/gear-g3attach');
const F = require('./families/b4-calvesglutes');

const meta = G.meta({
  id: 'bodyweight-front-slam', name: 'Bodyweight Front Slam', url: '',
  aliases: ['Air slam', 'Bodyweight slam (no ball)', 'Standing overhead-to-floor crunch slam'], bodyPart: 'Waist (abdominals)', secondary: ['Lats', 'Hips', 'Thighs', 'Shoulders'], equipment: ['Body weight'],
  mechanics: 'Compound (dynamic trunk flexion)', plane: 'Sagittal', side: 'bilateral', cam: 'side', difficulty: 'Beginner',
  muscles: { target: ['core', ...G.both('lats')], synergist: [...G.both('glute_max'), ...G.both('hamstrings'), ...G.both('triceps'), ...G.both('ant_deltoid')], stabilizer: [...G.both('quads'), ...G.both('spinal_extensors'), ...G.both('calves')], lengthened: [] },
  notes: { core: 'Rectus abdominis flexes the trunk hard into the slam, as in dynamic core work (Oliva-Lozano 2020).', lats_r: 'Pull the arms down from overhead (clinical opinion).', lats_l: 'Pull the arms down from overhead (clinical opinion).', glute_max_r: 'Hinge and stand back up (clinical opinion).', glute_max_l: 'Hinge and stand back up (clinical opinion).', hamstrings_r: 'Control the hinge (clinical opinion).', hamstrings_l: 'Control the hinge (clinical opinion).', triceps_r: 'Extend the elbows into the throw (clinical opinion).', triceps_l: 'Extend the elbows into the throw (clinical opinion).', ant_deltoid_r: 'Lift the arms overhead (clinical opinion).', ant_deltoid_l: 'Lift the arms overhead (clinical opinion).', quads_r: 'Control the knee bend and drive back up to standing (clinical opinion).', quads_l: 'Control the knee bend and drive back up to standing (clinical opinion).', spinal_extensors_r: 'Control the trunk on the way back up (clinical opinion).', spinal_extensors_l: 'Control the trunk on the way back up (clinical opinion).', calves_r: 'Steady the stance (clinical opinion).', calves_l: 'Steady the stance (clinical opinion).' },
  breathing: { pattern: 'Inhale as the arms go up, exhale forcefully as you slam down.', cadence: 'About 0.9 s up, 0.6 s slam, 1.2 s back up' },
  rx: { sets: '2-4', reps: '10-20 or 30 s', tempo: 'Fast down, controlled up', rest: '30-60 s', progression: 'More reps or time at the same speed, then a medicine ball slam' },
  phases: [
    { id: 'setup', label: 'Hands at the chest', end: 0.6, cue: 'Stand a little wider than hip width, hands clasped together at the chest.', w: 0.12 },
    { id: 'lift', label: 'Reach overhead', end: 1.5, breath: 'inhale', cue: 'Breathe in and reach the clasped hands up overhead, long arms, tall body.', w: 0.45 },
    { id: 'slam', label: 'Slam down', end: 2.4, breath: 'exhale', cue: 'Breathe out hard and slam the hands down in front: crunch the abs, hips back, knees bent, hands to about shin height.', w: 1 },
    { id: 'pick', label: 'Stand up', end: 3.6, cue: 'Drive back up to standing with a long spine.', w: 0.4 },
    { id: 'reset', label: 'Reset', end: 4.2, cue: 'Hands back at the chest; repeat.', w: 0.12 },
  ],
  mistakes: [['Only swinging the arms', 'Drive the slam with the abs: ribs down toward the hips as the arms come down.'], ['Locked knees at the bottom', 'Bend the knees and push the hips back as you slam.'], ['Flopping down without control', 'Fast down, but stop at shin height and keep the brace.'], ['Arching the back overhead', 'Ribs down at the top; reach up, not back.']],
  kin: [['Overhead reach', 'Arms long overhead, trunk tall (standard technique)', []], ['Hip hinge', 'Moderate hinge and knee bend at the bottom (clinical opinion)', []], ['Trunk', 'Forceful trunk flexion into the slam (Oliva-Lozano 2020)', ['oliva2020']], ['Hands', 'Clasped together throughout; drive down to about shin height', []], ['Tempo', 'Fast down, controlled up (clinical opinion)', []]],
  safety: { cautions: ['Clear the area around you.', 'Low-back pain or flexion intolerance: keep the range small and the movement controlled.'], modify: ['Low-back pain: smaller hinge, hands only to the knees.'], regressions: ['Slower tempo, hands to the knees.'], progressions: ['Medicine ball overhead slam.', 'Alternating rotational slams.'] },
  act: { core: [0.15, 0.85], lats_r: [0.1, 0.75], lats_l: [0.1, 0.75], glute_max_r: [0.12, 0.55], glute_max_l: [0.12, 0.55], hamstrings_r: [0.1, 0.45], hamstrings_l: [0.1, 0.45], triceps_r: [0.1, 0.5], triceps_l: [0.1, 0.5], ant_deltoid_r: [0.15, 0.45], ant_deltoid_l: [0.15, 0.45], quads_r: [0.15, 0.45], quads_l: [0.15, 0.45], spinal_extensors_r: [0.15, 0.45], spinal_extensors_l: [0.15, 0.45], calves_r: [0.15, 0.3], calves_l: [0.15, 0.3] },
  props: [{ id: 'mat', kind: 'mat', center: [10, 0, 0], size: [140, 0.6, 90] }],
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 1.5, to: 2.4, label: 'Slam path' }],
  checks: { stillJoints: ['ankle_r', 'ankle_l'], plantedContacts: ['leg_r', 'leg_l'] },
});

const HALF = 16, TOE = 10, WIDTH = 7; // hands clasped: palms about 7 cm apart around a virtual centre
const contacts = ['r', 'l'].map((s) => H.legC(s, { rot: H.footQ(0, s === 'r' ? -TOE : TOE), pole: [1, 0.1, s === 'r' ? 0.3 : -0.3] }));
const st = L.POSES.standing({ stance: HALF, toeOut: TOE }).pose;
const FOOT = { r: [0, L.ANKLE_H, HALF], l: [0, L.ANKLE_H, -HALF] };
function body(o) {
  const p = clone(st); p.root.pos = [r1(o.x), r1(o.y), 0]; p.root.rot = { pitch: r1(-o.hinge) }; const sf = o.spine;
  Object.assign(p.ch, { spine_l5: { rot: 0, flex: r1(sf * 0.4), latFlex: 0 }, spine_t12: { rot: 0, flex: r1(sf * 0.35), latFlex: 0 }, spine_t6: { rot: 0, flex: r1(sf * 0.25), latFlex: 0 } });
  p.ch.neck_c7 = { rot: 0, flex: r1(o.neck * 0.5) }; p.ch.head_c1 = { rot: 0, flex: r1(o.neck * 0.5) };
  p.ik = { leg_r: { target: FOOT.r.slice(), weight: 1 }, leg_l: { target: FOOT.l.slice(), weight: 1 } };
  let q = H.fitLeg(p, 'r', contacts[0], FOOT.r, { rot: -TOE }); q = H.fitLeg(q, 'l', contacts[1], FOOT.l, { rot: -TOE });
  q.ch.sc_r = { protract: 6, elevate: r1(o.elev) }; q.ch.sc_l = clone(q.ch.sc_r);
  return q;
}
// key postures along the rep (body params + ball centre); poses in between interpolate the parameters
const K = {
  chest: { x: 0, y: 90, hinge: 0, spine: 0, neck: 0, elev: 4, C: [26, 116, 0] },
  over: { x: -2, y: 90, hinge: -3, spine: -2, neck: -8, elev: 14, C: [14, 190, 0] },
  upf: { x: -1, y: 90, hinge: -1, spine: -1, neck: -4, elev: 9, C: [42, 152, 0] },
  dnf: { x: -4, y: 88, hinge: 10, spine: 6, neck: -10, elev: 10, C: [48, 145, 0] },
  mid: { x: -8, y: 82, hinge: 28, spine: 14, neck: -15, elev: 8, C: [48, 92, 0] },
  floor: { x: -14, y: 72, hinge: 42, spine: 34, neck: -20, elev: 6, C: [26, 38, 0] },
  lift: { x: -8, y: 84, hinge: 18, spine: 10, neck: -10, elev: 5, C: [30, 88, 0] },
};
const mix = (a, b, f) => { const o = {}; for (const k of Object.keys(a)) o[k] = k === 'C' ? V.lerp(a.C, b.C, f) : a[k] + (b[k] - a[k]) * f; return o; };
// samples [t, params]: hold at the chest, reach up, short pause, slam (fast), at the floor, pick up, stand
const SEG = [['chest', 'upf', 0.6, 1.05, 6], ['upf', 'over', 1.05, 1.5, 6], ['over', 'over', 1.5, 1.75, 0], ['over', 'dnf', 1.75, 1.9, 4], ['dnf', 'mid', 1.9, 2.05, 3], ['mid', 'floor', 2.05, 2.4, 6], ['floor', 'floor', 2.4, 2.6, 0], ['floor', 'lift', 2.6, 3.2, 5], ['lift', 'chest', 3.2, 3.6, 4]];
const samples = [[0, K.chest], [0.6, K.chest]];
for (const [a, b, t0, t1, n] of SEG) { if (!n) { samples.push([t1, K[a]]); continue; } for (let i = 1; i <= n; i++) samples.push([t0 + ((t1 - t0) * i) / n, i === n ? K[b] : mix(K[a], K[b], G.ease(i / n))]); }
samples.push([4.2, K.chest]);
let guess = { plane: 40, elev: 40, axial: 0, elbow: 95, pron: 0, flex: 0, dev: 0 };
const poses = {}, keyframes = []; let worst = 0, prevKey = null, idx = 0;
for (const [t, o] of samples) {
  const same = prevKey && JSON.stringify(prevKey.o) === JSON.stringify(o);
  if (same) { keyframes.push({ t: +t.toFixed(3), pose: prevKey.name }); continue; }
  const a = G.armsOnBall(body(o), o.C, WIDTH, { guess, cont: 0.04 }); const sh = a.ch.shoulder_r;
  guess = { plane: sh.plane, elev: sh.elev, axial: sh.axial, elbow: a.ch.elbow_r.flex, pron: a.ch.wrist_r.pron, flex: a.ch.wrist_r.flex, dev: a.ch.wrist_r.dev };
  worst = Math.max(worst, a.__err); delete a.__err;
  const name = o === K.chest ? 'chest' : o === K.over ? 'over' : o === K.floor ? 'floorKey' : o === K.mid ? 'mid' : o === K.lift ? 'lift' : o === K.upf ? 'upf' : o === K.dnf ? 'dnf' : `k${idx++}`;
  if (!poses[name]) poses[name] = a;
  keyframes.push({ t: +t.toFixed(3), pose: name }); prevKey = { o, name };
}
F.wrapAll(poses);
const ex = H.module_(meta, contacts, poses, keyframes);
const VB = { kind: 'plate', params: { shape: 'ball' }, size: [WIDTH - 3, WIDTH - 3], attach: { joint: 'wrist_r', with: 'wrist_l' } }; // virtual: measures the hand gap only (not added to props)
let width = [1e9, -1e9], handLow = 1e9, trunkMax = 0;
const rep = H.loopReport(ex, { planted: ['leg_r', 'leg_l'], probe: (W) => { const b = G.medBallAt(W, VB); width = [Math.min(width[0], b.width), Math.max(width[1], b.width)]; handLow = Math.min(handLow, W.wrist_r.p[1]); trunkMax = Math.max(trunkMax, G.trunkLean(W)); } });
const Wf = L.fk(poses.floorKey, contacts), Wo = L.fk(poses.over, contacts);
const set = H.setKin(ex);
set('Overhead reach', 'setup', 'Hands clasped at the chest'); set('Overhead reach', 'peak', `Hands about ${Math.round(K.over.C[1])} cm high, shoulders ${Math.round(poses.over.ch.shoulder_r.elev)}° elevation`);
set('Hip hinge', 'setup', 'Standing tall'); set('Hip hinge', 'peak', `Hip ≈${Math.round(poses.floorKey.ch.hip_r.flex)}°, knee ≈${Math.round(H.kneeOf(Wf, 'r'))}° at the bottom`);
set('Trunk', 'setup', 'Upright'); set('Trunk', 'peak', `≈${Math.round(trunkMax)}° from vertical at the bottom (spine flexion ≈${Math.round(K.floor.spine)}°)`);
set('Hands', 'setup', `Clasped (palms ${width[0].toFixed(0)} cm apart)`); set('Hands', 'peak', `Wrists down to ${handLow.toFixed(0)} cm above the floor, between the knees`);
set('Tempo', 'setup', 'Hold 0.6 s'); set('Tempo', 'peak', '0.9 s up, 0.25 s pause, 0.65 s slam, 1.2 s back up');
ex.checks.measure = { name: 'trunkFlexion', min: Math.floor(trunkMax - 3), max: Math.ceil(trunkMax + 3) };
console.log(`Bodyweight Front Slam: wrote ${L.write(ex)} armErr ${worst.toFixed(2)} keys ${keyframes.length}\n  ${JSON.stringify(rep)} width ${width.map((v) => v.toFixed(2))} handLow ${handLow.toFixed(1)} trunk ${trunkMax.toFixed(1)}`);
if (rep.slide > 0.05) { console.error('FAIL: planted feet slide'); process.exitCode = 1; }
if (width[1] - width[0] > 1.5) { console.error('FAIL: hands come apart'); process.exitCode = 1; }
if (worst > 1) { console.error('FAIL: arm solve misses the clasp'); process.exitCode = 1; }
