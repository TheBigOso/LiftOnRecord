// Cable Wide Grip Behind Neck Pulldown: seated on
// a box under a high pulley, feet flat (planted leg contacts), trunk upright to slightly forward, a long lat bar held
// overhand with a wide grip (about 86 cm between the hands). From the arms long overhead, the head tips forward and the
// bar comes down behind the head to the base of the neck, the elbows sweeping down and out to the sides in line with the
// trunk, short pause, and the bar rises under control. Bilateral (right arm solved on grip, elbow and palm targets, left
// mirrored). Built like author-cable-bar-lateral-pulldown.js on build/families/b8-30.js pullMod. Note: many coaches
// prefer the front pulldown; the behind-the-neck version needs good shoulder mobility (see safety).
const L = require('./lib');
const { V, r1, clone } = L;
const K = require('./families/b7-06');
const P = require('./families/b8-30');
const B = require('./families/b5-cablepull');

const ID = 'cable-wide-grip-behind-neck-pulldown';
const meta = K.writeMeta({
  id: ID, name: 'Cable Wide Grip Behind Neck Pulldown', url: '',
  aliases: ['Behind-the-neck lat pulldown', 'Wide-grip rear pulldown', 'Lat pulldown behind the head'],
  bodyPart: 'Back (lats)', secondary: ['Upper back', 'Biceps', 'Rear shoulders'], equipment: ['Cable machine (high pulley)', 'Lat bar', 'Box or seat'],
  difficulty: 'Advanced', mechanics: 'Compound', plane: 'Frontal',
  muscles: { target: ['lats*'], synergist: ['rhomboids_midtrap*', 'biceps*', 'post_deltoid*', 'forearm_flexors*'], stabilizer: ['core', 'infraspinatus*', 'upper_traps*'], lengthened: ['lats*'] },
  notes: { lats: 'Prime mover: pulls the arms down and in to the sides; front and behind-the-neck pulldowns load the lats similarly, with the front version usually preferred (Lehman et al. 2004).', rhomboids_midtrap: 'Draw the shoulder blades down and together.', biceps: 'Bend the elbows.', post_deltoid: 'Takes the arms back in line with the trunk.', forearm_flexors: 'Grip the bar.', core: 'Keeps the trunk still on the seat.', infraspinatus: 'Controls the shoulder in external rotation behind the head.', upper_traps: 'Keep the shoulders down at the bottom.' },
  breathing: ['Breathe out as you pull down, breathe in as the bar rises.', 'About 1.2 s down, short pause, 2 s up'],
  rx: ['3', '8-12', '1.2-0.4-2-0.5 (pull-hold-return-stretch, seconds)', '1-2 times a week', 'Add reps, then load'],
  phases: [
    ['setup', 'Arms long overhead', 0.5, 'Sit under the high pulley, the bar overhand with a wide grip, arms long overhead.'],
    ['pull', 'Pull behind the neck', 1.2, 'Breathe out, tip the head forward and pull the bar down behind the head to the base of the neck, elbows down and out.'],
    ['hold', 'Pause', 0.4, 'Pause with the shoulder blades down and together.'],
    ['return', 'Bar up', 2.0, 'Let the bar rise under control until the arms are long.'],
    ['reset', 'Stretch', 0.5, 'Short stretch at the top, then repeat.'],
  ],
  mistakes: [['Yanking the head forward hard', 'Tip the head just enough for the bar to pass; keep the neck long.'], ['Bar hitting the neck', 'Stop at the base of the neck under control.'], ['Rounding the upper back', 'Sit tall, chest up.'], ['Forcing a range the shoulders lack', 'Use the front pulldown if the shoulders feel pinched.']],
  kin: [['Elbow flexion', 'From nearly straight overhead to about 90-110 degrees at the bottom (clinical opinion)', ['lehman2004']], ['Shoulder adduction', 'Upper arms from overhead down to about 45-60 degrees from the trunk, in the frontal plane (clinical opinion)'], ['Grip', 'Wide overhand, about 1.5-2 times shoulder width (clinical opinion)'], ['Head and neck', 'Head tipped forward so the bar passes behind it (clinical opinion)'], ['Tempo', 'Controlled, slower up (clinical opinion)']],
  sources: ['lehman2004', 'oyama2010'],
  safety: { cautions: ['Needs good shoulder external-rotation mobility; skip it with shoulder pain or instability.', 'Do not let the bar strike the neck or head.'], modify: ['Front pulldown to the upper chest instead.'], regressions: ['Lighter stack.', 'Front lat pulldown.'], progressions: ['Pause at the bottom.', 'Slower return (3 s).'] },
  measure: ['kneeFlexion', 75, 100], cameraOver: { threeQuarter: { yaw: -50, pitch: 12, label: '3/4' }, back: { yaw: -130, pitch: 20, label: 'Back' } }, camera: 'threeQuarter',
});

