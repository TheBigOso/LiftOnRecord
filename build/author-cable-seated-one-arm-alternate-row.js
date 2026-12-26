// Cable Seated One Arm Alternate Row: seated on a box
// facing a low pulley, feet braced on a box foot plate (planted leg contacts), trunk tall and a little forward. Each hand
// holds its own D-handle (cable attachment 'handle', neutral thumbs-up grip) on the low pulley. One arm at a time: the
// right handle is rowed to the side of the stomach, elbow close to the body and the shoulder blade drawn back, while the
// left arm stays long holding its handle; the right arm reaches forward again, then the left arm rows. The trunk stays
// square. Right arm solved (build/families/b5-cablepull pullKeys, set-up of author-cable-low-seated-row.js), left
// mirrored. Tempo per arm: 1.3 s pull, 0.4 s squeeze, 1.8 s return.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const EQ = require('./families/equip');
const C = require('./families/eq-cable');
const B = require('./families/b5-cablepull');
const K = require('./families/b7-06');
const B7 = require('./families/b7-01');
const base0 = require('./meta/cable-low-seated-row.json');

const ID = 'cable-seated-one-arm-alternate-row';
const PH = [['setup', 'Arms long', 0, 0.5, 'natural'], ['pullR', 'Right arm rows', 0.5, 1.8, 'exhale'], ['squeezeR', 'Squeeze (right)', 1.8, 2.2, 'hold'], ['returnR', 'Right arm reaches forward', 2.2, 4.0, 'inhale'],
  ['pullL', 'Left arm rows', 4.0, 5.3, 'exhale'], ['squeezeL', 'Squeeze (left)', 5.3, 5.7, 'hold'], ['returnL', 'Left arm reaches forward', 5.7, 7.5, 'inhale'], ['reset', 'Stretch', 7.5, 8.0, 'natural']];
