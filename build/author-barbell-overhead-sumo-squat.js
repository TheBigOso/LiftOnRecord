// Barbell Overhead Sumo Squat:
// the bar locked out overhead with a wide snatch grip, feet set wide (about twice
// shoulder width) with the toes turned well out; sit straight down between the heels with the trunk upright, knees pushed
// out over the toes, then stand while pressing up into the bar. Bilateral. Built from the barbell overhead squat author
// (overhead arms keep the bar over mid-foot) run with a wide sumo stance, more toe-out and a more upright trunk.
const L = require('./lib');
const G = require('./families/b8-42');

const meta = G.mkMeta('barbell-overhead-squat', {
  id: 'barbell-overhead-sumo-squat', name: 'Barbell Overhead Sumo Squat', url: '',
  aliases: ['Wide-stance overhead squat', 'Sumo overhead squat', 'Overhead plie squat with a barbell'],
  exercise: { bodyPart: 'Hips', secondaryBodyParts: ['Thighs', 'Shoulders', 'Core'], difficulty: 'Advanced' },
  labels: ['Stand wide, bar locked out overhead', 'Sit down between the heels', 'Bottom: thighs about parallel', 'Drive up, press into the bar', 'Stand, reset'],
  guideLabels: ['Bar stays over mid-foot', 'Knees track out over the toes'],
  cues: [
    'Press the bar overhead with a wide snatch grip, elbows locked, shoulder blades shrugged up. Feet about one and a half times shoulder width or wider, toes turned out about 30 degrees.',
    'Big breath, brace, and sit straight down between the heels, knees pushed out over the toes, chest tall, pushing up into the bar.',
    'Thighs about parallel or a little lower with the trunk upright, the arms locked and the bar over mid-foot; hold briefly.',
    'Drive the floor apart and stand while pressing the bar to the ceiling; breathe out past the hardest part.',
    'Stand tall with the bar locked out, breathe and brace for the next rep.',
  ],
  mistakes: [
    ['Knees caving in', 'Push the knees out in line with the toes; the wide stance needs the toes turned out.'],
    ['Bar drifting forward', 'Keep the chest up and push the head through the arms so the bar stays over mid-foot.'],
    ['Elbows bending', 'Lock the elbows and push up into the bar the whole rep; lighten the load.'],
    ['Stance too wide to stay upright', 'Bring the feet in until the knees can stay over the toes at depth.'],
    ['Heels or the inside of the feet lifting', 'Keep the whole foot down, weight over mid-foot.'],
  ],
  safety: { cautions: ['Learn it with a PVC pipe or an empty bar first; the load is limited by shoulder and trunk control.', 'If you lose the bar, push it away and step out of the way; practise this with a light bar and bumper plates.', 'Avoid with shoulder pain overhead or groin pain in the wide stance.', 'Stop if sharp pain, numbness, tingling or giving-way occurs.'], regressions: ['Sumo squat with a PVC pipe overhead.', 'Goblet sumo squat.', 'Overhead squat with a normal stance and a pipe.'], progressions: ['Heavier bar in small steps.', 'Pause at the bottom.', 'Overhead squat from a snatch.'] },
  addMuscles: { target: ['adductors_r', 'adductors_l'] },
});
// own copy of the overhead squat author's core (squat.js + b5-bbsquat overheadBar) with the sumo stance and the knees
// tracking just outside the foot axis (kneeOut 0.5 keeps the hip abduction inside the rig limit in the wide stance)
const F = require('./families/squat');
const H = require('./families/hips');
const ENV = (k, d) => +(process.env[k] ?? d);
const STANCE = ENV('ST', 27), TOE = ENV('TOE', 30), GW = 96, KB = ENV('KB', 100), PITCH = ENV('PB', -34), BACK = ENV('BK', -16);
const FOOT_X = -12, MID = FOOT_X + 6;
const OB = { gw: GW, x: () => MID, sc: { protract: 4, elevate: 24 }, flex: 3 }, ob = G.S5.overheadBar(OB);
// each solve seeds the next (depths are solved in order), so the arms stay on one branch from key to key
const arms = { st: ob.st, armsFn: (p, f) => { const q = ob.armsFn(p, f), a = q.ch.shoulder_r, w = q.ch.wrist_r; OB.guesses = [[a.plane, a.elev, a.axial, q.ch.elbow_r.flex, w.pron, w.flex, w.dev]]; return q; } };
const FS = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1];
const depths = {}; FS.forEach((f, i) => { depths[`d${i}`] = f; }); depths.bottom = 1;
const ease = (u) => u * u * (3 - 2 * u), inv = (y) => { let a = 0, b = 1; for (let k = 0; k < 40; k++) { const m = (a + b) / 2; if (ease(m) < y) a = m; else b = m; } return (a + b) / 2; };
const T0 = 0.8, T1 = 3.0, T2 = 3.4, T3 = 4.7, Dd = 6;
const keyframes = [{ t: 0, pose: 'd0' }];
FS.forEach((f, i) => keyframes.push({ t: +(T0 + (T1 - T0) * inv(f)).toFixed(3), pose: `d${i}` }));
keyframes.push({ t: 3.2, pose: 'bottomSettle' });
for (let i = FS.length - 1; i >= 0; i--) keyframes.push({ t: +(T2 + (T3 - T2) * inv(1 - FS[i])).toFixed(3), pose: `d${i}` });
keyframes.push({ t: Dd, pose: 'd0' });
const { ex, report: r, contacts, poses } = F.author({
  stance: STANCE, toe: TOE, kneeTop: 4, kneeBottom: KB, pitchBottom: PITCH, backBottom: BACK, footX: FOOT_X, kneeOut: ENV('KO', 0.5),
  spine: { l5: 4, t12: 0, t6: -4 }, arms: 'none', armsFn: arms.armsFn, lead: 1.5, settle: 0.3, topPose: 'd0', depths, keyframes,
}, meta);
ex.props = [G.BB.barbellProp()];

