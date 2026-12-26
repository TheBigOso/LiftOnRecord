// Barbell Overhead Lunge:
// stand tall with a barbell locked out overhead on straight arms (wide snatch grip, 90 cm between the
// handle centres), bar over the shoulders. Take a long step forward with the right foot and land heel first while the left
// heel rolls up onto the ball of the foot; lower with the trunk upright until the front knee is about 90 degrees and the
// back knee is just above the floor, the bar staying stacked over the shoulders; push off the front foot to step back to
// standing. Authored right leg stepping. Steps and legs from author-barbell-front-rack-lunge.js (lunge.js); the bar overhead
// from b5-bbsquat overheadBar (author-barbell-overhead-squat.js: locked arms, bar straight above the shoulder joints at
// straight-arm reach), solved in every pose on the same branch, so the grip width stays constant.
const L = require('./lib');
const { V, r1, clone } = L;
const { makeFamily, BALL_SHIFT } = require('./families/lunge');
const X = require('./families/b5-extra');
const BB = require('./families/barbell');
const EQ = require('./families/equip');
const S5 = require('./families/b5-bbsquat');
const M8 = require('./families/b8-15');
const ID = 'barbell-overhead-lunge';
const meta = M8.derive({
  id: ID, base: 'barbell-front-rack-lunge', name: 'Barbell Overhead Lunge', url: M8.gv(11690, ID),
  aliases: ['Overhead barbell lunge', 'Barbell overhead forward lunge', 'Snatch-grip overhead lunge'], difficulty: 'Advanced',
  secondaryBodyParts: ['Shoulders (overhead stability)', 'Core', 'Calves'],
  cues: ['Press or snatch the bar overhead: wide grip, elbows locked, bar over the shoulders, ribs down. Stand tall, feet hip width.', 'Take a long step forward and land heel first; the bar stays stacked over the shoulders.', 'Breathe in and lower the back knee toward the floor; trunk tall, arms vertical and locked.', 'Breathe out and push off the front foot to step back to standing.', 'Stand tall with the bar locked overhead; switch legs on the next rep.'],
  mistakes: [['Bar drifting forward as you lower', 'Keep the trunk upright and push up into the bar; bar over the back of the neck.'], ['Elbows softening', 'Lock the elbows and keep the shoulders shrugged up into the bar.'], ['Short step so the front heel lifts', 'Step long enough that the front shin stays near vertical.'], ['Arching the low back', 'Ribs down, glutes tight, brace before each step.']],
  kin: { 'Front rack': { measure: 'Overhead bar', norm: 'Bar locked out overhead, straight above the shoulders, wide grip; the overhead load demands an upright trunk (clinical opinion; Aspe 2014 for overhead squat demands)', sources: ['aspe2014'] }, 'Trunk inclination': { norm: 'Upright: the overhead bar needs a vertical trunk (clinical opinion); more lean shifts work to the hip extensors (Farrokhi 2008)' } },
  muscles: { stabilizer: ['glute_med_r', 'glute_med_l', 'core', 'obliques_r', 'obliques_l', 'spinal_extensors_r', 'spinal_extensors_l', 'ant_deltoid_r', 'ant_deltoid_l', 'lat_deltoid_r', 'lat_deltoid_l', 'triceps_r', 'triceps_l', 'upper_traps_r', 'upper_traps_l', 'serratus_r', 'serratus_l'] },
  act: { obliques_r: [0.12, 0.3], obliques_l: [0.12, 0.3], lat_deltoid_r: [0.25, 0.4], lat_deltoid_l: [0.25, 0.4], triceps_r: [0.2, 0.35], triceps_l: [0.2, 0.35], upper_traps_r: [0.3, 0.45], upper_traps_l: [0.3, 0.45], serratus_r: [0.2, 0.35], serratus_l: [0.2, 0.35], ant_deltoid_r: [0.25, 0.4], ant_deltoid_l: [0.25, 0.4] }, actRef: 'quads_r',
  safety: { cautions: ['Take the bar overhead from a rack (press or jerk it up); learn the lunge with a dowel first.', 'Know how to bail: push the bar forward and step back out from under it.', 'Shoulder pain overhead or limited overhead mobility: use a dumbbell overhead lunge or front rack lunge.', 'Stop if sharp pain, numbness, tingling or giving-way occurs.', 'Muscle glow colours and activation curves are illustrative, not measured EMG.'], regressions: ['Dowel overhead lunge.', 'Single-dumbbell overhead lunge.'], progressions: ['Heavier bar.', 'Overhead walking lunge.'] },
  replace: [[/front rack/gi, 'overhead position']],
});
meta.exercise.kinematics.forEach((k) => { if (k.measure === 'Front rack') k.measure = 'Overhead bar'; });

