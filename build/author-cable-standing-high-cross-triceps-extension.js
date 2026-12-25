// Cable Standing High Cross Triceps Extension:
// standing tall midway between two high pulleys, feet hip width (planted leg contacts), knees soft. Each hand holds the
// D-handle from the opposite tower, so the cables cross in front of the face. The upper arms are raised to about shoulder
// height, pointing out and forward (about 40 degrees forward of the frontal plane), and stay still; from the hands close
// together in front of the face (elbows bent about 125 degrees, palms down) the elbows straighten so the hands sweep out
// to the sides until the arms are nearly straight, then bend back under control. Bilateral (right arm solved with the
// elbow held still and the palm down, left mirrored). Family build/families/b7-06.js (assemble, check, towers, handles).
const L = require('./lib');
const { V, r1, clone } = L;
const F = require('./families/b3-shoulders');
const C = require('./families/eq-cable');
const EQ = require('./families/equip');
const K = require('./families/b7-06');

const ID = 'cable-standing-high-cross-triceps-extension';
const meta = K.writeMeta({
  id: ID, name: 'Cable Standing High Cross Triceps Extension', url: '',
  aliases: ['High cable crossover triceps extension', 'Cross-cable triceps extension (high pulleys)', 'Standing crossed-cable elbow extension'],
  bodyPart: 'Upper arms (triceps)', secondary: ['Shoulders'], equipment: ['Cable machine (two high pulleys)', 'D-handles'],
  difficulty: 'Intermediate', mechanics: 'Isolation (elbow)', plane: 'Transverse',
  muscles: { target: ['triceps*'], synergist: ['forearm_extensors*'], stabilizer: ['post_deltoid*', 'lat_deltoid*', 'rhomboids_midtrap*', 'core', 'forearm_flexors*'], lengthened: ['triceps*'] },
  notes: { triceps: 'Prime mover: straightens the elbows against the crossed cables (Boehler 2011).', forearm_extensors: 'Keep the wrists firm.', post_deltoid: 'Holds the upper arms out against the cables.', lat_deltoid: 'Holds the upper arms up at shoulder height.', rhomboids_midtrap: 'Steady the shoulder blades.', core: 'Keeps the trunk still.', forearm_flexors: 'Grip the handles.' },
  breathing: ['Breathe out as you straighten the arms, breathe in as the hands come back.', 'About 1.3 s out, short squeeze, 2 s back'],
  rx: ['3', '12-15', '1.3-0.4-2-0.5 (extend-hold-return-pause, seconds)', '1-2 times a week', 'Add reps, then load'],
  phases: [
    ['setup', 'Hands in front of the face', 0.5, 'Stand between two high pulleys, each hand holding the opposite handle, upper arms at shoulder height, hands together in front of the face.'],
    ['extend', 'Straighten out to the sides', 1.3, 'Breathe out and straighten the elbows so the hands sweep out to the sides.'],
    ['hold', 'Arms straight', 0.4, 'Squeeze the triceps with the arms nearly straight; upper arms still.'],
    ['return', 'Bend back', 2.0, 'Bend the elbows slowly until the hands meet in front of the face again.'],
    ['reset', 'Pause', 0.5, 'Short pause, then repeat.'],
  ],
  mistakes: [['Upper arms dropping or swinging', 'Keep the elbows at shoulder height and still; only the forearms move.'], ['Shrugging', 'Keep the shoulders down.'], ['Locking the elbows hard', 'Stop just short of lockout.'], ['Leaning forward to help', 'Stand tall; lighten the stacks.']],
  kin: [['Elbow flexion', 'From about 125 degrees to nearly straight (clinical opinion)', ['boehler2011']], ['Upper arm', 'At about shoulder height, held still (clinical opinion)'], ['Grip', 'Palms down, each hand on the opposite cable'], ['Cable', 'Two high pulleys to the sides; the cables cross in front of the face (clinical opinion)'], ['Tempo', 'Controlled, slower back (clinical opinion)']],
  sources: ['boehler2011', 'kholinne2018'],
  safety: { cautions: ['Elbow pain: shorten the range or lighten the load.'], modify: ['Staggered stance for balance.'], regressions: ['Lighter stacks.', 'Cable pushdown.'], progressions: ['Pause with the arms straight.', 'Slower return (3 s).'] },
  measure: ['kneeFlexion', 2, 14], cameraOver: { threeQuarter: { yaw: 35, pitch: 12, label: '3/4' }, front: { yaw: 90, pitch: 8, label: 'Front' } },
});

