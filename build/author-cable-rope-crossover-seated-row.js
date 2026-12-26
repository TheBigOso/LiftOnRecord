// Cable Rope Crossover Seated Row: seated on a box in the
// middle of a cable crossover station, feet flat on the floor (planted leg contacts), facing the two towers. Each hand
// holds a single-grip rope (src/gear/g3-bars.js 'rope1' on a D-handle cable) from its own pulley set at about chest
// height, forward and out to the side. From the arms long toward the pulleys (shoulder blades forward, trunk leaning
// about 12 degrees forward) the hands row back and slightly in to beside the lower ribs, thumbs up, elbows travelling back
// past the trunk as the trunk comes upright and the shoulder blades draw together; then the arms go long again.
// Bilateral (right arm solved on grip targets, left mirrored; the left cable is the mirror of the right).
// Family build/families/b8-08.js on b7-06.js.
const L = require('./lib');
const { V, r1, clone } = L;
const B = require('./families/b5-cablepull');
const K = require('./families/b7-06');
const P = require('./families/b8-08');

const ID = 'cable-rope-crossover-seated-row';
const meta = P.meta({
  id: ID, aliases: ['Seated cable crossover row', 'Seated two-pulley rope row', 'Crossover station seated row with ropes'],
  bodyPart: 'Back', secondary: ['Rear of the shoulders', 'Biceps', 'Forearms'], equipment: ['Cable crossover station (two pulleys at chest height)', 'Single-grip rope attachment (two)', 'Box or bench seat'],
  mechanics: 'Compound (pull)', plane: 'Transverse',
  muscles: { target: ['lats*', 'rhomboids_midtrap*'], synergist: ['post_deltoid*', 'biceps*'], stabilizer: ['forearm_flexors*', 'core', 'spinal_extensors*', 'infraspinatus*'] },
  notes: { lats: 'Pull the upper arms back toward the trunk (Lehman 2004 compared row and pulldown variations).', rhomboids_midtrap: 'Draw the shoulder blades together; the outward line of pull from two pulleys adds a horizontal-abduction component for the mid back (clinical opinion).', post_deltoid: 'Pulls the arms back and slightly out.', biceps: 'Bends the elbows.', forearm_flexors: 'Grip the ropes.', core: 'Holds the trunk against the cables.', spinal_extensors: 'Bring the trunk upright and hold it tall.', infraspinatus: 'Keeps the upper arms turned out at the end of the row.' },
  breathing: ['Breathe out as you row, breathe in as the arms go long.', 'About 1.2 s pull, short squeeze, about 2 s back'],
  rx: ['3-4', '10-12', '1.2-0.4-2-0.5 (pull-squeeze-return-stretch, seconds)', '1-2 times a week', 'Add reps, then load in small steps'],
  phases: [
    ['setup', 'Arms long', 0.5, 'Sit on a box in the middle of a cable crossover facing the towers, feet flat. Hold a single-grip rope from each pulley (set at about chest height), thumbs up, arms long toward the pulleys and trunk leaning slightly forward.'],
    ['pull', 'Row back', 1.2, 'Breathe out, sit tall and row both hands back to beside the lower ribs, elbows travelling back past the trunk.'],
    ['squeeze', 'Squeeze', 0.4, 'Shoulder blades together and down, chest up.'],
    ['return', 'Arms long again', 2.0, 'Let the arms go long toward the pulleys under control and let the shoulder blades reach forward.'],
    ['reset', 'Stretch', 0.5, 'Short pause with both cables taut, then row again.'],
  ],
  mistakes: [['Swinging the trunk far back to row', 'Move from slightly forward to upright only.'], ['Shrugging the hands up', 'Row to the lower ribs with the shoulders down.'], ['One arm leading', 'Row both hands together, matching the cables.']],
  kin: [['Elbow flexion', 'From nearly straight to about 90-110 degrees (clinical opinion)'], ['Shoulder blades', 'From protracted to retracted (clinical opinion)'], ['Trunk', 'From slightly forward to upright; row variations change trunk and back loading (Fenwick 2009)', ['fenwick2009']], ['Cable', 'Two pulleys forward and out at chest height (clinical opinion)'], ['Tempo', 'About 1.2 s pull and 2 s return (clinical opinion)']],
  sources: ['lehman2004', 'fenwick2009'],
  safety: { cautions: ['Low-back discomfort: keep the trunk lean small and the chest up.'], modify: ['Kneel between the towers if no seat fits.'], regressions: ['Lighter stacks.', 'Seated cable row with a V-handle.'], progressions: ['Pause 1 s at the ribs.', 'Slower 3 s return.'] },
  measure: ['trunkFlexion', 0, 20], cameraOver: { threeQuarter: { yaw: 35, pitch: 18, label: '3/4' } },
});

