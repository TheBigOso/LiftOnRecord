// Cable Behind The Back Tricep Dip: standing tall facing
// away from a high pulley, feet hip width (planted leg contacts), knees soft. A short straight bar (cable attachment
// 'bar', 80 cm, hands 64 cm apart, overhand) is held behind the back; the upper arms point down and back (shoulders
// extended about 25 degrees) and stay still while only the elbows move: from the bar raised behind the lower back
// (elbows bent about 100 degrees) the hands push down and back until the arms are straight behind the buttocks, like the
// press of a bench dip, then bend again under control. The cable runs from the bar up behind the back and head to the
// pulley. Bilateral (right arm solved with the elbow held still, left mirrored). Family build/families/b7-06.js.
const L = require('./lib');
const { V, r1 } = L;
const F = require('./families/b3-shoulders');
const K = require('./families/b7-06');

const ID = 'cable-behind-the-back-tricep-dip';
const meta = K.writeMeta({
  id: ID, name: 'Cable Behind The Back Tricep Dip', url: '',
  aliases: ['Standing cable behind-the-back triceps press', 'Cable reverse dip behind the back', 'Behind-the-back cable triceps extension (bar)'],
  bodyPart: 'Upper arms (triceps)', secondary: ['Shoulders (posterior deltoid, isometric)'], equipment: ['Cable machine', 'Straight bar attachment'],
  difficulty: 'Intermediate', mechanics: 'Isolation (elbow)', plane: 'Sagittal',
  muscles: { target: ['triceps*'], synergist: ['forearm_extensors*'], stabilizer: ['post_deltoid*', 'lats*', 'rhomboids_midtrap*', 'core', 'forearm_flexors*'] },
  notes: { triceps: 'Prime mover: straightens the elbows with the shoulders extended, as in the press of a dip (McKenzie 2022 compared dip variations).', forearm_extensors: 'Hold the wrists firm.', post_deltoid: 'Holds the upper arms back.', lats: 'Hold the upper arms back against the cable.', rhomboids_midtrap: 'Keep the shoulder blades set back.', core: 'Keeps the trunk upright.', forearm_flexors: 'Grip the bar.' },
  breathing: ['Breathe out as you push down, breathe in as the bar rises.', 'About 1.2 s down, short squeeze, 2 s up'],
  rx: ['2-4', '12-15', '1.2-0.4-2-0.5 (press-hold-return-pause, seconds)', '1-3 times a week', 'Add reps, then load'],
  phases: [
    ['setup', 'Bar behind the lower back', 0.5, 'Stand facing away from a high pulley, bar behind the back in an overhand grip, elbows bent and pointing back, the bar behind the lower back.'],
    ['press', 'Push down and back', 1.2, 'Breathe out and straighten the elbows, pushing the bar down and back until the arms are straight.'],
    ['hold', 'Arms straight', 0.4, 'Squeeze the triceps with the arms straight behind the buttocks.'],
    ['return', 'Let the bar rise', 2.0, 'Bend the elbows slowly and let the bar rise behind the back; upper arms still.'],
    ['reset', 'Pause, cable taut', 0.5, 'Short pause, then repeat.'],
  ],
  mistakes: [['Leaning forward to push the bar', 'Stand tall; only the forearms move.'], ['Shrugging or rolling the shoulders forward', 'Keep the chest open and the shoulder blades back and down.'], ['Moving the upper arms', 'Keep the elbows fixed behind the body.'], ['Letting the bar snap up', 'Control the way up in about 2 s.']],
  kin: [['Elbow flexion', 'From about 100 degrees to nearly straight (clinical opinion); dips load the triceps with the shoulders extended (McKenzie 2022)', ['mckenzie2022']], ['Shoulder extension', 'Upper arms about 28 degrees from the trunk line, back and a little out, held still (clinical opinion)'], ['Grip', 'Overhand on a straight bar behind the back, hands about 64 cm apart (wide: the upper arms angle out behind)'], ['Cable', 'High pulley behind; the cable runs up behind the back (clinical opinion)'], ['Tempo', 'Controlled, slower up (clinical opinion)']],
  sources: ['mckenzie2022', 'boehler2011'],
  safety: { cautions: ['Front-of-shoulder pain with the arms behind the back: reduce the range or switch to a pushdown.'], modify: ['Smaller range near straight arms.'], regressions: ['Lighter stack.', 'Cable pushdown.'], progressions: ['Pause with the arms straight.', 'Slower return (3 s).'] },
  measure: ['kneeFlexion', 2, 14], cameraOver: { threeQuarter: { yaw: -45, pitch: 12, label: '3/4 back' } },
});

