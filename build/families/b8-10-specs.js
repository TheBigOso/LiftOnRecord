// Batch 8 package b8-10: exercise specs (meta text + motion) for the kettlebell list. Each build/author-<id>.js runs
// one entry: require('./families/b8-10-specs').run('<id>'). Helpers in build/families/b8-10.js.
const L = require('../lib');
const { V, r1, clone } = L;
const K = require('./b8-10');
const { bodies: B, ARM: A, flat, sp } = K;

const KB1 = ['Kettlebell'], KB2 = ['Kettlebells (2)'];
const SAFE_PRESS = { cautions: ['Shoulder pain overhead: press only through a pain-free range or choose a landmine press.'], modify: ['Limited overhead mobility: press slightly in front of the head.'] };
const camQ = { threeQuarter: { yaw: 50, pitch: 14, label: '3/4' } };
const key = (name, t, cfg, arm, n) => ({ name, t, cfg: typeof cfg === 'string' ? B[cfg] : cfg, arm: typeof arm === 'string' ? A[arm] : arm, n });

const SPECS = {};

/* ---------------- one-arm push press ---------------- */
SPECS['kettlebell-one-arm-push-press'] = () => ({
  meta: {
    id: 'kettlebell-one-arm-push-press', name: 'Kettlebell One Arm Push Press', url: '',
    aliases: ['Single-arm kettlebell push press', 'One-arm KB push press', 'Kettlebell push press (one arm)'],
    type: 'Power (lower-body-driven press)', bodyPart: 'Shoulders (front and side deltoids)', secondary: ['Upper arms (triceps)', 'Thighs (quadriceps)', 'Core'], equipment: KB1,
    difficulty: 'Intermediate', mechanics: 'Compound (dip and leg drive, then a press to lockout)', plane: 'Sagittal', laterality: 'Unilateral', side: 'right',
    muscles: { target: ['ant_deltoid_r', 'lat_deltoid_r', 'triceps_r'], synergist: ['quads*', 'glute_max*', 'upper_traps_r', 'serratus_r', 'calves*'], stabilizer: ['core', 'obliques*', 'forearm_flexors_r', 'spinal_extensors*'] },
    notes: { ant_deltoid_r: 'Finishes the press once the legs have launched the bell.', triceps_r: 'Locks the elbow out overhead.', quads_r: 'Drive out of the dip.', obliques_l: 'Stops the trunk leaning away from the bell.' },
    breathing: ['Breathe in and brace before the dip, breathe out through the drive and press.', 'Quick 0.4 s dip, explosive drive, 1 s back to the rack'],
    rx: ['3-5', '5-8 per arm', 'Quick dip, explosive drive, controlled lowering to the rack', '1-2 times a week', 'Heavier bell, or progress to the jerk'],
    phases: [['rack', 'Bell racked at the right shoulder', 0, 0.8, 'inhale', 0.25, 'Stand tall, feet hip width, kettlebell racked at the right shoulder (bell on the back of the forearm, elbow tucked); left arm relaxed.'],
      ['dip', 'Dip', 0.8, 1.25, 'hold', 0.45, 'Dip the knees a few inches, trunk upright, heels down.'],
      ['drive', 'Drive and press', 1.25, 1.85, 'exhale', 0.95, 'Drive hard through the legs and punch the bell straight up.'],
      ['lockout', 'Lockout overhead', 1.85, 2.35, 'natural', 0.7, 'Arm locked, biceps by the ear, bell over the shoulder.'],
      ['lower', 'Back to the rack', 2.35, 3.4, 'inhale', 0.45, 'Lower the bell back to the rack, absorbing it with soft knees.'],
      ['reset', 'Reset', 3.4, 4.2, 'natural', 0.2, 'Stand tall in the rack and reset.']],
    mistakes: [['Dipping forward onto the toes', 'Dip straight down with the weight on the mid-foot and heels.'], ['Pressing before the legs finish', 'Let the leg drive launch the bell, then press.'],
      ['Leaning away from the bell', 'Brace the trunk and keep the ribs down.'], ['Soft elbow at the top', 'Finish with the arm locked and the bell over the shoulder.']],
    kin: [['Dip', 'Short dip of about 5-10 cm, trunk upright (clinical opinion)', [], 'Knees about 5 degrees in the rack', 'Knees about 28 degrees, pelvis about 6 cm lower'],
      ['Press', 'Arm straight overhead with the bell over the shoulder (clinical opinion)', [], 'Upper arm by the ribs in the rack', 'Arm vertical overhead, elbow nearly straight'],
      ['Tempo', 'Fast dip and drive, controlled return (clinical opinion)', [], 'Rack 0.8 s', '0.45 s dip, 0.6 s drive and press, 0.5 s lockout, 1 s back to the rack']],
    sources: ['campos2020', 'saeterbakken2013'], safety: Object.assign({ regressions: ['Strict one-arm press.', 'Lighter bell.'], progressions: ['One-arm jerk.', 'Double kettlebell push press.'] }, SAFE_PRESS),
    camera: 'threeQuarter', cameraOver: camQ, planted: ['leg_r', 'leg_l'], measure: 'kneeFlexion',
    guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 1.25, to: 1.85, label: 'Straight up over the shoulder' }, { id: 'elbowAngle', kind: 'jointAngle', joint: 'elbow_r', normBand: [0, 15], label: 'Arm straight at the top' }],
  },
  chain: {
    keys: [key('rack', 0, 'rack', 'rack'), { same: 'rack', t: 0.8 }, key('dip', 1.15, 'dip', 'rack', 1), { same: 'dip', t: 1.25 }, key('p50', 1.55, 'p50', 'pressMid', 1), key('top', 1.85, 'top', 'overhead', 1),
      { same: 'top', t: 2.35 }, key('dn', 2.9, 'p50', 'down', 1), { ref: 'rack', t: 3.4, n: 1 }, { same: 'rack', t: 4.2 }],
    left: 'relaxed', props: [K.kbR('rack')], kbs: [{ side: 'r', grip: 'rack', skip: /^(hand|thumb|forearm|upperarm|deltoid)_r$/ }], measure: 'kneeFlexion', range: { pad: 6 }, maxJump: 14,
  },
});


/* ---------------- shared pieces ---------------- */
const base = (o) => Object.assign({ type: 'Strength', difficulty: 'Intermediate', plane: 'Sagittal', laterality: 'Unilateral', side: 'right', camera: 'threeQuarter', cameraOver: camQ, planted: ['leg_r', 'leg_l'] }, o);
const SKR = /^(hand|thumb|forearm|upperarm|deltoid)_r$/, SKL = /^(hand|thumb|forearm|upperarm|deltoid)_l$/;
const PR0 = { feet: flat, knee: 4, pitch: 1, sc: { protract: 4, elevate: 6 } };
const PR1 = { feet: flat, knee: 4, pitch: 1, sc: { protract: 2, elevate: 12 } };
const PR2 = { feet: flat, knee: 4, pitch: 1, sc: { protract: 0, elevate: 20 } };
const CA = Object.assign({}, K.P.CLEAN_ARMS, { stand: K.P.hangKey(6, 10, 5), h50: K.P.hangKey(6, 10, 5), hang: K.P.hangKey(5, 10, 5), catch: A.rack, absorb: A.rack, rise: A.rack, rack: A.rack });
const ck = (name, t, n, arm) => key(name, t, name, arm || CA[name], n);
// hang -> clean -> rack (times as the kettlebell clean and push press)
const cleanKeys = (arms = CA) => [key('stand', 0, 'stand', arms.stand), { same: 'stand', t: 0.5 }, key('h50', 0.85, 'h50', arms.h50), key('hang', 1.2, 'hang', arms.hang), { same: 'hang', t: 1.32 },
  key('ext', 1.5, 'ext', arms.ext, 2), key('pull', 1.63, 'pull', arms.pull, 2), key('turn', 1.74, 'turn', arms.turn, 1), key('catch', 1.85, 'catch', arms.catch, 1),
  key('absorb', 2.02, 'absorb', arms.absorb), key('rise', 2.45, 'rise', arms.rise), key('rack', 2.85, 'rack', arms.rack)];
const lowerKeys = (t, arms = CA) => [key('low1', +(t + 0.4).toFixed(3), 'low1', arms.low1, 1), key('low2', +(t + 0.75).toFixed(3), 'low2', arms.low2, 1), { ref: 'stand', t: +(t + 1.15).toFixed(3), n: 1 }];
const CLEAN_KIN = (extra = []) => [['Catch', 'Quarter squat, upright trunk, elbow tucked (NSCA Essentials)', ['nsca_clean'], 'Hinge to the hang: knees about 24 degrees, trunk about 30 degrees forward', 'Bell racked on the forearm, knees about 50 degrees in the catch'],
  ['Tempo', 'Explosive hip drive, controlled lowering (NSCA Essentials)', ['nsca_clean'], 'About 0.8 s hinge to the hang', 'About 0.5 s drive and rack'], ...extra];
const SAFE_CLEAN = { cautions: ['Learn the swing first; let the bell travel close to the body so it does not bang the forearm.'], modify: ['Wrist bruising: loosen the grip at the top and let the hand slide around the handle.'] };
const kbRack = [{ side: 'r', grip: 'rack', skip: SKR }];
const kbHandle = [{ side: 'r', grip: 'handle', skip: SKR }];

/* ---------------- one-arm clean ---------------- */
SPECS['kettlebell-one-arm-clean'] = () => ({
  meta: base({
    id: 'kettlebell-one-arm-clean', name: 'Kettlebell One Arm Clean', url: '',
    aliases: ['Single-arm kettlebell clean', 'KB clean (one arm)', 'Kettlebell hang clean to rack'],
    type: 'Power (ballistic hip hinge to the rack)', bodyPart: 'Weightlifting (hips, back and shoulders)', secondary: ['Hips (glutes and hamstrings)', 'Shoulders', 'Forearms (grip)', 'Core'], equipment: KB1,
    mechanics: 'Compound (explosive hip extension, the bell pulled close and racked)',
    muscles: { target: ['glute_max*', 'hamstrings*'], synergist: ['quads*', 'upper_traps_r', 'ant_deltoid_r', 'lat_deltoid_r', 'biceps_r', 'spinal_extensors*', 'calves*'], stabilizer: ['core', 'obliques*', 'forearm_flexors_r', 'lats_r'] },
    notes: { glute_max_r: 'The hip snap drives the bell up.', upper_traps_r: 'Shrug and elbow pull keep the bell close.', biceps_r: 'Guides the bell into the rack.', obliques_l: 'Resist the one-sided load.' },
    breathing: ['Breathe in on the hinge, sharp breath out as the hips snap and the bell lands in the rack.', 'About 0.8 s hinge, 0.5 s drive and rack'],
    rx: ['3-5', '5-8 per arm', 'Explosive drive, controlled lowering', '1-2 times a week', 'Heavier bell, then clean from the swing or add a press'],
    phases: [['setup', 'Stand, bell in the right hand', 0, 0.5, 'inhale', 0.12, 'Feet hip width, kettlebell in the right hand in front of the thigh, left arm relaxed.'],
      ['hinge', 'Hinge to the hang', 0.5, 1.32, 'hold', 0.35, 'Push the hips back with a flat back, bell between the thighs.'],
      ['explode', 'Drive the hips', 1.32, 1.63, 'hold', 1, 'Snap the hips and knees straight; pull the elbow back so the bell stays close.'],
      ['catch', 'Rack the bell', 1.63, 2.02, 'exhale', 0.6, 'Spear the hand through and catch the bell on the back of the forearm, elbow tucked, knees soft.'],
      ['stand', 'Stand tall in the rack', 2.02, 3.3, 'natural', 0.3, 'Stand tall, wrist straight, bell resting on the forearm.'],
      ['lower', 'Lower to the hang', 3.3, 4.45, 'inhale', 0.3, 'Let the bell drop back between the legs with a hinge.'],
      ['reset', 'Stand', 4.45, 5.0, 'natural', 0.12, 'Stand tall and reset.']],
    mistakes: [['Swinging the bell out wide', 'Keep the elbow close and the bell travelling up the body.'], ['Letting the bell crash onto the forearm', 'Spear the hand through early.'],
      ['Lifting with the arm', 'Drive with the hips; the arm only guides.'], ['Bent wrist in the rack', 'Keep the wrist straight and the fist by the chest.']],
    kin: CLEAN_KIN(), sources: ['nsca_clean', 'suchomel2014', 'mcgill2012'], safety: Object.assign({ regressions: ['Kettlebell swing.', 'Dead clean from the floor.'], progressions: ['Clean and press.', 'Double kettlebell clean.'] }, SAFE_CLEAN),
    measure: 'kneeFlexion', guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 1.32, to: 2.02, label: 'Close to the body' }],
  }),
  chain: { keys: [...cleanKeys(), { same: 'rack', t: 3.3 }, ...lowerKeys(3.3), { same: 'stand', t: 5.0 }], left: 'relaxed', props: [K.kbFlip('r')], flip: 'r', measure: 'kneeFlexion', maxJump: 40 },
});

