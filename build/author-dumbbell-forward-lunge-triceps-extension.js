// Dumbbell Forward Lunge Triceps Extension: standing tall with one
// dumbbell held overhead in both hands, palms up under the top plate (grip 'end', as the standing overhead triceps
// extension). Step forward into the lunge of author-dumbbell-lunge.js (right foot lands heel first, back heel up, front knee
// about 90 degrees, back knee just above the floor) with the arms straight overhead; in the bottom position bend the elbows
// to lower the dumbbell behind the head and straighten them again (upper arms still beside the head), then push back to
// standing. The arm channels come from the standing extension's solve (b3-triceps, relative to the thorax) and ride on the
// lunge trunk. Right front leg authored (the player mirrors).
const L = require('./lib');
const { R, V, r1, clone } = L;
const { makeFamily, BALL_SHIFT } = require('./families/lunge');
const B = require('./families/b3-legs');
const T = require('./families/b3-triceps');
const meta = require('./meta/dumbbell-forward-lunge-triceps-extension.json');
const ENV = (k, d) => +(process.env[k] ?? d);

// --- overhead arms (standing triceps extension solve on a standing base) ---
const TOP_FLEX = 6, BOT_FLEX = ENV('BOT_FLEX', 105), ZW = ENV('ZW', 5.5), UA_FWD = ENV('UA_FWD', -0.12);
const OFF = JSON.parse(process.env.OFF || '[8, 7.5, 0]');
const st = L.POSES.standing({ stance: 11, toeOut: 8 });
const base = clone(st.pose);
Object.assign(base.ch, { sc_r: { protract: 0, elevate: 8 }, sc_l: { protract: 0, elevate: 8 } });
const Wb = L.fk(base, st.contacts), S0 = Wb.shoulder_r.p;
const uaZ = (ZW - S0[2]) / L.reach(TOP_FLEX), uaDir = V.norm([UA_FWD, Math.sqrt(1 - UA_FWD ** 2 - uaZ ** 2), uaZ]);
const ua = T.upperArm(base, 'r', uaDir, [-1, 0, 0], [[90, 160, 0], [90, 170, 90], [90, 170, -90], [0, 170, 0]]);
if (ua.ch.plane < -60 || ua.ch.plane > 140) ua.ch = { plane: r1(L.wrap(ua.ch.plane + 180)), elev: r1(360 - ua.ch.elev), axial: r1(L.wrap(ua.ch.axial + 180)) };
base.ch.shoulder_r = ua.ch;
function armAt(flex) {
  const q = clone(base); q.ch.elbow_r = { flex: r1(flex) };
  const set = (x) => { const p = clone(q); p.ch.shoulder_r = { plane: x[0], elev: x[1], axial: x[2] }; return p; };
  const res = (x) => { const W = L.fk(set(x), st.contacts); return [...V.sub(V.norm(V.sub(W.elbow_r.p, W.shoulder_r.p)), uaDir).map((v) => v * 40), (W.wrist_r.p[2] - ZW) * 2, Math.max(0, W.wrist_r.p[0] - W.elbow_r.p[0]) * 2]; };
  const x = R.solveLM([ua.ch.plane, ua.ch.elev, ua.ch.axial], res, { iters: 400 }).x.map(r1);
  const p = set(x), W = L.fk(p, st.contacts), fa = V.norm(V.sub(W.wrist_r.p, W.elbow_r.p));
  const w = T.wristTo(p, 'r', fa, V.norm(V.sub([0, 0, -1], V.scale(fa, V.dot([0, 0, -1], fa)))));
  p.ch.wrist_r = { pron: w.pron, flex: w.flex, dev: w.dev };
  return T.mirrorArm(p);
}
const ARMJ = ['sc_r', 'sc_l', 'shoulder_r', 'shoulder_l', 'elbow_r', 'elbow_l', 'wrist_r', 'wrist_l'];
const armSets = {};
const armsOf = (flex) => { const k = r1(flex); if (!armSets[k]) armSets[k] = armAt(flex); const a = armSets[k]; return (p) => { const q = clone(p); for (const j of ARMJ) q.ch[j] = clone(a.ch[j]); return q; }; };

