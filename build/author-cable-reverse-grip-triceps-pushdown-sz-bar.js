// Cable Reverse Grip Triceps Pushdown (SZ bar):
// standing facing a high pulley, feet about hip width (planted leg contacts), knees soft, trunk upright to a slight
// forward lean. An SZ (EZ) cable bar (b8-07 shaped cable bar) is held UNDERHAND on the angled grips, about 32 cm apart.
// The upper arms stay pinned at the sides (the shoulder's plane and elevation are held, so the elbows do not move); the
// elbows straighten from about 90 degrees to nearly straight and return. The grip points stay on a line across the body
// (constant grip width), palms up when the forearms point forward and facing forward at the bottom. Bilateral (right arm
// solved, left mirrored). Copied from author-cable-pushdown.js with the palm reversed; bar mesh from
// src/gear/b8-07-cablebars.js (gear-b8-07.js).
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const F = require('./families/b3-shoulders');
const EQ = require('./families/equip');
const C = require('./families/eq-cable');
const M = require('./families/b7-05');
const GB = require('./families/gear-b8-07');
const ID = 'cable-reverse-grip-triceps-pushdown-sz-bar';
const meta = M.meta({
  id: ID, name: 'Cable Reverse Grip Triceps Pushdown (SZ bar)', url: '',
  aliases: ['Underhand EZ-bar cable pushdown', 'Reverse-grip SZ-bar triceps pressdown', 'Supinated cable pushdown (EZ bar)'], bodyPart: 'Upper arms (triceps)', secondary: ['Forearm extensors'], equipment: ['Cable machine (high pulley)', 'SZ (EZ) cable bar'],
  mechanics: 'Isolation (elbow extension)', plane: 'Sagittal', side: 'bilateral', cam: 'side',
  muscles: { target: ['triceps_r', 'triceps_l'], synergist: ['forearm_extensors_r', 'forearm_extensors_l'], stabilizer: ['lats_r', 'lats_l', 'core', 'forearm_flexors_r', 'forearm_flexors_l'], lengthened: [] },
  notes: { triceps_r: 'Prime mover of elbow extension; the underhand grip is often used to bias the medial head (clinical opinion; Boehler 2011 for pushdown activation).', triceps_l: 'Prime mover of elbow extension (Boehler 2011).', forearm_extensors_r: 'Hold the wrist straight against the underhand load (clinical opinion).', forearm_extensors_l: 'Hold the wrist straight against the underhand load (clinical opinion).', lats_r: 'Keep the elbows pinned to the sides (clinical opinion).', lats_l: 'Keep the elbows pinned to the sides (clinical opinion).', core: 'Keeps the trunk still (clinical opinion).', forearm_flexors_r: 'Grip the bar (clinical opinion).', forearm_flexors_l: 'Grip the bar (clinical opinion).' },
  breathing: { pattern: 'Exhale as the bar is pushed down, inhale as it rises.', cadence: 'About 1 s down, 0.4 s at the bottom, 2 s up' },
  rx: { reps: '12-15', tempo: '1-0.4-2-0.5', progression: 'Add a plate on the stack once 15 strict reps are easy' },
  phases: [
    { id: 'setup', label: 'Elbows at 90 degrees', end: 0.5, cue: 'Face the high pulley, SZ bar held underhand on the angled grips, elbows by the sides at about 90 degrees.', w: 0.25 },
    { id: 'push', label: 'Push down', end: 1.5, breath: 'exhale', cue: 'Breathe out and straighten the arms, pushing the bar down to the thighs.', w: 1 },
    { id: 'lockout', label: 'Arms straight', end: 1.9, cue: 'Arms straight without locking hard; squeeze the triceps.', w: 1 },
    { id: 'return', label: 'Return under control', end: 3.9, breath: 'inhale', cue: 'Breathe in and let the bar rise slowly, elbows still by the sides.', w: 0.4 },
    { id: 'reset', label: 'Pause', end: 4.4, cue: 'Pause with the forearms about level, then push again.', w: 0.25 },
  ],
  mistakes: [['Elbows drifting forward', 'Keep the elbows pinned by the sides.'], ['Bending the wrists back', 'Keep the wrists straight and firm; lighten the stack.'], ['Leaning over the bar', 'Stand tall; the arms do the work.'], ['Letting the bar fly up', 'Return slowly to about 90 degrees.']],
  kin: [['Elbow flexion', 'From about 90 degrees to nearly straight (clinical opinion; Boehler 2011)', ['boehler2011']], ['Upper arm', 'Held by the sides (clinical opinion)', []], ['Grip', 'Underhand SZ bar on the angled grips (clinical opinion)', []], ['Trunk', 'Upright or a slight forward lean, knees soft (clinical opinion)', []], ['Tempo', 'Controlled, slower return (clinical opinion)', []]],
  safety: { cautions: ['Use a lighter load than an overhand pushdown; the wrists are weaker in this grip.'], modify: ['Wrist discomfort: overhand grip or a rope.'], regressions: ['Band reverse-grip pushdown.'], progressions: ['Heavier stack.', 'Pause at the bottom.'] },
  act: { triceps_r: [0.12, 0.78], triceps_l: [0.12, 0.78], forearm_extensors_r: [0.15, 0.32], forearm_extensors_l: [0.15, 0.32], lats_r: [0.08, 0.15], lats_l: [0.08, 0.15], core: [0.1, 0.18], forearm_flexors_r: [0.15, 0.25], forearm_flexors_l: [0.15, 0.25] },
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.5, to: 1.5, label: 'Bar pushes down' }],
  checks: { plantedContacts: ['leg_r', 'leg_l'], stillJoints: ['elbow_r', 'elbow_l'] },
});

