// Cable Standing Supinated Face Pull with Rope: standing
// tall facing a pulley set a little above head height, feet hip width (planted leg contacts), knees soft. A rope (cable
// 'rope') held underhand at its ends (palms up, thumbs out), 44 cm between the grip points throughout. From the arms
// reaching up toward the pulley the rope is pulled to the forehead with the elbows travelling down and out (lower than in
// the overhand face pull) and the upper arms turning out, so the forearms finish about vertical beside the face with the
// palms facing back; the shoulder blades draw together and down. Slow return. Bilateral (right arm solved on grip, elbow
// and palm targets, left mirrored). Family build/families/b8-08.js on b7-06.js (method of b6-09.js facePull).
const L = require('./lib');
const { V, r1, clone } = L;
const F = require('./families/b3-shoulders');
const B = require('./families/b5-cablepull');
const K = require('./families/b7-06');
const P = require('./families/b8-08');

const ID = 'cable-standing-supinated-face-pull-with-rope';
const meta = P.meta({
  id: ID, aliases: ['Underhand rope face pull', 'Supinated-grip face pull', 'Reverse-grip cable face pull'],
  bodyPart: 'Shoulders', secondary: ['Upper back (middle and lower trapezius)', 'Rotator cuff'], equipment: ['Cable machine (pulley above head height)', 'Rope attachment'],
  mechanics: 'Compound (pull with external rotation)', plane: 'Transverse', difficulty: 'Intermediate',
  muscles: { target: ['post_deltoid*', 'infraspinatus*'], synergist: ['rhomboids_midtrap*', 'biceps*', 'lat_deltoid*'], stabilizer: ['forearm_flexors*', 'core', 'upper_traps*'] },
  notes: { post_deltoid: 'Pulls the arms back (Schoenfeld 2013 on hand position and the posterior shoulder).', infraspinatus: 'Turns the upper arms out to bring the forearms up beside the face; the underhand grip makes the external rotation the main finish (clinical opinion; Reinold 2004 on external-rotation exercises).', rhomboids_midtrap: 'Draw the shoulder blades together.', biceps: 'Bend the elbows with the palms up.', lat_deltoid: 'Holds the elbows out from the sides.', forearm_flexors: 'Grip the rope.', core: 'Keeps the ribs down; no leaning back.', upper_traps: 'Steady the shoulder blades; do not shrug.' },
  breathing: ['Breathe out as you pull, breathe in as the arms reach back to the pulley.', 'About 1.2 s pull, short hold, about 2 s back'],
  rx: ['2-4', '12-15', '1.2-0.5-2-0.5 (pull-hold-return-pause, seconds)', '2-3 times a week', 'Add reps and a longer hold, then load'],
  phases: [
    ['setup', 'Arms reaching up', 0.5, 'Stand facing a pulley set a little above head height, feet hip width, knees soft. Hold the rope ends underhand, palms up, arms reaching up toward the pulley.'],
    ['pull', 'Pull to the forehead', 1.2, 'Breathe out and pull the rope toward the forehead, elbows travelling down and out, turning the forearms up beside the face.'],
    ['hold', 'Hold', 0.5, 'Brief hold: shoulder blades together and down, forearms about vertical, palms facing back.'],
    ['return', 'Reach back', 2.0, 'Let the arms reach back up toward the pulley under control.'],
    ['reset', 'Pause', 0.5, 'Short pause with the cable taut, then pull again.'],
  ],
  mistakes: [['Leaning back to pull', 'Stand tall with the ribs down; lighten the stack.'], ['Shrugging the shoulders up', 'Pull the shoulder blades down and back.'], ['Pulling to the chest with the elbows tucked (a row)', 'Finish with the hands beside the forehead and the forearms vertical.']],
  kin: [['Elbow height', 'Elbows finish a little below shoulder height (clinical opinion)'], ['External rotation', 'Forearms finish about vertical beside the face; external-rotation work loads the infraspinatus (Reinold 2004)', ['reinold2004']], ['Elbow flexion', 'From nearly straight to about 110-130 degrees (clinical opinion)'], ['Rope', 'Pulley a little above head height; underhand grip'], ['Tempo', 'About 1.2 s pull and 2 s back (clinical opinion)']],
  sources: ['schoenfeld2013', 'reinold2004', 'ekstrom2003'],
  safety: { cautions: ['Shoulder pain with the arms turned out: shorten the range and lighten the stack.'], modify: ['Overhand rope face pull if the underhand grip strains the wrists.'], regressions: ['Lighter stack.', 'Band face pull.'], progressions: ['Pause 2 s at the forehead.', 'Slower 3 s return.'] },
  measure: ['kneeFlexion', 2, 14], cameraOver: { threeQuarter: { yaw: 45, pitch: 12, label: '3/4' } },
});

