// Bosu Ball Plank Hold:
// forearm plank with both forearms on top of a bosu dome (elbows under the shoulders,
// palms down) and the toes on the floor (planted), body in one straight line from head to heels. Held with a slow
// breathing settle (the pelvis sinks and lifts a few millimetres while the brace holds). Bilateral, isometric.
// Gear: bosu prop (src/gear/attach.js); forearm plank as in author-front-plank.js with the forearms raised on the dome.
const F = require('./families/b8-50');
const { L, G, GA, H } = F;
const { R, V, Q, r1, clone } = L;
const ID = 'bosu-ball-plank-hold';
const meta = F.meta({
  id: ID, name: 'Bosu Ball Plank Hold', url: '', refTitle: 'Bosu Ball Plank Hold',
  aliases: ['Bosu forearm plank', 'Unstable forearm plank', 'Plank on a bosu dome'], bodyPart: 'Waist (core)', secondary: ['Shoulders', 'Glutes'], equipment: ['Bosu ball'],
  mechanics: 'Isometric (anti-extension)', plane: 'Sagittal', side: 'bilateral', cam: 'side',
  muscles: { target: ['core'], synergist: G.both('obliques'), stabilizer: [...G.both('serratus'), ...G.both('ant_deltoid'), ...G.both('glute_max'), ...G.both('quads')], lengthened: [] },
  notes: { core: 'Resists sagging; forearms on an unstable base raise abdominal activity (Behm 2010).', obliques_r: 'Brace against sideways tipping of the dome (Behm 2010).', obliques_l: 'Brace against sideways tipping of the dome (Behm 2010).', serratus_r: 'Keeps the shoulder blades flat on the ribs (clinical opinion).', serratus_l: 'Keeps the shoulder blades flat on the ribs (clinical opinion).' },
  breathing: { pattern: 'Slow, steady breaths behind the brace.', cadence: 'About 3 s in, 3 s out' },
  rx: { reps: '3-5 holds of 20-45 s', tempo: 'hold', rest: '30-60 s' },
  phases: [
    { id: 'setup', label: 'Plank on the dome', end: 1.0, cue: 'Forearms on the dome, elbows under the shoulders, body straight from head to heels.', w: 0.8 },
    { id: 'hold', label: 'Hold', end: 4.0, breath: 'exhale', cue: 'Brace the abs and squeeze the glutes; push the forearms into the dome.', w: 0.85 },
    { id: 'breathe', label: 'Breathe', end: 7.0, breath: 'inhale', cue: 'Breathe slowly; hips stay level with the shoulders.', w: 0.8 },
    { id: 'reset', label: 'Hold', end: 8.0, cue: 'Keep the line; neck long, eyes down.', w: 0.8 },
  ],
  mistakes: [['Hips sagging', 'Squeeze the glutes and brace the abs.'], ['Hips piking up', 'Lower the hips to the shoulder-heel line.'], ['Shoulders sinking between the blades', 'Push the forearms into the dome.'], ['Holding the breath', 'Breathe behind the brace.']],
  kin: [['Body line', 'Head, shoulders, hips and heels in one line (standard coaching)', []], ['Elbows', 'Under the shoulders, forearms on the dome (standard setup)', []], ['Base', 'Unstable forearm support raises trunk demand (Behm 2010)', ['behm2010']], ['Hold', 'Isometric hold with breathing (clinical opinion)', []]],
  safety: { cautions: ['Lower the knees if the low back sags or aches.'], modify: ['Knees down on the floor.'], regressions: ['Front plank on the floor.'], progressions: ['Feet on the dome instead, or lift one foot.'] },
  act: { core: [0.5, 0.58], obliques_r: [0.35, 0.4], obliques_l: [0.35, 0.4], serratus_r: [0.3, 0.34], serratus_l: [0.3, 0.34], ant_deltoid_r: [0.3, 0.34], ant_deltoid_l: [0.3, 0.34], glute_max_r: [0.25, 0.3], glute_max_l: [0.25, 0.3], quads_r: [0.2, 0.24], quads_l: [0.2, 0.24] },
  props: [],
  checks: { plantedContacts: ['arm_r', 'arm_l', 'leg_r', 'leg_l'] },
});
const UA = L.UA, FA = L.FA, EZ = 14, FR = 3.6; // elbow half width, forearm resting radius (cm)
const DX = 13; // dome centre ahead of the elbows
const bs = F.bosuS({ x: DX }), B = bs.B;
// elbow / wrist height: the straight forearm clears the dome along its length
let EY = 0; for (let k = 0; k <= 20; k++) { const x = (FA * k) / 20, y = B.surfaceY(x, EZ); if (y != null) EY = Math.max(EY, y + FR); }
EY = r1(EY);
const E = { r: [0, EY, EZ], l: [0, EY, -EZ] }, WT = { r: [r1(FA), EY, EZ], l: [r1(FA), EY, -EZ] };
let p0 = clone(L.POSES.plank().pose); delete p0.ik;
Object.assign(p0.ch, { knee_r: { flex: 3 }, knee_l: { flex: 3 }, sc_r: { protract: 6, elevate: 0 }, sc_l: { protract: 6, elevate: 0 }, ankle_r: { dorsi: 15 }, ankle_l: { dorsi: 15 } });
p0.root.rot = { pitch: p0.root.rot.pitch, yaw: 0, roll: 0 };
F.spine(p0, { neck: -14 });
const frame = (p, l5) => { const q = clone(p); q.ch.spine_l5.flex = r1(l5); return L.solvePose(q, ['root.pos.0', 'root.pos.1', 'root.rot.pitch'], [(W) => [W.shoulder_r.p[0] * 3, (W.shoulder_r.p[1] - (EY + UA)) * 3], (W, qq) => (l5 === 0 ? [H.bottomOf(W, 'foot_r') * 3] : [(V.len(V.sub(W.hip_r.p, AT.r)) - LEGD) * 3])], { iters: 400 }).pose; };
let AT = null, LEGD = 0;
const plank0 = frame(p0, 0); const W0 = L.fk(plank0);
AT = { r: W0.ankle_r.p.map(r1), l: W0.ankle_l.p.map(r1) }; LEGD = V.len(V.sub(W0.hip_r.p, AT.r));
const contacts = [Object.assign(L.handContact('r'), { label: 'Right forearm', pole: [-0.5, -1, 0] }), Object.assign(L.handContact('l'), { label: 'Left forearm', pole: [-0.5, -1, 0] }),
  Object.assign(L.legContact('r'), { pole: [0.3, -1, 0.08], handRot: H.qArr(W0.ankle_r.q) }), Object.assign(L.legContact('l'), { pole: [0.3, -1, -0.08], handRot: H.qArr(W0.ankle_l.q) })];
