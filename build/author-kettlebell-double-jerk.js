// Kettlebell Double Jerk:
// standing with the feet about hip width, a kettlebell racked at each shoulder
// (grip 'rack', elbows tucked). A short, quick dip of the knees with the trunk upright, an explosive drive of the legs that
// launches the bells off the chest, then a second dip under the bells: the arms lock out overhead while the knees are
// still bent (the catch), and only then the legs straighten to stand tall with the bells fixed overhead. The bells come
// back down to the rack, absorbed with soft knees. Feet planted (constant IK targets). Bilateral. Built on the captured
// double push press (author-kettlebell-double-push-press.js: rack, dip and drive keys) with the press arm keys re-solved
// so the bells clear the face (build/families/b8-11.js pressKeys) and the re-dip catch added (dip legs, locked arms).
const L = require('./lib');
const { clone } = L;
const B = require('./families/b8-11');
const PH = [['setup', 'Rack', 0, 0.6, 'inhale'], ['dip', 'Dip', 0.6, 1.0, 'hold'], ['drive', 'Drive', 1.0, 1.36, 'hold'], ['catch', 'Drop under: lock out with bent knees', 1.36, 1.65, 'exhale'],
  ['stand', 'Stand up under the bells', 1.65, 2.1, 'natural'], ['fix', 'Fixation overhead', 2.1, 2.7, 'natural'], ['lower', 'Back to the rack', 2.7, 4.0, 'inhale'], ['reset', 'Rack', 4.0, 4.6, 'natural']];
const DUR = 4.6;
const meta = B.meta('kettlebell-double-push-press', {
  id: 'kettlebell-double-jerk', name: 'Kettlebell Double Jerk', phases: PH, duration: DUR,
  aliases: ['Double kettlebell jerk', 'Two-kettlebell jerk', 'KB double jerk'],
  exercise: { type: 'Power (dip, drive, re-dip and lockout)', difficulty: 'Advanced' },
  cues: [
    'Feet about hip width, both kettlebells racked: elbows on the ribs, wrists straight.',
    'Brace and dip quickly a few centimetres by bending the knees; trunk upright, heels down.',
    'Drive hard through the legs and pop the bells off the chest.',
    'Drop under them: punch the arms straight while the knees bend again.',
    'Stand up with the arms locked.',
    'Fix the bells overhead for a moment: biceps by the ears, ribs down, glutes tight.',
    'Bring the bells back to the rack, absorbing them with soft knees.',
    'Re-brace in the rack and repeat.',
  ],
  mistakes: [
    ['Pressing the bells out instead of dropping under them', 'Lock the arms while the knees bend in the second dip; the legs do the lifting.'],
    ['Standing up before the arms are locked', 'Arms straight first, then straighten the legs.'],
    ['Dipping forward onto the toes', 'Short, vertical dip with the heels down.'],
    ['Arching the low back overhead', 'Squeeze the glutes and keep the ribs down at the fixation.'],
  ],
  safety: { cautions: ['Stop if sharp pain, a pinching feeling in the shoulder, numbness or tingling occurs.', 'The kettlebell load is user-chosen: pick bells you can lock out with control.', 'Fast lift: clear the space around you; if a bell gets away, step away from it.'], regressions: ['Double kettlebell push press.', 'Single kettlebell jerk.'], progressions: ['Heavier bells.', 'Timed sets (kettlebell sport style).'] },
  prescription: { progression: 'Add reps, then heavier bells' },
  breathing: { pattern: 'Breathe in and brace in the rack, keep the brace through the dip and drive, breathe out in the catch, breathe in as the bells come down.', cadence: 'About 0.4 s dip, 0.35 s drive, 0.3 s drop under, 0.45 s stand' },
  kinematics: [['Stance width (ankle centres)', 'About hip width (clinical opinion)'], ['Dip', 'A short, quick knee bend with an upright trunk (clinical opinion)'], ['Catch', 'Arms locked while the knees are bent in the second dip (clinical opinion)'], ['Shoulder elevation at lockout', 'Arms fully extended overhead, the load stacked over the hips and ankles (clinical opinion)'], ['Tempo', 'Explosive dip-drive-drop, then a deliberate stand and fixation (clinical opinion)']],
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 1.0, to: 1.65, label: 'Bells pop up, body drops under' }, { id: 'kneeAngle', kind: 'jointAngle', joint: 'knee_r', normBand: [15, 35], label: 'Two short dips' }],
});
const { arms: a0, base, ex: src } = B.pressArms();
const arms = Object.assign({ rack: a0.rack }, B.pressKeys(base));
const P = src.poses;
const mk = (legs, a) => B.setArm(B.setArm(clone(P[legs]), 'r', arms[a]), 'l', arms[a]);
const poses = { rack: mk('stand', 'rack'), dip50: mk('dip50', 'rack'), dip: mk('bottom', 'rack'), drive50: mk('drive50', 'rack'), pop: mk('p1', 'p1'), fly: mk('drive50', 'p2'),
  catch: mk('bottom', 'lock'), catchHold: mk('bottom', 'lockHold'), up50: mk('dip50', 'lock'), lock: mk('stand', 'lock'), lockHold: mk('stand', 'lockHold'), l2: mk('stand', 'p2'), l1: mk('dip50', 'p1') };
