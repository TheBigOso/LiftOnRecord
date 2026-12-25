// Standing Isometric Shoulder Internal Rotation against Wall:
// standing tall beside a door frame (or the end of a wall), feet hip width (planted leg
// contacts). The right elbow is bent 90 degrees and tucked at the side, the forearm points straight ahead and the palm rests
// flat against the wall face on its inner side. The hand presses inward into the wall (internal rotation) without moving,
// holds for about 5 s, relaxes, and the arm lowers. Authored on the right (the player mirrors it). The arm is FK (b7-25.js
// solver: elbow at the side, wrist ahead, palm facing the midline); the wall face is placed on the palm's inner surface.
const L = require('./lib');
const { V, r1, clone } = L;
const S = require('./families/b7-25');

const ID = 'standing-isometric-shoulder-internal-rotation-against-wall';
const meta = S.spec({
  id: ID, name: 'Standing Isometric Shoulder Internal Rotation against Wall', url: '',
  aliases: ['Isometric internal rotation', 'Wall press internal rotation hold', 'Door frame internal rotation isometric'], secondary: ['Shoulders'], plane: 'Transverse',
  laterality: 'Unilateral', side: 'right', equipment: ['Body weight', 'Wall'], camera: 'rightBack', cameraOver: { rightBack: { yaw: -25, pitch: 12, label: 'Right side' } },
  mechanics: 'Isolation (isometric shoulder internal rotation)',
  muscles: { target: ['pec_r', 'lats_r'], synergist: ['ant_deltoid_r'], stabilizer: ['infraspinatus_r', 'core'] },
  notes: { pec_r: 'Strong internal rotator: works hard in the press (the subscapularis, the main deep internal rotator, is not drawn on this rig).', lats_r: 'Helps rotate the arm inward (with the teres major).', ant_deltoid_r: 'Assists internal rotation.', infraspinatus_r: 'Rotator cuff: keeps the ball centred in the socket against the press.', core: 'Keeps the trunk from turning.' },
  breathing: ['Breathe normally through the hold; do not hold your breath.', '5 s hold'],
  rx: ['2-3', '5-10 holds of 5 s', 'Build up the press over 1 s, hold 5 s, ease off over 1 s', 'Daily in rehab', 'Longer holds or a stronger press, then band internal rotation'],
  phases: [
    ['setup', 'Stand beside the wall', 0, 0.6, 'natural', 0.1, 'Stand beside the end of a wall, right elbow at your side.'],
    ['place', 'Hand on the wall', 0.6, 1.6, 'natural', 0.2, 'Bend the elbow 90 degrees, forearm forward, palm flat on the wall on its inner side.'],
    ['press', 'Press and hold', 1.6, 6.6, 'natural', 0.85, 'Press the palm into the wall as if turning the forearm toward your belly; nothing moves. Hold.'],
    ['relax', 'Ease off', 6.6, 7.4, 'natural', 0.25, 'Ease the pressure off slowly.'],
    ['lower', 'Lower the arm', 7.4, 8.4, 'natural', 0.1, 'Lower the arm and reset.'],
  ],
  mistakes: [['Elbow drifting away from the side', 'Keep a small gap but hold the elbow at your side.'], ['Turning the trunk', 'Keep the chest facing forward.'], ['Shrugging', 'Keep the shoulder down.'], ['Holding the breath', 'Breathe through the hold.']],
  kin: [['Elbow position', 'Elbow at the side, bent 90 degrees (clinical opinion)'], ['Hold', 'Isometric, about 5 s (clinical opinion)']],
  safety: { cautions: ['After shoulder surgery or injury, follow your clinician\'s limits for pressure and range.', 'The press should be pain-free.'], modify: ['Press lighter (about half effort).'], regressions: ['Lighter press, shorter holds.'], progressions: ['Band internal rotation.', 'Cable internal rotation.'] },
  guides: [],
});

