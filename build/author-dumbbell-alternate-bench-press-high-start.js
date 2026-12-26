// Dumbbell Alternate Bench Press (high start):
// lying on a flat bench, glutes on the seat, upper back and head on the pad, feet planted (leg
// contacts). Both dumbbells start pressed straight up over the shoulders (palms toward the feet). The right dumbbell lowers
// (forearm vertical, elbow about 45 degrees from the trunk) to beside the chest, pauses and presses back up while the left
// arm holds straight overhead; then the left does the same. One rep per arm per loop. b6-04.js benchPress press path
// (pressPathAx, pronated grip) with the alternating keys of floorPress (altKeys, combine) on the b3-chest flat bench.
// Bilateral loop; the left arm's keys mirror the right's.
const L = require('./lib');
const { r1 } = L;
const C = require('./families/b3-chest');
const F = require('./families/b6-04');
const P = require('./families/b4-benchpress');
const H = require('./families/hips');
const meta = require('./meta/dumbbell-alternate-bench-press-high-start.json');

const FLARE = +(process.env.FLARE ?? 45), DIP = +(process.env.DIP ?? 18), TT = [0.03, 1, 0.06];
const T = C.phaseT(meta), bb = C.benchBase(0, { footZ: 24 }), { B, contacts, foot } = bb, base = bb.base;
const W0 = L.fk(base, contacts);
const raw = F.pressPathAx(base, { flare: FLARE, dip: DIP, topDir: TT, axAt: F.AX.pronated, n: 6 });
const settleRaw = F.pressPathAx(base, { flare: FLARE, dip: DIP - 1.5, topDir: TT, axAt: F.AX.pronated, n: 1, seeds: [{ shoulder_r: raw[0].pose.ch.shoulder_r, elbow_r: raw[0].pose.ch.elbow_r, wrist_r: raw[0].pose.ch.wrist_r }] })[0].pose;
const top = raw[6].pose, poses = { both: F.combine(base, top, top) };
raw.forEach((k, i) => { poses[`R${i}`] = F.combine(base, k.pose, top); poses[`L${i}`] = F.combine(base, top, k.pose); });
poses.Rhold = F.combine(base, settleRaw, top); poses.Lhold = F.combine(base, top, settleRaw);
delete poses.R6; delete poses.L6;
for (const p of Object.values(poses)) p.ik = L.clone(base.ik);
const keyframes = F.altKeys(meta, 6);
const ex = H.module_(meta, contacts, poses, keyframes);
ex.props.find((p) => p.id === 'bench').center = B.prop.center;
const sw = C.sweep(ex, B, { grips: [{ side: 'r', grip: 'handle' }, { side: 'l', grip: 'handle' }] });
const Wt = L.fk(poses.both, contacts), Wb = L.fk(poses.R0, contacts);
const m = { W0, sw, fit: C.benchFit(B, W0), elbowTop: C.elbowFlexOf(Wt), elbowBot: C.elbowFlexOf(Wb), flare: C.elbowFlare(Wb), dip: C.armDip(Wb), costs: raw.map((k) => +k.pose.__cost.toFixed(3)) };
const d = F.d0, ph = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p])), du = (id) => r1(ph[id].end - ph[id].start);
const set = H.setKin(ex);
set('Elbow flexion', 'setup', `${d(m.elbowTop)} (both arms straight, not locked)`); set('Elbow flexion', 'peak', `${d(m.elbowBot)} at the bottom of each arm's rep`);
set('Elbow flare', 'setup', 'Arms vertical over the shoulders'); set('Elbow flare', 'peak', `${d(m.flare)} from the trunk at the bottom; upper arm ${d(m.dip)} below the back plane`);
set('Opposite arm', 'setup', 'Both arms straight over the shoulders (high start)'); set('Opposite arm', 'peak', `Holds straight (elbow ${d(m.elbowTop)}) while the other arm works`);
set('Knee flexion', 'setup', `${d(H.kneeOf(W0, 'r'))}, feet ${2 * foot[2]} cm apart`); set('Knee flexion', 'peak', 'Unchanged (feet planted)');
set('Tempo', 'setup', `Both up ${du('setup')} s`); set('Tempo', 'peak', `Per arm ${du('lowerR')} s down, ${du('bottomR')} s pause, ${du('pressR')} s up`);
P.finish(ex, 'Dumbbell Alternate Bench Press (high start)', m, `top elbow ${m.elbowTop.toFixed(0)} bottom elbow ${m.elbowBot.toFixed(0)} flare ${m.flare.toFixed(0)} dip ${m.dip.toFixed(0)} costs ${m.costs}`);
if (Math.max(...m.costs) > 2) { console.error('FAIL: press key not solved'); process.exitCode = 1; }
