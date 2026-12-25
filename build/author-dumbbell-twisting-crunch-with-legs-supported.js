// Dumbbell Twisting Crunch with Legs Supported:
// lying on the back on a mat with the calves resting on a flat bench (hips and knees about 90 degrees), a dumbbell held
// across the upper chest, a hand on each end. Curl up and turn the upper trunk so the right shoulder travels toward the
// left knee, squeeze, lower; repeat to the other side. The low back and pelvis stay down; the turn comes from the thoracic
// spine. Bilateral (alternating).
// Trunk keys (spine, neck, head; the root does not move): the library's twist crunch legs-up
// (src/exercises/twist-crunch-legs-up.json). Legs, bench and leg contacts: the overhead sit-up with legs on bench
// (src/exercises/overhead-sit-up-with-legs-on-bench.json, same lying base). The dumbbell is held across the upper chest;
// the hands are solved onto the tops of its end plates once in the chest frame; the arm channels are thorax-relative,
// so the arms and the dumbbell (attached to spine_t6) ride with the trunk.
const B = require('./families/b8-20');
const { L, H, D } = B;
const { V, Q, R, rig, r1, clone } = L;
const G3 = require('./families/g3-benches');
const GB = require('./families/gear-benches');
const EQ = require('./families/equip');
const tc = B.base('twist-crunch-legs-up'), lb = B.base('overhead-sit-up-with-legs-on-bench');

const m = B.meta({
  id: 'dumbbell-twisting-crunch-with-legs-supported', name: 'Dumbbell Twisting Crunch with Legs Supported', url: '',
  aliases: ['Weighted twisting crunch, calves on a bench', 'Dumbbell cross crunch with legs on a bench', 'Weighted oblique crunch, legs supported'],
  bodyPart: 'Waist (obliques, abdominals)', secondary: [], equipment: ['Dumbbell (one, on the chest)', 'Flat bench (calf support)', 'Exercise mat'], difficulty: 'Intermediate',
  mechanics: 'Isolation (trunk flexion with rotation)', plane: 'Multiplanar', laterality: 'Bilateral, alternating', side: 'bilateral',
  muscles: { target: ['obliques*', 'rectus_abdominis'], synergist: [], stabilizer: ['core', 'forearm_flexors*', 'pec*'] },
  notes: { obliques: 'External oblique of one side with the internal oblique of the other turn the trunk (Escamilla 2006; Konrad 2001).', rectus_abdominis: 'Curls the shoulders off the mat (Escamilla 2006).',
    core: 'Keeps the pelvis and low back down (clinical opinion).', pec: 'Hold the dumbbell on the chest (clinical opinion).' },
  breathing: ['Breathe out as you curl and turn, in as you lower.', 'About 1 s up, 0.4 s squeeze, 1.4 s down each side'],
  rx: ['3', '8-12 each side', '1-0.5-1.5-0', '2-3 times a week', 'Heavier dumbbell, or a pause at the top.'],
  phases: [['setup', 'Lie back, calves on the bench', 0, 0.6, 'natural', 0.15, 'Lie on the mat with the calves on the bench, hips and knees at about 90 degrees; hold a dumbbell upright on the chest with crossed forearms.'],
    ['twistR', 'Curl and turn right shoulder up', 0.6, 1.6, 'exhale', 0.85, 'Curl up and turn the right shoulder toward the left knee.'],
    ['holdR', 'Squeeze', 1.6, 2.0, 'hold', 1, 'Squeeze; the low back stays down.'],
    ['lowerR', 'Lower', 2.0, 3.9, 'inhale', 0.4, 'Lower slowly to the mat.'],
    ['twistL', 'Curl and turn left shoulder up', 3.9, 5.3, 'exhale', 0.85, 'Curl up and turn the left shoulder toward the right knee; squeeze.'],
    ['lowerL', 'Lower', 5.3, 6.7, 'inhale', 0.4, 'Lower slowly to the mat.'],
    ['reset', 'Reset', 6.7, 7.2, 'natural', 0.15, 'Shoulders down; repeat.']],
  mistakes: [['Pulling with the arms', 'Keep the dumbbell still over the chest; the trunk does the work.'], ['Twisting from the hips', 'Keep the pelvis and calves still; turn the rib cage.'], ['Dropping back down', 'Lower slowly.'], ['Chin jammed to the chest', 'Keep a fist of space under the chin.']],
  kin: [['Upper trunk (T12 to C7) from the floor', 'About 30-40 degrees in a crunch (Escamilla 2006)', ['escamilla2006']], ['Trunk rotation', 'Upper trunk turned about 15-25 degrees (clinical opinion)', []], ['Hip and knee', 'About 90/90 with the calves on the bench (common coaching)', []], ['Tempo', 'Controlled, slower down (clinical opinion)', []]],
  sources: ['escamilla2006', 'konrad2001'],
  safety: { cautions: ['Neck strain: keep the chin off the chest and the movement small.'], regressions: ['Twisting crunch with no dumbbell.'], progressions: ['Heavier dumbbell.', 'Pause at the top.'] },
  camera: 'threeQuarter', cameraOver: { threeQuarter: { yaw: 40, pitch: 22, label: '3/4' }, side: { yaw: 0, pitch: 8, label: 'Side' } },
  guides: [], planted: ['leg_r', 'leg_l'], still: ['pelvis', 'ankle_r', 'ankle_l'], measure: 'trunkFlexion',
});