const st = F.standing({ stance: 12, knee: 6 });
const trunkAt = (f, k) => {
  const p = clone(st.pose);
  p.ch.sc_r = { protract: r1(10 - 22 * k), elevate: r1(6 - 8 * k) }; p.ch.sc_l = clone(p.ch.sc_r);
  p.ch.neck_c7 = { rot: 0, flex: 0 }; p.ch.head_c1 = { rot: 0, flex: 0 };
  return p;
};
const HALF = 22;
const W0 = L.fk(trunkAt(0, 0), st.contacts), W1 = L.fk(trunkAt(1, 1), st.contacts), S0 = W0.shoulder_r.p;
const browY = W1.head_c1.p[1] + 9;
const ANCHOR = [r1(S0[0] + 115), r1(browY + 30), 0];
const REACH = L.reach(12) + 7, toA = V.norm([ANCHOR[0] - S0[0], ANCHOR[1] - S0[1], 0]);
const G0 = V.add([S0[0], S0[1], HALF], V.scale(toA, Math.sqrt(REACH * REACH - (S0[2] - HALF) ** 2)));
const face = B.extreme(W1, 'head', [1, 0, 0])[0];
const G1 = [r1(face + 5), r1(browY), HALF];
const D0 = V.norm(V.sub(G0, S0)), D1 = B.armDir(5, 70);
const { keys, err } = K.solveKeys({
  base: st.pose, contacts: st.contacts, trunkAt, N: 24, guess: { plane: 80, elev: 110, axial: 40, pron: 0, flex: 12 },
  gripAt: (f, k) => { const g = B.lerpV(G0, G1, k); g[2] = HALF; return g; },
  elbowAt: (f, k, W) => V.add(W.shoulder_r.p, V.scale(V.norm(B.lerpV(D0, D1, k)), L.UA)), wElbowAt: (k) => 0.3 - 0.15 * k,
  palmAt: (f, k) => V.norm(B.lerpV([0, 1, 0.3], [-1, 0, -0.3], k)), wPalm: 2,
});
const ropeItem = (W) => { const r = B.ropeClear(W, ANCHOR); return { d: r.d, id: r.id }; };
const ex = K.assemble(meta, st.contacts, keys, [K.tower(ANCHOR, [10, -45]), K.rope(ANCHOR)], { linear: true });
const rep = K.check(ID, ex, { minLine: 1, width: true, items: [ropeItem] });
const Wb = L.fk(keys[0], st.contacts), Wt = L.fk(keys[keys.length - 1], st.contacts);
K.fill(ex, {
  'Elbow height': [`Arms reaching up to the pulley`, `Elbow ${Math.round(Wt.shoulder_r.p[1] - Wt.elbow_r.p[1])} cm below the shoulder joint`], 'External rotation': ['Forearms in line with the cable', `Forearm ${P.deg(V.angle(V.sub(Wt.wrist_r.p, Wt.elbow_r.p), [0, 1, 0]))} from vertical`],
  'Elbow flexion': [P.deg(K.elbowAng(Wb)), P.deg(K.elbowAng(Wt))], Rope: [`Pulley ${ANCHOR[1]} cm high, ${Math.round(ANCHOR[0] - S0[0])} cm in front; ${Math.round(require('./families/equip').barAt(Wb).width)} cm between the hands`, `Width unchanged (${rep.width.join('-')} cm)`], Tempo: K.tempoText(meta),
});
console.log(K.summary('Cable Standing Supinated Face Pull with Rope', ex, rep), '\n  err', JSON.stringify(err).slice(0, 500));