/* ---------------- one-arm clean and jerk ---------------- */
SPECS['kettlebell-one-arm-clean-and-jerk'] = () => ({
  meta: base({
    id: 'kettlebell-one-arm-clean-and-jerk', name: 'Kettlebell One Arm Clean and Jerk', url: '',
    aliases: ['Single-arm kettlebell clean and jerk', 'Kettlebell long cycle (one arm)', 'One-arm KB clean and jerk'],
    type: 'Power (Olympic-style kettlebell lift)', bodyPart: 'Weightlifting (whole body)', secondary: ['Hips (glutes and hamstrings)', 'Thighs (quadriceps)', 'Shoulders', 'Upper arms (triceps)', 'Core'], equipment: KB1, difficulty: 'Advanced',
    mechanics: 'Compound (clean to the rack, then dip, drive and re-dip under a locked arm)',
    muscles: { target: ['glute_max*', 'quads*', 'ant_deltoid_r', 'triceps_r'], synergist: ['hamstrings*', 'lat_deltoid_r', 'upper_traps_r', 'calves*', 'serratus_r'], stabilizer: ['core', 'obliques*', 'spinal_extensors*', 'forearm_flexors_r'] },
    notes: { quads_r: 'Drive out of the dip and catch the second dip.', triceps_r: 'Locks the arm as the body drops under the bell.', glute_max_r: 'Hip snap of the clean.' },
    breathing: ['Breathe out as the bell lands in the rack and again on the drive; breathe in at the top and in the rack.', 'Clean about 1.5 s, jerk about 1 s, lowering about 2 s'],
    rx: ['3-5', '3-6 per arm', 'Explosive clean and jerk, controlled lowering', '1-2 times a week', 'Heavier bell, or timed sets (long cycle)'],
    phases: [['setup', 'Stand, bell in the right hand', 0, 0.5, 'inhale', 0.12, 'Feet hip width, kettlebell in the right hand in front of the thigh.'],
      ['hinge', 'Hinge to the hang', 0.5, 1.32, 'hold', 0.35, 'Hinge with a flat back, bell between the thighs.'],
      ['explode', 'Drive the hips', 1.32, 1.63, 'hold', 1, 'Snap the hips and pull the elbow back, bell close.'],
      ['catch', 'Rack the bell', 1.63, 2.02, 'exhale', 0.6, 'Catch the bell in the rack with soft knees.'],
      ['stand', 'Stand tall in the rack', 2.02, 3.1, 'natural', 0.3, 'Stand tall, elbow on the ribs.'],
      ['dip', 'Dip', 3.1, 3.5, 'inhale', 0.5, 'Short dip of the knees, heels down, trunk upright.'],
      ['drive', 'Drive', 3.5, 3.7, 'hold', 1, 'Drive the legs hard so the bell leaves the shoulder.'],
      ['redip', 'Drop under', 3.7, 4.05, 'hold', 0.8, 'Drop into a second dip as the arm locks out.'],
      ['recover', 'Stand up', 4.05, 4.5, 'exhale', 0.6, 'Stand up with the arm locked.'],
      ['lockout', 'Lockout overhead', 4.5, 4.9, 'natural', 0.45, 'Arm locked, bell over the shoulder, legs straight.'],
      ['down', 'Back to the rack', 4.9, 5.95, 'inhale', 0.4, 'Lower the bell to the rack, knees soft.'],
      ['rack', 'Rack', 5.95, 6.15, 'natural', 0.25, 'Settle in the rack.'],
      ['lower', 'Lower to the hang', 6.15, 7.3, 'inhale', 0.3, 'Drop the bell back between the legs with a hinge.'],
      ['reset', 'Stand', 7.3, 7.9, 'natural', 0.12, 'Stand tall and reset.']],
    mistakes: [['Pressing the bell out instead of dropping under', 'Lock the arm by dipping the body, not by pressing.'], ['Heels rising in the dip', 'Dip straight down with the heels flat.'],
      ['Bell swinging wide in the clean', 'Keep the elbow close to the body.'], ['Standing up with a bent arm', 'Lock the arm in the second dip, then stand.']],
    kin: CLEAN_KIN([['Jerk', 'Dip, drive, then a second dip under a locked arm (common kettlebell sport coaching)', [], 'Dip: knees about 28 degrees', 'Second dip: knees about 34 degrees with the arm locked']]),
    sources: ['nsca_clean', 'suchomel2014'], safety: Object.assign({ regressions: ['Clean and push press.', 'One-arm push press.'], progressions: ['Double kettlebell clean and jerk.', 'Timed long-cycle sets.'] }, SAFE_CLEAN),
    measure: 'kneeFlexion', guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 3.5, to: 4.05, label: 'Straight up, body drops under' }],
  }),
  chain: {
    keys: [...cleanKeys(), { same: 'rack', t: 3.1 }, key('dip', 3.4, 'dip', 'rack', 1), { same: 'dip', t: 3.5 }, key('drive', 3.7, 'p50', 'pressMid', 1), key('redip', 3.9, 'redip', 'overhead', 1), { same: 'redip', t: 4.05 },
      key('top', 4.5, 'top', 'overhead'), { same: 'top', t: 4.9 }, key('dn', 5.45, 'p50', 'down', 1), { ref: 'rack', t: 5.95, n: 1 }, { same: 'rack', t: 6.15 }, ...lowerKeys(6.15), { same: 'stand', t: 7.9 }],
    left: 'relaxed', props: [K.kbFlip('r')], flip: 'r', measure: 'kneeFlexion', maxJump: 40,
  },
});

/* ---------------- strict presses ---------------- */
const PRESS_PH = (side = 'right') => [['setup', 'Bell at the shoulder', 0, 0.8, 'inhale', 0.25, null], ['press', 'Press', 0.8, 2.2, 'exhale', 0.85, null], ['top', 'Lockout', 2.2, 2.6, 'natural', 0.6, null], ['lower', 'Lower', 2.6, 4.4, 'inhale', 0.5, null], ['reset', 'Reset', 4.4, 5.2, 'natural', 0.2, null]];
const withCues = (ph, cues) => ph.map((p, i) => { const q = p.slice(); q[6] = cues[i]; return q; });
const pressKeys = (a0, a1, a2, down) => [key('b0', 0, PR0, a0), { same: 'b0', t: 0.8 }, key('b1', 1.5, PR1, a1, 1), key('b2', 2.2, PR2, a2, 1), { same: 'b2', t: 2.6 },
  down ? key('d1', 3.5, PR1, down, 1) : { ref: 'b1', t: 3.5, n: 1 }, { ref: 'b0', t: 4.4, n: 1 }, { same: 'b0', t: 5.2 }];
const PRESS_KIN = (setup, peak) => [['Press', 'Arm straight overhead, bell over the shoulder, trunk upright (clinical opinion)', [], setup, peak], ['Tempo', 'About 1.5 s up, 2 s down (clinical opinion)', [], 'Hold 0.8 s at the shoulder', '1.4 s up, 0.4 s lockout, 1.8 s down']];
const PRESS_MUS = { target: ['ant_deltoid_r', 'lat_deltoid_r'], synergist: ['triceps_r', 'upper_traps_r', 'serratus_r'], stabilizer: ['core', 'obliques*', 'forearm_flexors_r', 'rotator'] };
const pm = (extra = {}) => { const m = clone(PRESS_MUS); m.stabilizer = m.stabilizer.filter((x) => x !== 'rotator').concat(['infraspinatus_r', 'glute_max*']); return Object.assign(m, extra); };

SPECS['kettlebell-standing-bottoms-up-one-arm-shoulder-press'] = () => ({
  meta: base({
    id: 'kettlebell-standing-bottoms-up-one-arm-shoulder-press', name: 'Kettlebell Standing Bottoms-up One Arm Shoulder Press', url: '',
    aliases: ['Standing bottoms-up kettlebell press', 'Bottoms-up KB press (standing)', 'Upside-down kettlebell shoulder press'],
    bodyPart: 'Shoulders (front and side deltoids)', secondary: ['Forearms (grip)', 'Upper arms (triceps)', 'Core'], equipment: KB1, mechanics: 'Compound (one-arm vertical press with the bell balanced upside down)',
    muscles: pm({ stabilizer: ['core', 'obliques*', 'forearm_flexors_r', 'infraspinatus_r', 'glute_max*'] }),
    notes: { forearm_flexors_r: 'Crush grip keeps the upside-down bell balanced over the fist.', infraspinatus_r: 'Rotator cuff steadies the shoulder against the wobbling bell (McGill 2012).', obliques_l: 'Resist leaning away from the bell.' },
    breathing: ['Brace and breathe out through the press, breathe in on the way down.', 'Slow: about 1.5 s up, 2 s down'],
    rx: ['3-4', '5-8 per arm', 'Slow and controlled, bell balanced throughout', '2 times a week', 'Heavier bell or a slower lowering'],
    phases: withCues(PRESS_PH(), ['Stand tall, feet hip width. Hold the kettlebell upside down by the handle at the right shoulder, forearm vertical, crushing the handle; left hand on the hip.',
      'Breathe out and press straight up, keeping the forearm vertical and the bell balanced over the fist.', 'Arm nearly straight, biceps by the ear, bell stacked over the wrist and shoulder.',
      'Lower slowly to the shoulder, still crushing the handle.', 'Reset the balance and repeat; switch arms after the set.']),
    mistakes: [['Bell tipping over', 'Squeeze the handle harder and keep the forearm vertical.'], ['Leaning back to press', 'Squeeze the glutes and keep the ribs down.'], ['Elbow flaring out wide', 'Keep the elbow just in front of the body.'], ['Rushing the rep', 'Move slowly; balance is the point.']],
    kin: PRESS_KIN('Fist in front of the shoulder, forearm vertical', 'Arm vertical overhead, elbow nearly straight'), sources: ['mcgill2012', 'campos2020', 'saeterbakken2013'],
    safety: Object.assign({ regressions: ['Regular (bell-down) one-arm press.', 'Half-kneeling bottoms-up press.'], progressions: ['Heavier bell.', 'Bottoms-up overhead carry.'] }, SAFE_PRESS), measure: 'kneeFlexion',
    guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.8, to: 2.2, label: 'Forearm vertical, straight up' }],
  }),
  chain: { keys: pressKeys(A.bup, A.bupMid, A.bupTop), left: 'hip', props: [K.kbR('handle')], kbs: kbHandle, measure: 'kneeFlexion', range: { pad: 3 } },
});