const st = F.standing({ stance: 12, knee: 6 });
const base = L.clone(st.pose); base.ch.sc_r = { protract: -8, elevate: 0 }; base.ch.sc_l = L.clone(base.ch.sc_r);
const W0 = L.fk(base, st.contacts), S = W0.shoulder_r.p, DEG = Math.PI / 180;
const U = require('./families/b5-cablepull').armDir(-55, 28);
const E = V.add(S, V.scale(V.norm(U), L.UA));
const HALF = 32, ANCHOR = [-65, 210, 0];
const flexes = [100, 88, 72, 54, 36, 20, 8];
const C = require('./families/eq-cable');
const Un = V.norm(U), P0 = [-0.25, 1, 0], P = V.norm(V.sub(P0, V.scale(Un, V.dot(P0, Un))));
let g = { plane: -55, elev: 40, axial: 0, pron: 90, flex: 100 }; const keys = [], errs = [];
for (const fl of flexes) {
  const a = (180 - (180 - fl)) * DEG, dir = V.add(V.scale(Un, Math.cos(a)), V.scale(P, Math.sin(a)));
  const G = V.add(E, V.scale(dir, L.FA + 7)); G[2] = HALF;
  const q = C.armR(L.clone(base), st.contacts, { grip: G, elbow: E, wElbow: 3, palm: [0, -0.3, -1], wPalm: 0.3, guess: { ...g }, axialRef: g.axial, wAxial: 0.004 });
  errs.push(q.__err); g = C.guessOf(q); keys.push(K.mirrorArm(K.strip(q)));
}
const ex = K.assemble(meta, st.contacts, keys, [K.tower(ANCHOR, [-10, 0]), K.bar(ANCHOR, 80)]);
const rep = K.check(ID, ex, { minLine: 1, width: true, items: [K.barClear(80)] });
const Wb = L.fk(keys[0], st.contacts), Wt = L.fk(keys[keys.length - 1], st.contacts);
const shE = (W) => V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), V.sub(W.pelvis.p, W.neck_c7.p));
K.fill(ex, {
  'Elbow flexion': [K.deg(K.elbowAng(Wb)), K.deg(K.elbowAng(Wt))], 'Shoulder extension': [`Upper arm ${K.deg(shE(Wb))} behind the trunk line`, `Elbow moved ${r1(V.len(V.sub(Wt.elbow_r.p, Wb.elbow_r.p)))} cm`],
  Grip: ['Overhand, hands 64 cm apart', `Width ${rep.width.join('-')} cm`],
  Cable: [`High pulley ${-ANCHOR[0]} cm behind, ${ANCHOR[1]} cm high`, `Clear of the body by at least ${rep.lines.bar.d} cm`], Tempo: K.tempoText(meta),
});
console.log(K.summary('Cable Behind The Back Tricep Dip', ex, rep), '\n  err', JSON.stringify(errs));
if (process.env.DBG) for (const k of keys) { const W = L.fk(k, st.contacts); console.log(W.wrist_r.p.map(r1), JSON.stringify(k.ch.shoulder_r), JSON.stringify(k.ch.elbow_r), JSON.stringify(k.ch.wrist_r)); }
