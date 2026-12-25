// Wrist Roller: standing tall, feet
// hip width, arms held straight out in front at shoulder height, both hands on a wrist roller handle with an overhand grip
// about shoulder width apart; a rope wound on the handle carries a small plate. Roll the handle by turning the wrists in
// turn (one wrist curls down and in while the other extends back, then swap) to wind the plate up, then unwind it the
// same way under control. The arms stay still at shoulder height. Bilateral, alternating. Both hands are solved onto the
// fixed handle with b7-31 twoGrip (grip points a constant width apart, handle axis across the body); each key turns the
// palms about the handle axis. Gear: held 'stick' with params.shape 'wrist_roller' (src/gear/b8-65-roller.js: handle,
// rope hanging straight down, plate).
const L = require('./lib');
const { V, r1, clone } = L;
const B = require('./families/b7-31');
const M = require('./families/b8-65');
const X = require('./families/b6-14');

const ID = 'wrist-roller';
// Closed hands (GYM-242 review): the handle runs through the hollow of both fists (fingers wrapped round it), not across the
// heel of the palms. The hands are solved with the handle at the fist-hollow grip point ('end' in
// build/families/dumbbell.js GRIP, [8, 4] cm along the fingers / out of the palm in the player's hand frame) and the held
// roller uses that grip type, so the player puts the handle there while the palms turn about it.
const DBF = require('./families/dumbbell');
const GRIP_HANDLE = DBF.GRIP.handle.off; DBF.GRIP.handle.off = DBF.GRIP.end.off.slice();
const meta = M.meta({
  id: ID, name: 'Wrist Roller', url: '',
  aliases: ['Wrist roller wind-up', 'Forearm roller', 'Rope wrist roller'], bodyPart: 'Forearms', secondary: ['Shoulders'],
  equipment: ['Wrist roller (handle, rope and a small weight plate)'], difficulty: 'Beginner', mechanics: 'Isolation (alternating wrist flexion and extension with isometric shoulder hold)', plane: 'Sagittal',
  laterality: 'Bilateral, alternating wrists', camera: 'threeQuarter', planted: ['leg_r', 'leg_l'], measure: 'trunkFlexion',
  muscles: { target: ['forearm_flex*', 'forearm_ext*'], synergist: ['ant_deltoid*'], stabilizer: ['lat_deltoid*', 'upper_traps*', 'core', 'serratus*'] },
  notes: { forearm_flex: 'Curl the wrist down and in to wind the rope (and control the unwind).', forearm_ext: 'Extend the wrist back to turn the handle the other way and hold the grip.', ant_deltoid: 'Holds the straight arms up at shoulder height the whole set.', lat_deltoid: 'Helps hold the arms up.', upper_traps: 'Should stay quiet: shoulders down.', core: 'Keeps the trunk upright against the weight in front.' },
  kin: [['Arm position', 'Straight arms in front at about shoulder height (clinical opinion)'], ['Grip', 'Overhand, about shoulder width (clinical opinion)'], ['Wrist motion', 'Alternating wrist flexion and extension of roughly 30-60 degrees each way (clinical opinion)'], ['Tempo', 'Steady, controlled turns; unwind slowly (clinical opinion)']],
  sources: [],
  breathing: ['Breathe steadily; do not hold the breath while the arms are up.', 'About 0.8 s per wrist turn'],
  rx: ['2-3', '1-3 full wind-ups and unwinds', 'Steady turns, slow unwind', '2 times a week', 'Heavier plate, then an underhand grip'],
  phases: [
    ['setup', 'Arms out', 0, 0.6, 'natural', 0.5, 'Stand tall, arms straight out at shoulder height, overhand grip on the handle.'],
    ['turnR', 'Right wrist turns', 0.6, 1.4, 'natural', 0.85, 'Curl the right wrist down while the left wrist extends back.'],
    ['turnL', 'Left wrist turns', 1.4, 2.2, 'natural', 0.85, 'Swap: curl the left wrist down while the right extends.'],
    ['turnR2', 'Right wrist turns', 2.2, 3.0, 'natural', 0.85, 'Keep winding; the plate climbs.'],
    ['turnL2', 'Left wrist turns', 3.0, 3.8, 'natural', 0.85, 'Arms stay still; only the wrists move.'],
    ['reset', 'Hold', 3.8, 4.4, 'natural', 0.6, 'Hold; continue until the plate reaches the handle, then unwind slowly.'],
  ],
  mistakes: [['Arms dropping', 'Keep the arms straight out at shoulder height; use a lighter plate.'], ['Moving the shoulders or swinging', 'Only the wrists turn.'], ['Letting the plate drop on the way down', 'Unwind slowly, turn by turn.'], ['Shrugging', 'Keep the shoulders down.']],
  safety: { cautions: ['Wrist or elbow pain: lighter plate or arms lower (elbows on a bench).'], regressions: ['Arms lower in front of the hips.', 'Lighter plate.'], progressions: ['Heavier plate.', 'Underhand grip.'] },
});
const base = B.F.standing({ stance: 12, knee: 5 });
const HW = 21;
// handle centre: straight-arm reach in front at about shoulder height
const ref = clone(base.pose); ref.ch.shoulder_r = { plane: 88, elev: 88, axial: 0 }; ref.ch.elbow_r = { flex: 8 }; ref.ch.wrist_r = { pron: 0, flex: 0, dev: 0 }; ref.ch.sc_r = { protract: 6, elevate: 4 };
const Wr = L.fk(ref, base.contacts), gR = B.EQ.gripPoint(Wr, 'r').p;
const C = [r1(gR[0] - 2), r1(gR[1] - 3), 0];
const D2R = Math.PI / 180;
// palm direction turned about the handle axis by a (deg; + = palm toward the body: wrist curled down and in)
const palmAt = (a) => [-Math.sin(a * D2R), -Math.cos(a * D2R), 0];
const ANG = +(process.env.ANG || 42), ARMW = +(process.env.ARMW ?? 0.1); // ARMW: keep the elbows near the middle key's bend (arms still)
const poses = {}, err = {};
let prev = null;
for (const [n, ar, al] of [['mid', 0, 0], ['A', ANG, -ANG * 0.8], ['B', -ANG * 0.8, ANG]]) {
  const p = clone(base.pose); p.ch.sc_r = { protract: 6, elevate: 4 }; p.ch.sc_l = clone(p.ch.sc_r);
  const q = B.twoGrip(p, { r: { g: V.add(C, [0, 0, HW]), axis: [0, 0, 1], palm: palmAt(ar) }, l: { g: V.add(C, [0, 0, -HW]), axis: [0, 0, 1], palm: palmAt(al) } }, { guess: prev, seeds: [[88, 85, 0, 8, 0], [80, 80, 20, 10, 20]], contacts: base.contacts, wDir: 3, extra: prev ? [(W, q) => [(q.ch.wrist_r.flex - (prev.ch.wrist_r.flex + ar)) * 0.4, (q.ch.wrist_l.flex - (prev.ch.wrist_l.flex + al)) * 0.4, (q.ch.wrist_r.pron - prev.ch.wrist_r.pron) * 0.05, (q.ch.wrist_l.pron - prev.ch.wrist_l.pron) * 0.05, (q.ch.elbow_r.flex - prev.ch.elbow_r.flex) * ARMW, (q.ch.elbow_l.flex - prev.ch.elbow_l.flex) * ARMW]] : [] });
  err[n] = q.__err; delete q.__err; delete q.__cost; poses[n] = q; if (!prev) prev = q;
}
B.unwrapKeys(poses, ['mid', 'A', 'B']);
const keyframes = M.kfs([[0, 'mid'], [0.6, 'mid'], [1.0, 'A'], [1.4, 'mid'], [1.8, 'B'], [2.2, 'mid'], [2.6, 'A'], [3.0, 'mid'], [3.4, 'B'], [3.8, 'mid'], [4.4, 'mid']]);
const ex = B.H.module_(meta, base.contacts, poses, keyframes);
const roller = { id: 'wristRoller', kind: 'stick', size: [46, 3.6, 3.6], attach: { joint: 'wrist_r', with: 'wrist_l', grip: 'end' }, params: { shape: 'wrist_roller', length: 46, d: 3.6, rope: 70, plateD: 25, plateT: 3, hang: false } };
// The rope winds onto the handle as the wrists turn (GYM-242 review): the handle turns with whichever palm is rolling toward
// the body, so the wound length is the handle radius (plus half the rope) times the summed turn of the rolling hand. The
// plate climbs through the four turns and is let back down over the last phase so the clip loops. Drawn by the moving prop
// 'wrist_roller_rope' in src/gear/b8-65-roller.js (rope from the grip midpoint, shorter by the wound length).
const WIND_R = 3.6 / 2 + 0.4, tlw = L.R.buildTimeline(ex), DW = ex.timeline.duration, T_DOWN = 3.8;
const palmAng = (W, s) => { const p = L.Q.rot(W[`wrist_${s}`].q, [1, 0, 0]); return Math.atan2(-p[0], -p[1]); };
const wind = []; let wound = 0, last = null;
for (let i = 0; i <= Math.round(DW * 20); i++) {
  const t = Math.min(DW, i / 20), W = L.R.evalPose(L.rig, tlw.pose(t), base.contacts), a = { r: palmAng(W, 'r'), l: palmAng(W, 'l') };
  if (last && t <= T_DOWN) wound += WIND_R * Math.max(0, L.wrap((a.r - last.r) / D2R) * D2R, L.wrap((a.l - last.l) / D2R) * D2R);
  last = a; wind.push([+t.toFixed(2), r1(t <= T_DOWN ? wound : wound * (1 - (t - T_DOWN) / (DW - T_DOWN)))]);
}
const WOUND = Math.max(...wind.map((w) => w[1]));
const rope = { id: 'rollerRope', kind: 'plate', center: [0, 0, 0], size: [25, 25, 25], params: { shape: 'wrist_roller_rope', grip: 'end', rope: 70, plateD: 25, plateT: 3, wind } };
ex.props = [roller, rope];
X.fitMeasure(ex, 'trunkFlexion');
const Wm = L.fk(poses.mid, base.contacts), Wa = L.fk(poses.A, base.contacts);
const set = B.H.setKin(ex);
set('Arm position', 'setup', `Handle ${r1(C[0])} cm in front of the pelvis, ${r1(C[1])} cm high (shoulders ${r1(Wm.shoulder_r.p[1])} cm); elbows ≈${Math.round(poses.mid.ch.elbow_r.flex)}°`); set('Arm position', 'peak', 'Unchanged');
set('Grip', 'setup', `Overhand, ${2 * HW} cm between the grip points`); set('Grip', 'peak', 'Unchanged (hands stay on the handle)');
set('Wrist motion', 'setup', `Wrists ${poses.mid.ch.wrist_r.flex}° (neutral)`); set('Wrist motion', 'peak', `Right wrist ${poses.A.ch.wrist_r.flex}° while the left is ${poses.A.ch.wrist_l.flex}°, then swapped`);
set('Tempo', 'setup', 'Arms out 0.6 s'); set('Tempo', 'peak', `0.8 s per wrist turn, four turns per loop; the plate climbs ${r1(WOUND)} cm`);
// plate below the handle: clear of the floor and in front of the legs
const plateLow = C[1] - 70 - 2 - 25;
B.finish2(ID, ex, { geom: (W) => { const b = B.EQ.barAt(W, 'handle'); return { caps: [[V.sub(b.c, V.scale(b.ax, 23)), V.add(b.c, V.scale(b.ax, 23)), 1.8, 'handle'], [b.c, V.sub(b.c, [0, 70, 0]), 0.4, 'rope']], discs: [] }; }, log: { err, wound: r1(WOUND), ch: Object.fromEntries(Object.entries(poses).map(([k, q]) => [k, [q.ch.shoulder_r, q.ch.elbow_r.flex, q.ch.wrist_r]])), C, plateLow: r1(plateLow), wrist: [poses.A.ch.wrist_r.flex, poses.A.ch.wrist_l.flex] } });
if (plateLow < 5) { console.error('FAIL: plate too low'); process.exitCode = 1; }
DBF.GRIP.handle.off = GRIP_HANDLE;
