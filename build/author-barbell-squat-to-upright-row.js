// Barbell Squat to Upright Row:
// standing with the bar hanging at arm's length in front of the thighs, overhand
// grip about shoulder width, feet a little wider than the hips. Squat down with the chest up and the arms long (the bar
// slides down in front of the thighs toward the knees), drive up to standing and flow straight into an upright row:
// elbows lead up and out to about shoulder height with the bar close to the body at the lower chest; lower the bar back to
// the thighs. Bilateral. Built on the b6-02 oly() kit (as the shoulder-grip upright row author): power-family bodies on
// planted feet, the squat keys with the shoulders kept over the bar and mid-foot, both arms solved onto the bar at every key
// and in-between on one continuous branch (hang: straight arms clear of the legs; row: elbows high and out).
const L = require('./lib');
const { V, r1 } = L;
const G = require('./families/b8-42');
const B = require('./families/b3-back');
const BB = require('./families/barbell');
const EQ = require('./families/equip');
const H = require('./families/hips');
const W6 = require('./families/b6-02');
const Xh = require('./families/b5-bbhinge');

const rows = [['setup', 'Stand, bar at the thighs', 0.6], ['squat', 'Squat down, arms long', 2.0, 'inhale'], ['bottom', 'Bottom', 2.3, 'hold'], ['rise', 'Drive up', 3.4, 'exhale'], ['row', 'Upright row', 4.4, 'exhale'], ['top', 'Elbows high', 4.7, 'hold'], ['lower', 'Lower to the thighs', 5.9, 'inhale'], ['reset', 'Reset', 6.4, 'natural']];
const tl = G.timeline(rows);
const TT = [0, ...tl.phases.map((p) => p.end)];
const meta = G.mkMeta('barbell-shoulder-grip-upright-row', {
  id: 'barbell-squat-to-upright-row', name: 'Barbell Squat to Upright Row', url: '',
  aliases: ['Barbell squat and upright row', 'Squat upright row combo', 'Barbell squat to high pull (upright row)'],
  exercise: { bodyPart: 'Thighs', secondaryBodyParts: ['Shoulders', 'Hips', 'Upper back'], mechanics: 'Compound (squat + upright row)', difficulty: 'Intermediate',
    muscles: { target: ['quads_r', 'quads_l', 'glute_max_r', 'glute_max_l', 'lat_deltoid_r', 'lat_deltoid_l', 'upper_traps_r', 'upper_traps_l'], synergist: ['adductors_r', 'adductors_l', 'hamstrings_r', 'hamstrings_l', 'ant_deltoid_r', 'ant_deltoid_l', 'biceps_r', 'biceps_l', 'forearm_flexors_r', 'forearm_flexors_l'], stabilizer: ['core', 'spinal_extensors_r', 'spinal_extensors_l', 'rhomboids_midtrap_r', 'rhomboids_midtrap_l', 'calves_r', 'calves_l'] } },
  timeline: tl,
  cues: [
    { phase: 'setup', text: 'Stand with the feet a little wider than the hips, the bar hanging at arm\'s length in front of the thighs, overhand grip about shoulder width; brace.' },
    { phase: 'squat', text: 'Sit the hips down and back with the chest up and the arms long; the bar slides down close in front of the thighs.' },
    { phase: 'bottom', text: 'Thighs near parallel, heels down, back flat, bar near the knees.' },
    { phase: 'rise', text: 'Drive up through the whole foot to standing, bar close to the legs.' },
    { phase: 'row', text: 'Without pausing, lead with the elbows and pull the bar straight up close to the body to the lower chest.' },
    { phase: 'top', text: 'Elbows at about shoulder height, above the wrists; shoulders down, neck long.' },
    { phase: 'lower', text: 'Lower the bar under control back to the thighs.' },
    { phase: 'reset', text: 'Stand tall, re-brace, and go again.' },
  ],
  mistakes: [
    ['Rounding the back in the squat', 'Chest up, back flat; squat only as deep as you can keep it.'],
    ['Bar swinging away from the body', 'Keep it close to the thighs going down and close to the body going up.'],
    ['Pulling the elbows above the shoulders', 'Stop with the elbows about shoulder height to spare the shoulders.'],
    ['Leaning back to row', 'Finish the stand first, then row with the trunk tall.'],
    ['Knees caving in', 'Push the knees out over the toes.'],
  ],
  safety: { cautions: ['Shoulder pain in the row: a wider grip or stop the elbows below shoulder height (clinical opinion).', 'Use a load that you can row; the squat is not the limit here.', 'Pick the bar up from the floor or a rack with a flat back.', 'Stop if sharp pain, numbness or tingling occurs.'], regressions: ['Bodyweight squat plus a light-dumbbell upright row.', 'Barbell upright row only.'], progressions: ['Heavier bar in small steps.', 'Barbell clean high pull.', 'Thruster.'] },
  activation: G.actCurves(TT, {
    quads_r: [0.1, 0.1, 0.55, 0.65, 0.85, 0.15, 0.1, 0.1, 0.1], quads_l: [0.1, 0.1, 0.55, 0.65, 0.85, 0.15, 0.1, 0.1, 0.1],
    glute_max_r: [0.1, 0.1, 0.45, 0.55, 0.8, 0.15, 0.1, 0.1, 0.1], glute_max_l: [0.1, 0.1, 0.45, 0.55, 0.8, 0.15, 0.1, 0.1, 0.1],
    adductors_r: [0.05, 0.05, 0.3, 0.35, 0.5, 0.1, 0.05, 0.05, 0.05], adductors_l: [0.05, 0.05, 0.3, 0.35, 0.5, 0.1, 0.05, 0.05, 0.05],
    hamstrings_r: [0.05, 0.05, 0.25, 0.3, 0.45, 0.1, 0.05, 0.05, 0.05], hamstrings_l: [0.05, 0.05, 0.25, 0.3, 0.45, 0.1, 0.05, 0.05, 0.05],
    lat_deltoid_r: [0.15, 0.15, 0.15, 0.15, 0.2, 0.85, 0.8, 0.5, 0.15], lat_deltoid_l: [0.15, 0.15, 0.15, 0.15, 0.2, 0.85, 0.8, 0.5, 0.15],
    upper_traps_r: [0.25, 0.25, 0.3, 0.3, 0.35, 0.9, 0.85, 0.55, 0.25], upper_traps_l: [0.25, 0.25, 0.3, 0.3, 0.35, 0.9, 0.85, 0.55, 0.25],
    ant_deltoid_r: [0.1, 0.1, 0.15, 0.15, 0.15, 0.6, 0.55, 0.35, 0.1], ant_deltoid_l: [0.1, 0.1, 0.15, 0.15, 0.15, 0.6, 0.55, 0.35, 0.1],
    biceps_r: [0.1, 0.1, 0.1, 0.1, 0.1, 0.5, 0.45, 0.3, 0.1], biceps_l: [0.1, 0.1, 0.1, 0.1, 0.1, 0.5, 0.45, 0.3, 0.1],
    forearm_flexors_r: [0.35, 0.35, 0.4, 0.4, 0.4, 0.5, 0.5, 0.45, 0.35], forearm_flexors_l: [0.35, 0.35, 0.4, 0.4, 0.4, 0.5, 0.5, 0.45, 0.35],
    core: [0.3, 0.3, 0.5, 0.55, 0.55, 0.45, 0.45, 0.4, 0.3], spinal_extensors_r: [0.25, 0.25, 0.55, 0.6, 0.6, 0.35, 0.35, 0.3, 0.25], spinal_extensors_l: [0.25, 0.25, 0.55, 0.6, 0.6, 0.35, 0.35, 0.3, 0.25],
    rhomboids_midtrap_r: [0.2, 0.2, 0.3, 0.3, 0.3, 0.45, 0.45, 0.35, 0.2], rhomboids_midtrap_l: [0.2, 0.2, 0.3, 0.3, 0.3, 0.45, 0.45, 0.35, 0.2],
    calves_r: [0.1, 0.1, 0.2, 0.2, 0.3, 0.15, 0.1, 0.1, 0.1], calves_l: [0.1, 0.1, 0.2, 0.2, 0.3, 0.15, 0.1, 0.1, 0.1],
  }),
  guides: [{ id: 'barPath', kind: 'path', joint: 'wrist_r', from: 3.4, to: 4.4, label: 'Bar rises close to the body' }, { id: 'kneeAngle', kind: 'jointAngle', joint: 'knee_r', normBand: [90, 115], label: 'Squat to about thighs parallel' }],
  kinematics: [
    { measure: 'Squat depth', setup: '', peak: '', norm: 'Thighs about parallel with the chest up (common coaching)', sources: [] },
    { measure: 'Shoulder abduction', setup: '', peak: '', norm: 'Elbows up to about shoulder height in the row (common coaching)', sources: [] },
    { measure: 'Hand path', setup: '', peak: '', norm: 'Bar close to the body throughout (common coaching)', sources: [] },
    { measure: 'Grip', setup: '', peak: '', norm: 'Overhand, about shoulder width (common coaching)', sources: [] },
    { measure: 'Tempo', setup: '', peak: '', norm: 'Controlled squat, smooth transition into the row (clinical opinion)', sources: [] },
  ],
  checks: { stillJoints: [], plantedContacts: ['leg_r', 'leg_l'], floorTolerance: 0.5, measure: { name: 'kneeFlexion', min: 0, max: 0 } },
});
const GW = +(process.env.GW ?? 48);
const O = W6.oly({ GW, env: process.env, half: 14 });
const { F, flat, sc, HANG, poses, errs, seq, K } = O;
const touchSkip = /^(hand|thumb|forearm|upperarm|biceps|triceps)_/;
const ROW = { bar: (W) => Xh.touchAlong(W, V.lerp(W.pelvis.p, W.neck_c7.p, 0.68).map((v, i) => (i === 2 ? 0 : v)), [1, 0, 0], GW / 2 - 8, { margin: 1.5, skip: touchSkip }), elbow: (W) => O.sphere(W.shoulder_r.p, [-0.12, -0.02, 1]), elbowW: 0.8, th: 200 };
const KB = +(process.env.KB ?? 92), PB = +(process.env.PB ?? -38), SHX = +(process.env.SHX ?? 12);
const stand = O.hingeCfg(1);
const sq = { feet: flat, knee: KB, pitch: PB, shX: SHX, spine: { l5: 2, t12: 0, t6: 0 }, sc: sc(6, -4), neck: [-12, -12] };
const ph = Object.fromEntries(tl.phases.map((p) => [p.id, p]));
O.addK('d0', O.solve(stand, HANG, false), 0);
seq.push({ t: ph.setup.end, name: 'd0' });
const FR = [0.06, 0.13, 0.21, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.88, 0.95];
O.link(K.d0, 'sq', sq, HANG, FR, ph.squat.start, ph.squat.end, true);
const down = seq.filter((x) => x.t > ph.squat.start && x.t <= ph.squat.end).map((x) => x.name);
seq.push({ t: ph.bottom.end, name: 'sq' });
// rise: the squat keys in reverse
const RISE_END = ph.rise.end - 0.25; // then 0.25 s standing while the straight arms settle onto the row's branch
down.slice(0, -1).reverse().forEach((n, i, a) => seq.push({ t: +(ph.rise.start + (RISE_END - ph.rise.start) * ((i + 1) / (a.length + 1))).toFixed(3), name: n }));
seq.push({ t: +RISE_END.toFixed(3), name: 'd0' });
const top = { feet: flat, knee: stand.knee, pitch: stand.pitch, x: stand.x, spine: stand.spine, sc: sc(2, 10), neck: stand.neck };
const RF = [0.015, 0.035, 0.06, 0.09, 0.12, 0.155, 0.19, 0.23, 0.27, 0.32, 0.37, 0.42, 0.48, 0.58, 0.67, 0.75, 0.82, 0.88, 0.93, 0.97];
O.link(K.d0, 'top', top, ROW, RF, ph.row.start, ph.row.end, true);
const ups = seq.filter((x) => x.t > ph.row.start && x.t < ph.row.end).map((x) => x.name);
seq.push({ t: ph.top.end, name: 'top' });
ups.slice().reverse().forEach((n, i, a) => seq.push({ t: +(ph.lower.start + (ph.lower.end - ph.lower.start) * ((i + 1) / (a.length + 1))).toFixed(3), name: n }));
// the straight-arm hang key on the row's branch (same bar, the upper-arm / forearm split of the first row key), so the
// split turns while standing with straight arms rather than in one step at the start of the row
O.state.guess = K.top_0.guess.slice();
O.addK('d0r', O.solve(stand, Object.assign({}, HANG, { extra: [...O.straight, O.splitAt(poses.top_0.ch.wrist_r.pron)] }), true));
seq.push({ t: ph.rise.end, name: 'd0r' });
seq.push({ t: ph.lower.end, name: 'd0r' }, { t: +(ph.lower.end + 0.3).toFixed(3), name: 'd0' }, { t: tl.duration, name: 'd0' });
const keyframes = [{ t: 0, pose: 'd0' }, ...seq.filter((x) => x.t > 0).map((x) => ({ t: x.t, pose: x.name }))].sort((a, b) => a.t - b.t);
const ex = H.module_(meta, F.contacts, poses, keyframes);
ex.props = [BB.barbellProp()];
const added = G.refineBar(ex, { GW, tol: 0.5 });
const Wn = (n) => L.fk(poses[n], F.contacts), Ws = Wn('d0'), Wb = Wn('sq'), Wt = Wn('top'), bt = EQ.barAt(Wt, BB.GRIP), bb = EQ.barAt(Wb, BB.GRIP);
const humElev = (Wx) => V.angle(V.sub(Wx.elbow_r.p, Wx.shoulder_r.p), V.sub(Wx.pelvis.p, Wx.neck_c7.p));
const set = H.setKin(ex);
set('Squat depth', 'setup', `Standing, knees ${G.deg(B.kneeOf(Ws, 'r'))}`); set('Squat depth', 'peak', `Knees ${G.deg(B.kneeOf(Wb, 'r'))}, trunk ${G.deg(B.trunkLean(Wb))} from vertical; bar ${r1(bb.c[1] - Wb.knee_r.p[1])} cm from knee height`);
set('Shoulder abduction', 'setup', `Arms hanging (${G.deg(humElev(Ws))})`); set('Shoulder abduction', 'peak', `${G.deg(humElev(Wt))} from the trunk line in the row`);
set('Hand path', 'setup', 'Bar at the thighs'); set('Hand path', 'peak', `Bar ${r1(Wt.shoulder_r.p[1] - bt.c[1])} cm below shoulder height at the top of the row`);
set('Grip', 'setup', `Overhand, ${GW} cm between the handle centres`); set('Grip', 'peak', 'Constant');
set('Tempo', 'setup', 'Stand 0.6 s'); set('Tempo', 'peak', '1.4 s down, 0.3 s pause, 1.1 s up, 1.0 s row, 0.3 s hold, 1.2 s down');
G.measureRange(ex, meta, { pad: 6 });
const rep = G.check(ex, { planted: ['leg_r', 'leg_l'], maxJump: 10 });
rep.added = added;
G.barGate(ex, rep, { skip: /^(hand|thumb|forearm)_|^deltoid_|^chest$|^pecs_|^traps_|^quad_|^thigh_/, widthMax: 1.5 });
rep.maxErr = Math.max(...Object.values(errs)); rep.errAt = Object.entries(errs).sort((a, b) => b[1] - a[1])[0];
if (rep.maxErr > 0.6) rep.bad.push('hands off the bar');
G.finish(ex, rep, 'Barbell Squat to Upright Row');
