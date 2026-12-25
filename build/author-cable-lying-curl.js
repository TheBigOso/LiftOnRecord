// Cable Lying Curl: lying face up on a flat 42 cm bench with
// the head toward a high pulley, head, upper back and buttocks on the pad, feet flat on the floor (planted leg contacts).
// A straight bar (cable 'bar', 50 cm) held underhand, hands about shoulder width, arms pointing up and slightly back
// toward the pulley. The upper arms stay still (elbows fixed in space) while the elbows bend from nearly straight to about
// 100 degrees, bringing the bar down toward the forehead against the cable, then straighten. The cable runs up and back
// from the bar to the pulley above and behind the head. Bilateral (right arm set from the lying base of
// author-cable-lying-triceps-extension.js with the palm reversed, left mirrored). Family build/families/b8-08.js.
const L = require('./lib');
const { R, V, r1, clone } = L;
const H = require('./families/hips');
const T = require('./families/b3-triceps');
const DBF = require('./families/dumbbell');
const EQ = require('./families/equip');
const K = require('./families/b7-06');
const P = require('./families/b8-08');

const ID = 'cable-lying-curl';
const meta = P.meta({
  id: ID, aliases: ['Lying high-pulley cable curl', 'Supine cable bar curl', 'Bench lying cable biceps curl'],
  bodyPart: 'Upper Arms', secondary: ['Forearms', 'Shoulders (isometric)'], equipment: ['Cable machine (high pulley)', 'Straight bar attachment', 'Flat bench'],
  mechanics: 'Isolation (elbow)', plane: 'Sagittal',
  muscles: { target: ['biceps*'], synergist: ['forearm_flexors*'], stabilizer: ['ant_deltoid*', 'lats*', 'triceps*', 'core'] },
  notes: { biceps: 'Main mover: bends the elbows with the shoulders flexed; shoulder position changes biceps activity in curls (Oliveira 2009).', forearm_flexors: 'Grip the bar.', ant_deltoid: 'Holds the upper arms pointing up.', lats: 'Resist the cable drawing the arms back overhead.', triceps: 'Co-contract to steady the elbows.', core: 'Keeps the back flat on the bench.' },
  breathing: ['Breathe out as you curl, breathe in as the arms straighten.', 'About 1.2 s in, short squeeze, about 2 s out'],
  rx: ['2-3', '10-15', '1.2-0.4-2-0.5 (curl-squeeze-extend-pause, seconds)', '1-2 times a week', 'Add reps, then load in small steps'],
  phases: [
    ['setup', 'Arms up', 0.5, 'Lie on a flat bench with the head toward a high pulley, feet flat. Hold the bar underhand about shoulder width, arms pointing up and slightly back toward the pulley.'],
    ['curl', 'Curl to the forehead', 1.2, 'Breathe out and bend the elbows to bring the bar down toward the forehead; the upper arms stay still.'],
    ['top', 'Squeeze', 0.4, 'Brief squeeze with the bar above the forehead.'],
    ['lower', 'Straighten', 2.0, 'Straighten the elbows under control back toward the pulley.'],
    ['reset', 'Pause', 0.5, 'Short pause with the cable taut, then curl again.'],
  ],
  mistakes: [['Elbows drifting toward the feet (pulling with the shoulders)', 'Keep the upper arms still; only the forearms move.'], ['Lifting the head or arching off the bench', 'Head, upper back and buttocks stay on the pad.'], ['Letting the cable snap the arms straight', 'Straighten for about 2 s.']],
  kin: [['Elbow flexion', 'From nearly straight to about 95-110 degrees (clinical opinion)'], ['Upper arm angle', 'Pointing up, slightly past vertical toward the head, held; shoulder position changes biceps activity (Oliveira 2009)', ['oliveira2009']], ['Grip', 'Underhand, about shoulder width'], ['Back on the bench', 'Head, upper back and buttocks on the pad (clinical opinion)'], ['Tempo', 'About 1.2 s in and 2 s out (clinical opinion)']],
  sources: ['oliveira2009', 'marcolin2018'],
  safety: { cautions: ['Keep a firm grip: a bar that slips will be pulled up and back toward the pulley.'], modify: ['Lie on the floor if no bench is available.'], regressions: ['Lighter stack.', 'Seated cable curl.'], progressions: ['Pause 1-2 s at the top.', 'Slower 3 s return.'] },
  measure: ['trunkFlexion', 80, 100], still: ['elbow_r', 'elbow_l'], cameraOver: { threeQuarter: { yaw: 40, pitch: 22, label: '3/4' } },
});