const ARM_G = (s) => [{ [`shoulder_${s}`]: { plane: 90, elev: 90, axial: 0 }, [`elbow_${s}`]: { flex: 90 }, [`wrist_${s}`]: { pron: 90, flex: 0, dev: 0 } }];
function poseAt(l5) {
  let p = frame(plank0, l5);
  p.ik = { arm_r: { target: WT.r.slice(), weight: 1 }, arm_l: { target: WT.l.slice(), weight: 1 }, leg_r: { target: AT.r.slice(), weight: 1 }, leg_l: { target: AT.l.slice(), weight: 1 } };
  for (const s of ['r', 'l']) { p = H.fitLeg(p, s, contacts[s === 'r' ? 2 : 3], AT[s]); p = H.fitArm(p, s, contacts[s === 'r' ? 0 : 1], WT[s], ARM_G(s)); delete p.__cost; }
  return p;
}
const poses = { hold: poseAt(0), sink: poseAt(-2.5), lift: poseAt(1.5) };
const keyframes = F.keys([[0, 'hold'], [1.0, 'hold'], [4.0, 'sink'], [7.0, 'lift'], [8.0, 'hold']]);
const ex = F.H.module_(meta, contacts, poses, keyframes);
ex.props = [bs.prop];
const P = F.probes();
F.finish(ex, { planted: ['arm_r', 'arm_l', 'leg_r', 'leg_l'], probe: (W) => { P.add('forearm', Math.min(F.gapTo(W, bs, 'forearm_r'), F.gapTo(W, bs, 'forearm_l'))); P.add('dome', GA.ballClear(W, bs, { skip: /^(forearm|hand|thumb)_/ }).d); P.add('elbowX', W.elbow_r.p[0]); P.add('elbowY', W.elbow_r.p[1]); },
  log: () => P.str() + ` EY ${EY}`, gates: () => [[P.o.forearm[0] < -1.5 || P.o.forearm[1] > 2, 'forearms not on the dome'], [P.o.dome[0] < -1, 'body into the dome']] });
