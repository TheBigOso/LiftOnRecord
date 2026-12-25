// Medicine Ball Scoop Toss:
// standing with the feet wider than the hips (planted), a medicine ball held in both hands at the chest. Squat down and
// hinge, lowering the ball between the knees; then drive explosively through the legs and hips and scoop the ball up and
// forward, arms long, finishing tall with the ball released high in front overhead. The ball is drawn staying in the
// hands at the release (no free flight), then brought back to the chest for the next rep. Built on
// author-medicine-ball-overhead-slam.js: planted feet, body keys mixed along the path, arms solved onto the ball each
// key (gear-g3attach armsOnBall). Bilateral.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const G = require('./families/gear-g3attach');
const B4 = require('./families/b4-calvesglutes');
const F = require('./families/b7-17');
const ID = 'medicine-ball-scoop-toss', ENV = (k, d) => +(process.env[k] ?? d);

const meta = F.meta({
  id: ID, name: 'Medicine Ball Scoop Toss', url: '', refTitle: 'Medicine Ball Scoop Toss',
  aliases: ['Med ball scoop throw', 'Underhand medicine ball toss', 'Squat scoop throw'], bodyPart: 'Waist (core) and hips', secondary: ['Thighs', 'Shoulders', 'Lower back'], equipment: ['Medicine ball'],
  mechanics: 'Compound (power: triple extension with an underhand throw)', plane: 'Sagittal', side: 'bilateral', cam: 'side', difficulty: 'Intermediate',
  muscles: { target: ['glute_max*', 'core', 'spinal_extensors*'], synergist: ['quads*', 'hamstrings*', 'ant_deltoid*', 'calves*'], stabilizer: ['obliques*', 'upper_traps*', 'forearm_flexors*', 'adductors*'] },
  notes: { glute_max: 'Drives the hips forward to launch the ball (clinical opinion).', core: 'Transfers the leg drive into the arms (Oliva-Lozano 2020).', spinal_extensors: 'Extend the trunk from the hinge.', quads: 'Extend the knees out of the squat.', hamstrings: 'Help extend the hips.', ant_deltoid: 'Swings the straight arms up.', calves: 'Finish the drive through the feet.', obliques: 'Steady the trunk.', upper_traps: 'Help lift the arms at the finish.', forearm_flexors: 'Grip the ball.', adductors: 'Help extend the hips from the wide squat.' },
  breathing: ['Breathe in as you squat down, breathe out hard as you scoop and toss.', 'About 1.1 s down, 0.6 s scoop, 1 s back to the chest'],
  rx: { sets: '3-5', reps: '5-8', tempo: 'Controlled down, explosive up', progression: 'Heavier ball or higher throw' },
  phases: [
    { id: 'setup', label: 'Ball at the chest', end: 0.6, cue: 'Stand with the feet wider than the hips, ball at the chest.', w: 0.12 },
    { id: 'load', label: 'Squat and lower the ball', end: 1.7, breath: 'inhale', cue: 'Squat and hinge, lowering the ball between the knees with long arms and a flat back.', w: 0.45 },
    { id: 'scoop', label: 'Scoop and toss', end: 2.3, breath: 'exhale', cue: 'Drive through the legs and hips and scoop the ball up and forward with long arms.', w: 1 },
    { id: 'finish', label: 'Release high', end: 2.7, cue: 'Finish tall with the arms up in front; release the ball high.', w: 0.6 },
    { id: 'reset', label: 'Ball back to the chest', end: 3.7, cue: 'Bring the ball back to the chest and reset.', w: 0.12 },
  ],
  mistakes: [['Lifting with the arms', 'Drive with the legs and hips; the arms swing.'], ['Rounding the back in the squat', 'Chest up, flat back, ball between the knees.'], ['Throwing too early', 'Let the hips finish before the arms release.'], ['Knees caving in', 'Push the knees out over the toes.']],
  kin: [['Squat depth', 'Hips back and down, ball between the knees (clinical opinion)', []], ['Hip extension', 'Full hip and knee extension at the release (clinical opinion)', []], ['Trunk', 'Hinged forward in the load, tall at the release (Oliva-Lozano 2020)', ['oliva2020']], ['Ball', 'Held between the hands; drawn without free flight', []], ['Tempo', 'Controlled down, explosive up (clinical opinion)', []]],
  safety: { cautions: ['Clear the area in front and above; throw against a wall or into open space.', 'Low-back pain: lighter ball, smaller hinge (clinical opinion).'], modify: ['Throw to a partner or a wall.'], regressions: ['Lighter ball, slower tempo.'], progressions: ['Heavier ball; higher release.'] },
  props: [{ id: 'mat', kind: 'mat', center: [10, 0, 0], size: [140, 0.6, 100] }],
  checks: { stillJoints: ['ankle_r', 'ankle_l'], plantedContacts: ['leg_r', 'leg_l'] },
});