const OH_FWD = { w: K.S([2, 48.6, 4]), elbow: K.S([2, 24.2, 6]), thumb: [0, 0, -1], elbowW: 1 };
SPECS['kettlebell-one-arm-military-press-to-side'] = () => ({
  meta: base({
    id: 'kettlebell-one-arm-military-press-to-side', name: 'Kettlebell One Arm Military Press To Side', url: '',
    aliases: ['Kettlebell side military press', 'One-arm kettlebell press from the side of the shoulder', 'Kettlebell frontal-plane press'],
    bodyPart: 'Shoulders (side deltoid)', secondary: ['Upper arms (triceps)', 'Upper back (trapezius)', 'Core'], equipment: KB1, plane: 'Frontal', mechanics: 'Compound (one-arm press with the elbow out to the side)',
    muscles: pm({ target: ['lat_deltoid_r', 'ant_deltoid_r'], synergist: ['triceps_r', 'upper_traps_r', 'serratus_r'] }),
    notes: { lat_deltoid_r: 'The elbow-out start puts the side deltoid in the lead (Campos 2020).', upper_traps_r: 'Upward rotation of the shoulder blade overhead.', obliques_l: 'Stop the trunk leaning away.' },
    breathing: ['Breathe out through the press, breathe in on the way down.', 'About 1.5 s up, 2 s down'],
    rx: ['3-4', '6-10 per arm', 'Controlled: 1.5 s up, 2 s down', '1-2 times a week', 'Heavier bell or a pause at the start position'],
    phases: withCues(PRESS_PH(), ['Stand tall, feet hip width. Kettlebell at the side of the right shoulder, upper arm out to the side about level, forearm vertical, palm forward; left hand on the hip.',
      'Breathe out and press up and slightly in, the elbow travelling out to the side.', 'Arm straight overhead, bell over the shoulder.', 'Lower back to the side of the shoulder with control.', 'Brace and repeat; switch arms after the set.']),
    mistakes: [['Elbow drifting forward', 'Keep the elbow out to the side in line with the shoulders.'], ['Leaning away from the bell', 'Brace the trunk, ribs down.'], ['Shrugging at the start', 'Set the shoulder down before pressing.'], ['Bent wrist', 'Keep the wrist straight under the bell.']],
    kin: PRESS_KIN('Upper arm out to the side about level, forearm vertical', 'Arm vertical overhead'), sources: ['campos2020', 'saeterbakken2013'],
    safety: Object.assign({ regressions: ['Regular one-arm press (elbow forward).', 'Lighter bell.'], progressions: ['Heavier bell.', 'Half-kneeling version.'] }, SAFE_PRESS), measure: 'kneeFlexion',
    guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.8, to: 2.2, label: 'Up from the side of the shoulder' }],
  }),
  chain: { keys: pressKeys(A.sideLow, A.sideMid, OH_FWD), left: 'hip', props: [K.kbR('rack')], kbs: kbRack, measure: 'kneeFlexion', range: { pad: 3 } },
});

const ANG_MID = { w: K.S([26, 12, 8]), elbow: K.S([12, -10, 15]), thumb: [-1, 0, 0], elbowW: 1 };
const ANG_TOP = { w: K.S([33, 35, 4]), elbow: K.S([16.5, 17.5, 6]), thumb: [-1, 0, 0], elbowW: 1 };
SPECS['kettlebell-angled-press'] = () => ({
  meta: base({
    id: 'kettlebell-angled-press', name: 'Kettlebell Angled Press', url: '',
    aliases: ['Kettlebell incline-path press', 'One-arm kettlebell 45-degree press', 'Standing kettlebell angled shoulder press'],
    bodyPart: 'Shoulders (front deltoid)', secondary: ['Chest (upper pectoral)', 'Upper back (serratus)', 'Upper arms (triceps)', 'Core'], equipment: KB1, mechanics: 'Compound (one-arm press up and forward at about 45 degrees)',
    muscles: { target: ['ant_deltoid_r', 'pec_r'], synergist: ['triceps_r', 'serratus_r', 'lat_deltoid_r'], stabilizer: ['core', 'obliques*', 'forearm_flexors_r', 'spinal_extensors*'] },
    notes: { ant_deltoid_r: 'Flexes the shoulder through the angled path.', pec_r: 'Upper (clavicular) fibres help on the 45-degree path.', serratus_r: 'Reaches the shoulder blade forward at the end.', spinal_extensors_l: 'Resist the forward pull of the bell.' },
    breathing: ['Breathe out as you press, breathe in on the way back.', 'About 1.4 s out, 1.8 s back'],
    rx: ['3', '8-10 per arm', 'Controlled: 1.5 s out, 2 s back', '1-2 times a week', 'Heavier bell or a pause at full reach'],
    phases: withCues(PRESS_PH(), ['Stand tall, feet hip width. Kettlebell racked at the right shoulder, palm facing in; left hand on the hip.',
      'Breathe out and press the bell up and forward at about 45 degrees, like an incline press.', 'Arm straight, reaching forward and up, shoulder blade wrapped forward.', 'Bring the bell back to the rack under control.', 'Brace and repeat; switch arms after the set.']),
    mistakes: [['Leaning back to change the angle', 'Keep the trunk vertical; only the arm moves.'], ['Shrugging toward the ear', 'Keep the shoulder down and reach forward.'], ['Bent wrist under the bell', 'Keep the wrist straight.'], ['Rushing back to the rack', 'Lower over about 2 s.']],
    kin: PRESS_KIN('Fist at the shoulder, elbow down', 'Arm straight, about 45 degrees above horizontal'), sources: ['campos2020', 'rodriguez2020'],
    safety: Object.assign({ regressions: ['Half range.', 'Lighter bell.'], progressions: ['Heavier bell.', 'Half-kneeling version.'] }, SAFE_PRESS), measure: 'kneeFlexion',
    guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.8, to: 2.2, label: 'Up and forward at about 45 degrees' }],
  }),
  chain: { keys: pressKeys(A.rack, ANG_MID, ANG_TOP), left: 'hip', props: [K.kbR('rack')], kbs: kbRack, measure: 'kneeFlexion', range: { pad: 3 } },
});

SPECS['kettlebell-two-arm-military-press'] = () => ({
  meta: base({
    id: 'kettlebell-two-arm-military-press', name: 'Kettlebell Two Arm Military Press', url: '',
    aliases: ['Double kettlebell military press', 'Double KB strict press', 'Two-kettlebell overhead press'], laterality: 'Bilateral, symmetric', side: 'bilateral',
    bodyPart: 'Shoulders (front and side deltoids)', secondary: ['Upper arms (triceps)', 'Upper back (trapezius)', 'Core'], equipment: KB2, mechanics: 'Compound (two-arm strict vertical press)',
    muscles: { target: ['ant_deltoid*', 'lat_deltoid*'], synergist: ['triceps*', 'upper_traps*', 'serratus*'], stabilizer: ['core', 'spinal_extensors*', 'glute_max*', 'forearm_flexors*'] },
    notes: { ant_deltoid_r: 'Main pressing muscle from the rack (Campos 2020).', triceps_r: 'Lock the elbows out.', core: 'Keeps the ribs down and the trunk from arching under two bells (Saeterbakken 2013).' },
    breathing: ['Brace in the rack, breathe out through the press, breathe in on the way down.', 'About 1.5 s up, 2 s down'],
    rx: ['3-5', '5-8', 'Strict: no leg drive, 1.5 s up, 2 s down', '1-2 times a week', 'Heavier bells, then the double push press'],
    phases: withCues(PRESS_PH(), ['Stand tall, feet hip width, a kettlebell racked at each shoulder (bells on the backs of the forearms, elbows tucked).',
      'Breathe out and press both bells straight up without bending the knees.', 'Arms straight, biceps by the ears, bells over the shoulders.', 'Lower both bells back to the rack under control.', 'Brace and repeat.']),
    mistakes: [['Arching the lower back', 'Squeeze the glutes and keep the ribs down.'], ['Using the legs', 'Keep the knees locked; it is a strict press.'], ['Bells drifting forward', 'Finish with the bells over the shoulders.'], ['Flared elbows in the rack', 'Start with the elbows tucked in front of the ribs.']],
    kin: PRESS_KIN('Fists in front of the shoulders, elbows tucked', 'Both arms vertical overhead'), sources: ['campos2020', 'saeterbakken2013'],
    safety: Object.assign({ regressions: ['One-arm press.', 'Seated double press.'], progressions: ['Double push press.', 'Heavier bells.'] }, SAFE_PRESS), measure: 'kneeFlexion',
    guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.8, to: 2.2, label: 'Straight up' }],
  }),
  chain: { keys: pressKeys(A.rack, A.pressMid, A.overhead, A.down), both: true, props: [K.kbR('rack', 'r'), K.kbR('rack', 'l')], kbs: [{ side: 'r', grip: 'rack', skip: SKR }, { side: 'l', grip: 'rack', skip: SKL }], measure: 'kneeFlexion', range: { pad: 3 } },
});

