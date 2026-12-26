// Handstand Shoulder Press with Wall (between benches):
// the deficit wall handstand push-up. Two flat benches (45 cm) side by side with a gap between them;
// handstand with the back to the wall, one hand on the inner part of each bench (wrists 56 cm apart), arms locked, heels on
// the wall. Lower under control until the head passes about 8 cm below the bench tops between the benches, then press back
// to locked arms. Built as author-handstand-push-up.js with the hands raised onto the benches (constant palm targets) and
// the bottom head height below the hands. Bilateral.
const L = require('./lib');
const { R, V, Q, rig, r1, clone } = L;
const H = require('./families/hips');
const P = require('./families/prone');
const X = require('./families/b6-14');
const meta = require('./families/b8-25').spec({
  id: 'handstand-shoulder-press-with-wall-between-benches', name: 'Handstand Shoulder Press with Wall (between benches)', url: '', bodyPart: 'Shoulders',
  aliases: ['Deficit handstand push-up between benches', 'Wall handstand push-up on benches', 'Elevated deficit HSPU'], secondary: ['Upper arms', 'Back'], equipment: ['Body weight', 'Bench (2)', 'Wall'], difficulty: 'Advanced',
  mechanics: 'Compound (vertical press inverted, extra range)',
  muscles: { target: ['ant_deltoid*', 'lat_deltoid*', 'triceps*'], synergist: ['upper_traps*', 'serratus*', 'pec*'], stabilizer: ['core', 'forearm_flexors*', 'glute_max*'] },
  notes: { ant_deltoid: 'Main pressing muscle with the body inverted.', lat_deltoid: 'Shares the press overhead.', triceps: 'Straighten the elbows to lock out.', upper_traps: 'Rotate the shoulder blades up at the top.', serratus: 'Keeps the shoulder blades on the ribs.', core: 'Keeps the body straight against the wall.' },
  breathing: ['Breathe in on the way down, breathe out as you press.', 'About 2.4 s down, short pause, 1.4 s up'],
  rx: ['3-4', '3-6', '2-0-1-1', '1-2 times a week', 'Deeper deficit, then freestanding handstand push-ups'],
  phases: [
    ['setup', 'Handstand', 0, 1.0, 'natural', 0.6, 'Kick up to a handstand with the back to the wall, one hand on each bench, arms locked, heels on the wall.'],
    ['lower', 'Lower', 1.0, 3.4, 'inhale', 0.7, 'Lower under control; the head passes below the bench tops between the hands.'],
    ['bottom', 'Bottom', 3.4, 3.7, 'hold', 0.9, 'Pause with the head between the benches, elbows about over the wrists.'],
    ['press', 'Press', 3.7, 5.1, 'exhale', 1.0, 'Press back up to locked arms.'],
    ['reset', 'Reset', 5.1, 6.0, 'natural', 0.5, 'Locked out, body straight.'],
  ],
  mistakes: [['Elbows flaring wide', 'Keep the elbows about 45 degrees from the body.'], ['Arching the back off the wall', 'Brace; ribs down.'], ['Dropping into the bottom', 'Lower slowly; the deficit adds range.'], ['Benches too far apart or unstable', 'Set two stable benches so the head just fits between them.']],
  kin: [['Hand placement', 'One hand on each bench, a little wider than the shoulders (clinical opinion)'], ['Elbow flexion', 'From locked out to deep flexion (clinical opinion)'], ['Shoulder flexion', 'Arms overhead to about trunk level at the bottom (clinical opinion)'], ['Head path', 'Head passes below the hands (deficit) (clinical opinion)'], ['Body line', 'Straight, heels on the wall (clinical opinion)'], ['Tempo', 'Controlled lowering, strong press (clinical opinion)']],
  sources: [],
  safety: { cautions: ['Advanced: only after strict wall handstand push-ups.', 'Neck or shoulder pain: stop.', 'Use stable benches of equal height.'], modify: ['Smaller deficit (stop with the head level with the bench tops).'], regressions: ['Wall handstand push-up on the floor.', 'Pike push-up with the feet on a box.'], progressions: ['Deeper deficit.', 'Freestanding handstand push-up.'] },
  planted: ['arm_r', 'arm_l'], measure: 'trunkFlexion', camera: 'threeQuarter',
  cameraOver: { threeQuarter: { yaw: -35, pitch: 12, label: '3/4' }, side: { yaw: 0, pitch: 6, label: 'Side' }, front: { yaw: 88, pitch: 12, label: 'Front' }, back: { yaw: -60, pitch: 28, label: 'Back' }, top: { yaw: 20, pitch: 70, label: 'Top' } },
});

