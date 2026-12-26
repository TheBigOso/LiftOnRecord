// Kettlebell Half Kneeling Shoulder Press:
// right knee down on a pad under the hip with the toes tucked, left
// foot flat in front (both knees about 90 degrees, b4-shoulders3 halfKneel), trunk tall, left hand on the hip. One
// kettlebell racked at the right shoulder (grip 'rack': bell on the back of the forearm, elbow tucked), pressed straight up
// to lockout over the shoulder, pause, lowered back to the rack. The legs and pelvis stay still. Authored on the right
// (the player mirrors). The rack key is the double push press rack; the press keys are re-solved on the kneeling base so
// the bell clears the face (build/families/b8-11.js pressKeys).
const L = require('./lib');
const { r1, clone } = L;
const B = require('./families/b8-11');
const K = require('./families/b4-shoulders3');
const meta = B.meta('kneeling-single-arm-dumbbell-shoulder-press', {
  id: 'kettlebell-half-kneeling-shoulder-press', name: 'Kettlebell Half Kneeling Shoulder Press',
  aliases: ['Half-kneeling kettlebell press', 'Kettlebell tall half-kneeling press', 'Single-arm kettlebell half-kneeling press'],
  exercise: { equipment: ['Kettlebell', 'Mat'] }, swap: B.DB2KB,
  cues: [
    'Kneel with the right knee down under the hip and the left foot flat in front, both knees about 90 degrees. Squeeze the right glute, ribs down. Kettlebell racked at the right shoulder, elbow tucked; left hand on the hip.',
    'Breathe out and press the bell straight up, the forearm vertical under it, without leaning away from it.',
    'Lock out with the biceps by the ear and the bell stacked over the shoulder; trunk still tall.',
    'Lower under control back to the rack in about 2 s.',
    'Brace again and repeat; switch sides (and knees) after the set.',
  ],
  mistakes: [
    ['Leaning away from the bell', 'Squeeze the down-side glute and keep the ribs down.'],
    ['Bell flopping onto the wrist', 'Keep the wrist straight, handle deep in the palm.'],
    ['Arching the low back', 'Tuck the pelvis slightly and brace before each press.'],
    ['Front knee drifting in', 'Keep the front shin vertical and the knee over the ankle.'],
  ],
});
const base = K.halfKneel({ down: 'r', kneeY: 5.0, toePitch: 88, frontKnee: 90, width: 10, thigh: 4 });
const P0 = B.handsHip(base.pose);
const { arms: a0 } = B.pressArms();
const arms = Object.assign({ rack: a0.rack }, B.pressKeys(P0));
const mk = (a) => B.setArm(clone(P0), 'r', arms[a]);
const poses = { rack: mk('rack'), p1: mk('p1'), p2: mk('p2'), lock: mk('lock'), lockHold: mk('lockHold') };
const keyframes = B.keysFrom([[0, 'rack'], [0.8, 'rack'], [1.3, 'p1'], [1.8, 'p2'], [2.2, 'lock'], [2.4, 'lockHold'], [2.6, 'lock'], [3.3, 'p2'], [4.0, 'p1'], [4.6, 'rack'], [5.2, 'rack']]);
const ex = B.T.finishRef(B.T.modOf(meta, base.contacts, poses, keyframes, [B.kbR('r')]));
{ const Wk = L.fk(P0, base.contacts); ex.props.push({ id: 'mat', kind: 'mat', center: [r1(Wk.knee_r.p[0] - 4), 0, r1(Wk.knee_r.p[2])], size: [34, 3.5, 26] }); }
const Wb = L.fk(poses.rack, base.contacts), Wt = L.fk(poses.lock, base.contacts), H = B.H, set = B.T.setKin(ex);
set('Stance', 'setup', `down knee ${Math.round(H.kneeOf(Wb, 'r'))}°, front knee ${Math.round(H.kneeOf(Wb, 'l'))}°, down thigh about vertical`); set('Stance', 'peak', 'unchanged');
set('Shoulder elevation', 'setup', `≈${Math.round(K.humElev(Wb))}° in the rack`); set('Shoulder elevation', 'peak', `≈${Math.round(K.humElev(Wt))}° at lockout`);
set('Elbow flexion', 'setup', `≈${Math.round(K.elbowAng(Wb))}°`); set('Elbow flexion', 'peak', `≈${Math.round(K.elbowAng(Wt))}°`);
set('Trunk lean', 'setup', 'vertical'); set('Trunk lean', 'peak', 'vertical (held)');
set('Tempo', 'setup', 'Brace 0.8 s in the rack'); set('Tempo', 'peak', '1.4 s up, 0.4 s at the top, 2.0 s down');
B.done(ex, 'Kettlebell Half Kneeling Shoulder Press', { planted: ['leg_r', 'leg_l'], kbs: [{ side: 'r', grip: 'rack', skip: /^(hand|thumb|forearm|upperarm|deltoid)_r$/ }], boxes: [] });
