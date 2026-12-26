// Cable Kneeling High Low Anti Rotation Chop:
// tall kneeling on a mat side-on to a cable column, both knees down
// under the hips with the toes tucked (planted leg contacts, b5-cablepush tallKneel), the pulley set high on the
// athlete's right. Both hands hold a D-handle together above the right shoulder; with the arms nearly straight the handle
// is pulled diagonally down and across the body to the outside of the left hip, while the pelvis, trunk and head stay
// square to the front (the trunk resists the cable's turning pull rather than rotating); brief hold, then the handle
// returns along the same line under control. Arms solved per key with B5.armSide (as
// author-cable-half-kneeling-pallof-press.js). authoredSide 'right' (pulley on the right; the player mirrors).
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const C = require('./families/eq-cable');
const EQ = require('./families/equip');
const P = require('./families/b5-cablepush');
const B5 = require('./families/b5-bandcore');
const B7 = require('./families/b7-03');
const ID = 'cable-kneeling-high-low-anti-rotation-chop';
const ENV = (k, d) => +(process.env[k] ?? d);
const meta = B7.meta({
  id: ID, name: 'Cable Kneeling High Low Anti Rotation Chop', url: B7.gv(ID, 18165), aliases: ['Tall-kneeling cable chop', 'Kneeling high-to-low cable chop', 'Kneeling anti-rotation chop'],
  bodyPart: 'Waist (obliques, abdominals)', secondary: ['Back (lats)', 'Shoulders'], equipment: ['Cable machine (high pulley)', 'D-handle', 'Mat'], difficulty: 'Intermediate',
  mechanics: 'Isolation for the trunk (anti-rotation brace) with a diagonal arm pull', plane: 'Multiplanar', laterality: 'Unilateral load (pulley on the right; mirrored for the left)', side: 'right',
  muscles: { target: ['obliques*', 'core'], synergist: ['lats*', 'post_deltoid_r', 'triceps*', 'serratus*'], stabilizer: ['glute_max*', 'glute_med*', 'spinal_extensors*', 'forearm_flexors*'] },
  notes: { obliques: 'Resist the cable turning the trunk toward the pulley as the handle crosses the body.', core: 'Braces the trunk so it stays square.', lats: 'Pull the arms down from overhead.', post_deltoid_r: 'Takes the right arm down and across.', triceps: 'Keep the elbows nearly straight.', serratus: 'Steady the shoulder blades.', glute_max: 'Keep the hips extended in tall kneeling.', glute_med: 'Keep the pelvis level.', spinal_extensors: 'Hold the trunk tall.', forearm_flexors: 'Hold the handle.' },
  breathing: ['Breathe out as you chop down, in as the handle returns.', 'About 1 s down, 1.8 s back'],
  rx: ['3', '8-12 each side', '1 s chop, brief hold, 2 s return', '2-3 times a week', 'More load; then half kneeling or standing'],
  phases: [['setup', 'Handle high', 0, 0.6, 'inhale', 0.3, 'Tall kneel side-on to the high pulley; both hands on the handle above the right shoulder, hips and chest square to the front.'],
    ['chop', 'Chop down and across', 0.6, 1.6, 'exhale', 1, 'Pull the handle down and across to the outside of the left hip with nearly straight arms; do not let the trunk turn.'],
    ['hold', 'Hold', 1.6, 2.0, 'hold', 1, 'Hold low with the ribs down and the hips square.'],
    ['return', 'Return', 2.0, 3.8, 'inhale', 0.6, 'Let the handle travel back up the same line under control, trunk still.'],
    ['reset', 'Reset', 3.8, 4.2, 'natural', 0.3, 'Pause high and re-brace.']],
  mistakes: [['Turning the shoulders toward the pulley', 'Keep the chest facing forward; lighten the load.'], ['Sitting back on the heels', 'Squeeze the glutes and stay tall.'], ['Bending the arms to pull', 'Keep the elbows nearly straight; move from the shoulders.'], ['Arching the low back', 'Keep the ribs down.']],
  kin: [['Trunk rotation', 'Minimal: the trunk resists the cable (anti-rotation; McGill 1998)', ['mcgill1998']], ['Hand path', 'Diagonal from above the shoulder to the outside of the opposite hip (common coaching)'],
    ['Arms', 'Elbows nearly straight (common coaching)'], ['Kneeling', 'Tall kneeling, hips extended (common coaching)'], ['Cable', 'The cable stays clear of the body'], ['Tempo', 'About 1 s down and 2 s back (clinical opinion)']],
  sources: ['mcgill1998'],
  safety: { cautions: ['Pad the knees.', 'Pick a load you can control without twisting.'], modify: ['Lighter load.', 'Shorter diagonal.'], regressions: ['Cable half kneeling Pallof press.'], progressions: ['Half-kneeling chop.', 'Standing chop.'] },
  camera: 'front', planted: ['leg_r', 'leg_l'], still: ['pelvis', 'neck_c7'], measure: 'kneeFlexion',
});
const kn = P.tallKneel({ width: 11, thigh: 2, toePitch: +(process.env.TP ?? 80) }), contacts = kn.contacts;
const P0 = clone(kn.pose); P0.ch.sc_r = { protract: 4, elevate: 0 }; P0.ch.sc_l = { protract: 4, elevate: 0 };
P0.ch.neck_c7 = { rot: 0, flex: 0 }; P0.ch.head_c1 = { rot: 0, flex: 0 };
const W0 = L.fk(P0, contacts), S0 = W0.shoulder_r.p, SL = W0.shoulder_l.p;
const GZ = 2.8; // grip points about 5.6 cm apart along the handle
const C0 = [r1(S0[0] + ENV('X0', 30)), r1(S0[1] + ENV('Y0', 22)), ENV('Z0', 18)];
const C1 = [r1(S0[0] + ENV('X1', 28)), r1(S0[1] - ENV('Y1', 36)), ENV('Z1', -8)];
const ANCHOR = [r1(S0[0] + 22), 205, 95];
const ease = (u) => u * u * (3 - 2 * u);
const centre = (f) => { const c = V.add(V.scale(C0, 1 - f), V.scale(C1, f)); c[0] += ENV('BOW', 6) * Math.sin(Math.PI * f); return c; };
const spec = (f, guess) => (W, mir) => {
  const c = centre(f), dir = V.norm(V.sub(C1, C0)), g = V.add(c, V.scale(dir, -GZ)); // right hand above, left below along the pull line
  const gl = V.add(c, V.scale(dir, GZ));
  const tgt = mir ? [gl[0], gl[1], -gl[2]] : g;
  const palm = mir ? [-0.3, 0, -0.95] : [-0.3, 0, -0.95];
  return { grip: tgt, palm: V.norm(palm), wPalm: 1.2, wGrip: 8, guess };
};
const FR = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1], poses = {}, err = {};
let gR = { plane: 40, elev: 125, axial: 0, pron: 60, flex: 25 }, gL = { plane: 125, elev: 115, axial: 0, pron: 60, flex: 15 };
FR.forEach((f, i) => {
  let p = B5.armSide(P0, contacts, 'r', spec(f, gR)); err[`k${i}`] = [p.__err];
  p = B5.armSide(p, contacts, 'l', spec(f, gL)); err[`k${i}`].push(p.__err); delete p.__err;
  gR = C.guessOf(p); const m = clone(p); for (const j of ['shoulder', 'elbow', 'wrist']) m.ch[`${j}_r`] = clone(p.ch[`${j}_l`]); gL = C.guessOf(m);
  poses[`k${i}`] = p;
});
poses.hold = clone(poses.k10); poses.top = clone(poses.k0);
const ph = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p])), D = meta.timeline.duration;
const seg = (t0, t1, names) => names.map((n, i) => ({ t: +(t0 + ((t1 - t0) * i) / (names.length - 1)).toFixed(3), pose: n }));
const keyframes = [{ t: 0, pose: 'k0' }, ...seg(ph.chop.start, ph.chop.end, FR.map((f, i) => `k${i}`)), { t: ph.hold.end, pose: 'hold' },
  ...seg(ph.return.start, ph.return.end, ['hold', ...FR.map((f, i) => `k${i}`).slice(1, -1).reverse(), 'top']).slice(1), { t: D, pose: 'k0' }];
