// Cable Incline Cross Rear Fly: lying face down on an
// adjustable bench set at 45 degrees (chest on the pad, feet on the floor behind: planted leg contacts) between two
// cable towers. The cables cross under the chest from two low pulleys: the right hand holds the D-handle from the left
// pulley and the left hand the one from the right. From the arms hanging toward the floor with soft elbows, both arms
// sweep out to the sides to about shoulder level (horizontal abduction), shoulder blades squeezing, then return slowly.
// Bilateral (right arm on an arc of grip targets, left mirrored). Body on the pad from build/families/b4-curls2.js
// chestOnPad; family build/families/b8-34.js.
const X = require('./families/b8-34');
const { L, V, r1, clone, K } = X;
const CP = require('./families/b4-curls2').chestOnPad({ ang: 45 });

const ID = 'cable-incline-cross-rear-fly';
const meta = K.writeMeta({
  id: ID, name: 'Cable Incline Cross Rear Fly', url: '',
  aliases: ['Chest-supported cable crossover reverse fly', 'Prone incline cable rear delt fly', 'Incline bench crossed-cable rear fly'],
  bodyPart: 'Shoulders (posterior deltoid)', secondary: ['Upper back (rhomboids, middle trapezius)'], equipment: ['Cable machine (two low pulleys)', 'D-handles', 'Adjustable bench (45 degrees)'],
  difficulty: 'Intermediate', mechanics: 'Isolation (shoulder)', plane: 'Transverse',
  muscles: { target: ['post_deltoid*'], synergist: ['rhomboids_midtrap*', 'infraspinatus*', 'lat_deltoid*'], stabilizer: ['upper_traps*', 'forearm_flexors*', 'spinal_extensors*'] },
  notes: { post_deltoid: 'Prime mover: horizontal abduction of the arms against the crossed cables (Schoenfeld 2013 on posterior shoulder exercises).', rhomboids_midtrap: 'Draw the shoulder blades together at the top.', infraspinatus: 'Helps the posterior deltoid.', lat_deltoid: 'Assists near shoulder level.', upper_traps: 'Keep them quiet: no shrug.', forearm_flexors: 'Grip the handles.', spinal_extensors: 'The pad supports the chest; the back stays long.' },
  breathing: ['Breathe out as the arms open, breathe in as they return.', 'About 1.5 s out, short squeeze, 2 s back'],
  rx: ['2-4', '12-20', '1.5-0.4-2-0.5 (open-hold-return-pause, seconds)', '2-3 times a week', 'Add reps, then load'],
  phases: [
    ['setup', 'Arms hanging, cables crossed', 0.5, 'Lie face down on a 45-degree bench between two low pulleys, feet on the floor. Right hand on the left handle, left hand on the right, arms hanging with soft elbows.'],
    ['open', 'Sweep the arms out', 1.5, 'Breathe out and sweep both arms out to the sides, elbows soft and fixed, until the hands reach about shoulder level.'],
    ['hold', 'Arms out wide', 0.4, 'Squeeze the shoulder blades together briefly.'],
    ['return', 'Return', 2.0, 'Return slowly along the same arc.'],
    ['reset', 'Pause, cables taut', 0.5, 'Short pause, then repeat.'],
  ],
  mistakes: [['Lifting the chest off the pad', 'Keep the chest on the pad; only the arms move.'], ['Bending the elbows to row', 'Keep the same soft elbow throughout.'], ['Shrugging', 'Keep the neck long and the shoulders down.'], ['Swinging up fast', 'Smooth arc, slower return.']],
  kin: [['Horizontal abduction', 'From the arms hanging to about shoulder level out to the sides (clinical opinion; Schoenfeld 2013)', ['schoenfeld2013']], ['Elbow flexion', 'Soft, about 10-20 degrees, fixed (clinical opinion)'], ['Trunk', 'Chest on a 45-degree pad (clinical opinion)'], ['Cable', 'Crossed from two low pulleys (clinical opinion)'], ['Tempo', 'Controlled, slower back (clinical opinion)']],
  sources: ['schoenfeld2013'],
  safety: { cautions: ['Shoulder pinching at the top: stop a little below shoulder level.'], modify: ['Smaller arc.'], regressions: ['Lighter stack.', 'Seated cable reverse fly.'], progressions: ['Pause at the top.', 'Slower return (3 s).'] },
  measure: ['trunkFlexion', 0, 0], camera: 'front', cameraOver: { front: { yaw: 75, pitch: 20, label: 'Front' }, threeQuarter: { yaw: 40, pitch: 24, label: '3/4' } },
});

