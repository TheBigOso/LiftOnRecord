// Pulse Split Lunge: long split
// stance, right foot forward and flat, left heel up on the ball of the foot, hands on hips. Lower into the split lunge until
// the back knee is just above the floor, then pulse: rise a few centimetres and sink back to the bottom three times without
// standing up, then drive all the way up. Both feet planted the whole loop. Authored right leg forward (the player mirrors
// for the left). Stance and solves of author-split-squat.js (lunge family).
const L = require('./lib');
const { r1, clone } = L;
const { makeFamily } = require('./families/lunge');
const P = require('./families/b8-64');
const ID = 'pulse-split-lunge';
const meta = P.derive('split-squat', ID, {
  url: '', name: 'Pulse Split Lunge',
  aliases: ['Split lunge pulses', 'Pulsing split squat', 'Static lunge pulse'],
  retime: { setup: [0, 0.6], lower: [0.6, 1.8], bottom: [1.8, 4.2], rise: [4.2, 5.1], reset: [5.1, 5.6] },
  labels: { bottom: 'Pulse at the bottom (3 pulses)' },
  cueText: { c3: 'Pulse: rise a few centimetres and sink back to the bottom, three times, staying low.', c5: 'Stand tall in the split stance, reset, repeat; then switch legs.' },
  prescription: { sets: '2-3 per leg', reps: '6-10 (each with 3 pulses)', tempo: 'About 1.2 s down, 3 small pulses, about 1 s up', frequency: '2-3 times a week', progression: 'More pulses per rep, then hold dumbbells' },
  breathing: { pattern: 'Inhale on the way down, short breaths through the pulses, exhale as you drive up.', cadence: 'About 1.2 s down, 2.4 s of pulses, about 0.9 s up' },
  kinNorm: { Tempo: 'Controlled lowering, small quick pulses at the bottom, then up (clinical opinion)' },
  addKin: { measure: 'Pulse range', setup: '', peak: '', norm: 'A few centimetres up and down in the bottom range (clinical opinion)', sources: [] },
  addMistake: [{ id: 'm4', mistake: 'Pulses too big (standing up between them)', fix: 'Stay low; move only a few centimetres.' }],
});
const F = makeFamily({ toe: 6, half: 9 });
const FRONT = 38, BACK = -42;
const base = (pitch) => ({ root: [5, 80, 0], pitch, spine: { l5: -2, t12: 0, t6: 0 }, feet: { r: { c: 'flat', x: FRONT }, l: { c: 'ball', x: BACK } } });
const top = F.solveRoot(base(-14), { knee: 22, side: 'r', paths: ['root.0', 'root.1'], extra: [(W) => [(F.kneeOf(W, 'l') - 33) * 0.5]] });
const bot = F.solveRoot(base(-12), { knee: 92, side: 'r', paths: ['root.0', 'root.1'], extra: [(W) => [(W.knee_l.p[1] - 13) * 0.5]] });
const at = (f) => { const s = clone(top); s.root = top.root.map((v, i) => r1(v + (bot.root[i] - v) * f)); s.pitch = r1(top.pitch + (bot.pitch - top.pitch) * f); s.arms = F.handsOnHips; return F.pose(s); };
const PULSE = +(process.env.PU || 0.8);   // pulse top as a depth fraction
const poses = { top: at(0), d33: at(0.33), d66: at(0.66), bottom: at(1), pulse: at(PULSE), pmid: at((1 + PULSE) / 2), r50: at(0.5) };
const keys = [[0, 'top'], [0.6, 'top'], [1.0, 'd33'], [1.4, 'd66'], [1.8, 'bottom']];
let t = 1.8;
for (let i = 0; i < 3; i++) { keys.push([t + 0.4, 'pulse'], [t + 0.8, 'bottom']); t += 0.8; }
keys.push([4.65, 'r50'], [5.1, 'top'], [5.6, 'top']);
const keyframes = keys.map(([tt, pose]) => ({ t: +tt.toFixed(2), pose }));
delete poses.pmid;
const ex = P.M.module_(meta, F.contacts, poses, keyframes);
P.setMeasure(ex, 'kneeFlexion', 4);
const rep = F.report(ex), Wt = F.fk(poses.top), Wb = F.fk(poses.bottom), Wp = F.fk(poses.pulse);
const set = P.M.setKin(ex);
set('Step length', 'setup', `${FRONT - BACK} cm between ankle centres, feet 18 cm apart sideways`); set('Step length', 'peak', 'Unchanged');
set('Front knee', 'setup', `≈${Math.round(F.kneeOf(Wt, 'r'))}°`); set('Front knee', 'peak', `≈${Math.round(F.kneeOf(Wb, 'r'))}° at the bottom, ≈${Math.round(F.kneeOf(Wp, 'r'))}° at the top of each pulse`);
set('Back knee', 'setup', `≈${Math.round(F.kneeOf(Wt, 'l'))}°`); set('Back knee', 'peak', `≈${Math.round(F.kneeOf(Wb, 'l'))}°, ${r1(Wb.knee_l.p[1])} cm above the floor (knee joint centre)`);
set('Trunk inclination', 'setup', `≈${Math.round(F.trunkLean(Wt))}°`); set('Trunk inclination', 'peak', `≈${Math.round(F.trunkLean(Wb))}°`);
set('Pulse range', 'setup', '–'); set('Pulse range', 'peak', `Pelvis rises ${r1(Wp.pelvis.p[1] - Wb.pelvis.p[1])} cm and sinks back, three times`);
set('Tempo', 'setup', 'Stand 0.6 s'); set('Tempo', 'peak', '1.2 s down, three 0.8 s pulses, 0.9 s up, 0.5 s reset');
console.log(`Pulse Split Lunge: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)}`);
P.fail(ID, [rep.slide > 0.05 && 'planted foot slides', rep.floor < -0.5 && 'below the floor', P.limits(poses).length && 'limits']);
