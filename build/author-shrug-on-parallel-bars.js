// Shrug (on parallel bars): the dip
// shrug. Supported on parallel bars (gear pack dip_station, bars 52 cm apart at 125 cm), neutral grip on top of the bars
// (hand contacts as author-triceps-dip.js), arms straight throughout, trunk nearly upright, knees bent with the feet behind.
// With the elbows locked straight, the shoulders rise toward the ears so the body sinks a few centimetres, pause, then the
// shoulder blades press down so the body rises back up (scapular depression). Each key solves the root height for
// straight arms at that shoulder blade height (as the triceps dip solves it for each shoulder height). Bilateral.
const L = require('./lib');
const { R, V, r1, clone } = L;
const H = require('./families/hips');
const T = require('./families/b3-triceps');
const GB = require('./families/gear-benches');
const meta = require('./families/b8-25').spec({
  id: 'shrug-on-parallel-bars', name: 'Shrug (on parallel bars)', url: '', bodyPart: 'Back',
  aliases: ['Dip shrug', 'Parallel bar shrug', 'Scapular dip', 'Dip bar scapular depression'], secondary: ['Shoulders', 'Chest'], equipment: ['Parallel bars (dip station)'], difficulty: 'Beginner',
  mechanics: 'Isolation (scapular depression and elevation, straight arms)', plane: 'Frontal',
  muscles: { target: ['lats*', 'serratus*'], synergist: ['pec*', 'upper_traps*', 'rhomboids_midtrap*'], stabilizer: ['triceps*', 'core', 'forearm_flexors*'] },
  notes: { lats: 'Lower fibres pull the shoulder blades down to lift the body.', serratus: 'Holds the shoulder blades on the ribs.', pec: 'Lower chest fibres help press the shoulders down.', upper_traps: 'Let the shoulders rise under control toward the ears at the bottom.', rhomboids_midtrap: 'Keep the shoulder blades from winging.', triceps: 'Hold the elbows straight.', core: 'Keeps the legs and trunk still.', forearm_flexors: 'Grip the bars.' },
  breathing: ['Breathe in as the shoulders rise, breathe out as you press them down.', 'About 1.2 s down, short pause, 1.2 s up'],
  rx: ['2-3', '10-15', '1-0-1-1', '2-3 times a week', 'Pause at the top, then add a dip belt, then full dips'],
  phases: [
    ['setup', 'Support', 0, 0.6, 'natural', 0.5, 'Support yourself on the bars with straight arms, shoulders pressed down, knees bent, feet behind.'],
    ['sink', 'Let the shoulders rise', 0.6, 1.8, 'inhale', 0.5, 'Keep the elbows straight and let the body sink as the shoulders rise toward the ears.'],
    ['bottom', 'Pause', 1.8, 2.1, 'hold', 0.6, 'Pause with the shoulders high but still in control.'],
    ['press', 'Press down', 2.1, 3.3, 'exhale', 1.0, 'Push the bars away: shoulders down away from the ears, the body rises.'],
    ['top', 'Hold', 3.3, 4.2, 'hold', 0.8, 'Hold the shoulders down, chest proud.'],
  ],
  mistakes: [['Bending the elbows', 'Arms stay straight: only the shoulder blades move.'], ['Dropping all the way into the shoulders', 'Stop before the shoulders feel strained.'], ['Swinging the legs', 'Brace and keep the legs still.'], ['Leaning far forward', 'Keep the trunk nearly upright.']],
  kin: [['Elbow flexion', 'Straight throughout (clinical opinion)'], ['Shoulder blades', 'From elevated to depressed (Ekstrom et al. 2003 for the lower trapezius and serratus roles)', ['ekstrom2003']], ['Body travel', 'A few centimetres up and down (clinical opinion)'], ['Trunk lean', 'Nearly upright (clinical opinion)'], ['Tempo', 'Controlled, pause at each end (clinical opinion)']],
  sources: ['ekstrom2003'],
  safety: { cautions: ['Shoulder pain at the bottom: shorten the range.'], modify: ['Keep the toes on a box to take some weight.'], regressions: ['Seated scapular depression on a bench (push-up handles).'], progressions: ['Pause at each end.', 'Dip belt.', 'Bar dips.'] },
  planted: ['arm_r', 'arm_l'], measure: 'rootTravel', camera: 'threeQuarter',
});


