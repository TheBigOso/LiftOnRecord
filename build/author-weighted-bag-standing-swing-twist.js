// Weighted Bag Standing Swing Twist:
// standing with the feet a little wider than the hips, knees soft, a sandbag held by its two carry handles in
// front of the hips with the arms long. Rotate the trunk to the left, swinging the bag across and out to the left side,
// then swing it back through the middle and across to the right; the hips turn a little with the trunk, the feet stay
// planted. Bilateral, alternating. Legs: lunge family stance (root yaw for the hip turn, both feet planted); trunk turn:
// spine rotation; hands on the bag handles (b8-55 bagArms; b7-32 sandbag prop fixed in the right wrist frame).
const F = require('./families/b7-29');
const { L, V, Q, r1, clone, H } = F;
const { makeFamily } = require('./families/lunge');
const F32 = require('./families/b7-32');
const S = require('./families/b8-55');
const E = (k, v) => +(process.env[k] ?? v);

const meta = F.meta({
  id: 'weighted-bag-standing-swing-twist', name: 'Weighted Bag Standing Swing Twist', url: '',
  aliases: ['Sandbag standing twist', 'Sandbag rotational swing', 'Standing sandbag side-to-side swing'],
  bodyPart: 'Waist (obliques)', secondary: ['Core', 'Shoulders', 'Hips'], equipment: ['Sandbag (weighted bag with handles)'],
  difficulty: 'Beginner', mechanics: 'Compound (trunk rotation with a held load)', plane: 'Transverse', laterality: 'Bilateral, alternating', side: 'bilateral',
  muscles: { target: ['obliques*'], synergist: ['abs', 'ant_deltoid*', 'glute_med*'], stabilizer: ['core', 'spinal_extensors*', 'forearm_flexors*', 'quads*', 'side_deltoid*'] },
  notes: { 'obliques*': 'Turn the trunk and then brake the swing at each side (clinical opinion; trunk rotation exercises).', abs: 'Help control the rotation.', 'ant_deltoid*': 'Hold the bag out in front with long arms.', 'glute_med*': 'Turn and steady the hips.', core: 'Braces the trunk.', 'spinal_extensors*': 'Keep the spine tall as it turns.', 'forearm_flexors*': 'Grip the handles.', 'quads*': 'Hold the soft knees.', 'side_deltoid*': 'Steady the arms.' },
  breathing: ['Breathe out as the bag swings to each side, breathe in through the middle.', 'About 1.2 s per side'],
  rx: ['2-3', '10-16 swings (alternating)', 'controlled, about 1.2 s per side', '2-3 times a week', 'Heavier bag once the swing stays controlled'],
  phases: [['setup', 'Stand', 0, 0.5, 'natural', 0.3, 'Stand tall, knees soft, bag held by the handles in front of the hips.'],
    ['left', 'Swing left', 0.5, 1.7, 'exhale', 1, 'Turn the trunk to the left and swing the bag across and out to the left; the hips turn a little.'],
    ['mid', 'Through the middle', 1.7, 2.6, 'inhale', 0.6, 'Swing the bag back through the middle.'],
    ['right', 'Swing right', 2.6, 3.8, 'exhale', 1, 'Turn to the right and swing the bag out to the right side.'],
    ['reset', 'Back to the middle', 3.8, 4.8, 'inhale', 0.4, 'Back through the middle and keep alternating.']],
  mistakes: [['Swinging with the arms only', 'Turn the ribs and shoulders; the arms follow.'], ['Feet spinning', 'Keep the feet planted; let the hips turn only a little.'], ['Rounding the back', 'Stand tall with the chest up.']],
  kin: [['Trunk rotation', 'About 35-45 degrees to each side, shoulders turning more than the hips (clinical opinion)'], ['Bag path', 'From the middle out to the side at about hip height (clinical opinion)'], ['Knees', 'Soft, about 10-15 degrees (clinical opinion)'], ['Tempo', 'Controlled, about 1.2 s per side (clinical opinion)']],
  sources: [],
  safety: { cautions: ['Low-back pain: make the turn smaller and slower.', 'Use a bag you can stop at each side without jerking.'], modify: ['Smaller turn.'], regressions: ['Standing trunk rotation without load.'], progressions: ['Heavier bag.', 'Sandbag rotational lunge.'] },
  camera: 'front', planted: ['leg_r', 'leg_l'], props: [],
});

