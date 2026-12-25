// Decline Push-Up against Wall:
// hands on the floor a little wider than the shoulders, feet walked up a wall behind you so the balls of the feet press
// into the wall about 60 cm up (soles facing the wall, heels up), body in one straight line sloping down toward the head.
// Lower as one piece with the elbows tucked about 30-45 degrees until the chest is a hand's width above the floor, then
// press up. Bilateral. Palms planted with arm contacts, feet planted on the wall with leg contacts (constant targets).
// Built as author-decline-push-up.js (families/b4-floorpush makePushG) with the feet against a wall instead of on a bench.
const L = require('./lib');
const B = require('./families/b4-floorpush');
const F7 = require('./families/b7-22');
const B5 = require('./families/b5-cablepull');
const K = require('./families/b8-52');

const ID = 'decline-push-up-against-wall';
const meta = F7.meta({
  id: ID, name: 'Decline Push-Up against Wall', url: K.GV(7642, ID),
  aliases: ['Feet-on-wall decline push-up', 'Wall-elevated push-up', 'Feet-up wall push-up'], bodyPart: 'Chest', secondary: ['Shoulders (front)', 'Upper arms (triceps)', 'Waist (core)'],
  equipment: ['Body weight', 'Wall'], difficulty: 'Intermediate', mechanics: 'Compound (elbow extension and shoulder horizontal flexion, closed chain)', plane: 'Sagittal', side: 'bilateral', cam: 'threeQuarter',
  camPresets: { threeQuarter: { yaw: 40, pitch: 14, label: '3/4' }, side: { yaw: 0, pitch: 4, label: 'Side' } },
  muscles: { target: F7.both('pec', 'triceps', 'ant_deltoid'), synergist: F7.both('serratus'), stabilizer: ['core', ...F7.both('obliques', 'glute_max', 'quads', 'spinal_extensors')], lengthened: [] },
  notes: { pec_r: 'Main pressers; the feet-up decline shifts more of the body weight onto the hands (Wurm 2010).', pec_l: 'Main pressers; the feet-up decline shifts more of the body weight onto the hands (Wurm 2010).', ant_deltoid_r: 'The head-down angle loads the front shoulder more than a floor push-up (clinical opinion).', ant_deltoid_l: 'The head-down angle loads the front shoulder more than a floor push-up (clinical opinion).', core: 'Holds the body in one line against the sag (clinical opinion).' },
  breathing: { pattern: 'Breathe in on the way down, out as you press up.', cadence: 'About 2 s down, 1 s up' },
  rx: { sets: '3-4', reps: '6-12', tempo: '2-0-1-0', rest: '60-90 s', load: 'Bodyweight', progression: 'Walk the feet higher up the wall' },
  phases: [
    { id: 'setup', label: 'Top', end: 0.8, cue: 'Hands under the shoulders, a little wider; walk the feet up the wall until the balls of the feet press into it; body in one line.', w: 0.5 },
    { id: 'lower', label: 'Lower', end: 2.6, breath: 'inhale', cue: 'Lower the chest toward the floor as one piece, elbows about 45 degrees from the body.', w: 0.9 },
    { id: 'bottom', label: 'Bottom', end: 2.9, breath: 'hold', cue: 'Chest a hand above the floor, neck long.', w: 1 },
    { id: 'press', label: 'Press', end: 4.0, breath: 'exhale', cue: 'Push the floor away until the arms are straight.', w: 1 },
    { id: 'reset', label: 'Top', end: 5.0, cue: 'Hold the line at the top, feet pressing into the wall.', w: 0.5 },
  ],
  mistakes: [['Hips sagging toward the floor', 'Brace the core and squeeze the glutes.'], ['Elbows flared straight out', 'Keep them about 45 degrees from the body.'], ['Feet slipping down the wall', 'Press the balls of the feet firmly into the wall; wear shoes with grip.'], ['Head dropping first', 'Lead with the chest; neck long.']],
  kin: [['Elbow flexion', 'From nearly straight to about 90 degrees or more at the bottom (clinical opinion)', []], ['Elbow tuck', 'Elbows about 30-45 degrees from the body (clinical opinion)', ['kim2016']], ['Body angle', 'Body slopes down toward the head; one straight line from head to heels (clinical opinion)', ['wurm2010']], ['Hand width', 'A little wider than the shoulders (Kim 2016)', ['kim2016']], ['Tempo', 'About 2 s down and 1 s up (clinical opinion)', []]],
  safety: { cautions: ['Shoulder or wrist pain: lower the feet or use the floor push-up.', 'Walk the feet down the wall to come out of the position; do not drop.'], modify: ['Feet lower on the wall.'], regressions: ['Push-up on the floor.', 'Decline push-up with the feet on a low box.'], progressions: ['Feet higher on the wall.', 'Pike push-up against the wall.'] },
  act: F7.act2({ pec: [0.2, 0.65], triceps: [0.2, 0.6], ant_deltoid: [0.2, 0.6], serratus: [0.15, 0.45], core: [0.25, 0.4], obliques: [0.15, 0.3], glute_max: [0.15, 0.25], quads: [0.1, 0.2], spinal_extensors: [0.1, 0.2] }),
  cite: ['wurm2010', 'kim2016'],
  guides: [{ id: 'chestPath', kind: 'path', joint: 'neck_c7', from: 0.8, to: 2.6, label: 'Chest lowers toward the floor' }],
  checks: { plantedContacts: ['arm_r', 'arm_l', 'leg_r', 'leg_l'], stillJoints: [] },
});

