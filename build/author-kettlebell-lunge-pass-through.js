// Kettlebell Lunge Pass Through:
// standing tall with one kettlebell in the right hand at the side. Step
// the left foot back into a reverse lunge (right leg in front); at the bottom lean the trunk forward a little and pass the
// bell under the front (right) thigh from the right hand, on the outside, to the left hand reaching in from the inside;
// the left hand carries it out to its side and you drive up through the front heel and step back in, now holding the
// bell in the left hand. To loop, the bell is handed back to the right hand in front of the hips. Right front leg authored
// (the player mirrors, which shows the other leg passing the bell back). Built from the bodyweight rear lunge author
// (step path, planted front foot and back ball) with a forward lean added in the bottom keys and the arms solved to their
// points; the bell is a free kettlebell that changes hands (src/gear/b7-09-kbfree.js 'pass': the holding hand is the one
// with the straighter elbow, blended while both hands are on the handle), the free arm kept bent (build/families/b8-11.js).
const L = require('./lib');
const { V, r1, clone } = L;
const B = require('./families/b8-11');
const CB = require('./families/core-b');
const D = B.D;
const DUR = 6.6;
const PH = [['setup', 'Stand, bell in the right hand', 0, 0.8, 'inhale'], ['step', 'Step back', 0.8, 1.6, 'inhale'], ['lower', 'Lower into the lunge', 1.6, 2.6, 'inhale'], ['pass', 'Pass under the front thigh', 2.6, 3.3, 'exhale'],
  ['rise', 'Drive up and step in', 3.3, 5.3, 'exhale'], ['reset', 'Hand the bell back in front', 5.3, 6.6, 'natural']];
