// Power Sled Rear Fly:
// standing facing a loaded power sled about 1.7 m away (prop kind 'sled', type
// power_sled, held still), feet about hip width (planted leg contacts), knees soft, trunk tall and braced. A strap handle
// in each hand (two 'rings' props, style 'handle'; the straps run from the sled's front ring to the hands). From the arms
// long in front at about chest height, palms facing each other, the arms sweep out and back with a fixed soft elbow bend
// until they are in line with the shoulders (a reverse fly against the straps), the shoulder blades squeeze, and the arms
// return under control. The sled is drawn standing still (the reps are done in place; between sets the athlete steps back
// to take up the slack). Bilateral (right arm solved, left mirrored). Fly arc b5-cablepush flyPath; family b8-32.js.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const SH = require('./families/b3-shoulders');
const EQ = require('./families/equip');
const C = require('./families/eq-cable');
const P = require('./families/b5-cablepush');
const F = require('./families/b8-32');
const ID = 'power-sled-rear-fly';
const ENV = (k, d) => +(process.env[k] ?? d);
const meta = F.meta({
  id: ID, name: 'Power Sled Rear Fly', aliases: ['Sled strap reverse fly', 'Power sled rear delt fly', 'Sled strap rear fly'],
  ref: F.gv(6719, 'power-sled-rear-fly', 'Power Sled Rear Fly', 'animated-gifs'),
  bodyPart: 'Shoulders (rear deltoid)', secondary: ['Back (rhomboids, middle trapezius)'], equipment: ['Power sled', 'Two strap handles'],
  difficulty: 'Beginner', mechanics: 'Isolation (horizontal shoulder abduction)', plane: 'Transverse', laterality: 'Bilateral, symmetric',
  muscles: { target: ['post_deltoid*', 'rhomboids_midtrap*'], synergist: ['infraspinatus*', 'lat_deltoid*'], stabilizer: ['forearm_flexors*', 'core', 'spinal_extensors*', 'glute_max*', 'quads*'] },
  notes: { post_deltoid: 'Prime mover: draws the arms back in the horizontal plane (Franke 2015).', rhomboids_midtrap: 'Squeeze the shoulder blades together.', infraspinatus: 'Helps draw the arm back and steadies the shoulder.', lat_deltoid: 'Helps hold the arms up.', forearm_flexors: 'Grip the strap handles.', core: 'Braces the trunk against the pull of the sled.', spinal_extensors: 'Keep the chest tall.', glute_max: 'Hold the hips braced.', quads: 'Hold the soft knees.' },
  breathing: ['Breathe out as the arms open, breathe in as they come back together.', 'About 1.2 s out, short squeeze, 1.8 s back'],
  rx: ['2-4', '12-15', '1.2-0.4-1.8-0.5 (out-squeeze-in-pause, seconds)', '1-2 times a week', 'Add reps, then a plate on the sled; step farther back for more tension'],
  phases: [
    ['setup', 'Arms forward', 0, 0.5, 'natural', 0.3, 'Stand facing the sled, straps taut, feet hip width, knees soft; hold a strap handle in each hand, arms long in front at chest height, palms facing.'],
    ['open', 'Open the arms', 0.5, 1.7, 'exhale', 0.9, 'Breathe out and sweep the arms out and back in a wide arc, elbows softly bent.'],
    ['squeeze', 'Squeeze', 1.7, 2.1, 'hold', 1, 'Squeeze the shoulder blades with the arms in line with the shoulders.'],
    ['close', 'Arms back together', 2.1, 3.9, 'inhale', 0.55, 'Breathe in and bring the arms back together in front under control.'],
    ['reset', 'Reset', 3.9, 4.4, 'natural', 0.3, 'Keep the straps taut, then repeat.'],
  ],
  mistakes: [['Leaning back to move the sled', 'Stay tall; the arms do the work.'], ['Shrugging', 'Keep the shoulders down from the ears.'], ['Bending the elbows to row', 'Keep the soft elbow bend fixed.'], ['Letting the straps go slack', 'Step back so the straps stay taut at the start.']],
  kin: [['Horizontal abduction', 'From the arms in front to the arms out in line with the shoulders (clinical opinion)'], ['Elbow', 'Held softly bent, about 10-20 degrees (clinical opinion)'], ['Rear deltoid', 'Posterior deltoid works hardest in horizontal abduction (Franke 2015); hand position changes posterior shoulder activity (Schoenfeld 2013)', ['franke2015', 'schoenfeld2013']], ['Straps', 'From the sled front ring to the hands (clinical opinion)'], ['Tempo', 'About 1.2 s out and 1.8 s back (clinical opinion)']],
  sources: ['franke2015', 'schoenfeld2013'],
  safety: { cautions: ['Stop if sharp pain, numbness or tingling occurs.', 'Use a sled heavy enough not to slide toward you mid-rep, or let it move and step back between reps.'], modify: ['Smaller arc.'], regressions: ['Band pull-apart.', 'Lighter sled.'], progressions: ['Heavier sled.', 'Pause 2 s at the open position.'] },
  camera: 'threeQuarter', cameraOver: { threeQuarter: { yaw: -35, pitch: 14, label: '3/4' } }, planted: ['leg_r', 'leg_l'], measure: 'kneeFlexion',
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.5, to: 1.7, label: 'Out and back on a wide arc' }],
});
const st = SH.standing({ stance: 14, knee: 12, lean: -3 });
const base = clone(st.pose); base.ch.neck_c7 = { rot: 0, flex: 0 }; base.ch.head_c1 = { rot: 0, flex: 2 };
const W0 = L.fk(base, st.contacts), S = W0.shoulder_r.p;
const dTop = V.norm([1, ENV('DY', -0.22), 0.1]), dBot = V.norm([ENV('BX0', 0.0), ENV('DY', -0.22) * 0.6, 1]);
const path = P.flyPath(base, { dTop, dBot, elbow: 15, n: 6, ax: [0, 1, 0] });
const N = path.length - 1, poses = {};
for (let i = 0; i <= N; i++) poses[`k${i}`] = C.mirrorArm(P.strip(path[i].pose));
const ph = meta.timeline.phases, D = meta.timeline.duration, ease = (u) => u * u * (3 - 2 * u);
const kf = [{ t: 0, pose: 'k0' }, { t: ph[0].end, pose: 'k0' }];
for (let i = 1; i <= N; i++) kf.push({ t: +(ph[1].start + (ph[1].end - ph[1].start) * ease(i / N)).toFixed(3), pose: `k${i}` });
poses.sq = clone(poses[`k${N}`]); kf.push({ t: ph[2].end, pose: 'sq' });
for (let i = N - 1; i >= 0; i--) kf.push({ t: +(ph[3].start + (ph[3].end - ph[3].start) * ease((N - i) / N)).toFixed(3), pose: `k${i}` });
kf.push({ t: D, pose: 'k0' });
const ex = H.module_(meta, st.contacts, poses, kf);
const PS = F.powerSled(S[0] + ENV('SLED', 170));
ex.props = PS.props;
const rep = F.check(ID, ex, { extraLines: PS.lines });
const Wt = L.fk(poses.k0, st.contacts), Wb = L.fk(poses[`k${N}`], st.contacts), set = H.setKin(ex), d = F.d;
const gap = (W) => r1(EQ.gripPoint(W, 'r', 'handle').p[2] - EQ.gripPoint(W, 'l', 'handle').p[2]);
set('Horizontal abduction', 'setup', `Hands ${gap(Wt)} cm apart in front at chest height`); set('Horizontal abduction', 'peak', `Arms out in line with the shoulders, hands ${gap(Wb)} cm apart`);
set('Elbow', 'setup', `${d(C.elbowAng(Wt))} (soft bend)`); set('Elbow', 'peak', `${d(C.elbowAng(Wb))}`);
set('Straps', 'setup', `Sled ${r1(PS.props[0].params.o[0] - S[0])} cm in front of the shoulders; strap ring ${PS.anchor(1)[1]} cm high`); set('Straps', 'peak', `Straps clear of the body by at least ${rep.line.d} cm`);
set('Rear deltoid', 'setup', 'Arms in front, rear deltoid lengthened'); set('Rear deltoid', 'peak', 'Arms in line with the shoulders, rear deltoid shortened');
set('Tempo', 'setup', 'Pause 0.5 s with the arms forward'); set('Tempo', 'peak', '1.2 s out, 0.4 s squeeze, 1.8 s back');
F.setMeasure(ex, 'kneeFlexion');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  costs ${path.map((k) => r1(k.pose.__cost || 0))}\n  ${JSON.stringify(rep)}`);