SPECS['kettlebell-alternating-press'] = () => ({
  meta: base({
    id: 'kettlebell-alternating-press', name: 'Kettlebell Alternating Press', url: '',
    aliases: ['Double kettlebell alternating press', 'Standing alternating KB press', 'Kettlebell seesaw press (standing)'], laterality: 'Bilateral, alternating', side: 'bilateral',
    bodyPart: 'Shoulders (front and side deltoids)', secondary: ['Upper arms (triceps)', 'Core (obliques)'], equipment: KB2, mechanics: 'Compound (one arm presses while the other holds the rack)',
    muscles: { target: ['ant_deltoid*', 'lat_deltoid*'], synergist: ['triceps*', 'upper_traps*', 'serratus*'], stabilizer: ['core', 'obliques*', 'spinal_extensors*', 'forearm_flexors*'] },
    notes: { ant_deltoid_r: 'Presses each arm in turn.', obliques_r: 'Resist the side bend of the uneven load.', forearm_flexors_l: 'Holds the waiting bell in the rack.' },
    breathing: ['Breathe out as each arm presses, breathe in as it lowers.', 'About 1.5 s up and 2 s down per arm'],
    rx: ['3-4', '5-8 per arm', 'Controlled, alternate arms each rep', '1-2 times a week', 'Heavier bells, or the seesaw (one up as the other comes down)'],
    phases: [['setup', 'Both bells racked', 0, 0.8, 'inhale', 0.25, 'Stand tall, feet hip width, a kettlebell racked at each shoulder.'],
      ['pressR', 'Press right', 0.8, 2.2, 'exhale', 0.85, 'Press the right bell straight up; the left stays in the rack.'], ['topR', 'Right lockout', 2.2, 2.6, 'natural', 0.6, 'Right arm straight overhead, trunk tall.'],
      ['lowerR', 'Lower right', 2.6, 4.4, 'inhale', 0.5, 'Lower the right bell back to the rack.'], ['switch', 'Both racked', 4.4, 6.0, 'natural', 0.25, 'Brace again with both bells racked.'],
      ['pressL', 'Press left', 6.0, 7.4, 'exhale', 0.85, 'Press the left bell straight up; the right stays in the rack.'], ['topL', 'Left lockout', 7.4, 7.8, 'natural', 0.6, 'Left arm straight overhead.'],
      ['lowerL', 'Lower left', 7.8, 9.6, 'inhale', 0.5, 'Lower the left bell back to the rack.'], ['reset', 'Reset', 9.6, 10.4, 'natural', 0.2, 'Stand tall and repeat.']],
    mistakes: [['Leaning away from the pressing arm', 'Brace the obliques and keep the shoulders level.'], ['Racked bell drifting down', 'Keep the waiting bell tight in the rack.'], ['Arching the back', 'Ribs down, glutes tight.'], ['Pressing forward of the head', 'Finish over the shoulder.']],
    kin: PRESS_KIN('Both fists at the shoulders', 'One arm vertical overhead at a time'), sources: ['campos2020', 'saeterbakken2013'],
    safety: Object.assign({ regressions: ['One kettlebell, one arm.', 'Seated alternating press.'], progressions: ['Seesaw press.', 'Heavier bells.'] }, SAFE_PRESS), measure: 'kneeFlexion',
    guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.8, to: 2.2, label: 'Straight up' }],
  }),
  chain: { keys: pressKeys(A.rack, A.pressMid, A.overhead, A.down), left: 'mirrorRef', leftRef: 'b0', alternate: true, props: [K.kbR('rack', 'r'), K.kbR('rack', 'l')], kbs: [{ side: 'r', grip: 'rack', skip: SKR }, { side: 'l', grip: 'rack', skip: SKL }], measure: 'kneeFlexion', range: { pad: 3 } },
});

/* ---------------- double alternating hang clean ---------------- */
SPECS['kettlebell-double-alternating-hang-clean'] = () => ({
  meta: base({
    id: 'kettlebell-double-alternating-hang-clean', name: 'Kettlebell Double Alternating Hang Clean', url: '',
    aliases: ['Alternating double kettlebell hang clean', 'Two-kettlebell alternating clean', 'KB alternating hang clean'], laterality: 'Bilateral, alternating', side: 'bilateral',
    type: 'Power (ballistic hip hinge to the rack)', bodyPart: 'Shoulders (and hips)', secondary: ['Hips (glutes and hamstrings)', 'Upper back (trapezius)', 'Forearms (grip)', 'Core'], equipment: KB2,
    mechanics: 'Compound (one bell cleaned from the hang while the other hangs, then the other side)',
    muscles: { target: ['glute_max*', 'hamstrings*', 'upper_traps*'], synergist: ['quads*', 'ant_deltoid*', 'biceps*', 'spinal_extensors*', 'calves*'], stabilizer: ['core', 'obliques*', 'forearm_flexors*'] },
    notes: { glute_max_r: 'Hip snap drives each clean.', upper_traps_r: 'Shrug and elbow pull guide the bell up close.', obliques_r: 'Resist the uneven load while one bell is racked.' },
    breathing: ['Breathe in on the hinge, breathe out as each bell lands in the rack.', 'About 0.8 s hinge, 0.5 s drive per clean'],
    rx: ['3-4', '5-8 per arm', 'Explosive clean, controlled lowering, alternate arms', '1-2 times a week', 'Heavier bells, or double cleans'],
    phases: [['setup', 'Stand, bells hanging', 0, 0.5, 'inhale', 0.12, 'Feet hip width, a kettlebell in each hand hanging in front of the thighs.'],
      ['hingeR', 'Hinge to the hang', 0.5, 1.32, 'hold', 0.35, 'Hinge with a flat back, bells at the knees.'], ['explodeR', 'Drive, right clean', 1.32, 1.63, 'hold', 1, 'Snap the hips and pull the right elbow back, bell close.'],
      ['catchR', 'Rack right', 1.63, 2.02, 'exhale', 0.6, 'Catch the right bell in the rack, knees soft; the left keeps hanging.'], ['standR', 'Stand tall', 2.02, 3.2, 'natural', 0.3, 'Stand tall, right bell racked.'],
      ['lowerR', 'Lower right', 3.2, 4.35, 'inhale', 0.3, 'Lower the right bell back to the hang.'], ['switch', 'Stand', 4.35, 5.1, 'natural', 0.12, 'Stand tall with both bells hanging.'],
      ['hingeL', 'Hinge to the hang', 5.1, 5.92, 'hold', 0.35, 'Hinge again with a flat back.'], ['explodeL', 'Drive, left clean', 5.92, 6.23, 'hold', 1, 'Snap the hips and pull the left elbow back.'],
      ['catchL', 'Rack left', 6.23, 6.62, 'exhale', 0.6, 'Catch the left bell in the rack.'], ['standL', 'Stand tall', 6.62, 7.8, 'natural', 0.3, 'Stand tall, left bell racked.'],
      ['lowerL', 'Lower left', 7.8, 8.95, 'inhale', 0.3, 'Lower the left bell back to the hang.'], ['reset', 'Stand', 8.95, 9.2, 'natural', 0.12, 'Stand tall and repeat.']],
    mistakes: [['Curling the bell up', 'Drive with the hips; the arm only guides.'], ['Bell flipping onto the forearm', 'Keep the elbow close and spear the hand through.'], ['Rounding the back in the hang', 'Hinge with a long, flat back.'], ['Twisting toward the working side', 'Keep the hips and shoulders square.']],
    kin: CLEAN_KIN(), sources: ['nsca_clean', 'suchomel2014'], safety: Object.assign({ regressions: ['One-arm clean.', 'Double swing.'], progressions: ['Double clean.', 'Alternating clean and press.'] }, SAFE_CLEAN), measure: 'kneeFlexion',
    guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 1.32, to: 2.02, label: 'Close to the body' }],
  }),
  chain: { keys: [...cleanKeys(), { same: 'rack', t: 3.2 }, ...lowerKeys(3.2), { same: 'stand', t: 4.6 }], left: { solve: CA.stand }, alternate: true,
    props: [K.kbFlip('r'), K.kbFlip('l')], flip: ['r', 'l'], measure: 'kneeFlexion', maxJump: 40 },
});


/* ---------------- two-arm clean (one bell, both hands on the handle) ---------------- */
const Z2 = -13.5; // wrist offset toward the midline (hands about 13 cm apart on the handle)
const TA = {
  stand: K.P.hangKey(14, Z2, 5), h50: K.P.hangKey(14, Z2, 5), hang: K.P.hangKey(12, Z2, 5), ext: K.P.hangKey(24, Z2, 5),
  pull: { w: K.S([20, -25, Z2]), elbow: K.S([0, -12, 9]), thumb: [1, 0, 0], elbowW: 1.5 },
  turn: { w: K.S([32, -16, Z2]), elbow: K.S([8, -20, 0]), thumb: [0, 1, 0], elbowW: 1.5 },
  rack: { w: K.S([31, -11, Z2]), elbow: K.S([13, -24, -4]), thumb: [-1, 0, 0], elbowW: 1 },
  low1: { w: K.S([30, -26, Z2]), elbow: K.S([4, -24, -2]), thumb: [0, 1, 0], elbowW: 1.5 }, low2: K.P.hangKey(18, Z2, 15),
};
TA.catch = TA.rack; TA.absorb = TA.rack; TA.rise = TA.rack;
const FREE2 = { free: true, hold: 'pass', hang: true };
SPECS['kettlebell-two-arm-clean'] = () => ({
  meta: base({
    id: 'kettlebell-two-arm-clean', name: 'Kettlebell Two Arm Clean', url: '',
    aliases: ['Two-hand kettlebell clean', 'Kettlebell clean to chest (two hands)', 'Two-handed KB hang clean'], laterality: 'Bilateral, symmetric', side: 'bilateral',
    type: 'Power (ballistic hip hinge to the chest)', bodyPart: 'Shoulders (and hips)', secondary: ['Hips (glutes and hamstrings)', 'Upper back (trapezius)', 'Forearms (grip)', 'Core'], equipment: KB1, difficulty: 'Beginner',
    mechanics: 'Compound (explosive hip extension, the bell pulled close and caught at the chest with both hands)',
    muscles: { target: ['glute_max*', 'hamstrings*', 'upper_traps*'], synergist: ['quads*', 'ant_deltoid*', 'biceps*', 'spinal_extensors*', 'calves*'], stabilizer: ['core', 'forearm_flexors*', 'lats*'] },
    notes: { glute_max_r: 'Hip snap drives the bell up.', upper_traps_r: 'Shrug and high elbows keep the bell close.', biceps_r: 'Guide the bell into the chest hold.' },
    breathing: ['Breathe in on the hinge, breathe out as the bell lands at the chest.', 'About 0.8 s hinge, 0.5 s drive and catch'],
    rx: ['3-4', '6-10', 'Explosive drive, controlled lowering', '1-2 times a week', 'Heavier bell, then the one-arm clean'],
    phases: [['setup', 'Stand, bell in both hands', 0, 0.5, 'inhale', 0.12, 'Feet hip width, both hands on the kettlebell handle, bell hanging in front of the thighs.'],
      ['hinge', 'Hinge to the hang', 0.5, 1.32, 'hold', 0.35, 'Push the hips back with a flat back, bell at the knees.'],
      ['explode', 'Drive the hips', 1.32, 1.63, 'hold', 1, 'Snap the hips and pull the elbows up and out, bell close to the body.'],
      ['catch', 'Catch at the chest', 1.63, 2.02, 'exhale', 0.6, 'Drop the elbows under and catch the bell at the chest, knees soft.'],
      ['stand', 'Stand tall', 2.02, 3.3, 'natural', 0.3, 'Stand tall, bell held at the chest, elbows down.'],
      ['lower', 'Lower to the hang', 3.3, 4.45, 'inhale', 0.3, 'Lower the bell back to the hang with a hinge.'],
      ['reset', 'Stand', 4.45, 5.0, 'natural', 0.12, 'Stand tall and reset.']],
    mistakes: [['Reverse-curling the bell up', 'Drive with the hips; the arms only guide.'], ['Bell swinging away from the body', 'Pull the elbows high and keep the bell close.'], ['Leaning back at the catch', 'Catch with soft knees and an upright trunk.'], ['Rounded back in the hang', 'Hinge with a flat back.']],
    kin: CLEAN_KIN(), sources: ['nsca_clean', 'suchomel2014'], safety: Object.assign({ regressions: ['Kettlebell deadlift.', 'Two-hand swing.'], progressions: ['One-arm clean.', 'Clean to goblet squat.'] }, SAFE_CLEAN), measure: 'kneeFlexion',
    guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 1.32, to: 2.02, label: 'Close to the body' }],
  }),
  chain: { keys: [...cleanKeys(TA), { same: 'rack', t: 3.3 }, ...lowerKeys(3.3, TA), { same: 'stand', t: 5.0 }], both: true, props: [K.D.kbFree('kb', { hold: 'pass', hang: true })], kbs: [{ free: FREE2 }], measure: 'kneeFlexion', maxJump: 40 },
});

