// Machine Parallel Chest Press: seated on a selectorized
// chest press (prop kind 'lever_machine', type chest_press, back pad 10 degrees) with vertical parallel handles, palms
// facing each other (neutral grip), feet flat. From beside the chest, elbows close to the sides, the handles ride the lever
// arc forward and a little up to the arms nearly straight, then return. Bilateral, right arm solved on the arc and
// mirrored. Family build/families/gear-g3m.js (arcPress).
const L = require('./lib');
const { V, r1 } = L;
const CH = require('./families/b3-chest');
const G3 = require('./families/gear-g3m');
const meta = require('./meta/lever-parallel-chest-press.json');

const along = (S, Fr, u, v, w) => V.add(V.add(V.add(S, V.scale(Fr.u, u)), V.scale(Fr.v, v)), V.scale(Fr.w, w)).map(r1);
const R = G3.arcPress(meta, {
  type: 'chest_press', params: { endRot: [90, 0, 0] }, NK: 14,
  seat: { knee: 90, footAhead: 6 },
  arc: (W0, S, Fr) => ({ G0: along(S, Fr, -13, 20, 4), G1: along(S, Fr, -10, 54, 4), radius: 90, side: 1 }),
  palm: () => [0, 0, -1], wPalm: 3, g0: { plane: -25, elev: 45, axial: 10, pron: 15, flex: 135 }, g1: { plane: 60, elev: 80, axial: -30, pron: 15, flex: 20 },
  elbow0: (W0, S, Fr) => V.add(S, V.scale(CH.upperArmDir(Fr, 35, 20), L.UA)),
  elbow1: (W0, S, Fr, G0, G1) => V.add(S, V.scale(V.norm(V.sub(V.add(G1, V.scale(Fr.u, -6)), S)), L.UA)),
});
G3.kinPress(R, { grip: 'Neutral (palms facing) on vertical handles', bottom: 'with the hands beside the chest', rows: { Trunk: [`Back on the ${R.M.P.back.angle}° pad`, 'Unchanged'] } });
console.log(G3.summary('Machine Parallel Chest Press', R));
