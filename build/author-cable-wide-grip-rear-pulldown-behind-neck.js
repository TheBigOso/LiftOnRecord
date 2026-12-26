// Cable Wide Grip Rear Pulldown Behind Neck: seated tall on a
// box under a high pulley, feet flat on the floor (planted leg contacts). Both hands hold a long lat bar with a wide
// overhand grip (hands about 76 cm apart). With the head tipped forward, the bar is pulled down behind the head to the
// base of the neck as the elbows drive down and out to the sides and the shoulder blades draw down and together; then the
// arms return overhead under control. A traditional variation; most people do better with the bar to the front.
// Bilateral (right arm solved, left mirrored; constant grip width). Family build/families/b8-33.js.
const P = require('./families/b8-33');
const { K, L, V, B, r1 } = P;

const ID = 'cable-wide-grip-rear-pulldown-behind-neck';
const meta = P.meta({
  id: ID, name: 'Cable Wide Grip Rear Pulldown Behind Neck', url: '',
  aliases: ['Behind-the-neck lat pulldown', 'Wide-grip rear lat pulldown', 'Behind-neck pulldown'],
  bodyPart: 'Back (lats, mid back)', secondary: ['Upper arms (biceps)', 'Shoulders (rear)'], equipment: ['Cable machine (high pulley)', 'Long lat bar', 'Box or bench seat'],
  mechanics: 'Compound (pull)', plane: 'Frontal', difficulty: 'Advanced',
  muscles: { target: ['lats*'], synergist: ['rhomboids_midtrap*', 'post_deltoid*', 'biceps*', 'forearm_flexors*', 'infraspinatus*'], stabilizer: ['core', 'upper_traps*'], lengthened: ['lats*'] },
  notes: { lats: 'Prime movers: pull the upper arms down to the sides.', rhomboids_midtrap: 'Draw the shoulder blades together and down.', post_deltoid: 'Helps take the elbows back.', biceps: 'Bend the elbows.', forearm_flexors: 'Grip the bar.', infraspinatus: 'Holds the shoulders turned out with the bar behind the head.', core: 'Keeps the trunk upright.', upper_traps: 'Should stay quiet: no shrug.' },
  phases: [
    ['setup', 'Arms long overhead', 0.5, 'Sit tall under a high pulley, feet flat. Hold the long bar overhand, hands wide, arms long overhead.'],
    ['pull', 'Pull behind the neck', 1.4, 'Breathe out; tip the head forward and pull the bar down behind the head, elbows driving down and out.'],
    ['hold', 'Bar at the neck', 0.4, 'Bar at the base of the neck, elbows under the hands; squeeze the shoulder blades.'],
    ['return', 'Arms up', 2.0, 'Breathe in and let the bar rise back overhead under control.'],
    ['reset', 'Stretch', 0.5, 'Short pause with the arms long, then pull again.'],
  ],
  mistakes: [['Yanking the head forward hard', 'Tip the head just enough for the bar to pass.'], ['Hitting the neck with the bar', 'Stop at the base of the neck; control the bar.'], ['Forcing the range with stiff shoulders', 'Pull to the front instead if the shoulders are not mobile enough.'], ['Shrugging', 'Draw the shoulder blades down first.']],
  kin: [['Shoulder abduction', 'From overhead to the upper arms about 30-40 degrees from the trunk (clinical opinion); lat activity is similar with the bar to the front, which is the safer default (Signorile 2002; Lehman 2004)', ['signorile2002', 'lehman2004']], ['Elbow flexion', 'From nearly straight to about 90-100 degrees (clinical opinion)'], ['Head and neck', 'Tipped forward about 15-20 degrees so the bar passes behind the head (clinical opinion)'], ['Grip', 'Wide overhand, hands about 76 cm apart (clinical opinion)'], ['Cable', 'High pulley right above the seat (clinical opinion)'], ['Tempo', 'Controlled, slower up (clinical opinion)']],
  sources: ['signorile2002', 'lehman2004'],
  safety: { cautions: ['Only with full, pain-free shoulder rotation; the behind-the-neck position strains the front of the shoulder.', 'Neck pain: switch to a front pulldown.'], modify: ['Pull to the front of the chest instead.'], regressions: ['Lighter stack.', 'Wide-grip front lat pulldown.'], progressions: ['Pause at the neck.', 'Slower return (3 s).'] },
  measure: ['trunkFlexion', 0, 30], cameraOver: { threeQuarter: { yaw: 15, pitch: 12, label: '3/4' }, back: { yaw: -70, pitch: 16, label: 'Back' } },
});