const Wt = L.fk(poses.d0, contacts), Wb = L.fk(poses.bottom, contacts), set = H.setKin(ex), bt = G.EQ.barAt(Wt, G.BB.GRIP);
set('Stance width', 'setup', `${2 * STANCE} cm between the ankle centres (≈${(2 * STANCE / F.SHOULDER_W).toFixed(1)}x the rig's ${Math.round(F.SHOULDER_W)} cm shoulder width), toes out ${TOE}°`); set('Stance width', 'peak', 'Unchanged (feet planted)');
set('Knee flexion', 'setup', G.deg(F.kneeOf(Wt, 'r'))); set('Knee flexion', 'peak', `${G.deg(r.knee[1])}, thighs about parallel`);
set('Hip flexion', 'setup', G.deg(r.hipTop)); set('Hip flexion', 'peak', `${G.deg(r.hipBottom)} (joint channel)`);
set('Trunk inclination', 'setup', G.deg(r.trunkTop)); set('Trunk inclination', 'peak', `${G.deg(r.trunkBottom)} forward of vertical`);
set('Bar position', 'setup', `Overhead on locked arms, ${GW} cm snatch grip (handle centres), ${L.r1(bt.c[1] - Wt.head_c1.p[1])} cm above the head-neck joint`);
set('Bar position', 'peak', 'Kept over mid-foot the whole rep');
set('Tempo', 'setup', 'Stand 0.8 s'); set('Tempo', 'peak', '2.2 s down, 0.4 s pause, 1.3 s up, 1.3 s reset');
ex.guides = (ex.guides || []).map((g) => (g.kind === 'jointAngle' ? Object.assign(g, { normBand: [90, 110] }) : g));
G.measureRange(ex, meta, { pad: 7 });
const rep = G.check(ex, { planted: ex.checks.plantedContacts });
G.barGate(ex, rep);
rep.grip = +arms.st.worst.toFixed(2); if (arms.st.worst > 0.5) rep.bad.push('hands off the bar');
G.finish(ex, rep, 'Barbell Overhead Sumo Squat');