const contacts = CP.contacts;
const base = clone(CP.body); base.ch.sc_r = { protract: 6, elevate: 0 }; base.ch.sc_l = clone(base.ch.sc_r);
const baseAt = (k) => { const p = clone(base); p.ch.sc_r = { protract: r1(8 - 18 * k), elevate: 0 }; p.ch.sc_l = clone(p.ch.sc_r); return p; };
const W0 = L.fk(base, contacts), S = W0.shoulder_r.p;
const T = V.norm(V.sub(W0.neck_c7.p, W0.pelvis.p)), Dn = V.norm(V.sub([0, -1, 0], V.scale(T, -T[1])));
const REACH = L.reach(14) + 7, DEG = Math.PI / 180, ang = (k) => (4 + 80 * k) * DEG;
const { keys, worst } = X.keys({
  N: 8, base: (f, k) => baseAt(k), contacts, gR: { plane: 90, elev: 60, axial: 0, pron: 90, flex: 14 }, l: 'mirror',
  r: (f, k, W) => ({ flex: 14, grip: V.add(W.shoulder_r.p, V.scale(V.add(V.scale(Dn, Math.cos(ang(k))), [0, 0, Math.sin(ang(k))]), REACH)), palm: V.norm(X.lerpV(V.scale(T, -1), [0, -1, 0], k)), wPalm: 2 }),
});
const Wb0 = L.fk(keys[0], contacts), g0 = X.grip(Wb0);
const AR = [r1(g0[0] + 10), 10, -70], AL = [AR[0], 10, 70];
const props = [CP.bench.prop, K.tower(AR, [0, -14], 'tower_l'), K.tower(AL, [0, 14], 'tower_r'), K.handle(AR, 'r'), K.handle(AL, 'l')];
const { ex, rep } = X.run(meta, contacts, keys, props, { minLine: 1, items: [K.handleClear('r'), K.handleClear('l')] });
// cable lines vs the bench pad (pad plane through the hinge, normal nrm; the pad spans 0..PAD along dir, half width 14, about 8 cm thick)
let padGap = 1e9;
X.H.loopReport(ex, { probe: (W) => { for (const s of ['r', 'l']) { const a = s === 'r' ? AR : AL, b = X.grip(W, s); for (let i = 0; i <= 20; i++) { const p = X.lerpV(a, b, i / 20), u = V.dot(V.sub(p, CP.bench.hinge), CP.dir); if (u < 0 || u > CP.PAD || Math.abs(p[2]) > 15) continue; const gp = V.dot(V.sub(p, CP.bench.hinge), CP.nrm); if (gp > -10) padGap = Math.min(padGap, gp); } } } });
if (padGap < 1) X.fail(ID, `cable through the bench pad ${padGap.toFixed(2)}`);
const Wb = L.fk(keys[keys.length - 1], contacts);
const armD = (W) => V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), Dn);
K.fill(ex, {
  'Horizontal abduction': [`Arm ${X.deg(armD(Wb0))} from hanging`, `${X.deg(armD(Wb))} out, hand ${Math.round(Wb.wrist_r.p[1] - Wb.shoulder_r.p[1])} cm vs shoulder height`], 'Elbow flexion': [X.deg(X.elbowAng(Wb0)), X.deg(X.elbowAng(Wb))],
  Trunk: [`Chest on the ${CP.ANG}-degree pad`, 'Unchanged'], Cable: [`Low pulleys ${Math.abs(AR[2])} cm out each side, cables crossed`, `Clear of the body by at least ${Math.min(rep.lines.handle_r.d, rep.lines.handle_l.d)} cm, of the pad by ${r1(padGap)} cm`], Tempo: K.tempoText(meta),
});
console.log(K.summary(ID, ex, rep), '\n  worst', worst, 'padGap', r1(padGap));
