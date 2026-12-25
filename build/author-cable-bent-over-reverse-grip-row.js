// Cable Bent Over Reverse Grip Row: standing facing
// a low pulley, feet hip width (planted leg contacts), knees bent about 25 degrees, hip hinge with a flat back until the
// trunk is about 40 degrees above level. A straight bar (cable attachment 'bar', 50 cm) is held underhand (palms forward /
// up) about shoulder width. From the arms long reaching toward the pulley, shoulder blades forward, the bar is rowed to the
// lower stomach, elbows driving back close to the sides and the shoulder blades drawing together, then returned; trunk and
// legs still. Bilateral (right arm solved, left mirrored). Family b5-cablepull pullKeys (model: author-cable-standing-row.js);
// meta from the cable standing row (b7-01 metaFrom).
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const F = require('./families/b3-shoulders');
const EQ = require('./families/equip');
const C = require('./families/eq-cable');
const B = require('./families/b5-cablepull');
const B7 = require('./families/b7-01');
const ID = 'cable-bent-over-reverse-grip-row';
const meta = B7.metaFrom({
  id: ID, name: 'Cable Bent Over Reverse Grip Row', base: 'cable-standing-row',
  url: '',
  aliases: ['Cable underhand bent-over row', 'Bent-over cable row, supinated grip', 'Reverse-grip cable row (bent over)'],
  cues: ['Stand facing a low pulley, feet hip width; take the straight bar underhand about shoulder width, bend the knees and hinge at the hips with a flat back until the trunk is about 40 degrees above level. Arms long toward the pulley.',
    'Breathe out; draw the shoulder blades back and row the bar to the lower stomach, elbows close to the sides.',
    'Squeeze the shoulder blades together with the bar at the stomach; back flat, hips still.',
    'Breathe in and straighten the arms under control, letting the shoulder blades slide forward.',
    'Brief stretch with the arms long, then row again.'],
  mistakes: [['Rounding the lower back', 'Keep a flat back from the hips; raise the trunk a little or lighten the stack.'], ['Standing up as you row', 'Hold the hinge angle; only the arms and shoulder blades move.'], ['Curling the bar with the arms', 'Lead with the elbows driving back; the wrists stay straight.'], ['Short range', 'Let the arms go long and the shoulder blades forward at the bottom.']],
  set: {
    'exercise.equipment': ['Cable machine (low pulley)', 'Straight bar attachment'],
    'exercise.muscles.stabilizer': ['core', 'spinal_extensors_r', 'spinal_extensors_l', 'glute_max_r', 'glute_max_l', 'hamstrings_r', 'hamstrings_l'],
    'exercise.muscleNotes.biceps_r': 'Bends the elbow; the underhand grip puts the biceps in a strong position to help.', 'exercise.muscleNotes.biceps_l': 'Bends the elbow; the underhand grip puts the biceps in a strong position to help.',
    'exercise.muscleNotes.spinal_extensors_r': 'Hold the flat back in the hinge; bent-over rows load the low back most (Fenwick 2009).', 'exercise.muscleNotes.spinal_extensors_l': 'Hold the flat back in the hinge; bent-over rows load the low back most (Fenwick 2009).',
    'exercise.muscleNotes.hamstrings_r': 'Hold the hips in the hinge.', 'exercise.muscleNotes.hamstrings_l': 'Hold the hips in the hinge.',
    'checks.measure': { name: 'trunkFlexion', min: 40, max: 60 },
    'exercise.safety.cautions': ['Check the cable, the clip and the bar before the set.', 'Keep the back flat; stop the set if the lower back rounds or aches.', 'Stop if sharp pain, numbness or tingling occurs.', 'Muscle glow colours and activation curves are illustrative, not measured EMG.'],
  },
  kin: [
    ['Knee flexion', 'Knees bent, about 20-30 degrees, hips back (clinical opinion)'],
    ['Elbow flexion', 'From nearly straight to about 90-100 degrees at the stomach (clinical opinion)'],
    ['Shoulder blades', 'Protracted with the arms long, retracted at the finish; retraction drives the middle trapezius and rhomboids (Oyama 2010)', ['oyama2010']],
    ['Trunk', 'Hinged to about 40 degrees above level with a flat back and held still; the bent-over row loads the low back most among row variations (Fenwick 2009)', ['fenwick2009']],
    ['Tempo', 'Controlled, about 1 s pull and 2 s return (clinical opinion)'],
  ],
});
const HALF = 20, BAR = 50, REACH = L.reach(15) + 7;
const hb = F.hinge({ stance: 13, knee: 25, trunk: 40 }), contacts = hb.contacts;
const trunkAt = (f, k) => {
  const p = clone(hb.pose);
  p.ch.sc_r = { protract: r1(12 - 24 * k), elevate: r1(1 - 4 * k) }; p.ch.sc_l = clone(p.ch.sc_r);
  p.ch.neck_c7 = { rot: 0, flex: -12 }; p.ch.head_c1 = { rot: 0, flex: -10 };
  return p;
};
const W0 = L.fk(trunkAt(0, 0), contacts), W1 = L.fk(trunkAt(1, 1), contacts), S0 = W0.shoulder_r.p;
const ANCHOR = [r1(S0[0] + 95), 20, 0];
const toA = V.norm([ANCHOR[0] - S0[0], ANCHOR[1] - S0[1], 0]);
const G0 = V.add([S0[0], S0[1], HALF], V.scale(toA, Math.sqrt(REACH * REACH - (S0[2] - HALF) ** 2)));
const U1 = V.norm(V.sub(W1.pelvis.p, W1.neck_c7.p)), N1 = V.norm([-U1[1], U1[0], 0]); // trunk axis (down) and its belly-side normal
const E1 = B.extreme(W1, 'abdomen', N1), G1 = V.add(V.add(E1, V.scale(N1, +(process.env.GN ?? 7))), V.scale(U1, +(process.env.GU ?? -4))).map(r1); G1[2] = HALF;
const tu = V.scale(U1, -1), ang = Math.atan2(-tu[0], tu[1]); // trunk-up angle from vertical (about z)
const rotZ = (v) => [v[0] * Math.cos(ang) - v[1] * Math.sin(ang), v[0] * Math.sin(ang) + v[1] * Math.cos(ang), v[2]];
const D0 = V.norm(V.sub(G0, S0)), D1 = V.norm(rotZ(B.armDir(+(process.env.PL ?? -45), +(process.env.EL ?? 35))));
const { poses, err, names } = B.pullKeys({
  contacts, trunkAt, guess: { plane: 80, elev: 80, axial: -20, pron: 5, flex: 15 },
  gripAt: (f, k) => { const g = B.lerpV(G0, G1, k); g[2] = HALF; return g; },
  elbowAt: (f, k, W) => V.add(W.shoulder_r.p, V.scale(V.norm(B.lerpV(D0, D1, k)), L.UA)), wElbowAt: (k) => 0.3 + 0.9 * k,
  palmAt: () => V.norm([1, 0.35, 0]),
  axis: [0, 0, 1], wPalm: 2,
});
const keyframes = B.pullFrames(meta, names, { go: 'pull', hold: 'squeeze', back: 'return', rest: 'reset' });
const ex = H.module_(meta, contacts, poses, keyframes);
ex.props = [EQ.cableTower(ANCHOR), { id: 'bar', kind: 'cable', attachment: 'bar', size: [BAR, 3, 3], anchor: ANCHOR, attach: { joint: 'wrist_r', with: 'wrist_l' } }];
const rep = C.scan(ex, { line: (W) => [ANCHOR, EQ.attachPoint(W, { two: true })] });
let barClr = { d: 1e9 };
H.loopReport(ex, { probe: (W, pz, t) => {
  const b = EQ.barAt(W), c = EQ.segmentClear(W, V.add(b.c, V.scale(b.ax, BAR / 2)), V.sub(b.c, V.scale(b.ax, BAR / 2)), 1.5, { skip: /^(hand|thumb|forearm)_/ });
  if (c.d < barClr.d) barClr = { d: +c.d.toFixed(2), id: c.id, t: +t.toFixed(2) };
} });
C.gate(ID, rep, { minLine: 1 });
C.limits(poses);
if (barClr.d < 0.5) { console.error(`FAIL ${ID}: bar into the body ${JSON.stringify(barClr)}`); process.exitCode = 1; }
const Ws = L.fk(poses.start, contacts), We = L.fk(poses.end, contacts), set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
set('Knee flexion', 'setup', `${d(H.kneeOf(Ws, 'r'))}`); set('Knee flexion', 'peak', 'Unchanged (legs braced)');
set('Elbow flexion', 'setup', `${d(C.elbowAng(Ws))} (arms long)`); set('Elbow flexion', 'peak', `${d(C.elbowAng(We))} (bar at the lower stomach)`);
set('Shoulder blades', 'setup', 'Protracted (reaching toward the pulley)'); set('Shoulder blades', 'peak', 'Retracted (drawn together)');
set('Trunk', 'setup', `${d(90 - B.trunkDeg(Ws))} above level, back flat`); set('Trunk', 'peak', 'Unchanged (hips still)');
set('Tempo', 'setup', 'Stretch 0.5 s with the arms long'); set('Tempo', 'peak', '1.2 s pull, 0.4 s squeeze, 2 s return');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  keys ${JSON.stringify(err)}\n  G0 ${G0.map(r1)} G1 ${G1} anchor ${ANCHOR}\n  ${JSON.stringify(rep)}\n  bar ${JSON.stringify(barClr)}`);
