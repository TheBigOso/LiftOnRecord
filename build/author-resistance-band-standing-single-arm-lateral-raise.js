// Resistance Band Standing Single Arm Lateral Raise:
// standing tall, feet hip width (planted leg contacts), the band looped under the ball of the right foot, left hand on the
// hip. The right arm, elbow soft, rises out to the side in the scapular plane (about 30 degrees in front of the frontal
// plane) to shoulder height, thumb slightly forward, then lowers slowly against the band. Arm keys from b6-11 raiseKeys
// (right arm), left arm on the hip (b4-shoulders2 leftOnHip). authoredSide 'right'.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const F = require('./families/b3-shoulders');
const S2 = require('./families/b4-shoulders2');
const B6 = require('./families/b6-11');
const B5 = require('./families/b5-bandpush');
const G10 = require('./families/b6-10');
const K = require('./families/b7-08');

const m = K.meta({
  id: 'resistance-band-standing-single-arm-lateral-raise', name: 'Resistance Band Standing Single Arm Lateral Raise', url: '',
  aliases: ['One-arm band lateral raise', 'Single-arm banded side raise', 'Band unilateral lateral raise'], bodyPart: 'Shoulders (lateral deltoid)', secondary: ['Upper back (trapezius)'],
  equipment: ['Resistance band (under the right foot)'], mechanics: 'Isolation (shoulder abduction)', plane: 'Frontal', side: 'right', cam: 'front',
  muscles: { target: ['lat_deltoid_r'], synergist: ['ant_deltoid_r', 'upper_traps_r', 'serratus_r'], stabilizer: ['infraspinatus_r', 'forearm_flexors_r', 'obliques_l', 'core'] },
  notes: { lat_deltoid_r: 'Prime mover of the raise (Coratella 2020; Campos 2020).', ant_deltoid_r: 'Assists in the scapular plane (Coratella 2020).', upper_traps_r: 'Upwardly rotates the shoulder blade near the top (clinical opinion).', serratus_r: 'Upwardly rotates the shoulder blade (clinical opinion).', infraspinatus_r: 'Steadies the humeral head (Reinold 2007).', obliques_l: 'Resist leaning away from the band (clinical opinion).', core: 'Keeps the trunk tall (clinical opinion).' },
  breathing: { pattern: 'Breathe out as the arm rises, breathe in as it lowers.', cadence: 'About 1.6 s up, 0.4 s hold, 2 s down' },
  rx: { reps: '12-15 per side', tempo: '2-0-2-0', progression: 'Stronger band, or shorten the band under the foot' },
  ph: [['Arm at the side', 0.6, 'Band under the right foot, handle beside the thigh; left hand on the hip.'], ['Raise', 1.6, 'Breathe out and lift the arm out to the side to shoulder height, elbow soft.'], ['Hold', 0.4, 'Pause with the elbow level with the shoulder; shoulder down, away from the ear.'], ['Lower', 2.0, 'Breathe in and lower slowly against the band.'], ['Reset', 0.4, 'Stop just before the band goes slack; repeat, then switch sides.']],
  mistakes: [['Leaning away from the band', 'Stand tall; the obliques hold the trunk upright.'], ['Shrugging', 'Lead with the elbow and keep the shoulder down.'], ['Raising above shoulder height with a shrug', 'Stop at about shoulder height.'], ['Letting the arm drop', 'Lower slowly, about two seconds.']],
  kin: [['Shoulder abduction', 'From near the side to about 85-90 degrees (Coratella 2020; Campos 2020)', ['coratella2020', 'campos2020']], ['Plane of elevation', 'About 30 degrees in front of the frontal plane (scapular plane; Reinold 2007)', ['reinold2007']], ['Elbow flexion', 'Soft, about 10-20 degrees (clinical opinion)', []], ['Band', 'Under the right foot; tension highest at the top (Andersen 2010)', ['andersen2010']], ['Tempo', 'Controlled (clinical opinion)', []]],
  safety: { modify: ['Pinching at the top: stop a little lower and keep the thumb slightly up.'], regressions: ['Lighter band.', 'Seated band lateral raise.'], progressions: ['Stronger band.', 'Pause 2 s at the top.'] },
  act: { lat_deltoid_r: [0.12, 0.85], ant_deltoid_r: [0.1, 0.45], upper_traps_r: [0.1, 0.45], serratus_r: [0.1, 0.35], infraspinatus_r: [0.1, 0.3], forearm_flexors_r: [0.2, 0.3], obliques_l: [0.1, 0.3], core: [0.12, 0.25] },
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.6, to: 2.2, label: 'Arm rises to shoulder height' }],
  checks: { plantedContacts: ['leg_r', 'leg_l'] },
});

const st = F.standing({ stance: 12, knee: 6 });
const left = S2.leftOnHip(clone(st.pose));
const FS = [0, 0.25, 0.5, 0.75, 1];
const { poses: rk, err } = B6.raiseKeys({ pose: st.pose, contacts: st.contacts }, { plane: 30, e0: 12, e1: 86, palm: 'down', flex: [14, 18] });
const keys = Object.values(rk).map((p) => { const q = clone(p); for (const j of ['sc', 'shoulder', 'elbow', 'wrist']) q.ch[`${j}_l`] = clone(left.ch[`${j}_l`]); return q; });
const { poses, keyframes } = G10.repKeys(m, keys, FS);
const ex = H.module_(m, st.contacts, poses, keyframes);
ex.props = B5.bandProps({ anchorJoint: 'toe_r', sides: ['r'], color: B5.COLOR.light });
const rep = G10.bandCheck(m.exercise.id, ex, { minLine: 0.3, skip: /^(hand|thumb|forearm)_r$|^foot_r$/ });
const Wb = L.fk(poses.k0, st.contacts), Wt = L.fk(poses.k4, st.contacts), set = H.setKin(ex);
set('Shoulder abduction', 'setup', `${K.d0(B6.humElev(Wb))} (hand beside the thigh)`); set('Shoulder abduction', 'peak', `${K.d0(B6.humElev(Wt))} (elbow ${r1(Wt.elbow_r.p[1] - Wt.shoulder_r.p[1])} cm vs the shoulder joint)`);
set('Plane of elevation', 'setup', `${K.d0(B6.planeDeg(Wt))} in front of the frontal plane`); set('Plane of elevation', 'peak', 'Unchanged');
set('Elbow flexion', 'setup', `${K.d0(B6.elbowAng(Wb))}`); set('Elbow flexion', 'peak', `${K.d0(B6.elbowAng(Wt))}`);
set('Band', 'setup', `Under the ball of the right foot; strand ${rep.strand[0]} cm`); set('Band', 'peak', `Strand ${rep.strand[1]} cm at the top (most stretch); at least ${r1(rep.line.d)} cm from the body`);
set('Tempo', 'setup', 'Pause 0.6 s at the side'); set('Tempo', 'peak', '1.6 s up, 0.4 s hold, 2.0 s down, 0.4 s pause');
console.log(`Single Arm Lateral Raise: wrote ${K.finish(ex, rep)}\n  err ${JSON.stringify(err)}\n  ${JSON.stringify(rep)}`);
