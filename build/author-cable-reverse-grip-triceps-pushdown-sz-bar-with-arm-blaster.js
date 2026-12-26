// Cable Reverse Grip Triceps Pushdown (SZ-bar) (with arm blaster):
// standing facing a high pulley,
// feet about hip width (planted leg contacts), knees soft, trunk upright. An SZ (EZ-curl) cable bar is held underhand
// (palms up, reverse grip) on its inner angled grips, about 30 cm between the hands; an arm blaster (a rigid plate across
// the front of the trunk on a neck strap) locks the elbows at the sides, so the upper arms do not move at all. The elbows
// straighten from about 90 degrees to nearly straight and return. The SZ bar is drawn as a straight 50 cm cable bar (the
// library has no angled cable bar); the arm blaster is drawn by the package plug-in src/gear/b8-32-blaster.js (a plate
// on the 'plate' held item, body-mounted on the trunk). Built like author-cable-pushdown.js with the palm turned up.
// Bilateral (right arm solved, left mirrored). Family build/families/b8-32.js.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const SH = require('./families/b3-shoulders');
const EQ = require('./families/equip');
const C = require('./families/eq-cable');
const F = require('./families/b8-32');
const ID = 'cable-reverse-grip-triceps-pushdown-sz-bar-with-arm-blaster';
const meta = F.meta({
  id: ID, name: 'Cable Reverse Grip Triceps Pushdown (SZ-bar) (with arm blaster)', aliases: ['Reverse-grip EZ-bar cable pushdown with arm blaster', 'Underhand SZ-bar pushdown, arm blaster', 'Supinated cable pushdown with arm blaster'],
  ref: F.gv(5416, 'cable-reverse-grip-triceps-pushdown-sz-bar-with-arm-blaster', 'Cable Reverse Grip Triceps Pushdown (SZ-bar) (with arm blaster)', 'animated-gifs'),
  bodyPart: 'Upper arms (triceps)', secondary: ['Forearms'], equipment: ['Cable machine (high pulley)', 'SZ (EZ-curl) cable bar', 'Arm blaster'],
  difficulty: 'Beginner', mechanics: 'Isolation (elbow extension, underhand grip)', plane: 'Sagittal', laterality: 'Bilateral, symmetric',
  muscles: { target: ['triceps*'], synergist: [], stabilizer: ['forearm_flexors*', 'forearm_extensors*', 'lats*', 'post_deltoid*', 'core'] },
  notes: { triceps: 'Prime mover: straightens the elbows; the reverse grip is often said to favour the medial head (clinical opinion).', forearm_flexors: 'Hold the underhand grip.', forearm_extensors: 'Keep the wrists straight against the palms-up load.', lats: 'Hold the upper arms against the arm blaster.', post_deltoid: 'Hold the upper arms back at the sides.', core: 'Keeps the trunk still.' },
  breathing: ['Breathe out as you push down, breathe in as the bar comes up.', 'About 1 s down, short hold, 2 s up'],
  rx: ['2-4', '10-15', '1-0.4-2-0.5 (down-hold-up-pause, seconds)', '1-2 times a week', 'Add reps, then load (the reverse grip needs lighter loads than the overhand pushdown)'],
  phases: [
    ['setup', 'Elbows at 90 degrees', 'natural', 0.3, 'Stand facing the high pulley, the arm blaster across the front of the trunk; hold the SZ bar underhand, elbows bent about 90 degrees against the blaster.'],
    ['push', 'Push down', 'exhale', 0.95, 'Breathe out and push the bar down by straightening the elbows, palms up, wrists straight.'],
    ['lockout', 'Arms straight', 'hold', 1, 'Hold the arms straight for a moment, elbows still against the blaster.'],
    ['return', 'Return under control', 'inhale', 0.55, 'Breathe in and let the bar rise slowly to elbows at about 90 degrees.'],
    ['reset', 'Pause', 'natural', 0.3, 'Pause, then repeat.'],
  ],
  mistakes: [['Wrists bending back', 'Keep the wrists straight; lighten the load.'], ['Leaning over the bar', 'Stand tall; the arm blaster keeps the elbows, the trunk must stay still too.'], ['Letting the bar rise past 90 degrees', 'Stop with the forearms about level.'], ['Grip too wide', 'Use the inner angled grips of the SZ bar.']],
  kin: [['Elbow flexion', 'From about 90 degrees to straight (clinical opinion)'], ['Upper arm', 'Locked at the sides by the arm blaster; with the arm at the side the long head carried the most force in a model and EMG study (Kholinne 2018)', ['kholinne2018']], ['Grip', 'Underhand (supinated) on the inner grips of an SZ bar (clinical opinion)'], ['Trunk', 'Upright, still (clinical opinion)'], ['Tempo', 'Controlled, about 1 s down and 2 s up (clinical opinion)']],
  sources: ['kholinne2018'],
  safety: { cautions: ['Stop if sharp pain, numbness or tingling occurs.', 'Wrist or elbow pain with the palms up: switch to a rope or overhand grip.'], modify: ['Shorter range at the top.'], regressions: ['Lighter stack.', 'Without the arm blaster.'], progressions: ['Pause 1 s at the bottom.', 'Slower 3 s return.'] },
  camera: 'threeQuarter', cameraOver: { threeQuarter: { yaw: 12, pitch: 10, label: '3/4' } }, planted: ['leg_r', 'leg_l'], still: ['elbow_r', 'elbow_l'], measure: 'kneeFlexion',
  guides: [{ id: 'wristPath', kind: 'path', joint: 'wrist_r', from: 0.5, to: 1.5, label: 'Forearms swing down, elbows locked' }, { id: 'elbowAngle', kind: 'jointAngle', joint: 'elbow_r', normBand: [0, 15], label: 'Arms straight at the bottom' }],
}, 'cable-pushdown');

