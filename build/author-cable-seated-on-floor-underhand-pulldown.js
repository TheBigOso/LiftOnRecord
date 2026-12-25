// Cable Seated on Floor Underhand Pulldown: seated on a
// mat on the floor in front of a cable tower, knees bent and feet flat (planted leg contacts), trunk tall with a slight
// lean back. A straight bar hangs from the high pulley above and in front; the hands hold it underhand (palms facing the
// athlete) about shoulder width. From the arms long overhead, the elbows drive down and a little forward beside the ribs
// until the bar reaches the upper chest, shoulder blades pulled down and back; then the arms straighten up again under
// control. Bilateral (right arm on grip / elbow targets, left mirrored). Family build/families/b8-34.js (floor seat from
// build/families/b7-38.js seat).
const X = require('./families/b8-34');
const { L, V, r1, clone, K } = X;
const B38 = require('./families/b7-38');

const ID = 'cable-seated-on-floor-underhand-pulldown';
const meta = K.writeMeta({
  id: ID, name: 'Cable Seated on Floor Underhand Pulldown', url: '',
  aliases: ['Floor-seated reverse-grip cable pulldown', 'Seated-on-floor supinated lat pulldown', 'Floor cable underhand pulldown'],
  bodyPart: 'Back (lats)', secondary: ['Upper arms (biceps)', 'Back (mid-back)'], equipment: ['Cable machine (high pulley)', 'Straight bar', 'Exercise mat'],
  difficulty: 'Beginner', mechanics: 'Compound (shoulder extension and adduction, elbow flexion)', plane: 'Sagittal',
  muscles: { target: ['lats*'], synergist: ['biceps*', 'rhomboids_midtrap*', 'post_deltoid*', 'forearm_flexors*'], stabilizer: ['core', 'spinal_extensors*', 'upper_traps*'] },
  notes: { lats: 'Prime mover: shoulder extension and adduction against the high pulley; grip width and hand orientation shift lat activity only modestly (Lusk 2010).', biceps: 'The underhand grip puts the biceps in a strong line of pull.', rhomboids_midtrap: 'Pull the shoulder blades down and back.', post_deltoid: 'Helps extend the shoulders.', forearm_flexors: 'Grip the bar.', core: 'Keeps the seated trunk still.', spinal_extensors: 'Hold the trunk tall without a seat back.', upper_traps: 'Controls the shoulder blades on the way up.' },
  breathing: ['Breathe out as the bar comes down, breathe in as the arms go up.', 'About 1.2 s down, short hold, 2 s up'],
  rx: ['3-4', '10-12', '1.2-0.4-2-0.5 (pull-hold-return-pause, seconds)', '2 times a week', 'Add reps, then load'],
  phases: [
    ['setup', 'Arms long overhead', 0.5, 'Sit on a mat in front of the tower, knees bent and feet flat, trunk tall. Hold the bar underhand about shoulder width, arms long overhead.'],
    ['pull', 'Pull to the chest', 1.2, 'Breathe out and drive the elbows down beside the ribs until the bar reaches the upper chest.'],
    ['hold', 'Bar at the chest', 0.4, 'Squeeze the shoulder blades down and back.'],
    ['return', 'Arms up', 2.0, 'Let the arms straighten up slowly; keep the trunk still.'],
    ['reset', 'Reach', 0.5, 'Let the shoulder blades rise a little, then repeat.'],
  ],
  mistakes: [['Leaning far back to move the bar', 'Keep the trunk almost upright; lighten the stack.'], ['Rounding the back', 'Sit tall on the sit bones.'], ['Shrugging at the bottom', 'Pull the shoulders down away from the ears.'], ['Letting the bar fly up', 'Control the return.']],
  kin: [['Shoulder extension', 'From the arms overhead to the elbows beside the ribs (clinical opinion; Lusk 2010)', ['lusk2010']], ['Elbow flexion', 'From nearly straight to about 120 degrees (clinical opinion)'], ['Grip', 'Underhand, about shoulder width (clinical opinion)'], ['Trunk', 'Seated on the floor, slight lean back (clinical opinion)'], ['Tempo', 'Controlled, slower return (clinical opinion)']],
  sources: ['lusk2010'],
  safety: { cautions: ['Low back discomfort sitting on the floor: sit on a folded mat or use the lat pulldown seat.'], modify: ['Narrower range overhead if the shoulders are stiff.'], regressions: ['Band lat pulldown.', 'Lighter stack.'], progressions: ['Pause at the chest.', 'Slower return (3 s).'] },
  measure: ['trunkFlexion', 0, 0],
});