const meta = B.meta('bodyweight-rear-lunge', {
  id: 'kettlebell-lunge-pass-through', name: 'Kettlebell Lunge Pass Through', phases: PH, duration: DUR,
  aliases: ['Kettlebell reverse lunge pass-under', 'Kettlebell lunge with pass under the leg', 'Lunge and kettlebell pass'],
  exercise: { equipment: ['Kettlebell'], bodyPart: 'Thighs and waist', secondaryBodyParts: ['Hips (glutes)', 'Core (obliques)', 'Forearms (grip)'], difficulty: 'Intermediate', laterality: 'Alternating (right front leg authored; the bell changes hands under the front thigh)', authoredSide: 'right', plane: 'Multiplanar' },
  cues: ['Stand tall, feet hip width, the kettlebell in the right hand at your side.',
    'Step the left foot straight back onto the ball of the foot.',
    'Drop the back knee toward the floor, front knee over the foot; lean the chest forward a little.',
    'Pass the bell under the front thigh from the right hand to the left hand; keep the back flat.',
    'Drive through the front heel and step back in to stand, bell now in the left hand.',
    'Hand the bell back to the right hand in front of you (or keep it and lunge with the other leg).'],
  mistakes: [['Rounding the back to reach under the leg', 'Hinge a little from the hips and keep the chest proud.'], ['Front knee caving in', 'Keep the front knee over the middle of the foot.'], ['Rushing the pass', 'Pass at the bottom, both hands on the handle for a moment.'], ['Back knee slamming down', 'Lower under control and hover just off the floor.']],
  safety: { cautions: ['Use a light bell at first: the pass happens in a deep, unstable position.', 'Knee pain: shorten the range (clinical opinion).'], modify: ['Balance: a shorter step.'], regressions: ['Kettlebell reverse lunge (no pass).', 'Bodyweight reverse lunge.'], progressions: ['Heavier bell.', 'Alternate legs every rep, passing the bell each time.'] },
  prescription: { sets: '3', reps: '6-10 per leg', tempo: 'Controlled', rest: '60-90 s', load: 'User-chosen kettlebell; light to moderate', progression: 'Add reps, then a heavier bell' },
  breathing: { pattern: 'Breathe in on the way down, out through the pass and the drive up.', cadence: 'About 1 s down, 0.7 s pass, 2 s up and in' },
  kinematics: [['Step length (ankle centres)', 'Long enough that the front shin stays fairly upright (clinical opinion)'], ['Front knee flexion', 'About 90 degrees at the bottom (clinical opinion)'], ['Trunk inclination', 'A small forward lean to reach under the thigh (clinical opinion)'], ['Bell', 'Passes under the front thigh from the outside hand to the inside hand (clinical opinion)'], ['Tempo', 'Controlled (clinical opinion)']],
  muscles: { target: ['quads_r', 'glute_max_r', 'core'], synergist: ['adductors_r', 'hamstrings_r', 'calves_r', 'quads_l', 'glute_max_l', 'obliques_r', 'obliques_l'], stabilizer: ['glute_med_r', 'spinal_extensors_r', 'spinal_extensors_l', 'forearm_flexors_r', 'forearm_flexors_l', 'upper_traps_r', 'upper_traps_l'] },
  activation: B.act({ quads_r: [0.15, 0.8, [[1.6, 4.0]]], glute_max_r: [0.15, 0.75, [[2.0, 4.2]]], core: [0.25, 0.55, [[1.0, 5.3]]], adductors_r: [0.1, 0.4, [[2.0, 3.8]]], hamstrings_r: [0.1, 0.35, [[2.2, 3.8]]], calves_r: [0.1, 0.3, [[1.0, 4.4]]],
    quads_l: [0.1, 0.4, [[1.8, 3.8]]], glute_max_l: [0.1, 0.35, [[2.0, 3.8]]], obliques_r: [0.15, 0.45, [[2.6, 3.4]]], obliques_l: [0.15, 0.45, [[2.6, 3.4]]], glute_med_r: [0.15, 0.45, [[1.2, 4.4]]], spinal_extensors_r: [0.15, 0.45, [[2.3, 3.6]]], spinal_extensors_l: [0.15, 0.45, [[2.3, 3.6]]],
    forearm_flexors_r: [0.35, 0.5, [[0, 3.0], [5.8, 6.6]]], forearm_flexors_l: [0.15, 0.5, [[2.9, 6.0]]], upper_traps_r: [0.15, 0.3, [[0, 3.0]]], upper_traps_l: [0.15, 0.3, [[3.0, 5.8]]] }, DUR),
  guides: [{ id: 'bellPath', kind: 'path', joint: 'wrist_r', from: 2.6, to: 3.0, label: 'Under the front thigh' }, { id: 'kneeAngle', kind: 'jointAngle', joint: 'knee_r', normBand: [85, 100], label: 'Front knee about 90' }],
});
const src = D.rebase(D.runAuthor('bodyweight-rear-lunge'), meta);
const P0 = src.poses, C = src.contacts;
// forward lean in the bottom keys (pelvis pitch and a little spine flexion); the legs follow their IK targets
const LEAN = { d66: 0.4, bottom: 1, settle: 1, r50: 0.45 }, PITCH = +(process.env.LP ?? 26), SPF = +(process.env.LS ?? 12);
const lean = (n) => { const p = clone(P0[n]), f = LEAN[n] || 0; p.root.rot.pitch = r1((p.root.rot.pitch || 0) - PITCH * f); for (const j of ['spine_l5', 'spine_t12', 'spine_t6']) p.ch[j] = Object.assign({}, p.ch[j], { flex: r1((p.ch[j].flex || 0) + SPF * f / 3) }); p.ch.neck_c7 = { rot: 0, flex: r1(-10 * f) }; p.ch.head_c1 = { rot: 0, flex: r1(-8 * f) }; return p; };
// arm helpers: wrist targets (world), right arm by armToTarget, left arm as the right arm of the mirrored pose
const GUARD = { shoulder: { plane: 15, elev: 22, axial: 10 }, elbow: { flex: 78 }, wrist: { pron: 80, flex: 0, dev: 0 } };
const gs = { r: [10, 15, 0], l: [10, 15, 0] };
const AS = {};
const arm = (p, s, tgt, flex) => B.armTo(p, s, tgt, flex, AS, { auto: false });
const guard = (p, s) => { const q = clone(p); for (const [j, v] of Object.entries(GUARD)) q.ch[`${j}_${s}`] = clone(v); return q; };
const hangPt = (p, s, out = 9, fwd = 2) => { const W = L.fk(p, C), S = W[`shoulder_${s}`].p, sg = s === 'r' ? 1 : -1; return V.add(S, [fwd, -L.reach(6) * 0.97, sg * out]); };
const SCF = (p) => { p.ch.sc_r = { protract: 4, elevate: 0 }; p.ch.sc_l = { protract: 4, elevate: 0 }; return p; };
// the hand-off point under the front thigh (handle), wrists a little above it, side by side along the thigh
function under(p) { const W = L.fk(p, C), mid = V.lerp(W.hip_r.p, W.knee_r.p, +(process.env.UF ?? 0.4)); return [mid[0], mid[1] - +(process.env.UD ?? 12), mid[2] + +(process.env.UZ ?? -3)]; }
const WZ = +(process.env.WZ ?? 5); // wrists either side of the handle across the thigh line
const holdR = (p, flex = 6, up = 0) => arm(guard(SCF(p), 'l'), 'r', V.add(hangPt(p, 'r'), [0, up, 0]), flex);
const holdL = (p, flex = 6, up = 0) => arm(guard(SCF(p), 'r'), 'l', V.add(hangPt(p, 'l', 11, 4), [0, up, 0]), flex);
const UPB = +(process.env.UPB ?? 12); // the hanging hand bends a little in the deep, leaning keys so the bell stays off the floor
const poses = {}, kf = [];
const put = (t, n, p) => { poses[n] = p; kf.push({ t, pose: n }); };
const ref = (t, n) => kf.push({ t, pose: n });
// rep: right hand holds through the step and descent
put(0, 'stand', holdR(clone(P0.stand))); ref(0.8, 'stand');
for (const [t, n] of [[1.0, 'lift'], [1.25, 'reach'], [1.45, 'touch'], [1.6, 'top'], [1.95, 'd33'], [2.3, 'd66']]) put(t, n, n === 'd66' ? holdR(lean(n), 25, UPB / 2) : holdR(lean(n)));
const bot = SCF(lean('bottom')), H = under(bot);
put(2.6, 'bottom', holdR(bot, 40, UPB));
put(2.7, 'raise', arm(guard(bot, 'l'), 'r', V.add(H, JSON.parse(process.env.LIFT || '[2, 16, 16]')), 45));
put(2.82, 'toUnder', arm(guard(bot, 'l'), 'r', V.add(H, [3, 8, WZ]), 10));
{ const q = arm(arm(clone(bot), 'r', V.add(H, [3, 8, WZ]), 10), 'l', V.add(H, [-3, 8, -WZ]), 10); put(2.97, 'handoff', q); }
{ const q = arm(guard(clone(bot), 'r'), 'l', V.add(H, [-3, 8, -WZ]), 8); put(3.12, 'taken', q); }
put(3.22, 'outL', arm(guard(clone(bot), 'r'), 'l', V.add(H, JSON.parse(process.env.OUTL || '[-8, 8, -16]')), 25));
put(3.36, 'bottomL', holdL(SCF(lean('settle')), 40, UPB));
for (const [t, n] of [[3.65, 'r50'], [3.95, 'top'], [4.15, 'unload'], [4.4, 'swingIn'], [4.65, 'preLand'], [4.8, 'land']]) put(t, `${n}L`, n === 'r50' ? holdL(lean(n), 25, UPB / 2) : holdL(lean(n)));
put(5.3, 'standL', holdL(clone(P0.stand)));
// reset: hand it back in front of the hips
{ const st = SCF(clone(P0.stand)), W = L.fk(st, C), F = [W.pelvis.p[0] + 26, W.pelvis.p[1] + 4, 0];
  put(5.65, 'front', arm(arm(st, 'r', V.add(F, [0, 8, 6]), 25), 'l', V.add(F, [0, 8, -6]), 25));
  put(5.95, 'backR', arm(guard(st, 'l'), 'r', V.add(F, [0, 8, 6]), 18)); }
