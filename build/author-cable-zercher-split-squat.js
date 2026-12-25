// Cable Zercher Split Squat: facing a low
// pulley, a straight cable bar cradled in the crooks of the elbows (Zercher hold: elbows bent and forward-low, hands
// clasped in front of the chest, trunk tall). Long split stance, right foot forward and flat, left heel up on the ball of
// the foot. The pelvis drops straight down until the front knee is about 90 degrees and the back knee is just above the
// floor, then rises; both feet planted. The bar is a body-mounted cable bar between the two elbow joints (attach elbow_r
// with elbow_l, lifted into the crook by the attach offset, as in author-cable-zercher-squat.js), the cable running down
// to the low pulley in front. Legs from author-split-squat.js (lunge family); arms from b6-07 zercherArms. Authored right
// leg forward (the player mirrors).
const L = require('./lib');
const { V, r1, clone } = L;
const { makeFamily } = require('./families/lunge');
const meta = require('./meta/cable-zercher-split-squat.json');
const EQ = require('./families/equip');
const G = require('./families/b6-07');
const H = require('./families/hips');

const F = makeFamily({ toe: 6, half: 9 });
const FRONT = 38, BACK = -42;   // ankle centres 80 cm apart (about 0.9x the rig's leg length; Song 2023 suggests about one leg length)
const base = (pitch) => ({ root: [5, 80, 0], pitch, spine: { l5: -2, t12: 0, t6: 0 }, feet: { r: { c: 'flat', x: FRONT }, l: { c: 'ball', x: BACK } } });
// top: soft front knee (about 22 degrees), back knee about 33 degrees (reachable with both feet planted), keeps the back hip inside its extension range
const top = F.solveRoot(base(-14), { knee: 22, side: 'r', paths: ['root.0', 'root.1'], extra: [(W) => [(F.kneeOf(W, 'l') - 33) * 0.5]] });
// bottom: front knee 92 degrees, back knee 13 cm above the floor
const bot = F.solveRoot(base(-12), { knee: 92, side: 'r', paths: ['root.0', 'root.1'], extra: [(W) => [(W.knee_l.p[1] - 13) * 0.5]] });
const zArms = (p) => { const Sz = L.fk(p).shoulder_r.p[2]; const q = G.zercherArms(p, { at: [27, 2, 2.6 - Sz], elbow: [16, -20, -1], palm: [-0.7, 0.3, -0.65], wPalm: 0.5, wWrist: 0.5 }); delete q.__armCost; return q; };
const at = (f) => { const s = clone(top); s.root = top.root.map((v, i) => r1(v + (bot.root[i] - v) * f)); s.pitch = r1(top.pitch + (bot.pitch - top.pitch) * f); s.arms = F.handsOnHips; return zArms(F.pose(s)); };
const poses = { top: at(0), d25: at(0.25), d50: at(0.5), d75: at(0.75), bottom: at(1), r50: at(0.5) };
poses.settle = at(0.99);
const keyframes = [{ t: 0, pose: 'top' }, { t: 0.8, pose: 'top' }, { t: 1.25, pose: 'd25' }, { t: 1.7, pose: 'd50' }, { t: 2.15, pose: 'd75' }, { t: 2.6, pose: 'bottom' },
  { t: 2.75, pose: 'settle' }, { t: 2.9, pose: 'bottom' }, { t: 3.45, pose: 'r50' }, { t: 4.0, pose: 'top' }, { t: 5.0, pose: 'top' }];
const ex = { schemaVersion: '1.0.0', rig: { ref: L.rigDef.rigId }, exercise: clone(meta.exercise), camera: meta.camera, props: meta.props, contacts: F.contacts,
  timeline: meta.timeline, poses, keyframes, activation: meta.activation, guides: meta.guides, checks: meta.checks };
