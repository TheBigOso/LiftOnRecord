// Kneeling Side Plank Twist: a bent-
// knee side plank on the right forearm (elbow under the shoulder, knees bent about 90 degrees with the shins behind, the
// right knee and shin on the mat, the left leg stacked), hips up so shoulder, hip and knee line up. The top (left) arm
// reaches up to the ceiling, then the chest turns toward the floor as the arm threads under the body, and turns back open
// with the arm up again; twice per loop. Authored on the right side (the player mirrors). Side plank frame and root
// solve from b7-38 sidePlank with the knees bent (right forearm wrist IK target and elbow kept on its mat point, feet
// planted); the twist is spine rotation, the top arm an FK solve (as author-side-plank-twist-arm-delt-raise.js).
const F = require('./families/b7-38');
const { L, V, Q, r1, clone } = F;
const F8 = require('./families/b8-63');

const ID = 'kneeling-side-plank-twist';
const meta = F8.spec({
  id: ID, name: 'Kneeling Side Plank Twist', url: '', camera: 'threeQuarter',
  aliases: ['Bent-knee side plank thread the needle', 'Modified side plank reach-through', 'Kneeling side plank rotation'], bodyPart: 'Waist (obliques)', secondary: ['Shoulders', 'Hips (glute medius)'],
  equipment: ['Body weight', 'Exercise mat'], difficulty: 'Beginner', mechanics: 'Compound (side plank hold with trunk rotation)', plane: 'Transverse', laterality: 'Unilateral (authored on the right forearm)', side: 'right',
  muscles: { target: ['obliques*', 'core'], synergist: ['glute_med*', 'serratus*', 'lat_deltoid*'], stabilizer: ['ant_deltoid*', 'rhomboids_midtrap*', 'adductors*', 'glute_max*'] },
  level: { obliques: 0.7, core: 0.55 },
  notes: { obliques: 'Hold the hips up off the mat and turn the chest down and back open.', core: 'Holds the trunk steady over the forearm.', glute_med: 'The bottom hip abductors hold the pelvis up.', serratus: 'Holds the support shoulder blade on the ribs.', lat_deltoid: 'Lifts the top arm to the ceiling.', ant_deltoid: 'Steadies the support shoulder.', rhomboids_midtrap: 'Draw the top shoulder blade back as the chest opens.', adductors: 'The top leg holds onto the bottom leg.', glute_max: 'Keeps the hips forward in line.' },
  breathing: ['Breathe out as you reach under, breathe in as you open back up.', 'About 2.4 s per twist'],
  rx: ['2-3', '6-10 each side', 'Controlled', '2-4 times a week', 'Full side plank twist on the feet'],
  phases: [
    ['setup', 'Kneeling side plank', 0, 0.8, 'natural', 0.5, 'Right forearm under the shoulder, knees bent with the shins behind, hips lifted so shoulder, hip and knee line up; top arm to the ceiling.'],
    ['thread', 'Reach under', 0.8, 2.0, 'exhale', 0.85, 'Turn the chest toward the floor and thread the top hand under the body.'],
    ['open', 'Open up', 2.0, 3.2, 'inhale', 0.7, 'Turn back open and reach the top hand to the ceiling.'],
    ['thread2', 'Reach under', 3.2, 4.4, 'exhale', 0.85, 'Thread under again; hips stay up.'],
    ['open2', 'Open up', 4.4, 5.6, 'inhale', 0.7, 'Open back up, arm to the ceiling.'],
    ['hold', 'Hold', 5.6, 6.2, 'natural', 0.5, 'Hold the side plank; finish the set, then the other side.'],
  ],
  kin: [['Body line', 'Shoulder, hip and knee in one line (clinical opinion)'], ['Support', 'Elbow under the shoulder (clinical opinion)'], ['Trunk rotation', 'Chest turns toward the floor and back open (from the exercise name)'], ['Top arm', 'Threads under the body, then reaches to the ceiling (clinical opinion)'], ['Tempo', 'About 1.2 s each way (clinical opinion)']],
  mistakes: [['Hips dropping on the reach under', 'Keep pressing the bottom knee and forearm into the mat.'], ['Rolling the hips instead of the chest', 'Turn from the upper back; the hips stay stacked.'], ['Elbow drifting away from under the shoulder', 'Set the elbow straight under the shoulder.'], ['Rushing', 'Move slowly, breathing out on the reach.']],
  sources: ['mcgill1998'], planted: ['arm_r', 'leg_r', 'leg_l'], measure: 'rootTravel',
  safety: { cautions: ['Support shoulder pain: shorten the reach or hold the side plank without the twist.'], regressions: ['Kneeling side plank hold.'], progressions: ['Side plank twist on the feet.'] },
});
const S = F.sidePlank({ feet: 'stack', knee: 90 });
const TW = +(process.env.TW || 36), OPEN = +(process.env.OPEN || -10);
function twist(rot, arm) {
  const start = clone(S.hold); F.spineSet(start, { rot });
  start.ch.neck_c7 = { rot: 0, flex: r1(-rot * 0.3) }; start.ch.head_c1 = { rot: 0, flex: r1(-rot * 0.2) };
  let p = S.key(S.holdK, start);
  if (!arm) return p;
  const W = L.fk(p, S.contacts);
  const out = F.armTo(p, 'l', arm.target(W), Object.assign({ elbow: 8, elbowW: 0.03 }, arm.opt || {}));
  delete out.__cost; return out;
}
const thread = twist(TW, { target: (W) => [W.shoulder_r.p[0] + 14, 14, W.shoulder_r.p[2] + 4], opt: { guess: [{ plane: 100, elev: 100, axial: 0, elbow: 10 }, { plane: 130, elev: 80, axial: 30, elbow: 20 }] } });
const mid = twist(TW * 0.3, { target: (W) => V.add(W.shoulder_l.p, [4, -6, L.reach(8) * 0.98]), opt: { guess: [{ plane: 90, elev: 90, axial: 0, elbow: 8 }] } });
const raise = twist(OPEN, { target: (W) => V.add(W.shoulder_l.p, [0, L.reach(6), 0]), opt: { palm: [0, 0, 1], guess: [{ plane: 0, elev: 90, axial: 0, elbow: 6 }, { plane: 90, elev: 90, axial: 0, elbow: 6 }] } });
const Wth = L.fk(thread, S.contacts), Wmid = L.fk(mid, S.contacts);
const tm = twist(TW * 0.65, { target: () => V.add(V.scale(V.add(Wth.wrist_l.p, Wmid.wrist_l.p), 0.5), [0, 8, 6]), opt: { ref: F.armOf(thread, 'l'), refW: 0.005, guess: [F.armOf(thread, 'l'), F.armOf(mid, 'l')] } });
const ph = F.phaseEnds(meta);
const list = [[0, 'raise', raise], [ph.setup, 'raise']];
const go = (a, b) => [[a + (b - a) * 0.3, 'tm', tm], [a + (b - a) * 0.6, 'mid', mid], [b, 'raise']];
const back = (a, b) => [[a + (b - a) * 0.4, 'mid', mid], [a + (b - a) * 0.7, 'tm', tm], [b, 'thread', thread]];
list.push(...back(ph.setup, ph.thread), ...go(ph.thread, ph.open), ...back(ph.open, ph.thread2), ...go(ph.thread2, ph.open2), [ph.hold, 'raise']);
const { poses, keyframes } = F.timeline(list);
for (const p of Object.values(poses)) p.root.rot = Object.assign({ yaw: 0, pitch: 0, roll: 0 }, p.root.rot);
const ex = F.H.module_(meta, S.contacts, poses, keyframes);
const sw = F.P.sweep(ex, [{ joint: 'elbow_r', p: S.E }]);
const G = require('./families/b6-20');
const ARM = ['forearm_l', 'hand_l'], BODY = ['chest', 'ribcage', 'abdomen', 'pelvis', 'upperarm_r', 'forearm_r', 'thigh_r', 'thigh_l'];
const gaps = Object.fromEntries(['thread', 'tm', 'mid', 'raise'].map((n) => [n, G.shapeGap(L.fk(poses[n], S.contacts), ARM, BODY)]));
const W = (n) => L.fk(poses[n], S.contacts), Wt = W('thread'), Wr = W('raise');
const line = (Wx) => V.angle(V.sub(Wx.shoulder_r.p, Wx.hip_r.p), V.sub(Wx.hip_r.p, Wx.knee_r.p));
const chest = (Wx) => { const a = Q.rot(Wx.spine_t6.q, [1, 0, 0]); return Math.asin(-a[1]) / L.R.DEG; };
const set = F8.trySet(ex);
set('Body line', 'setup', `${F.deg(line(Wr))} off straight (shoulder-hip vs hip-knee)`); set('Body line', 'peak', `${F.deg(line(Wt))} with the reach under`);
set('Support', 'setup', 'Elbow on the mat under the shoulder'); set('Support', 'peak', `Unchanged (elbow drift ${sw.drift} cm)`);
set('Trunk rotation', 'setup', `Chest open (${F.deg(-chest(Wr))} toward the ceiling)`); set('Trunk rotation', 'peak', `Chest turns ${F.deg(chest(Wt))} toward the floor on the reach under`);
set('Top arm', 'setup', `${F.deg(V.angle(V.sub(Wr.wrist_l.p, Wr.shoulder_l.p), [0, 1, 0]))} from vertical`); set('Top arm', 'peak', `Hand ${r1(Wt.wrist_l.p[1])} cm above the mat under the body`);
set('Tempo', 'setup', `${ph.setup} s hold`); set('Tempo', 'peak', '1.2 s under, 1.2 s open, twice');
F.finish(ex, ID, { measure: 'rootTravel', bad: [sw.drift > 0.4 && `elbow drifts ${sw.drift}`, ...Object.entries(gaps).filter(([, g]) => g.d < -0.8).map(([n, g]) => `${n}: arm into body ${JSON.stringify(g)}`)] });
console.log('  gaps', JSON.stringify(gaps), 'drift', sw.drift, 'thread wrist', Wt.wrist_l.p.map(r1), 'line', line(Wr).toFixed(1));
