// Resistance Band Kneeling Elbow Extension.
// Tall kneeling on a mat facing a pull-up bar,
// both knees down about hip width, toes tucked, hips over the knees (planted leg contacts, b5-cablepush tallKneel). A band
// is looped over the bar and held in both hands, overhand. The upper arms stay pinned at the sides; only the elbows move,
// straightening from about 90 degrees to nearly straight against the band, then bending back under control. Bilateral.
// The arm keys are the band pushdown's (author-resistance-band-triceps-pushdown.js, eq-cable armR with the upper arm
// locked) solved on the kneeling base; the bar is lowered to suit the kneeling height.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const F = require('./families/b3-shoulders');
const EQ = require('./families/equip');
const C = require('./families/eq-cable');
const CP = require('./families/b5-cablepush');
const D9 = require('./families/b7-09');
const X6 = require('./families/b6-14');
const meta = D9.mkMeta('resistance-band-triceps-pushdown', {
  id: 'resistance-band-kneeling-elbow-extension', name: 'Resistance Band Kneeling Elbow Extension', url: '',
  aliases: ['Kneeling band triceps pushdown', 'Tall-kneeling band elbow extension', 'Kneeling band pressdown'],
  exercise: { equipment: ['Resistance band', 'Pull-up bar (band anchor)', 'Mat'] },
  cues: [
    'Kneel tall facing the bar, knees hip width, toes tucked; band over the bar, hands overhand, elbows at the sides bent to 90 degrees.',
    'Breathe out and push the hands down until the arms are straight; elbows stay at the sides.',
    'Squeeze the backs of the arms with the arms straight.',
    'Breathe in and let the forearms come back up slowly against the band.',
    'Stop at about 90 degrees; hips stay over the knees.',
  ],
  mistakes: [['Elbows drifting forward', 'Pin the elbows to the sides; only the forearms move.'], ['Sitting back on the heels', 'Squeeze the glutes and keep the hips over the knees.'], ['Leaning over the hands', 'Kneel tall with a slight forward lean only.'], ['Letting the band snap the hands up', 'Return over about 2 s.']],
  safety: { cautions: ['Make sure the band is secure over the bar before loading it.', 'Kneel on a mat or pad to protect the knees.'], regressions: ['Lighter band.'], progressions: ['Stronger band.', 'Standing band pushdown.'] },
});
const ENV = (k, d) => +(process.env[k] ?? d);
const LEAN = ENV('LEAN', -3), UA_FWD = ENV('UAF', 12), GZ = 18, AXIAL = -60, TOP = 90, BOTTOM = ENV('BOT', 8);
const st = CP.tallKneel({ width: 11, toePitch: 78 });
const base = clone(st.pose);
base.ch.sc_r = { protract: 2, elevate: -2 }; base.ch.sc_l = clone(base.ch.sc_r);
base.ch.neck_c7 = { rot: 0, flex: 0 }; base.ch.head_c1 = { rot: 0, flex: 2 };
const W0 = L.fk(base, st.contacts), S = W0.shoulder_r.p;
// elbow at the side: upper arm UA_FWD degrees forward of vertical, in line with the shoulder
const a = UA_FWD * Math.PI / 180, E = V.add(S, V.scale([Math.sin(a), -Math.cos(a), 0], L.UA));
// palm faces down when the forearm points forward, back when it hangs: perpendicular to the forearm in the sagittal plane
const palmAt = (flex) => { const b = a + flex * Math.PI / 180; return [-Math.cos(b), -Math.sin(b), 0]; };
// upper arm from a free solve at mid range, then held for every key
const mid = C.armR(base, st.contacts, { flex: 45, elbow: E, gripZ: GZ, axis: [0, 0, 1], palm: palmAt(45), guess: { plane: 60, elev: 6, axial: AXIAL, pron: 165, flex: 45 }, axialRef: AXIAL, wAxial: 0.3, wDev: 0.03 });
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
// band looped over a pull-up bar in front of and above the hands' top position, so the strands run in front of the face
const B5 = require('./families/b5-bandpush');
const Wt = L.fk(poses.top, st.contacts), Wb = L.fk(poses.bottom, st.contacts), bt = EQ.barAt(Wt), bb = EQ.barAt(Wb);
const BAR_X = r1(bt.c[0] + 4), BAR_H = ENV('BAR', 180), pb = EQ.pullupBar({ x: BAR_X, height: BAR_H });
const anchor = [BAR_X, BAR_H - 1.6, 0]; // under the bar, where the loop hangs
ex.props = [pb.prop, B5.bandTwoHand({ anchor, color: B5.COLOR.medium })];