const HALF = 22, TOE = 18, BALL = 24, WIDTH = BALL + 3;
const contacts = ['r', 'l'].map((s) => H.legC(s, { rot: H.footQ(0, s === 'r' ? -TOE : TOE), pole: [1, 0.1, s === 'r' ? 0.45 : -0.45] }));
const st = L.POSES.standing({ stance: HALF, toeOut: TOE }).pose;
const FOOT = { r: [0, L.ANKLE_H, HALF], l: [0, L.ANKLE_H, -HALF] };
function body(o) {
  const p = clone(st); p.root.pos = [r1(o.x), r1(o.y), 0]; p.root.rot = { pitch: r1(-o.hinge) }; const sf = o.spine;
  Object.assign(p.ch, { spine_l5: { rot: 0, flex: r1(sf * 0.4), latFlex: 0 }, spine_t12: { rot: 0, flex: r1(sf * 0.35), latFlex: 0 }, spine_t6: { rot: 0, flex: r1(sf * 0.25), latFlex: 0 } });
  p.ch.neck_c7 = { rot: 0, flex: r1(o.neck * 0.5) }; p.ch.head_c1 = { rot: 0, flex: r1(o.neck * 0.5) };
  p.ik = { leg_r: { target: FOOT.r.slice(), weight: 1 }, leg_l: { target: FOOT.l.slice(), weight: 1 } };
  let q = H.fitLeg(p, 'r', contacts[0], FOOT.r, { rot: -TOE }); q = H.fitLeg(q, 'l', contacts[1], FOOT.l, { rot: -TOE });
  q.ch.sc_r = { protract: 6, elevate: r1(o.elev) }; q.ch.sc_l = clone(q.ch.sc_r);
  return q;
}
const K = {
  chest: { x: 0, y: ENV('SY', 89), hinge: 0, spine: 0, neck: 0, elev: 4, C: [32, 112, 0] },
  half: { x: -6, y: 80, hinge: 20, spine: 6, neck: -10, elev: 4, C: [38, 75, 0] },
  load: { x: -14, y: ENV('LY', 64), hinge: 42, spine: 8, neck: -24, elev: 6, C: [ENV('LX', 26), ENV('LCY', 36), 0] },
  drive: { x: -8, y: 78, hinge: 24, spine: 4, neck: -14, elev: 8, C: [46, 72, 0] },
  swing: { x: -2, y: 85, hinge: 6, spine: 0, neck: -6, elev: 12, C: [56, 128, 0] },
  release: { x: -1, y: ENV('SY', 89), hinge: -6, spine: -3, neck: -12, elev: 18, C: [ENV('RX', 40), ENV('RY', 176), 0] },
  back: { x: 0, y: ENV('SY', 89), hinge: -2, spine: -1, neck: -4, elev: 10, C: [46, 150, 0] },
};
const mix = (a, b, f) => { const o = {}; for (const k of Object.keys(a)) o[k] = k === 'C' ? V.lerp(a.C, b.C, f) : a[k] + (b[k] - a[k]) * f; return o; };
const SEG = [['chest', 'half', 0.6, 1.1, 4], ['half', 'load', 1.1, 1.7, 5], ['load', 'drive', 1.7, 1.95, 4], ['drive', 'swing', 1.95, 2.15, 4], ['swing', 'release', 2.15, 2.3, 4], ['release', 'release', 2.3, 2.7, 0], ['release', 'back', 2.7, 3.1, 4], ['back', 'chest', 3.1, 3.5, 5]];
const samples = [[0, K.chest], [0.6, K.chest]];
for (const [a, b, t0, t1, n] of SEG) { if (!n) { samples.push([t1, K[a]]); continue; } for (let i = 1; i <= n; i++) samples.push([t0 + ((t1 - t0) * i) / n, i === n ? K[b] : mix(K[a], K[b], G.ease(i / n))]); }
samples.push([3.7, K.chest]);
let guess = { plane: 40, elev: 40, axial: 0, elbow: 95, pron: 0, flex: 0, dev: 0 };
const poses = {}, keyframes = []; let worst = 0, prevKey = null, idx = 0;
const named = new Map(Object.entries(K).map(([k, v]) => [v, k]));
for (const [t, o] of samples) {
  if (prevKey && prevKey.o === o) { keyframes.push({ t: +t.toFixed(3), pose: prevKey.name }); continue; }
  const name = named.get(o) || `k${idx++}`;
  if (!poses[name]) {
    const a = G.armsOnBall(body(o), o.C, WIDTH, { guess, cont: 0.04, extra: (W, q) => [q.ch.wrist_r.flex * 0.1, q.ch.wrist_r.dev * 0.15] }); const sh = a.ch.shoulder_r;
    guess = { plane: sh.plane, elev: sh.elev, axial: sh.axial, elbow: a.ch.elbow_r.flex, pron: a.ch.wrist_r.pron, flex: a.ch.wrist_r.flex, dev: a.ch.wrist_r.dev };
    if (process.env.DBG) console.log(name, a.__err.toFixed(2), JSON.stringify(a.ch.shoulder_r), a.ch.elbow_r.flex);
    worst = Math.max(worst, a.__err); delete a.__err; delete a.__cost; poses[name] = a;
  }
  keyframes.push({ t: +t.toFixed(3), pose: name }); prevKey = { o, name };
}
B4.wrapAll(poses);
const ex = H.module_(meta, contacts, poses, keyframes);
const ball = G.medBall({ d: BALL });
ex.props = ex.props.concat([ball]);
let width = [1e9, -1e9], ballLow = 1e9, ballClr = { d: 1e9 }, trunkMax = 0;
const rep = H.loopReport(ex, { planted: ['leg_r', 'leg_l'], probe: (W, pz, t) => { const b = G.medBallAt(W, ball); width = [Math.min(width[0], b.width), Math.max(width[1], b.width)]; ballLow = Math.min(ballLow, b.c[1] - BALL / 2); const c = G.medBallClear(W, ball); if (c.d < ballClr.d) ballClr = { d: c.d, id: c.id, t }; trunkMax = Math.max(trunkMax, G.trunkLean(W)); } });
const Wl = L.fk(poses.load, contacts), Wr = L.fk(poses.release, contacts);
const set = H.setKin(ex);
set('Squat depth', 'setup', 'Standing tall'); set('Squat depth', 'peak', `Knee ≈${Math.round(H.kneeOf(Wl, 'r'))}°, hip ≈${Math.round(poses.load.ch.hip_r.flex)}°, ball ${r1(K.load.C[1])} cm up between the knees`);
set('Hip extension', 'setup', 'Loaded in the squat'); set('Hip extension', 'peak', `Hip ≈${Math.round(poses.release.ch.hip_r.flex)}°, knee ≈${Math.round(H.kneeOf(Wr, 'r'))}° at the release`);
set('Trunk', 'setup', 'Upright'); set('Trunk', 'peak', `≈${Math.round(trunkMax)}° from vertical in the load`);
set('Ball', 'setup', `Between the hands (${width[0].toFixed(0)}-${width[1].toFixed(0)} cm apart) at the chest`); set('Ball', 'peak', `Released high in front: centre ${Math.round(K.release.C[1])} cm up`);
set('Tempo', 'setup', 'Hold 0.6 s'); set('Tempo', 'peak', '1.1 s down, 0.6 s scoop, 0.4 s finish, 1 s back to the chest');
const pk = F.fit(ex, 'trunkFlexion', 3);
console.log(`${ID}: wrote ${L.write(ex)} armErr ${worst.toFixed(2)} keys ${keyframes.length}\n  ${JSON.stringify(rep)} width ${width.map((v) => v.toFixed(2))} ballLow ${ballLow.toFixed(2)} ballBody ${JSON.stringify(ballClr)} peak ${pk.toFixed(1)}`);
const fails = [];
if (rep.slide > 0.05) fails.push('feet slide');
if (width[1] - width[0] > 1.5) fails.push('hands leave the ball');
if (ballLow < -0.5) fails.push('ball through the floor');
if (worst > 1) fails.push('arm solve misses the ball');
if (ballClr.d < -1) fails.push(`ball through the body (${ballClr.id})`);
require('./families/b6-14').finishChecks(ex, ID, rep);
F.fail(ID, fails);