const { base, contacts } = S.standBase();
const W0 = L.fk(base, contacts), Sh = W0.shoulder_r.p;
const E = [Sh[0] + 1, Sh[1] - 24, Sh[2] + 3.5], WR = V.add(E, [25.5, 1, -3]);
const hang = { sc: { protract: 0, elevate: 0 }, r: { at: W0.wrist_r.p, fing: [0.05, -1, 0.05], palm: [0, 0, -1], wF: 0.5, wN: 0.5 }, l: 'mirror' };
const mid = { sc: { protract: 0, elevate: 0 }, r: { at: V.add(E, [16, -18, 4]), elbow: E, wE: 1, fing: V.norm([1, -0.9, -0.1]), palm: [0, 0, -1] }, l: 'mirror' };
const place = { sc: { protract: 1, elevate: 0 }, r: { at: WR, elbow: E, wE: 1, fing: V.norm([1, 0, -0.12]), palm: [0, 0, -1], wF: 2, wN: 3 }, l: 'mirror' };
const pre = { sc: place.sc, r: Object.assign({}, place.r, { at: V.add(WR, [-1, -1, 3]), elbow: V.add(E, [0, 0, 1]) }), l: 'mirror' };
const keys = { hang, mid, pre, place };
const { poses, errs } = S.solveKeys(base, keys, contacts);
// the left arm stays relaxed at the side throughout
const relaxL = (p) => { for (const j of ['shoulder', 'elbow', 'wrist']) p.ch[`${j}_l`] = clone(poses.hang.ch[`${j}_r`]); p.ch.sc_l = clone(poses.hang.ch.sc_r); return p; };
Object.values(poses).forEach(relaxL);
poses.press = clone(poses.place); poses.press.ch.spine_t6 = Object.assign({}, poses.press.ch.spine_t6, { rot: -0.6 });     // a hint of bracing against the press
const Wp = L.fk(poses.place, contacts), zWall = r1(S.handMinZ(Wp) - 0.1), x0 = r1(Wp.elbow_r.p[0] + 12);
const wall = { id: 'wall', kind: 'wall', center: [r1(Wp.wrist_r.p[0] + 8), 0, r1(zWall - 4)], size: [12, 200, 8] };   // the end of a wall / door frame at the palm
const P = meta.timeline.phases.map((p) => p.end), D = meta.timeline.duration;
const frames = [[0, 'hang'], [P[0], 'hang'], [(P[0] + P[1]) / 2, 'mid'], [P[1] - 0.3, 'pre'], [P[1], 'place'], [P[1] + 1, 'press'], [P[2] - 0.5, 'press'], [P[3], 'place'], [P[3] + 0.3, 'pre'], [P[3] + 0.6, 'mid'], [P[4], 'hang'], [D, 'hang']];
const fr = frames.filter((f, i) => i === 0 || f[0] > frames[i - 1][0] + 1e-3);
let pen = 99;
const { ex, sw, clr } = S.standingModule(meta, contacts, poses, S.kf(fr), { props: [wall], sides: ['r'], probe: (W) => { if (W.wrist_r.p[0] > wall.center[0] - 8) pen = Math.min(pen, S.handMinZ(W) - zWall); } });
const set = require('./families/hips').setKin(ex);
set('Elbow position', 'setup', `Elbow ${r1(Wp.elbow_r.p[2] - Wp.shoulder_r.p[2])} cm out from under the shoulder, ≈${Math.round(L.R.measures(Wp).elbowR)}° bent`); set('Elbow position', 'peak', 'Unchanged through the hold');
set('Hold', 'setup', `Palm on the wall face (${r1(zWall)} cm from the midline)`); set('Hold', 'peak', `${r1(P[2] - P[1])} s press, no movement`);
S.finish(ex, ID, sw, clr, `errs ${JSON.stringify(errs)} wallPen ${pen.toFixed(2)} wall ${JSON.stringify(wall)}`);
if (pen < -0.6) { console.error('FAIL: hand passes into the wall'); process.exitCode = 1; }