const rep = F.report(ex), Wt = F.fk(poses.top), Wb = F.fk(poses.bottom);
const kin = ex.exercise.kinematics, set = (p, f, v) => { const k = kin.find((x) => x.measure.startsWith(p)); if (k) k[f] = v; };
set('Step length', 'setup', `${FRONT - BACK} cm between ankle centres, feet 18 cm apart sideways`); set('Step length', 'peak', 'Unchanged');
set('Front knee', 'setup', `≈${Math.round(F.kneeOf(Wt, 'r'))}°`); set('Front knee', 'peak', `≈${Math.round(F.kneeOf(Wb, 'r'))}°`);
set('Back knee', 'setup', `≈${Math.round(F.kneeOf(Wt, 'l'))}°`); set('Back knee', 'peak', `≈${Math.round(F.kneeOf(Wb, 'l'))}°, ${r1(Wb.knee_l.p[1])} cm above the floor (knee joint centre)`);
set('Trunk inclination', 'setup', `≈${Math.round(F.trunkLean(Wt))}°`); set('Trunk inclination', 'peak', `≈${Math.round(F.trunkLean(Wb))}°`);
// the bar in the elbow crooks and the cable to the low pulley in front
const OFF = [2, 4.5, 0], BAR = 60, barC = (W) => V.add(V.scale(V.add(W.elbow_r.p, W.elbow_l.p), 0.5), OFF);
const ANCHOR = [r1(barC(Wt)[0] + 120), 12, 0];
ex.props = [EQ.cableTower(ANCHOR), { id: 'bar', kind: 'cable', attachment: 'bar', size: [BAR, 3, 3], anchor: ANCHOR, attach: { joint: 'elbow_r', with: 'elbow_l', offset: OFF } }];
let barClr = { d: 1e9 }, line = { d: 1e9 }, gap = [1e9, -1e9];
H.loopReport(ex, { probe: (W, pz, t) => {
  const c = barC(W), ax = V.norm(V.sub(W.elbow_r.p, W.elbow_l.p)), a = V.add(c, V.scale(ax, BAR / 2)), b = V.sub(c, V.scale(ax, BAR / 2));
  const bc = EQ.segmentClear(W, a, b, 1.5, { skip: /^(hand|thumb|forearm|upperarm|biceps|triceps|elbow|deltoid)_/ }); if (bc.d < barClr.d) barClr = { d: +bc.d.toFixed(2), id: bc.id, t: +t.toFixed(2) };
  const lc = EQ.lineClear(W, ANCHOR, c, 0.5, { skip: /^(hand|thumb|forearm|upperarm|biceps|triceps)_/ }); if (lc.d < line.d) line = { d: +lc.d.toFixed(2), id: lc.id, t: +t.toFixed(2) };
  const w = EQ.barAt(W).width; gap = [Math.min(gap[0], w), Math.max(gap[1], w)];
} });
require('./families/eq-cable').limits(poses);
if (barClr.d < -0.5) { console.error(`FAIL: bar into the body ${JSON.stringify(barClr)}`); process.exitCode = 1; }
if (line.d < 0.5) { console.error(`FAIL: cable into the body ${JSON.stringify(line)}`); process.exitCode = 1; }
if (gap[1] - gap[0] > 1.5) { console.error(`FAIL: clasped hands drift ${gap.map(r1)}`); process.exitCode = 1; }
set('Zercher hold', 'setup', `Bar in the elbow crooks, elbows bent ≈${Math.round(G.elbowAng(Wt))}°, hands clasped in front of the chest`); set('Zercher hold', 'peak', `Unchanged; bar ≥${barClr.d} cm off the trunk and thighs, cable ≥${line.d} cm off the legs`);
set('Tempo', 'setup', 'Hold 0.8 s'); set('Tempo', 'peak', '1.8 s down, 0.3 s pause, 1.1 s up, 1.0 s reset');

console.log(`Cable Zercher Split Squat: bar ${JSON.stringify(barClr)} line ${JSON.stringify(line)} hands ${gap.map(r1)} top ${JSON.stringify(top.root)} bottom ${JSON.stringify(bot.root)} wrote ${L.write(ex)}\n  ${JSON.stringify(rep)}`);
if (rep.slide > 0.05) { console.error('FAIL: planted foot slides'); process.exitCode = 1; }
