// Cable Standing Close Grip Row: standing facing a pulley
// set at about waist height, feet hip width (planted leg contacts), knees bent about 20 degrees, chest tall with a slight
// forward lean, braced and still. A close-grip V-handle (drawn as a 20 cm cable 'bar', grip points 16 cm apart, neutral
// grip, palms facing) is rowed from the arms long (shoulder blades forward) to the upper stomach, elbows brushing the
// ribs and travelling back past the trunk, then returned. Bilateral (right arm solved on grip targets, left mirrored).
// Family build/families/b8-08.js on b7-06.js.
const L = require('./lib');
const { V, r1, clone } = L;
const F = require('./families/b3-shoulders');
const B = require('./families/b5-cablepull');
const K = require('./families/b7-06');
const P = require('./families/b8-08');

const ID = 'cable-standing-close-grip-row';
const meta = P.meta({
  id: ID, aliases: ['Standing V-handle cable row', 'Standing close-grip cable row', 'Standing neutral-grip cable row'],
  bodyPart: 'Back', secondary: ['Rear of the shoulders', 'Biceps', 'Core'], equipment: ['Cable machine (pulley at waist height)', 'V-handle (close neutral grip)'],
  mechanics: 'Compound (pull)', plane: 'Sagittal',
  muscles: { target: ['lats*', 'rhomboids_midtrap*'], synergist: ['post_deltoid*', 'biceps*', 'forearm_flexors*'], stabilizer: ['core', 'spinal_extensors*', 'quads*', 'glute_max*'] },
  notes: { lats: 'Main mover: pull the upper arms back close to the sides (shoulder extension); a close neutral grip keeps the elbows in, which favours the lats (Lehman 2004 compared row grips).', rhomboids_midtrap: 'Draw the shoulder blades together at the end of the row.', post_deltoid: 'Extends the shoulder with the lats.', biceps: 'Bends the elbows.', forearm_flexors: 'Grip the handle.', core: 'Keeps the trunk still against the cable.', spinal_extensors: 'Hold the chest tall in the slight lean.', quads: 'Hold the soft-knee stance.', glute_max: 'Hold the hips still.' },
  breathing: ['Breathe out as you row, breathe in as the arms go long.', 'About 1.2 s pull, short squeeze, about 2 s back'],
  rx: ['3-4', '8-12', '1.2-0.4-2-0.5 (pull-squeeze-return-stretch, seconds)', '1-2 times a week', 'Add reps, then load in small steps'],
  phases: [
    ['setup', 'Arms long', 0.5, 'Face a pulley at about waist height, feet hip width, knees bent, chest tall with a slight lean forward. Hold the V-handle with both hands, palms facing, arms long and shoulder blades reaching forward.'],
    ['pull', 'Row to the stomach', 1.2, 'Breathe out and row the handle to the upper stomach, elbows brushing the ribs and moving straight back.'],
    ['squeeze', 'Squeeze', 0.4, 'Shoulder blades together and down, chest tall; the trunk does not lean back.'],
    ['return', 'Arms long again', 2.0, 'Let the arms go long under control and let the shoulder blades reach forward.'],
    ['reset', 'Stretch', 0.5, 'Short pause with the cable taut, then row again.'],
  ],
  mistakes: [['Leaning back to finish the row', 'Keep the trunk angle fixed; lighten the stack.'], ['Elbows flaring out', 'Keep the elbows close to the ribs.'], ['Shrugging the handle up', 'Pull to the stomach with the shoulders down.'], ['Knees straightening as the cable pulls', 'Keep the knees bent and braced.']],
  kin: [['Elbow flexion', 'From nearly straight to about 90-110 degrees (clinical opinion)'], ['Shoulder blades', 'From protracted to retracted (clinical opinion)'], ['Trunk', 'Slight forward lean held still (clinical opinion); rowing grip and elbow path change back-muscle activity (Lehman 2004)', ['lehman2004']], ['Knee flexion', 'About 20 degrees, braced (clinical opinion)'], ['Tempo', 'About 1.2 s pull and 2 s return (clinical opinion)']],
  sources: ['lehman2004', 'fenwick2009'],
  safety: { cautions: ['Low-back discomfort: bend the knees more and keep the trunk still.'], modify: ['Stagger the feet for balance with heavy loads.'], regressions: ['Lighter stack.', 'Seated cable row.'], progressions: ['Pause 1 s at the stomach.', 'Slower 3 s return.'] },
  measure: ['kneeFlexion', 12, 30], cameraOver: { threeQuarter: { yaw: 55, pitch: 14, label: '3/4' } },
});