const ENV = (k, d) => +(process.env[k] ?? d);
const LEAN = ENV('LEAN', -3), UA_FWD = ENV('UAF', 12), GZ = 16, AXIAL = +(process.env.AXIAL ?? -30), TOP = 90, BOTTOM = ENV('BOT', 12);
const st = F.standing({ stance: 14, knee: 8, lean: LEAN });
const base = clone(st.pose);
base.ch.sc_r = { protract: 2, elevate: -2 }; base.ch.sc_l = clone(base.ch.sc_r);
base.ch.neck_c7 = { rot: 0, flex: 0 }; base.ch.head_c1 = { rot: 0, flex: 2 };
const W0 = L.fk(base, st.contacts), S = W0.shoulder_r.p;
// elbow at the side: upper arm UA_FWD degrees forward of vertical, in line with the shoulder
const a = UA_FWD * Math.PI / 180, E = V.add(S, V.scale([Math.sin(a), -Math.cos(a), 0], L.UA));
// underhand: palm faces up when the forearm points forward, forward when it hangs (perpendicular to the forearm, sagittal)
const PZ = +(process.env.PZ ?? -0.7), palmAt = (flex) => { const b = a + flex * Math.PI / 180; return V.norm([Math.cos(b), Math.sin(b), PZ]); };
// upper arm from a free solve at mid range, then held for every key
const mid = C.armR(base, st.contacts, { flex: 45, elbow: E, gripZ: GZ, axis: [0, 0, 1], palm: palmAt(45), guess: { plane: 20, elev: 8, axial: AXIAL, pron: 2, flex: 45 }, axialRef: AXIAL, wAxial: 0.3, wDev: 0.03 });
const FLEX = { top: TOP, d1: 70, d2: 45, d3: 25, d4: 14, bottom: BOTTOM };
const poses = {}, err = {};
let g = C.guessOf(mid);
for (const [name, flex] of Object.entries(FLEX)) {
  const p = C.armR(base, st.contacts, { flex, lockUA: true, gripZ: GZ, axis: [0, 0, 1], palm: palmAt(flex), guess: { ...g, flex }, axialRef: AXIAL, wAxial: 0.05, wDev: 0.03 });
  err[name] = p.__err; g = C.guessOf(p); poses[name] = C.mirrorArm(p);
}
poses.bottomHold = clone(poses.bottom);
const ph = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p])), D = meta.timeline.duration;
const keyframes = [{ t: 0, pose: 'top' }, { t: ph.push.start, pose: 'top' }, { t: 0.75, pose: 'd1' }, { t: 0.98, pose: 'd2' }, { t: 1.2, pose: 'd3' }, { t: 1.36, pose: 'd4' }, { t: ph.lockout.start, pose: 'bottom' },
  { t: ph.lockout.end, pose: 'bottomHold' }, { t: 2.25, pose: 'd4' }, { t: 2.6, pose: 'd3' }, { t: 3.05, pose: 'd2' }, { t: 3.5, pose: 'd1' }, { t: ph.reset.start, pose: 'top' }, { t: D, pose: 'top' }];