const ENV = (k, d) => +(process.env[k] ?? d);
const ds = GB.dipStation({ x: 0, params: { barH: ENV('BAR_H', 125), gap: ENV('GAP', 52) } });
const hands = GB.dipHands(ds, { x: 0, tilt: ENV('TILT', 35), pole: ENV('POLE', 0.5) });
const HAND = { r: hands.r.wrist, l: hands.l.wrist };
const contacts = [hands.r.contact, hands.l.contact];
const LEAN0 = ENV('LEAN0', 4), LEAN1 = ENV('LEAN1', 5), DX1 = ENV('DX1', 20), TOP_FLEX = ENV('TOP_FLEX', 10);
const SC0 = { protract: -4, elevate: -9 }, SC1 = { protract: 4, elevate: ENV('ELEV', 15) };   // shoulders pressed down (top) and risen (bottom)
const SC = SC0, scAt = (u) => ({ protract: r1(SC0.protract + (SC1.protract - SC0.protract) * u), elevate: r1(SC0.elevate + (SC1.elevate - SC0.elevate) * u) });
const base = (() => {
  const p = L.POSES.standing().pose; delete p.ik;
  Object.assign(p.ch, { spine_l5: { rot: 0, flex: 2, latFlex: 0 }, spine_t12: { rot: 0, flex: 2, latFlex: 0 }, spine_t6: { rot: 0, flex: 0, latFlex: 0 }, neck_c7: { rot: 0, flex: 2 }, head_c1: { rot: 0, flex: 2 },
    sc_r: clone(SC), sc_l: clone(SC), hip_r: { flex: ENV('HIP', 12), abd: 3, rot: 0 }, hip_l: { flex: ENV('HIP', 12), abd: 3, rot: 0 }, knee_r: { flex: ENV('KNEE', 80) }, knee_l: { flex: ENV('KNEE', 80) },
    ankle_r: { dorsi: -20 }, ankle_l: { dorsi: -20 } });
  return p;
})();
const trunkLean = (W) => V.angle(V.sub(W.neck_c7.p, W.pelvis.p), [0, 1, 0]) * Math.sign(W.neck_c7.p[0] - W.pelvis.p[0]);
// root (x, y, pitch) for a shoulder height shY: trunk lean and the shoulders' depth relative to the hands blend with u
function rootFor(shY, u) {
  const b = clone(base); b.ch.sc_r = scAt(u); b.ch.sc_l = scAt(u);
  return L.solvePose(b, ['root.pos.0', 'root.pos.1', 'root.rot.pitch'], [
    (W) => [(W.shoulder_r.p[0] - (HAND.r[0] + DX1 * 0)) * 3], (W) => [(trunkLean(W) - (LEAN0 + (LEAN1 - LEAN0) * u)) * 0.5], (W) => [(W.shoulder_r.p[1] - shY) * 3],
  ], { iters: 300 }).pose;
}
const GUESS = (s) => [{ [`shoulder_${s}`]: { plane: 0, elev: 5, axial: 0 }, [`elbow_${s}`]: { flex: 6 }, [`wrist_${s}`]: { pron: 90, flex: -30, dev: 0 } }, { [`shoulder_${s}`]: { plane: -40, elev: 50, axial: 30 }, [`elbow_${s}`]: { flex: 90 }, [`wrist_${s}`]: { pron: 90, flex: -40, dev: 0 } }];
function poseFor(shY, u) {
  let p = rootFor(shY, u);
  p.ik = { arm_r: { target: HAND.r.slice(), weight: 1 }, arm_l: { target: HAND.l.slice(), weight: 1 } };
  for (const s of ['r', 'l']) { p = H.fitArm(p, s, contacts.find((c) => c.id === `arm_${s}`), HAND[s], GUESS(s)); p[`__cost_${s}`] = p.__cost; delete p.__cost; }
  return p;
}
const armDist = (shY, u = 0) => { const W = L.fk(rootFor(shY, u)); return V.len(V.sub(W.shoulder_r.p, HAND.r)); };
// straight arms (elbow TOP_FLEX) at each shoulder blade setting u: the shoulder height that gives that arm length
function shFor(u) { let lo = HAND.r[1] + 10, hi = HAND.r[1] + 70, sh = 0; for (let i = 0; i < 40; i++) { sh = (lo + hi) / 2; if (armDist(sh, u) > L.reach(TOP_FLEX)) hi = sh; else lo = sh; } return sh; }
const at = (u) => poseFor(shFor(u), u);
const ease = T.ease;
const poses = { top: at(0), d1: at(ease(0.25)), d2: at(ease(0.5)), d3: at(ease(0.75)), bottom: at(1), bottomHold: at(0.985), u1: at(ease(0.75)), u2: at(ease(0.5)), u3: at(ease(0.25)) };
const costs = Object.values(poses).map((p) => Math.max(p.__cost_r, p.__cost_l)); if (process.env.DBG) console.log(Object.keys(poses).map((k, i) => k + ':' + costs[i].toFixed(2)).join(' ')); Object.values(poses).forEach((p) => { delete p.__cost_r; delete p.__cost_l; });
const keyframes = [{ t: 0, pose: 'top' }, { t: 0.6, pose: 'top' }, { t: 0.9, pose: 'd1' }, { t: 1.2, pose: 'd2' }, { t: 1.5, pose: 'd3' }, { t: 1.8, pose: 'bottom' }, { t: 1.95, pose: 'bottomHold' }, { t: 2.1, pose: 'bottom' },
  { t: 2.4, pose: 'u1' }, { t: 2.7, pose: 'u2' }, { t: 3.0, pose: 'u3' }, { t: 3.3, pose: 'top' }, { t: 4.2, pose: 'top' }];