const ex = H.module_(meta, contacts, poses, keyframes);
const Wk = L.fk(P0, contacts);
ex.props = [{ id: 'mat', kind: 'mat', center: [r1(Wk.knee_r.p[0] - 6), 0, 0], size: [50, 1.5, 60] }, EQ.cableTower(ANCHOR, { offset: [0, 10] }),
  { id: 'handle', kind: 'cable', attachment: 'handle', anchor: ANCHOR, attach: { joint: 'wrist_r', with: 'wrist_l' } }];
const rep = C.scan(ex, { line: (W) => [ANCHOR, EQ.attachPoint(W, { two: true })] });
C.gate(ID, rep, { minLine: 0.5 });
C.limits(poses);
const BC = B5.scan(ex, { still: meta.checks.stillJoints, measure: B5.MEASURE.kneeFlexion });
if (BC.drift > 0.05) { console.error(`FAIL ${ID}: still joints drift ${BC.drift}`); process.exitCode = 1; }
ex.checks.measure = { name: 'kneeFlexion', min: Math.floor(BC.peak - 6), max: Math.ceil(BC.peak + 6) };
const Ws = L.fk(poses.k0, contacts), We = L.fk(poses.k10, contacts), mid = (W) => EQ.barAt(W).c, set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
set('Trunk rotation', 'setup', 'Square to the front'); set('Trunk rotation', 'peak', 'None: pelvis, trunk and head stay square (still joints)');
set('Hand path', 'setup', `Handle ${Math.round(mid(Ws)[1] - S0[1])} cm above the shoulder line, ${Math.round(mid(Ws)[2])} cm to the right of the midline`); set('Hand path', 'peak', `Handle ${Math.round(S0[1] - mid(We)[1])} cm below the shoulders, ${Math.round(-mid(We)[2])} cm to the left of the midline`);
set('Arms', 'setup', `Elbows ${d(C.elbowAng(Ws))} (right)`); set('Arms', 'peak', `Elbows ${d(C.elbowAng(We))} (right)`);
set('Kneeling', 'setup', `Tall kneeling, knees ${d(BC.peak)}`); set('Kneeling', 'peak', 'Unchanged');
set('Cable', 'setup', `High pulley ${ANCHOR[1]} cm up, ${ANCHOR[2]} cm to the right`); set('Cable', 'peak', `At least ${rep.line.d} cm clear of the body`);
set('Tempo', 'setup', 'Pause 0.6 s high'); set('Tempo', 'peak', '1 s chop, 0.4 s hold, 1.8 s return');
console.log(`Cable Kneeling High Low Anti Rotation Chop: wrote ${L.write(ex)}\n  err ${JSON.stringify(err)}\n  ${JSON.stringify(rep)} ${JSON.stringify(BC)}`);