const ENV = (k, dflt) => +(process.env[k] ?? dflt);
const UA_FWD = ENV('UAF', 8), GZ = 15, AXIAL = ENV('AXIAL', -15), TOP = 90, BOTTOM = ENV('BOT', 12);
const st = SH.standing({ stance: 14, knee: 8, lean: -2 });
const base = clone(st.pose);
base.ch.sc_r = { protract: 0, elevate: -2 }; base.ch.sc_l = clone(base.ch.sc_r);
base.ch.neck_c7 = { rot: 0, flex: 0 }; base.ch.head_c1 = { rot: 0, flex: 4 };
const W0 = L.fk(base, st.contacts), S = W0.shoulder_r.p;
const a = UA_FWD * Math.PI / 180, E = V.add(S, V.scale([Math.sin(a), -Math.cos(a), 0], L.UA));
// palm faces UP when the forearm points forward, forward when it hangs (underhand)
const palmAt = (flex) => { const b = a + flex * Math.PI / 180; return [Math.cos(b), Math.sin(b), 0]; };
const mid = C.armR(base, st.contacts, { flex: 45, elbow: E, gripZ: GZ, axis: [0, 0, 1], palm: palmAt(45), guess: { plane: 40, elev: 6, axial: AXIAL, pron: 10, flex: 45 }, axialRef: AXIAL, wAxial: 0.3, wDev: 0.03 });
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
const Wt = L.fk(poses.top, st.contacts), Wb = L.fk(poses.bottom, st.contacts), bt = EQ.barAt(Wt);
const anchor = [r1(bt.c[0] + 2), 205, 0];
const blaster = F.blasterProp(Wt);
ex.props = [EQ.cableTower(anchor), { id: 'bar', kind: 'cable', attachment: 'bar', size: [50, 3, 3], anchor, attach: { joint: 'wrist_r', with: 'wrist_l' } }, blaster];
let barClr = { d: 1e9 }, elbowDrift = 0;
const rep = C.scan(ex, { line: (W) => [anchor, EQ.attachPoint(W, { two: true })] });
H.loopReport(ex, { probe: (W, pz, t) => {
  const b = EQ.barAt(W), c = EQ.segmentClear(W, V.add(b.c, V.scale(b.ax, 25)), V.sub(b.c, V.scale(b.ax, 25)), 1.5, { skip: /^(hand|thumb|forearm)_/ });
  if (c.d < barClr.d) barClr = { d: +c.d.toFixed(2), id: c.id, t: +t.toFixed(2) };
  elbowDrift = Math.max(elbowDrift, V.len(V.sub(W.elbow_r.p, Wt.elbow_r.p)), V.len(V.sub(W.elbow_l.p, Wt.elbow_l.p)));
} });
C.gate(ID, rep, { minLine: 1 });
C.limits(poses);
if (barClr.d < 0) { console.error(`FAIL ${ID}: bar into the body ${JSON.stringify(barClr)}`); process.exitCode = 1; }
if (elbowDrift > 0.04) { console.error(`FAIL ${ID}: elbows move ${elbowDrift.toFixed(3)} cm`); process.exitCode = 1; }
const set = H.setKin(ex), d = F.d;
const uaAng = V.angle(V.sub(Wt.elbow_r.p, Wt.shoulder_r.p), [0, -1, 0]);
set('Elbow flexion', 'setup', `${d(C.elbowAng(Wt))} (forearms about level)`); set('Elbow flexion', 'peak', `${d(C.elbowAng(Wb))} (arms straight)`);
set('Upper arm', 'setup', `${d(uaAng)} forward of vertical, elbows against the arm blaster`); set('Upper arm', 'peak', `Unchanged (elbows move ${elbowDrift.toFixed(2)} cm)`);
set('Grip', 'setup', `Underhand, ${Math.round(bt.width)} cm between the hands`); set('Grip', 'peak', `Unchanged (${rep.gripWidth.join('-')} cm)`);
set('Trunk', 'setup', 'Upright, knees soft'); set('Trunk', 'peak', 'Unchanged');
set('Tempo', 'setup', 'Pause 0.5 s with the elbows at 90 degrees'); set('Tempo', 'peak', '1 s down, 0.4 s at the bottom, 2 s up');
F.setMeasure(ex, 'kneeFlexion');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  blaster ${JSON.stringify(blaster.params)}\n  mid ${JSON.stringify(mid.__err)} ${JSON.stringify(mid.ch.shoulder_r)} wrist ${JSON.stringify(poses.top.ch.wrist_r)} keys ${JSON.stringify(err)}\n  ${JSON.stringify(rep)}\n  barClear ${JSON.stringify(barClr)} elbowDrift ${elbowDrift.toFixed(3)}`);
