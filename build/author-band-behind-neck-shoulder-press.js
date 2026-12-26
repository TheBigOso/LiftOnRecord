// Band Behind Neck Shoulder Press: standing on the bands,
// feet wider than hip width, knees soft (planted leg contacts); one band per hand under the ball of its own foot
// (anchorJoint toe_r / toe_l). Wide grip: the hands start behind the head at about ear level, palms forward, elbows out to
// the sides and under the hands, head tipped slightly forward; both arms press straight up to nearly straight over the
// back of the head, the shoulder blades rotating up, then lower under control to behind the neck. The hands stay wide
// so the strands run up outside the body. Built like author-resistance-band-overhead-shoulder-press.js with the press
// path moved behind the head. Bilateral (right arm solved, left mirrored).
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const F = require('./families/b3-shoulders');
const B5 = require('./families/b5-bandpush');
const G = require('./families/b6-10');
const B8 = require('./families/b8-09');
const meta = B8.cloneMeta('resistance-band-overhead-shoulder-press', 'band-behind-neck-shoulder-press', {
  name: 'Band Behind Neck Shoulder Press', aliases: ['Band behind-the-neck press', 'Banded behind-neck overhead press', 'Standing band press behind the head'],
  ref: B8.gv(10721, 'band-behind-neck-shoulder-press', 'Band Behind Neck Shoulder Press'),
  bodyPart: 'Shoulders (lateral and anterior deltoid)', difficulty: 'Intermediate',
  cues: ['Stand on the bands with the feet wider than hip width, knees soft. A band end in each hand behind the head at about ear level, wide grip, palms forward, elbows out to the sides under the hands.',
    'Brace, breathe out and press the hands straight up until the arms are straight over the back of the head.',
    'Arms straight, biceps beside the ears, ribs down; do not lean forward or back.',
    'Breathe in and lower the hands back to behind the neck under control, only as low as the shoulders stay comfortable.'],
  phaseLabels: ['Hands behind the neck', null, null, null, 'Pause behind the neck'],
  mistakes: [['Lowering too deep behind the head', 'Stop at about ear level; go only as low as is comfortable for the shoulders.'], ['Pushing the head and neck forward', 'Tip the head slightly forward only; keep the neck long.'], ['Leaning back to finish the press', 'Squeeze the glutes and keep the ribs down.'], ['Letting the bands snap the hands down', 'Lower for about 2 s.']],
  kin: [['Shoulder elevation', 'About 90 degrees with the hands behind the neck to about 165-175 degrees at lockout, upper arms out in the frontal plane (clinical opinion)']],
  safety: { cautions: ['Stop if sharp pain, numbness or tingling occurs.', 'Behind-the-neck pressing needs good shoulder external rotation; skip it if the bottom position pinches the front of the shoulder.', 'Check the bands for nicks; a snapping band can hit the head.'], modify: ['Shoulder discomfort: press in front of the face instead.'], regressions: ['Resistance band overhead shoulder press (in front).'], progressions: ['Stronger band.', 'Slower 3 s lowering.'] },
});
const ENV = (k, d) => +(process.env[k] ?? d);
const WZ = ENV('WZ', 20), WX = ENV('WX', -12), TOPZ = ENV('TOPZ', 14), TOPX = ENV('TOPX', -3), STANCE = ENV('STANCE', 24);
const st = F.standing({ stance: STANCE, knee: 6 });
const base = clone(st.pose);
base.ch.neck_c7 = { rot: 0, flex: 8 }; base.ch.head_c1 = { rot: 0, flex: 8 };
const spec = (f) => ({
  sc: { protract: r1(4 - 2 * f), elevate: r1(16 * G.ease(f)) },
  at: (S) => {
    const e = G.ease(f);
    const w0 = V.add(S, [WX, ENV('WY', 14), WZ]), w1 = V.add(S, [TOPX, Math.sqrt(L.reach(9) ** 2 - TOPX ** 2 - TOPZ ** 2), TOPZ]);
    // the hands rise nearly straight up, drifting back over the shoulders at the end
    const wrist = [w0[0] + (w1[0] - w0[0]) * e, w0[1] + (w1[1] - w0[1]) * e, w0[2] + (w1[2] - w0[2]) * e];
    const hint = V.norm(G.lerp([ENV('HX', -0.6), -1, ENV('HZ', 0)], [ENV('EX', -0.3), -1, ENV('EZ', 0.3)], f));
    return { wrist, elbow: F.elbowFor(S, wrist, hint), wElbow: 1, palm: [1, 0, 0], wPalm: 2, guess: { plane: 0, elev: 90, axial: 80, flex: 90, pron: 0 } };
  },
});
const FS = [0, 0.2, 0.4, 0.6, 0.8, 1];
const { poses: keys, err } = G.armPath(base, st.contacts, spec, FS);
const { poses, keyframes } = G.repKeys(meta, keys, FS);
const ex = H.module_(meta, st.contacts, poses, keyframes);
ex.props = B5.bandProps({ anchorJoint: 'toe_r', color: B5.COLOR.medium });
const rep = G.bandCheck('band-behind-neck-shoulder-press', ex, { minLine: 0.5, skip: /^(hand|thumb|forearm|foot)_/ });
const N = FS.length - 1, Wb = L.fk(poses.k0, st.contacts), Wt = L.fk(poses[`k${N}`], st.contacts), set = H.setKin(ex), d = G.d0;
set('Shoulder elevation', 'setup', `${d(G.humElev(Wb))} with the hands behind the neck`); set('Shoulder elevation', 'peak', `${d(G.humElev(Wt))} at lockout`);
set('Elbow flexion', 'setup', d(G.elbowAng(Wb))); set('Elbow flexion', 'peak', `${d(G.elbowAng(Wt))} (nearly straight)`);
set('Trunk', 'setup', `Standing tall (${d(G.trunkFromVertical(Wb))} from vertical), feet ${2 * STANCE} cm apart, knees soft`); set('Trunk', 'peak', 'Unchanged (no lean back)');
set('Band', 'setup', `One band per hand under the ball of each foot; strands ${rep.strand[0]} cm`); set('Band', 'peak', `Strands ${rep.strand[1]} cm at lockout; at least ${r1(rep.line.d)} cm from the body`);
set('Tempo', 'setup', 'Pause 0.6 s behind the neck'); set('Tempo', 'peak', '1.1 s up, 0.4 s lockout, 1.8 s down, 0.4 s pause');
console.log(`Band Behind Neck Shoulder Press: wrote ${L.write(ex)}\n  err ${JSON.stringify(err)}\n  ${JSON.stringify(rep)}`);