const s = B38.seat({ lean: 6, knee: 75, hip: 80 }), contacts = s.contacts;
const baseAt = (k) => { const p = clone(s.base); p.ch.sc_r = { protract: r1(2 - 8 * k), elevate: r1(14 - 18 * k) }; p.ch.sc_l = clone(p.ch.sc_r); p.ch.neck_c7 = { rot: 0, flex: 0 }; p.ch.head_c1 = { rot: 0, flex: -10 }; return p; };
const W0 = L.fk(baseAt(0), contacts), W1 = L.fk(baseAt(1), contacts), S0 = W0.shoulder_r.p, S1 = W1.shoulder_r.p;
const HALF = 17, REACH = L.reach(10) + 6;
const ANCHOR = [r1(S0[0] + 30), 205, 0];
const up = V.norm([0.2, 1, 0]);
const G0 = V.add([S0[0], S0[1], HALF], V.scale(up, Math.sqrt(REACH * REACH - (S0[2] - HALF) ** 2)));
const chestX = Math.max(...['chest', 'ribcage'].map((id) => { try { return X.H.frontOf(W1, id); } catch (e) { return -1e9; } }));
const G1 = [r1(chestX + 8), r1(S1[1] - 6), HALF];
const D0 = V.norm(V.sub(G0, S0)), D1 = X.armDir(70, 22);
const { keys, worst, errs } = X.keys({
  N: 8, base: (f, k) => baseAt(k), contacts, gR: { plane: 80, elev: 165, axial: 0, pron: 20, flex: 10 }, l: 'mirror',
  r: (f, k, W) => ({ grip: V.add(X.lerpV(G0, G1, k), [14 * Math.sin(Math.PI * k), 0, 0]), elbow: V.add(W.shoulder_r.p, V.scale(X.armDir(40 + 30 * k, 165 - 143 * k), L.UA)), wElbow: 0.4, axis: [0, 0, 1], palm: V.norm(X.lerpV([-1, 0, 0], [-0.6, 0.8, 0], k)), wPalm: 1.5 }),
});
const props = [X.mat(20, 0, [150, 0.6, 70]), K.tower(ANCHOR, [8, -48]), K.bar(ANCHOR, 120)];
const { ex, rep } = X.run(meta, contacts, keys, props, { minLine: 1, width: true, items: [K.barClear(120)] });
const Wa = L.fk(keys[0], contacts), Wb = L.fk(keys[keys.length - 1], contacts);
const shF = (W) => V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), V.sub(W.pelvis.p, W.neck_c7.p));
K.fill(ex, {
  'Shoulder extension': [`Upper arm ${X.deg(shF(Wa))} from the trunk line (overhead)`, `${X.deg(shF(Wb))}, elbows beside the ribs`], 'Elbow flexion': [X.deg(X.elbowAng(Wa)), X.deg(X.elbowAng(Wb))],
  Grip: [`Underhand, ${Math.round(rep.width[0])} cm between the hands`, `Unchanged (${rep.width.join('-')} cm)`], Trunk: [`Seated on the floor, ${X.deg(Math.abs(X.trunkFwd(Wa)))} ${X.trunkFwd(Wa) < 0 ? 'back' : 'forward'} of vertical`, 'Unchanged'], Tempo: K.tempoText(meta),
});
console.log(K.summary(ID, ex, rep), "\n  worst", worst, JSON.stringify(errs));