const BH = 45, HZ = +(process.env.HZ ?? 28);            // wrist |z| (shoulder joints ~19): just wider than the shoulders
const PALM = 2.6;
const TOP_ELBOW = 6;      // locked out (soft)
const LEAN = 6;           // top: body leans this many degrees from vertical toward the wall (heels on it)
const HEAD_Y = BH - +(process.env.DEF ?? 8);       // bottom: crown this far above the floor (mat 0.6 cm)
const HEAD_AHEAD = 13;    // bottom: crown this far in front of the wrists (toward -X, away from the wall)
const WR = [0, BH + PALM, HZ], WL = [0, BH + PALM, -HZ];
const handQ = (s) => { const q = Q.mul(Q.axis([0, 1, 0], 180), L.handRotR); return (s === 'r' ? q : Q.mirrorZ(q)).map((v) => +v.toFixed(6)); };
const contacts = [Object.assign(L.handContact('r'), { pole: [-0.8, 0, 0.6], handRot: handQ('r') }), Object.assign(L.handContact('l'), { pole: [-0.8, 0, -0.6], handRot: handQ('l') })];
const base = clone(L.POSES.standing().pose); delete base.ik;
Object.assign(base.ch, { hip_r: { flex: 0, abd: 1, rot: 0 }, hip_l: { flex: 0, abd: 1, rot: 0 }, knee_r: { flex: 2 }, knee_l: { flex: 2 }, ankle_r: { dorsi: -35 }, ankle_l: { dorsi: -35 },
  spine_l5: { rot: 0, flex: -4, latFlex: 0 }, spine_t12: { rot: 0, flex: 0, latFlex: 0 }, spine_t6: { rot: 0, flex: 0, latFlex: 0 }, sc_r: { protract: 6, elevate: 20 }, sc_l: { protract: 6, elevate: 20 },
  shoulder_r: { plane: 90, elev: 170, axial: 0 }, shoulder_l: { plane: 90, elev: 170, axial: 0 }, elbow_r: { flex: 6 }, elbow_l: { flex: 6 } });
