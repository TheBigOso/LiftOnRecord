// Cable Seated Overhand Grip Rear Delt Fly with Chest Support:
// seated astride an adjustable bench facing its back pad, which is set steep (about 70 degrees), chest against the pad,
// feet on the floor either side (planted leg contacts), between two cable towers with the pulleys at about shoulder
// height in front. The cables cross: the right hand holds a D-handle on the cable from the left pulley and the left hand
// the one from the right, overhand (palms down). With the elbows soft and fixed, the arms open from the hands together in
// front of the chest out to the sides at shoulder height, the shoulder blades drawing together, then return under control. The
// pad holds the trunk still. Bilateral (right arm solved, left mirrored). Family build/families/b8-33.js (pad from
// b4-curls2.js chestOnPad).
const P = require('./families/b8-33');
const { K, L, V, R, r1 } = P;
const C2 = require('./families/b4-curls2');

const ID = 'cable-seated-overhand-grip-rear-delt-fly-with-chest-support';
const meta = P.meta({
  id: ID, name: 'Cable Seated Overhand Grip Rear Delt Fly with Chest Support', url: '',
  aliases: ['Chest-supported cable reverse fly', 'Seated crossover rear delt fly on a bench pad', 'Cable reverse pec-deck fly (overhand)'],
  bodyPart: 'Shoulders (rear deltoid)', secondary: ['Upper back (rhomboids, mid trapezius)'], equipment: ['Cable machine (two towers, pulleys at shoulder height)', 'D-handles', 'Adjustable bench (back pad about 70 degrees)'],
  mechanics: 'Isolation (horizontal abduction)', plane: 'Transverse',
  muscles: { target: ['post_deltoid*'], synergist: ['rhomboids_midtrap*', 'infraspinatus*', 'lat_deltoid*'], stabilizer: ['upper_traps*', 'forearm_flexors*', 'spinal_extensors*'], lengthened: ['post_deltoid*'] },
  notes: { post_deltoid: 'Prime movers: open the arms out to the sides; an overhand grip keeps the work on the rear deltoid (Schoenfeld 2013).', rhomboids_midtrap: 'Draw the shoulder blades together at the finish.', infraspinatus: 'Holds the shoulders from turning in.', lat_deltoid: 'Helps hold the arms at shoulder height.', upper_traps: 'Should stay quiet: no shrug.', forearm_flexors: 'Grip the handles.', spinal_extensors: 'Keep the chest on the pad.' },
  phases: [
    ['setup', 'Hands together in front', 0.5, 'Sit facing the steep bench pad, chest on it, feet on the floor either side, between two towers with pulleys at shoulder height. Cross the cables: right hand on the left cable, left hand on the right, palms down, hands together in front of the chest.'],
    ['open', 'Open out', 1.4, 'Breathe out and sweep the arms out to the sides at shoulder height, elbows soft.'],
    ['hold', 'Arms wide', 0.4, 'Squeeze the backs of the shoulders and draw the shoulder blades together.'],
    ['return', 'Return', 2.0, 'Breathe in and let the arms come back together in front under control.'],
    ['reset', 'Hands together', 0.5, 'Short pause with the hands together in front, then repeat.'],
  ],
  mistakes: [['Bending the elbows into a row', 'Keep the same soft elbow throughout.'], ['Lifting the chest off the pad', 'Keep the chest on the pad.'], ['Shrugging', 'Keep the shoulders down away from the ears.'], ['Swinging the arms down below shoulder height', 'Keep the hands about level with the shoulders.']],
  kin: [['Horizontal abduction', 'From the hands together in front to the arms about in line with the shoulders (clinical opinion); hand position changes posterior deltoid activity (Schoenfeld 2013)', ['schoenfeld2013']], ['Elbow flexion', 'Soft, about 10-15 degrees, fixed (clinical opinion)'], ['Grip', 'Overhand (palms down)'], ['Chest support', 'Chest on a steep bench pad (clinical opinion)'], ['Cable', 'Crossed cables from pulleys at shoulder height well in front (clinical opinion)'], ['Tempo', 'Controlled, slower back (clinical opinion)']],
  sources: ['schoenfeld2013', 'campos2020'],
  safety: { cautions: ['Shoulder pain at the back of the arc: stop the arms a little short of in line.'], modify: ['Uncrossed cables for a shorter arc.'], regressions: ['Lighter stack.', 'Band pull-apart.'], progressions: ['Pause with the arms wide.', 'Slower return (3 s).'] },
  measure: ['trunkFlexion', 0, 40], cameraOver: { threeQuarter: { yaw: -45, pitch: 25, label: '3/4 back' }, back: { yaw: -80, pitch: 30, label: 'Back' } },
});