const D = 8.0, BB = [0, 0.5, 1.7, 2.1, 4.1, 4.6], RW = [0, 0.5, 1.8, 2.2, 4.0, 4.0], LW = [3.5, 4.0, 5.3, 5.7, 7.5, 7.5];
const act = B7.altActivation(base0.activation, BB, RW, LW, D);
act.core = B7.altActivation({ c: base0.activation.lats_r }, BB, RW, LW, D).c.map(([t, v]) => [t, +(0.1 + 0.3 * v).toFixed(3)]);
act.obliques_r = act.core; act.obliques_l = act.core;
const meta = B7.metaFrom({
  id: ID, name: 'Cable Seated One Arm Alternate Row', base: 'cable-low-seated-row',
  url: '',
  aliases: ['Alternating seated cable row', 'Seated cable row, one arm at a time', 'Alternating D-handle low row'],
  set: {
    'exercise.equipment': ['Cable machine (low pulley)', 'Two D-handles', 'Box or bench seat', 'Foot plate'],
    'exercise.laterality': 'Bilateral, alternating',
    'exercise.muscles.stabilizer': ['spinal_extensors_r', 'spinal_extensors_l', 'core', 'obliques_r', 'obliques_l', 'upper_traps_r', 'upper_traps_l'],
    'exercise.muscleNotes.obliques_r': 'Keep the trunk square while one arm pulls.', 'exercise.muscleNotes.obliques_l': 'Keep the trunk square while one arm pulls.',
    'exercise.prescription.tempo': '1.3-0.4-1.8 per arm, arms alternating (pull-squeeze-return, seconds)',
    'exercise.prescription.reps': '8-12 per arm',
    timeline: { duration: D, fps: 60, loop: true, interpolation: 'monotoneCubic', phases: PH.map(([id, label, start, end, breath], i) => ({ id, label, start, end, breath, cue: `c${i + 1}` })) },
    activation: act,
    'exercise.cues': [
      { id: 'c1', phase: 'setup', text: 'Sit tall facing the low pulley with the feet on the plate and the knees soft; a D-handle in each hand, palms facing in, arms long.' },
      { id: 'c2', phase: 'pullR', text: 'Breathe out and row the right handle to the side of the stomach, elbow close to the body; the left arm stays long.' },
      { id: 'c3', phase: 'squeezeR', text: 'Squeeze the right shoulder blade back; trunk square, no twisting.' },
      { id: 'c4', phase: 'returnR', text: 'Breathe in and let the right arm reach forward until it is long.' },
      { id: 'c5', phase: 'pullL', text: 'Breathe out and row the left handle while the right arm stays long.' },
      { id: 'c6', phase: 'squeezeL', text: 'Squeeze the left shoulder blade back without leaning back.' },
      { id: 'c7', phase: 'returnL', text: 'Breathe in and let the left arm reach forward until it is long.' },
      { id: 'c8', phase: 'reset', text: 'Let both shoulder blades reach forward a little with the arms long.' },
    ],
    guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.5, to: 1.8, label: 'Handle to the side of the stomach, elbow close' }],
    'checks.measure': { name: 'trunkFlexion', min: 2, max: 20 },
  },
  mistakes: [['Twisting the trunk to pull', 'Keep both shoulders square to the pulley; lighten the stack.'], ['Rocking back and forth', 'Hold the trunk still; only the arms move.'], ['Idle arm going slack', 'Keep holding the idle handle with the arm long and the cable taut.'], ['Shrugging', 'Drive the elbow back, shoulder down.']],
  kin: [
    ['Trunk lean', 'Held a little forward of upright with a neutral spine; supported or upright rows keep lumbar loads low (Fenwick 2009)', ['fenwick2009']],
    ['Elbow flexion', 'From nearly straight to about 90-100 degrees (clinical opinion)'],
    ['Shoulder extension', 'Upper arm from in front of the body to just behind the trunk (clinical opinion)'],
    ['Shoulder blades', 'Forward at the reach, drawn back at the finish; retraction work drives the middle trapezius and rhomboids (Oyama 2010)', ['oyama2010']],
    ['Grip', 'Neutral (palm facing in) on a D-handle in each hand (clinical opinion)'],
    ['Alternation', 'One arm rows while the other holds its handle with the arm long (clinical opinion)'],
    ['Tempo', 'Controlled, about 1.3 s pull and 1.8 s return per arm (clinical opinion)'],
  ],
});
const LEAN = 8, REACH = L.reach(20) + 7;
const base = B.seatedBox({ toeUp: 90, dorsi: 28, knee: 25 });
const plate = base.plate, top = plate.size[1];
const AX = r1(plate.center[0] + plate.size[0] / 2 + 6), AY = r1(top + 5), AZ = 7;
const AR = [AX, AY, AZ], AL = [AX, AY, -AZ];
const body = (() => { const p = B.leanTo(base, LEAN); p.ch.neck_c7 = { rot: 0, flex: r1(-0.6 * LEAN) }; p.ch.head_c1 = { rot: 0, flex: r1(-0.3 * LEAN) }; return p; })();
const trunkAt = (f, k) => { const p = clone(body); p.ch.sc_r = { protract: r1(12 - 24 * k), elevate: r1(1 - 3 * k) }; p.ch.sc_l = { protract: 12, elevate: 1 }; return p; };
const W0 = L.fk(trunkAt(0, 0), base.contacts), W1 = L.fk(trunkAt(1, 1), base.contacts);
const S0 = W0.shoulder_r.p, G0 = V.add(S0, V.scale(V.norm(V.sub(AR, S0)), REACH));
const G1 = [r1(B.extreme(W1, 'abdomen', [1, 0, 0])[0] - 4), r1(W1.shoulder_r.p[1] - 29), r1(B.extreme(W1, 'abdomen', [0, 0, 1])[2] + 5)];
const D0 = V.norm(V.sub(G0, S0)), D1 = B.armDir(-55, 36);
const { poses: raw, err, names } = B.pullKeys({
  contacts: base.contacts, trunkAt, mirror: false, guess: { plane: 85, elev: 75, axial: -100, pron: 105, flex: 20 },
  gripAt: (f, k) => B.lerpV(G0, G1, k),
  elbowAt: (f, k, W) => V.add(W.shoulder_r.p, V.scale(V.norm(B.lerpV(D0, D1, k)), L.UA)), wElbowAt: (k) => 0.3 + 0.9 * k,
  palmAt: () => [0, 0, -1], axis: [0, 1, 0],
});
// alternate: the working arm follows the keys, the idle arm holds the reach (start) pose
const J = ['shoulder', 'elbow', 'wrist', 'sc'], start = C.strip(clone(raw.start));
const mirrorR2L = (p) => { const q = clone(p); for (const j of J) if (p.ch[`${j}_r`]) q.ch[`${j}_l`] = clone(p.ch[`${j}_r`]); return q; };
const reach = mirrorR2L(start);
const workR = (p) => { const q = clone(C.strip(clone(p))); for (const j of J) q.ch[`${j}_l`] = clone(reach.ch[`${j}_l`]); return q; };
const workL = (p) => { const q = mirrorR2L(C.strip(clone(p))); for (const j of J) q.ch[`${j}_r`] = clone(reach.ch[`${j}_r`]); return q; };
const poses = { reach }, keyframes = [{ t: 0, pose: 'reach' }, { t: 0.5, pose: 'reach' }];
const N = names.length - 1;
const rep1 = (side, t0, tb, tp, tr) => {
  const mk = side === 'r' ? workR : workL;
  for (let i = 1; i <= N; i++) { const nm = `${side}p${i}`; poses[nm] = mk(raw[names[i]]); keyframes.push({ t: +(t0 + ((tb - t0) * i) / N).toFixed(3), pose: nm }); }
  keyframes.push({ t: tp, pose: `${side}p${N}` });
  for (let i = N - 1; i >= 1; i--) keyframes.push({ t: +(tp + ((tr - tp) * (N - i)) / N).toFixed(3), pose: `${side}p${i}` });
  keyframes.push({ t: tr, pose: 'reach' });
};
rep1('r', 0.5, 1.8, 2.2, 4.0); rep1('l', 4.0, 5.3, 5.7, 7.5); keyframes.push({ t: D, pose: 'reach' });
const ex = H.module_(meta, base.contacts, poses, keyframes);
ex.props = [base.seat, plate, EQ.cableTower([AX, AY, 0], { offset: [6, -40] }), K.handle(AR, 'r'), K.handle(AL, 'l')];
const rep = K.check(ID, ex, { minLine: 1, width: false, items: [K.handleClear('r'), K.handleClear('l')], planted: ['leg_r', 'leg_l'] });
let plateClr = 1e9;
H.loopReport(ex, { probe: (W) => { plateClr = Math.min(plateClr, B.segBox(AR, EQ.gripPoint(W, 'r').p, plate), B.segBox(AL, EQ.gripPoint(W, 'l').p, plate)); } });
if (plateClr < 1) { console.error(`FAIL ${ID}: cable into the foot plate ${plateClr.toFixed(2)}`); process.exitCode = 1; }
const Wr = L.fk(poses.reach, base.contacts), Wf = L.fk(poses[`rp${N}`], base.contacts), d = (v) => `≈${Math.round(v)}°`;
K.fill(ex, {
  'Trunk lean': [`${d(B.trunkDeg(Wr))} forward of upright`, 'Unchanged (trunk square and still)'],
  'Elbow flexion': [`${d(C.elbowAng(Wr))} (arms long)`, `${d(C.elbowAng(Wf))} at the end of each row`],
  'Shoulder extension': ['Upper arms in front of the body', `Working elbow ${Math.round(Wf.shoulder_r.p[0] - Wf.elbow_r.p[0])} cm behind the shoulder`],
  'Shoulder blades': ['Protracted (reaching forward)', 'Working side retracted'],
  Grip: ['Palm facing in on each D-handle', 'Unchanged'],
  Alternation: ['Both arms long', 'Right rep, then left rep; the idle arm holds its handle forward'],
  Tempo: ['Stretch 0.5 s at full reach', 'Each arm: 1.3 s pull, 0.4 s squeeze, 1.8 s return'],
});
C.limits(poses);
console.log(`Cable Seated One Arm Alternate Row: wrote ${L.write(ex)}\n  keys ${JSON.stringify(Object.fromEntries(Object.entries(err).map(([k, e]) => [k, e.grip])))}\n  ${JSON.stringify(rep)} plate ${plateClr.toFixed(2)}`);