/* ---------------- snatch and swing ---------------- */
// one-arm swing arm: straight arm at `a` degrees from hanging (+ forward), wrist near the midline (z = zw), overhand
const D2R = Math.PI / 180;
const swingArm = (a, zw = 4, flex = 5) => {
  const dir = (W) => { const S0 = W.shoulder_r.p, len = L.reach(flex), dz = zw - S0[2], ls = Math.sqrt(len * len - dz * dz); return [ls * Math.sin(a * D2R), -ls * Math.cos(a * D2R), dz]; };
  return { w: (W) => V.add(W.shoulder_r.p, dir(W)), elbow: (W) => V.add(W.shoulder_r.p, V.scale(V.norm(dir(W)), L.UA)), palm: [-Math.cos(a * D2R), -Math.sin(a * D2R), 0], thumb: [0, 0, -1], elbowW: 0.6 };
};
const scs = (e, pr) => ({ protract: pr, elevate: e });
const WB = {
  wstand: { feet: flat, knee: 5, pitch: 0, sc: scs(-2, 6) },
  wback: { feet: flat, knee: 40, pitch: -52, shX: 12, spine: { l5: -2, t12: 0, t6: 1 }, sc: scs(-4, 8), neck: [-14, -10] },
  wrise: { feet: flat, knee: 16, pitch: -28, shX: 6, spine: { l5: -1, t12: 0, t6: 0.5 }, sc: scs(-2, 8), neck: [-8, -6] },
  wtop: { feet: flat, knee: 3, pitch: 3, sc: scs(2, 10) },
  wsquat: { feet: flat, knee: 104, pitch: -24, spine: sp(-4, -3, 1), shX: 5, sc: { protract: 4, elevate: 6 } },
  wsq50: { feet: flat, knee: 56, pitch: -11, spine: sp(-2, -1, 0.5), shX: 3, sc: { protract: 4, elevate: 6 } },
};
const SW = { stand: swingArm(20, 4), hike: swingArm(-20, 6.5), rise: swingArm(8, 5), float: swingArm(84), ext: swingArm(32, 5), pull: { w: K.S([26, -16, 6]), elbow: K.S([2, -12, 22]), thumb: [0, 0, -1], elbowW: 1.5 } };
const swingKeys = () => [key('stand', 0, WB.wstand, SW.stand), { same: 'stand', t: 0.4 }, key('hike1', 1.0, WB.wback, SW.hike, 2), key('rise1', 1.25, WB.wrise, SW.rise, 1), key('float1', 1.6, WB.wtop, SW.float, 1),
  key('fall1', 1.85, WB.wrise, SW.rise, 1), key('hike2', 2.2, WB.wback, SW.hike, 1)];
SPECS['kettlebell-snatch-and-swing'] = () => ({
  meta: base({
    id: 'kettlebell-snatch-and-swing', name: 'Kettlebell Snatch and Swing', url: '',
    aliases: ['Kettlebell swing to snatch', 'One-arm swing and snatch combo', 'KB swing-snatch'],
    type: 'Power (ballistic hip hinge)', bodyPart: 'Hips (glutes and hamstrings)', secondary: ['Shoulders', 'Upper back (trapezius)', 'Forearms (grip)', 'Core'], equipment: KB1, difficulty: 'Advanced',
    mechanics: 'Compound (one-arm swing, then a swing that continues overhead into a snatch)',
    muscles: { target: ['glute_max*', 'hamstrings*'], synergist: ['spinal_extensors*', 'quads*', 'upper_traps_r', 'ant_deltoid_r', 'lat_deltoid_r', 'triceps_r'], stabilizer: ['core', 'obliques*', 'forearm_flexors_r', 'lats_r', 'infraspinatus_r'] },
    notes: { glute_max_r: 'The hip snap powers both the swing and the snatch (McGill 2012).', upper_traps_r: 'High pull of the snatch.', triceps_r: 'Punch through to lockout.', lats_r: 'Guide the bell back down into the hike.' },
    breathing: ['Breathe in as the bell drops into the hinge, sharp breath out at each hip snap.', 'About 1.2 s per swing, the snatch a little longer'],
    rx: ['3-5', '5 combos per arm', 'Explosive hip snap each rep', '1-2 times a week', 'Heavier bell, or more snatches per swing'],
    phases: [['setup', 'Stand, bell in the right hand', 0, 0.4, 'inhale', 0.12, 'Feet a little wider than the hips, kettlebell in the right hand.'],
      ['hike', 'Hike back', 0.4, 1.0, 'inhale', 0.5, 'Hinge and hike the bell back between the thighs, flat back.'],
      ['swing', 'Swing to chest height', 1.0, 1.6, 'exhale', 1, 'Snap the hips; the bell floats to chest height on a straight arm.'],
      ['hike2', 'Hike back', 1.6, 2.2, 'inhale', 0.5, 'Let the bell fall back into the hinge.'],
      ['snatch', 'Snatch', 2.2, 2.95, 'exhale', 1, 'Snap the hips harder, pull the elbow high, then punch the hand through to lockout.'],
      ['lockout', 'Lockout overhead', 2.95, 3.8, 'natural', 0.55, 'Arm locked overhead, bell over the shoulder, legs straight.'],
      ['drop', 'Drop to the swing', 3.8, 4.35, 'inhale', 0.5, 'Let the bell fall over in front, arm straightening to the float.'],
      ['park', 'Hike and stand', 4.35, 5.6, 'natural', 0.4, 'Hike back once more and stand up with the bell in front.'],
      ['reset', 'Reset', 5.6, 6.0, 'natural', 0.12, 'Stand tall and reset.']],
    mistakes: [['Squatting the swing', 'Hinge: hips back, shins nearly vertical.'], ['Lifting the bell with the arm', 'Let the hips float the bell.'], ['Bell crashing on the forearm in the snatch', 'Punch the hand through early.'], ['Rounding the back in the hike', 'Keep a long, flat back.']],
    kin: [['Hinge', 'Hip hinge with near-vertical shins (McGill 2012)', ['mcgill2012'], 'Standing tall', 'Trunk about 50 degrees forward, knees about 26 degrees in the hike'],
      ['Snatch', 'Bell close to the body, locked out overhead (clinical opinion)', [], 'Arm straight at chest height in the swing', 'Arm vertical overhead in the snatch'],
      ['Tempo', 'Explosive hip snap each rep (McGill 2012)', ['mcgill2012'], 'About 0.6 s hike', 'About 0.6 s swing, 0.75 s snatch, 0.85 s lockout']],
    sources: ['mcgill2012', 'nsca_clean'], safety: { cautions: ['Learn the one-arm swing first.', 'Keep the bell close in the snatch so it does not bang the forearm.'], modify: ['Low back pain: swings only, lighter bell.'],
      regressions: ['One-arm swing.', 'Clean and press.'], progressions: ['Heavier bell.', 'Timed snatch sets.'] },
    measure: 'trunkFlexion', guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 2.2, to: 2.95, label: 'Close to the body, then overhead' }],
  }),
  chain: {
    F: K.FW,
    keys: [...swingKeys(), key('rise2', 2.42, WB.wrise, SW.rise, 1), key('ext', 2.55, 'ext', SW.ext), key('pull', 2.68, 'pull', SW.pull, 1), key('punch', 2.8, 'p50', 'pressMid', 1), key('catch', 2.95, 'redip', 'overhead', 1), key('top', 3.4, 'top', 'overhead'), { same: 'top', t: 3.8 },
      key('drop', 4.1, WB.wtop, SW.float, 1), key('fall3', 4.4, WB.wrise, SW.rise, 1), key('hike3', 4.95, WB.wback, SW.hike, 1), key('rise3', 5.25, WB.wrise, SW.rise, 1), { ref: 'stand', t: 5.6, n: 1 }, { same: 'stand', t: 6.0 }],
    left: 'relaxed', props: [K.kbFlip('r')], flip: 'r', measure: 'trunkFlexion', range: { pad: 6 }, maxJump: 40,
  },
});

/* ---------------- swing, clean, front squat, press ---------------- */
SPECS['kettlebell-swing-clean-grip-front-squat-overhead-press'] = () => ({
  meta: base({
    id: 'kettlebell-swing-clean-grip-front-squat-overhead-press', name: 'Kettlebell Swing Clean grip Front Squat Overhead Press', url: '',
    aliases: ['Kettlebell swing, clean, squat and press complex', 'One-arm kettlebell complex (swing-clean-squat-press)', 'KB swing to rack squat and press'],
    type: 'Power and strength complex', bodyPart: 'Hips (glutes and hamstrings)', secondary: ['Thighs (quadriceps)', 'Shoulders', 'Core'], equipment: KB1, difficulty: 'Advanced',
    mechanics: 'Compound complex (one-arm swing, clean to the rack, front squat with the bell racked, strict press)',
    muscles: { target: ['glute_max*', 'quads*', 'ant_deltoid_r'], synergist: ['hamstrings*', 'lat_deltoid_r', 'triceps_r', 'upper_traps_r', 'adductors*', 'spinal_extensors*'], stabilizer: ['core', 'obliques*', 'forearm_flexors_r', 'calves*'] },
    notes: { glute_max_r: 'Swing and clean hip snap, and the drive out of the squat.', quads_r: 'Front squat with the bell racked.', ant_deltoid_r: 'Strict press at the end.', obliques_l: 'Resist the one-sided rack load.' },
    breathing: ['Breathe out at each hip snap and on the press; breathe in on the way down into the squat.', 'About 10 s per complex'],
    rx: ['3-4', '3-5 complexes per arm', 'Explosive swing and clean, controlled squat and press', '1-2 times a week', 'Heavier bell or more squats per clean'],
    phases: [['setup', 'Stand, bell in the right hand', 0, 0.4, 'inhale', 0.12, 'Feet about hip width, kettlebell in the right hand.'],
      ['swing', 'Swing', 0.4, 2.2, 'exhale', 0.9, 'Hike the bell back and snap the hips to float it to chest height, then hike again.'],
      ['clean', 'Clean to the rack', 2.2, 2.97, 'exhale', 1, 'Snap the hips and pull the elbow back; catch the bell in the rack.'],
      ['stand', 'Stand in the rack', 2.97, 4.0, 'natural', 0.3, 'Stand tall, bell on the back of the forearm, elbow tucked.'],
      ['squat', 'Front squat down', 4.0, 5.4, 'inhale', 0.7, 'Sit down between the heels, chest tall, bell racked.'],
      ['rise', 'Stand up', 5.4, 6.4, 'exhale', 0.8, 'Drive up through the whole foot.'],
      ['press', 'Press', 6.4, 7.2, 'exhale', 0.85, 'Press the bell straight up to lockout.'],
      ['lockout', 'Lockout', 7.2, 7.6, 'natural', 0.6, 'Arm straight overhead.'],
      ['down', 'Back to the rack', 7.6, 8.9, 'inhale', 0.4, 'Lower the bell to the rack.'],
      ['lower', 'Lower to the hang', 8.9, 10.05, 'inhale', 0.3, 'Drop the bell back between the legs with a hinge.'],
      ['reset', 'Reset', 10.05, 10.6, 'natural', 0.12, 'Stand tall and reset.']],
    mistakes: [['Squatting the swing', 'Hinge in the swing; squat only in the squat.'], ['Elbow leaving the ribs in the squat', 'Keep the bell tight in the rack.'], ['Leaning away from the bell', 'Brace the obliques.'], ['Pressing from a soft trunk', 'Stand tall and squeeze the glutes before pressing.']],
    kin: [['Squat depth', 'Thighs about parallel with an upright trunk (Straub 2024)', ['straub2024'], 'Knees about 5 degrees in the rack', 'Knees about 110 degrees at the bottom'],
      ['Catch', 'Bell racked with the elbow tucked (NSCA Essentials)', ['nsca_clean'], 'Arm straight in the swing', 'Bell on the forearm in the rack'],
      ['Tempo', 'Explosive swing and clean, controlled squat and press (clinical opinion)', [], 'Two swings in about 1.8 s', 'Squat 1.4 s down, 1 s up; press 0.8 s']],
    sources: ['mcgill2012', 'nsca_clean', 'straub2024'], safety: Object.assign({ regressions: ['Do each part as a separate set.', 'Goblet squat instead of the rack squat.'], progressions: ['Heavier bell.', 'Double kettlebells.'] }, SAFE_CLEAN), measure: 'kneeFlexion',
    guides: [{ id: 'kneeAngle', kind: 'jointAngle', joint: 'knee_r', normBand: [95, 120], label: 'Thighs about parallel' }],
  }),
  chain: {
    F: K.FW,
    keys: [...swingKeys(), key('rise2', 2.38, WB.wrise, SW.rise, 1), key('ext', 2.5, 'ext', SW.ext), key('pull', 2.62, 'pull', SW.pull, 1), key('turn', 2.71, 'turn', CA.turn, 1), key('catch', 2.8, 'catch', 'rack', 1), key('absorb', 2.97, 'absorb', 'rack'),
      key('rise', 3.4, 'rise', 'rack'), key('rack', 3.8, 'rack', 'rack'), { same: 'rack', t: 4.0 }, key('sq50', 4.6, WB.wsq50, 'rack'), key('squat', 5.2, WB.wsquat, 'rack', 1), { same: 'squat', t: 5.4 },
      { ref: 'sq50', t: 5.9, n: 1 }, { ref: 'rack', t: 6.4, n: 1 }, key('p50', 6.8, 'p50', 'pressMid', 1), key('top', 7.2, 'top', 'overhead', 1), { same: 'top', t: 7.6 }, key('dn', 8.2, 'p50', 'down', 1),
      { ref: 'rack', t: 8.7, n: 1 }, { same: 'rack', t: 8.9 }, ...lowerKeys(8.9), { same: 'stand', t: 10.6 }],
    left: 'relaxed', props: [K.kbFlip('r')], flip: 'r', measure: 'kneeFlexion', maxJump: 40,
  },
});