const TRUNK = ['spine_l5', 'spine_t12', 'spine_t6', 'neck_c7', 'head_c1'];
const legBase = lb.poses.lie;
const body = (k) => { const p = clone(legBase); for (const j of TRUNK) p.ch[j] = clone(tc.poses[k].ch[j]); p.root = clone(tc.poses[k].root); return p; };
// a dumbbell held across the chest (handle across the body, just off the sternum), the hands on top of its end plates: the
// dumbbell is attached to spine_t6 (src/gear/attach.js body-mounted dumbbell) and the hands are solved onto its plates
// once in the chest frame (g3-benches armsAt)
const b0 = body('lie'), Wb0 = L.fk(b0, lb.contacts), inF = (W, off) => V.add(W.spine_t6.p, Q.rot(W.spine_t6.q, off)), dirF = (W, d) => Q.rot(W.spine_t6.q, d);
const T6 = (off) => inF(Wb0, off), Tx = (v) => dirF(Wb0, v);
const chestF = -Math.min(...['pecs_r', 'pecs_l', 'chest', 'ribcage'].map((s) => GB.shapePlane(Wb0, s, { o: Wb0.spine_t6.p, n: Tx([-1, 0, 0]) })));
const DBX = chestF + +(process.env.DBX ?? 8), DBY = +(process.env.DBY ?? 6); // a hand's breadth off the upper chest, elbows up (they would go through the mat on the turn if held low and wide)
const item = { id: 'db', kind: 'dumbbell', size: [30, 11, 11], attach: { joint: 'spine_t6', offset: [r1(DBX), DBY, 0] }, params: { axis: [0, 0, 1] } };
const arms = G3.armsAt(b0, { g: T6([DBX + 6.5, DBY, 11]), palm: Tx([-1, 0, 0]), elbow: T6([chestF + 24, DBY - 4, 16]), wElbow: 0.5 }, { g: T6([DBX + 6.5, DBY, -11]), palm: Tx([-1, 0, 0]), elbow: T6([chestF + 24, DBY - 4, -16]), wElbow: 0.5 });
const armErr = arms.__err;
const best = { off: item.attach.offset, ax: item.params.axis };
const ARMJ = ['shoulder_r', 'shoulder_l', 'elbow_r', 'elbow_l', 'wrist_r', 'wrist_l', 'sc_r', 'sc_l'];
const poses = {};
for (const k of Object.keys(tc.poses)) { const p = body(k); for (const j of ARMJ) if (arms.ch[j]) p.ch[j] = clone(arms.ch[j]); poses[k] = p; }
const ex = H.assemble(m, { contacts: clone(lb.contacts), poses, keyframes: clone(tc.keyframes), props: [...clone(lb.props), item] });
// checks: dumbbell vs the body over the loop (hands excluded), arms vs the trunk / head, legs on the bench
const tl = R.buildTimeline(ex); let dbc = { d: 1e9 }, armc = { d: 1e9 };
const Y = require('./families/b7-19');
for (let i = 0; i <= 200; i++) {
  const t = (i / 200) * ex.timeline.duration, W = R.evalPose(rig, tl.pose(t), ex.contacts), c = inF(W, item.attach.offset), A = dirF(W, item.params.axis);
  const seg = (a, b, r) => EQ.segmentClear(W, V.add(c, V.scale(A, a)), V.add(c, V.scale(A, b)), r, { skip: /^(hand|thumb|forearm)_/, n: 6 });
  const d = [seg(-15, -8, 5.5), seg(8, 15, 5.5), seg(-8, 8, 1.8)].reduce((mm, v) => (v.d < mm.d ? v : mm)); if (d.d < dbc.d) dbc = Object.assign({}, d, { t: +t.toFixed(2) });
  const a = Y.armClear(W, { sides: ['r', 'l'] }); if (a.d < armc.d) armc = Object.assign(a, { t: +t.toFixed(2) });
}
const Wl = L.fk(poses.lie, ex.contacts), Wh = L.fk(poses.holdR, ex.contacts);
const upTr = (W) => V.angle(V.sub(W.neck_c7.p, W.spine_t12.p), [-1, 0, 0]);
const rotOf = (p) => r1(-(p.ch.spine_t12.rot + p.ch.spine_t6.rot + p.ch.spine_l5.rot));
H.kin(ex, {
  'Upper trunk': [`${B.dg(upTr(Wl))} (lying)`, `${B.dg(upTr(Wh))} at the top`],
  'Trunk rotation': ['0°', `≈${Math.round(rotOf(poses.holdR))}° toward each knee`],
  'Hip and knee': [`Calves on the ${lb.props.find((x) => x.kind === 'bench').size[1]} cm bench, hips ≈${Math.round(poses.lie.ch.hip_r.flex)}°, knees ≈${Math.round(poses.lie.ch.knee_r.flex)}°`, 'Unchanged'],
  Tempo: ['0.6 s', '1 s up and turn, 0.4 s squeeze, 1.4 s down, each side'],
});
H.finish(ex, m, { pad: 3, extra: { armErr, db: best, dbc, armc }, fails: [dbc.d < -1.5 ? `dumbbell into the body ${JSON.stringify(dbc)}` : null, armc.d < -1 ? `arms into the body ${JSON.stringify(armc)}` : null].filter(Boolean) });