// --- lunge legs (author-dumbbell-lunge.js) ---
const F = makeFamily({ toe: 6, half: 9 });
const STEP = 80, BACK = r1(BALL_SHIFT);
const S = F.split('r', STEP, BACK, { backKneeY: 14 });
const P = (s, flex = TOP_FLEX) => F.pose(Object.assign(clone(s), { arms: armsOf(flex) }));
const stand = F.stand({ r: { c: 'flat', x: 0 }, l: { c: 'flat', x: 0 } }, { knee: 4 });
const onLeft = (rf, x, knee, pitch = -4, z = -1.5) => F.rootY({ root: [x, 85, z], pitch, spine: { l5: -1, t12: 0, t6: 0 }, feet: { l: { c: 'flat', x: 0 }, r: rf } }, knee, 'l');
const mixRoot = (a, b, f, feet) => ({ root: a.root.map((v, i) => r1(v + (b.root[i] - v) * f)), pitch: r1(a.pitch + (b.pitch - a.pitch) * f), spine: a.spine, feet });
const withFeet = (s, feet, dx = 0) => Object.assign(clone(s), { root: [r1(s.root[0] + dx), s.root[1], s.root[2]], feet });
const SP = {
  reach: onLeft({ c: 'flat', x: 52, lift: 5, w: 0 }, 16, 14, -6),
  heel: withFeet(S.top, { r: { c: 'flat', x: STEP, lift: 0.6, w: 0 }, l: { c: 'ball', x: BACK } }, -3),
  unload: withFeet(S.top, { r: { c: 'flat', x: STEP - 2, lift: 2, w: 0 }, l: { c: 'ball', x: BACK } }, -6),
  rollDown: onLeft({ c: 'flat', x: 62, lift: 5, w: 0 }, 28, 22, -8),
};
const roll = (a, b, f, pitch, rx, rlift) => P(mixRoot(a, b, f, { l: { c: 'roll', pitch, ballX: F.BALL_X }, r: { c: 'flat', x: rx, lift: rlift, w: 0 } }));
const fl = (u) => TOP_FLEX + (BOT_FLEX - TOP_FLEX) * u;
const poses = {
  stand: P(stand),
  lift: P(onLeft({ c: 'flat', x: 10, lift: 6, w: 0 }, 2, 8)),
  reach: P(SP.reach),
  up16: roll(SP.reach, SP.heel, 0.25, 16, 59, 3.8), up32: roll(SP.reach, SP.heel, 0.5, 32, 66, 2.7), up48: roll(SP.reach, SP.heel, 0.75, 48, 73, 1.6),
  heel: P(SP.heel),
  top: P(S.top), d33: P(S.at(0.33)), d66: P(S.at(0.66)), bottom: P(S.bottom), r50: P(S.at(0.5)),
  e1: P(S.bottom, fl(0.25)), e2: P(S.bottom, fl(0.5)), e3: P(S.bottom, fl(0.75)), e4: P(S.bottom, BOT_FLEX), e4h: P(S.bottom, BOT_FLEX - 1.5),
  unload: P(SP.unload),
  dn48: roll(SP.unload, SP.rollDown, 0.25, 48, 74, 2.8), dn32: roll(SP.unload, SP.rollDown, 0.5, 32, 70, 3.5), dn16: roll(SP.unload, SP.rollDown, 0.75, 16, 66, 4.3),
  rollDown: P(SP.rollDown),
  swingBack: P(onLeft({ c: 'flat', x: 36, lift: 7, w: 0 }, 6, 12, -6)),
  preLand: P(onLeft({ c: 'flat', x: 0, lift: 0.8, w: 0 }, 1, 6)),
  land: P(stand),
};
const TP = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p]));
const at = (id, f) => +(TP[id].start + (TP[id].end - TP[id].start) * f).toFixed(3);
const keyframes = [{ t: 0, pose: 'stand' }, { t: TP.setup.end, pose: 'stand' }, { t: at('step', 0.25), pose: 'lift' }, { t: at('step', 0.5), pose: 'reach' }, { t: at('step', 0.58), pose: 'up16' }, { t: at('step', 0.66), pose: 'up32' }, { t: at('step', 0.74), pose: 'up48' }, { t: at('step', 0.83), pose: 'heel' }, { t: TP.step.end, pose: 'top' },
  { t: at('lower', 0.35), pose: 'd33' }, { t: at('lower', 0.7), pose: 'd66' }, { t: TP.lower.end, pose: 'bottom' },
  { t: at('extDown', 0.25), pose: 'e1' }, { t: at('extDown', 0.5), pose: 'e2' }, { t: at('extDown', 0.75), pose: 'e3' }, { t: TP.extDown.end, pose: 'e4' }, { t: at('extUp', 0.12), pose: 'e4h' },
  { t: at('extUp', 0.4), pose: 'e3' }, { t: at('extUp', 0.6), pose: 'e2' }, { t: at('extUp', 0.8), pose: 'e1' }, { t: TP.extUp.end, pose: 'bottom' },
  { t: at('rise', 0.2), pose: 'r50' }, { t: at('rise', 0.375), pose: 'top' }, { t: at('rise', 0.45), pose: 'unload' }, { t: at('rise', 0.475), pose: 'dn48' }, { t: at('rise', 0.5), pose: 'dn32' }, { t: at('rise', 0.525), pose: 'dn16' }, { t: at('rise', 0.55), pose: 'rollDown' },
  { t: at('rise', 0.625), pose: 'swingBack' }, { t: at('rise', 0.725), pose: 'preLand' }, { t: TP.rise.end, pose: 'land' }, { t: meta.timeline.duration, pose: 'stand' }];
