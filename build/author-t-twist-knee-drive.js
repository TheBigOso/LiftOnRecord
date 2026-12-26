// T-Twist Knee Drive: a quick,
// springy standing knee drive with a trunk twist and the arms held out in a T. Standing tall, feet hip width, arms
// straight out to the sides at shoulder height. Shift onto the left foot and drive the right knee up and slightly across
// to hip height while the chest and the T of the arms turn toward the knee; step it back down, then drive the left knee
// with the twist to the left. Alternating, light on the feet (plyometric rhythm; the stance foot stays planted here).
// Built on b6-18 standing (both feet planted, fitted leg channels): the driving leg is released (weight 0, FK) and the
// root shifts over the stance foot; the twist is spread over the spine (b7-20 spineRot split).
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const G = require('./families/gear-g3attach');
const BP = require('./families/b6-18');
const C20 = require('./families/b7-20');
const X = require('./families/b6-14');
const meta = G.meta({
  id: 't-twist-knee-drive', name: 'T-Twist Knee Drive', url: '',
  aliases: ['Standing twist knee drive (arms in a T)', 'T-arm rotational knee drive', 'Twisting high knee drive'], bodyPart: 'Plyometrics (hip flexors and obliques)', secondary: ['Waist (obliques)', 'Shoulders (holding the T)', 'Calves'], equipment: ['Body weight'],
  mechanics: 'Compound (hip flexion with trunk rotation)', plane: 'Multiplanar', side: 'bilateral', cam: 'threeQuarter', difficulty: 'Beginner',
  muscles: { target: [...G.both('hip_flexors'), ...G.both('obliques')], synergist: ['core', ...G.both('quads'), ...G.both('lat_deltoid')], stabilizer: [...G.both('glute_med'), ...G.both('calves'), ...G.both('upper_traps')] },
  notes: { hip_flexors_r: 'Drive the knee up quickly.', hip_flexors_l: 'Drive the knee up quickly.', obliques_r: 'Turn the trunk toward the driving knee.', obliques_l: 'Turn the trunk toward the driving knee.', core: 'Keeps the trunk tall through the twist.', lat_deltoid_r: 'Hold the arms out in the T.', lat_deltoid_l: 'Hold the arms out in the T.', glute_med_r: 'Holds the pelvis level on the stance leg.', glute_med_l: 'Holds the pelvis level on the stance leg.', calves_r: 'Keep the rhythm springy.', calves_l: 'Keep the rhythm springy.' },
  breathing: { pattern: 'Breathe out sharply on each knee drive.', cadence: 'About 0.5 s up, 0.5 s down per side' },
  rx: { sets: '3', reps: '20-30 s or 10-12 per side', tempo: 'Quick and springy', rest: '30-60 s', progression: 'Faster rhythm, then add a small hop on the stance foot' },
  phases: [
    { id: 'setup', label: 'Stand, arms in a T', end: 0.5, cue: 'Stand tall, feet hip width, arms straight out to the sides at shoulder height.', w: 0.3 },
    { id: 'right', label: 'Right knee drive and twist', end: 1.5, breath: 'exhale', cue: 'Drive the right knee up and slightly across as the chest and arms turn toward it; step it back down.', w: 1 },
    { id: 'left', label: 'Left knee drive and twist', end: 2.5, breath: 'exhale', cue: 'Drive the left knee up and turn the T toward it; step back down.', w: 1 },
    { id: 'reset', label: 'Stand', end: 2.8, cue: 'Stay light on the feet and keep alternating.', w: 0.3 },
  ],
  mistakes: [['Arms dropping', 'Keep the T at shoulder height.'], ['Leaning back to lift the knee', 'Stay tall; drive the knee, not the trunk.'], ['Twisting from the neck only', 'Turn the chest; the head follows.'], ['Heavy landings', 'Set the foot down softly and quickly.']],
  kin: [['Hip flexion', 'Knee up to about hip height (90-100 degrees) (clinical opinion)', []], ['Trunk rotation', 'Chest turns about 25-35 degrees toward the driving knee (clinical opinion)', []], ['Arms', 'Straight out to the sides at shoulder height (clinical opinion)', []], ['Tempo', 'Quick, about 1 s per side (clinical opinion)', []]],
  safety: { cautions: ['Clear space around you for the arms.', 'Low-back pain with the twist: turn less.'], modify: ['No twist, knee drive only.'], regressions: ['Slow marching knee drive with the twist.'], progressions: ['Add a small hop on the stance foot.', 'Faster rhythm.'] },
  act: { hip_flexors_r: [0.1, 0.55], hip_flexors_l: [0.1, 0.55], obliques_r: [0.1, 0.4], obliques_l: [0.1, 0.4], core: [0.15, 0.35], quads_r: [0.1, 0.25], quads_l: [0.1, 0.25], lat_deltoid_r: [0.3, 0.32], lat_deltoid_l: [0.3, 0.32], glute_med_r: [0.1, 0.3], glute_med_l: [0.1, 0.3], calves_r: [0.15, 0.3], calves_l: [0.15, 0.3] },
  props: [{ id: 'mat', kind: 'mat', center: [0, 0, 0], size: [120, 0.6, 90] }],
  guides: [{ id: 'kneePath', kind: 'path', joint: 'knee_r', from: 0.5, to: 1.0, label: 'Right knee drives up' }],
  checks: { stillJoints: [], plantedContacts: ['leg_r', 'leg_l'] },
});
const S = BP.standing({ stance: 10, toeOut: 6, knee: 4 });
const base = clone(S.pose); base.root.rot = { yaw: 0, pitch: base.root.rot.pitch || 0, roll: 0 };
const T = (p) => { for (const s of ['r', 'l']) { p.ch[`shoulder_${s}`] = { plane: 0, elev: 88, axial: 0 }; p.ch[`elbow_${s}`] = { flex: 4 }; p.ch[`wrist_${s}`] = { pron: 0, flex: 0, dev: 0 }; p.ch[`sc_${s}`] = { protract: 0, elevate: 2 }; } return p; };
const ROT = +(process.env.ROT || 30), HIP1 = 95, KNEE1 = 100, SHIFT = 4;
const L0 = { hip: base.ch.hip_r.flex, knee: base.ch.knee_r.flex, dorsi: base.ch.ankle_r.dorsi };
// f: 0 standing, 1 knee up; side s drives (other leg planted)
function key(f, s) {
  let p = T(clone(base)); const o = s === 'r' ? 'l' : 'r', sg = s === 'r' ? 1 : -1, k = Math.min(1, f * 1.25);
  p.root.pos = [base.root.pos[0], base.root.pos[1], r1(base.root.pos[2] - sg * SHIFT * Math.min(1, f * 2))];
  Object.assign(p.ch, C20.spineRot(sg * ROT * f));
  p.ch.neck_c7 = { rot: r1(-sg * ROT * f * 0.2), flex: 0 }; p.ch.head_c1 = { rot: r1(-sg * ROT * f * 0.15), flex: 0 };
  p.ik = clone(S.pose.ik);
  p = S.fit(p); T(p);
  Object.assign(p.ch, C20.spineRot(sg * ROT * f));
  p.ch.neck_c7 = { rot: r1(-sg * ROT * f * 0.2), flex: 0 }; p.ch.head_c1 = { rot: r1(-sg * ROT * f * 0.15), flex: 0 };
  if (f > 0) {
    p.ch[`hip_${s}`] = { flex: r1(L0.hip + (HIP1 - L0.hip) * f), abd: r1(-8 * f), rot: r1(6 * f) }; p.ch[`knee_${s}`] = { flex: r1(L0.knee + (KNEE1 - L0.knee) * k) }; p.ch[`ankle_${s}`] = { dorsi: r1(L0.dorsi + (10 - L0.dorsi) * f) };
    p.ik[`leg_${s}`].weight = 0;
  }
  return p;
}
const poses = { stand: key(0, 'r') };
for (const [n, f] of [['a', 0.04], ['b', 0.45], ['c', 1], ['d', 1.03]]) { poses[`r${n}`] = key(f, 'r'); poses[`l${n}`] = key(f, 'l'); }
const kf = [['stand', 0], ['stand', 0.5], ['ra', 0.56], ['rb', 0.75], ['rc', 0.95], ['rd', 1.05], ['rb', 1.3], ['ra', 1.44], ['stand', 1.5], ['la', 1.56], ['lb', 1.75], ['lc', 1.95], ['ld', 2.05], ['lb', 2.3], ['la', 2.44], ['stand', 2.5], ['stand', 2.8]];
X.wrapPoses(poses);
const ex = H.module_(meta, S.contacts, poses, kf.map(([pose, t]) => ({ t, pose })));
let footMin = 1e9, legGap = 1e9;
const F20 = require('./families/b6-20');
const rep = H.loopReport(ex, { planted: ['leg_r', 'leg_l'], probe: (W, pz) => { for (const s of ['r', 'l']) if (pz.ik[`leg_${s}`].weight < 0.999 && pz.ik[`leg_${s}`].weight < 0.5) footMin = Math.min(footMin, H.bottomOf(W, `foot_${s}`)); legGap = Math.min(legGap, F20.legGap(W).d); } });
const Wt = L.fk(poses.rc, S.contacts), set = H.setKin(ex);
set('Hip flexion', 'setup', `≈${Math.round(L0.hip)}° standing`); set('Hip flexion', 'peak', `≈${HIP1}°, knee ${Math.round(Wt.knee_r.p[1])} cm high`);
set('Trunk rotation', 'setup', 'Square'); set('Trunk rotation', 'peak', `≈${ROT}° toward the driving knee (spine)`);
set('Arms', 'setup', 'Straight out in a T at shoulder height'); set('Arms', 'peak', 'Unchanged; the T turns with the chest');
set('Tempo', 'setup', '0.5 s stand'); set('Tempo', 'peak', '0.45 s up, 0.55 s down per side');
X.fitMeasure(ex, 'hipFlexion', 4);

console.log(`T-Twist Knee Drive: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} footMin ${r1(footMin)} legGap ${r1(legGap)}`);
X.finishChecks(ex, 't-twist-knee-drive', { slide: rep.slide, floor: rep.floor });
if (footMin < -0.3) { console.error('FAIL: moving foot goes into the floor'); process.exitCode = 1; }
if (legGap < -0.5) { console.error('FAIL: legs collide'); process.exitCode = 1; }