// loop checks: feet, floor, channel jumps, both band strands clear of the face and body
let elbowDrift = 0;
const rep = C.scan(ex, {}); // feet, floor, channel jumps, hand distance
const brep = B5.scanBands(ex, { planted: ['leg_r', 'leg_l'], probe: (W) => {
  elbowDrift = Math.max(elbowDrift, V.len(V.sub(W.elbow_r.p, Wt.elbow_r.p)), V.len(V.sub(W.elbow_l.p, Wt.elbow_l.p)));
} });
rep.line = { d: 1e9 }; C.gate('resistance-band-kneeling-elbow-extension', rep, { checkWidth: false });
B5.gateBands('resistance-band-kneeling-elbow-extension', brep, { minClear: 1 });
C.limits(poses);
if (elbowDrift > 0.04) { console.error(`FAIL resistance-band-kneeling-elbow-extension: elbows move ${elbowDrift.toFixed(3)} cm`); process.exitCode = 1; }

const set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
const trunk = V.angle(V.sub(Wt.neck_c7.p, Wt.pelvis.p), [0, 1, 0]), uaAng = V.angle(V.sub(Wt.elbow_r.p, Wt.shoulder_r.p), [0, -1, 0]);
set('Elbow flexion', 'setup', `${d(C.elbowAng(Wt))} (forearms about level)`); set('Elbow flexion', 'peak', `${d(C.elbowAng(Wb))} (arms straight, not locked hard)`);
set('Upper arm', 'setup', `${d(uaAng)} forward of vertical, elbows at the sides`); set('Upper arm', 'peak', `Unchanged (elbows move ${elbowDrift.toFixed(2)} cm over the loop)`);
set('Grip', 'setup', `Overhand on the band, ${Math.round(bt.width)} cm between the hands`); set('Grip', 'peak', `About the same (${rep.gripWidth.join('-')} cm)`);
set('Band', 'setup', `Looped over a pull-up bar ${BAR_H} cm high, ${r1(BAR_X - Wt.pelvis.p[0])} cm in front of the pelvis; strands ${brep.bandLen[0]} cm`); set('Band', 'peak', `Strands ${brep.bandLen[1]} cm with the arms straight; at least ${r1(brep.band.d)} cm from the face and body`);
set('Trunk', 'setup', `Tall kneeling, ${d(trunk)} forward lean, hips over the knees`); set('Trunk', 'peak', 'Unchanged');
set('Tempo', 'setup', 'Pause 0.5 s with the elbows at 90 degrees'); set('Tempo', 'peak', '1 s down, 0.4 s at the bottom, 2 s up');
X6.fitMeasure(ex, 'kneeFlexion', 3);
console.log(`Resistance Band Kneeling Elbow Extension: wrote ${L.write(ex)}\n  mid ${JSON.stringify(mid.__err)} ${JSON.stringify(mid.ch.shoulder_r)} keys ${JSON.stringify(err)}\n  hands top ${bt.c.map(r1)} bottom ${bb.c.map(r1)} anchor ${anchor}\n  ${JSON.stringify(rep)}\n  band ${JSON.stringify(brep.band)} len ${brep.bandLen} elbowDrift ${elbowDrift.toFixed(3)}`);
