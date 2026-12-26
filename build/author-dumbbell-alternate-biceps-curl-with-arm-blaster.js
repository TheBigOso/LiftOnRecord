// Dumbbell Alternate Biceps Curl (with arm blaster):
// standing with an arm blaster worn on a strap round the neck,
// its curved plate across the front of the trunk at elbow height, the elbows resting against its ends; a dumbbell in each
// hand, palms in. The right arm curls while supinating (palm up at the top) with the upper arm locked still against the
// blaster, squeezes and lowers slowly; then the left. Bilateral (both sides authored). Built from the alternate curl
// author's layout (b3-curls standing base) with the upper arms held fixed, plus the arm blaster gear plug-in
// (src/gear/b8-42-armblaster.js, a body-mounted plate on spine_t12; helper build/families/gear-b8-42.js).
const L = require('./lib');
const { V } = L;
const G = require('./families/b8-42');
const AB = require('./families/gear-b8-42');
const DB = require('./families/dumbbell');
const EQ = require('./families/equip');

const meta = G.mkMeta('dumbbell-alternate-biceps-curl', {
  id: 'dumbbell-alternate-biceps-curl-with-arm-blaster', name: 'Dumbbell Alternate Biceps Curl (with arm blaster)', url: '',
  aliases: ['Arm blaster alternating dumbbell curl', 'Alternate curl with arm blaster', 'Strict alternating dumbbell curl'],
  exercise: { equipment: ['Dumbbell', 'Arm blaster'] },
  labels: ['Arms at the sides, elbows on the blaster', 'Right arm curls, elbow locked'],
  cues: [
    'Hang the arm blaster from the neck strap so the plate sits across the stomach just below the elbows; elbows against its ends, a dumbbell in each hand, palms in.',
    'Breathe out and curl the right dumbbell, turning the palm up as it rises; the elbow stays pressed against the blaster.',
    'Squeeze at the top without letting the elbow lift off the plate.',
    'Lower slowly to a straight arm, turning the palm back in at the bottom.',
    'Now the left: curl and turn the palm up while the right arm stays still.',
    'Squeeze at the top.',
    'Lower slowly to a straight arm, palm back to neutral.',
    'Both arms straight; repeat, alternating sides.',
  ],
  mistakes: [
    ['Elbows lifting off the blaster at the top', 'Keep the elbows pressed to the plate; stop the curl where they would lift.'],
    ['Leaning back to heave the weight', 'Stand tall and brace; the blaster cannot stop a swinging trunk.'],
    ['Strap too long or too short', 'Set it so the plate sits just below the elbows with the arms hanging.'],
    ['Dropping the weight on the way down', 'Lower slowly over about two seconds to a straight arm.'],
    ['Twisting the trunk toward the working arm', 'Keep the shoulders square.'],
  ],
  safety: { cautions: ['The locked elbow puts all the load on the biceps: use a lighter dumbbell than for free alternate curls.', 'Elbow pain at full extension: stop just short of locking out (clinical opinion).', 'Keep the wrists straight in line with the forearms.', 'Pick the dumbbells up and set them down with a straight back and bent knees.'], modify: ['Neck discomfort from the strap: pad it or use a preacher bench instead.'], regressions: ['Alternate curl without the blaster, lighter dumbbells.', 'Seated alternate curl.'], progressions: ['Both arms together with the blaster.', 'Barbell curl with the blaster.', 'Slower lowering (3 s).'] },
});
// upper arm locked: the same shoulder channels at the bottom and the top (only the elbow and the forearm turn)
const BOT = { plane: 20, elev: 9, flex: 8, pron: 85 };
const TOP = { plane: 20, elev: 9, flex: 132, pron: 0 };
const SQZ = Object.assign({}, TOP, { flex: 134, pron: -5 });
const { ex, C, contacts, poses } = G.altCurl(meta, { BOT, TOP, SQZ, turn: (f) => Math.min(1, f * 1.4) });

const blaster = AB.blasterProp(L.fk(poses.bottom, contacts), { inset: +(process.env.INS ?? 4.5), drop: +(process.env.DROP ?? 3) });
ex.props = [...ex.props, blaster];
// loop: plate vs the trunk, the arms and the dumbbells
const tl = L.R.buildTimeline(ex), ARMS = ['forearm_r', 'forearm_l', 'hand_r', 'hand_l', 'upperarm_r', 'upperarm_l', 'thumb_r', 'thumb_l'];
const pl = { body: 1e9, arm: { d: 1e9 }, db: { d: 1e9 }, elbowGap: [1e9, -1e9] };
for (let i = 0; i <= 200; i++) {
  const t = (i / 200) * tl.duration, W = L.R.evalPose(L.rig, tl.pose(t), contacts), pts = AB.blasterPts(W, blaster);
  for (const p of pts) {
    pl.body = Math.min(pl.body, AB.bodyClear(W, p));
    for (const id of ARMS) { const d = EQ.pointShape(W, p, id); if (d < pl.arm.d) pl.arm = { d: +d.toFixed(2), id, t: +t.toFixed(2) }; }
    for (const s of ['r', 'l']) { const d0 = DB.dumbbellAt(W, s); for (let k = 0; k <= 8; k++) { const q = V.lerp(d0.ends[0], d0.ends[1], k / 8), d = V.len(V.sub(p, q)) - d0.r; if (d < pl.db.d) pl.db = { d: +d.toFixed(2), s, t: +t.toFixed(2) }; } }
  }
  // how far the elbow sits from the plate's end (the upper arm rests against it)
  const end = AB.blasterPts(W, blaster).slice(-3)[1], d = EQ.pointShape(W, end, 'upperarm_r');
  pl.elbowGap = [Math.min(pl.elbowGap[0], d), Math.max(pl.elbowGap[1], d)];
}
pl.body = +pl.body.toFixed(2); pl.elbowGap = pl.elbowGap.map((v) => +v.toFixed(2));
const lc = C.loopCheck(ex), Wb = L.fk(poses.bottom, contacts), Wt = L.fk(poses.rSqueeze, contacts);
C.fillCurlKin(ex, Wb, Wt, poses.bottom, poses.rSqueeze, 'r', ['Arms straight 0.5 s', 'Per arm: 1.1 s up, 0.2 s squeeze, 2.0 s down; right rep then left rep']);
const ua = ex.exercise.kinematics.find((k) => /^Upper arm/.test(k.measure)); if (ua) ua.peak = `${ua.peak ? ua.peak + '; ' : ''}held still against the arm blaster (shoulder channels unchanged)`;
const rep = G.check(ex, { planted: ex.checks.plantedContacts });
rep.curl = { body: lc.body, dbFloor: lc.dbFloor, elbow: lc.elbow }; rep.blaster = pl;
if (lc.body.d < 0 || lc.dbFloor < 0) rep.bad.push('dumbbell into the body or the floor');
if (pl.body < 0.5 || pl.arm.d < 0 || pl.db.d < 0) rep.bad.push('arm blaster into the body, an arm or a dumbbell');
if (pl.elbowGap[0] > 4.5) rep.bad.push('elbows not against the blaster');
G.finish(ex, rep, 'Dumbbell Alternate Biceps Curl (with arm blaster)');
