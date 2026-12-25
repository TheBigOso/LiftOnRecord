// Dumbbell Pullover Hip Extension on Exercise Ball:
// upper back and head on a 55 cm stability ball, knees bent and feet planted hip width (leg contacts),
// one dumbbell over the chest with both palms cupping the top plate. As the dumbbell lowers in an arc behind the head the
// hips sink toward the floor (the body tilts about the upper-back contact on the ball, about 24 degrees); as the dumbbell is
// pulled back over the chest the hips drive up into a full bridge (table top), squeeze, repeat. Bilateral. Families
// b8-18-ball.js (tabletop, rotAbout, pullover key, sweep).
const L = require('./lib');
const { V, R, r1, clone } = L;
const C = require('./families/b3-chest');
const H = require('./families/hips');
const BB = require('./families/b8-18-ball');
const { derive, GV } = require('./families/b8-18');
const meta = derive('dumbbell-pullover', {
  id: 'dumbbell-pullover-hip-extension-on-exercise-ball', name: 'Dumbbell Pullover Hip Extension on Exercise Ball', url: GV(13791, 'dumbbell-pullover-hip-extension-on-exercise-ball'),
  aliases: ['Stability ball pullover with bridge', 'Swiss ball pullover to hip extension', 'Ball bridge pullover'],
  ex: { equipment: ['Dumbbell', 'Stability ball'], secondaryBodyParts: ['Hips (glutes)', 'Back (latissimus dorsi)', 'Core'], mechanics: 'Compound (shoulder extension with hip extension)', difficulty: 'Intermediate' },
  cues: {
    setup: 'Upper back and head on the ball, feet hip width and flat, hips up level with the knees and shoulders. Hold one dumbbell over the chest with both palms cupping the top plate.',
    lower: 'Breathe in and lower the dumbbell in an arc behind your head while the hips sink slowly toward the floor.',
    bottom: 'Arms about in line with the body behind the head, hips low; feel the stretch, ribs down.',
    press: 'Breathe out, pull the dumbbell back over the chest and drive the hips up through the heels into a straight bridge.',
    reset: 'Squeeze the glutes at the top with the dumbbell over the chest, then go again.',
  },
  mistakes: [['Arching the low back at the top', 'Stop the hips at a straight line from knees to shoulders; ribs down.'], ['Bending and straightening the elbows', 'Keep the same soft elbow bend through the whole arc.'], ['Ball rolling away', 'Feet hip width or wider, weight through the heels, move slowly.'], ['Hips and arms out of sync', 'The hips reach the top as the dumbbell arrives over the chest.']],
  kin: { Bench: ['Ball position and hips', 'Upper back on the ball; hips sink as the arms go overhead and rise to a straight bridge as they return (clinical opinion); bridging excites the gluteus maximus (Lehecka 2017); supine Swiss-ball work raises hip and trunk demand (Escamilla 2016)', ['lehecka2017', 'escamilla2016']] },
  addSources: ['lehecka2017', 'escamilla2016'],
  mod: (m) => {
    const e = m.exercise; e.muscles.target.push('glute_max_r', 'glute_max_l'); e.muscles.synergist.push('hamstrings_r', 'hamstrings_l');
    for (const k of ['glute_max_r', 'glute_max_l', 'hamstrings_r', 'hamstrings_l']) { m.activation[k] = m.activation.pec_r.map(([t, v]) => [t, +Math.min(0.9, v * (k.startsWith('glute') ? 1.1 : 0.7)).toFixed(2)]); e.muscleNotes[k] = k.startsWith('glute') ? 'Extend the hips to drive the bridge up as the dumbbell returns (Lehecka 2017).' : 'Help extend the hips in the bridge.'; }
    e.safety.cautions = e.safety.cautions.filter((c) => !c.startsWith('Get into position')); e.safety.cautions.unshift('Use an exercise-rated ball inflated firm, on a non-slip floor; start light while learning the balance (clinical opinion).');
    e.safety.modify = ['Ball unsteady: feet wider.', 'Limited overhead mobility: shorten the arc.']; e.safety.regressions = ['Dumbbell lying pullover on the ball (hips held up).', 'Glute bridge on the floor.']; e.safety.progressions = ['Slower lowering with a pause at the bottom.', 'Heavier dumbbell.'];
    m.props = [m.props.find((p) => p.id === 'dbR')];
  },
});
const ELBOW = 10, DIP = +(process.env.DIP ?? -18), N = 7, DROP = +(process.env.DROP ?? 24);
const T = C.phaseT(meta), tt = BB.tabletop({ headGap: 1.5 }), { contacts, foot, ball } = tt, top0 = tt.base;
// sign of the tilt that lowers the hips
const S = L.fk(BB.rotAbout(top0, tt.contact, 5), contacts).pelvis.p[1] < L.fk(top0, contacts).pelvis.p[1] ? 1 : -1;
const baseAt = (f) => BB.rotAbout(top0, tt.contact, S * DROP * f * f * (3 - 2 * f));
const path = []; let prev = null;
for (let i = 0; i <= N; i++) { const f = i / N, q = BB.pulloverKey(baseAt(f), f, prev, { elbow: ELBOW, dip: DIP, contacts }); path.push({ f: 1 - f, pose: q, cost: q.__k }); prev = q; }
path.reverse();
const settle = BB.pulloverKey(baseAt(0.985), 0.985, path[1].pose, { elbow: ELBOW, dip: DIP, contacts });
for (const k of [...path.map((p) => p.pose), settle]) { delete k.__k; for (const s of ['r', 'l']) { k.ch[`hip_${s}`] = clone(top0.ch[`hip_${s}`]); } }
const { poses, keyframes } = C.repKeys(path, T, settle);
const ex = H.module_(meta, contacts, poses, keyframes);
ex.props = [ball.prop, BB.pullDbProp()];
let shR = [999, -999], hip = [999, -999];
const flexOf = (W) => { const F2 = C.trunkFrame(W), ua = V.norm(V.sub(W.elbow_r.p, W.shoulder_r.p)); return Math.atan2(V.dot(ua, F2.u), V.dot(ua, F2.v)) / R.DEG + 90; };
const rep = BB.ballSweep(ex, ball, { grips: [{ side: 'r', grip: BB.PULL.grip, off: BB.PULL.off, skip: [/^(hand|thumb|forearm)_[rl]$/] }], rest: ['chest', 'traps_r', 'traps_l', 'hair', 'head', 'neck', 'ribcage'], probe: (W) => { const s = flexOf(W); shR = [Math.min(shR[0], s), Math.max(shR[1], s)]; hip = [Math.min(hip[0], W.pelvis.p[1]), Math.max(hip[1], W.pelvis.p[1])]; } });
const Wt = L.fk(poses.top, contacts), Wb = L.fk(poses.bottom, contacts), set = H.setKin(ex), dd = (v) => `≈${Math.round(v)}°`, dbB = C.dbAt(Wb, 'r', BB.PULL.grip, BB.PULL.off);
const hipLine = (W) => Math.round(V.angle(V.sub(W.neck_c7.p, W.pelvis.p), V.sub(W.knee_r.p, W.pelvis.p)));
set('Ball position', 'setup', `${ball.prop.size[0]} cm ball under the upper back; top: hips ${r1(Wt.pelvis.p[1])} cm high, knee-hip-shoulder angle ${hipLine(Wt)}°`); set('Ball position', 'peak', `Bottom: hips ${r1(Wb.pelvis.p[1])} cm high (body tilted ${DROP}° about the ball contact), knee-hip-shoulder angle ${hipLine(Wb)}°`);
set('Shoulder flexion', 'setup', `${dd(flexOf(Wt))} (arms over the chest)`); set('Shoulder flexion', 'peak', `${dd(flexOf(Wb))} at the bottom`);
set('Elbow flexion', 'setup', `${dd(C.elbowFlexOf(Wt))}`); set('Elbow flexion', 'peak', `${dd(C.elbowFlexOf(Wb))}, unchanged through the arc`);
set('Grip', 'setup', 'Both palms on the top plate'); set('Grip', 'peak', `Dumbbell behind the head, lowest point ${r1(Math.min(...dbB.ends.map((e) => e[1])) - dbB.r)} cm above the floor`);
set('Knee flexion', 'setup', `${dd(H.kneeOf(Wt, 'r'))} at the top, feet ${2 * foot[2]} cm apart`); set('Knee flexion', 'peak', `${dd(H.kneeOf(Wb, 'r'))} at the bottom (feet planted)`);
set('Tempo', 'setup', `Top ${T.h} s`); set('Tempo', 'peak', `${r1(T.b - T.h)} s down, ${r1(T.p - T.b)} s at the bottom, ${r1(T.r - T.p)} s up, ${r1(T.D - T.r)} s squeeze`);
const tfs = Object.values(poses).map((p) => { const W = L.fk(p, contacts); return V.angle(V.sub(W.neck_c7.p, W.pelvis.p), [0, 1, 0]); });
ex.checks.measure = { name: 'trunkFlexion', min: Math.floor(Math.max(...tfs) - 3), max: Math.ceil(Math.max(...tfs) + 3) };
console.log(`Dumbbell Pullover Hip Extension on Exercise Ball: wrote ${L.write(ex)}\n  shoulder ${shR.map(r1)} hips ${hip.map(r1)} costs ${path.map((k) => k.cost.toFixed(3)).join(',')}\n  ${JSON.stringify(rep)}`);
if (rep.slide > 0.05 || rep.floor < -0.5 || rep.dbFloor < 0 || rep.dbBody > 0.5 || rep.dbBall < 0.5 || rep.bodyBall < -0.5 || rep.rest[0] < -1) { console.error('FAIL: contact or clearance'); process.exitCode = 1; }