base.root = { pos: [0, 120 + BH, 0], rot: { pitch: 180, yaw: 0, roll: 0 } };
base.ik = { arm_r: { target: WR, weight: 1 }, arm_l: { target: WL, weight: 1 } };
const headLow = (W) => Math.min(H.bottomOf(W, 'hair'), H.bottomOf(W, 'head'));
const headX = (W) => W.head_c1.p[0];  // the skull base / crown sits along the trunk line when inverted
const midSX = (W) => (W.shoulder_r.p[0] + W.shoulder_l.p[0]) / 2;
const backX = (W) => Math.max(...['calf_r', 'calf_l', 'foot_r', 'foot_l'].map((id) => H.frontOf(W, id)));
const trunkFromVert = (W) => V.angle(V.sub(W.pelvis.p, W.neck_c7.p), [0, 1, 0]);
const head = (p, f) => { p.ch.neck_c7 = { rot: 0, flex: r1(f * 0.45) }; p.ch.head_c1 = { rot: 0, flex: r1(f * 0.55) }; return p; };
const solve = (p, objs) => L.solvePose(p, ['root.pos.0', 'root.pos.1', 'root.rot.pitch'], objs, { iters: 500, contacts });
// Top: arm length locked out, body leaning LEAN degrees toward the wall (+X) from vertical, shoulders 3 cm toward the fingers
const lean = (W) => { const d = V.sub(W.ankle_r.p, W.wrist_r.p); return Math.atan2(d[0], d[1]) / R.DEG; };
const top0 = solve(head(clone(base), -6), [(W) => [(V.len(V.sub(W.shoulder_r.p, WR)) - L.reach(TOP_ELBOW)) * 4], (W) => [(lean(W) - LEAN) * 0.5], (W) => [(midSX(W) + 3) * 2]]);
const WALL = r1(backX(L.fk(top0.pose, contacts)));
const wallObj = (W) => [(backX(W) - WALL) * 3];
// Bottom: crown at HEAD_Y, HEAD_AHEAD in front of the wrists, heels on the wall
const bot0 = solve(head(clone(top0.pose), -14), [wallObj, (W) => [(headLow(W) - HEAD_Y) * 3], (W) => [(headX(W) + HEAD_AHEAD) * 1]]);
const Wt = L.fk(top0.pose, contacts), Wb = L.fk(bot0.pose, contacts);
const D0 = V.len(V.sub(Wt.shoulder_r.p, WR)), D1 = V.len(V.sub(Wb.shoulder_r.p, WR)), S0 = midSX(Wt), S1 = midSX(Wb);
function key(u) { // u: 0 top, 1 bottom
  const q = head(clone(u < 0.5 ? top0.pose : bot0.pose), -6 - 8 * u);
  const s = u === 0 ? top0 : u === 1 ? bot0 : solve(q, [wallObj, (W) => [(V.len(V.sub(W.shoulder_r.p, WR)) - (D0 + (D1 - D0) * u)) * 4], (W) => [(midSX(W) - (S0 + (S1 - S0) * u)) * 2]]);
  let p = clone(s.pose); head(p, -6 - 8 * u);
  p.ik = { arm_r: { target: WR, weight: 1 }, arm_l: { target: WL, weight: 1 } };
  const G = (sd) => [{ [`shoulder_${sd}`]: { plane: 90, elev: 170, axial: 0 }, [`elbow_${sd}`]: { flex: 10 + 80 * u } }, { [`shoulder_${sd}`]: { plane: 60, elev: 160, axial: 30 }, [`elbow_${sd}`]: { flex: 10 + 80 * u } }, { [`shoulder_${sd}`]: { plane: 120, elev: 160, axial: -30 }, [`elbow_${sd}`]: { flex: 10 + 80 * u } }];
  for (const sd of ['r', 'l']) { p = H.fitArm(p, sd, contacts.find((c) => c.id === `arm_${sd}`), sd === 'r' ? WR : WL, G(sd)); delete p.__cost; }
  return { pose: p, cost: s.cost };
}
const ph = meta.timeline.phases.map((x) => x.end), Dur = meta.timeline.duration;
const poses = {}, keyframes = [], costs = {};
const add = (t, n, u) => { if (u != null) { const k = key(u); poses[n] = k.pose; costs[n] = +k.cost.toFixed(4); } keyframes.push({ t: +t.toFixed(3), pose: n }); };
add(0, 'top', 0); add(ph[0], 'top');
const ND = 6, NU = 5;
for (let i = 1; i < ND; i++) add(ph[0] + ((ph[1] - ph[0]) * i) / ND, `down${i}`, X.ease(i / ND));
add(ph[1], 'bottom', 1); add((ph[1] + ph[2]) / 2, 'bottomHold', 0.985); add(ph[2], 'bottom');
for (let i = 1; i < NU; i++) add(ph[2] + ((ph[3] - ph[2]) * i) / NU, `up${i}`, 1 - X.ease(i / NU));
add(ph[3], 'top'); add(Dur, 'top');
X.wrapPoses(poses);
const ex = H.module_(meta, contacts, poses, keyframes);
const BW = 26, BL = 110, BZ = HZ + 9;   // benches along X, inner edges 4.5 cm inside the wrists' centre lines
const benches = ['r', 'l'].map((s) => ({ id: `bench_${s}`, kind: 'bench', center: [r1(WALL - 6 - BL / 2), 0, s === 'r' ? BZ : -BZ], size: [BL, BH, BW] }));
ex.props = benches.concat([{ id: 'wall', kind: 'wall', center: [r1(WALL + 5), 0, 0], size: [10, 300, 160] }]);
const sw = P.sweep(ex);
// body clearance from the benches (hands and forearms rest on them)
let benchClr = { d: 1e9 };
{ const tl0 = R.buildTimeline(ex); const GB = require('./families/gear-benches');
  for (let i = 0; i <= 200; i++) { const t = (i / 200) * meta.timeline.duration, W = R.evalPose(rig, tl0.pose(t), contacts);
    for (const b of benches) { const lo = [b.center[0] - b.size[0] / 2, 0, b.center[2] - b.size[2] / 2], hi = [b.center[0] + b.size[0] / 2, BH, b.center[2] + b.size[2] / 2];
      for (const s of rig.shapes) { if (/^(hand|thumb)_/.test(s.id)) continue; const g = R.shapeWorld(W, s); const pts = g.kind === 'capsule' ? [[g.a, g.r[0]], [g.b, g.r[1]], [V.lerp(g.a, g.b, 0.5), (g.r[0] + g.r[1]) / 2]] : [[g.c, Math.min(...g.axes.map((a) => V.len(a)))]];
        for (const [q, r] of pts) { const d = Math.max(...[0, 1, 2].map((k) => Math.max(lo[k] - q[k], q[k] - hi[k]))) - r; if (d < benchClr.d) benchClr = { d: r1(d), id: s.id, t: r1(t) }; } } } } }