const base = B.seatedBox({ feet: 'floor', stance: 16, seatH: 46 });
const LEAN0 = 12, LEAN1 = 0;
const trunkAt = (f, k) => {
  const lean = LEAN0 + (LEAN1 - LEAN0) * k, p = B.leanTo(base, lean);
  p.ch.sc_r = { protract: r1(12 - 24 * k), elevate: r1(1 - 3 * k) }; p.ch.sc_l = clone(p.ch.sc_r);
  p.ch.neck_c7 = { rot: 0, flex: r1(-0.6 * lean) }; p.ch.head_c1 = { rot: 0, flex: r1(-0.3 * lean) };
  return p;
};
const W0 = L.fk(trunkAt(0, 0), base.contacts), W1 = L.fk(trunkAt(1, 1), base.contacts), S0 = W0.shoulder_r.p;
const ANCHOR = [r1(S0[0] + 130), r1(S0[1] - 10), 80], ANCHOR_L = [ANCHOR[0], ANCHOR[1], -ANCHOR[2]];
const REACH = L.reach(15) + 6, toA = V.norm(V.sub(ANCHOR, S0));
const G0 = V.add(S0, V.scale(toA, REACH));
const G1 = [r1(B.extreme(W1, 'abdomen', [1, 0, 0])[0] + 4), r1(W1.shoulder_r.p[1] - 30), r1(W1.shoulder_r.p[2] + 6)];
const D1 = B.armDir(-60, 35);
const { keys, err } = K.solveKeys({
  base: base.pose, contacts: base.contacts, trunkAt, N: 12, guess: { plane: 65, elev: 80, axial: -10, pron: 90, flex: 15 },
  gripAt: (f, k) => B.lerpV(G0, G1, k),
  elbowAt: (f, k, W) => (k > 0.4 ? V.add(W.shoulder_r.p, V.scale(D1, L.UA)) : null), wElbowAt: (k) => 0.4 * k,
  palmAt: (f, k) => V.norm(B.lerpV([0.2, 0, -1], [0, 0, -1], k)), wPalm: 1.5,
});
const rope1 = (anchor, s) => Object.assign(K.handle(anchor, s, `rope_${s}`), { params: { attachment: 'rope1' } });
const ex = K.assemble(meta, base.contacts, keys, [base.seat, K.tower(ANCHOR, [12, 10], 'tower_r'), K.tower(ANCHOR_L, [12, -10], 'tower_l'), rope1(ANCHOR, 'r'), rope1(ANCHOR_L, 'l')], { linear: true });
const rep = K.check(ID, ex, { minLine: 1, items: [K.handleClear('r'), K.handleClear('l')] });
const Ws = L.fk(keys[0], base.contacts), We = L.fk(keys[keys.length - 1], base.contacts);
K.fill(ex, {
  'Elbow flexion': [`${P.deg(K.elbowAng(Ws))} (arms long)`, P.deg(K.elbowAng(We))], 'Shoulder blades': ['Protracted (reaching forward)', 'Retracted (drawn together)'],
  Trunk: [K.leanText(Ws), K.leanText(We)], Cable: [`Pulleys ${ANCHOR[1]} cm high, ${ANCHOR[2]} cm out to each side`, `Clear of the body by at least ${Math.min(rep.lines.rope_r.d, rep.lines.rope_l.d)} cm`], Tempo: K.tempoText(meta),
});
console.log(K.summary('Cable Rope Crossover Seated Row', ex, rep), '\n  err', JSON.stringify(err).slice(0, 400));
