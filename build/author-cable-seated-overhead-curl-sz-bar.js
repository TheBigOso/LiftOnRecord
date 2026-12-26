// Cable Seated Overhead Curl (SZ Bar): seated
// tall on a box facing a high pulley, feet flat (planted leg contacts), an SZ (EZ) bar on the cable held underhand on
// the outer angled grips. The upper arms are raised up and forward toward the pulley (about 130 degrees of shoulder
// flexion) and stay still while the elbows curl the bar from the arms nearly straight to just above the forehead, short
// squeeze, then straighten under control. Bilateral (right arm solved with the elbow held still, left mirrored).
// Family build/families/b7-06.js elbowKeys; SZ bar from build/families/b8-30.js szBar.
const L = require('./lib');
const { V, r1, clone } = L;
const K = require('./families/b7-06');
const P = require('./families/b8-30');
const B = require('./families/b5-cablepull');

const ID = 'cable-seated-overhead-curl-sz-bar';
const meta = K.writeMeta({
  id: ID, name: 'Cable Seated Overhead Curl (SZ Bar)', url: '',
  aliases: ['Seated high-pulley EZ-bar curl', 'Seated cable overhead biceps curl', 'High cable SZ-bar curl (seated)'],
  bodyPart: 'Upper arms (biceps)', secondary: ['Shoulders'], equipment: ['Cable machine (high pulley)', 'SZ (EZ) cable bar', 'Box or bench'],
  difficulty: 'Intermediate', mechanics: 'Isolation (elbow)', plane: 'Sagittal',
  muscles: { target: ['biceps*'], synergist: ['forearm_flexors*'], stabilizer: ['ant_deltoid*', 'lat_deltoid*', 'core', 'lats*'], lengthened: ['biceps*'] },
  notes: { biceps: 'Prime mover: bends the elbows with the upper arms raised, where the biceps work at a short length near the end of the curl (Oliveira et al. 2009).', forearm_flexors: 'Grip the bar and help bend the elbows.', ant_deltoid: 'Holds the upper arms raised against the cable.', lat_deltoid: 'Helps hold the arms up.', core: 'Keeps the trunk tall so the cable does not pull you forward.', lats: 'Steady the upper arms against the pull.' },
  breathing: ['Breathe out as you curl, breathe in as you straighten.', 'About 1.2 s in, short squeeze, 2 s out'],
  rx: ['3', '10-15', '1.2-0.4-2-0.5 (curl-hold-return-pause, seconds)', '1-2 times a week', 'Add reps, then load'],
  phases: [
    ['setup', 'Arms up toward the pulley', 0.5, 'Sit tall facing a high pulley, the SZ bar underhand, upper arms raised up and forward toward the pulley.'],
    ['curl', 'Curl to the forehead', 1.2, 'Breathe out and curl the bar toward the forehead, upper arms still.'],
    ['hold', 'Squeeze', 0.4, 'Squeeze the biceps with the bar just above the forehead.'],
    ['return', 'Straighten slowly', 2.0, 'Straighten the elbows slowly back toward the pulley.'],
    ['reset', 'Arms long', 0.5, 'Arms nearly straight, shoulders down, then repeat.'],
  ],
  mistakes: [['Upper arms dropping as you curl', 'Keep the elbows high and still; only the forearms move.'], ['Leaning back to pull the bar', 'Sit tall; lighten the stack.'], ['Shrugging toward the ears', 'Keep the shoulders down.'], ['Snapping the elbows straight', 'Stop just short of locking out.']],
  kin: [['Elbow flexion', 'From nearly straight to about 110 degrees (clinical opinion)', ['oliveira2009']], ['Shoulder flexion', 'Upper arms raised about 130 degrees, held still (clinical opinion)'], ['Grip', 'Underhand on the outer SZ grips (clinical opinion)'], ['Cable', 'High pulley in front of and above the head (clinical opinion)'], ['Tempo', 'Controlled, slower back (clinical opinion)']],
  sources: ['oliveira2009', 'marcolin2018'],
  safety: { cautions: ['Shoulder discomfort with the arms raised: lower the arm angle.'], modify: ['Lower the arm angle toward shoulder height.'], regressions: ['Lighter stack.', 'Standing cable curl.'], progressions: ['Pause in the squeeze.', 'Slower return (3 s).'] },
  measure: ['kneeFlexion', 75, 100], cameraOver: { threeQuarter: { yaw: -45, pitch: 10, label: '3/4' } },
});

const base = B.seatedBox({ feet: 'floor', stance: 16, seatH: 46 });
const pose = clone(base.pose); pose.ch.neck_c7 = { rot: 0, flex: -4 }; pose.ch.head_c1 = { rot: 0, flex: -6 };
pose.ch.sc_r = { protract: 4, elevate: 6 }; pose.ch.sc_l = clone(pose.ch.sc_r);
const W0 = L.fk(pose, base.contacts), S = W0.shoulder_r.p, UAF = 128 * Math.PI / 180;
const E = V.add(S, V.scale(V.norm([Math.sin(UAF), -Math.cos(UAF), 0.06]), L.UA));
const HALF = 16, flexes = [14, 30, 47, 64, 80, 94, 105, 112];
const { keys, errs } = K.elbowKeys({ base: pose, contacts: base.contacts, E, flexes, half: HALF, palmAt: (f) => P.palmDir(128, flexes[Math.round(f * (flexes.length - 1))], false), wPalm: 1.5, guess: { plane: 85, elev: 128, axial: 0, pron: 0, flex: 14 } });
const Wb = L.fk(keys[0], base.contacts), g0 = require('./families/equip').barAt(Wb);
const dir = V.norm(V.sub(g0.c, V.scale(V.add(Wb.elbow_r.p, Wb.elbow_l.p), 0.5)));
const A = V.add(g0.c, V.scale(dir, 95)).map(r1); A[2] = 0;
const ex = K.assemble(meta, base.contacts, keys, [base.seat, K.tower(A, [12, 0], 'tower', Math.max(215, A[1] + 10)), P.szBar(A, g0.width, 60)]);
const rep = K.check(ID, ex, { minLine: 1, width: true, items: [K.barClear(60, 1.5)] });
const Wt = L.fk(keys[keys.length - 1], base.contacts);
const shF = (W) => V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), V.sub(W.pelvis.p, W.neck_c7.p));
K.fill(ex, {
  'Elbow flexion': [K.deg(K.elbowAng(Wb)), K.deg(K.elbowAng(Wt))],
  'Shoulder flexion': [`${K.deg(shF(Wb))} from the trunk line`, `${K.deg(shF(Wt))} (elbow moved ${r1(V.len(V.sub(Wt.elbow_r.p, Wb.elbow_r.p)))} cm)`],
  Grip: [`Underhand, ${Math.round(g0.width)} cm between the hands (outer SZ grips)`, `Unchanged (${rep.width.join('-')} cm)`],
  Cable: [`High pulley ${r1(A[1])} cm high, ${r1(A[0] - S[0])} cm in front of the shoulders`, `Clear of the body by at least ${rep.lines.bar.d} cm`],
  Tempo: K.tempoText(meta),
});
console.log(K.summary('Cable Seated Overhead Curl (SZ Bar)', ex, rep), '\n  err', JSON.stringify(errs.map((e) => e.cost)), 'A', A);
