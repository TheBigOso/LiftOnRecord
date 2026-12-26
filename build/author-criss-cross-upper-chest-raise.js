// Criss Cross Upper Chest Raise.
// Standing tall, feet planted, straight arms in front at about hip height, palms down. Scissor the arms over and under
// each other (alternating which arm is on top) while raising them up to above the head over 3 s, then keep crossing on
// the way back down. Bilateral; the top arm alternates every cross (about 0.75 s). Each cross key sits 10 degrees of
// shoulder plane past the meeting plane for its elevation, with the top arm raised 5 degrees (family b7-26.js).
const L = require('./lib');
const S = require('./families/b7-26');
const H = require('./families/hips');
const meta = require('./meta/criss-cross-upper-chest-raise.json');

const E0 = 48, E1 = +(process.env.E1 ?? 135), D = meta.timeline.duration, HALF = D / 2, STEP = 0.375, PALM_DOWN = 90;
const elevAt = (t) => (t <= HALF ? E0 + (E1 - E0) * (t / HALF) : E1 - (E1 - E0) * ((t - HALF) / HALF));
const pd = (p, e) => { for (const s of ['r', 'l']) p.ch[`wrist_${s}`].pron = L.r1(PALM_DOWN * Math.max(0, Math.min(1, (130 - e) / 50))); return p; }; // palms turn in as the arms go overhead
const poses = {}, list = [];
for (let i = 0, t = 0; t <= D + 1e-9; i++, t = i * STEP) {
  const e = elevAt(t), m = S.meetPlane(e), k = i % 4; // 0 cross R, 1 ajar, 2 cross L, 3 ajar
  const name = `k${i}`;
  poses[name] = pd(k === 0 ? S.crossPose(e, 'r', { meet: m, past: 10 }) : k === 2 ? S.crossPose(e, 'l', { meet: m, past: 10 }) : S.openPose(e, 18, m), e);
  list.push([t, name]);
}
// loop: the last key (t = D) equals the first (cross R at E0)
list[list.length - 1][1] = 'k0'; delete poses[`k${list.length - 1}`];
S.standModule(meta, poses, S.keys(list), { set: (ex, I) => {
  const set = H.setKin(ex);
  set('Arm elevation', 'setup', `${E0}° (hands about hip height)`); set('Arm elevation', 'peak', `${E1}° (hands above the head) at ${HALF} s`);
  set('Cross', 'setup', 'Cross keys 10° of plane past the meeting point; top arm 5° higher'); set('Cross', 'peak', `A cross every ${2 * STEP} s, alternating the top arm`);
  set('Trunk', 'setup', `≈${Math.round(I.trunk)}° from vertical`); set('Trunk', 'peak', 'Unchanged');
  set('Tempo', 'setup', `${HALF} s up`); set('Tempo', 'peak', `${HALF} s down, ${Math.round(D / (2 * STEP))} crosses per round`);
} });
