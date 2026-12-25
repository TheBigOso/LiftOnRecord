// Cable Standing Rear Delt Horizontal Row (with rope):
// standing facing a cable tower with the pulley at shoulder height, feet hip width and knees soft (planted leg
// contacts), trunk tall. Holding the rope ends with the thumbs up, the arms reach toward the pulley; the elbows then pull
// straight back and wide at shoulder height (horizontal abduction with elbow flexion) until the upper arms are in line
// with the shoulders and the rope ends sit beside the face, shoulder blades squeezed, then the arms reach forward again
// under control. Bilateral (right arm on grip / elbow targets, left mirrored). Family build/families/b8-34.js.
const X = require('./families/b8-34');
const { L, V, r1, clone, K } = X;

const ID = 'cable-standing-rear-delt-horizontal-row-with-rope';
const meta = K.writeMeta({
  id: ID, name: 'Cable Standing Rear Delt Horizontal Row (with rope)', url: '',
  aliases: ['Standing rope rear delt row', 'Standing cable high row to the neck (rope)', 'Wide-elbow standing rope row'],
  bodyPart: 'Shoulders (posterior deltoid)', secondary: ['Upper back (rhomboids, middle trapezius)', 'Biceps'], equipment: ['Cable machine (pulley at shoulder height)', 'Rope attachment'],
  difficulty: 'Beginner', mechanics: 'Compound (horizontal abduction, elbow flexion)', plane: 'Transverse',
  muscles: { target: ['post_deltoid*'], synergist: ['rhomboids_midtrap*', 'infraspinatus*', 'biceps*', 'lat_deltoid*'], stabilizer: ['core', 'spinal_extensors*', 'glute_max*', 'forearm_flexors*'] },
  notes: { post_deltoid: 'Prime mover: horizontal abduction with the elbows wide at shoulder height (Schoenfeld 2013).', rhomboids_midtrap: 'Draw the shoulder blades together at the end (Fenwick 2009 for rowing patterns).', infraspinatus: 'Steadies the humeral head.', biceps: 'Bend the elbows.', lat_deltoid: 'Holds the elbows up.', core: 'Keeps the trunk still against the pull.', spinal_extensors: 'Keep the trunk tall.', glute_max: 'Steady the hips.', forearm_flexors: 'Grip the rope.' },
  breathing: ['Breathe out as the rope comes in, breathe in as the arms reach forward.', 'About 1.2 s pull, short squeeze, 2 s return'],
  rx: ['2-4', '12-15', '1.2-0.4-2-0.5 (pull-squeeze-return-pause, seconds)', '2-3 times a week', 'Add reps, then load'],
  phases: [
    ['setup', 'Arms long to the pulley', 0.5, 'Stand facing a pulley at shoulder height, rope ends in your hands, thumbs up, arms long, knees soft.'],
    ['pull', 'Row wide to the face', 1.2, 'Breathe out and pull the elbows straight back and wide at shoulder height, rope ends coming beside the face.'],
    ['squeeze', 'Squeeze', 0.4, 'Squeeze the shoulder blades together; elbows stay up and out.'],
    ['return', 'Reach forward', 2.0, 'Breathe in and let the arms reach forward slowly.'],
    ['reset', 'Reset', 0.5, 'Let the shoulder blades spread; repeat.'],
  ],
  mistakes: [['Elbows dropping to the ribs', 'Keep the elbows at shoulder height; this is a rear-delt row.'], ['Leaning back to pull', 'Stay tall; brace the abs.'], ['Shrugging', 'Keep the shoulders down.'], ['Letting the stack pull the arms forward fast', 'Return in about 2 s.']],
  kin: [['Elbow height', 'Upper arms about level with the shoulders (clinical opinion)'], ['Horizontal abduction', 'From the arms in front to the elbows in line with the shoulders (clinical opinion; Schoenfeld 2013)', ['schoenfeld2013']], ['Elbow flexion', 'From near straight to about 90-110 degrees (clinical opinion)'], ['Trunk', 'Upright, knees soft (clinical opinion)'], ['Tempo', 'Controlled, slower return (clinical opinion)']],
  sources: ['schoenfeld2013', 'fenwick2009'],
  safety: { cautions: ['Shoulder pinching: keep the elbows a little below shoulder height.'], modify: ['Staggered stance for balance.'], regressions: ['Band face pull.', 'Lighter stack.'], progressions: ['Pause in the squeeze.', 'Slower return (3 s).'] },
  measure: ['kneeFlexion', 0, 0],
});