/* ---------------- side press ---------------- */
const lat = (x, sc, knee = 4) => ({ feet: flat, knee, pitch: 1, spine: { l5: 0, t12: 0, t6: 0, lat: x }, sc });
SPECS['kettlebell-single-arm-side-press'] = () => ({
  meta: base({
    id: 'kettlebell-single-arm-side-press', name: 'Kettlebell Single Arm Side Press', url: '',
    aliases: ['Kettlebell side press', 'One-arm kettlebell lean-away press', 'KB side press'], plane: 'Frontal',
    bodyPart: 'Waist (obliques)', secondary: ['Shoulders', 'Upper arms (triceps)', 'Upper back (lats)'], equipment: KB1, mechanics: 'Compound (one-arm press while the trunk bends away from the bell)',
    muscles: { target: ['obliques*', 'lat_deltoid_r', 'ant_deltoid_r'], synergist: ['triceps_r', 'lats_r', 'serratus_r', 'upper_traps_r'], stabilizer: ['core', 'glute_med*', 'spinal_extensors*', 'forearm_flexors_r'] },
    notes: { obliques_l: 'Bends the trunk away from the bell as it goes up.', obliques_r: 'Controls the side bend and brings the trunk back.', lats_r: 'A tight lat under the bell gives a stable base.', triceps_r: 'Locks the arm out.' },
    breathing: ['Breathe out as you press and lean, breathe in as you return.', 'About 1.6 s up, 2.2 s down'],
    rx: ['3', '5-8 per arm', 'Slow and controlled', '1-2 times a week', 'Heavier bell, then the bent press'],
    phases: [['setup', 'Bell racked at the right shoulder', 0, 0.8, 'inhale', 0.25, 'Stand with the feet hip width, kettlebell racked at the right shoulder, left arm relaxed, eyes on the bell.'],
      ['press', 'Press and lean away', 0.8, 2.4, 'exhale', 0.85, 'Press the bell up as the trunk bends to the left, the arm staying over the shoulder.'],
      ['top', 'Lockout', 2.4, 2.8, 'natural', 0.6, 'Arm straight, trunk bent away, bell stacked over the shoulder.'],
      ['lower', 'Lower and stand up', 2.8, 4.6, 'inhale', 0.5, 'Return the trunk to upright as the bell comes back to the rack.'],
      ['reset', 'Reset', 4.6, 5.2, 'natural', 0.2, 'Stand tall and repeat.']],
    mistakes: [['Bending forward instead of sideways', 'Lean straight to the side, chest facing forward.'], ['Pushing the bell out to the side', 'Keep the forearm vertical and the bell over the shoulder.'], ['Looking away from the bell', 'Keep the eyes on the bell.'], ['Soft elbow at the top', 'Lock the arm before standing back up.']],
    kin: [['Side bend', 'Moderate lateral flexion away from the load (common kettlebell coaching)', [], 'Trunk upright', 'Trunk bent about 20 degrees to the left'],
      ['Press', 'Arm vertical, bell over the shoulder (clinical opinion)', [], 'Fist at the shoulder', 'Arm straight overhead'], ['Tempo', 'Slow and controlled (clinical opinion)', [], 'Hold 0.8 s in the rack', '1.6 s up, 0.4 s lockout, 1.8 s down']],
    sources: ['campos2020', 'saeterbakken2013'], safety: Object.assign({ regressions: ['Strict one-arm press.', 'Lighter bell.'], progressions: ['Bent press.', 'Heavier bell.'] }, SAFE_PRESS, { cautions: ['Low back pain with side bending: keep the lean small.', SAFE_PRESS.cautions[0]] }), measure: 'trunkFlexion',
    guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.8, to: 2.4, label: 'Bell stays over the shoulder' }],
  }),
  chain: {
    F: K.FL,
    keys: [key('s0', 0, lat(0, { protract: 4, elevate: 6 }), 'rack'), { same: 's0', t: 0.8 }, key('s1', 1.3, lat(6, { protract: 3, elevate: 9 }), { w: K.S([17, 6, 11]), elbow: K.S([14, -17, 16]), thumb: [-1, 0, 0], elbowW: 1 }),
      key('s2', 1.85, lat(13, { protract: 2, elevate: 13 }), 'pressMid'), key('s3', 2.4, lat(20, { protract: 0, elevate: 18 }), 'overhead'), { same: 's3', t: 2.8 },
      { ref: 's2', t: 3.4 }, { ref: 's1', t: 4.0 }, { ref: 's0', t: 4.6 }, { same: 's0', t: 5.2 }],
    left: 'relaxed', props: [K.kbR('rack')], kbs: kbRack, measure: 'trunkFlexion', range: { pad: 5 },
  },
});

/* ---------------- carries ---------------- */
function carry(arm, extra) {
  const g = K.P.gait(K.F, { step: 50, period: 0.75, knee: 6, sc: extra.sc });
  const keys = g.keys.map((k) => Object.assign(k, { arm }));
  keys.splice(1, 0, { same: 'stand', t: 0.6 });
  const end = keys[keys.length - 1].t;
  keys.push({ same: 'end', t: +(end + 0.8).toFixed(3) });
  return { keys, end, D: +(end + 0.8).toFixed(3), travel: g.travel };
}
SPECS['kettlebell-bottoms-up-single-arm-overhead-carry'] = () => {
  const c = carry(A.bupTop, { sc: { protract: 0, elevate: 18 } });
  return {
    meta: base({
      id: 'kettlebell-bottoms-up-single-arm-overhead-carry', name: 'Kettlebell Bottoms-up Single Arm Overhead Carry', url: '',
      aliases: ['Bottoms-up kettlebell waiter walk', 'Bottoms-up overhead KB carry', 'Upside-down kettlebell overhead walk'], type: 'Strength (loaded carry)',
      bodyPart: 'Weightlifting (shoulder stability and core)', secondary: ['Shoulders (rotator cuff)', 'Forearms (grip)', 'Core (obliques)'], equipment: KB1, difficulty: 'Advanced', mechanics: 'Isometric arm hold while walking',
      muscles: { target: ['lat_deltoid_r', 'infraspinatus_r', 'forearm_flexors_r'], synergist: ['ant_deltoid_r', 'upper_traps_r', 'serratus_r', 'triceps_r'], stabilizer: ['core', 'obliques*', 'glute_med*', 'spinal_extensors*'] },
      notes: { forearm_flexors_r: 'Crush grip balances the upside-down bell.', infraspinatus_r: 'Rotator cuff centres the shoulder under the wobbling load (McGill 2012).', obliques_l: 'Keep the trunk from leaning away.' },
      breathing: ['Breathe behind a brace; short breaths while walking.', 'Steady, controlled steps'],
      rx: ['3-4', '20-30 m per arm', 'Slow controlled steps', '2 times a week', 'Heavier bell or a longer walk'],
      phases: [['setup', 'Bell locked out bottoms-up', 0, 0.6, 'inhale', 0.5, 'Stand tall, the kettlebell held upside down by the handle, arm locked overhead, bell balanced over the fist; left arm relaxed.'],
        ['walk', 'Walk', 0.6, c.end, 'natural', 0.75, 'Walk forward with short, smooth steps, bell steady, trunk tall.'],
        ['stop', 'Stand', c.end, c.D, 'natural', 0.5, 'Stop with the feet together, bell still balanced.']],
      mistakes: [['Bell tipping over', 'Squeeze the handle hard and keep the forearm vertical.'], ['Arm drifting forward', 'Keep the biceps by the ear.'], ['Leaning away from the bell', 'Brace the obliques and stay tall.'], ['Long, bouncy steps', 'Take short, smooth steps.']],
      kin: [['Lockout', 'Arm vertical, bell stacked over the shoulder (McGill 2012)', ['mcgill2012'], 'Arm vertical overhead, bell above the fist', 'Unchanged while walking'],
        ['Step length', 'Short steady steps (clinical opinion)', [], 'Feet together', `50 cm steps, about ${c.travel} cm per loop`]],
      sources: ['mcgill2012'], safety: { cautions: ['Use a light bell; the balance, not the load, is the challenge.', 'Walk on a clear path.'], modify: ['Shoulder pain overhead: carry the bell bottoms-up at the shoulder instead.'],
        regressions: ['Bottoms-up rack carry.', 'Regular overhead carry.'], progressions: ['Heavier bell.', 'Longer distance.'] },
      measure: 'rootTravel', guides: [{ id: 'elbowAngle', kind: 'jointAngle', joint: 'elbow_r', normBand: [0, 15], label: 'Arm locked' }],
    }),
    chain: { keys: c.keys, left: 'relaxed', props: [K.kbR('handle')], kbs: kbHandle, measure: 'rootTravel', range: { pad: 10 } },
  };
};
SPECS['kettlebell-unilateral-clean-grip-farmers-carry'] = () => {
  const c = carry(A.rack, { sc: { protract: 4, elevate: 6 } });
  return {
    meta: base({
      id: 'kettlebell-unilateral-clean-grip-farmers-carry', name: 'Kettlebell Unilateral Clean Grip Farmers Carry', url: '',
      aliases: ['Single kettlebell rack carry', 'One-arm front rack carry', 'Kettlebell rack walk'], type: 'Strength (loaded carry)',
      bodyPart: 'Weightlifting (core and trunk stability)', secondary: ['Shoulders', 'Upper back', 'Core (obliques)'], equipment: KB1, difficulty: 'Beginner', mechanics: 'Isometric rack hold while walking',
      muscles: { target: ['obliques*', 'core'], synergist: ['ant_deltoid_r', 'biceps_r', 'upper_traps_r', 'lats_r'], stabilizer: ['glute_med*', 'spinal_extensors*', 'forearm_flexors_r', 'quads*'] },
      notes: { obliques_l: 'Resist the side bend and twist of the one-sided rack load (McGill 2012).', biceps_r: 'Holds the elbow bent in the rack.', glute_med_l: 'Keeps the pelvis level on each step.' },
      breathing: ['Breathe behind a brace; short breaths while walking.', 'Steady, controlled steps'],
      rx: ['3-4', '20-40 m per side', 'Steady steps', '2 times a week', 'Heavier bell, or double rack carry'],
      phases: [['setup', 'Bell racked', 0, 0.6, 'inhale', 0.4, 'Stand tall, kettlebell racked at the right shoulder (bell on the back of the forearm, elbow tucked), left arm relaxed.'],
        ['walk', 'Walk', 0.6, c.end, 'natural', 0.7, 'Walk forward with short, steady steps, shoulders level, trunk tall.'],
        ['stop', 'Stand', c.end, c.D, 'natural', 0.4, 'Stop with the feet together, bell still racked.']],
      mistakes: [['Leaning away from the bell', 'Brace the obliques and stay tall.'], ['Elbow drifting out', 'Keep the elbow tucked in front of the ribs.'], ['Holding the breath too long', 'Short breaths behind a brace.'], ['Shuffling steps', 'Walk normally with short steady steps.']],
      kin: [['Rack', 'Bell on the forearm, wrist straight, elbow tucked (common kettlebell coaching)', [], 'Fist at the chest, elbow on the ribs', 'Unchanged while walking'],
        ['Step length', 'Short steady steps (clinical opinion)', [], 'Feet together', `50 cm steps, about ${c.travel} cm per loop`]],
      sources: ['mcgill2012'], safety: { cautions: ['Walk on a clear path.'], modify: ['Wrist discomfort: adjust the grip so the bell rests on the forearm, not the wrist.'], regressions: ['Suitcase carry.', 'Lighter bell.'], progressions: ['Double rack carry.', 'Heavier bell.'] },
      measure: 'rootTravel', guides: [],
    }),
    chain: { keys: c.keys, left: 'relaxed', props: [K.kbR('rack')], kbs: kbRack, measure: 'rootTravel', range: { pad: 10 } },
  };
};


