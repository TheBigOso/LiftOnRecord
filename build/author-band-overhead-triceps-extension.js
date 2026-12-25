// Band overhead triceps extension: standing tall, feet hip
// width, knees soft (planted leg contacts), back to a rack. The band is looped low round the rack upright directly behind
// the athlete and runs up behind the back to both hands, held together behind the head (two strands from one anchor). The
// upper arms stay still beside the head, elbows pointing up; the elbows bend to lower the hands behind the head, then
// straighten overhead. The two-hand version of author-band-overhead-single-arm-triceps-extension.js (same arm solve:
// constant upper-arm direction, the hand kept at one width); right arm solved, left mirrored. Bilateral.
const L = require('./lib');
const { R, V, r1, clone } = L;
const H = require('./families/hips');
const T = require('./families/b3-triceps');
const B5 = require('./families/b5-bandpush');
const EQ = require('./families/equip');
const K = require('./families/b7-08');
const { both } = require('./families/gear-g3attach');

const m = K.meta({
  id: 'band-overhead-triceps-extension', name: 'Band overhead triceps extension', url: '',
  aliases: ['Band overhead extension (two hands)', 'Standing band French press', 'Resistance band overhead triceps extension'], bodyPart: 'Upper Arms (triceps)', secondary: ['Shoulders', 'Core'],
  equipment: ['Resistance band', 'Rack (low band anchor behind)'], mechanics: 'Isolation (elbow extension)', plane: 'Sagittal', side: 'bilateral', cam: 'side',
  muscles: { target: both('triceps'), synergist: [], stabilizer: [...both('ant_deltoid', 'lat_deltoid', 'serratus', 'upper_traps', 'forearm_flexors'), 'core'], lengthened: both('lats') },
  notes: { triceps_r: 'Extends the elbow; the overhead position trains the long head at long length (Maeo 2023, overhead2022).', ant_deltoid_r: 'Holds the upper arm up beside the head (clinical opinion).', serratus_r: 'Holds the shoulder blade rotated up (clinical opinion).', core: 'Keeps the ribs down so the low back does not arch (clinical opinion).', lats_r: 'Stretched with the arms overhead (clinical opinion).' },
  breathing: { pattern: 'Breathe in as the hands lower behind the head, breathe out as the arms straighten.', cadence: 'About 2 s down, 0.3 s pause, 1.4 s up' },
  rx: { reps: '10-15', tempo: '2-0-1-1', progression: 'Stronger band, or step farther from the rack' },
  ph: [['Arms overhead', 0.6, 'Back to the rack, band looped low behind; hands together overhead, arms straight.'], ['Lower', 2.3, 'Breathe in and bend the elbows, letting the band draw the hands down behind the head.', 'inhale'], ['Pause', 0.3, 'Pause with the hands behind the head, elbows pointing up.'], ['Extend', 1.4, 'Breathe out and straighten the arms overhead; the upper arms stay still.', 'exhale'], ['Reset', 0.6, 'Arms straight, not locked; repeat.']],
  mistakes: [['Elbows flaring wide', 'Keep the elbows pointing up, close to the head.'], ['Arching the low back', 'Brace and keep the ribs down.'], ['Upper arms moving', 'Only the forearms move.']],
  kin: [['Elbow flexion', 'From near straight to about 110 degrees (overhead extension trains the long head at length; overhead2022)', ['overhead2022']], ['Shoulder elevation (upper arm)', 'Upper arms beside the head, held (clinical opinion)', []], ['Band', 'Looped low behind; elastic resistance (Andersen 2010)', ['andersen2010']], ['Trunk', 'Tall, ribs down (clinical opinion)', []], ['Tempo', 'Slow lowering (clinical opinion)', []]],
  safety: { modify: ['Shoulder or elbow discomfort overhead: one arm at a time, or a pushdown instead.'], regressions: ['Band overhead single arm triceps extension.', 'Band triceps pushdown.'], progressions: ['Stronger band.', 'Slower lowering (3 s).'] },
  act: { triceps_r: [0.2, 0.85], triceps_l: [0.2, 0.85], ant_deltoid_r: [0.3, 0.4], ant_deltoid_l: [0.3, 0.4], lat_deltoid_r: [0.2, 0.3], lat_deltoid_l: [0.2, 0.3], serratus_r: [0.2, 0.3], serratus_l: [0.2, 0.3], upper_traps_r: [0.2, 0.3], upper_traps_l: [0.2, 0.3], forearm_flexors_r: [0.25, 0.35], forearm_flexors_l: [0.25, 0.35], core: [0.2, 0.3], lats_r: [0.1, 0.12], lats_l: [0.1, 0.12] },
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.6, to: 2.9, label: 'Hands lower behind the head' }],
  checks: { plantedContacts: ['leg_r', 'leg_l'] },
});