const b = P.seatBox({ feet: 'floor', stance: 16, seatH: 46 }), contacts = b.contacts;
const trunkAt = (f, k) => { const p = L.clone(b.pose); for (const s of ['r', 'l']) p.ch[`sc_${s}`] = { protract: r1(4 - 14 * k), elevate: r1(22 - 28 * k) }; p.ch.neck_c7 = { rot: 0, flex: r1(4 + 16 * Math.min(1, k * 2)) }; p.ch.head_c1 = { rot: 0, flex: r1(2 + 8 * Math.min(1, k * 2)) }; return p; };
const W0 = L.fk(trunkAt(0, 0), contacts), S0 = W0.shoulder_r.p, W1 = L.fk(trunkAt(1, 1), contacts), S1 = W1.shoulder_r.p;
const GZ = 38, BAR = 120, RE = L.reach(10) + 7;
const G0 = [r1(S0[0] + 2), r1(S0[1] + Math.sqrt(RE * RE - (GZ - S0[2]) ** 2 - 4)), GZ];
const G1 = [r1(S1[0] - 7), r1(S1[1] + 11), GZ];
const ANCHOR = [r1(G0[0] + 4), 240, 0];
const { keys, err } = P.keys({
  base: W0, contacts, trunkAt, mirror: true, N: 12, guess: { plane: -10, elev: 140, axial: -80, pron: 75, flex: 10 },
  gripAt: (f, k) => { const g = K.lerp(G0, G1, k); g[0] -= 7 * Math.sin(Math.PI * k); g[2] = GZ; return g; },
  palmAt: () => [1, 0, 0], wPalm: 3,
});
const ex = K.assemble(meta, contacts, keys, [b.seat, K.tower(ANCHOR, [-14, 0], 'tower', 250), K.bar(ANCHOR, BAR)], { linear: true });
P.autoMeasure(ex);
let seatLow = 1e9;
const rep = K.check(ID, ex, { minLine: 1, width: true, items: [K.barClear(BAR)], probe: (W) => { seatLow = Math.min(seatLow, B.thighOnSeat(W, b.seat)); } });
if (seatLow < -1.5) { console.error(`FAIL ${ID}: thighs into the seat ${seatLow}`); process.exitCode = 1; }
const Wb = L.fk(keys[0], contacts), Wt = L.fk(keys[keys.length - 1], contacts);
const abd = (W) => V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), V.sub(W.pelvis.p, W.neck_c7.p));
P.finish(ID, meta.exercise.name, ex, rep, {
  'Shoulder abduction': [`${K.deg(abd(Wb))} from the trunk line (overhead)`, K.deg(abd(Wt))], 'Elbow flexion': [K.deg(K.elbowAng(Wb)), K.deg(K.elbowAng(Wt))],
  'Head and neck': ['Neutral', `Tipped forward (neck ${keys[keys.length - 1].ch.neck_c7.flex}°, head ${keys[keys.length - 1].ch.head_c1.flex}°); bar ${rep.item.d} cm from the body at the closest`],
  Grip: [`Wide overhand, hands ${r1(P.EQ.barAt(Wb).width)} cm apart`, `Width unchanged (${rep.width.join('-')} cm)`],
  Cable: [`High pulley ${ANCHOR[1]} cm high above the seat`, `Clear of the body by at least ${rep.lines.bar.d} cm`], Tempo: K.tempoText(meta),
}, Object.fromEntries(Object.entries(err).map(([k, e]) => [k, e.grip])));
