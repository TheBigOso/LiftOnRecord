// Cable Seated Chest Half Fly: seated upright on a bench with
// the back pad nearly vertical, back on the pad, feet flat on the floor (planted leg contacts), between two cable towers
// with the pulleys at about chest height a little behind the bench. One D-handle in each hand, palms forward. With the
// elbows softly bent and fixed, the arms sweep from out to the sides (in line with the chest, the pecs stretched) forward
// through about half the fly arc, to roughly 45-50 degrees in front of the shoulders, then open back under control: a
// partial-range fly that keeps the load in the stretched half. Bilateral (right arm solved, left mirrored). Family
// build/families/b8-33.js.
const P = require('./families/b8-33');
const { K, L, V, R, r1 } = P;

const ID = 'cable-seated-chest-half-fly';
const meta = P.meta({
  id: ID, name: 'Cable Seated Chest Half Fly', url: '',
  aliases: ['Seated partial-range cable fly', 'Seated cable fly, stretched half', 'Half-range seated cable crossover'],
  bodyPart: 'Chest (pectoralis)', secondary: ['Shoulders (front)'], equipment: ['Cable machine (two towers, pulleys at chest height)', 'D-handles', 'Bench (back pad upright)'],
  mechanics: 'Isolation (horizontal adduction)', plane: 'Transverse',
  muscles: { target: ['pec*'], synergist: ['ant_deltoid*', 'biceps*'], stabilizer: ['serratus*', 'core', 'forearm_flexors*'], lengthened: ['pec*'] },
  notes: { pec: 'Prime movers: bring the arms forward from the stretched, open position; the half range keeps the work where the pecs are long.', ant_deltoid: 'Helps bring the arms forward.', biceps: 'Holds the soft elbow bend.', serratus: 'Holds the shoulder blades on the ribs.', core: 'Keeps the back on the pad.', forearm_flexors: 'Grip the handles.' },
  phases: [
    ['setup', 'Arms open', 0.5, 'Sit upright, back on the pad, feet flat, between two pulleys at chest height. Hold a handle in each hand, palms forward, arms open in line with the chest, elbows soft.'],
    ['fly', 'Half fly forward', 1.3, 'Breathe out and sweep the arms forward about halfway, to roughly 45 degrees in front of the shoulders.'],
    ['hold', 'Squeeze', 0.4, 'Brief squeeze; same soft elbows.'],
    ['return', 'Open', 2.0, 'Breathe in and open the arms back to in line with the chest under control.'],
    ['reset', 'Stretch', 0.5, 'Short pause in the stretch, then repeat.'],
  ],
  mistakes: [['Bending the elbows into a press', 'Keep the same soft elbow bend.'], ['Opening past the chest line', 'Stop with the arms in line with the chest.'], ['Back coming off the pad', 'Keep the back and head on the pad.'], ['Shrugging forward', 'Keep the shoulders down and back.']],
  kin: [['Horizontal adduction', 'From the arms in line with the chest to about 45-50 degrees in front (clinical opinion); fly and press variations compared in Welsch 2005', ['welsch2005']], ['Elbow flexion', 'Soft, about 15-20 degrees, fixed (clinical opinion)'], ['Grip', 'Palms forward, turning in a little as the arms come forward'], ['Back support', 'Upright pad (clinical opinion)'], ['Cable', 'Pulleys at chest height a little behind the bench (clinical opinion)'], ['Tempo', 'Controlled, slower back (clinical opinion)']],
  sources: ['welsch2005', 'campos2020'],
  safety: { cautions: ['Front-of-shoulder pain in the stretch: start with the arms a little in front of the chest.'], modify: ['Smaller arc.'], regressions: ['Lighter stack.', 'Seated band fly.'], progressions: ['Pause in the stretch.', 'Slower return (3 s).'] },
  measure: ['kneeFlexion', 0, 120], cameraOver: { threeQuarter: { yaw: 70, pitch: 18, label: '3/4' } },
});

const b = P.incline(85), contacts = b.contacts, base = L.clone(b.pose);
const W0 = L.fk(base, contacts), S = W0.shoulder_r.p, RE = L.reach(18) + 7, DEG = R.DEG;
const ang = (k) => (2 + 46 * k) * DEG;
const ANCHOR_R = [r1(S[0] - 25), r1(S[1] - 6), 80], ANCHOR_L = [ANCHOR_R[0], ANCHOR_R[1], -80];
const { keys, err } = P.keys({
  base, contacts, mirror: true, flexAt: () => 18, guess: { plane: 5, elev: 85, axial: 0, pron: 90, flex: 18 },
  gripAt: (f, k) => { const a = ang(k); return V.add(S, V.scale(V.norm([Math.sin(a), -0.12, Math.cos(a)]), RE)); },
  palmAt: (f, k) => { const a = ang(k); return [Math.cos(a), 0, -Math.sin(a)]; }, wPalm: 1.5,
});
const props = [b.bench.prop, K.tower(ANCHOR_R, [-10, 12], 'tower_r'), K.tower(ANCHOR_L, [-10, -12], 'tower_l'), K.handle(ANCHOR_R, 'r'), K.handle(ANCHOR_L, 'l')];
const ex = K.assemble(meta, contacts, keys, props, { linear: true });
P.autoMeasure(ex);
const rep = K.check(ID, ex, { minLine: 1, items: [K.handleClear('r'), K.handleClear('l')] });
const Wb = L.fk(keys[0], contacts), Wt = L.fk(keys[keys.length - 1], contacts);
const hfw = (W) => { const u = V.sub(W.elbow_r.p, W.shoulder_r.p); return Math.atan2(u[0], u[2]) / DEG; };
P.finish(ID, meta.exercise.name, ex, rep, {
  'Horizontal adduction': [`Upper arm ${K.deg(hfw(Wb))} in front of the chest line`, `${K.deg(hfw(Wt))} in front of the chest line`], 'Elbow flexion': [K.deg(K.elbowAng(Wb)), K.deg(K.elbowAng(Wt))],
  Grip: ['Palms forward', 'Palms turned a little in'], 'Back support': ['Back pad at 85°, back on the pad', 'Unchanged'],
  Cable: [`Pulleys ${ANCHOR_R[1]} cm high, ${r1(S[0] - ANCHOR_R[0])} cm behind the shoulders, ${ANCHOR_R[2]} cm out each side`, `Clear of the body by at least ${Math.min(rep.lines.handle_r.d, rep.lines.handle_l.d)} cm`], Tempo: K.tempoText(meta),
}, Object.fromEntries(Object.entries(err).map(([k, e]) => [k, e.grip])));
