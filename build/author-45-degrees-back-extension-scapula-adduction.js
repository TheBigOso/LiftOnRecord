// 45 degrees Back Extension Scapula Adduction:
// 45-degree back extension bench (gear pack hyperextension_bench), soles on the foot plate under the
// heel roller, thighs on the hip pad. The trunk hinges down with the arms hanging toward the floor and the shoulder blades
// spread, then rises back to the leg line; at the top the shoulder blades squeeze together and the elbows bend and pull
// back beside the ribs (a body-weight row at the top), hold, and the arms release as the next rep starts. Bilateral.
// Body, bench and pad fit by g3-benches.hyper45 (as author-45-degrees-hyperextension-arms-in-front-of-chest.js); the
// arms are then re-solved per key in the trunk frame (b7-23.js armKey) and the bench, floor and limit checks re-run.
const L = require('./lib');
const { V, r1, clone } = L;
const F = require('./families/b7-23');
const GB = require('./families/gear-benches');
const CA = require('./families/core-a');

const m = F.meta({
  id: '45-degrees-back-extension-scapula-adduction', name: '45 degrees Back Extension Scapula Adduction', aliases: ['45-degree back extension with scapular squeeze', 'Hyperextension with row squeeze', 'Back extension with shoulder blade retraction', 'Roman chair extension and squeeze'],
  bodyPart: 'Back (spinal erectors, glutes, hamstrings) and upper back (rhomboids, middle trapezius)', secondary: ['Rear shoulders'], equipment: ['45-degree hyperextension bench'], difficulty: 'Intermediate',
  mechanics: 'Compound (hip extension to the leg line plus scapular retraction with a bent-arm pull at the top)', plane: 'Sagittal', laterality: 'Bilateral',
  muscles: { target: ['spinal_extensors*', 'glute_max*', 'rhomboids_midtrap*'], synergist: ['hamstrings*', 'post_deltoid*', 'lats*'], stabilizer: ['core', 'upper_traps*', 'calves*'], lengthened: ['hamstrings*'] },
  notes: { spinal_extensors: 'Hold the spine long and extend the trunk back to the leg line (back extension benches load the erectors heavily; Callaghan 1998 on extensor exercises).', glute_max: 'Drives the hip extension.', rhomboids_midtrap: 'Squeeze the shoulder blades together at the top (Oyama 2010 retraction).', hamstrings: 'Help extend the hips; stretched at the bottom.', post_deltoid: 'Pulls the elbows back beside the ribs.', lats: 'Help draw the elbows back and down.', core: 'Keeps the ribs from flaring.', upper_traps: 'Should stay quiet: shoulders down.', calves: 'Brace the heels under the roller.' },
  breathing: ['Breathe in on the way down, out as you rise and squeeze.', 'About 2 s down, 2 s up, 1 s squeeze'],
  rx: ['2-3', '10-12', 'About 2 s down, 2 s up, 1 s squeeze', '2-3 times a week', 'Longer squeezes, then light dumbbells hanging in the hands (row at the top)'],
  phases: [['setup', 'Set on the bench', 0, 0.6, 'natural', 0.3, 'Heels under the roller, thighs on the pad, body in a line with the legs, arms bent and pulled back.'],
    ['lower', 'Lower', 0.6, 2.6, 'inhale', 0.4, 'Hinge at the hips with a long spine; let the arms hang toward the floor.'],
    ['bottom', 'Bottom', 2.6, 2.9, 'natural', 0.35, 'Trunk near vertical, arms hanging, shoulder blades spread.'],
    ['raise', 'Rise', 2.9, 4.7, 'exhale', 0.75, 'Rise back to the leg line, then squeeze the shoulder blades and pull the elbows back.'],
    ['top', 'Squeeze', 4.7, 5.4, 'natural', 0.85, 'Hold the squeeze at the top, body in one line.']],
  mistakes: [['Over-arching at the top', 'Stop with the body in line with the legs.'], ['Rounding to get down', 'Hinge at the hips, spine long.'], ['Shrugging in the squeeze', 'Pull the shoulder blades back and down.'], ['Rushing the squeeze', 'Hold it for a full second.']],
  kin: [['Hip flexion', 'About 70-80 degrees at the bottom, back to the leg line at the top (clinical opinion)'], ['Lumbar flexion', 'Small; hinge from the hips (McGill 1998)', ['mcgill1998']], ['Trunk to the leg line', 'In line at the top (clinical opinion)'], ['Hip pad', 'Pad just below the hip crease (clinical opinion)'], ['Arms', 'Hanging at the bottom, elbows pulled back beside the ribs at the top (clinical opinion)'], ['Shoulder blade retraction', 'About 15-20 degrees of clavicle retraction at the top (Oyama 2010)', ['oyama2010']]],
  sources: ['callaghan1998', 'mcgill1998', 'oyama2010'],
  safety: { cautions: ['Stop if you feel sharp, radiating or nerve-type pain.', 'Low-back pain: smaller range, no arching past the line.', 'Set the pad so the hips can hinge freely.'], modify: ['Smaller range.', 'Arms crossed on the chest, squeeze only.'], regressions: ['Superman.', 'Prone Y raise.'], progressions: ['Light dumbbells: row at the top.', 'Plate held to the chest.'] },
  guides: [{ id: 'headPath', kind: 'path', joint: 'head_c1', from: 0.6, to: 2.6, label: 'Hinge down' }], camera: 'side', planted: ['leg_r', 'leg_l'], measure: 'hipFlexion',
});
const ex = require('./families/g3-benches').hyper45(m, { arms: 'cross', hmax: 66, armsText: 'Hanging at the bottom, pulled back beside the ribs at the top' });
const contacts = ex.contacts;
// arms per key: straight and hanging toward the floor in the hinge (blades spread), a bent-arm row with the blades squeezed at the top
const G0 = { plane: 60, elev: 100, axial: 0, flex: 5, pron: 90 }, GT = { plane: -40, elev: 30, axial: 0, flex: 90, pron: 90 };
const hang = (f) => ({ upWorld: [0.3, -1, 0.05], foreWorld: [0.54, -1, 0.05], palm: [0, 0, -1], wPalm: 1, sc: { protract: r1(4 + 8 * f), elevate: 2 }, guess: G0 });
const row = (f) => ({ up: [28, r1(-45 - 10 * f)], foreWorld: [0.25, -1, 0.1], palm: [0, 0, -1], wPalm: 1, sc: { protract: r1(4 - 20 * f), elevate: r1(-2 * f) }, guess: GT });
const want = { top: row(1), d1: hang(0.3), d2: hang(0.6), d3: hang(0.85), bottom: hang(1), bottomHold: hang(1) };
want.topPre = row(0.25);
const poses = ex.poses;
poses.topPre = clone(poses.top);
const err = {};
for (const [n, k] of Object.entries(want)) { const q = F.armKey(poses[n], k, contacts); err[n] = Math.max(q.__err.wrist, q.__err.elbow); delete q.__err; F.copyRtoL(q, q); for (const j of ['shoulder_r', 'elbow_r', 'wrist_r', 'sc_r', 'shoulder_l', 'elbow_l', 'wrist_l', 'sc_l']) poses[n].ch[j] = clone(q.ch[j]); for (const j of ['shoulder_r', 'elbow_r', 'wrist_r', 'shoulder_l', 'elbow_l', 'wrist_l']) for (const c in poses[n].ch[j]) poses[n].ch[j][c] = r1(poses[n].ch[j][c]); }
// timeline: start in the squeeze, release on the way down, squeeze again at the top
const kf = ex.keyframes;
kf.splice(1, 0, { t: 0.3, pose: 'top' });
for (const k of kf) if (k.pose === 'top' && k.t > 4 && k.t < 5) k.pose = 'topPre';
kf.push({ t: 5.4, pose: 'top' });
kf.sort((a, b) => a.t - b.t);
const ded = []; for (const k of kf) { if (ded.length && Math.abs(ded[ded.length - 1].t - k.t) < 1e-6) ded[ded.length - 1] = k; else ded.push(k); } ex.keyframes = ded;
ex.keyframes[0].pose = 'top';
// re-check: floor, bench clearance, planted feet, limits
const hb = GB.hyperBench({ x: 0, params: ex.props[0].params });
let body = { d: 1e9 };
const rep = CA.scan(ex, { bench: (W) => { const b = GB.bodyClear(W, hb, { skip: /^(foot_|toe|calf_|shank_|quad_|thigh_)/ }); if (b.d < body.d) body = b; return b.d; }, hand: (W) => Math.min(W.wrist_r.p[1], W.wrist_l.p[1]) });
const bad = [];
if (Math.max(...Object.values(err)) > 1.5) bad.push(`arm targets missed ${JSON.stringify(err)}`);
if (body.d < -1.5) bad.push(`body into the bench ${JSON.stringify(body)}`);
if (rep.floor < 1) bad.push(`near the floor ${rep.floor}`);
CA.guard(m.exercise.id, rep, bad);
const set = F.setKin(ex), Wt = L.fk(poses.top, contacts), Wb = L.fk(poses.bottom, contacts);
set('Arms', 'setup', `Elbows ≈${Math.round(180 - V.angle(V.sub(Wt.shoulder_r.p, Wt.elbow_r.p), V.sub(Wt.wrist_r.p, Wt.elbow_r.p)))}° bent and pulled back beside the ribs at the top`); set('Arms', 'peak', `Straight and hanging at the bottom, hands ${r1(rep.hand[0])} cm above the floor`);
set('Shoulder blade retraction', 'setup', `Clavicle protraction ${poses.bottom.ch.sc_r.protract}° at the bottom (blades spread)`); set('Shoulder blade retraction', 'peak', `${poses.top.ch.sc_r.protract}° in the top squeeze (${r1(poses.bottom.ch.sc_r.protract - poses.top.ch.sc_r.protract)}° of retraction)`);
F.write(ex);
console.log('  ', JSON.stringify({ err, body, floor: rep.floor, slide: rep.slide, hand: rep.hand, limits: rep.limits.slice(0, 3), measure: ex.checks.measure }));
