// Bodyweight Row in Doorway: standing in a
// doorway with the feet just inside the frame, each hand holding a door jamb at chest height (neutral grip, thumbs up), the
// body straight from the heels and leaning back on long arms; row the chest into the doorway by driving the elbows back past
// the ribs and squeezing the shoulder blades, then lean back slowly. The hands stay fixed on the frame while the body turns
// about the heels (b8-56 doorRow on gear-g3-bars leanRow, style 'fixed'). Box props draw the two jambs and the head of the
// frame. Bilateral.
const L = require('./lib');
const { V, r1 } = L;
const P = require('./families/b8-56');
const ID = 'bodyweight-row-in-doorway', ENV = (k, d) => +(process.env[k] ?? d);
const ROW = require('./families/b8-56-rowmeta');
const meta = P.meta(ROW.spec({
  id: ID, name: 'Bodyweight Row in Doorway', url: '',
  aliases: ['Doorway row', 'Door frame row', 'Door jamb row'], equipment: ['Body weight', 'Sturdy door frame'],
  setup: 'Stand in the doorway, feet just inside the frame, hold a jamb with each hand at chest height and lean back with straight arms and a straight body.',
  extraMistake: ['Hands slipping on the frame', 'Grip the jamb edges firmly (dry hands); keep the lean modest at first.'],
  caution: 'Use a solid frame with an edge you can grip; dry hands; keep the lean modest at first.',
}));
const HZ = ENV('HZ', 27);
const res = P.doorRow(meta, { alphaT: ENV('AT', 70), HU: ENV('HU', -14), HN: ENV('HN', 14), HZ, elbowZ: 10 });
const { ex, lp, alphaB, alphaT, contacts, poses, N, timing, Ht } = res;
const fails = res.fails.slice();
const JZ = r1(Ht[2] + 5.5), JX = r1(Ht[0]), HEAD = 205;
ex.props = [{ id: 'jamb_r', kind: 'box', center: [JX, 0, r1(JZ + 3)], size: [12, HEAD, 6] }, { id: 'jamb_l', kind: 'box', center: [JX, 0, r1(-JZ - 3)], size: [12, HEAD, 6] },
  { id: 'frame_head', kind: 'box', center: [JX, HEAD, 0], size: [12, 8, r1(2 * JZ + 12)] }];
const clr = res.boxClear(ex.props);
if (clr.d < 0) fails.push(`body into the frame (${JSON.stringify(clr)})`);
ex.props.push({ id: 'grip_helper', kind: 'rings', center: [0, 0, 0], size: [1, 1, 1], params: { role: 'grip' } });
const Wb = L.fk(poses.r0, contacts), Wt = L.fk(poses[`r${N}`], contacts);
ROW.kin(ex, { alphaB, alphaT, Wb, Wt, timing, elbowDeg: res.elbowDeg, grip: `Neutral grip on the door jambs, hands ${Math.round(2 * HZ)} cm apart at ${Math.round(Ht[1])} cm (doorway ${Math.round(2 * JZ)} cm)`, peakNote: 'chest into the doorway' });
const pk = P.measureRange(ex, meta, { name: 'rootTravel', pad: 3 });
fails.push(...P.check(ex, {}).bad.filter((b) => !/slides|peak/.test(b)));
console.log(`Bodyweight Row in Doorway: wrote ${L.write(ex)}\n  ${JSON.stringify({ alpha: [alphaB, alphaT], Ht: Ht.map(r1), gripErr: res.worst, clr, hand2: r1(lp.hand2), sweep: { floor: res.sweep.floor, slide: res.sweep.slide }, pk })}`);
res.report(ID, fails);
