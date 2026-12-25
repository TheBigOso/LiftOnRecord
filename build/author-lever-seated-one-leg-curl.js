// Machine Seated One Leg Curl: seated leg curl machine
// (prop kind 'lever_machine', type leg_curl_seated, iso-lateral: a short calf roller on the right lever only), back on the
// pad, hands on the side handles, a hold-down roller across the thighs above the knees. The lever pivot is put on the right
// knee joint axis, so the roller behind the lower right calf swings with the shin and never slides. The right knee bends
// from nearly straight to about 95 degrees, squeezes, and straightens under control; the left leg stays long. Authored on
// the right side (the player mirrors it). Family build/families/b8-05.js (oneLeg).
const B = require('./families/b8-05');
const m = B.meta({
  id: 'lever-seated-one-leg-curl', name: 'Machine Seated One Leg Curl', base: 'lever-seated-leg-curl', camera: false,
  url: '',
  aliases: ['Single-leg seated leg curl', 'One-leg seated hamstring curl', 'Unilateral seated leg curl machine'],
  uni: true, addStab: ['obliques_r'],
  equipment: ['Seated leg curl machine (iso-lateral lever on the knee axis, calf roller, thigh hold-down pad)'],
  set: { 'checks.stillJoints': ['pelvis', 'hip_r', 'hip_l', 'knee_l'] },
  cues: ['Sit with the back on the pad, right knee in line with the machine axis, the thigh pad snug above the knees and the right calf on the roller; hold the side handles.', 'Breathe out and bend the right knee, pulling the roller down and back.', 'Squeeze the hamstrings at about 90 degrees; the left leg stays long.', 'Breathe in and let the leg straighten under control.', 'Pause with the leg nearly straight; switch legs after the set.'],
  mistakes: [['Hips lifting off the seat', 'Snug the thigh pad and keep the back on the pad.'], ['Short range', 'Bend to about 90 degrees and straighten fully.'], ['Letting the weight snap back', 'Straighten in about 2 s.'], ['Pointing the toes hard', 'Keep the ankle relaxed or slightly flexed.']],
});
B.oneLeg(m, { kind: 'curl', k0: 12, k1: 95 });