const BENCH_H = 42, TOP_FLEX = 8, BOT_FLEX = 100, UA_BACK = 10 * R.DEG;
const base = T.lieOnBench(BENCH_H, 0);
const W0 = L.fk(base);
const BENCH_END = r1(W0.pelvis.p[0] + 13);
const bench = DBF.bench({ x: BENCH_END - 20, seat: 40, height: BENCH_H, width: 30, angle: 0, back: 80 });
base.ch.sc_r = { protract: 6, elevate: 0 }; base.ch.sc_l = clone(base.ch.sc_r);
const contacts = [H.legC('r', { pole: [0.6, 1, 0.2] }), H.legC('l', { pole: [0.6, 1, -0.2] })];
const FOOT = { r: [r1(W0.hip_r.p[0] + 36), L.ANKLE_H, 19], l: [r1(W0.hip_r.p[0] + 36), L.ANKLE_H, -19] };
let p = clone(base);
p.ik = { leg_r: { target: FOOT.r, weight: 1 }, leg_l: { target: FOOT.l, weight: 1 } };
p = H.fitLeg(p, 'r', contacts[0], FOOT.r, { rot: 0, abd: 6 }); p = H.fitLeg(p, 'l', contacts[1], FOOT.l, { rot: 0, abd: 6 });
const uaDir = [-Math.sin(UA_BACK), Math.cos(UA_BACK), 0], faDir = [-Math.cos(UA_BACK), -Math.sin(UA_BACK), 0];
const ua = T.upperArm(p, 'r', uaDir, faDir, [[90, 100, 0], [90, 100, -90], [0, 100, 90]]);
p.ch.shoulder_r = ua.ch; p.ch.elbow_r = { flex: TOP_FLEX };
// underhand: the palm faces the head side of the forearm (the side it bends toward), bar across the body
{ const W = L.fk(p), fa = V.norm(V.sub(W.wrist_r.p, W.elbow_r.p)), palm = V.norm([fa[1], -fa[0], 0]); const w = T.wristTo(p, 'r', fa, palm[0] < 0 ? palm : V.scale(palm, -1)); p.ch.wrist_r = { pron: w.pron, flex: 0, dev: 0 }; }
const keys = K.seq((f) => { const q = clone(p); q.ch.elbow_r = { flex: r1(TOP_FLEX + (BOT_FLEX - TOP_FLEX) * f) }; return T.mirrorArm(q); }, 8);
const Wt = L.fk(keys[0], contacts), Wb = L.fk(keys[8], contacts), bt = EQ.barAt(Wt);
const ANCHOR = [r1(bt.c[0] - 40), 225, 0];
const ex = K.assemble(meta, contacts, keys, [bench.prop, EQ.cableTower(ANCHOR, { offset: [-12, 0], height: 235 }), K.bar(ANCHOR, 50)]);
const rep = K.check(ID, ex, { minLine: 1, width: true, items: [K.barClear(50)] });
K.fill(ex, {
  'Elbow flexion': [`${P.deg(K.elbowAng(Wt))} (arms long)`, `${P.deg(K.elbowAng(Wb))} (bar above the forehead)`], 'Upper arm angle': [`${P.deg(V.angle(V.sub(Wt.elbow_r.p, Wt.shoulder_r.p), [0, 1, 0]))} past vertical toward the head`, 'Unchanged (elbows fixed)'],
  Grip: [`Underhand, ${Math.round(bt.width)} cm between the hands`, `Unchanged (${rep.width.join('-')} cm)`], 'Back on the bench': [`Bench ${BENCH_H} cm; buttocks, upper back and head on the pad`, 'Unchanged'], Tempo: K.tempoText(meta),
});
console.log(K.summary('Cable Lying Curl', ex, rep), '\n  ua', JSON.stringify(ua.ch), ua.cost.toFixed(3), JSON.stringify(p.ch.wrist_r));