const ex = H.module_(meta, st.contacts, poses, keyframes);
ex.checks.measure = { name: 'kneeFlexion', min: 3, max: 15 };
// pulley in front of and above the bar's top position, so the cable runs in front of the face
const Wt = L.fk(poses.top, st.contacts), Wb = L.fk(poses.bottom, st.contacts), bt = EQ.barAt(Wt), bb = EQ.barAt(Wb);
const anchor = [r1(bt.c[0] + 2), 205, 0];
ex.props = [EQ.cableTower(anchor), GB.szBar(anchor, { width: 2 * GZ, length: 60 })];

// loop checks: feet, floor, channel jumps, cable line clear of the head, bar clear of the thighs, grip width
let barClr = { d: 1e9 }, elbowDrift = 0;
const BAR_HALF = 30, BAR_R = 1.5;
const rep = C.scan(ex, { line: (W) => [anchor, EQ.attachPoint(W, { two: true })] });
H.loopReport(ex, { probe: (W, pz, t) => {
  const b = EQ.barAt(W), c = EQ.segmentClear(W, V.add(b.c, V.scale(b.ax, BAR_HALF)), V.sub(b.c, V.scale(b.ax, BAR_HALF)), BAR_R, { skip: /^(hand|thumb|forearm)_/ });
  if (c.d < barClr.d) barClr = { d: +c.d.toFixed(2), id: c.id, t: +t.toFixed(2) };
  elbowDrift = Math.max(elbowDrift, V.len(V.sub(W.elbow_r.p, Wt.elbow_r.p)), V.len(V.sub(W.elbow_l.p, Wt.elbow_l.p)));
} });
C.gate(ID, rep, { minLine: 1 });
C.limits(poses);
if (barClr.d < 0) { console.error(`FAIL ${ID}: bar into the body ${JSON.stringify(barClr)}`); process.exitCode = 1; }
if (elbowDrift > 0.04) { console.error(`FAIL ${ID}: elbows move ${elbowDrift.toFixed(3)} cm`); process.exitCode = 1; }

const set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
const trunk = V.angle(V.sub(Wt.neck_c7.p, Wt.pelvis.p), [0, 1, 0]), uaAng = V.angle(V.sub(Wt.elbow_r.p, Wt.shoulder_r.p), [0, -1, 0]);
set('Elbow flexion', 'setup', `${d(C.elbowAng(Wt))} (forearms about level)`); set('Elbow flexion', 'peak', `${d(C.elbowAng(Wb))} (arms straight, not locked hard)`);
set('Upper arm', 'setup', `${d(uaAng)} forward of vertical, elbows at the sides`); set('Upper arm', 'peak', `Unchanged (elbows move ${elbowDrift.toFixed(2)} cm over the loop)`);
set('Grip', 'setup', `Underhand on the SZ angled grips, ${Math.round(bt.width)} cm apart`); set('Grip', 'peak', `Unchanged (${rep.gripWidth.join('-')} cm)`);
set('Trunk', 'setup', `${d(trunk)} forward lean, knees soft`); set('Trunk', 'peak', 'Unchanged');
set('Tempo', 'setup', 'Pause 0.5 s with the elbows at 90 degrees'); set('Tempo', 'peak', '1 s down, 0.4 s at the bottom, 2 s up');
console.log(`${ID}: wrote ${L.write(ex)}\n  mid ${JSON.stringify(mid.__err)} ${JSON.stringify(mid.ch.shoulder_r)} keys ${JSON.stringify(err)}\n  bar top ${bt.c.map(r1)} bottom ${bb.c.map(r1)} anchor ${anchor}\n  ${JSON.stringify(rep)}\n  barClear ${JSON.stringify(barClr)} elbowDrift ${elbowDrift.toFixed(3)}`);
