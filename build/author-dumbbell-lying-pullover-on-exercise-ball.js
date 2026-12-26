// Dumbbell Lying Pullover on Exercise Ball:
// bridge ("table top") with the upper back and head on a 55 cm stability ball, hips lifted level with the
// shoulders, knees about 90 degrees and feet planted hip width (leg contacts). One dumbbell over the chest with both palms
// cupping the top plate (as the bench pullover); arms nearly straight with a soft fixed bend; the dumbbell lowers in an
// arc behind the head until the arms are about in line with the body, pauses in the stretch, then is pulled back over
// the chest while the hips stay up. Bilateral (symmetric arms). Families b8-18-ball.js (tabletop, pullover key, sweep).
const L = require('./lib');
const { V, R, r1, clone } = L;
const C = require('./families/b3-chest');
const H = require('./families/hips');
const BB = require('./families/b8-18-ball');
const { derive, GV } = require('./families/b8-18');
const meta = derive('dumbbell-pullover', {
  id: 'dumbbell-lying-pullover-on-exercise-ball', name: 'Dumbbell Lying Pullover on Exercise Ball', url: GV(13790, 'dumbbell-lying-pullover-on-exercise-ball'),
  aliases: ['Stability ball dumbbell pullover', 'Swiss ball pullover', 'Table-top dumbbell pullover on a ball'],
  ex: { equipment: ['Dumbbell', 'Stability ball'], secondaryBodyParts: ['Back (latissimus dorsi)', 'Hips (glutes)', 'Core'] },
  cues: {
    setup: 'Sit on the ball, walk the feet out and roll back until the upper back and head rest on it; lift the hips level with the knees and shoulders, feet hip width. Hold one dumbbell over the chest with both palms cupping the top plate.',
    lower: 'Breathe in and lower the dumbbell in an arc behind your head, elbows softly bent, hips staying up.',
    bottom: 'Stop when the arms are about in line with the body and the lats and chest feel a stretch; ribs down, hips level.',
    press: 'Breathe out and pull the dumbbell back along the same arc until it is over the chest.',
    reset: 'Pause over the chest, glutes squeezed, then go again.',
  },
  mistakes: [['Hips sagging toward the floor', 'Squeeze the glutes and keep knees, hips and shoulders level.'], ['Bending and straightening the elbows', 'Keep the same soft elbow bend through the whole arc.'], ['Ball rolling away', 'Feet hip width or wider, weight through the heels, move slowly.'], ['Lowering too far, too fast', 'Lower slowly to about arms in line with the body.']],
  kin: { Bench: ['Ball position', 'Upper back and head on the ball, hips level with the shoulders (table top) (clinical opinion); unstable-surface work raises trunk muscle demand (Escamilla 2016)', ['escamilla2016']] },
  addSources: ['escamilla2016'],
  mod: (m) => {
    const e = m.exercise; e.muscles.stabilizer.push('glute_max_r', 'glute_max_l', 'hamstrings_r', 'hamstrings_l');
    for (const k of ['glute_max_r', 'glute_max_l', 'hamstrings_r', 'hamstrings_l']) { m.activation[k] = m.activation.core.map(([t, v]) => [t, +(v * (k.startsWith('glute') ? 1.4 : 1)).toFixed(2)]); e.muscleNotes[k] = k.startsWith('glute') ? 'Hold the hips up level with the shoulders (bridge) the whole set.' : 'Help hold the bridge.'; }
    e.safety.cautions = e.safety.cautions.filter((c) => !c.startsWith('Get into position')); e.safety.cautions.unshift('Use an exercise-rated ball inflated firm, on a non-slip floor; start light while learning the balance (clinical opinion).');
    e.safety.modify = ['Ball unsteady: feet wider.', 'Limited overhead mobility: shorten the arc.']; e.safety.progressions = ['Slower lowering with a pause in the stretch.', 'Dumbbell pullover with hip extension on the ball.'];
    m.props = [m.props.find((p) => p.id === 'dbR')];
  },
});
const ELBOW = 10, DIP = +(process.env.DIP ?? -18), N = 7;
const T = C.phaseT(meta), tt = BB.tabletop({ headGap: +(process.env.HG ?? 1.5) }), { base, contacts, foot, ball } = tt;
const path = []; let prev = null;
for (let i = 0; i <= N; i++) { const q = BB.pulloverKey(base, i / N, prev, { elbow: ELBOW, dip: DIP, contacts }); path.push({ f: 1 - i / N, pose: q, cost: q.__k }); prev = q; }
path.reverse();
const settle = BB.pulloverKey(base, 0.985, path[1].pose, { elbow: ELBOW, dip: DIP, contacts });
for (const k of [...path.map((p) => p.pose), settle]) delete k.__k;
const { poses, keyframes } = C.repKeys(path, T, settle);
const ex = H.module_(meta, contacts, poses, keyframes);
ex.props = [ball.prop, BB.pullDbProp()];
let shR = [999, -999];
const flexOf = (W) => { const F2 = C.trunkFrame(W), ua = V.norm(V.sub(W.elbow_r.p, W.shoulder_r.p)); return Math.atan2(V.dot(ua, F2.u), V.dot(ua, F2.v)) / R.DEG + 90; };
const rep = BB.ballSweep(ex, ball, { grips: [{ side: 'r', grip: BB.PULL.grip, off: BB.PULL.off, skip: [/^(hand|thumb|forearm)_[rl]$/] }], rest: ['chest', 'traps_r', 'traps_l', 'hair', 'head', 'neck', 'ribcage'], probe: (W) => { const s = flexOf(W); shR = [Math.min(shR[0], s), Math.max(shR[1], s)]; } });
const W0 = L.fk(base, contacts), Wt = L.fk(poses.top, contacts), Wb = L.fk(poses.bottom, contacts), set = H.setKin(ex), dd = (v) => `≈${Math.round(v)}°`, dbB = C.dbAt(Wb, 'r', BB.PULL.grip, BB.PULL.off);
const hipLine = (W) => Math.round(V.angle(V.sub(W.neck_c7.p, W.pelvis.p), V.sub(W.knee_r.p, W.pelvis.p)));
set('Ball position', 'setup', `${ball.prop.size[0]} cm ball under the upper back, head resting back on it; hips ${r1(W0.pelvis.p[1])} cm high, knee-hip-shoulder angle ${hipLine(W0)}°`); set('Ball position', 'peak', 'Unchanged (hips held up)');
set('Shoulder flexion', 'setup', `${dd(flexOf(Wt))} (arms over the chest)`); set('Shoulder flexion', 'peak', `${dd(flexOf(Wb))} at the bottom (arms aimed ${Math.abs(DIP)}° above the line of the back)`);
set('Elbow flexion', 'setup', `${dd(C.elbowFlexOf(Wt))}`); set('Elbow flexion', 'peak', `${dd(C.elbowFlexOf(Wb))}, unchanged through the arc`);
set('Grip', 'setup', 'Both palms on the top plate'); set('Grip', 'peak', `Dumbbell behind the head, lowest point ${r1(Math.min(...dbB.ends.map((e) => e[1])) - dbB.r)} cm above the floor`);
set('Knee flexion', 'setup', `${dd(H.kneeOf(W0, 'r'))}, feet ${2 * foot[2]} cm apart`); set('Knee flexion', 'peak', 'Unchanged (feet planted)');
set('Tempo', 'setup', `Top ${T.h} s`); set('Tempo', 'peak', `${r1(T.b - T.h)} s down, ${r1(T.p - T.b)} s stretch, ${r1(T.r - T.p)} s up, ${r1(T.D - T.r)} s over the chest`);
const tf = V.angle(V.sub(W0.neck_c7.p, W0.pelvis.p), [0, 1, 0]);
ex.checks.measure = { name: 'trunkFlexion', min: Math.floor(tf - 3), max: Math.ceil(tf + 3) };
console.log(`Dumbbell Lying Pullover on Exercise Ball: wrote ${L.write(ex)}\n  shoulder ${shR.map(r1)} costs ${path.map((k) => k.cost.toFixed(3)).join(',')}\n  ${JSON.stringify(rep)}`);
if (rep.slide > 0.05 || rep.floor < -0.5 || rep.dbFloor < 0 || rep.dbBody > 0.5 || rep.dbBall < 0.5 || rep.bodyBall < -0.5 || rep.rest[0] < -1) { console.error('FAIL: contact or clearance'); process.exitCode = 1; }