const FOOT_H = 58;     // feet: lowest point of the foot this high up the wall
const HAND_X = 55, HAND_Z = 25, BOT_CHEST = 16, FOOT_TILT = -35;
const F = B.makePushG({ handY: 0, handZ: HAND_Z, footY: FOOT_H, ankleZ: 8, footTilt: FOOT_TILT, flarePole: [-1, 0.4, 0.45] });
const W0 = L.fk(F.topKey(HAND_X, { topElbow: 8 }).pose, F.contacts);
// wall plane just behind the backmost point of the feet (balls of the feet pressed into it)
const WALL_X = +(Math.min(B5.extreme(W0, 'foot_r', [-1, 0, 0])[0], B5.extreme(W0, 'foot_l', [-1, 0, 0])[0]) - 0.2).toFixed(1);
const WALL = { id: 'wall', kind: 'wall', center: [WALL_X - 5, 0, 0], size: [10, 200, 100] };
const props = [{ id: 'mat', kind: 'mat', center: [10, 0, 0], size: [120, 0.6, 70] }, WALL];
const ph = meta.timeline.phases, T = { hold: ph[0].end, down: ph[1].end - ph[0].end, pause: ph[2].end - ph[1].end, up: ph[3].end - ph[2].end, D: meta.timeline.duration };
const { poses, keyframes } = F.rep(HAND_X, { topElbow: 8, botChest: BOT_CHEST, T });
const H = require('./families/hips');
const ex = H.module_(meta, F.contacts, poses, keyframes);
ex.props = props;
const sw = F.sweep(ex, [{ prop: WALL, skip: /^foot_/ }]), top = F.stats(poses.top), bot = F.stats(poses.bottom);
const Wb = L.fk(poses.bottom, F.contacts), headY = B.minOf(Wb, ['head', 'hair', 'nose', 'jaw']);
const d = (v) => `≈${Math.round(v)}°`, set = H.setKin(ex);
set('Elbow flexion', 'setup', `${d(top.elbow)} (arms straight, not locked)`); set('Elbow flexion', 'peak', `${d(bot.elbow)} at the bottom (chest ${BOT_CHEST} cm, head ${Math.round(headY)} cm above the floor)`);
set('Elbow tuck', 'setup', d(top.flare)); set('Elbow tuck', 'peak', `${d(bot.flare)} at the bottom`);
set('Body angle', 'setup', `Trunk ${d(top.bodyAng)} from horizontal at the top (feet ${FOOT_H} cm up the wall)`); set('Body angle', 'peak', `${d(Math.abs(bot.bodyAng))} head-down at the bottom; trunk-to-leg bend ${bot.bend.toFixed(1)}°`);
set('Hand width', 'setup', `Wrists ${2 * HAND_Z} cm apart (shoulder joints ${Math.round(top.shW)} cm)`); set('Hand width', 'peak', 'Unchanged (hands planted)');
set('Tempo', 'setup', `Top ${T.hold} s`); set('Tempo', 'peak', `${T.down.toFixed(1)} s down, ${T.pause.toFixed(1)} s pause, ${T.up.toFixed(1)} s up, ${(T.D - T.hold - T.down - T.pause - T.up).toFixed(1)} s at the top`);
const tf = (p) => L.V.angle(L.V.sub(L.fk(p, F.contacts).neck_c7.p, L.fk(p, F.contacts).pelvis.p), [0, 1, 0]);
ex.checks.measure = { name: 'trunkFlexion', min: Math.floor(Math.min(tf(poses.top), tf(poses.bottom)) - 2), max: Math.ceil(Math.max(tf(poses.top), tf(poses.bottom)) + 2) };
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  wall ${WALL_X} top dorsi ${JSON.stringify(poses.top.ch.ankle_r)} bottom dorsi ${JSON.stringify(poses.bottom.ch.ankle_r)} sweep ${JSON.stringify(sw)} limits ${JSON.stringify(F7.limits(poses))}`);
const C = require('./families/b7-22-chair');
let wallD = 1e9; { const tl = L.R.buildTimeline(ex); for (let t = 0; t <= T.D; t += 0.05) wallD = Math.min(wallD, C.boxClear(L.R.evalPose(L.rig, tl.pose(t), F.contacts), WALL, { skip: /^foot_/ }).d); }
console.log('  wall clearance (no feet)', wallD);
const bad = [wallD < -0.5 && `body into the wall ${wallD}`, sw.arm > 0.05 && 'arm slides', sw.leg > 0.05 && 'leg slides', sw.floor < -0.5 && 'below floor', sw.prop < -0.5 && 'into the wall', ...F7.limits(poses)];
F7.gate(ID, bad);