const ENV = (k, d) => +(process.env[k] ?? d);
const TOP_FLEX = 6, BOT_FLEX = ENV('BOT_FLEX', 108), ZW = ENV('ZW', 6), UA_FWD = ENV('UA_FWD', -0.08);
const STANCE = 12, RACK_X = ENV('RACK_X', -60), ANCHOR_Y = ENV('ANCHOR_Y', 40);
const st = require('./families/b3-shoulders').standing({ stance: STANCE, knee: 6 }), contacts = st.contacts;
const base = clone(st.pose);
Object.assign(base.ch, { sc_r: { protract: 0, elevate: 8 }, sc_l: { protract: 0, elevate: 8 }, neck_c7: { rot: 0, flex: 6 }, head_c1: { rot: 0, flex: 4 } });
const Wb = L.fk(base, contacts), Sh = Wb.shoulder_r.p;
const uaZ = (ZW + 3 - Sh[2]) / L.reach(TOP_FLEX), uaDir = V.norm([UA_FWD, Math.sqrt(1 - UA_FWD ** 2 - uaZ ** 2), uaZ]);
const ua = T.upperArm(base, 'r', uaDir, [-1, 0, 0], [[90, 160, 0], [90, 170, 90], [90, 170, -90], [0, 170, 0]]);
base.ch.shoulder_r = ua.ch;
function armAt(flex) {
  const q = clone(base); q.ch.elbow_r = { flex: r1(flex) };
  const set = (x) => { const p = clone(q); p.ch.shoulder_r = { plane: x[0], elev: x[1], axial: x[2] }; return p; };
  const res = (x) => { const W = L.fk(set(x), contacts); return [...V.sub(V.norm(V.sub(W.elbow_r.p, W.shoulder_r.p)), uaDir).map((v) => v * 40), (W.wrist_r.p[2] - ZW) * 2, Math.max(0, W.wrist_r.p[0] - W.elbow_r.p[0]) * 2]; };
  const x = R.solveLM([ua.ch.plane, ua.ch.elev, ua.ch.axial], res, { iters: 400 }).x.map(r1); if (x[1] < 0) x[1] = r1(x[1] + 360);
  const p = set(x), W = L.fk(p, contacts), fa = V.norm(V.sub(W.wrist_r.p, W.elbow_r.p));
  const w = T.wristTo(p, 'r', fa, V.norm(V.sub([0, 0, -1], V.scale(fa, V.dot([0, 0, -1], fa)))));
  p.ch.wrist_r = { pron: w.pron, flex: w.flex, dev: w.dev };
  for (const j of ['shoulder', 'elbow', 'wrist', 'sc']) p.ch[`${j}_l`] = clone(p.ch[`${j}_r`]);
  return p;
}
const fl = (u) => TOP_FLEX + (BOT_FLEX - TOP_FLEX) * u;
const poses = { top: armAt(TOP_FLEX), d1: armAt(fl(0.25)), d2: armAt(fl(0.5)), d3: armAt(fl(0.75)), bottom: armAt(BOT_FLEX), bottomHold: armAt(BOT_FLEX - 1.5), u1: armAt(fl(0.75)), u2: armAt(fl(0.5)), u3: armAt(fl(0.25)) };
const keyframes = [{ t: 0, pose: 'top' }, { t: 0.6, pose: 'top' }, { t: 1.3, pose: 'd1' }, { t: 1.8, pose: 'd2' }, { t: 2.3, pose: 'd3' }, { t: 2.9, pose: 'bottom' }, { t: 3.05, pose: 'bottomHold' }, { t: 3.2, pose: 'bottom' }, { t: 3.55, pose: 'u1' }, { t: 3.9, pose: 'u2' }, { t: 4.25, pose: 'u3' }, { t: 4.6, pose: 'top' }, { t: 5.2, pose: 'top' }];
const ex = H.module_(m, contacts, poses, keyframes);
const rk = EQ.rack({ x: RACK_X, z: -60, width: 120, hookY: 140 });
const anchor = [RACK_X, ANCHOR_Y, 0];
ex.props = [rk.prop, B5.bandTwoHand({ anchor, color: B5.COLOR.light })];
const HEAD = /^(head|hair|ear_[rl]|jaw|nose|neck|brow_[rl]|eye_[rl])$/;
const pr = { head: 1e9, uaDev: 0, hands: 1e9 };
const rep = B5.scanBands(ex, { planted: ['leg_r', 'leg_l'], skip: /^(hand|thumb|forearm)_/, probe: (W, pz, t) => {
  for (const s of ['r', 'l']) { const h = T.dumbbellBody(W, s, 'handle', HEAD, { length: 13, diameter: 4 }); if (h.d < pr.head) { pr.head = h.d; pr.headId = h.id; pr.headAt = +t.toFixed(2); } }
  pr.uaDev = Math.max(pr.uaDev, V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), uaDir));
  pr.hands = Math.min(pr.hands, W.wrist_r.p[2] - W.wrist_l.p[2]);
} });
B5.gateBands(m.exercise.id, rep);
if (pr.head < 0.5) { console.error('FAIL: hands into the head'); process.exitCode = 1; }
if (pr.hands < 6) { console.error('FAIL: wrists into each other'); process.exitCode = 1; }
const Wt = L.fk(poses.top, contacts), Wbt = L.fk(poses.bottom, contacts);
const elevOf = (W) => V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), V.sub(W.pelvis.p, W.neck_c7.p));
const set = H.setKin(ex);
set('Elbow flexion', 'setup', `${K.d0(T.elbowOf(Wt, 'r'))} (straight, not locked)`); set('Elbow flexion', 'peak', `${K.d0(T.elbowOf(Wbt, 'r'))} at the bottom`);
set('Shoulder elevation (upper arm)', 'setup', `${K.d0(elevOf(Wt))} from the trunk line`); set('Shoulder elevation (upper arm)', 'peak', `Unchanged (drifts at most ${pr.uaDev.toFixed(1)}°)`);
set('Band', 'setup', `Looped round the rack upright ${-RACK_X} cm behind, ${ANCHOR_Y} cm up; strands ${rep.bandLen[0]} cm with the hands behind the head`); set('Band', 'peak', `Strands ${rep.bandLen[1]} cm with the arms straight; at least ${r1(rep.band.d)} cm from the body, hands ${r1(pr.head)} cm from the head`);
set('Trunk', 'setup', `Standing tall, feet ${2 * STANCE} cm apart`); set('Trunk', 'peak', 'Unchanged');
set('Tempo', 'setup', 'Top 0.6 s'); set('Tempo', 'peak', '2.3 s down, 0.3 s pause, 1.4 s up, 0.6 s at the top');
console.log(`Band Overhead Triceps Extension: wrote ${K.finish(ex, rep)}\n  shoulder ${JSON.stringify(ua.ch)}\n  band ${JSON.stringify(rep.band)} len ${rep.bandLen}\n  ${JSON.stringify(pr)}`);