/* ---------------- squats (squat family) ---------------- */
const SQ_KF = [{ t: 0, pose: 'stand' }, { t: 0.8, pose: 'stand' }, { t: 1.3, pose: 'l25' }, { t: 1.8, pose: 'l50' }, { t: 2.3, pose: 'l75' }, { t: 2.8, pose: 'bottom' },
  { t: 3.0, pose: 'bottomSettle' }, { t: 3.2, pose: 'bottom' }, { t: 3.8, pose: 'rise50' }, { t: 4.4, pose: 'stand' }, { t: 6, pose: 'stand' }];
const SQ_DEPTHS = { stand: 0, l25: 0.25, l50: 0.5, l75: 0.75, bottom: 1, rise50: 0.5 };
const SQ_KIN = (extra = []) => [['Stance width', 'About shoulder width, toes slightly out (Lorenzetti 2018)', ['lorenzetti2018']], ['Knee flexion', 'Thighs about parallel or a little below (Straub 2024)', ['straub2024']],
  ['Hip flexion', 'Deep hip flexion with a neutral spine (Straub 2024)', ['straub2024']], ['Trunk inclination', 'Front-loaded squats keep the trunk more upright (Gullett 2009)', ['frontsquat2009']],
  ['Tempo', '2 s down, 1 s up (clinical opinion)', [], 'Stand 0.8 s', '2.0 s down, 0.4 s pause, 1.2 s up, 1.6 s reset'], ...extra];
const sqPhases = (cues) => [['setup', 'Stand', 0, 0.8, 'natural', 0.2, cues[0]], ['lower', 'Squat down', 0.8, 2.8, 'inhale', 0.6, cues[1]], ['bottom', 'Bottom', 2.8, 3.2, 'natural', 0.7, cues[2]],
  ['rise', 'Stand up', 3.2, 4.4, 'exhale', 0.75, cues[3]], ['reset', 'Reset', 4.4, 6.0, 'natural', 0.2, cues[4]]];
SPECS['kettlebell-single-arm-squat-bilateral'] = () => ({
  meta: base({
    id: 'kettlebell-single-arm-squat-bilateral', name: 'Kettlebell Single Arm Squat (Bilateral)', url: '',
    aliases: ['Single kettlebell front rack squat', 'One-arm racked kettlebell squat', 'Offset kettlebell rack squat'],
    bodyPart: 'Thighs (quadriceps)', secondary: ['Hips (glutes)', 'Core (obliques)'], equipment: KB1, mechanics: 'Compound (two-leg squat with one bell racked)',
    muscles: { target: ['quads*', 'glute_max*'], synergist: ['adductors*', 'hamstrings*', 'calves*'], stabilizer: ['core', 'obliques*', 'spinal_extensors*', 'ant_deltoid_r', 'biceps_r'] },
    notes: { quads_r: 'Main movers out of the squat.', obliques_l: 'Resist the side bend from the one-sided rack load.', biceps_r: 'Holds the bell in the rack.' },
    breathing: ['Breathe in and brace on the way down, breathe out on the way up.', 'About 2 s down, 0.4 s pause, 1.2 s up'],
    rx: ['3-4', '6-10 per side', 'Controlled: 2 s down, 1 s up', '2 times a week', 'Heavier bell, then a double rack squat'],
    phases: sqPhases(['Feet about shoulder width, toes slightly out, kettlebell racked at the right shoulder (bell on the back of the forearm, elbow tucked), left hand on the hip.',
      'Sit down between the heels, chest tall, shoulders level.', 'Thighs about parallel, elbow still tucked to the ribs.', 'Drive up through the whole foot without leaning toward the bell.', 'Stand tall; switch sides after the set.']),
    mistakes: [['Leaning toward the bell', 'Brace the obliques and keep the shoulders level.'], ['Knees caving in', 'Push the knees out over the toes.'], ['Elbow drifting off the ribs', 'Keep the bell tight in the rack.'], ['Heels lifting', 'Sit back between the heels with the weight on the whole foot.']],
    kin: SQ_KIN(), sources: ['straub2024', 'lorenzetti2018', 'frontsquat2009'],
    safety: { modify: ['Knee pain: squat to a box at a comfortable depth.'], regressions: ['Goblet squat.', 'Box squat.'], progressions: ['Double rack squat.', 'Pause at the bottom.'] },
    measure: 'kneeFlexion', guides: [{ id: 'kneeAngle', kind: 'jointAngle', joint: 'knee_r', normBand: [100, 125], label: 'Thighs about parallel' }],
  }),
  build(m) {
    const STANCE = 19.5, TOE = 15;
    const RACK = K.T.rackRight(L.POSES.standing({ stance: STANCE, toeOut: TOE }).pose, { left: 'hip' });
    return K.squat(m, { stance: STANCE, toe: TOE, kneeTop: 3, kneeBottom: 114, pitchBottom: -28, backBottom: -15, kneeOut: 1.5, spine: { l5: -4, t12: -3, t6: 1 }, arms: 'none', armsFn: RACK.apply, lead: 1.5, settle: 0.3, depths: SQ_DEPTHS, keyframes: SQ_KF },
      { props: [K.kbR('rack')], kbs: kbRack });
  },
});

SPECS['kettlebell-one-arm-overhead-squat'] = () => ({
  meta: base({
    id: 'kettlebell-one-arm-overhead-squat', name: 'Kettlebell One Arm Overhead Squat', url: '',
    aliases: ['Single-arm kettlebell overhead squat', 'One-arm KB overhead squat', 'Kettlebell waiter squat'], difficulty: 'Advanced',
    bodyPart: 'Thighs (quadriceps)', secondary: ['Hips (glutes)', 'Shoulders (stability)', 'Core'], equipment: KB1, mechanics: 'Compound (two-leg squat with one bell locked out overhead)',
    muscles: { target: ['quads*', 'glute_max*'], synergist: ['adductors*', 'hamstrings*', 'lat_deltoid_r', 'upper_traps_r'], stabilizer: ['core', 'obliques*', 'spinal_extensors*', 'triceps_r', 'infraspinatus_r', 'serratus_r'] },
    notes: { quads_r: 'Main movers out of the squat.', upper_traps_r: 'Hold the shoulder blade up and rotated under the bell.', spinal_extensors_r: 'Keep the trunk upright so the bell stays over the feet.', obliques_l: 'Resist the side bend from the one-sided load.' },
    breathing: ['Breathe in and brace on the way down, breathe out on the way up.', 'About 2 s down, 0.4 s pause, 1.2 s up'],
    rx: ['3', '5-8 per side', 'Slow and controlled', '1-2 times a week', 'Heavier bell or a deeper squat'],
    phases: sqPhases(['Feet about shoulder width, toes out. Kettlebell locked out overhead in the right hand, arm vertical; left arm out to the side for balance.',
      'Sit down between the heels, chest up, the bell staying over the shoulder and mid-foot.', 'Bottom of the squat, arm still locked and vertical.', 'Stand up without letting the bell drift forward.', 'Stand tall; switch sides after the set.']),
    mistakes: [['Bell drifting forward', 'Keep the arm vertical, biceps by the ear.'], ['Trunk folding forward', 'Squat only as deep as you can keep the chest up.'], ['Elbow bending', 'Lock the arm the whole time.'], ['Knees caving in', 'Push the knees out over the toes.']],
    kin: SQ_KIN([['Overhead arm', 'Arm locked, bell stacked over the shoulder and mid-foot (clinical opinion)', [], 'Arm vertical overhead', 'Arm vertical at the bottom']]), sources: ['straub2024', 'lorenzetti2018', 'frontsquat2009'],
    safety: { cautions: ['Use a light bell; shoulder mobility limits this lift.'], modify: ['Limited overhead mobility: rack squat instead.'], regressions: ['One-arm rack squat.', 'Overhead hold without squatting.'], progressions: ['Heavier bell.', 'Pause at the bottom.'] },
    measure: 'kneeFlexion', guides: [{ id: 'elbowAngle', kind: 'jointAngle', joint: 'elbow_r', normBand: [0, 15], label: 'Arm locked' }],
  }),
  build(m) {
    const st = {};
    const armsFn = (p) => {
      let q = clone(p); q.ch.sc_r = { protract: 0, elevate: 20 }; q.ch.sc_l = { protract: 2, elevate: 4 };
      q = K.P.handArm(q, A.overhead, st); delete q.__spec;
      const W = L.fk(q), Sl = W.shoulder_l.p;
      q = K.X.leftTo(q, V.add(Sl, [4, 2, -L.reach(10) * 0.96]), [80, 90, 0], { wrist: { pron: 80, flex: 0, dev: 0 } });
      return q;
    };
    return K.squat(m, { stance: 19, toe: 15, kneeTop: 3, kneeBottom: 100, pitchBottom: -20, backBottom: -12, kneeOut: 1.5, spine: { l5: -3, t12: -2, t6: 1 }, arms: 'none', armsFn, lead: 1.5, settle: 0.3, depths: SQ_DEPTHS, keyframes: SQ_KF },
      { props: [K.kbR('rack')], kbs: kbRack });
  },
});


