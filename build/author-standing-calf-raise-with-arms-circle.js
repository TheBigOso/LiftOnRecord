// Standing Calf Raise with Arms Circle:
// stand tall, feet hip width, arms straight out to the sides at shoulder height, palms down. The arms draw small
// forward circles (about 12 degrees across, one per second) the whole time while the body rises onto the balls of the feet,
// pauses and lowers slowly. Each foot pivots about a fixed point under the ball of the foot (b4-calvesglutes ballPivot);
// the loop is sampled every 0.1 s. Bilateral, body weight.
const L = require('./lib');
const { V, r1 } = L;
const H = require('./families/hips');
const B = require('./families/b7-24');
const meta = require('./meta/standing-calf-raise-with-arms-circle.json');

const TOP = 33, D = meta.timeline.duration, AMP = 12, PERIOD = 1.0;
const RF = B.twoFootRaise({ TOE: 5, HALF: 9.5 }), contacts = RF.contacts;
const pitchAt = B.raiseCurve(TOP);
function poseAt(t) {
  const pitch = r1(pitchAt(t) * 10) / 10, f = pitch / TOP;
  const p = RF.legsAt(pitch, TOP), a = (2 * Math.PI * t) / PERIOD;
  // small circle of the hand: plane + = arm swings forward, elev + = arm rises (top, front, bottom, back: a forward circle)
  const plane = r1(6 + AMP * 0.5 * Math.sin(a)), elev = r1(86 + AMP * 0.5 * Math.cos(a));
  for (const s of ['r', 'l']) {
    p.ch[`shoulder_${s}`] = { plane, elev, axial: 0 }; p.ch[`elbow_${s}`] = { flex: 6 }; p.ch[`wrist_${s}`] = { pron: 0, flex: 0, dev: 0 };
    p.ch[`sc_${s}`] = { protract: r1(-2 - 2 * f), elevate: 3 };
  }
  return p;
}
const { poses, keyframes } = B.sampled(D, 0.1, poseAt, [0.8, 1.8, 2.6, 4.4]);
const ex = H.module_(meta, contacts, poses, keyframes);
let drift = 0, heelMax = 0; const heel0 = RF.ball.r.heelY(L.fk(poseAt(0), contacts), 'r');
const rep = H.loopReport(ex, { probe: (W) => { drift = Math.max(drift, RF.ball.r.drift(W, 'r'), RF.ball.l.drift(W, 'l')); heelMax = Math.max(heelMax, RF.ball.r.heelY(W, 'r') - heel0); } });
const W0 = L.fk(poseAt(0), contacts), Wt = L.fk(poseAt(2.2), contacts);
const set = H.setKin(ex);
set('Ankle plantarflexion', 'setup', `≈${Math.round(-H.dorsiOf(W0, 'r'))}° (feet flat)`); set('Ankle plantarflexion', 'peak', `≈${Math.round(-H.dorsiOf(Wt, 'r'))}° (feet ${TOP}° heel-up)`);
set('Heel height', 'setup', '0 cm'); set('Heel height', 'peak', `≈${r1(heelMax)} cm`);
set('Knee', 'setup', `≈${Math.round(H.kneeOf(W0, 'r'))}°`); set('Knee', 'peak', `≈${Math.round(H.kneeOf(Wt, 'r'))}°`);
set('Arms', 'setup', 'Straight, out to the sides at shoulder height, palms down'); set('Arms', 'peak', `Small forward circles about ${AMP}° across, one per ${PERIOD} s, through the whole raise`);
set('Tempo', 'setup', 'Stand 0.8 s'); set('Tempo', 'peak', '1.0 s up, 0.8 s pause, 1.8 s down, 0.6 s reset; five arm circles per rep');
const travel = V.len(V.sub(Wt.pelvis.p, W0.pelvis.p));
ex.checks.measure = { name: 'rootTravel', min: Math.floor(travel - 2), max: Math.ceil(travel + 2) };
console.log(`Standing Calf Raise with Arms Circle: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} drift ${drift.toFixed(3)} heel ${r1(heelMax)} travel ${r1(travel)} keys ${keyframes.length}`);
B.guard('standing-calf-raise-with-arms-circle', Object.assign({ ex }, rep), [drift > 0.3 && `ball drift ${drift}`, heelMax < 5 && 'heels do not rise']);
