// Dumbbell Seated Military Hold Alternate Leg Raise on Floor:
// long sitting on a mat, legs straight and together,
// trunk tall and leaning back a little, both dumbbells held locked out overhead (palms forward, arms straight over the
// shoulders). Keeping the dumbbells still overhead, lift the right straight leg off the mat (toes pointed), hold, lower it;
// then the left. Bilateral (both sides authored). Built on the b7-38 long-sit base (sit bones on the mat, pelvis pitch for the
// lean, legs placed by their angle from the floor with core-a setLeg) and the b4-shoulders2 press path's top for the
// overhead arms (b3-shoulders arm solve, dumbbells over the shoulders).
const F = require('./families/b7-38');
const { L, V, r1, clone, CA, CB, H } = F;
const G = require('./families/b8-42');
const S4 = require('./families/b4-shoulders2');
const SH = require('./families/b3-shoulders');

const A = { setup: 0.8, raise: 1.0, hold: 0.8, lower: 1.3 };
const rows = [['setup', 'Long sit, dumbbells locked out overhead', A.setup]];
let t = A.setup;
for (const [s, side] of [['r', 'Right'], ['l', 'Left']]) rows.push([`${s}Raise`, `${side} leg lifts`, r1((t += A.raise)), 'exhale'], [`${s}Hold`, 'Hold', r1((t += A.hold)), 'hold'], [`${s}Lower`, `${side} leg lowers`, r1((t += A.lower)), 'inhale']);
rows.push(['rest', 'Both heels down, arms still overhead', r1(t + 0.6)]);
const tl = G.timeline(rows, { cueOf: (i) => `c${[1, 2, 3, 4, 5, 5, 5, 6][i]}` });
const TT = [0, ...tl.phases.map((p) => p.end)];
const on = (r, h, lo) => [r, h, lo], hold = (v) => [v, v, v];
const act = (base, r, l, end) => [base, base, ...r, ...l, end ?? base];
const both = (id) => [`${id}_r`, `${id}_l`];
const meta = G.mkMeta('siting-floor-leg-raise', {
  id: 'dumbbell-seated-military-hold-alternate-leg-raise-on-floor', name: 'Dumbbell Seated Military Hold Alternate Leg Raise on Floor', url: '',
  aliases: ['Seated overhead dumbbell hold with alternating leg raise', 'Long-sit overhead hold leg raise', 'Seated floor leg raise with dumbbells overhead'],
  exercise: { bodyPart: 'Waist', secondaryBodyParts: ['Hips (hip flexors)', 'Shoulders'], equipment: ['Dumbbells', 'Exercise mat'], laterality: 'Alternating', authoredSide: 'bilateral', difficulty: 'Intermediate', mechanics: 'Isolation (hip flexion) with an isometric overhead hold',
    muscles: { target: [...both('hip_flexors'), 'core'], synergist: [...both('quads'), ...both('obliques')], stabilizer: [...both('ant_deltoid'), ...both('lat_deltoid'), ...both('triceps'), ...both('upper_traps'), ...both('serratus'), ...both('spinal_extensors')], lengthened: both('hamstrings') } },
  timeline: tl,
  cues: [
    { phase: 'setup', text: 'Sit tall on the mat with the legs straight and together; press both dumbbells overhead and lock the arms, palms forward, biceps by the ears. Lean back just a little and brace.' },
    { phase: 'rRaise', text: 'Breathe out and lift the right leg straight off the mat, toes pointed, without leaning back further.' },
    { phase: 'rHold', text: 'Hold the leg up for a moment; the dumbbells stay still overhead.' },
    { phase: 'rLower', text: 'Lower it slowly until the heel touches the mat.' },
    { phase: 'lRaise', text: 'Now the left leg: lift, hold and lower, arms still locked out.' },
    { phase: 'rest', text: 'Both heels down, chest tall, arms overhead; repeat, alternating legs.' },
  ],
  mistakes: [
    ['Leaning back to lift the leg', 'Stay tall; lift the leg only as high as the trunk stays still.'],
    ['Arms drifting forward', 'Keep the dumbbells stacked over the shoulders, biceps by the ears.'],
    ['Bending the lifted knee', 'Keep the leg straight and the toes pointed.'],
    ['Rounding the lower back', 'Sit up on the sit bones; bend the knees slightly if the hamstrings are tight.'],
    ['Holding the breath', 'Breathe out as the leg rises, in as it lowers.'],
  ],
  safety: { cautions: ['Use light dumbbells: the arms hold them overhead for the whole set.', 'Shoulder pain overhead: hold the dumbbells at the shoulders instead (clinical opinion).', 'Lower the dumbbells to the shoulders and then to the floor before you rest.', 'Stop if sharp pain, numbness or tingling occurs.'], modify: ['Tight hamstrings: sit on a folded mat or bend the knees slightly.'], regressions: ['Seated alternate leg raise without weights, hands behind the hips.', 'Overhead hold with one light dumbbell in both hands.'], progressions: ['Both legs together.', 'Longer holds.', 'Ankle weights.'] },
  activation: G.actCurves(TT, {
    hip_flexors_r: act(0.1, on(0.75, 0.8, 0.5), hold(0.1)), hip_flexors_l: act(0.1, hold(0.1), on(0.75, 0.8, 0.5)),
    quads_r: act(0.08, on(0.55, 0.6, 0.35), hold(0.08)), quads_l: act(0.08, hold(0.08), on(0.55, 0.6, 0.35)),
    core: act(0.4, on(0.65, 0.7, 0.5), on(0.65, 0.7, 0.5)), obliques_r: act(0.2, on(0.35, 0.4, 0.3), on(0.4, 0.45, 0.3)), obliques_l: act(0.2, on(0.4, 0.45, 0.3), on(0.35, 0.4, 0.3)),
    ant_deltoid_r: act(0.45, hold(0.45), hold(0.45)), ant_deltoid_l: act(0.45, hold(0.45), hold(0.45)), lat_deltoid_r: act(0.4, hold(0.4), hold(0.4)), lat_deltoid_l: act(0.4, hold(0.4), hold(0.4)),
    triceps_r: act(0.35, hold(0.35), hold(0.35)), triceps_l: act(0.35, hold(0.35), hold(0.35)), upper_traps_r: act(0.4, hold(0.4), hold(0.4)), upper_traps_l: act(0.4, hold(0.4), hold(0.4)),
    serratus_r: act(0.35, hold(0.35), hold(0.35)), serratus_l: act(0.35, hold(0.35), hold(0.35)), spinal_extensors_r: act(0.3, on(0.35, 0.35, 0.3), on(0.35, 0.35, 0.3)), spinal_extensors_l: act(0.3, on(0.35, 0.35, 0.3), on(0.35, 0.35, 0.3)),
  }),
  guides: [{ id: 'legPath', kind: 'path', joint: 'ankle_r', from: TT[1], to: TT[2], label: 'Right leg lifts straight' }, { id: 'hipAngle', kind: 'jointAngle', joint: 'hip_r', normBand: [100, 130], label: 'Hip flexes as the leg lifts' }],
  kinematics: [
    { measure: 'Trunk lean', setup: '', peak: '', norm: 'Tall, leaning back only a little (common coaching)', sources: [] },
    { measure: 'Leg raise', setup: '', peak: '', norm: 'Straight leg lifted about 20-40 degrees off the floor (common coaching)', sources: [] },
    { measure: 'Overhead hold', setup: '', peak: '', norm: 'Arms locked, dumbbells over the shoulders (common coaching)', sources: [] },
    { measure: 'Tempo', setup: '', peak: '', norm: 'About 1 s up, a short hold, 1-1.5 s down (clinical opinion)', sources: [] },
  ],
  checks: { stillJoints: [], plantedContacts: [], floorTolerance: 0.5, measure: { name: 'hipFlexion', min: 0, max: 0 } },
});
const S = F.seat({ lean: 8, knee: 100 });
const LEAN0 = 8, LEAN1 = 11, RAISE = 32;
const down = (p, s) => CA.setLeg(p, s, { heel: 0.3, knee: 2, dorsi: -20, abd: -1 });
const upLeg = (p, s, deg) => CA.setLeg(p, s, { deg, knee: 2, dorsi: -30, abd: -1 });
let base = S.setLean(S.base, LEAN0); base = down(down(base, 'r'), 'l'); delete base.ik;
base.ch.sc_r = { protract: 2, elevate: 10 }; base.ch.sc_l = { protract: 2, elevate: 10 };
// overhead arms: the top of the press path, solved once on the seated trunk (both arms mirrored)
const ARMS = (() => { const k = S4.pressKeys(base, { top: 1 }, { plane: 30, topFlex: 6, sc: () => ({ protract: 2, elevate: 10 }) }); return { pose: k.poses.top, err: k.err.top }; })();
const withArms = (p) => { const q = clone(p); for (const j of ['shoulder', 'elbow', 'wrist', 'sc']) for (const s of ['r', 'l']) q.ch[`${j}_${s}`] = clone(ARMS.pose.ch[`${j}_${s}`]); delete q.__err; return q; };
function key(side, f, extra = 0) {
  let p = S.setLean(base, LEAN0 + (LEAN1 - LEAN0) * f + extra);
  p = down(down(p, 'r'), 'l');
  if (side && f > 0) p = upLeg(p, side, RAISE * f + extra);
  delete p.ik;
  return withArms(p);
}
const ph = Object.fromEntries(tl.phases.map((p) => [p.id, p]));
const list = [[0, 'sit', key(null, 0)], [ph.setup.end, 'sit']];
for (const s of ['r', 'l']) {
  const ra = ph[`${s}Raise`], ho = ph[`${s}Hold`], lo = ph[`${s}Lower`];
  list.push([ra.start + (ra.end - ra.start) * 0.4, `${s}35`, key(s, 0.35)], [ra.start + (ra.end - ra.start) * 0.75, `${s}70`, key(s, 0.7)], [ra.end, `${s}Top`, key(s, 1)],
    [(ho.start + ho.end) / 2, `${s}TopH`, key(s, 1, 1.5)], [ho.end, `${s}Top`], [lo.start + (lo.end - lo.start) * 0.35, `${s}70`], [lo.start + (lo.end - lo.start) * 0.7, `${s}35`], [lo.end, 'sit']);
}
list.push([tl.duration, 'sit']);
const { poses, keyframes } = F.timeline(list);
const ex = H.module_(meta, [], poses, keyframes);
ex.props = [{ id: 'mat', kind: 'mat', center: [-10, 0, 0], size: [190, 0.6, 66] }, ...clone(SH.DUMBBELLS)];
const W = (n) => L.fk(poses[n]), Ws = W('sit'), Wt = W('rTop');
const set = H.setKin(ex);
set('Trunk lean', 'setup', `${F.deg(CB.trunkFromVertical(Ws))} from vertical`); set('Trunk lean', 'peak', `${F.deg(CB.trunkFromVertical(Wt))} with a leg up`);
set('Leg raise', 'setup', 'Heels on the mat'); set('Leg raise', 'peak', `One leg ${F.deg(CA.legFromFloor(Wt, 'r'))} from the floor, heel ${r1(CA.minOf(Wt, ['foot_r', 'calf_r', 'shank_r']))} cm up; the other stays down`);
set('Overhead hold', 'setup', `Elbows ${F.deg(S4.elbowAng(Ws))}, upper arms ${F.deg(S4.humElev(Ws))} from the trunk`); set('Overhead hold', 'peak', 'Unchanged: the arms stay locked out');
set('Tempo', 'setup', `${A.setup} s seated`); set('Tempo', 'peak', `Per leg: ${A.raise} s up, ${A.hold} s hold, ${A.lower} s down`);
G.measureRange(ex, meta, { pad: 4 });
const rep = G.check(ex, {});
const sc = SH.scan ? null : null;
// dumbbells clear of the head and the body
const DB = require('./families/dumbbell'), EQ = require('./families/equip');
let dbc = { d: 1e9 }; const tl2 = L.R.buildTimeline(ex);
for (let i = 0; i <= 120; i++) { const tt = (i / 120) * tl.duration, Wx = L.R.evalPose(L.rig, tl2.pose(tt), []); for (const sd of ['r', 'l']) { const d = DB.dumbbellAt(Wx, sd), c = EQ.segmentClear(Wx, d.ends[0], d.ends[1], d.r, { skip: new RegExp(`^(hand|thumb|forearm)_${sd}$`), n: 8 }); if (c.d < dbc.d) dbc = { d: +c.d.toFixed(2), id: c.id }; } }
rep.db = dbc; rep.arms = ARMS.err;
if (dbc.d < 0) rep.bad.push(`dumbbell into the body ${JSON.stringify(dbc)}`);
G.finish(ex, rep, 'Dumbbell Seated Military Hold Alternate Leg Raise on Floor');
