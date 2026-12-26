// Smith Unilateral Bulgarian Split Squat from Deficit:
// one leg at a time, the laces of the left foot on a flat 45 cm bench behind, the whole right foot on a 10 cm step in
// front (the deficit lets the back knee drop below the front foot), bar on the upper traps (b5-bbsquat.js high-bar back
// bar, 80 cm grip). The leg set-up follows author-dumbbell-bulgarian-split-squat.js (rear foot pitched over on the pad,
// front foot about a leg length ahead) with the front ankle raised by the step and a deeper bottom (front knee about 105
// degrees). The free-bar loop is then turned into a Smith move (gear-g3lower.js smithify, mode 'root': every dense key
// moves the body so the bar sits on the fitted rail line, the feet staying on their targets). Authored right leg in
// front (the player mirrors it).
const L = require('./lib');
const { R, V, Q, r1, clone } = L;
const H = require('./families/hips');
const S5 = require('./families/b5-bbsquat');
const BB = require('./families/barbell');
const G = require('./families/gear-g3lower');
const SG = require('./families/gear-smith');
const B7 = require('./families/b7-01');
const ID = 'smith-unilateral-bulgarian-split-squat-from-deficit';
const meta = B7.metaFrom({
  id: ID, name: 'Smith Unilateral Bulgarian Split Squat from Deficit', base: 'dumbbell-bulgarian-split-squat',
  url: '',
  aliases: ['Smith deficit Bulgarian split squat', 'Smith rear-foot-elevated split squat from a step', 'Smith machine Bulgarian split squat, front foot elevated'],
  set: {
    'exercise.equipment': ['Smith machine', 'Flat bench', 'Low step (about 10 cm)'],
    'exercise.prescription.load': 'Smith bar load is user-chosen: pick a weight you can control to full depth for every rep, with 1-3 reps in reserve.',
    'exercise.safety.cautions': ['Set the safety stops just under the lowest bar position; unhook and rehook the bar with a small turn of the wrists.', 'Keep the bar on the muscle of the upper back, never on the neck.', 'Set the bench and the step where they cannot slide.', 'The deficit takes the back knee very low: build depth over several sessions.', 'Stop if sharp pain, numbness or giving-way occurs.', 'Muscle glow colours and activation curves are illustrative, not measured EMG.'],
    'exercise.safety.regressions': ['Smith Bulgarian split squat with the front foot on the floor.', 'Bodyweight Bulgarian split squat.'],
    'exercise.safety.progressions': ['Heavier bar.', 'Pause at the bottom.', 'Barbell Bulgarian split squat (free bar).'],
    'exercise.safety.modify': ['Knee discomfort: drop the step and shorten the depth.', 'Balance: hold the bar firmly; the rails steady it.'],
    'checks.measure': { name: 'kneeFlexion', min: 90, max: 120 },
  },
  cues: ['Set the Smith bar on the upper traps, hands just outside the shoulders, and unhook it. Whole right foot on a low step in front, laces of the left foot on the bench behind, about a leg length apart.', 'Breathe in and drop the back knee straight down along the rails; the front knee travels over the foot.', 'Go a little deeper than usual: the back knee drops below the level of the front foot, chest tall under the bar.', 'Breathe out and drive through the whole front foot to stand up.', 'Stay in the stance and repeat; then switch legs.'],
  kin: [
    ['Step height', 'A low step (about 5-15 cm) under the front foot adds range at the bottom (common coaching)'],
    ['Stance length (front ankle to bench edge)', 'About one leg length from the rear support (common coaching); about one leg length was suggested as optimal in the split squat (Song 2023)', ['song2023']],
    ['Front knee flexion', 'About 100-110 degrees at the bottom with the deficit (clinical opinion)'],
    ['Rear knee', 'Drops toward the floor; the rear foot stays on the bench (clinical opinion)'],
    ['Trunk inclination', 'Upright to slightly forward under the bar (clinical opinion)'],
    ['Bar path', 'Fixed by the Smith rails over the middle of the stance (common coaching)'],
    ['Tempo', 'About 2 s down, 1 s up (clinical opinion)'],
  ].map((k) => (k[2] && !require(`./meta/dumbbell-bulgarian-split-squat.json`).exercise.sources.some((s) => s.id === k[2][0]) ? [k[0], k[1]] : k)),
});

