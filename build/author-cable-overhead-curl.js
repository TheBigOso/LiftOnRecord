// Cable Overhead Curl: standing in the middle of a cable
// crossover, feet hip width (planted leg contacts), a D-handle from each high pulley in each hand. The arms are raised
// out to the sides to about shoulder height and held there (upper arms still, turned so the elbows bend upward), palms
// facing up and in. The elbows bend from nearly straight to about 120 degrees, bringing the handles toward the ears (the
// "double biceps" line), then straighten under control. Bilateral (right arm channels set directly, left mirrored; the
// left pulley is the mirror of the right). Family build/families/b8-08.js on b7-06.js.
const L = require('./lib');
const F = require('./families/b3-shoulders');
const K = require('./families/b7-06');
const P = require('./families/b8-08');

const ID = 'cable-overhead-curl';
const meta = P.meta({
  id: ID, aliases: ['High cable curl', 'Double-biceps cable curl', 'Cable crossover biceps curl'],
  bodyPart: 'Upper Arms', secondary: ['Shoulders (isometric)', 'Forearms'], equipment: ['Cable crossover station (two high pulleys)', 'D-handle (two)'],
  mechanics: 'Isolation (elbow)', plane: 'Frontal', difficulty: 'Intermediate',
  muscles: { target: ['biceps*'], synergist: ['forearm_flexors*'], stabilizer: ['lat_deltoid*', 'ant_deltoid*', 'upper_traps*', 'infraspinatus*', 'core'] },
  notes: { biceps: 'Main mover: bends the elbows with the arms raised; shoulder position changes biceps activity in curls (Oliveira 2009).', forearm_flexors: 'Grip the handles.', lat_deltoid: 'Holds the arms out at shoulder height against the cables.', ant_deltoid: 'Helps hold the arms up.', upper_traps: 'Steady the shoulder blades; do not shrug.', infraspinatus: 'Holds the upper arms turned out.', core: 'Keeps the trunk still between the two cables.' },
  breathing: ['Breathe out as you curl, breathe in as the arms straighten.', 'About 1.2 s in, short squeeze, about 2 s out'],
  rx: ['2-3', '10-15', '1.2-0.4-2-0.5 (curl-squeeze-extend-pause, seconds)', '1-2 times a week', 'Add reps, then load; light loads'],
  phases: [
    ['setup', 'Arms out', 0.5, 'Stand in the middle of a cable crossover with a handle from each high pulley, arms out to the sides at about shoulder height, elbows nearly straight, palms up.'],
    ['curl', 'Curl to the ears', 1.2, 'Breathe out and bend the elbows to bring the handles toward the ears; the upper arms stay level and still.'],
    ['top', 'Squeeze', 0.4, 'Brief squeeze in the double-biceps position, shoulders down.'],
    ['lower', 'Straighten', 2.0, 'Straighten the elbows under control until the arms are nearly straight.'],
    ['reset', 'Pause', 0.5, 'Short pause with both cables taut, then curl again.'],
  ],
  mistakes: [['Elbows dropping as you curl', 'Keep the upper arms level at shoulder height.'], ['Shrugging the shoulders', 'Shoulders down, neck long.'], ['Letting the cables snap the arms straight', 'Straighten for about 2 s.']],
  kin: [['Elbow flexion', 'From nearly straight to about 110-125 degrees (clinical opinion)'], ['Shoulder abduction', 'About 90 degrees, held (clinical opinion)'], ['Upper arm', 'Still; shoulder position changes biceps activity (Oliveira 2009)', ['oliveira2009']], ['Cable', 'Two high pulleys out to the sides (clinical opinion)'], ['Tempo', 'About 1.2 s in and 2 s out (clinical opinion)']],
  sources: ['oliveira2009', 'marcolin2018'],
  safety: { cautions: ['Shoulder discomfort with the arms raised: lower the pulleys and the arm height a little.'], modify: ['One arm at a time with the other hand on the hip.'], regressions: ['Lighter stacks.', 'Standing cable curl.'], progressions: ['Pause 1-2 s at the top.', 'Slower 3 s return.'] },
  measure: ['kneeFlexion', 2, 14], camera: 'front', cameraOver: { front: { yaw: 70, pitch: 10, label: 'Front' } },
});

const st = F.standing({ stance: 12, knee: 6 });
const A = { plane: 0, elev: 86, axial: -90, flex: 12, pron: 0, wf: 0, sc: [0, 2] }, B = { plane: 0, elev: 86, axial: -90, flex: 120, pron: 0, wf: 0, sc: [0, 2] };
const keys = K.seq((f) => K.mirrorArm(K.setArm(L.clone(st.pose), 'r', K.lerp(A, B, f))), 8);
const ANCHOR = [0, 178, 135], ANCHOR_L = [0, 178, -135];
const ex = K.assemble(meta, st.contacts, keys, [K.tower(ANCHOR, [0, 12], 'tower_r'), K.tower(ANCHOR_L, [0, -12], 'tower_l'), K.handle(ANCHOR, 'r'), K.handle(ANCHOR_L, 'l')]);
const rep = K.check(ID, ex, { minLine: 1, items: [K.handleClear('r'), K.handleClear('l')] });
const Wb = L.fk(keys[0], st.contacts), Wt = L.fk(keys[keys.length - 1], st.contacts);
K.fill(ex, {
  'Elbow flexion': [`${P.deg(K.elbowAng(Wb))} (arms out)`, `${P.deg(K.elbowAng(Wt))} (handles by the ears)`], 'Shoulder abduction': [P.deg(K.humElev(Wb)), 'Unchanged'], 'Upper arm': ['Level with the shoulders', 'Unchanged'],
  Cable: [`High pulleys ${ANCHOR[1]} cm high, ${ANCHOR[2]} cm out to each side`, `Clear of the body by at least ${Math.min(rep.lines.handle_r.d, rep.lines.handle_l.d)} cm`], Tempo: K.tempoText(meta),
});
console.log(K.summary('Cable Overhead Curl', ex, rep));
