// Dumbbell Incline Close Grip Press Variation:
// lying on an adjustable bench with the back pad at 30 degrees, glutes in the crease, feet planted. Two dumbbells held
// together in a neutral grip (palms facing, handles along the trunk, plates touching) are lowered together to the upper
// chest with the elbows tucked close to the ribs, then pressed back up over the shoulders, still touching. Bilateral.
// The close-grip dumbbell press (author-close-grip-dumbbell-press.js, flat bench) moved onto the 30-degree incline
// base (b3-chest benchBase(30), as the incline dumbbell hammer press): the dumbbell centres are set in the trunk frame
// (along the trunk toward the feet / out of the chest) and solved with b8-20.js dbArm (centre, handle axis along the
// trunk, palm in, elbow tucked).
const B = require('./families/b8-20');
const { L, H, D } = B;
const { V, r1, clone } = L;
const C = require('./families/b3-chest');
const T3 = require('./families/b3-triceps');

const m = B.meta({
  id: 'dumbbell-incline-close-grip-press-variation', name: 'Dumbbell Incline Close Grip Press Variation', url: '',
  aliases: ['Incline close-grip dumbbell press', 'Incline crush press (dumbbells together)', 'Incline neutral-grip squeeze press'],
  bodyPart: 'Upper arms (triceps)', secondary: ['Chest (upper)', 'Shoulders (front)'], equipment: ['Dumbbell (two)', 'Adjustable bench (30 degree incline)'], difficulty: 'Intermediate',
  mechanics: 'Compound (elbow extension and shoulder flexion)', plane: 'Sagittal', laterality: 'Bilateral, symmetric', side: 'bilateral',
  muscles: { target: ['triceps*', 'pec*'], synergist: ['ant_deltoid*', 'serratus*'], stabilizer: ['biceps*', 'forearm_flexors*', 'core'] },
  notes: { triceps: 'A close grip with tucked elbows raises the elbow-extension share of the press (Saeterbakken 2021 on grip width).', pec: 'The incline biases the upper (clavicular) chest (Rodriguez-Ridao 2020).',
    ant_deltoid: 'Shoulder flexion with the elbows tucked; more front-deltoid work on the incline (Rodriguez-Ridao 2020).', forearm_flexors: 'Squeeze the dumbbells together (clinical opinion).' },
  breathing: ['Breathe in as you lower, out as you press.', 'About 2 s down, 1.2 s up'],
  rx: ['3', '8-12', '2-0-1-1', '2 times a week', 'Add load in small steps; keep the dumbbells pressed together.'],
  phases: [['setup', 'Dumbbells together over the shoulders', 0, 0.8, 'natural', 0.2, 'Back pad at about 30 degrees, glutes in the crease, feet flat; two dumbbells pressed together over the shoulders, palms facing.'],
    ['lower', 'Lower to the upper chest', 0.8, 2.8, 'inhale', 0.55, 'Lower the dumbbells together to the upper chest, elbows close to the ribs.'],
    ['bottom', 'Touch the chest', 2.8, 3.1, 'hold', 0.7, 'Light touch on the upper chest, dumbbells still touching.'],
    ['press', 'Press and squeeze', 3.1, 4.3, 'exhale', 0.9, 'Press back up over the shoulders, squeezing the dumbbells together.'],
    ['reset', 'Reset at the top', 4.3, 5.0, 'natural', 0.2, 'Arms straight, not locked; repeat.']],
  mistakes: [['Dumbbells drifting apart', 'Squeeze them together the whole way.'], ['Elbows flaring', 'Keep the elbows tucked close to the ribs.'], ['Bouncing off the chest', 'Touch lightly and pause.'], ['Hips lifting off the seat', 'Glutes stay in the crease, feet flat.']],
  kin: [['Grip', 'Neutral, dumbbells touching (common coaching)', []], ['Elbow flexion', 'From nearly straight to about 100-110 degrees (clinical opinion)', []], ['Elbow tuck (upper arm from the trunk)', 'Elbows close to the trunk, about 20-35 degrees (Saeterbakken 2021)', ['saeterbakken2021']],
    ['Bench angle', 'About 30 degrees (Rodriguez-Ridao 2020)', ['rodriguez2020']], ['Tempo', 'About 2 s down, 1 s up (clinical opinion)', []]],
  sources: ['saeterbakken2021', 'rodriguez2020'],
  safety: { cautions: ['Elbow or shoulder pain: reduce the range or the load.', 'Bring the dumbbells to the thighs before sitting up.'], regressions: ['Close-grip dumbbell press on a flat bench.'], progressions: ['Heavier dumbbells.', 'Pause on the chest.'] },
  camera: 'threeQuarter', cameraOver: { threeQuarter: { yaw: 42, pitch: 18, label: '3/4' }, side: { yaw: 0, pitch: 6, label: 'Side' } },
  guides: [{ id: 'elbowAngle', kind: 'jointAngle', joint: 'elbow_r', normBand: [95, 115], label: 'Elbows about 105 at the bottom' }],
  planted: ['leg_r', 'leg_l'], still: ['ankle_r', 'ankle_l', 'pelvis'], measure: 'trunkFlexion',
});