const F = makeFamily({ toe: 6, half: 9 });
const STEP = 80, BACK = r1(BALL_SHIFT); // right ankle lands 80 cm ahead; the left rolls onto its ball (ankle moves 7.8 cm forward)
const PT = +(process.env.PT ?? -9), PB = +(process.env.PB ?? -6); // trunk pitch at the top / bottom: more upright than the bodyweight lunge
const S = F.split('r', STEP, BACK, { backKneeY: 14, pitchTop: PT, pitchBottom: PB });
const stand = F.stand({ r: { c: 'flat', x: 0 }, l: { c: 'flat', x: 0 } }, { knee: 4 });
const GW = +(process.env.GW ?? 90);
// bar straight above the shoulder joints (world x of the shoulder midpoint), locked arms, shoulder blades shrugged up
// (b5-bbsquat overheadBar, with the bar centred on the body's midline: the single-leg stance poses shift the body sideways
// and the left arm mirrors the right, so a bar fixed at z = 0 would pull the hands apart)
const OH = { st: { worst: 0, elbow: [999, 0] } }, FLEX = 3, SC = { protract: 4, elevate: +(process.env.SCE ?? 24) };
const arms = (p) => {
  p.ch.sc_r = clone(SC); p.ch.sc_l = clone(SC);
  const W = L.fk(p), S = W.shoulder_r.p, zm = (W.shoulder_r.p[2] + W.shoulder_l.p[2]) / 2, Rg = BB.reachG(p, FLEX), x = (W.shoulder_r.p[0] + W.shoulder_l.p[0]) / 2 + +(process.env.BDX ?? -1);
  const dy = Math.sqrt(Math.max(1, Rg * Rg - (x - S[0]) ** 2 - (zm + GW / 2 - S[2]) ** 2));
  const c = [x, S[1] + dy, zm], grips = EQ.barGrips(c, BB.AX, GW);
  const q = BB.armsOnBar(p, grips.r, { palm: [0, 1, 0], thumb: [0, 0, -1], dirW: 1.2, guesses: [[30, 160, 0, 5, 0], [10, 150, -40, 5, 60], [50, 170, 30, 5, -40], [0, 140, 0, 5, 90]], extra: [(Wx, qq) => [(qq.ch.elbow_r.flex - FLEX) * 0.3]] });
  OH.st.worst = Math.max(OH.st.worst, BB.gripErr(L.fk(q), grips)); OH.st.elbow = [Math.min(OH.st.elbow[0], q.ch.elbow_r.flex), Math.max(OH.st.elbow[1], q.ch.elbow_r.flex)]; delete q.__cost;
  return q;
};
const P = (s) => F.pose(Object.assign(clone(s), { arms }));
// single-leg stance on the left (flat) while the right swings
const onLeft = (rf, x, knee, pitch = -3, z = -1.5) => F.rootY({ root: [x, 85, z], pitch, spine: { l5: -1, t12: 0, t6: 0 }, feet: { l: { c: 'flat', x: 0 }, r: rf } }, knee, 'l');
const mixRoot = (a, b, f, feet) => ({ root: a.root.map((v, i) => r1(v + (b.root[i] - v) * f)), pitch: r1(a.pitch + (b.pitch - a.pitch) * f), spine: a.spine, feet });
const withFeet = (s, feet, dx = 0) => Object.assign(clone(s), { root: [r1(s.root[0] + dx), s.root[1], s.root[2]], feet });
const SP = {
  reach: onLeft({ c: 'flat', x: 52, lift: 5, w: 0 }, 16, 14, -5),
  heel: withFeet(S.top, { r: { c: 'flat', x: STEP, lift: 0.6, w: 0 }, l: { c: 'ball', x: BACK } }, -3),
  unload: withFeet(S.top, { r: { c: 'flat', x: STEP - 2, lift: 2, w: 0 }, l: { c: 'ball', x: BACK } }, -6),
  rollDown: onLeft({ c: 'flat', x: 62, lift: 5, w: 0 }, 28, 22, -6),
};
const roll = (a, b, f, pitch, rx, rlift) => P(mixRoot(a, b, f, { l: { c: 'roll', pitch, ballX: F.BALL_X }, r: { c: 'flat', x: rx, lift: rlift, w: 0 } }));
const poses = {
  stand: P(stand),
  lift: P(onLeft({ c: 'flat', x: 10, lift: 6, w: 0 }, 2, 8)),
  reach: P(SP.reach),
  up16: roll(SP.reach, SP.heel, 0.25, 16, 59, 3.8), up32: roll(SP.reach, SP.heel, 0.5, 32, 66, 2.7), up48: roll(SP.reach, SP.heel, 0.75, 48, 73, 1.6),
  heel: P(SP.heel),
  top: P(S.top), d33: P(S.at(0.33)), d66: P(S.at(0.66)), bottom: P(S.bottom), settle: P(S.at(0.99)), r50: P(S.at(0.5)),
  unload: P(SP.unload),
  dn48: roll(SP.unload, SP.rollDown, 0.25, 48, 74, 2.8), dn32: roll(SP.unload, SP.rollDown, 0.5, 32, 70, 3.5), dn16: roll(SP.unload, SP.rollDown, 0.75, 16, 66, 4.3),
  rollDown: P(SP.rollDown),
  swingBack: P(onLeft({ c: 'flat', x: 36, lift: 7, w: 0 }, 6, 12, -5)),
  preLand: P(onLeft({ c: 'flat', x: 0, lift: 0.8, w: 0 }, 1, 6)),
  land: P(stand),
};
const keyframes = [{ t: 0, pose: 'stand' }, { t: 0.8, pose: 'stand' }, { t: 1.0, pose: 'lift' }, { t: 1.2, pose: 'reach' }, { t: 1.265, pose: 'up16' }, { t: 1.33, pose: 'up32' }, { t: 1.395, pose: 'up48' }, { t: 1.46, pose: 'heel' }, { t: 1.6, pose: 'top' },
  { t: 1.95, pose: 'd33' }, { t: 2.3, pose: 'd66' }, { t: 2.6, pose: 'bottom' }, { t: 2.75, pose: 'settle' }, { t: 2.9, pose: 'bottom' }, { t: 3.3, pose: 'r50' }, { t: 3.65, pose: 'top' },
  { t: 3.8, pose: 'unload' }, { t: 3.85, pose: 'dn48' }, { t: 3.9, pose: 'dn32' }, { t: 3.95, pose: 'dn16' }, { t: 4.0, pose: 'rollDown' }, { t: 4.15, pose: 'swingBack' }, { t: 4.35, pose: 'preLand' }, { t: 4.5, pose: 'land' }, { t: 6.0, pose: 'stand' }];
