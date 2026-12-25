// Cross Arms Push up:
// a push-up with the arms crossed under the chest. High plank on the balls of the feet, body in one line; the
// right hand is planted just left of the midline and the left hand just right of it, the right hand a hand-length ahead
// of the left so the forearms cross in an X without touching. Lower the chest toward the hands with the elbows going out
// and back, then press up. The narrow, crossed base loads the triceps. Push-up legs and body line from b7-16 pushAny
// (palms and feet planted, root solved so the legs keep their length and the trunk stays in line). Bilateral; the hand
// in front is the right one (the player's mirror swaps it).
const B7 = require('./families/b7-16');
const { L, H } = B7;
const { V, r1 } = L;
const PS = require('./families/push');
const X = require('./families/b6-14');
const M = require('./families/b8-54');
const G6 = require('./families/b6-20');
const ID = 'cross-arms-push-up';
const meta = M.pushMeta({
  id: ID, name: 'Cross Arms Push up', url: '',
  aliases: ['Crossed-hands push-up', 'X-arm push-up', 'Crossed-wrist close push-up'], bodyPart: 'Upper Arms', secondary: ['Chest', 'Shoulders', 'Waist'], difficulty: 'Advanced',
  laterality: 'Bilateral (hands crossed, right hand in front)', camera: 'threeQuarter',
  muscles: { target: ['triceps*', 'pec*'], synergist: ['ant_deltoid*', 'serratus*'], stabilizer: ['core', 'obliques*', 'rhomboids_midtrap*', 'glute_max*', 'quads*'] },
  notes: { triceps: 'Main mover: a very narrow hand position shifts work toward the triceps (Kim 2016 compared hand widths).', pec: 'Presses the body up; the inner chest works hard with the hands together.', ant_deltoid: 'Flexes the shoulders in the press.', serratus: 'Holds the shoulder blades on the ribs.', core: 'Keeps the body in one line.', obliques: 'Resist the twist of the staggered hands.', rhomboids_midtrap: 'Control the shoulder blades as the body lowers.', glute_max: 'Keeps the hips from sagging.', quads: 'Keep the legs straight.' },
  breathing: ['Breathe in as you lower, out as you press up.', 'About 1.8 s down, short pause, about 1.1 s up'],
  rx: ['3', '5-10', '2-0-1-1', '2-3 times a week', 'More reps, then switch which hand is in front each set'],
  phases: [
    ['setup', 'Plank, arms crossed', 0, 0.8, 'natural', 0.35, 'High plank; cross the arms so the right hand is planted just left of the midline and the left hand just right of it, right hand a little ahead.'],
    ['lower', 'Lower', 0.8, 2.6, 'inhale', 0.85, 'Breathe in and lower the chest toward the hands as one piece, elbows going out and back.'],
    ['bottom', 'Bottom', 2.6, 2.9, 'hold', 1, 'Pause with the chest a hand-width above the hands; hips in line.'],
    ['press', 'Press up', 2.9, 4.0, 'exhale', 0.6, 'Breathe out and press back up to straight arms.'],
    ['reset', 'Top', 4.0, 5.0, 'natural', 0.35, 'Arms straight; repeat, and switch the front hand next set.'],
  ],
  mistakes: [['Forearms pressing on each other', 'Stagger the hands a hand-length so the forearms cross freely.'], ['Hips sagging or piking', 'Brace the abs and glutes; keep one line.'], ['Shoulders rolling forward at the bottom', 'Stop where the shoulders stay back and down.'], ['Bouncing out of the bottom', 'Pause, then press.']],
  safety: { cautions: ['Wrist or elbow pain: widen the hands or do a diamond push-up.'], regressions: ['Crossed-arm push-up on the knees.', 'Diamond push-up.'], progressions: ['Slower lowering.', 'Feet raised on a bench.'] },
  guides: [{ id: 'chestPath', kind: 'path', joint: 'neck_c7', from: 0.8, to: 2.6, label: 'Lower' }],
});
meta.exercise.kinematics[0] = { measure: 'Hand width', setup: '', peak: '', norm: 'Hands crossed under the chest (narrower than the classic close grip; narrow hands raise triceps demand, Kim 2016)', sources: ['kim2016'] };
const HX = 44, CZ = 3, STAG = 8, PALM = 2.6;
const F = B7.pushAny({ handY: 0, handZ: 12, ankleZ: 10, footTilt: -8, flarePole: [-1, 0.6, 0.7] });
const WR = [HX + STAG, PALM, -CZ], WL = [HX - STAG, PALM, CZ];
const mid = (W) => V.scale(V.add(W.shoulder_r.p, W.shoulder_l.p), 0.5);
const top = F.key(WR, WL, [(W) => [(mid(W)[0] - HX) * 1, (Math.max(V.len(V.sub(W.shoulder_r.p, WR)), V.len(V.sub(W.shoulder_l.p, WL))) - L.reach(12)) * 4]], { sc: { protract: 8, elevate: 0 }, neck: 3 });
const BOT = 13;
const keyAt = (u, seed) => {
  if (u < 0.5) { const c0 = PS.chestMinY(L.fk(top, F.contacts)), cy = c0 + (BOT - c0) * u; return F.key(WR, WL, [(W) => [(PS.chestMinY(W) - cy) * 4, Math.max(0, Math.max(V.len(V.sub(W.shoulder_r.p, WR)), V.len(V.sub(W.shoulder_l.p, WL))) - L.reach(12)) * 6]], { sc: { protract: r1(8 - 7 * u), elevate: 0 }, neck: r1(3 - 7 * u), seed: seed || top }); }
  if (u === 0) return top;
  const c0 = PS.chestMinY(L.fk(top, F.contacts)), cy = c0 + (BOT - c0) * u;
  return F.key(WR, WL, [(W) => [(PS.chestMinY(W) - cy) * 4]], { sc: { protract: r1(8 - 7 * u), elevate: 0 }, neck: r1(3 - 7 * u), seed: seed || top });
};
const ease = B7.G.ease, poses = { top }, keyframes = [{ t: 0, pose: 'top' }, { t: 0.8, pose: 'top' }];
const ND = 6, NU = 4; let prev = top;
for (let i = 1; i < ND; i++) { const n = `down${i}`; poses[n] = prev = keyAt(ease(i / ND), prev); keyframes.push({ t: +(0.8 + 1.8 * i / ND).toFixed(3), pose: n }); }
poses.bottom = keyAt(1, prev); keyframes.push({ t: 2.6, pose: 'bottom' }, { t: 2.9, pose: 'bottom' }); prev = poses.bottom;
for (let i = 1; i < NU; i++) { const n = `up${i}`; poses[n] = prev = keyAt(1 - ease(i / NU), prev); keyframes.push({ t: +(2.9 + 1.1 * i / NU).toFixed(3), pose: n }); }
keyframes.push({ t: 4.0, pose: 'top' }, { t: 5.0, pose: 'top' });
for (const p of Object.values(poses)) delete p.__cost;
B7.wrapAll(poses);
const ex = H.module_(meta, F.contacts, poses, keyframes);
let fa = 1e9, chest = 1e9;
const rep = H.loopReport(ex, { planted: ['arm_r', 'arm_l', 'leg_r', 'leg_l'], probe: (W) => { fa = Math.min(fa, G6.shapeGap(W, ['forearm_r', 'hand_r'], ['forearm_l', 'hand_l']).d); chest = Math.min(chest, PS.chestMinY(W)); } });
const Wt = L.fk(poses.top, F.contacts), Wb = L.fk(poses.bottom, F.contacts), m = (W) => L.R.measures(W), set = H.setKin(ex);
set('Hand width', 'setup', `Right wrist ${CZ} cm left of the midline and ${2 * STAG} cm ahead of the left; left wrist ${CZ} cm right of it`); set('Hand width', 'peak', 'Unchanged (planted)');
set('Elbow flexion', 'setup', `≈${Math.round(m(Wt).elbowR)}°`); set('Elbow flexion', 'peak', `≈${Math.round(m(Wb).elbowR)}° / ${Math.round(m(Wb).elbowL)}° at the bottom`);
set('Elbow tuck (upper arm from the trunk)', 'setup', 'Arms angled in to the crossed hands'); set('Elbow tuck (upper arm from the trunk)', 'peak', 'Elbows out and back');
set('Body line', 'setup', 'Straight, on the balls of the feet'); set('Body line', 'peak', 'Held');
set('Wrist extension', 'setup', 'Palms flat'); set('Wrist extension', 'peak', 'Palms flat');
set('Tempo', 'setup', 'Hold 0.8 s'); set('Tempo', 'peak', '1.8 s down, 0.3 s pause, 1.1 s up');
ex.checks.measure = B7.meas('trunkFlexion', Math.max(...Object.values(poses).map((p) => B7.G.trunkLean(L.fk(p, F.contacts)))));
console.log(`${ID}: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} forearmGap ${fa.toFixed(2)} chest ${chest.toFixed(1)} elbows ${Math.round(m(Wt).elbowR)}->${Math.round(m(Wb).elbowR)}/${Math.round(m(Wb).elbowL)} cost ${top.__cost}`);
if (rep.slide > 0.05 || rep.floor < -0.5) { console.error('FAIL: slide or floor'); process.exitCode = 1; }
if (fa < -0.3) { console.error('FAIL: forearms through each other'); process.exitCode = 1; }
const lim = require('./families/core-a').scan(ex).limits; if (lim.length) { console.error('FAIL limits', lim.slice(0, 4)); process.exitCode = 1; }
