// Barbell Palms Down Wrist Curl over a bench:
// a reverse wrist curl. Kneeling on both knees behind a flat bench
// (toes tucked, thighs about vertical, both leg contacts planted), trunk leaning forward so both forearms lie across the
// pad, palms down, the wrists a few cm past the far edge; a light barbell in an overhand grip about shoulder width. The
// forearms stay still (one constant pose); only the wrists move: from flexion (bar hanging below the edge) up into
// extension (knuckles raised), short squeeze, slow lower. Copied from author-barbell-palms-up-wrist-curl-over-a-bench.js
// (b6-02.js kneelOnBench with palm 'down'); the bar and the hands are checked against the bench box. Bilateral.
const L = require('./lib');
const { r1 } = L;
const BB = require('./families/barbell');
const EQ = require('./families/equip');
const H = require('./families/hips');
const A = require('./families/b5-bbarms');
const FA = require('./families/b4-forearms');
const W6 = require('./families/b6-02');
const B8 = require('./families/b8-11');
const meta = B8.meta('barbell-palms-up-wrist-curl-over-a-bench', {
  id: 'barbell-palms-down-wrist-curl-over-a-bench', name: 'Barbell Palms Down Wrist Curl Over A Bench',
  aliases: ['Barbell reverse wrist curl over a bench', 'Kneeling barbell reverse wrist curl', 'Bench barbell wrist extension, palms down'],
  cues: ['Kneel behind a flat bench, forearms across the pad, palms down, wrists just past the far edge; overhand grip about shoulder width.',
    'Raise the knuckles: lift the bar from the wrists only; the forearms stay flat on the pad.',
    'Hold the top briefly, back of the forearms tight.',
    'Lower the bar slowly until the wrists are bent down.',
    'Keep the forearms on the pad and repeat.'],
  mistakes: [['Lifting the forearms off the bench', 'Keep the forearms pinned; only the hands move.'], ['Wrists resting on the pad', 'Slide forward so the wrists hang just past the edge.'], ['Bouncing at the bottom', 'Lower slowly and pause.'], ['Gripping too heavy a bar', 'The wrist extensors are small: use a light bar or an empty one.']],
  muscles: { target: ['forearm_extensors_r', 'forearm_extensors_l'], synergist: [], stabilizer: ['forearm_flexors_r', 'forearm_flexors_l', 'biceps_r', 'biceps_l', 'core', 'spinal_extensors_r', 'spinal_extensors_l'] },
  activation: B8.act({ forearm_extensors_r: [0.25, 0.85, [[0.6, 2.2]]], forearm_extensors_l: [0.25, 0.85, [[0.6, 2.2]]], forearm_flexors_r: [0.25, 0.35, [[0.5, 3.6]]], forearm_flexors_l: [0.25, 0.35, [[0.5, 3.6]]], biceps_r: [0.1, 0.15, [[0.5, 3.6]]], biceps_l: [0.1, 0.15, [[0.5, 3.6]]], core: [0.15, 0.2, [[0.5, 3.6]]], spinal_extensors_r: [0.15, 0.2, [[0.5, 3.6]]], spinal_extensors_l: [0.15, 0.2, [[0.5, 3.6]]] }, 4, 0.3),
  guides: [{ id: 'handPath', kind: 'path', joint: 'handtip_r', from: 0.5, to: 1.5, label: 'Only the hands move' }, { id: 'wristAngle', kind: 'jointAngle', joint: 'wrist_r', normBand: [-55, -35], label: 'Wrist extends to about 45' }],
  kinematics: [['Wrist flexion/extension', 'Wrist extension range about 60-70 degrees in healthy adults; a loaded reverse curl uses a little less (clinical opinion)'], ['Forearms on the bench', 'Forearms flat and still, wrists just past the edge (clinical opinion)'], ['Tempo', 'Controlled, about 1 s up and 2 s down (clinical opinion)']],
  prescription: { load: 'User-chosen light barbell or empty bar; extensors are weaker than flexors', progression: 'Add reps, then small plates' },
});

const ENV = (k, d) => +(process.env[k] ?? d);
const LOW = ENV('LOW', 45), HIGH = ENV('HIGH', -45), MID = Math.round((LOW + HIGH) / 2), PAST = ENV('PAST', 4);
const k = W6.kneelOnBench({ benchH: ENV('BH', 42), past: PAST, palm: 'down' });
const keys = [[0, LOW], [0.5, LOW], [1.0, MID], [1.5, HIGH], [1.9, HIGH - 3], [2.75, MID], [3.6, LOW], [4.0, LOW]];
const poses = {}, keyframes = [], seen = {};
for (const [t, fl] of keys) { const n = `w${fl < 0 ? 'm' : 'p'}${Math.abs(fl)}`.replace('.', '_'); if (!seen[n]) { seen[n] = 1; poses[n] = FA.withWrist(k.pose, fl); } keyframes.push({ t, pose: n }); }
const ex = H.module_(meta, k.contacts, poses, keyframes);
ex.props = [k.bench, BB.barbellProp({ plateD: 32 })];
let box = { bar: 1e9, hand: 1e9 };
const sw = BB.sweep(ex, { skip: /^(hand|thumb|forearm)_/, fixed: ['elbow_r', 'elbow_l', 'wrist_r', 'wrist_l', 'pelvis'], probe: (W) => { const c = W6.barBoxClear(W, k.bench); box = { bar: Math.min(box.bar, c.bar), hand: Math.min(box.hand, c.hand) }; } });
const W0 = L.fk(k.pose, k.contacts), trunk = L.V.angle(L.V.sub(W0.neck_c7.p, W0.pelvis.p), [0, 1, 0]);
const set = H.setKin(ex);
set('Wrist flexion/extension', 'setup', `${LOW}° flexion (bar hanging past the edge)`); set('Wrist flexion/extension', 'peak', `${-HIGH}° extension (arc ≈${LOW - HIGH}°)`);
set('Forearms on the bench', 'setup', `Kneeling, trunk ≈${Math.round(trunk)}° forward of vertical; forearms across a ${k.padY} cm bench, wrists ${PAST} cm past the edge; grip ${r1(EQ.barAt(W0, BB.GRIP).width)} cm between the handle points`);
set('Forearms on the bench', 'peak', `Forearms still (move ${sw.drift} cm); bar at least ${r1(box.bar)} cm and the hands ${r1(box.hand)} cm from the bench`);
set('Tempo', 'setup', 'Bottom 0.5 s'); set('Tempo', 'peak', '1 s up, 0.4 s squeeze, 1.7 s down, 0.4 s at the bottom');
const fails = A.failures(sw, [[sw.drift < 0.05, 'forearms move'], [box.bar > 0.3, `bar into the bench (${r1(box.bar)})`], [box.hand > -0.5, `hands into the bench (${r1(box.hand)})`], [Math.max(...k.res.slice(0, 7).map(Math.abs)) < 0.6, `pose residual ${k.res}`]]);
B8.T.finishRef(ex);
A.report('Barbell Palms Down Wrist Curl over a bench', L.write(ex), sw, { res: k.res, x: k.x, bench: k.bench, trunk: r1(trunk), box }, fails);