const ex = { schemaVersion: '1.0.0', rig: { ref: L.rigDef.rigId }, exercise: clone(meta.exercise), camera: meta.camera, props: [BB.barbellProp()], contacts: F.contacts,
  timeline: meta.timeline, poses, keyframes, activation: meta.activation, guides: meta.guides, checks: meta.checks };

// whole-loop checks: the bar rests on the front delts (skipped for the clearance sweep, then measured on its own), clear of
// the head, chest and legs; grip width constant; plates off the floor; feet planted while weighted
const sw = BB.sweep(ex, { skip: /^(hand|thumb|forearm)_/, probe: M8.headProbe }, 700);
const rest = 0;
const lim = X.limits(poses), rep = F.report(ex), Wb = F.fk(poses.bottom), Ws = F.fk(poses.stand);
const kin = ex.exercise.kinematics, set = (p, f, v) => { const k = kin.find((x) => x.measure.startsWith(p)); if (!k) throw new Error(p); k[f] = v; };
set('Step length', 'setup', 'Feet together (hip width)'); set('Step length', 'peak', `${STEP} cm forward (${r1(STEP - BACK)} cm between ankle centres once the back heel is up)`);
set('Front knee', 'setup', `≈${Math.round(F.kneeOf(Ws, 'r'))}° standing`); set('Front knee', 'peak', `≈${Math.round(F.kneeOf(Wb, 'r'))}°`);
set('Back knee', 'setup', '–'); set('Back knee', 'peak', `≈${Math.round(F.kneeOf(Wb, 'l'))}°, ${r1(Wb.knee_l.p[1])} cm above the floor (knee joint centre)`);
set('Trunk inclination', 'setup', `≈${Math.round(F.trunkLean(Ws))}°`); set('Trunk inclination', 'peak', `≈${Math.round(F.trunkLean(Wb))}°`);
set('Overhead bar', 'setup', `Locked out overhead (elbow ${r1(OH.st.elbow[0])}-${r1(OH.st.elbow[1])}°), ${GW} cm between the handle centres`);
set('Overhead bar', 'peak', `Unchanged: stacked over the shoulders (grip width ${sw.width.join('-')} cm), at least ${r1(sw.head)} cm from the head`);
set('Tempo', 'setup', 'Stand 0.8 s'); set('Tempo', 'peak', 'Step 0.8 s, 1.0 s down, 0.3 s pause, 0.75 s up, step back 0.85 s');
M8.fit(ex, 'kneeFlexion', 4);
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)}\n  sweep ${JSON.stringify(sw)} grip ${OH.st.worst.toFixed(2)} limits ${JSON.stringify(lim)} measure ${JSON.stringify(ex.checks.measure)}`);
const bad = [];
if (sw.widthRange > 1.0) bad.push('grip width varies');
if (sw.barFloor < 0 || sw.barBody < 0 || sw.head < 1 || rep.floor < -0.5) bad.push('bar or plates through the floor, the body or the head');
if (OH.st.worst > 0.6) bad.push(`grip error ${OH.st.worst}`);
if (rep.slide > 0.05) bad.push('planted foot slides');
if (lim.length) bad.push(`joint limits ${lim.slice(0, 4)}`);
if (bad.length) { console.error(`FAIL barbell-overhead-lunge: ${bad.join('; ')}`); process.exitCode = 1; }
