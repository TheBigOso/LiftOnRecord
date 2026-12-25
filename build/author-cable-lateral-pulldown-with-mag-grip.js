// Cable Lateral Pulldown with Mag Grip: seated on a box under
// a high pulley, feet flat on the floor (planted leg contacts). A medium-width neutral-grip (MAG-type) lat attachment,
// drawn as a 50 cm cable 'bar' with the grip points 44 cm apart (about shoulder width, palms facing), is pulled from the
// arms long overhead to the upper chest, the elbows travelling down a little in front of the trunk while the trunk leans
// back from about 4 to 12 degrees; then the handle rises under control. Distinct from the close V-handle (16 cm) and the
// wide parallel-grip (60 cm) pulldowns in the library. Bilateral (right arm solved, left mirrored). Built like
// author-cable-neutral-grip-wide-pulldown.js on the b7-06.js engine; family build/families/b8-08.js.
const L = require('./lib');
const { V, r1, clone } = L;
const B = require('./families/b5-cablepull');
const EQ = require('./families/equip');
const K = require('./families/b7-06');
const P = require('./families/b8-08');

const ID = 'cable-lateral-pulldown-with-mag-grip';
const meta = P.meta({
  id: ID, aliases: ['MAG grip lat pulldown', 'Medium neutral-grip lat pulldown', 'Parallel-handle lat pulldown, shoulder width'],
  bodyPart: 'Back', secondary: ['Biceps', 'Rear of the shoulders', 'Forearms'], equipment: ['Cable machine (high pulley)', 'MAG-type medium neutral-grip lat attachment', 'Box or bench seat'],
  mechanics: 'Compound (pull)', plane: 'Sagittal', difficulty: 'Beginner',
  muscles: { target: ['lats*'], synergist: ['rhomboids_midtrap*', 'post_deltoid*', 'biceps*'], stabilizer: ['forearm_flexors*', 'core', 'spinal_extensors*'] },
  notes: { lats: 'Main mover: pull the upper arms down and back toward the trunk; grip width and hand position change lat activity only modestly (Signorile 2002, Lusk 2010).', rhomboids_midtrap: 'Draw the shoulder blades down and together at the bottom.', post_deltoid: 'Extends the shoulders with the lats.', biceps: 'Bends the elbows; the neutral grip shares the work with the brachioradialis.', forearm_flexors: 'Grip the handles.', core: 'Holds the slight lean back.', spinal_extensors: 'Keep the chest up.' },
  breathing: ['Breathe out as you pull down, breathe in as the arms rise.', 'About 1.2 s down, short squeeze, about 2 s up'],
  rx: ['3-4', '8-12', '1.2-0.4-2-0.5 (down-squeeze-up-stretch, seconds)', '1-2 times a week', 'Add reps, then load in small steps'],
  phases: [
    ['setup', 'Arms long overhead', 0.5, 'Sit under the high pulley, feet flat, and take the handles with the palms facing, hands about shoulder width, arms long overhead.'],
    ['pull', 'Pull to the chest', 1.2, 'Breathe out, lean back slightly and pull the handle to the upper chest, elbows driving down in front of the ribs.'],
    ['squeeze', 'Squeeze', 0.4, 'Chest up, shoulder blades down and back.'],
    ['return', 'Arms rise', 2.0, 'Let the handle rise under control until the arms are long again.'],
    ['reset', 'Stretch', 0.5, 'Short stretch at the top with the shoulders reaching up, then pull again.'],
  ],
  mistakes: [['Leaning far back and rowing the handle', 'Keep the lean small; pull down, not back.'], ['Pulling with the arms only, shoulders shrugged', 'Start each rep by drawing the shoulder blades down.'], ['Letting the handle yank the arms up', 'Return for about 2 s.']],
  kin: [['Grip', 'Neutral (palms facing), about shoulder width; grip and forearm orientation change lat activity only modestly (Lusk 2010)', ['lusk2010']], ['Elbow flexion', 'From nearly straight to about 100-120 degrees (clinical opinion)'], ['Shoulder elevation', 'From overhead to the arms beside the ribs (clinical opinion)'], ['Trunk lean', 'Small lean back, about 5-15 degrees (clinical opinion)'], ['Tempo', 'About 1.2 s down and 2 s up (clinical opinion)']],
  sources: ['signorile2002', 'lusk2010'],
  safety: { cautions: ['Shoulder pain overhead: stop the return short of the full stretch.'], modify: ['Kneel or use a thigh pad if the seat lets you lift off.'], regressions: ['Lighter stack.', 'Band-assisted or kneeling pulldown.'], progressions: ['Pause 1 s at the chest.', 'Slower 3 s return.', 'Neutral-grip pull-up.'] },
  measure: ['trunkFlexion', 6, 24], cameraOver: { threeQuarter: { yaw: 45, pitch: 12, label: '3/4' } },
});