const BENCH_H = 45, TOE = 6, STEP_H = 10, REAR_PITCH = 162, FRONT_X = 42, REAR_X = -42, Z = 9;
const footQ = (pitch, yaw) => Q.mul(L.footRot(yaw), Q.axis([0, 0, 1], -pitch));
const contacts = [H.legC('r', { rot: footQ(0, -TOE) }), Object.assign(H.legC('l', { rot: footQ(REAR_PITCH, 0), id: 'bench_l', label: 'Left foot (on the bench)', pole: [1, -0.4, -0.1] }))];
const st = L.POSES.standing({ stance: Z, toeOut: TOE }).pose;
const MESH_DORSUM = 0.6;
const REAR = (() => { const p = clone(st); p.ik = { bench_l: { target: [REAR_X, 50, -Z], weight: 1 } }; const lp = H.lowPoint(L.fk(p, contacts), 'foot_l'); return [REAR_X, r1(50 - (lp[1] - BENCH_H) - MESH_DORSUM), -Z]; })();
const FRONT = [FRONT_X, r1(L.ANKLE_H + STEP_H), Z];
const EDGE_X = REAR_X - 3;
const benchProp = { id: 'bench', kind: 'bench', center: [EDGE_X - 20, 0, 0], size: [40, 45, 30], backAngle: 0, backLength: 80, backSide: -1 };
const bar = S5.backBar(S5.HIGH_BAR);
function pose(root, pitch) {
  let p = clone(st);
  p.root.pos = root.slice(); p.root.rot = { pitch };
  p.ch.spine_l5 = { rot: 0, flex: -2, latFlex: 0 }; p.ch.spine_t12 = { rot: 0, flex: 0, latFlex: 0 }; p.ch.spine_t6 = { rot: 0, flex: 1, latFlex: 0 };
  const lean = -pitch - 1; p.ch.neck_c7 = { rot: 0, flex: r1(-lean * 0.4) }; p.ch.head_c1 = { rot: 0, flex: r1(-lean * 0.45) };
  p.ik = { leg_r: { target: FRONT.slice(), weight: 1 }, bench_l: { target: REAR.slice(), weight: 1 } };
  p = bar.armsFn(p);
  p = H.fitLeg(p, 'r', contacts[0], FRONT, { rot: 0 });
  p = H.fitLeg(p, 'l', contacts[1], REAR, { rot: 0 });
  for (const j in p.ch) for (const c in p.ch[j]) if (typeof p.ch[j][c] === 'number') p.ch[j][c] = r1(L.wrap(p.ch[j][c]));
  return p;
}
const W = (p) => L.fk(p, contacts);
const kneeR = (p) => H.kneeOf(W(p), 'r');
function rootFor(x, knee, pitch) { let a = 30, b = 115; for (let i = 0; i < 40; i++) { const y = (a + b) / 2; if (kneeR(pose([x, y, 0], pitch)) > knee) a = y; else b = y; } return r1((a + b) / 2); }
const PITCH_TOP = -6, PITCH_BOT = -16, KNEE_BOT = 104, SHIN = 12;
const shinFwd = (p) => { const w = W(p); return Math.atan2(w.knee_r.p[0] - w.ankle_r.p[0], w.knee_r.p[1] - w.ankle_r.p[1]) / R.DEG; };
let xa = -20, xb = 40, XB = 0;
for (let i = 0; i < 30; i++) { XB = (xa + xb) / 2; if (shinFwd(pose([XB, rootFor(XB, KNEE_BOT, PITCH_BOT), 0], PITCH_BOT)) > SHIN) xb = XB; else xa = XB; }
XB = r1(XB);
const YB = rootFor(XB, KNEE_BOT, PITCH_BOT);
const XT = r1(XB - 3), KNEE_TOP = 16, YT = rootFor(XT, KNEE_TOP, PITCH_TOP);
const at = (f) => pose([r1(XT + (XB - XT) * f), r1(YT + (YB - YT) * f), 0], r1(PITCH_TOP + (PITCH_BOT - PITCH_TOP) * f));
const poses = { top: at(0), d25: at(0.25), d50: at(0.5), d75: at(0.75), bottom: at(1), settle: at(0.985), r50: at(0.5) };
const keyframes = [{ t: 0, pose: 'top' }, { t: 0.8, pose: 'top' }, { t: 1.25, pose: 'd25' }, { t: 1.7, pose: 'd50' }, { t: 2.15, pose: 'd75' }, { t: 2.6, pose: 'bottom' },
  { t: 2.75, pose: 'settle' }, { t: 2.9, pose: 'bottom' }, { t: 3.45, pose: 'r50' }, { t: 4.0, pose: 'top' }, { t: 5.0, pose: 'top' }];