const pad = C2.chestOnPad({ ang: 72, along: 30, foot: [2, 34], hip: { flex: 78, abd: 32, rot: -18 }, knee: 85, neck: -4, head: -4 });
const contacts = pad.contacts, base0 = L.clone(pad.body);
const trunkAt = (f, k) => { const p = L.clone(base0); for (const s of ['r', 'l']) p.ch[`sc_${s}`] = { protract: r1(10 - 22 * k), elevate: 0 }; return p; };
const W0 = L.fk(trunkAt(0, 0), contacts), S0 = W0.shoulder_r.p;
const RE = L.reach(12) + 7, DEG = R.DEG;
const ang = (k) => (-10 + 96 * k) * DEG; // from the hands together in front of the chest to about in line with the shoulders
const ANCHOR_R = [r1(S0[0] + 150), r1(S0[1] - 4), -60], ANCHOR_L = [ANCHOR_R[0], ANCHOR_R[1], 60];
const { keys, err } = P.keys({
  base: W0, contacts, trunkAt, mirror: true, flexAt: () => 12, guess: { plane: 110, elev: 85, axial: 0, pron: 0, flex: 12 },
  gripAt: (f, k, W) => { const S = W.shoulder_r.p, a = ang(k); return V.add(S, V.scale(V.norm([Math.cos(a), -0.12, Math.sin(a)]), RE)); },
  palmAt: () => [0, -1, 0], wPalm: 1.5,
});
const props = [pad.bench.prop, K.tower(ANCHOR_R, [12, -10], 'tower_l'), K.tower(ANCHOR_L, [12, 10], 'tower_r'), K.handle(ANCHOR_R, 'r'), K.handle(ANCHOR_L, 'l')];
const ex = K.assemble(meta, contacts, keys, props, { linear: true });
P.autoMeasure(ex);
const rep = K.check(ID, ex, { minLine: 1, items: [K.handleClear('r'), K.handleClear('l')] });
const Wb = L.fk(keys[0], contacts), Wt = L.fk(keys[keys.length - 1], contacts);
const hab = (W) => { const u = V.sub(W.elbow_r.p, W.shoulder_r.p); return Math.atan2(u[2], u[0]) / DEG; };
P.finish(ID, meta.exercise.name, ex, rep, {
  'Horizontal abduction': [`Upper arm ${K.deg(hab(Wb))} from straight ahead (hands together)`, `${K.deg(hab(Wt))} out from straight ahead`], 'Elbow flexion': [K.deg(K.elbowAng(Wb)), K.deg(K.elbowAng(Wt))],
  Grip: ['Overhand, palms down', 'Unchanged'], 'Chest support': ['Chest on the 72° pad', 'Unchanged'],
  Cable: [`Pulleys ${ANCHOR_R[1]} cm high, ${r1(ANCHOR_R[0] - S0[0])} cm in front, ${ANCHOR_L[2]} cm out each side, crossed`, `Clear of the body by at least ${Math.min(rep.lines.handle_r.d, rep.lines.handle_l.d)} cm`], Tempo: K.tempoText(meta),
}, Object.fromEntries(Object.entries(err).map(([k, e]) => [k, e.grip])));
