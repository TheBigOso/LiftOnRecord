// Biceps Leg Concentration Curl: a
// self-resisted biceps curl. Sit near the front of a bench, lean forward as for a concentration curl, and cup the right hand
// (palm up) under the right thigh just above the knee; the left hand rests on the left knee. Curl the right thigh up toward
// the chest by bending the elbow while the leg pushes down against the hand (the leg is the resistance), squeeze, and lower
// under control until the foot nearly touches the floor. The left foot stays planted. Seated base from b5-cablepull
// seatedBox / leanTo (as the b7-19 chair work); the right leg is FK (hip flexion rising with the curl); the right wrist is
// solved onto a point under the thigh near the knee at every key, the left wrist onto the left knee (mirror-image solve).
// Authored on the right arm (the player mirrors).
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const B = require('./families/b5-cablepull');
const CB = require('./families/core-b');
const EQ = require('./families/equip');
const P = require('./families/b8-56');
const ID = 'biceps-leg-concentration-curl', ENV = (k, d) => +(process.env[k] ?? d);
const meta = P.meta({
  id: ID, name: 'Biceps Leg Concentration Curl', url: '',
  aliases: ['Self-resisted leg curl for biceps', 'Thigh curl (biceps)', 'No-equipment concentration curl'],
  bodyPart: 'Upper arms (biceps)', secondary: ['Forearms', 'Hips (hip flexors)'], equipment: ['Body weight', 'Bench or chair'], difficulty: 'Beginner',
  mechanics: 'Isolation (elbow flexion against self-resistance)', laterality: 'Unilateral', side: 'right', camera: 'threeQuarter',
  cameraOver: { threeQuarter: { yaw: 50, pitch: 12, label: '3/4' } },
  muscles: { target: ['biceps_r'], synergist: ['forearm_flexors_r', 'hip_flexors_r'], stabilizer: ['core', 'spinal_extensors*', 'ant_deltoid_r', 'quads_l'] },
  notes: { biceps_r: 'Bends the elbow against the pressure of the leg (brachialis and biceps).', forearm_flexors_r: 'Hold the palm cupped under the thigh; the brachioradialis helps bend the elbow.', hip_flexors_r: 'Lift the thigh with the arm; push down against the hand for more resistance.', core: 'Holds the forward lean steady.', spinal_extensors: 'Keep the back long while leaning forward.', ant_deltoid_r: 'Steadies the upper arm.', quads_l: 'Plant the left foot.' },
  level: { biceps_r: 0.7 },
  breathing: ['Breathe out as you curl the leg up, breathe in as you lower it.', 'About 1.5 s up, 0.5 s squeeze, 2 s down'],
  rx: ['2-3', '10-15 per arm', '1.5-0.5-2-0', '2-3 times a week', 'Push down harder with the leg, slower lowering'],
  phases: [['setup', 'Lean forward, hand under the thigh', 0, 0.8, 'natural', 0.3, 'Sit near the front of the bench, lean forward, cup the right hand palm up under the right thigh just above the knee; left hand on the left knee.'],
    ['curl', 'Curl the leg up', 0.8, 2.3, 'exhale', 0.95, 'Bend the elbow and lift the thigh toward the chest while the leg presses down against the hand.'],
    ['squeeze', 'Squeeze', 2.3, 2.8, 'hold', 1, 'Squeeze the biceps at the top; keep the upper arm still.'],
    ['lower', 'Lower', 2.8, 4.8, 'inhale', 0.7, 'Lower the leg slowly, resisting with the arm, until the foot nearly touches the floor.'],
    ['reset', 'Reset', 4.8, 5.3, 'natural', 0.3, 'Repeat; switch arms after the set.']],
  mistakes: [['Lifting with the leg only', 'Let the arm do the work; the leg pushes down against the hand.'], ['Swinging the trunk up', 'Keep the forward lean still; only the elbow and hip move.'], ['Wrist bending back', 'Keep the wrist straight and the palm cupped.'], ['Dropping the leg', 'Lower slowly, about 2 s.']],
  kin: [['Elbow flexion', 'From about 50-60 degrees to about 90-100 degrees; the range is set by how far the thigh can rise (clinical opinion)'], ['Hip flexion', 'The thigh rises about 15-20 degrees (clinical opinion)'], ['Trunk lean', 'About 30 degrees forward, as in a concentration curl (clinical opinion)'], ['Tempo', 'About 1.5 s up, 2 s down (clinical opinion)']],
  sources: [], measure: 'hipFlexion', planted: ['leg_l'],
  safety: { cautions: ['Low-back discomfort: sit more upright and lift the thigh less.', 'Use a stable bench or chair.'], modify: ['Lighter leg pressure.'], regressions: ['Towel curl (both hands on a towel under the foot).'], progressions: ['Dumbbell concentration curl.'] },
});
const base = B.seatedBox({ feet: 'floor', seatH: 46, stance: 18, footAhead: 6, hipAbd: 10, knee: 85 });
const LEAN = ENV('LEAN', 30), LIFT = ENV('LIFT', 18);
const lean0 = B.leanTo(base, LEAN, { spine: { spine_t12: { flex: 6 }, spine_t6: { flex: 6 } } });
const h0 = lean0.ch.hip_r, k0 = lean0.ch.knee_r.flex, a0 = lean0.ch.ankle_r.dorsi;
let gR = [70, 50, 0], gL = [70, 60, 0];
function solveArm(p, tgt, guess, wrist) {
  let best = null, be = 1e9;
  for (const g of [guess, [60, 40, 0], [80, 60, 0], [90, 80, 20], [50, 30, -20], [70, 50, 40]]) {
    const q = L.armToTarget(p, tgt, { wrist, guess: g, axial: 0, axialW: 0.005 }), c = q.ch.shoulder_r;
    const e = V.len(V.sub(L.fk(q).wrist_r.p, tgt)) + (c.plane < -60 || c.plane > 140 || c.elev < 0 ? 100 : 0);
    if (e < be) { be = e; best = q; }
  }
  return { q: best, err: be };
}
function poseAt(f) {
  const e = f * f * (3 - 2 * f);
  let p = clone(lean0);
  p.ik.leg_r = Object.assign({}, p.ik.leg_r, { weight: 0 });
  p.ch.hip_r = Object.assign({}, h0, { flex: r1(h0.flex + LIFT * e + 3) }); p.ch.knee_r = { flex: r1(k0 + 8 * e) }; p.ch.ankle_r = { dorsi: r1(a0 - 20 * e) };
  const W = L.fk(p, base.contacts);
  const ax = V.norm(V.sub(W.knee_r.p, W.hip_r.p)), down = V.norm(V.sub([0, -1, 0], V.scale(ax, V.dot([0, -1, 0], ax))));
  const tR = V.add(W.knee_r.p, V.add(V.scale(ax, -ENV('BK', 9)), V.scale(down, ENV('DN', 9))));
  const sr = solveArm(p, tR, gR, { pron: 5, flex: 10, dev: 0 }); gR = [sr.q.ch.shoulder_r.plane, sr.q.ch.shoulder_r.elev, sr.q.ch.shoulder_r.axial];
  p = sr.q;
  // left hand on top of the left knee (mirror-image solve)
  const tL = V.add(W.knee_l.p, [-4, 9, 0]);
  const m = CB.mirror(p), sl = solveArm(m, [tL[0], tL[1], -tL[2]], gL, { pron: 80, flex: 20, dev: 0 }); gL = [sl.q.ch.shoulder_r.plane, sl.q.ch.shoulder_r.elev, sl.q.ch.shoulder_r.axial];
  for (const j of ['shoulder', 'elbow', 'wrist']) p.ch[`${j}_l`] = clone(sl.q.ch[`${j}_r`]);
  p.__e = [sr.err, sl.err];
  return p;
}
const FS = [0, 0.2, 0.4, 0.6, 0.8, 1];
const poses = {}; let errR = 0, errL = 0;
FS.forEach((f, i) => { const p = poseAt(f); errR = Math.max(errR, p.__e[0]); errL = Math.max(errL, p.__e[1]); delete p.__e; poses[`k${i}`] = p; });
{ const p = poseAt(1.03); delete p.__e; poses.sq = p; }
const kf = [['setup', 0, 'k0'], ['setup', 1, 'k0']];
FS.slice(1).forEach((f, i) => kf.push(['curl', f, `k${i + 1}`]));
kf.push(['squeeze', 0.5, 'sq'], ['squeeze', 1, 'k5']);
FS.slice(0, -1).reverse().forEach((f, i) => kf.push(['lower', (i + 1) / (FS.length - 1), `k${FS.length - 2 - i}`]));
kf.push(['reset', 1, 'k0']);
const ex = H.module_(meta, base.contacts, poses, P.kfAt(meta, kf));
const props = [{ id: 'bench', kind: 'bench', center: [r1(base.seat.center[0] - 20), 0, 0], size: [base.seat.size[0] + 40, base.seatH, 40] }];
ex.props = props;
const rep = P.check(ex, { planted: ['leg_l'] });
let footMin = 1e9, thighChest = 1e9;
H.loopReport(ex, { probe: (W) => { footMin = Math.min(footMin, H.bottomOf(W, 'foot_r')); for (const sh of ['chest', 'ribcage', 'abdomen', 'pecs_r']) thighChest = Math.min(thighChest, EQ.pointShape(W, W.knee_r.p, sh)); } });
const W0 = L.fk(poses.k0, base.contacts), Wt = L.fk(poses.k5, base.contacts);
const elb = (W) => Math.round(180 - V.angle(V.sub(W.shoulder_r.p, W.elbow_r.p), V.sub(W.wrist_r.p, W.elbow_r.p)));
const set = H.setKin(ex);
set('Elbow flexion', 'setup', `≈${elb(W0)}°`); set('Elbow flexion', 'peak', `≈${elb(Wt)}° at the top`);
set('Hip flexion', 'setup', `Right hip ≈${Math.round(poses.k0.ch.hip_r.flex)}° (foot ${r1(H.bottomOf(W0, 'foot_r'))} cm off the floor)`); set('Hip flexion', 'peak', `≈${Math.round(poses.k5.ch.hip_r.flex)}° (joint channel)`);
set('Trunk lean', 'setup', `≈${LEAN}° forward`); set('Trunk lean', 'peak', 'Unchanged');
set('Tempo', 'setup', 'Set 0.8 s'); set('Tempo', 'peak', '1.5 s up, 0.5 s squeeze, 2 s down');
const pk = P.measureRange(ex, meta, { name: 'hipFlexion', pad: 4 });
console.log(`Biceps Leg Concentration Curl: wrote ${L.write(ex)}\n  elbow ${elb(W0)} -> ${elb(Wt)}, hip ${poses.k0.ch.hip_r.flex} -> ${poses.k5.ch.hip_r.flex}, errR ${r1(errR)} errL ${r1(errL)}, footMin ${r1(footMin)}, knee-trunk ${r1(thighChest)}, floor ${rep.floor} slide ${rep.slide} peak ${pk}`);
P.gate(ID, [...rep.bad.filter((b) => !/^peak/.test(b)), errR > 1.5 && `right hand off the thigh ${r1(errR)}`, errL > 3 && `left hand off the knee ${r1(errL)}`, footMin < 0.3 && 'right foot drags', thighChest < 3 && 'thigh into the trunk']);
