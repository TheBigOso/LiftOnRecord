// Resistance Band Lying Bent Knee Raise:
// the lying knee raise against a band. Supine on a mat, arms by the
// sides palms down (planted hands), legs long with the heels hovering just off the mat. A band is looped low round a rack
// upright beyond the feet and round both ankles, so it pulls the legs away. Bend the knees and draw them in toward the
// chest against the band (hips about 115 degrees), pause, then push the legs back out long, slowly, to the hover. The
// pelvis stays on the mat. Bilateral. Built from the lying knee raise author (b6-16 supine base) with the band added: a
// body-mounted band from the upright's anchor to both ankles (attach ankle_r with ankle_l).
const L = require('./lib');
const { V } = L;
const D = require('./families/b7-09');
const EQ = require('./families/equip');

const meta = D.mkMeta('lying-knee-raise', {
  id: 'resistance-band-lying-bent-knee-raise', name: 'Resistance Band Lying Bent Knee Raise', url: '',
  aliases: ['Band lying knee tuck', 'Banded lying knee raise', 'Resistance band knee-in, lying'],
  exercise: { equipment: ['Resistance band', 'Rack or sturdy low anchor', 'Exercise mat (optional)'] },
  labels: ['Hover, band taut', 'Knees to the chest', 'Pause', 'Extend the legs slowly', 'Hover'],
  cues: [
    'Loop a band low round an upright beyond your feet and round both ankles. Lie flat, arms by your sides palms down, legs straight, heels just off the mat with the band taut.',
    'Bend the knees and draw them in toward the chest against the band; the low back stays on the mat.',
    'Pause with the knees over the chest.',
    'Push the legs back out long, slowly, resisting the band, to the hover.',
    'Heels stay just off the mat; next rep.',
  ],
  mistakes: [
    ['Low back arching off the mat as the legs go out', 'Brace and press the low back down; shorten the range if needed.'],
    ['Letting the band snap the legs out', 'Extend slowly, about 1.5 s.'],
    ['Pushing hard into the floor with the hands', 'The hands only steady you.'],
    ['Curling the pelvis up', 'Keep the pelvis on the mat; that would be a reverse crunch.'],
    ['Heels dropping to rest on the mat', 'Keep them just off the mat between reps.'],
  ],
  safety: { cautions: ['Low back pain or the back arching: keep the knees more bent and shorten the range (clinical opinion).', 'Check the band for nicks or tears and make sure it cannot slip off the upright or the ankles.'], regressions: ['Lying knee raise without the band.', 'Heels touch down between reps.'], progressions: ['Stronger band, or the anchor further away.', 'Slower extension.'] },
});
const ex = D.rebase(D.runAuthor('lying-knee-raise'), meta);
const rk = EQ.rack({ x: 150, z: -60, width: 120, hookY: 100, facing: -1, id: 'rack' }); // one upright on the midline
const anchor = [147, 12, 0];
ex.props = ex.props.concat(rk.prop, { id: 'band', kind: 'band', color: '#d9534f', anchor, attach: { joint: 'ankle_r', with: 'ankle_l' } });
// band strands anchor -> each ankle joint, clear of the body (feet skipped: the band loops round them)
let line = { d: 1e9 }, len = [1e9, -1e9];
D.measureRange(ex, meta, { pad: 4 });
const rep = D.check(ex, { planted: ['arm_r', 'arm_l'] });
{ const tl = L.R.buildTimeline(ex);
  for (let i = 0; i <= 200; i++) { const t = (i / 200) * tl.duration, W = L.R.evalPose(L.rig, tl.pose(t), ex.contacts);
    for (const s of ['r', 'l']) { const c = EQ.lineClear(W, anchor, W[`ankle_${s}`].p, 0.6, { skip: /^(foot|toe|shank)_/ }); if (c.d < line.d) line = { d: +c.d.toFixed(2), id: c.id, t: +t.toFixed(2) }; const l = V.len(V.sub(W[`ankle_${s}`].p, anchor)); len = [Math.min(len[0], l), Math.max(len[1], l)]; } } }
rep.band = line; rep.bandLen = len.map(Math.round);
if (line.d < 0.3) rep.bad.push(`band through the body ${JSON.stringify(line)}`);
D.setKin(ex, 'Tempo', 'setup', 'Hover 0.5 s, band taut');
D.finish(ex, rep, 'Resistance Band Lying Bent Knee Raise');
