// Decline Push-up (Kneeling):
// knees and shins resting on a 35 cm box (knees at its front edge, insteps down), hands on the floor a little
// wider than the shoulders, body in one straight line from the knees to the head sloping down toward the head; lower as
// one piece about the knees with the elbows tucked about 45 degrees until the chest is a hand's width above the floor,
// then press up. Bilateral. Palms planted (arm contacts); shins planted on the box top (leg contacts at the ankles, the
// knee kept on its box point). Built on b6-14 makeKneePush (author-close-grip-push-up-on-knees.js) with the knees raised.
const L = require('./lib');
const X = require('./families/b6-14');
const H = require('./families/b8-59');

const m = H.meta({
  id: 'decline-push-up-kneeling', name: 'Decline Push-up (Kneeling)', url: '',
  aliases: ['Kneeling decline push-up', 'Knees-elevated push-up', 'Decline knee push-up'],
  bodyPart: 'Chest', secondary: ['Front of the shoulders', 'Triceps', 'Core'], equipment: ['Body weight', 'Box or bench (35 cm)'], difficulty: 'Beginner',
  mechanics: 'Compound (shoulder and elbow)', plane: 'Sagittal', laterality: 'Bilateral', side: 'bilateral',
  muscles: { target: ['pec*', 'triceps*', 'ant_deltoid*'], synergist: ['serratus*'], stabilizer: ['core', 'obliques*', 'rhomboids_midtrap*', 'glute_max*', 'spinal_extensors*'] },
  notes: { pec: 'Main pusher; raising the knees tilts the body head-down, which adds load to the hands and shifts work toward the upper chest (clinical opinion; Wurm et al. for raised-feet loading).', ant_deltoid: 'Works harder as the press turns more overhead with the knees raised (clinical opinion).', core: 'Bracing keeps the hips in line with the knees and shoulders.' },
  breathing: ['Inhale as you lower, exhale as you press up.', 'About 1.8 s down, short pause, about 1.1 s up'],
  rx: ['3', '8-15', '2-0-1-0', '2-3 times a week', 'More reps, then the full decline push-up on the toes'],
  phases: [['setup', 'Knees on the box, arms straight', 0, 0.8, 'natural', 0.3, 'Knees and shins on the box, hands on the floor a little wider than the shoulders, one straight line from knees to head.'],
    ['lower', 'Lower', 0.8, 2.6, 'inhale', 0.7, 'Breathe in and bend the elbows back at about 45 degrees, lowering the chest toward the floor as one piece.'],
    ['bottom', 'Chest near the floor', 2.6, 2.9, 'hold', 0.75, 'Chest a hand width above the floor, hips still in line, neck long.'],
    ['press', 'Press up', 2.9, 4.0, 'exhale', 1, 'Breathe out and push the floor away until the arms are straight.'],
    ['reset', 'Reset at the top', 4.0, 5.0, 'natural', 0.3, 'Keep bracing at the top; do not let the hips sag or pike.']],
  mistakes: [['Hips piking up', 'Keep the hips in line between the knees and shoulders.'], ['Hips sagging', 'Brace the abs and squeeze the glutes.'], ['Elbows flared straight out', 'Tuck the elbows to about 30-45 degrees from the body.'], ['Box sliding', 'Use a stable box or bench, padded under the knees.']],
  kin: [['Hand width', 'Shoulder width or a little wider (Kim 2016)', ['kim2016']], ['Elbow flexion', 'Arms straight but not locked at the top; about 90 degrees or more at the bottom (clinical opinion)', []],
    ['Elbow tuck (upper arm from the trunk)', 'About 30-45 degrees from the body at the bottom (clinical opinion)', []], ['Body line', 'Knees, hips and shoulders in one straight line, sloping down to the head (clinical opinion)', []],
    ['Wrist extension', 'Palms flat; the wrist bends back about 80-90 degrees (clinical opinion)', []], ['Tempo', 'Controlled, about 2 s down and 1 s up (clinical opinion; Marcolin 2015)', ['marcolin2015']]],
  sources: ['kim2016', 'marcolin2015', 'wurm2010'],
  safety: { cautions: ['Wrist pain: use push-up handles or hex dumbbells.', 'Pad the box under the knees.', 'Use a box or bench that cannot slide or tip.'], modify: ['Lower box.'], regressions: ['Knee push-up on the floor.'], progressions: ['Decline push-up on the toes.', 'Higher box.'] },
  camera: 'threeQuarter', cameraOver: { threeQuarter: { yaw: 38, pitch: 14, label: '3/4' } },
  guides: [{ id: 'elbowAngle', kind: 'jointAngle', joint: 'elbow_r', normBand: [90, 140], label: 'Elbows bend to 90 or more' }],
  planted: ['arm_r', 'arm_l', 'leg_r', 'leg_l'], measure: 'trunkFlexion',
});