const keyframes = B.keysFrom([[0, 'rack'], [0.6, 'rack'], [0.8, 'dip50'], [1.0, 'dip'], [1.12, 'drive50'], [1.24, 'pop'], [1.36, 'fly'], [1.5, 'catch'], [1.65, 'catchHold'], [1.88, 'up50'], [2.1, 'lock'],
  [2.4, 'lockHold'], [2.7, 'lock'], [3.15, 'l2'], [3.6, 'l1'], [4.0, 'rack'], [4.6, 'rack']]);
const ex = B.T.finishRef(B.T.modOf(meta, src.contacts, poses, keyframes, [B.kbR('r'), B.kbR('l')]));
const W = (n) => L.fk(poses[n], src.contacts), kn = (Wx) => Math.round(B.T.B3 ? 180 - L.V.angle(L.V.sub(Wx.hip_r.p, Wx.knee_r.p), L.V.sub(Wx.ankle_r.p, Wx.knee_r.p)) : 0);
const elev = (Wx) => Math.round(L.V.angle(L.V.sub(Wx.elbow_r.p, Wx.shoulder_r.p), [0, -1, 0]));
const set = B.T.setKin(ex);
set('Stance width', 'setup', 'About 30 cm, toes out 10°'); set('Stance width', 'peak', 'Unchanged');
set('Dip', 'setup', `Knees ≈${kn(W('rack'))}° in the rack`); set('Dip', 'peak', `Knees ≈${kn(W('dip'))}°, pelvis ${L.r1(W('rack').pelvis.p[1] - W('dip').pelvis.p[1])} cm lower`);
set('Catch', 'setup', 'Bells leave the chest at the end of the drive'); set('Catch', 'peak', `Arms locked (elbow ≈${Math.round(poses.catch.ch.elbow_r.flex)}°) with the knees at ≈${kn(W('catch'))}°`);
set('Shoulder elevation', 'setup', `≈${elev(W('rack'))}° in the rack`); set('Shoulder elevation', 'peak', `≈${elev(W('lock'))}° at the fixation`);
set('Tempo', 'setup', 'Rack 0.6 s'); set('Tempo', 'peak', '0.4 s dip, 0.36 s drive, 0.3 s drop under, 0.45 s stand, 0.6 s fixation, 1.3 s back to the rack');
const SK = (s) => new RegExp(`^(hand|thumb|forearm|upperarm|deltoid)_${s}$`);
B.done(ex, 'Kettlebell Double Jerk', { planted: ['leg_r', 'leg_l'], kbs: [{ side: 'r', grip: 'rack', skip: SK('r') }, { side: 'l', grip: 'rack', skip: SK('l') }] }, { name: 'kneeFlexion', pad: 6 });