// wall penetration / gap through the loop
const tl = R.buildTimeline(ex); let wallPen = -1e9, wallGap = 1e9, elbowMax = 0;
for (let i = 0; i <= 400; i++) { const W = R.evalPose(rig, tl.pose((i / 400) * Dur), contacts); const bx = Math.max(...rig.shapes.map((s) => H.frontOf(W, s.id))); wallPen = Math.max(wallPen, bx - WALL); wallGap = Math.min(wallGap, WALL - backX(W)); elbowMax = Math.max(elbowMax, R.measures(W).elbowR); }
const mt = R.measures(Wt), mb = R.measures(Wb), set = H.setKin(ex);
set('Hand placement', 'setup', `Wrists ${2 * HZ} cm apart (shoulder joints ${Math.round(V.len(V.sub(Wt.shoulder_r.p, Wt.shoulder_l.p)))} cm), ${r1(WALL)} cm from the wall face`); set('Hand placement', 'peak', 'Unchanged (hands planted)');
set('Elbow flexion', 'setup', `≈${Math.round(mt.elbowR)}° (locked out)`); set('Elbow flexion', 'peak', `≈${Math.round(mb.elbowR)}° at the bottom`);
set('Shoulder flexion', 'setup', `Arm ${Math.round(V.angle(V.sub(Wt.elbow_r.p, Wt.shoulder_r.p), V.sub(Wt.pelvis.p, Wt.neck_c7.p)))}° from the trunk line (overhead)`); set('Shoulder flexion', 'peak', `${Math.round(V.angle(V.sub(Wb.elbow_r.p, Wb.shoulder_r.p), V.sub(Wb.pelvis.p, Wb.neck_c7.p)))}° at the bottom`);
set('Head path', 'setup', `Crown ${r1(headLow(Wt) - BH)} cm above the bench tops`); set('Head path', 'peak', `${r1(BH - headLow(Wb))} cm below the bench tops, between the benches`);
set('Body line', 'setup', `Trunk ${Math.round(trunkFromVert(Wt))}° from vertical; heels on the wall`); set('Body line', 'peak', `${Math.round(trunkFromVert(Wb))}° at the bottom; heels slide down the wall ${r1(Wt.ankle_r.p[1] - Wb.ankle_r.p[1])} cm`);
set('Tempo', 'setup', `${ph[0]} s at the top`); set('Tempo', 'peak', `${r1(ph[1] - ph[0])} s down, ${r1(ph[2] - ph[1])} s pause, ${r1(ph[3] - ph[2])} s up, ${r1(Dur - ph[3])} s lock-out`);

const pk = X.fitMeasure(ex, 'trunkFlexion');
console.log(`  bench clearance ${JSON.stringify(benchClr)}`);
console.log(`Deficit HSPU: wrote ${L.write(ex)} WALL ${WALL}\n  top elbow ${mt.elbowR.toFixed(0)} head ${headLow(Wt).toFixed(1)} trunk ${trunkFromVert(Wt).toFixed(1)}; bottom elbow ${mb.elbowR.toFixed(0)} head ${headLow(Wb).toFixed(1)} headX ${headX(Wb).toFixed(1)} trunk ${trunkFromVert(Wb).toFixed(1)}\n  costs ${JSON.stringify(costs)}\n  sweep ${JSON.stringify(sw)} wallPen ${wallPen.toFixed(2)} heelGap ${wallGap.toFixed(2)} elbowMax ${elbowMax.toFixed(0)} peak ${pk.toFixed(1)}`);
console.log('  top ch', JSON.stringify({ sh: poses.top.ch.shoulder_r, el: poses.top.ch.elbow_r, wr: poses.top.ch.wrist_r }), 'bottom', JSON.stringify({ sh: poses.bottom.ch.shoulder_r, el: poses.bottom.ch.elbow_r, wr: poses.bottom.ch.wrist_r }));
X.finishChecks(ex, 'handstand-shoulder-press-with-wall-between-benches', sw);
if (benchClr.d < -0.5) { console.error('FAIL: body into a bench'); process.exitCode = 1; }
if (wallPen > 0.5 || wallGap > 0.5) { console.error('FAIL: heels off the wall or body in the wall'); process.exitCode = 1; }
