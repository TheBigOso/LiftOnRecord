// Band Incline Close grip Press:
// back pad at 30 degrees, glutes in the crease, upper back and head on
// the pad, feet planted (leg contacts). A rack stands behind the top of the pad with a band looped low around each upright
// and a handle in each hand. Close grip: the hands press up close together over the upper chest with the elbows tucked
// about 20-25 degrees from the sides (triceps emphasis), neutral-ish palms toward the feet. Bilateral. Built with the
// incline press builder (author-dumbbell-bench-press press(), as the band incline bench press) with a tucked elbow and a
// narrow, inward press path; dumbbells swapped for the band props (build/families/b5-bandpush.js).
const L = require('./lib');
const { r1 } = L;
const D = require('./families/b7-09');
const B5 = require('./families/b5-bandpush');
const EQ = require('./families/equip');
const C3 = require('./families/b3-chest');
const press = require('./author-dumbbell-bench-press');
const ENV = (k, d) => +(process.env[k] ?? d);

const meta = D.mkMeta('band-incline-bench-press', {
  id: 'band-incline-close-grip-press', name: 'Band Incline Close grip Press', url: '',
  aliases: ['Band incline close-grip press', 'Banded incline narrow press', 'Incline band triceps press'],
  exercise: { bodyPart: 'Upper arms (triceps) and chest', secondaryBodyParts: ['Chest (upper)', 'Shoulders'], muscles: { target: ['triceps_r', 'triceps_l', 'pec_r', 'pec_l'], synergist: ['ant_deltoid_r', 'ant_deltoid_l', 'serratus_r', 'serratus_l'], stabilizer: ['biceps_r', 'biceps_l', 'forearm_flexors_r', 'forearm_flexors_l', 'infraspinatus_r', 'infraspinatus_l', 'rhomboids_midtrap_r', 'rhomboids_midtrap_l', 'core'] } },
  labels: ['Arms straight, hands close', 'Lower, elbows tucked', 'Hands at the lower chest', 'Press up', 'Reset at the top'],
  guideLabels: ['Press straight up, hands close together', 'Elbows about 90-110 at the bottom'],
  cues: [
    'Loop a band low around each upright of a rack just behind the bench. Back pad at 30 degrees, glutes in the crease, feet planted; a handle in each hand, arms straight over the upper chest, hands close together.',
    'Breathe in and let the band draw the hands down slowly, elbows tucked close to your sides.',
    'Hands just above the chest, close together; elbows about 20-25 degrees from the trunk, band still taut.',
    'Breathe out and press straight up against the band until the arms are straight, hands still close.',
    'Hold the top briefly with the shoulder blades pinned back, then lower again.',
  ],
  mistakes: [
    ['Elbows flaring out wide', 'Keep the elbows tucked near the sides; that is what makes it a close-grip (triceps) press.'],
    ['Hands drifting apart as you press', 'Keep the hands close together the whole rep.'],
    ['Letting the band snap the hands down', 'Lower under control, about 2 s.'],
    ['Arching off the pad or lifting the hips', 'Keep the glutes in the crease and the upper back on the pad.'],
    ['Locking the elbows hard at the top', 'Straighten fully but softly.'],
  ],
  safety: { progressions: ['Stronger band.', 'Pause at the bottom.', 'Barbell or dumbbell incline close-grip press.'], regressions: ['Lighter band.', 'Flat close-grip band press on the floor.'] },
});

const ex = press(meta, { angle: 30, flare: ENV('FLARE', 15), dip: ENV('DIP', 10), topTilt: [0.03, 1, ENV('TILTZ', -0.04)], label: 'close-grip path' });
D.rebase(ex, meta);
const { rack, anchor } = B5.rackBehindBench({ y: 40 });
B5.swapDumbbells(ex, [rack, ...B5.bandProps({ anchor, color: B5.COLOR.medium })]);
ex.exercise.kinematics.find((k) => k.measure === 'Dumbbell path').measure = 'Band path';
D.measureRange(ex, meta, { pad: 3 });
const rep = D.check(ex, { planted: ['leg_r', 'leg_l'], bands: true, minBand: 0.5 });
const Wb = L.fk(ex.poses.bottom, ex.contacts), Wt = L.fk(ex.poses.top, ex.contacts), gb = EQ.gripPoint(Wb, 'r').p, gt = EQ.gripPoint(Wt, 'r').p;
rep.hands = { bottom: r1(2 * gb[2]), top: r1(2 * gt[2]), flare: r1(C3.elbowFlare(Wb)) };
D.setKin(ex, 'Band path', 'setup', `Band looped around the rack uprights ${anchor[1]} cm up, ${-anchor[0]} cm behind the hinge, ${2 * anchor[2]} cm apart`);
D.setKin(ex, 'Band path', 'peak', `Hand grip points ${r1(2 * gb[2])} cm apart at the bottom, ${r1(2 * gt[2])} cm at the top (close grip)`);
D.setKin(ex, 'Upper arm depth', 'peak', `${B5.d0(C3.armDip(Wb))} below the back plane`);
if (rep.hands.top > 38 || rep.hands.bottom > 56) rep.bad.push(`grip not close ${JSON.stringify(rep.hands)}`);
D.finish(ex, rep, 'Band Incline Close grip Press');