const ex = H.module_(meta, contacts, poses, keyframes);
ex.props = [ds.prop];

// checks: planted hands, floor (feet hang clear), body vs the station (hands and forearms rest on the bars)
const pr = { body: { d: 1e9 }, feet: 1e9 };
const rep = H.loopReport(ex, { planted: ['arm_r', 'arm_l'], probe: (W, pz, t) => {
  const b = GB.bodyClear(W, ds, { skip: /^(hand_|thumb_|forearm_)/ }); if (b.d < pr.body.d) pr.body = Object.assign(b, { t: +t.toFixed(2) });
  pr.feet = Math.min(pr.feet, L.shapeMinY(W).y);
} });
const Wt = L.fk(poses.top, contacts), Wb = L.fk(poses.bottom, contacts);
const uaTilt = (W) => Math.asin(V.norm(V.sub(W.elbow_r.p, W.shoulder_r.p))[1]) / R.DEG;
const set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
const travel = V.len(V.sub(Wt.pelvis.p, Wb.pelvis.p));
set('Elbow flexion', 'setup', `${d(T.elbowOf(Wt, 'r'))} (straight)`); set('Elbow flexion', 'peak', `${d(T.elbowOf(Wb, 'r'))} (still straight)`);
set('Shoulder blades', 'setup', `Depressed (elevate ${SC0.elevate})`); set('Shoulder blades', 'peak', `Elevated (elevate ${SC1.elevate}) at the bottom`);
set('Body travel', 'setup', `Shoulders ${Math.round(Wt.shoulder_r.p[1] - HAND.r[1])} cm above the wrists`); set('Body travel', 'peak', `${r1(travel)} cm down at the bottom`);
set('Trunk lean', 'setup', `${d(trunkLean(Wt))} forward of vertical`); set('Trunk lean', 'peak', `${d(trunkLean(Wb))}`);
set('Tempo', 'setup', 'Support 0.6 s'); set('Tempo', 'peak', '1.2 s down, 0.3 s pause, 1.2 s up, 0.9 s hold');
ex.checks.measure = { name: 'rootTravel', min: Math.floor(travel - 2), max: Math.ceil(travel + 2) };
const shTop = r1(Wt.shoulder_r.p[1]), shBot = r1(Wb.shoulder_r.p[1]);
console.log(`Dip Shrug: wrote ${L.write(ex)}\n  ${JSON.stringify({ shTop, shBot, travel: r1(travel), elbow: [r1(T.elbowOf(Wt, 'r')), r1(T.elbowOf(Wb, 'r'))], lean: [r1(trunkLean(Wt)), r1(trunkLean(Wb))], uaTilt: r1(uaTilt(Wb)), armFit: +Math.max(...costs).toExponential(1), feet: r1(pr.feet), body: pr.body, slide: rep.slide, hands: HAND })}`);
const fails = [];
if (rep.slide > 0.05) fails.push('planted hands slide');
if (pr.feet < 2) fails.push(`feet near the floor (${r1(pr.feet)} cm)`);
if (pr.body.d < -0.5) fails.push(`body into the station ${JSON.stringify(pr.body)}`);
if (Math.max(...costs) > 2) fails.push('arm fit');
if (fails.length) { console.error(`FAIL shrug-on-parallel-bars: ${fails.join('; ')}`); process.exitCode = 1; }
module.exports = { ex };