const FA = makeFamily({ toe: 10, half: 16 });
const half = 16, KNEE = E('KNEE', 14);
function legs(yaw) {
  const spec = { root: [0, 80, 0], pitch: -4, rot: { yaw: r1(yaw), roll: 0 }, spine: { l5: 0, t12: 0, t6: 0 }, feet: { r: { c: 'flat', x: 0, z: half }, l: { c: 'flat', x: 0, z: -half } } };
  const s2 = FA.rootY(spec, KNEE, 'r'); spec.root[1] = s2.root[1];
  const p = FA.pose(spec); p.root.rot = { pitch: p.root.rot.pitch, yaw: r1(yaw), roll: 0 };
  return p;
}
const TW = E('TW', 34), HY = E('HY', 10);
// u: -1 (left) .. 0 .. 1 (right); trunk turn TW * u in the spine, hips HY * u
function key(u0) {
  const u = -u0; // u0 = -1 turns the chest toward -Z (the figure's left)
  let p = legs(HY * u); // root yaw turns the pelvis the same way as the spine twist (checked from the chest direction below)
  p = F32.twist(p, r1(-TW * u));
  p.ch.sc_r = { protract: 6, elevate: 2 }; p.ch.sc_l = clone(p.ch.sc_r);
  const W = L.fk(p, FA.contacts), Sm = V.scale(V.add(W.shoulder_r.p, W.shoulder_l.p), 0.5);
  const right = V.norm(V.sub(W.shoulder_r.p, W.shoulder_l.p)), fwd = V.norm(V.cross(right, [0, 1, 0]));
  const fw = V.dot(fwd, [1, 0, 0]) < 0 ? V.scale(fwd, -1) : fwd;
  const ax = V.norm([right[0], 0, right[2]]);
  const M0 = V.add(V.add(Sm, V.scale(fw, E('FX', 26))), [0, E('DY', -40), 0]);
  const M = S.bagClearM(W, M0, [0, 1, 0], ax, { dir: fw, clr: 1 });
  p = S.bagArms(p, M, { up: [0, 1, 0], axisHint: ax });
  p.__fw = fw;
  return p;
}
const poses = { mid: key(0), l50: key(-0.5), left: key(-1), lHold: key(-1.04), r50: key(0.5), right: key(1), rHold: key(1.04) };
const chest = Object.fromEntries(Object.entries(poses).map(([k, p]) => [k, r1(Math.atan2(-p.__fw[2], p.__fw[0]) / Math.PI * 180)]));
const errs = Object.fromEntries(Object.entries(poses).map(([k, p]) => [k, p.__bag])); Object.values(poses).forEach((p) => { delete p.__bag; delete p.__fw; });
const keyframes = F.keys([['mid', 0], ['mid', 0.5], ['l50', 1.0], ['left', 1.5], ['lHold', 1.7], ['left', 1.85], ['l50', 2.2], ['mid', 2.6], ['r50', 3.1], ['right', 3.6], ['rHold', 3.8], ['right', 3.95], ['r50', 4.35], ['mid', 4.8]]);
const ex = H.module_(meta, FA.contacts.filter((c) => /^leg_/.test(c.id)), poses, keyframes);
ex.props = [S.bagProp()];
const rep = F.CA.scan(ex, { bag: (W) => S.bagClear(W).d, bagY: (W) => S.bagMinY(W) });
const Wm = L.fk(poses.mid, ex.contacts), Wl = L.fk(poses.left, ex.contacts), bl = S.bagFrom(Wl), bm = S.bagFrom(Wm);
const set = H.setKin(ex);
set('Trunk rotation', 'setup', 'Square to the front'); set('Trunk rotation', 'peak', `Chest turns ${Math.abs(chest.left)}° to each side (spine ${TW}°, hips ${HY}°)`);
set('Bag path', 'setup', `Bag centre in front of the hips (${Math.round(bm.c[1])} cm high)`); set('Bag path', 'peak', `${Math.round(Math.abs(bl.c[2] - bm.c[2]))} cm out to the side at ${Math.round(bl.c[1])} cm`);
set('Knees', 'setup', `≈${Math.round(H.kneeOf(Wm, 'r'))}°`); set('Knees', 'peak', 'Unchanged, feet planted');
set('Tempo', 'setup', 'Stand 0.5 s'); set('Tempo', 'peak', '1.2 s to each side, 0.9 s back through the middle');
S.finishArms(ex, rep, { measure: 'kneeFlexion', extra: [rep.bag[0] < -1 && `bag into the body ${rep.bag[0]}`, rep.bagY[0] < 0 && 'bag through the floor', Math.max(...Object.values(errs).map((e) => Math.max(e.eR, e.eL))) > 1.5 && `hands off the handles ${JSON.stringify(errs)}`] });
console.log('  chest', JSON.stringify(chest), 'bag', JSON.stringify(errs));