/* ---------------- variants captured from existing authors (build/families/b7-09.js capture / mkMeta / rebase) ---------------- */
const fs = require('fs'), path = require('path');
const srcMeta = (id) => JSON.parse(fs.readFileSync(path.join(__dirname, `../meta/${id}.json`), 'utf8'));
const rewrite = (m) => { fs.writeFileSync(path.join(__dirname, `../meta/${m.exercise.id}.json`), JSON.stringify(require('../clean-meta')(m), null, 1)); return m; };
const bothSides = (m, classes = ['target', 'synergist', 'stabilizer']) => {
  const e = m.exercise;
  for (const c of classes) for (const id of [...(e.muscles[c] || [])]) if (/_r$/.test(id)) { const l = id.replace(/_r$/, '_l'); if (!Object.values(e.muscles).flat().includes(l)) e.muscles[c].push(l); }
  for (const k of Object.keys(m.activation)) if (/_r$/.test(k) && !m.activation[k.replace(/_r$/, '_l')]) m.activation[k.replace(/_r$/, '_l')] = clone(m.activation[k]);
  for (const k of Object.keys(e.muscleNotes || {})) if (/_r$/.test(k) && !e.muscleNotes[k.replace(/_r$/, '_l')]) e.muscleNotes[k.replace(/_r$/, '_l')] = e.muscleNotes[k];
  return m;
};

SPECS['kettlebell-seated-two-arm-military-press'] = () => ({
  mk: () => bothSides(K.D.mkMeta('kettlebell-seated-press', {
    id: 'kettlebell-seated-two-arm-military-press', name: 'Kettlebell Seated Two Arm Military Press', url: '',
    aliases: ['Seated double kettlebell press', 'Seated double KB military press', 'Seated two-kettlebell overhead press'],
    exercise: { equipment: ['Kettlebells (2)', 'Flat bench'], laterality: 'Bilateral, symmetric', authoredSide: 'bilateral', mechanics: 'Compound (two-arm seated vertical press)' },
    labels: ['Seated, both bells racked', 'Press both', 'Lockout', 'Lower both', 'Reset'],
    cues: ['Sit tall on the end of a flat bench, feet flat. A kettlebell racked at each shoulder, forearms vertical, palms facing in.', 'Breathe out and press both bells straight up without leaning back.',
      'Arms nearly straight, biceps by the ears, wrists over the shoulders.', 'Lower both bells under control to the shoulders in about 2 s.', 'Brace and repeat.'],
    mistakes: [['Leaning back to press', 'Sit tall with the ribs down; the bench removes the leg drive.'], ['Bells drifting forward', 'Finish with the bells over the shoulders.'], ['Uneven arms', 'Press both bells at the same speed.'], ['Wrists bent back', 'Keep the wrists straight under the bells.']],
    safety: { regressions: ['One-arm seated press.', 'Lighter bells.'], progressions: ['Standing double press.', 'Heavier bells.'] },
  })),
  build(m) {
    const ex = K.D.rebase(K.D.runAuthor('kettlebell-seated-press'), m);
    for (const p of Object.values(ex.poses)) K.B3mirror(p);
    const kbp = Object.assign(clone(ex.props.find((x) => x.kind === 'kettlebell')), { id: 'kbR' }); kbp.attach.grip = 'rack'; // bell on the back of the forearm (the source predates the rack grip)
    ex.props = ex.props.filter((x) => x.kind !== 'kettlebell').concat([kbp, Object.assign(clone(kbp), { id: 'kbL', attach: Object.assign({}, kbp.attach, { joint: 'wrist_l' }) })]);
    const grip = kbp.attach.grip || 'handle';
    const rep = K.D.check(ex, { planted: ['leg_r', 'leg_l'], kbs: [{ side: 'r', grip, skip: SKR }, { side: 'l', grip, skip: SKL }] });
    return K.D.finish(ex, rep, m.exercise.name);
  },
});

SPECS['kettlebell-one-arm-row'] = () => ({
  mk: () => K.D.mkMeta('one-arm-dumbbell-row', {
    id: 'kettlebell-one-arm-row', name: 'Kettlebell One Arm Row', url: '',
    aliases: ['Single-arm kettlebell row', 'One-arm bench-supported KB row', 'Kettlebell bent-over row (one arm)'],
    exercise: { equipment: ['Kettlebell', 'Flat bench'] },
    labels: ['Knee and hand on the bench', 'Row', 'Squeeze', 'Lower slowly', 'Arm straight'],
    cues: ['Left knee and left hand on a flat bench, right foot on the floor out to the side, back flat. Kettlebell in the right hand hanging under the shoulder, palm facing in.',
      'Breathe out and row the bell to the hip, elbow close to the body.', 'Squeeze the shoulder blade back at the top.', 'Breathe in and lower the bell slowly to a straight arm.', 'Arm straight, back flat; repeat, then switch sides.'],
    mistakes: [['Twisting the trunk to lift', 'Keep the shoulders and hips square to the bench.'], ['Rounding the back', 'Keep a long, flat back.'], ['Pulling to the chest', 'Row toward the hip, elbow close to the body.'], ['Dropping the bell', 'Lower over about 2 s.']],
    safety: { regressions: ['Lighter bell.', 'Chest-supported row.'], progressions: ['Heavier bell.', 'Pause at the top.'] },
  }),
  build(m) {
    const ex = K.D.rebase(K.D.runAuthor('one-arm-dumbbell-row'), m);
    ex.props = ex.props.filter((x) => x.kind !== 'dumbbell').concat([K.D.kb('r')]);
    const bench = ex.props.find((x) => x.kind === 'bench');
    const rep = K.D.check(ex, { planted: ['leg_r', 'arm_l'], kbs: [{ side: 'r' }], boxes: bench ? [bench] : [] });
    return K.D.finish(ex, rep, m.exercise.name);
  },
});

function altMeta(srcId, ov) {
  const sm = srcMeta(srcId), Dur = sm.timeline.duration;
  const m = K.D.mkMeta(srcId, ov);
  m.timeline = K.altTimeline(sm.timeline, Dur);
  m.activation = K.altActivation(sm.activation, Dur);
  for (const g of m.guides || []) { if (g.from != null) { /* first half */ } }
  return rewrite(m);
}
SPECS['kettlebell-alternating-row'] = () => ({
  mk: () => altMeta('dumbbell-bent-over-row', {
    id: 'kettlebell-alternating-row', name: 'Kettlebell Alternating Row', url: '',
    aliases: ['Alternating bent-over kettlebell row', 'Double kettlebell alternating row', 'KB alternating bent-over row'],
    exercise: { equipment: ['Kettlebells (2)'], laterality: 'Bilateral, alternating', authoredSide: 'bilateral' },
    labels: ['Hinge, bells hanging', 'Row', 'Squeeze', 'Lower slowly', 'Arms straight'],
    cues: ['Feet hip width, knees soft, hinge at the hips with a flat back. A kettlebell in each hand under the shoulders, palms facing in.',
      'Breathe out and row one bell to the lower ribs, elbow close to the body; the other arm stays long.', 'Squeeze the shoulder blade back at the top.', 'Breathe in and lower the bell slowly to a straight arm.', 'Both arms long, hinge held; then row the other arm.'],
    mistakes: [['Twisting toward the rowing arm', 'Keep the hips and shoulders square.'], ['Standing up as you row', 'Hold the hinge the whole set.'], ['Rounding the back', 'Keep a long, flat back.'], ['Jerking the bell up', 'Row smoothly and lower over about 2 s.']],
    safety: { regressions: ['One-arm bench-supported row.', 'Lighter bells.'], progressions: ['Heavier bells.', 'Pause at the top.'] },
  }),
  build(m) {
    const ex = K.D.rebase(K.D.runAuthor('dumbbell-bent-over-row'), m);
    K.altCapture(ex, 'r0');
    ex.timeline = m.timeline;
    ex.props = ex.props.filter((x) => x.kind !== 'dumbbell').concat([K.D.kb('r'), K.D.kb('l')]);
    const rep = K.D.check(ex, { planted: ['leg_r', 'leg_l'], kbs: [{ side: 'r' }, { side: 'l' }] });
    return K.D.finish(ex, rep, m.exercise.name);
  },
});

SPECS['kettlebell-incline-alternate-curl'] = () => ({
  mk: () => altMeta('dumbbell-incline-curl', {
    id: 'kettlebell-incline-alternate-curl', name: 'Kettlebell Incline Alternate Curl', url: '',
    aliases: ['Incline alternating kettlebell curl', 'Seated incline KB curl, alternating', 'Kettlebell incline bench curl (alternate arms)'],
    exercise: { equipment: ['Kettlebells (2)', 'Adjustable bench (incline)'], laterality: 'Bilateral, alternating', authoredSide: 'bilateral' },
    labels: ['Arms hanging behind the trunk', 'Curl', 'Squeeze', 'Lower slowly', 'Pause in the stretch'],
    cues: ['Sit back on an incline bench (about 55 degrees), feet flat. A kettlebell in each hand by the handle, arms hanging straight down, palms forward.',
      'Breathe out and curl one bell up, keeping the upper arm back; the other arm stays long.', 'Squeeze at the top, the bell hanging from the handle.', 'Lower the bell slowly to a straight arm.', 'Pause in the stretch, then curl the other arm.'],
    mistakes: [['Upper arm swinging forward', 'Keep the elbow pointing down and back.'], ['Lifting the head and shoulders off the pad', 'Keep the back and head on the bench.'], ['Swinging the bell', 'Curl and lower under control.'], ['Short range', 'Straighten the arm fully at the bottom.']],
    safety: { regressions: ['Flat-back seated curl.', 'Lighter bells.'], progressions: ['Heavier bells.', 'Slower lowering.'] },
  }),
  build(m) {
    const ex = K.D.rebase(K.D.runAuthor('dumbbell-incline-curl'), m);
    K.altCapture(ex, 'bottom');
    ex.timeline = m.timeline;
    const free = (h) => ({ free: true, hold: h, hang: true });
    ex.props = ex.props.filter((x) => x.kind !== 'dumbbell').concat([K.D.kbFree('kbR', free('r')), K.D.kbFree('kbL', free('l'))]);
    const bench = ex.props.find((x) => x.kind === 'bench');
    const rep = K.D.check(ex, { planted: ['leg_r', 'leg_l'], kbs: [{ free: free('r') }, { free: free('l') }] });
    return K.D.finish(ex, rep, m.exercise.name);
  },
});

function run(id) {
  const s = SPECS[id]();
  const m = s.mk ? s.mk() : K.meta(s.meta);
  if (s.build) return s.build(m);
  return K.run(m, s.chain);
}
module.exports = { run, SPECS };
