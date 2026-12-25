// Standing Behind Neck Press:
// standing tall with a barbell held overhead on locked arms, grip wider than the
// shoulders. Lower the bar behind the head under control to about the base of the skull / top of the traps, elbows under
// the bar and pointing out to the sides, then press it straight back up to lockout over the shoulders. Bilateral. Built on
// the b3-shoulders standing base with both hands solved onto the bar along a straight path behind the head
// (build/families/b8-42.js barPress, barbell.js armsOnBar, constant grip width; midpoint keys added where needed).
const L = require('./lib');
const { V, Q, r1 } = L;
const G = require('./families/b8-42');
const H = require('./families/hips');

const meta = G.mkMeta('smith-behind-neck-press', {
  id: 'standing-behind-neck-press', name: 'Standing Behind Neck Press', url: '',
  aliases: ['Standing barbell behind-the-neck press', 'Barbell press behind the neck (standing)', 'Behind-the-head barbell press'],
  exercise: { equipment: ['Barbell', 'Squat rack (to unrack the bar)'], difficulty: 'Advanced', mechanics: 'Compound (press)',
    muscles: { target: ['ant_deltoid_r', 'ant_deltoid_l', 'lat_deltoid_r', 'lat_deltoid_l'], synergist: ['triceps_r', 'triceps_l', 'upper_traps_r', 'upper_traps_l', 'serratus_r', 'serratus_l'], stabilizer: ['post_deltoid_r', 'post_deltoid_l', 'infraspinatus_r', 'infraspinatus_l', 'core', 'spinal_extensors_r', 'spinal_extensors_l', 'glute_max_r', 'glute_max_l'] } },
  labels: ['Bar locked out overhead', 'Lower behind the head', 'Bottom: top of the traps', 'Press up', 'Lockout'],
  guideLabels: ['Bar travels straight up and down behind the head', 'Elbows about 90 degrees at the bottom'],
  cues: [
    'Unrack the bar from behind the neck, or press it overhead; stand tall, feet hip width, hands wider than the shoulders, arms locked, glutes and trunk braced.',
    'Breathe in and lower the bar behind the head under control, elbows pointing out to the sides and staying under the bar; the head stays neutral.',
    'Stop at about the base of the skull or the top of the traps, or higher if the shoulders feel tight.',
    'Breathe out and press straight up to locked arms over the shoulders.',
    'Hold the lockout briefly, ribs down; repeat.',
  ],
  mistakes: [
    ['Pushing the head forward to make room', 'Keep the head neutral; shorten the range instead.'],
    ['Lowering too deep', 'Stop at the top of the traps or higher; never force the range.'],
    ['Grip too narrow', 'Hands wider than the shoulders so the forearms stay vertical at the bottom.'],
    ['Leaning back', 'Squeeze the glutes and keep the ribs down.'],
    ['Bar hitting the head or neck', 'Lower slowly and keep the bar path straight behind the head.'],
  ],
  safety: { cautions: ['Only for people with full, pain-free shoulder external rotation; the position stresses the front of the shoulder (clinical opinion).', 'Use light loads and a slow lowering; avoid with a history of shoulder instability or impingement.', 'Unrack and rerack in a squat rack with the safeties set.', 'Stop if sharp pain, numbness or tingling occurs.'], modify: ['Shoulder discomfort: press in front of the head instead.'], regressions: ['Standing barbell press in front of the head.', 'Seated dumbbell shoulder press.'], progressions: ['Heavier bar in small steps.', 'Push press behind the neck.'] },
  kinematics: [
    { measure: 'Grip width', setup: '', peak: '', norm: 'Wider than the shoulders so the forearms stay vertical (common coaching)', sources: [] },
    { measure: 'Shoulder elevation (humerus)', setup: '', peak: '', norm: 'About level upper arms at the bottom (common coaching)', sources: [] },
    { measure: 'Elbow flexion', setup: '', peak: '', norm: 'About 90 degrees at the bottom (common coaching)', sources: [] },
    { measure: 'Bar path', setup: '', peak: '', norm: 'Straight up and down behind the head (common coaching)', sources: [] },
    { measure: 'Tempo', setup: '', peak: '', norm: 'Controlled, about 2 s down and 1-1.5 s up (clinical opinion)', sources: [] },
  ],
});
G.retime(meta, [0.8, 2.6, 2.9, 4.1, 4.8]);
const GW = 80, BX = +(process.env.BX ?? -6), BY = +(process.env.BY ?? 19);
// bottom: behind the neck just above the traps (spine_t6 frame: a little higher than the high-bar squat position)
const P = G.barPress({ GW, front: false, topDX: -3, topFlex: 6, elbowFwd: 0, n: 12, bottom: (W) => { const c = V.add(W.spine_t6.p, Q.rot(W.spine_t6.q, [BX, BY, 0])); c[2] = 0; return c; } });
const N = P.keys.length - 1, poses = {}, keyframes = [];
P.keys.forEach((k, i) => { poses[`k${i}`] = k.pose; });
const ph = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p]));
keyframes.push({ t: 0, pose: `k${N}` }, { t: ph.setup.end, pose: `k${N}` });
for (let i = N - 1; i >= 0; i--) keyframes.push({ t: +(ph.lower.start + (ph.lower.end - ph.lower.start) * ((N - i) / N)).toFixed(3), pose: `k${i}` });
keyframes.push({ t: ph.bottom.end, pose: 'k0' });
for (let i = 1; i <= N; i++) keyframes.push({ t: +(ph.press.start + (ph.press.end - ph.press.start) * (i / N)).toFixed(3), pose: `k${i}` });
keyframes.push({ t: meta.timeline.duration, pose: `k${N}` });
const ex = H.module_(meta, P.base.contacts, poses, keyframes);
const added = G.refineBar(ex, { GW });
ex.props = [G.BB.barbellProp()];
const Wb = L.fk(poses.k0, ex.contacts), Wt = L.fk(poses[`k${N}`], ex.contacts), set = H.setKin(ex), BB = G.BB;
const hum = (W) => V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), V.sub(W.pelvis.p, W.neck_c7.p));
set('Grip width', 'setup', `${GW} cm between the handle centres, overhand`); set('Grip width', 'peak', 'Constant');
set('Shoulder elevation', 'setup', `${G.deg(hum(Wt))} (arms overhead)`); set('Shoulder elevation', 'peak', `${G.deg(hum(Wb))} at the bottom`);
set('Elbow flexion', 'setup', `${G.deg(BB.elbowOf(Wt, 'r'))} (locked out)`); set('Elbow flexion', 'peak', `${G.deg(BB.elbowOf(Wb, 'r'))} at the bottom`);
set('Bar path', 'setup', `Over the shoulders, ${r1(P.ct[1] - P.S[1])} cm above them`); set('Bar path', 'peak', `Behind the head at the top of the traps, ${r1(P.S[0] - P.cb[0])} cm behind the shoulder joints; at least ${r1(P.st.head)} cm from the head`);
set('Tempo', 'setup', 'Lockout 0.8 s'); set('Tempo', 'peak', '1.8 s down, 0.3 s pause, 1.2 s up, 0.7 s lockout');
G.measureRange(ex, meta, { name: 'trunkFlexion', min: 0, max: 10 });
const rep = G.check(ex, { planted: ['leg_r', 'leg_l'] });
G.barGate(ex, rep, { skip: /^(hand|thumb|forearm)_|^traps_/ });
rep.press = { added, worst: +P.st.worst.toFixed(2), head: r1(P.st.head), cb: P.cb.map(r1), ct: P.ct.map(r1), bottomArm: poses.k0.ch.shoulder_r, elbow: poses.k0.ch.elbow_r.flex };
if (P.st.worst > 0.6) rep.bad.push('hands off the bar');
if (P.st.head < 1.5) rep.bad.push('bar too close to the head');
G.finish(ex, rep, 'Standing Behind Neck Press');
