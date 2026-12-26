// Drop Push Up: a plyometric
// push-up off two low boxes. High plank with the hands on two 10 cm boxes set wide; lift the hands off and drop them to
// the floor between the boxes (about shoulder width), absorb the landing into a push-up, then press explosively so the
// hands leave the floor and land back on the boxes; settle. The feet stay planted. Built from author-plyo-push-up.js
// (b4-floorpush makePushG solver, released FK arms in flight): one family with the hands on the boxes and one with the
// hands on the floor share the same feet. Bilateral.
const L = require('./lib');
const { r1, clone } = L;
const B = require('./families/b4-floorpush');
const H = require('./families/hips');
const { derive } = require('./families/b8-60');
const BOXH = 10, BOXW = 14, ZB = 36, ZF = 22, HAND_X = 46, BOT_CHEST = 12;
const meta = derive('plyo-push-up', {
  id: 'drop-push-up', name: 'Drop Push Up', url: '',
  aliases: ['Box drop push-up', 'Depth push-up', 'Plyometric drop push-up', 'Shock push-up'],
  equipment: ['Two low boxes or plates (about 10 cm)', 'Body weight'], difficulty: 'Advanced',
  cues: [['setup', 'High plank with the hands on two low boxes set wide, body straight.'], ['drop', 'Lift the hands and drop them to the floor between the boxes.'], ['absorb', 'Land softly with bent elbows and sink into a push-up.'], ['explode', 'Press explosively so the hands leave the floor.'], ['flight', 'Bring the hands out and up onto the boxes.'], ['land', 'Land softly on the boxes, elbows giving a little.'], ['reset', 'Reset the plank before the next rep.']],
  mistakes: [['Landing with locked elbows', 'Let the elbows bend as the hands touch down.'], ['Hips sagging on the landing', 'Brace the trunk and keep the body rigid.'], ['Boxes too high or too close', 'Start low and wide enough that the hands clear the box edges.'], ['Rushing into the next rep', 'Reset the plank between reps.']],
}, (m) => {
  const P = [['setup', 'Plank on boxes', 0, 0.7], ['drop', 'Drop', 0.7, 1.05], ['absorb', 'Absorb', 1.05, 1.9, 'inhale'], ['explode', 'Explode', 1.9, 2.25, 'exhale'], ['flight', 'Hands up', 2.25, 2.55], ['land', 'Land', 2.55, 3.1], ['reset', 'Reset', 3.1, 3.9]];
  const cueOf = (id) => m.exercise.cues.find((c) => c.phase === id).id;
  m.timeline.phases = P.map(([id, label, start, end, breath]) => ({ id, label, start, end, breath: breath || 'natural', cue: cueOf(id) }));
  m.timeline.duration = 3.9;
  const curve = (lo, hi) => [[0, lo], [0.7, lo], [1.05, hi * 0.7], [1.6, hi * 0.85], [1.9, hi * 0.9], [2.25, hi], [2.55, lo * 1.5], [3.1, hi * 0.6], [3.9, lo]].map(([t, v]) => [t, +Math.min(1, v).toFixed(2)]);
  for (const k of Object.keys(m.activation)) { const a = m.activation[k], lo = a[0][1], hi = Math.max(...a.map((v) => v[1])); m.activation[k] = curve(lo, hi); }
  const hk = m.exercise.kinematics.find((x) => x.measure === 'Hand width'); if (hk) hk.norm = 'Wide on the boxes, about shoulder width on the floor between them (clinical opinion)';
  const fk = m.exercise.kinematics.find((x) => x.measure.startsWith('Hand clearance')); if (fk) fk.norm = 'Hands clear the box edges on the way down and up (clinical opinion)';
});
const opts = { ankleZ: 8, footTilt: -8, flarePole: [-1, 0.4, 0.45] };
const FB = B.makePushG(Object.assign({ handY: BOXH, handZ: ZB }, opts)), FF = B.makePushG(Object.assign({ handY: 0, handZ: ZF }, opts));
const topB = FB.topKey(HAND_X, { topElbow: 8 }).pose, topF = FF.topKey(HAND_X, { topElbow: 8 }).pose;
const cTopB = FB.chestMinY(L.fk(topB, FB.contacts)), cTopF = FF.chestMinY(L.fk(topF, FF.contacts));
const atF = (c, u) => FF.key(HAND_X, { chestY: c, u }).pose, atB = (c, u) => FB.key(HAND_X, { chestY: c, u }).pose;
const poses = { topB, topF }, keyframes = [];
const add = (t, name, pose) => { if (pose) poses[name] = pose; keyframes.push({ t: +t.toFixed(3), pose: name }); };
add(0, 'topB'); add(0.7, 'topB');
// drop: hands lift off the boxes (released FK arms), travel in and down, land on the floor
add(0.8, 'offB', FB.freeArms(atB(cTopB + 1, 0.05), HAND_X, 4));
add(0.93, 'midDown', FF.freeArms(atF(cTopF + 4, 0.05), HAND_X, 9));
add(1.0, 'preF', FF.freeArms(atF(cTopF + 1, 0.1), HAND_X, 1.5));
add(1.05, 'landF', atF(cTopF - 1, 0.18));
add(1.35, 'abs1', atF(cTopF + (BOT_CHEST - cTopF) * 0.5, 0.5));
add(1.6, 'bottom', atF(BOT_CHEST, 1)); add(1.9, 'bottom');
add(2.05, 'push1', atF(BOT_CHEST + (cTopF - BOT_CHEST) * 0.45, 0.5));
add(2.25, 'takeoff', clone(topF));
add(2.33, 'upF', FF.freeArms(atF(cTopF + 4, 0), HAND_X, 6));
add(2.45, 'midUp', FB.freeArms(atB(cTopB + 5, 0), HAND_X, 8));
add(2.55, 'preB', FB.freeArms(atB(cTopB + 1, 0.05), HAND_X, 1.5));
add(2.6, 'landB', atB(cTopB - 1.5, 0.2));
add(2.85, 'absB', atB(cTopB - 4, 0.35));
add(3.1, 'topB'); add(3.9, 'topB');
const ex = H.module_(meta, FB.contacts, poses, keyframes);
const boxes = [1, -1].map((sg, i) => ({ id: `box_${i ? 'l' : 'r'}`, kind: 'box', center: [HAND_X - 4, 0, sg * ZB], size: [24, BOXH, BOXW] }));
ex.props = boxes;
// sweep both families' feet / hands: FB's sweep checks the feet (shared) and planted hands against their own targets
const sw = FB.sweep(ex, boxes.map((b) => ({ prop: b, skip: /^(hand|thumb)_/ })), 1200);
const st = FB.stats(topB), sb = FF.stats(poses.bottom);
const set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
set('Elbow flexion', 'setup', `${d(st.elbow)} at the top on the boxes`); set('Elbow flexion', 'peak', `${d(sb.elbow)} at the bottom of the absorbed push-up (chest ${BOT_CHEST} cm above the floor)`);
set('Hand clearance', 'setup', `Palms on the ${BOXH} cm boxes`); set('Hand clearance', 'peak', `Hands travel ${ZB - ZF} cm in and ${BOXH} cm down to the floor and back, lifted up to 9 cm in flight`);
set('Body line', 'setup', `Trunk ${d(st.bodyAng)} above horizontal; bend ${st.bend.toFixed(1)}°`); set('Body line', 'peak', 'Rigid through the drop and the flight (pivoting on the toes)');
set('Force', 'setup', '–'); set('Force', 'peak', 'Not modelled (kinematics only)');
set('Hand width', 'setup', `Wrists ${2 * ZB} cm apart on the boxes`); set('Hand width', 'peak', `${2 * ZF} cm apart on the floor (shoulder joints ${Math.round(st.shW)} cm)`);
set('Tempo', 'setup', 'Top 0.7 s'); set('Tempo', 'peak', '0.35 s drop, 0.85 s absorb into the push-up, 0.35 s explode, 0.3 s flight, landing and 0.8 s reset');
const pk = Math.max(...Object.values(poses).map((p) => { const W = L.fk(p, FB.contacts); return L.V.angle(L.V.sub(W.neck_c7.p, W.pelvis.p), [0, 1, 0]); }));
ex.checks.measure = { name: 'trunkFlexion', min: Math.floor(pk - 8), max: Math.ceil(pk + 4) };
// planted-hand slide over the loop against each key's own target
let slide = 0; { const tl = L.R.buildTimeline(ex); for (let i = 0; i <= 780; i++) { const pz = tl.pose((i / 780) * 3.9), W = L.R.evalPose(L.rig, pz, ex.contacts); for (const s of ['r', 'l']) { const k = pz.ik[`arm_${s}`]; if ((k.weight ?? 1) >= 0.999) slide = Math.max(slide, L.V.len(L.V.sub(W[`wrist_${s}`].p, k.target))); } } }
console.log(`Drop Push Up: wrote ${L.write(ex)}\n  sweep ${JSON.stringify(sw)} handSlide ${r1(slide)} cTop box ${r1(cTopB)} floor ${r1(cTopF)}`);
if (slide > 0.05 || sw.leg > 0.05) { console.error('FAIL drop-push-up: planted contact slides'); process.exitCode = 1; }
if (sw.floor < -0.5) { console.error('FAIL drop-push-up: below the floor'); process.exitCode = 1; }
if (sw.prop < -0.5) { console.error(`FAIL drop-push-up: body into a box ${JSON.stringify(sw.propAt)}`); process.exitCode = 1; }