const free = H.module_(meta, contacts, poses, keyframes);
free.props = [benchProp, { id: 'step', kind: 'box', center: [FRONT_X + 6, 0, Z], size: [36, STEP_H, 30] }, BB.barbellProp()];
const r = G.smithify(free, { mode: 'root' }), ex = G.attachMeta(r.ex, meta);
const sw = SG.sweep(ex, r.sm, { skip: /^(hand|thumb|forearm)_|^traps_|^chest$|^neck$|^deltoid_/ });
const rep = H.loopReport(ex, { planted: ['leg_r', 'bench_l'] });
const Wt = W(ex.poses[ex.keyframes[0].pose]), Wb = (() => { let best = null; for (const k of ex.keyframes) { const w = W(ex.poses[k.pose]); if (!best || H.kneeOf(w, 'r') > H.kneeOf(best, 'r')) best = w; } return best; })();
const set = H.setKin(ex), lean = (w) => V.angle(V.sub(w.neck_c7.p, w.pelvis.p), [0, 1, 0]);
set('Step height', 'setup', `${STEP_H} cm step under the whole right foot`); set('Step height', 'peak', 'Front foot stays flat on the step');
set('Stance length', 'setup', `${FRONT_X - REAR_X} cm between ankle centres (${FRONT_X - EDGE_X} cm from the bench edge to the front ankle)`); set('Stance length', 'peak', 'Unchanged');
set('Front knee flexion', 'setup', `≈${Math.round(H.kneeOf(Wt, 'r'))}°`); set('Front knee flexion', 'peak', `≈${Math.round(H.kneeOf(Wb, 'r'))}°`);
set('Rear knee', 'setup', `≈${Math.round(H.kneeOf(Wt, 'l'))}°`); set('Rear knee', 'peak', `≈${Math.round(H.kneeOf(Wb, 'l'))}°, ${r1(Wb.knee_l.p[1])} cm above the floor (front foot top ${r1(STEP_H)} cm)`);
set('Trunk inclination', 'setup', `≈${Math.round(lean(Wt))}°`); set('Trunk inclination', 'peak', `≈${Math.round(lean(Wb))}° forward`);
set('Bar path', 'setup', `Smith rails ${Math.abs(r.sm.incline).toFixed(1)}° from vertical, bar ${r1(r.top)} cm high at the top`); set('Bar path', 'peak', `${r1(r.bot)} cm at the bottom; bar within ${r.fit.keyWorst} cm of the rail line at every key`);
set('Tempo', 'setup', 'Hold 0.8 s'); set('Tempo', 'peak', '1.8 s down, 0.3 s pause, 1.1 s up, 1.0 s reset');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  rail ${JSON.stringify(r.line)} incline ${r.sm.incline} gripErr ${r.fit.gripWorst} armErr ${bar.st.worst.toFixed(2)}\n  sweep ${JSON.stringify(sw)}\n  ${JSON.stringify({ floor: rep.floor, slide: rep.slide })} rearKneeY ${r1(Wb.knee_l.p[1])}`);
SG.fail(sw, {});
if (rep.slide > 0.05) { console.error('FAIL: planted foot slides'); process.exitCode = 1; }