const ex = { schemaVersion: '1.0.0', rig: { ref: L.rigDef.rigId }, exercise: clone(meta.exercise), camera: meta.camera, props: meta.props, contacts: F.contacts,
  timeline: meta.timeline, poses, keyframes, activation: meta.activation, guides: meta.guides, checks: meta.checks };
ex.props = [{ id: 'dbR', kind: 'dumbbell', size: [32, 12, 12], attach: { joint: 'wrist_r', grip: 'end', offset: OFF } }];
const HEAD = /^(head|hair|ear_[rl]|jaw|nose|neck|brow_[rl]|eye_[rl])$/, BACKS = /^(chest|ribcage|traps_[rl]|spine.*|scapula_[rl]|lats_[rl])$/;
const pr = { head: 1e9, back: 1e9, handGap: [1e9, -1e9] };
{ const tl = R.buildTimeline(ex); for (let i = 0; i <= 600; i++) { const t = (i / 600) * tl.duration, W = R.evalPose(L.rig, tl.pose(t), ex.contacts);
  const h = T.dumbbellBody(W, 'r', 'end', HEAD, undefined, OFF); if (h.d < pr.head) { pr.head = +h.d.toFixed(2); pr.headAt = +t.toFixed(2); }
  const b = T.dumbbellBody(W, 'r', 'end', BACKS, undefined, OFF); if (b.d < pr.back) pr.back = +b.d.toFixed(2);
  const gap = V.len(V.sub(W.wrist_r.p, W.wrist_l.p)); pr.handGap = [Math.min(pr.handGap[0], r1(gap)), Math.max(pr.handGap[1], r1(gap))]; } }
const rep = F.report(ex), Wbt = F.fk(poses.bottom), Ws = F.fk(poses.stand), We = F.fk(poses.e4);
const kin = ex.exercise.kinematics, set = (p, f, v) => { const k = kin.find((x) => x.measure.startsWith(p)); if (k) k[f] = v; };
set('Step length', 'setup', 'Feet together (hip width)'); set('Step length', 'peak', `${STEP} cm forward (${r1(STEP - BACK)} cm between ankle centres once the back heel is up)`);
set('Front knee', 'setup', `≈${Math.round(F.kneeOf(Ws, 'r'))}° standing`); set('Front knee', 'peak', `≈${Math.round(F.kneeOf(Wbt, 'r'))}°`);
set('Back knee', 'setup', '–'); set('Back knee', 'peak', `≈${Math.round(F.kneeOf(Wbt, 'l'))}°, ${r1(Wbt.knee_l.p[1])} cm above the floor (knee joint centre)`);
set('Elbow flexion', 'setup', `≈${Math.round(T.elbowOf(Ws, 'r'))}° overhead`); set('Elbow flexion', 'peak', `≈${Math.round(T.elbowOf(We, 'r'))}° at the bottom of the extension; dumbbell ${pr.head} cm behind the head at the closest`);
set('Trunk inclination', 'setup', `≈${Math.round(F.trunkLean(Ws))}°`); set('Trunk inclination', 'peak', `≈${Math.round(F.trunkLean(Wbt))}°`);
set('Tempo', 'setup', 'Stand 0.8 s'); set('Tempo', 'peak', 'Step 0.8 s, 1.0 s down, extension 1.2 s down and 1.0 s up, 2.0 s back to standing');

let kneeMax = 0; for (const n in poses) kneeMax = Math.max(kneeMax, F.kneeOf(F.fk(poses[n]), 'r'), F.kneeOf(F.fk(poses[n]), 'l'));
ex.checks.measure = Object.assign({}, ex.checks.measure);
console.log(`Dumbbell Forward Lunge Triceps Extension: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)}\n  ${JSON.stringify(pr)}`);
if (pr.head < 0.5 || pr.back < 0) { console.error('FAIL: dumbbell clearance'); process.exitCode = 1; }
if (pr.handGap[1] - pr.handGap[0] > 1.5) { console.error('FAIL: hands drift apart'); process.exitCode = 1; }
if (rep.slide > 0.05) { console.error('FAIL: planted foot slides'); process.exitCode = 1; }
