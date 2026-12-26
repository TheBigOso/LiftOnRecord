// Wall Walks to Handstand Push Up:
// start in a push-up position with the feet against the base of a wall. Walk the feet up the wall while
// walking the hands back toward it, one limb at a time, until the body is in a chest-to-wall handstand with the hands
// about a forearm from the wall. Do one handstand push-up there (lower the head toward the floor with the toes sliding on
// the wall, press back up), then walk back down to the push-up position. Bilateral. Hands and feet are planted (arm and
// leg contacts) except the limb that is stepping (released, weight 0) and the legs during the push-up (toes slide on the
// wall). Built by families/b8-62 wallWalkModule (stances read from a straight body at set angles, step keys with the
// root solved for the planted limbs' reach).
const L = require('./lib');
const H = require('./families/hips');
const F = require('./families/b7-22');
const C = require('./families/b8-62');

const ID = 'wall-walks-to-handstand-push-up';
const TOP = 3.0, T = C.wallWalkTimes(TOP);
const meta = F.meta({
  id: ID, name: 'Wall Walks to Handstand Push Up', url: '',
  aliases: ['Wall walk with handstand push-up', 'Wall climb to HSPU', 'Wall walk to chest-to-wall handstand push-up'], bodyPart: 'Shoulders and chest', secondary: ['Arms (triceps)', 'Upper back and trapezius', 'Core'],
  equipment: ['Wall', 'Mat'], difficulty: 'Advanced', mechanics: 'Compound (weight-bearing on the hands through a change of body angle, then overhead pressing)', plane: 'Sagittal', side: 'bilateral', cam: 'side',
  camPresets: { side: { yaw: 0, pitch: 8, label: 'Side' } },
  muscles: { target: F.both('ant_deltoid', 'triceps'), synergist: [...F.both('lat_deltoid', 'upper_traps', 'pec', 'serratus'), 'core'], stabilizer: F.both('obliques', 'glute_max', 'quads', 'forearm_flexors', 'calves'), lengthened: [] },
  notes: F.notes2({ ant_deltoid: 'Holds and presses the body overhead (clinical opinion).', triceps: 'Keep the elbows straight on the walk and press out of the push-up (clinical opinion).', lat_deltoid: 'Help hold and press overhead (clinical opinion).', upper_traps: 'Elevate the shoulder blades in the handstand (clinical opinion).', pec: 'Upper fibres help the press (clinical opinion).', serratus: 'Rotates the shoulder blades upward (clinical opinion).', core: 'Keeps the body straight as it tips up (clinical opinion).', obliques: 'Resist twisting when one hand is off the floor (clinical opinion).', glute_max: 'Keeps the hips in line (clinical opinion).', quads: 'Keep the knees straight (clinical opinion).', forearm_flexors: 'Grip the floor for balance (clinical opinion).', calves: 'Press the toes into the wall (clinical opinion).' }),
  breathing: { pattern: 'Steady breaths on the walk; breathe in on the way down of the push-up, out as you press.', cadence: 'About 1 s per stance on the walk, 1.1 s down, 0.8 s up' },
  rx: { sets: '3-5', reps: '1-5', tempo: 'Controlled', rest: '2-3 min', load: 'Bodyweight', progression: 'More reps, then a deficit push-up at the top' },
  phases: [
    { id: 'start', label: 'Push-up position', end: T.t0, cue: 'Push-up position with the feet against the base of the wall.', w: 0.3 },
    { id: 'walkUp', label: 'Walk up', end: T.t1, cue: 'Walk the feet up the wall and the hands back toward it, one at a time.', w: 0.8 },
    { id: 'lower', label: 'Lower', end: +(T.t1 + 1.4).toFixed(2), breath: 'inhale', cue: 'Chest to the wall: lower the head toward the floor.', w: 0.9 },
    { id: 'pause', label: 'Bottom', end: +(T.t1 + 1.6).toFixed(2), breath: 'hold', cue: 'Head just off the mat.', w: 1 },
    { id: 'press', label: 'Press', end: +(T.t1 + 2.4).toFixed(2), breath: 'exhale', cue: 'Press back to locked arms.', w: 1 },
    { id: 'hold', label: 'Handstand', end: T.t2, cue: 'Tall in the handstand.', w: 0.7 },
    { id: 'walkDown', label: 'Walk down', end: T.t3, cue: 'Walk the hands out and the feet down the wall.', w: 0.6 },
    { id: 'reset', label: 'Push-up position', end: T.D, cue: 'Back in the push-up position.', w: 0.3 },
  ],
  mistakes: [['Walking the hands in too far too fast', 'Small steps; keep the body straight.'], ['Arching the low back near the wall', 'Ribs down, glutes tight.'], ['Bending the arms on the walk', 'Lock the elbows while walking.'], ['Dropping onto the head in the push-up', 'Lower slowly, stop just above the mat.']],
  kin: [['Hand position', 'Hands walk from under the shoulders in the push-up position to about a forearm from the wall (clinical opinion)', []], ['Body angle', 'From level to near vertical, body straight (clinical opinion)', []], ['Elbow flexion', 'Locked on the walk; deep bend in the push-up (clinical opinion)', []], ['Head path', 'Head lowers toward the mat in the push-up (clinical opinion)', []], ['Tempo', 'About 1 s per stance on the walk, 1.1 s down, 0.8 s up (clinical opinion)', []]],
  safety: { cautions: ['Clear space around you and use a mat; practise walking down before going high (clinical opinion).', 'Only with a solid handstand hold and pike push-up base.', 'Shoulder or wrist pain: stop.'], modify: ['Walk only part way up.'], regressions: ['Wall walk without the push-up.', 'Pike push-up with the feet on a box.'], progressions: ['More push-ups at the top.', 'Deficit handstand push-up.'] },
  act: F.act2({ ant_deltoid: [0.3, 0.85], triceps: [0.25, 0.8], lat_deltoid: [0.2, 0.6], upper_traps: [0.2, 0.55], pec: [0.15, 0.4], serratus: [0.2, 0.45], core: [0.3, 0.55], obliques: [0.2, 0.4], glute_max: [0.15, 0.3], quads: [0.1, 0.25], forearm_flexors: [0.25, 0.35], calves: [0.1, 0.2] }),
  guides: [{ id: 'hips', kind: 'path', joint: 'pelvis', from: T.t0, to: T.t1, label: 'Hips rise toward the wall' }],
  checks: { plantedContacts: ['arm_r', 'arm_l'], stillJoints: [] },
});
const r = C.wallWalkModule(ID, meta, { top: 'hspu', TOP });
const { ex, S, Sf, rep, wallPen, wallAt, topInfo, WW } = r;
const W0 = L.fk(S[0], WW.contacts), Wf = L.fk(Sf, WW.contacts), Wb = L.fk(r.poses.hb, WW.contacts);
const bodyAng = (W) => Math.round(Math.atan2(W.ankle_r.p[1] - W.shoulder_r.p[1], Math.abs(W.ankle_r.p[0] - W.shoulder_r.p[0])) / L.R.DEG);
const set = H.setKin(ex);
set('Hand position', 'setup', `Wrists ${Math.round(W0.wrist_r.p[0] - WW.WX)} cm from the wall, ${Math.round(2 * W0.wrist_r.p[2])} cm apart`); set('Hand position', 'peak', `${Math.round(Wf.wrist_r.p[0] - WW.WX)} cm from the wall at the top (${C.WW_THS.length - 1} steps per hand)`);
set('Body angle', 'setup', `${bodyAng(W0)}° (shoulder-to-ankle line from level)`); set('Body angle', 'peak', `${bodyAng(Wf)}° in the handstand`);
set('Elbow flexion', 'setup', `≈${Math.round(L.R.measures(Wf).elbowR)}° (locked) on the walk`); set('Elbow flexion', 'peak', `≈${Math.round(L.R.measures(Wb).elbowR)}° at the bottom of the push-up`);
set('Head path', 'setup', `Crown ${Math.round(topInfo.headTop)} cm off the floor in the handstand`); set('Head path', 'peak', `${topInfo.headBottom.toFixed(1)} cm at the bottom`);
set('Tempo', 'setup', `${T.t0} s start`); set('Tempo', 'peak', `${T.up.toFixed(1)} s walk up, push-up 1.1 s down, 0.2 s pause, 0.8 s up, ${T.up.toFixed(1)} s walk down`);
F.setMeasure(ex, 'trunkFlexion', 4);
const viol = F.limits(ex.poses);
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} wallPen ${wallPen.toFixed(2)} at ${wallAt} top ${JSON.stringify(topInfo)} measure ${JSON.stringify(ex.checks.measure)}`);
F.gate(ID, [rep.slide > 0.05 && `planted contacts slide ${rep.slide}`, rep.floor < -0.5 && `below the floor ${JSON.stringify(rep.floorAt)}`, wallPen > 0.6 && `body into the wall ${wallPen.toFixed(1)} at ${wallAt}`, viol.length && `limits ${viol.join(',')}`]);
