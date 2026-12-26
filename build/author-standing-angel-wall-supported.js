// Standing Angel Wall Supported: the wall angel. Standing with
// the back against a wall (planted feet about a foot length in front of it, knees soft), the upper back, buttocks and back
// of the head on the wall. The arms start in a W: upper arms out a little below shoulder height, elbows bent about 90
// degrees, forearms vertical with the backs of the forearms and hands on the wall. They slide up the wall to a Y overhead
// (elbows nearly straight) and back down. Bilateral. The wall face sits at the most posterior torso point; each key puts
// the elbow and the wrist on planes just in front of the wall face (forearm radius) along a W -> Y path in the wall plane,
// palms facing forward, solved with F.solveArm (right) and mirrored.
const L = require('./lib');
const { R, V, r1, clone } = L;
const B = require('./families/b7-31');
const meta = require('./families/b7-31-meta').write('standing-angel-wall-supported');
const ID = meta.exercise.id;

const backOf = (W, id) => { const g = R.shapeWorld(W, L.rig.shapes.find((s) => s.id === id)); return g.kind === 'capsule' ? Math.min(g.a[0] - g.r[0], g.b[0] - g.r[1]) : g.c[0] - Math.hypot(g.axes[0][0], g.axes[1][0], g.axes[2][0]); };
const base = B.F.standing({ stance: 14, knee: 14, lean: -4 });
const p0 = clone(base.pose); p0.ch.neck_c7 = { rot: 0, flex: -4 }; p0.ch.head_c1 = { rot: 0, flex: -2 };
const W0 = L.fk(p0, base.contacts);
const TORSO = ['ribcage', 'chest', 'pelvis', 'buttock_r', 'buttock_l', 'traps_r', 'traps_l'];
const WALL = r1(Math.min(...TORSO.map((id) => backOf(W0, id))));
const headGap = r1(Math.min(backOf(W0, 'head'), backOf(W0, 'hair')) - WALL);
const N = 8, EL0 = 78, EL1 = 152, FX0 = 100, FX1 = 14, ELB_OFF = 4.0, WR_OFF = 3.4;
const poses = {}, err = {};
let g = { plane: -10, elev: 78, axial: 90, flex: 100, pron: 0 };
B.fsOf(N).forEach((f, i) => {
  const p = clone(p0); p.ch.sc_r = { protract: r1(-4 + 2 * f), elevate: r1(18 * f * f) };
  const S = L.fk(p, base.contacts).shoulder_r.p;
  const th = (EL0 + (EL1 - EL0) * f) * B.D2R, fx = FX0 + (FX1 - FX0) * f, ph = th + fx * B.D2R;
  const ex = WALL + ELB_OFF, uaP = Math.sqrt(Math.max(1, L.UA * L.UA - (S[0] - ex) ** 2));
  const E = [ex, S[1] - uaP * Math.cos(th), S[2] + uaP * Math.sin(th)];
  const wx = WALL + WR_OFF, faP = Math.sqrt(Math.max(1, L.FA * L.FA - (E[0] - wx) ** 2));
  const Wt = [wx, E[1] - faP * Math.cos(ph), E[2] + faP * Math.sin(ph)];
  const q = B.F.solveArm(p, { wrist: Wt, elbow: E, wElbow: 2, palm: [1, 0, 0], wPalm: 3, guess: g });
  err[`k${i}`] = q.__err; g = B.F.armGuess(q); poses[`k${i}`] = B.F.mirrorArm(q);
});
B.unwrapKeys(poses, Object.keys(poses));
const ex = B.H.module_(meta, base.contacts, poses, B.raiseFrames(meta, N));
ex.props = [{ id: 'wall', kind: 'wall', center: [r1(WALL - 5), 0, 0], size: [10, 220, 160] }];
// arm shapes must not go through the wall
let wallPen = 0; { const tl = R.buildTimeline(ex); for (let i = 0; i <= 200; i++) { const W = R.evalPose(L.rig, tl.pose((i / 200) * ex.timeline.duration), base.contacts); for (const id of ['upperarm_r', 'forearm_r', 'hand_r', 'deltoid_r', 'biceps_r', 'head', 'hair', ...TORSO]) wallPen = Math.min(wallPen, backOf(W, id) - WALL); } }
const Wa = L.fk(poses.k0, base.contacts), Wb = L.fk(poses[`k${N}`], base.contacts);
B.kin(ex, {
  'Shoulder abduction': [`${B.deg(B.humElev(Wa))} (W)`, `${B.deg(B.humElev(Wb))} (Y overhead)`],
  'Elbow flexion': [`${B.deg(B.elbowAng(Wa))} (W)`, `${B.deg(B.elbowAng(Wb))} (Y)`],
  'Wall contact': [`Upper back and hips on the wall; back of the head ${headGap <= 1 ? 'on it' : `${headGap} cm off it`}; forearms and hands on the wall`, 'Unchanged through the slide'],
  Tempo: ['Pause 0.8 s in the W', '2.0 s up, 0.5 s hold, 2.0 s down'],
});
B.fitMeasure(ex);
B.finish2(ID, ex, { extra: [wallPen < -0.6 && `body through the wall ${r1(wallPen)}`], log: { err, WALL, headGap, wallPen: r1(wallPen) } });