ref(6.6, 'stand');
src.poses = poses; src.keyframes = kf;
const Pk = { hold: 'pass', hang: true, band: 10 };
src.props = [D.kbFree('kb', Pk)];
B.T.finishRef(src);
const holder = [];
const rep = D.check(src, { planted: src.checks.plantedContacts, kbs: [{ free: Pk, skip: /^(hand|thumb|forearm)_[rl]$/, probe: (W, fc, t) => holder.push([t, fc.k.w]) }] });
const wAt = (t) => holder.reduce((a, b) => (Math.abs(b[0] - t) < Math.abs(a[0] - t) ? b : a))[1];
rep.holder = { start: +wAt(1.5).toFixed(2), afterPass: +wAt(3.6).toFixed(2), standL: +wAt(5.3).toFixed(2), end: +wAt(6.4).toFixed(2) };
if (rep.holder.start < 0.95 || rep.holder.afterPass > 0.05 || rep.holder.standL > 0.05 || rep.holder.end < 0.95) rep.bad.push(`bell in the wrong hand ${JSON.stringify(rep.holder)}`);
const Wb = L.fk(poses.bottom, C), Wt = L.fk(poses.stand, C), set = B.T.setKin(src);
const kn = (W, s) => Math.round(B.H.kneeOf(W, s));
set('Step length', 'setup', 'Feet together'); set('Step length', 'peak', `${Math.round(Math.abs(Wb.ankle_r.p[0] - Wb.ankle_l.p[0]))} cm between the ankles at the bottom`);
set('Front knee flexion', 'setup', `≈${kn(Wt, 'r')}°`); set('Front knee flexion', 'peak', `≈${kn(Wb, 'r')}°`);
set('Trunk inclination', 'setup', 'Upright'); set('Trunk inclination', 'peak', `≈${Math.round(L.V.angle(L.V.sub(Wb.neck_c7.p, Wb.pelvis.p), [0, 1, 0]))}° forward for the pass`);
set('Bell', 'setup', 'Right hand, at the side'); set('Bell', 'peak', 'Passed under the right thigh to the left hand, handed back in front at the end');
set('Tempo', 'setup', 'Stand 0.8 s'); set('Tempo', 'peak', '0.8 s step, 1 s down, 0.7 s pass, 2 s up and in, 1.3 s hand back');
D.finish(src, rep, 'Kettlebell Lunge Pass Through');