const LEAN0 = -4, LEAN1 = -12, HALF = 22, TOPFLEX = 10;
const base = B.seatedBox({ feet: 'floor', stance: 16, seatH: 46 });
const trunkAt = (f, k) => {
  const lean = LEAN0 + (LEAN1 - LEAN0) * k, p = B.leanTo(base, lean, { spine: { spine_t6: { flex: r1(2 - 6 * k) } } });
  p.ch.sc_r = { protract: r1(4 - 10 * k), elevate: r1(16 - 22 * k) }; p.ch.sc_l = clone(p.ch.sc_r);
  p.ch.neck_c7 = { rot: 0, flex: r1(-0.5 * lean) }; p.ch.head_c1 = { rot: 0, flex: r1(-4 - 0.3 * lean) };
  return p;
};
const W0 = L.fk(trunkAt(0, 0), base.contacts), W1 = L.fk(trunkAt(1, 1), base.contacts), S0 = W0.shoulder_r.p, S1 = W1.shoulder_r.p;
const R0 = L.reach(TOPFLEX) + 5;
const G0 = [r1(S0[0] + 5), r1(S0[1] + Math.sqrt(R0 * R0 - 25 - (HALF - S0[2]) ** 2)), HALF];
const G1 = [r1(B.extreme(W1, 'chest', [1, 0, 0])[0] + 5), r1(S1[1] + 2), HALF];
const D0 = B.armDir(40, 160), D1 = B.armDir(50, 25);
const { keys, err } = K.solveKeys({
  base: base.pose, contacts: base.contacts, trunkAt, N: 16, guess: { plane: 40, elev: 160, axial: 0, pron: 0, flex: TOPFLEX },
  gripAt: (f, k) => { const g = B.lerpV(G0, G1, k); g[0] += 7 * Math.sin(Math.PI * k); g[2] = HALF; return g; },
  elbowAt: (f, k, W) => V.add(W.shoulder_r.p, V.scale(V.norm(B.lerpV(D0, D1, k)), L.UA)), wElbowAt: () => 0.3, palmAt: () => [0, 0, -1], axis: [1, 0, 0], wPalm: 2,
});
const ANCHOR = [r1(G0[0] + 2), 238, 0];
const ex = K.assemble(meta, base.contacts, keys, [base.seat, EQ.cableTower(ANCHOR, { offset: [-45, 0], height: 248 }), K.bar(ANCHOR, 50, 'maggrip')], { linear: true });
const rep = K.check(ID, ex, { minLine: 1, width: true, items: [K.barClear(50)], probe: () => {} });
const Wt = L.fk(keys[0], base.contacts), Wb = L.fk(keys[keys.length - 1], base.contacts);
K.fill(ex, {
  Grip: [`Neutral (palms facing), ${Math.round(EQ.barAt(Wt).width)} cm between the hands`, `Unchanged (${rep.width.join('-')} cm)`],
  'Elbow flexion': [`${P.deg(K.elbowAng(Wt))} (arms long)`, `${P.deg(K.elbowAng(Wb))} (hands at the upper chest)`],
  'Shoulder elevation': [`${P.deg(B.armTrunk(Wt))} from the trunk (overhead)`, P.deg(B.armTrunk(Wb))], 'Trunk lean': [`${P.deg(-B.trunkDeg(Wt))} back`, `${P.deg(-B.trunkDeg(Wb))} back`], Tempo: K.tempoText(meta),
});
console.log(K.summary('Cable Lateral Pulldown with Mag Grip', ex, rep), '\n  err', JSON.stringify(err).slice(0, 300));
