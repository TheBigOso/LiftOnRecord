// Machine Seated Leg Raise Crunch (plate loaded): seated on
// a plate-loaded leg raise crunch machine (prop kind 'lever_machine', type leg_extension re-fitted: one lever with a
// roller across the tops of both thighs just behind the knees, pivot beside and behind the seat, seat and back pad),
// hands on the seat's side handles, knees bent about 90 degrees, feet just off the floor. The knees drive up toward the
// chest against the roller (hip flexion from about 90 to about 125 degrees) while the trunk curls forward a little, then
// the knees lower under control. The pelvis stays on the seat; the roller follows the tops of the thighs (pivot on the
// circle through the followed point down, half-way and up); the hands are solved onto the fixed handles at every key.
// Bilateral. Family build/families/gear-lever.js.
const L = require('./lib');
const { V, r1 } = L;
const H = require('./families/hips');
const C = require('./families/eq-cable');
const CH = require('./families/b3-chest');
const EQ = require('./families/equip');
const GL = require('./families/gear-lever');
const G3 = require('./families/gear-g3m');
const meta = require('./meta/lever-seated-leg-raise-crunch-plate-loaded.json');

const N = 6, HIP0 = 90, HIP1 = 128, KNEE = 88, ROLL = 5;
const seat = { x: -8, y: 50, d: 40, w: 38, t: 8 }, back = { x: -26, y: 54, h: 60, w: 34, t: 9, angle: 12 };
const M0 = GL.machine('leg_extension', { seat, back });
const st = GL.seated(M0, { feet: 'free', knee: KNEE, stance: 12, thighRise: 0, abd: 4 });
const up = JSON.parse(JSON.stringify(st.pose)); delete up.ik;
up.ch.neck_c7 = { rot: 0, flex: 4 }; up.ch.head_c1 = { rot: 0, flex: 6 };
const hip0 = up.ch.hip_r.flex;
const at = (f) => { const p = JSON.parse(JSON.stringify(up)); for (const s of ['r', 'l']) { p.ch[`hip_${s}`].flex = r1(hip0 + (HIP1 - HIP0) * f); p.ch[`knee_${s}`] = { flex: KNEE }; p.ch[`ankle_${s}`] = { dorsi: -10 }; }
  p.ch.spine_l5 = { rot: 0, latFlex: 0, flex: r1((up.ch.spine_l5?.flex || 0) + 6 * f) }; p.ch.spine_t12 = { rot: 0, latFlex: 0, flex: r1(14 * f) }; p.ch.spine_t6 = { rot: 0, latFlex: 0, flex: r1(8 * f) }; p.ch.neck_c7 = { rot: 0, flex: r1(4 + 8 * f) }; p.ch.head_c1 = { rot: 0, flex: r1(6 + 6 * f) }; return p; };
const Wd = L.fk(at(0)), Wm = L.fk(at(0.5)), Wu = L.fk(at(1));
// roller on the tops of the thighs, 93% of the way to the knee
const T = 0.93, ptOn = (W) => V.add(W.hip_r.p, V.scale(V.sub(W.knee_r.p, W.hip_r.p), T)), nOf = (W) => { const d = V.norm(V.sub(W.knee_r.p, W.hip_r.p)); return V.norm([-d[1], d[0], 0]); };
const thick = 30 - Math.min(...['thigh_r', 'quad_r'].filter((id) => L.rig.shapes.find((s) => s.id === id)).map((id) => EQ.pointShape(Wd, V.add(ptOn(Wd), V.scale(nOf(Wd), 30)), id)));
const off = r1(thick + ROLL + 0.4), follow = { joints: ['hip_r', 'knee_r'], t: T, off };
const fp = (W) => { const p = ptOn(W), n = nOf(W); return V.add([p[0], p[1], 0], V.scale(n, off)); };
const cc = G3.circle3(fp(Wu), fp(Wm), fp(Wd));
// side handles beside the seat front corners
const HG = [r1(seat.x + seat.d / 2 - 6), r1(seat.y + 6), r1(seat.w / 2 + 5)];
const mk = (range) => GL.machine('leg_extension', { arms: 'single', pivot: [r1(cc[0]), r1(cc[1]), 0], end: fp(Wd).map(r1), armZ: 26, endKind: 'roller', endSize: [40, ROLL], follow, range, seat, back, load: 'plates', stack: null, pads: [{ c: [HG[0], HG[1], HG[2]], size: [14, 2, 2], kind: 'bar' }, { c: [HG[0], HG[1], -HG[2]], size: [14, 2, 2], kind: 'bar' }] });
const M1 = mk([-179, 179]), A1 = r1(GL.angleOf(M1, Wu, 'arm'));
const M = mk(G3.rangeOf(0, A1, 4));
// hands on the handles at each key (path order f = 0 knees up ... 1 knees down)
let g = { plane: 10, elev: 20, axial: 0, pron: 90, flex: 30 };
const path = Array.from({ length: N + 1 }, (_, i) => i / N).map((f) => { const p = at(1 - f), q = C.armR(p, [], { grip: HG, axis: [1, 0, 0], palm: [0, 0, -1], wPalm: 0.5, guess: g }); g = C.guessOf(q); return { f, pose: C.mirrorArm(CH.strip(q)), err: q.__err.grip }; });
const { poses, keyframes } = CH.repKeys(path, CH.phaseT(meta), null);
const ex = H.module_(meta, [], poses, keyframes);
ex.props = [M.prop, ...GL.handProps()];
const rep = GL.track(ex, M, { planted: [], skip: /^(hand|thumb|forearm)_/, partSkip: { seat: /^(hand|thumb|forearm)_/, back: /^(hand|thumb|forearm)_/ } });
GL.gate(meta.exercise.id, rep, { maxOffArc: 0.8, minClear: -1.5 });
C.limits(ex.poses);
const set = H.setKin(ex), d = G3.deg, tf = (W) => V.angle(V.sub(W.neck_c7.p, W.pelvis.p), V.sub(Wd.neck_c7.p, Wd.pelvis.p)), grip = Math.max(...path.map((k) => k.err));
set('Hip flexion', 'setup', `${d(poses.top.ch.hip_r.flex)}, thighs about level`); set('Hip flexion', 'peak', `${d(poses.bottom.ch.hip_r.flex)} with the knees up`);
set('Trunk flexion', 'setup', `Back on the ${back.angle}° pad`); set('Trunk flexion', 'peak', `Trunk curled ${d(tf(L.fk(poses.bottom)))} forward`);
set('Lever', 'setup', `Pivot ${r1(cc[2])} cm from the roller, beside the seat`); set('Lever', 'peak', `Lever turns ${Math.abs(A1)}°; roller within ${rep.arms.arm.offArc} cm of the thighs`);
set('Tempo', 'setup', 'Pause 0.5 s knees down'); set('Tempo', 'peak', '1.3 s up, 0.5 s squeeze, 2 s down');
G3.fillDash(ex);
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  pivot ${M.P.pivot} r ${r1(cc[2])} A1 ${A1} off ${off} grip ${grip.toFixed(2)} hip ${poses.top.ch.hip_r.flex}->${poses.bottom.ch.hip_r.flex}\n  ${JSON.stringify({ floor: rep.floor, slide: rep.slide, arms: rep.arms, clear: rep.clear })}`);
if (grip > 0.8) { console.error('FAIL: hands off the handles'); process.exitCode = 1; }