// the forearms turn a little as the handles go from along the trunk to level, tilting the plates in: centres set 1.3 cm
// wider than the overhead close-grip presses so the plates just touch at the closest
const ANGLE = 30, HALF = B.HALF + 1.3, N = 6;
const T = C.phaseT(m), { B: BN, base, contacts, foot } = C.benchBase(ANGLE);
const W0 = L.fk(base, contacts), F = C.trunkFrame(W0), S = W0.shoulder_r.p;
const out = V.dot(F.v, [0, 1, 0]) > 0 ? F.v : V.scale(F.v, -1), toFeet = V.scale(F.u, -1);
// chest surface height off the shoulder joint, along `out`, over the upper chest
const chestOut = Math.max(...L.rig.shapes.filter((s) => /^(chest|pecs_[rl])$/.test(s.id)).map((s) => V.dot(V.sub(T3.extremePt(W0, s, out), S), out)));
const BOT_A = +(process.env.BOTA ?? 14), BOT_O = chestOut + 6 + 1.5;
const at = (along, o, Sh = S) => V.add(V.add(V.add([Sh[0], Sh[1], 0], V.scale(toFeet, along)), V.scale(out, o)), [0, 0, HALF]);
const reach = L.reach(8);
// top: dumbbell centres straight above the shoulder joints (world vertical), arms nearly straight
const cTop = [S[0] + 2, S[1] + Math.sqrt(reach * reach - (S[2] - HALF - 2.2) ** 2) + 7.2 - 1, HALF];
const cBot = at(BOT_A, BOT_O);
let g = { plane: 60, elev: 35, axial: -20, flex: 110, pron: 90 };
const path = [];
// handles front to back: along the trunk on the chest, turning level (forearms vertical) as the arms rise
const fwdH = V.norm([F.u[0], 0, 0]);
const axAt = (f) => V.norm(V.add(V.scale(F.u, 1 - f), V.scale(fwdH, f)));
// solved from the bottom up, each key seeded by the one before and kept on its branch (cont)
for (let i = 0; i <= N; i++) {
  const f = i / N, c = V.add(V.scale(cBot, 1 - f), V.scale(cTop, f));
  // elbow tucked: below the dumbbell toward the feet and a little out (about 30 degrees from the trunk at the bottom)
  const eB = V.add(S, V.scale(V.norm(V.add(V.add(V.scale(toFeet, 0.85), V.scale(out, -0.35)), [0, 0, 0.45])), L.UA)), eT = V.add(S, V.scale(V.norm(V.sub(c, S)), L.UA));
  const elbow = V.add(V.scale(eB, 1 - f), V.scale(eT, f));
  const q = B.dbArm(base, { c, ax: axAt(f), palm: [0, 0, -1], elbow, wElbow: 0.5, guess: g, cont: i ? +(process.env.CONT ?? 0.01) : 0 });
  path.push({ f, pose: q, err: q.__err, axErr: q.__axErr }); g = B.guessOf(q);
}
const mir = (q) => { const p = clone(q); delete p.__err; delete p.__axErr; for (const j of ['shoulder', 'elbow', 'wrist', 'sc']) if (p.ch[`${j}_r`]) p.ch[`${j}_l`] = clone(p.ch[`${j}_r`]); return p; };
const settleQ = B.dbArm(base, { c: at(BOT_A, BOT_O + 0.6), ax: axAt(0), palm: [0, 0, -1], elbow: null, guess: B.guessOf(path[0].pose) });
const { poses, keyframes } = C.repKeys(path.map((k) => ({ f: k.f, pose: mir(k.pose) })), T, mir(settleQ));
const props = [clone(BN.prop), { id: 'dbR', kind: 'dumbbell', size: [32, 12, 12], attach: { joint: 'wrist_r', grip: 'handle' } }, { id: 'dbL', kind: 'dumbbell', size: [32, 12, 12], attach: { joint: 'wrist_l', grip: 'handle' } }];
const ex = H.assemble(m, { contacts, poses, keyframes, props });
const sw = C.sweep(ex, BN, { grips: [{ side: 'r', grip: 'handle' }, { side: 'l', grip: 'handle' }] }), ds = B.dbScan(ex);
const Wt = L.fk(poses.top, contacts), Wb = L.fk(poses.bottom, contacts);
H.kin(ex, {
  Grip: [`Neutral, dumbbells together: centres ${r1(2 * HALF)} cm apart (plates ${ds.pair} cm apart at the closest)`, 'Handles along the trunk on the chest, level at the top'],
  'Elbow flexion': [`${B.dg(C.elbowFlexOf(Wt))} (arms over the shoulders)`, `${B.dg(C.elbowFlexOf(Wb))} with the dumbbells on the upper chest`],
  'Elbow tuck': ['Arms over the shoulders', `${B.dg(C.elbowFlare(Wb))} from the trunk at the bottom`],
  'Bench angle': [`${ANGLE}° back pad, flat seat`, 'Glutes in the crease, upper back and head on the pad'],
  Tempo: [`Top ${T.h} s`, `${r1(T.b - T.h)} s down, ${r1(T.p - T.b)} s on the chest, ${r1(T.r - T.p)} s up, ${r1(T.D - T.r)} s at the top`],
});
H.finish(ex, m, { pad: 3, extra: { sw, pair: ds.pair, err: path.map((k) => `${k.err}/${k.axErr}`).join(' '), chestOut: r1(chestOut), foot },
  fails: [sw.slide > 0.05 ? 'slide' : null, sw.dbBody > 0.5 ? `dumbbell into the body ${sw.dbBody}` : null, sw.dbBench > 0 ? 'dumbbell into the bench' : null, sw.dbFloor < 0 ? 'dumbbell floor' : null, sw.bodyBench > 2.5 ? 'body into the bench' : null, ds.pair < -0.8 ? 'dumbbells overlap' : null, Math.max(...path.map((k) => k.err)) > 1.5 ? 'arm solve' : null].filter(Boolean) });
