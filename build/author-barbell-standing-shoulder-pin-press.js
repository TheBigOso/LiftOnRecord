// Barbell Standing Shoulder Pin Press:
// standing inside a power rack, the bar resting on the safety pins set at
// about shoulder (chin) height. Grip the bar just outside the shoulders, elbows under it, brace, and press it from a dead
// stop straight up past the face to locked arms over the shoulders; lower it back onto the pins under control, let it
// settle, and press again. Bilateral. Built on the b3-shoulders standing base with both hands solved onto the bar along a
// press path (build/families/b8-42.js barPress: barbell.js armsOnBar, constant grip width); power rack with the safeties at
// the bar's start height (equip.js rack safetyY).
const L = require('./lib');
const { V, r1 } = L;
const G = require('./families/b8-42');
const H = require('./families/hips');
const B5 = require('./families/b5-bbpress');

const meta = G.mkMeta('standing-dumbbell-overhead-press', {
  id: 'barbell-standing-shoulder-pin-press', name: 'Barbell Standing Shoulder Pin Press', url: '',
  aliases: ['Standing pin press (overhead)', 'Overhead press from pins', 'Dead-stop barbell overhead press', 'Rack pin overhead press'],
  exercise: { equipment: ['Barbell', 'Power rack with safety pins'], difficulty: 'Intermediate', mechanics: 'Compound (press)',
    muscles: { target: ['ant_deltoid_r', 'ant_deltoid_l', 'lat_deltoid_r', 'lat_deltoid_l', 'triceps_r', 'triceps_l'], synergist: ['upper_traps_r', 'upper_traps_l', 'serratus_r', 'serratus_l', 'pec_r', 'pec_l'], stabilizer: ['post_deltoid_r', 'post_deltoid_l', 'infraspinatus_r', 'infraspinatus_l', 'core', 'spinal_extensors_r', 'spinal_extensors_l', 'glute_max_r', 'glute_max_l'] } },
  labels: ['Bar on the pins at shoulder height', 'Press from a dead stop', 'Arms locked overhead', 'Lower to the pins', 'Settle on the pins'],
  guideLabels: ['Bar presses straight up past the face', 'Elbows bent under the bar at the start'],
  cues: [
    'Set the safety pins at about shoulder height and stand under the bar, feet hip width; grip it just outside the shoulders, elbows under the bar, glutes and trunk braced.',
    'Breathe in, brace, and press the bar off the pins from a dead stop; move the head back a little to let it pass the chin, then push the head through as it passes the forehead.',
    'Arms locked out with the bar over the shoulders and mid-foot, ribs down.',
    'Lower the bar under control back onto the pins.',
    'Let the bar settle on the pins without bouncing, re-brace, and press again.',
  ],
  mistakes: [
    ['Bouncing off the pins', 'Let the bar come to a full stop before each press.'],
    ['Leaning back to press', 'Squeeze the glutes and keep the ribs down.'],
    ['Pins set too low', 'Set them at shoulder or chin height so the press starts with the elbows under the bar.'],
    ['Bar drifting forward at the top', 'Finish with the bar over the shoulders and mid-foot, head through the arms.'],
    ['Wrists bent far back', 'Stack the bar over the forearms in the heel of the palm.'],
  ],
  safety: { cautions: ['Set the safety pins securely at the same height on both sides and check that the bar sits level.', 'Shoulder pain overhead: shorten the range or use a neutral-grip dumbbell press (clinical opinion).', 'Avoid with acute low back pain made worse by overhead pressing.', 'Stop if sharp pain, numbness or tingling occurs.'], regressions: ['Seated dumbbell shoulder press.', 'Landmine press.'], progressions: ['Heavier bar in small steps.', 'Lower the pins for a longer press.', 'Standing barbell military press from the rack.'] },
  // a front 3/4 view between the rack's uprights (the default 50-degree view puts a front upright across the body)
  camera: { default: 'threeQuarter', presets: { threeQuarter: { yaw: 70, pitch: 8, label: '3/4' }, front: { yaw: 90, pitch: 8, label: 'Front' }, side: { yaw: 0, pitch: 6, label: 'Side' }, back: { yaw: -110, pitch: 14, label: 'Back' }, top: { yaw: 70, pitch: 70, label: 'Top' } } },
  kinematics: [
    { measure: 'Grip width', setup: '', peak: '', norm: 'Hands just outside the shoulders (common coaching)', sources: [] },
    { measure: 'Elbow flexion', setup: '', peak: '', norm: 'Elbows under the bar at the start, locked at the top (common coaching)', sources: [] },
    { measure: 'Bar path', setup: '', peak: '', norm: 'Straight up past the face, ending over the shoulders and mid-foot (common coaching)', sources: [] },
    { measure: 'Trunk', setup: '', peak: '', norm: 'Upright, glutes and trunk braced, no lean back (common coaching)', sources: [] },
    { measure: 'Tempo', setup: '', peak: '', norm: 'Dead stop on the pins, about 1 s up and 1.5 s down (clinical opinion)', sources: [] },
  ],
});
G.retime(meta, [0.8, 2.0, 2.4, 3.9, 4.6]);
const GW = 60, X0 = +(process.env.X0 ?? 18), Y0 = +(process.env.Y0 ?? 3);
const P = G.barPress({ GW, front: true, topDX: -1, topFlex: 6, bottom: (W) => [W.shoulder_r.p[0] + X0, W.shoulder_r.p[1] + Y0, 0] });
const N = P.keys.length - 1, poses = {}, keyframes = [];
P.keys.forEach((k, i) => { poses[`k${i}`] = k.pose; });
const ph = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p]));
keyframes.push({ t: 0, pose: 'k0' }, { t: ph.setup.end, pose: 'k0' });
for (let i = 1; i <= N; i++) keyframes.push({ t: +(ph.press.start + (ph.press.end - ph.press.start) * (i / N)).toFixed(3), pose: `k${i}` });
keyframes.push({ t: ph.top.end, pose: `k${N}` });
for (let i = N - 1; i >= 0; i--) keyframes.push({ t: +(ph.lower.start + (ph.lower.end - ph.lower.start) * ((N - i) / N)).toFixed(3), pose: `k${i}` });
keyframes.push({ t: meta.timeline.duration, pose: 'k0' });
const ex = H.module_(meta, P.base.contacts, poses, keyframes);
const added = G.refineBar(ex, { GW });
// power rack: the lifter stands inside; the bar's shaft rests on the safety pins at the bottom
const pinTop = r1(P.cb[1] - G.EQ.BAR.shaftR), safetyY = r1(pinTop - 2);
ex.props = [G.BB.barbellProp(), G.EQ.rack({ x: r1(P.cb[0] - 8), depth: 70, width: 120, height: 220, hookY: Math.round(P.cb[1] - 10), safetyY, id: 'power_rack' }).prop];
const Wb = L.fk(poses.k0, ex.contacts), Wt = L.fk(poses[`k${N}`], ex.contacts), set = H.setKin(ex), BB = G.BB;
set('Grip width', 'setup', `${GW} cm between the handle centres, overhand`); set('Grip width', 'peak', 'Constant');
set('Elbow flexion', 'setup', `${G.deg(BB.elbowOf(Wb, 'r'))} with the bar on the pins`); set('Elbow flexion', 'peak', `${G.deg(BB.elbowOf(Wt, 'r'))} (locked out)`);
set('Bar path', 'setup', `On the pins ${r1(P.cb[1])} cm high, ${r1(P.cb[0] - P.S[0])} cm in front of the shoulder joints`); set('Bar path', 'peak', `Over the shoulders, ${r1(P.ct[1] - P.S[1])} cm above them; at least ${r1(P.st.head)} cm from the head on the way up`);
set('Trunk', 'setup', `Upright, knees ${G.deg(H.kneeOf(Wb, 'r'))}`); set('Trunk', 'peak', 'Unchanged');
set('Tempo', 'setup', 'Dead stop on the pins 0.8 s'); set('Tempo', 'peak', '1.2 s up, 0.4 s lockout, 1.5 s down, 0.7 s settle');
G.measureRange(ex, meta, { name: 'trunkFlexion', min: 0, max: 10 });
const rep = G.check(ex, { planted: ['leg_r', 'leg_l'] });
G.barGate(ex, rep);
rep.press = { added, worst: +P.st.worst.toFixed(2), head: r1(P.st.head), cb: P.cb.map(r1), ct: P.ct.map(r1) };
if (P.st.worst > 0.6) rep.bad.push('hands off the bar');
if (P.st.head < 1.2) rep.bad.push('bar too close to the head');
G.finish(ex, rep, 'Barbell Standing Shoulder Pin Press');