const BOX_H = 35;
const HAND_Z = 24, SH_AHEAD = -2, BOT_CHEST = 12;
const F = X.makeKneePush({ handZ: HAND_Z, kneeLift: BOX_H + 0.5, flarePole: [-1, 0.3, 0.6] });
const HAND_X = F.handXFor(SH_AHEAD);
const T = X.T5(m);
const { poses, keyframes } = F.rep(HAND_X, { topElbow: 8, botChest: BOT_CHEST, T });
const KX = F.K.r[0], box = { id: 'box', kind: 'box', center: [L.r1(KX - 25), 0, 0], size: [54, BOX_H, 50] };
const mat = { id: 'mat', kind: 'mat', center: [L.r1(HAND_X - 10), 0, 0], size: [80, 0.6, 61] };
const ex = H.assemble(m, { contacts: F.contacts, poses, keyframes, props: [mat, box] });
const sw = F.sweep(ex, [{ prop: box, skip: /^(foot|shank|calf|knee)/ }]), top = F.stats(poses.top), bot = F.stats(poses.bottom);
const d = (v) => `≈${Math.round(v)}°`;
H.kin(ex, {
  'Hand width': [`Wrists ${2 * HAND_Z} cm apart (shoulder joints ${Math.round(top.shW)} cm); knees ${Math.round(HAND_X - KX)} cm behind the wrists, ${BOX_H} cm up`, 'Unchanged (hands planted)'],
  'Elbow flexion': [`${d(top.elbow)} (arms straight, not locked)`, `${d(bot.elbow)} at the bottom (chest ${BOT_CHEST} cm above the floor)`],
  'Elbow tuck': [d(top.flare), `${d(bot.flare)} at the bottom`],
  'Body line': [`Trunk ${d(Math.abs(top.bodyAng))} head-down from horizontal; trunk-to-thigh bend ${top.bend.toFixed(1)}°`, `Trunk ${d(Math.abs(bot.bodyAng))}; bend ${bot.bend.toFixed(1)}°`],
  'Wrist extension': [d(top.wristExt), `${d(bot.wristExt)} at the bottom`],
  Tempo: [`Top ${T.hold} s`, `${T.down.toFixed(1)} s down, ${T.pause.toFixed(1)} s pause, ${T.up.toFixed(1)} s up, ${(T.D - T.hold - T.down - T.pause - T.up).toFixed(1)} s at the top`],
});
H.finish(ex, m, { pad: 3, extra: { sw, handX: HAND_X, knee: F.K.r, top: { body: +top.bodyAng.toFixed(1), elbow: +top.elbow.toFixed(0), kneeErr: +top.kneeErr.toFixed(2), dorsi: +top.dorsi.toFixed(0) }, bot: { elbow: +bot.elbow.toFixed(0), kneeErr: +bot.kneeErr.toFixed(2), chest: +bot.chestY.toFixed(1) } },
  fails: [sw.slide > 0.05 && 'slide', sw.knee > 1.2 && 'knee leaves its box point', sw.prop < -0.5 && `into the box ${JSON.stringify(sw.propAt)}`].filter(Boolean) });
