// Uneven Pull-up: one hand on
// the bar, the other lower. The right hand grips a free-standing pull-up bar overhand; the left hand holds a strap handle
// (a towel or strap looped over the bar) about 40 cm lower, palm facing in. Pull up mainly with the right arm, the left
// arm helping from below, until the chin clears the bar; lower to a straight right arm. A step toward the one-arm pull-up.
// Authored on the right (the player mirrors it). Both hands planted (arm contacts at fixed targets; the left target is
// lowered to the strap handle) (b6-15 hang via families/b7-22 hangSet); the strap is a rings prop in 'handle' style.
const L = require('./lib');
const { V, Q } = L;
const H = require('./families/hips');
const F = require('./families/b7-22');
const GB = require('./families/gear-bars');
const { B, PULL } = F;

const ID = 'uneven-pull-up';
const meta = F.meta({
  id: ID, name: 'Uneven Pull-up', url: '',
  aliases: ['Uneven-grip pull-up', 'Towel-assisted one-arm pull-up', 'Offset pull-up'], bodyPart: 'Back (lats) and arms (biceps)', secondary: ['Arms (biceps, forearms)', 'Mid-back', 'Core and obliques'],
  equipment: ['Pull-up bar', 'Strap or towel'], difficulty: 'Advanced', mechanics: 'Compound (asymmetric shoulder extension and adduction, elbow flexion)', plane: 'Frontal', side: 'right', cam: 'front',
  muscles: { target: ['lats_r', 'biceps_r'], synergist: ['lats_l', 'biceps_l', 'rhomboids_midtrap_r', 'post_deltoid_r', 'pec_r', 'forearm_flexors_r', 'forearm_flexors_l'], stabilizer: ['core', 'obliques_r', 'obliques_l', 'triceps_r', 'infraspinatus_r', 'serratus_r'], lengthened: [] },
  notes: { lats_r: 'Prime mover on the high-hand side (Youdas 2010).', biceps_r: 'Bends the high elbow (Youdas 2010).', lats_l: 'Helps from the low hand (clinical opinion).', biceps_l: 'Helps from the low hand (clinical opinion).', rhomboids_midtrap_r: 'Set the working shoulder blade (clinical opinion).', post_deltoid_r: 'Helps pull the arm down and back (clinical opinion).', pec_r: 'Lower fibres help bring the arm down (Youdas 2010).', forearm_flexors_r: 'Hold the bar (clinical opinion).', forearm_flexors_l: 'Hold the strap (clinical opinion).', core: 'Keeps the body from swinging (clinical opinion).', obliques_r: 'Resist the twist from the uneven hands (clinical opinion).', obliques_l: 'Resist the twist from the uneven hands (clinical opinion).', triceps_r: 'Long head steadies the shoulder (clinical opinion).', infraspinatus_r: 'Centres the shoulder (clinical opinion).', serratus_r: 'Controls the shoulder blade (clinical opinion).' },
  breathing: PULL.breathing, rx: { sets: '3-5', reps: '3-6 per side', tempo: '1-1-2-0', rest: '2 min', load: 'Bodyweight', progression: 'Lower the bottom hand, then one-arm work' },
  phases: PULL.phases('Pull mainly with the top arm; the bottom hand only helps.', 'Chin over the bar beside the top hand.'),
  mistakes: [['Pulling mostly with the low hand', 'The top arm does the work; the low hand only assists.'], ['Twisting toward the low hand', 'Keep the chest square to the bar.'], ['Low hand too high', 'Hold the strap low enough that it only helps.'], ['Swinging', 'Start each rep from a still hang.']],
  kin: [['Elbow flexion', 'Top arm from nearly straight to full bend (clinical opinion)', ['youdas2010']], ['Grip', 'Top hand overhand on the bar, bottom hand on a strap about 30-50 cm lower (clinical opinion)', []], ['Chin height', 'Chin clears the bar (clinical opinion)', []], ['Shoulder blades', 'Depressed and retracted at the top (clinical opinion)', []], ['Tempo', 'About 1 s up, 2 s down (clinical opinion)', []]],
  safety: Object.assign(PULL.safety(['Check the strap or towel is secure on the bar before each set.']), { modify: ['Raise the bottom hand.'], regressions: ['Archer pull-up.', 'Assisted single arm pull-up.'], progressions: ['Single arm pull-up.'] }),
  act: { lats_r: [0.2, 0.9], biceps_r: [0.15, 0.85], lats_l: [0.1, 0.45], biceps_l: [0.1, 0.45], rhomboids_midtrap_r: [0.2, 0.65], post_deltoid_r: [0.1, 0.5], pec_r: [0.05, 0.35], forearm_flexors_r: [0.5, 0.8], forearm_flexors_l: [0.3, 0.5], core: [0.2, 0.45], obliques_r: [0.15, 0.4], obliques_l: [0.15, 0.4], triceps_r: [0.1, 0.25], infraspinatus_r: [0.15, 0.35], serratus_r: [0.15, 0.3] },
  cite: ['youdas2010'],
  guides: [{ id: 'path', kind: 'path', joint: 'neck_c7', from: 1.1, to: 2.2, label: 'Body rises' }],
  checks: { plantedContacts: ['arm_r', 'arm_l'] },
});
const GZ = 20, GL = -22, DROP = 40, BAR = 212;
const ov = B.GRIPS.over(4), ne = B.GRIPS.neutral(0);
const rot = { r: ov.r, l: ne.l };
const Hh = F.hangSet({ barH: BAR, grip: { r: [0, GZ], l: [0, GL] }, rot, pole: { r: [0.4, -0.25, 1], l: [0.8, -0.4, -0.6] }, plane: [20, 45] });
// lower the left grip to the strap handle (closures read Hh.G / Hh.WT)
Hh.G.l[1] = BAR - DROP;
const wl = V.sub(Hh.G.l, Q.rot(rot.l, [2.2, -7.2, 0])).map((v) => +v.toFixed(2));
Hh.WT.l.splice(0, 3, ...wl);
const K = B.pullKeys({ topFlex: 142, topPitch: 5, hangFlex: 10 });
for (const k of Object.values(K)) { k.side = 'both'; k.z = 3; k.lat = [0, -1, -2]; }
const anchor = [0, BAR, GL];
const r = F.pullRun(ID, meta, Hh, K, PULL.seq, {
  gripText: `Right hand overhand on the bar ${GZ} cm right of centre; left hand on a strap handle ${DROP} cm lower, ${-GL} cm left of centre`,
  props: GB.ringProps({ anchors: { l: anchor }, style: 'handle', sides: ['l'] }),
});
// fit the handle tilt to the strap
const Ws = Object.values(r.poses).map((p) => L.fk(p, Hh.contacts));
const fit = GB.ringTiltFit(Ws, 'l', anchor);
r.ex.props[1].params.tilt = fit.tilt;
L.write(r.ex);
console.log('  strap tilt', JSON.stringify(fit), 'left elbow hang/top', F.deg(B.elbowOf(r.Wh, 'l')), F.deg(B.elbowOf(r.Wt, 'l')));
{ const tl = L.R.buildTimeline(r.ex); let m = { d: 1e9 }; for (let i = 0; i <= 300; i++) { const t = i / 300 * r.ex.timeline.duration, W = L.R.evalPose(L.rig, tl.pose(t), r.ex.contacts), c = GB.strapClear(W, 'l', anchor, { skip: /^(hand|thumb|forearm|upperarm)_l$/ }); if (c.d < m.d) m = Object.assign({}, c, { t: +t.toFixed(2) }); }
  console.log('  strap clearance', JSON.stringify(m)); if (m.d < 0) { console.error('FAIL strap through the body'); process.exitCode = 1; } }