const st = F.standing({ stance: 12, knee: 5 });
const base = clone(st.pose); base.ch.neck_c7 = { rot: 0, flex: 2 }; base.ch.head_c1 = { rot: 0, flex: 2 };
base.ch.sc_r = { protract: 6, elevate: 2 }; base.ch.sc_l = clone(base.ch.sc_r);
const W0 = L.fk(base, st.contacts), S = W0.shoulder_r.p, DEG = Math.PI / 180, PL = 40 * DEG;
const E = V.add(S, V.scale(V.norm([Math.sin(PL), -0.05, Math.cos(PL)]), L.UA));
const flexes = [124, 112, 96, 78, 58, 40, 24, 12];
let g = { plane: 40, elev: 88, axial: 0, pron: 90, flex: 124 }; const keys = [], errs = [];
for (const fl of flexes) {
  let best = null;
  for (const ax of keys.length ? [g.axial] : [-60, -20, 20, 60]) {
    const q = C.armR(clone(base), st.contacts, { flex: fl, elbow: E, wElbow: 6, palm: [0, -1, 0], wPalm: 2, guess: { ...g, axial: ax, flex: fl }, axialRef: ax, wAxial: 0.002 });
    if (!best || q.__err.cost < best.__err.cost) best = q;
  }
  errs.push(best.__err.cost); g = C.guessOf(best); keys.push(K.mirrorArm(K.strip(best)));
}
const Wa = L.fk(keys[0], st.contacts), gR = EQ.gripPoint(Wa, 'r').p;
const AR = [r1(gR[0] + 12), 222, -95], AL = [AR[0], 222, 95]; // the right hand's cable comes from the left tower
const ex = K.assemble(meta, st.contacts, keys, [K.tower(AL, [0, 12], 'tower_l', 232), K.tower(AR, [0, -12], 'tower_r', 232), K.handle(AR, 'r'), K.handle(AL, 'l')]);
const rep = K.check(ID, ex, { minLine: 0.5, items: [K.handleClear('r', 3, /^(hand|thumb|forearm)_[rl]$/), K.handleClear('l', 3, /^(hand|thumb|forearm)_[rl]$/)] });
const Wb = L.fk(keys[0], st.contacts), Wt = L.fk(keys[keys.length - 1], st.contacts);
const handGap = V.len(V.sub(EQ.gripPoint(Wb, 'r').p, EQ.gripPoint(Wb, 'l').p));
if (handGap < 5) { console.error(`FAIL ${ID}: hands collide (${r1(handGap)} cm)`); process.exitCode = 1; }
K.fill(ex, {
  'Elbow flexion': [K.deg(K.elbowAng(Wb)), K.deg(K.elbowAng(Wt))],
  'Upper arm': [`${K.deg(V.angle(V.sub(Wb.elbow_r.p, Wb.shoulder_r.p), [0, -1, 0]))} from vertical, ${K.deg(40)} forward of the frontal plane`, `Unchanged (elbow moved ${r1(V.len(V.sub(Wt.elbow_r.p, Wb.elbow_r.p)))} cm)`],
  Grip: [`Palms down, hands ${r1(handGap)} cm apart in front of the face`, 'Palms down, arms out to the sides'],
  Cable: [`High pulleys ${AL[1]} cm high, ${AL[2]} cm to each side`, `Clear of the body by at least ${Math.min(rep.lines.handle_r.d, rep.lines.handle_l.d)} cm`], Tempo: K.tempoText(meta),
});
console.log(K.summary('Cable Standing High Cross Triceps Extension', ex, rep), '\n  err', JSON.stringify(errs), 'gap', r1(handGap));
if (process.env.DBG) keys.forEach((k, i) => { const W = L.fk(k, st.contacts); console.log(flexes[i], EQ.gripPoint(W, 'r').p.map(r1), W.elbow_r.p.map(r1), JSON.stringify(k.ch.shoulder_r), JSON.stringify(k.ch.wrist_r)); });