const HALF = K.VBAR.half, REACH = L.reach(15) + 7;
const st = F.standing({ stance: 12, knee: 20, lean: 12 });
const trunkAt = (f, k) => {
  const p = clone(st.pose);
  p.ch.sc_r = { protract: r1(12 - 24 * k), elevate: r1(1 - 4 * k) }; p.ch.sc_l = clone(p.ch.sc_r);
  p.ch.neck_c7 = { rot: 0, flex: -5 }; p.ch.head_c1 = { rot: 0, flex: -2 };
  return p;
};
const W0 = L.fk(trunkAt(0, 0), st.contacts), W1 = L.fk(trunkAt(1, 1), st.contacts), S0 = W0.shoulder_r.p;
const ANCHOR = [r1(S0[0] + 125), 100, 0];
const toA = V.norm([ANCHOR[0] - S0[0], ANCHOR[1] - S0[1], 0]);
const G0 = V.add([S0[0], S0[1], HALF], V.scale(toA, Math.sqrt(REACH * REACH - (S0[2] - HALF) ** 2)));
const G1 = [r1(B.extreme(W1, 'abdomen', [1, 0, 0])[0] + 6), r1(W1.shoulder_r.p[1] - 30), HALF];
const D0 = V.norm(V.sub(G0, S0)), D1 = B.armDir(-70, 40);
const { keys, err } = K.solveKeys({
  base: st.pose, contacts: st.contacts, trunkAt, N: 14, guess: { plane: 85, elev: 80, axial: -20, pron: 90, flex: 15 },
  gripAt: (f, k) => { const g = B.lerpV(G0, G1, k); g[2] = HALF; return g; },
  elbowAt: (f, k, W) => V.add(W.shoulder_r.p, V.scale(B.armDir(85 - 155 * k, k < 0.5 ? 78 - 106 * k : 25 + 30 * (k - 0.5)), L.UA)), wElbowAt: (k) => 0.4,
  palmAt: () => [0, 0, -1], wPalm: 2,
});
const ex = K.assemble(meta, st.contacts, keys, [K.tower(ANCHOR, [12, 0]), K.vbar(ANCHOR)], { linear: true });
const rep = K.check(ID, ex, { minLine: 1, width: true, items: [K.barClear(K.VBAR.len)] });
const Ws = L.fk(keys[0], st.contacts), We = L.fk(keys[keys.length - 1], st.contacts);
K.fill(ex, {
  'Elbow flexion': [`${P.deg(K.elbowAng(Ws))} (arms long)`, P.deg(K.elbowAng(We))], 'Shoulder blades': ['Protracted (reaching forward)', 'Retracted (drawn together)'],
  Trunk: [K.leanText(Ws), 'Unchanged (pelvis still)'], 'Knee flexion': [P.deg(180 - V.angle(V.sub(Ws.hip_r.p, Ws.knee_r.p), V.sub(Ws.ankle_r.p, Ws.knee_r.p))), 'Unchanged (legs braced)'], Tempo: K.tempoText(meta),
});
console.log(K.summary('Cable Standing Close Grip Row', ex, rep), '\n  err', JSON.stringify(err));
if (process.env.DBG) { const EQ = require('./families/equip'); for (const k of keys) { const W = L.fk(k, st.contacts); console.log(EQ.barAt(W).width.toFixed(2), EQ.gripPoint(W,'r').p.map(r1), JSON.stringify(k.ch.shoulder_r), JSON.stringify(k.ch.wrist_r)); } }