const HALF = 43, BAR = 130, TOPFLEX = 10;
const base = B.seatedBox({ feet: 'floor', stance: 16, seatH: 46 });
const trunkAt = (f, k) => {
  const p = B.leanTo(base, 4 * k);
  p.ch.sc_r = { protract: r1(2 - 10 * k), elevate: r1(16 - 20 * k) }; p.ch.sc_l = clone(p.ch.sc_r);
  p.ch.neck_c7 = { rot: 0, flex: r1(20 * k) }; p.ch.head_c1 = { rot: 0, flex: r1(-2 + 14 * k) };
  return p;
};
const W0 = L.fk(trunkAt(0, 0), base.contacts), W1 = L.fk(trunkAt(1, 1), base.contacts), S0 = W0.shoulder_r.p, S1 = W1.shoulder_r.p;
const R0 = L.reach(TOPFLEX) + 5;
const G0 = [r1(S0[0] - 1), r1(S0[1] + Math.sqrt(R0 * R0 - 1 - (HALF - S0[2]) ** 2)), HALF];
const G1 = [r1(S1[0] - 8), r1(S1[1] + 11.5), HALF];
const D0 = B.armDir(5, 160), D1 = B.armDir(-6, 62);
const gripAt = (f, k) => { const g = B.lerpV(G0, G1, k); g[0] -= 5 * Math.sin(Math.PI * k); return g; }; // the bar bows back past the head
const elbowAt = (f, k, W) => V.add(W.shoulder_r.p, V.scale(V.norm(B.lerpV(D0, D1, k)), L.UA));
const palmAt = (f, k, W) => { const u = V.norm(V.sub(gripAt(f, k), elbowAt(f, k, W))); return V.norm(V.sub([1, 0, 0], V.scale(u, u[0]))); };
const A = [r1(G0[0]), 240, 0];
const r = P.pullMod({ meta, id: ID, contacts: base.contacts, base: base.pose, trunkAt, gripAt, elbowAt, wElbowAt: () => 0.3, palmAt, guess: { plane: 15, elev: 50, axial: -124, pron: 78, flex: 118 }, N: 16, reverse: true,
  props: () => [base.seat, K.tower(A, [-45, 0], 'tower', 250), { id: 'latbar', kind: 'cable', attachment: 'bar', size: [BAR, 3, 3], anchor: A, attach: { joint: 'wrist_r', with: 'wrist_l' } }],
  check: { minLine: 1, width: true, items: [K.barClear(BAR, 1.5)], minItem: 0.5 } });
const Wt = L.fk(r.keys[0], base.contacts), Wb = L.fk(r.keys[r.keys.length - 1], base.contacts);
K.fill(r.ex, {
  'Elbow flexion': [`${K.deg(K.elbowAng(Wt))} (arms long)`, `${K.deg(K.elbowAng(Wb))} (bar behind the neck)`],
  'Shoulder adduction': [`${K.deg(B.armTrunk(Wt))} from the trunk (overhead)`, `${K.deg(B.armTrunk(Wb))} from the trunk; elbow ${r1(Wb.shoulder_r.p[0] - Wb.elbow_r.p[0])} cm behind the shoulder`],
  Grip: [`Overhand, ${Math.round(2 * HALF)} cm between the hands on a ${BAR} cm bar`, `Unchanged (${r.rep.width.join('-')} cm)`],
  'Head and neck': ['Neutral, eyes ahead', `Tipped forward (neck ${r.keys[r.keys.length - 1].ch.neck_c7.flex}°, head ${r.keys[r.keys.length - 1].ch.head_c1.flex}°); bar ${r.rep.item.d} cm clear at the closest`], Tempo: K.tempoText(meta),
});
console.log(K.summary('Cable Wide Grip Behind Neck Pulldown', r.ex, r.rep), '\n  grip err', r.worst);
if (process.env.DBG) r.keys.forEach((k, i) => console.log(i, JSON.stringify(k.ch.shoulder_r), k.ch.elbow_r.flex, JSON.stringify(k.ch.wrist_r)));
