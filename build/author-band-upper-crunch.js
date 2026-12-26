// Band Upper Crunch:
// a floor crunch against a band. Lying on the back on a mat, knees bent about 90 degrees,
// feet flat (planted leg contacts). A rack stands behind the head with a band looped low round each upright; the hands
// hold the band handles beside the head (elbows wide), so the strands run back from the hands to the uprights. Curl the
// head, shoulders and shoulder blades off the mat against the band while the low back and pelvis stay down (upper-
// abdominal emphasis), squeeze, lower slowly. Bilateral. Built from the crunch author (core-a lie and spine curl) with the
// band props added (build/families/b5-bandpull.js rackPair, checks in build/families/b7-09.js).
const L = require('./lib');
const D = require('./families/b7-09');
const B = require('./families/b5-bandpull');

const meta = D.mkMeta('crunch', {
  id: 'band-upper-crunch', name: 'Band Upper Crunch', url: '',
  aliases: ['Banded crunch', 'Resistance band floor crunch', 'Band-resisted upper crunch'],
  exercise: { equipment: ['Resistance band', 'Rack or sturdy anchor', 'Exercise mat (optional)'], bodyPart: 'Waist (upper abdominals)' },
  labels: ['Set up, band taut', 'Curl up', 'Squeeze', 'Lower', 'Reset'],
  cues: [
    'Loop a band low round the uprights of a rack behind your head. Lie on your back, knees bent about 90 degrees, feet flat; hold the band handles beside your head, elbows wide, band taut.',
    'Breathe out and curl the head, shoulders and shoulder blades off the mat against the band; ribs toward the hips.',
    'Short squeeze at the top. Low back stays on the mat; the hands stay beside the head and do not pull on it.',
    'Breathe in and lower slowly against the band, shoulder blades first, head last.',
    'Head rests briefly with the band still taut; repeat.',
  ],
  mistakes: [
    ['Pulling the head forward with the hands', 'Keep the hands beside the head; the abs lift the trunk.'],
    ['Lifting the low back off the mat', 'Curl only the upper back; the pelvis stays down.'],
    ['Letting the band yank you back down', 'Lower under control, about 1.5 s.'],
    ['Elbows collapsing in toward the face', 'Keep the elbows wide.'],
    ['Holding the breath', 'Breathe out on the way up.'],
  ],
  safety: { cautions: ['Neck discomfort: keep the chin slightly tucked and the hands beside (not pulling on) the head (clinical opinion).', 'Low back pain: reduce the range (clinical opinion).', 'Check the band for nicks or tears and make sure it cannot slip off the uprights; keep the face out of its line.'], regressions: ['Floor crunch without the band.'], progressions: ['Stronger band.', 'Longer squeeze at the top.'] },
});
const ex = D.rebase(D.runAuthor('crunch'), meta);
const pr = B.rackPair({ x: -115, y: 16, width: 60, behind: true });
ex.props = ex.props.concat(pr.rack, pr.bands || []);
const rep = D.check(ex, { planted: ['leg_r', 'leg_l'], bands: true });
D.setKin(ex, 'Tempo', 'setup', 'Lying 0.8 s, band taut');
D.finish(ex, rep, 'Band Upper Crunch');
