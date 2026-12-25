// Standing Triple Arm Cross. Standing
// tall, feet planted, straight arms out to the sides at shoulder height, palms down. Sweep the arms in and cross them in
// front of the chest three times in a row (right over left, left over right, right over left), opening a little between
// crosses, then open back out to the sides. Bilateral; the top arm alternates. The arm on top is raised 5 degrees and
// the lower arm dropped 5 so the forearms pass over each other (family b7-26.js crossPose).
const L = require('./lib');
const S = require('./families/b7-26');
const H = require('./families/hips');
const meta = require('./meta/standing-triple-arm-cross.json');

const ELEV = 90, M = S.meetPlane(ELEV), PALM_DOWN = 90; // forearm turned palm down (wrist pron 90)
const pd = (p) => { for (const s of ['r', 'l']) p.ch[`wrist_${s}`].pron = PALM_DOWN; return p; };
const poses = { open: pd(S.arms(S.flyArm(-8, ELEV))), half: pd(S.arms(S.flyArm(M - 45, ELEV))), crossR: pd(S.crossPose(ELEV, 'r', { meet: M })), crossL: pd(S.crossPose(ELEV, 'l', { meet: M })), ajar: pd(S.openPose(ELEV, 28, M)) };
const ph = (id) => S.phase(meta, id), pc = ph('cross'), pr = ph('return');
const c = pc.start, d = (pc.end - pc.start);
const keyframes = S.keys([[0, 'open'], [c, 'open'], [c + d * 0.13, 'half'], [c + d * 0.25, 'crossR'], [c + d * 0.38, 'ajar'], [c + d * 0.5, 'crossL'], [c + d * 0.63, 'ajar'], [c + d * 0.75, 'crossR'], [pc.end, 'crossR'],
  [pr.start + (pr.end - pr.start) * 0.5, 'half'], [pr.end, 'open'], [meta.timeline.duration, 'open']]);
S.standModule(meta, poses, keyframes, { set: (ex, I) => {
  const set = H.setKin(ex), Wx = I.W('crossR');
  set('Arm height', 'setup', 'Arm elevation 90° (shoulder height), palms down'); set('Arm height', 'peak', 'Top arm 95°, lower arm 85° as they cross');
  set('Cross', 'setup', `Hands meet at shoulder plane ${M}°`); set('Cross', 'peak', `Plane ${M + 12}°: hands cross past each other (wrists ${S.wristGap(Wx)} cm apart)`);
  set('Elbows', 'setup', '≈8° (soft)'); set('Elbows', 'peak', '≈8°');
  set('Tempo', 'setup', 'Open 0.6 s'); set('Tempo', 'peak', 'Three crosses about 0.7 s apart, 1 s to open');
} });