const st = X.standing({ stance: 14, knee: 12, lean: 2 }), contacts = st.contacts;
const baseAt = (k) => { const p = clone(st.pose); p.ch.sc_r = { protract: r1(10 - 24 * k), elevate: r1(2 + 2 * k) }; p.ch.sc_l = clone(p.ch.sc_r); p.ch.head_c1 = { rot: 0, flex: -2 }; return p; };
const W0 = L.fk(baseAt(0), contacts), W1 = L.fk(baseAt(1), contacts), S0 = W0.shoulder_r.p, S1 = W1.shoulder_r.p;
const HALF = 19, REACH = L.reach(12) + 6;
const ANCHOR = [r1(S0[0] + 130), r1(S0[1] - 4), 0];
const toA = V.norm([ANCHOR[0] - S0[0], ANCHOR[1] - S0[1], 0]);
const G0 = V.add([S0[0], S0[1], HALF], V.scale(toA, Math.sqrt(REACH * REACH - (S0[2] - HALF) ** 2)));
const G1 = [r1(S1[0] + 19), r1(S1[1] - 1), HALF];
const D0 = V.norm(V.sub(G0, S0)), D1 = X.armDir(-8, 86);
const { keys, worst } = X.keys({
  N: 8, base: (f, k) => baseAt(k), contacts, gR: { plane: 85, elev: 95, axial: -20, pron: 120, flex: 12 }, l: 'mirror',
  r: (f, k, W) => { const g = X.lerpV(G0, G1, k); g[1] += 3 * Math.sin(Math.PI * k); g[2] = HALF; return { grip: g, elbow: V.add(W.shoulder_r.p, V.scale(V.norm(X.lerpV(D0, D1, k)), L.UA)), wElbow: 0.2 + 0.5 * k, palm: V.norm(X.lerpV([0, -0.3, -1], [0.15, -0.3, -1], k)), wPalm: 1.5 }; },
});
const props = [K.tower(ANCHOR, [8, 0]), K.rope(ANCHOR)];
const { ex, rep } = X.run(meta, contacts, keys, props, { minLine: 1, width: true });
const Wa = L.fk(keys[0], contacts), Wb = L.fk(keys[keys.length - 1], contacts);
const hAbd = (W) => { const u = V.sub(W.elbow_r.p, W.shoulder_r.p); return Math.atan2(u[0], u[2]) / L.R.DEG; };
K.fill(ex, {
  'Elbow height': [`Arms reaching to the pulley (${Math.round(ANCHOR[1])} cm up)`, `Elbow ${Math.round(Wb.elbow_r.p[1] - Wb.shoulder_r.p[1])} cm vs the shoulder joint`],
  'Horizontal abduction': [`Upper arm ${X.deg(hAbd(Wa))} in front of the frontal plane`, `Upper arm ${X.deg(Math.abs(hAbd(Wb)))} ${hAbd(Wb) < 0 ? 'behind' : 'in front of'} the frontal plane`],
  'Elbow flexion': [X.deg(X.elbowAng(Wa)), X.deg(X.elbowAng(Wb))], Trunk: [K.leanText(Wa), `Unchanged; hands ${Math.round(rep.width[0])} cm apart on the rope`], Tempo: K.tempoText(meta),
});
console.log(K.summary(ID, ex, rep), '\n  worst', worst);
