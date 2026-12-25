// Bodyweight Row Door Handle: an open door,
// the athlete facing its edge, holding the handle on each side of the door (hands close together, neutral grip, thumbs up),
// feet either side of the door (straddling it) with the heels down, leaning back with the body straight and the arms long; row the chest toward
// the door edge by driving the elbows back past the ribs and squeezing the shoulder blades, then lower back to long arms.
// The hands stay fixed on the handles while the body turns about the heels (b8-56 doorRow on gear-g3-bars leanRow, style
// 'fixed'). The door is a thin box prop with a small box for each handle. Bilateral.
const L = require('./lib');
const { V, r1 } = L;
const H = require('./families/hips');
const P = require('./families/b8-56');
const ID = 'bodyweight-row-door-handle', ENV = (k, d) => +(process.env[k] ?? d);
const ROW = require('./families/b8-56-rowmeta');
const meta = P.meta(ROW.spec({
  id: ID, name: 'Bodyweight Row Door Handle', url: '',
  aliases: ['Door handle row', 'Door knob row', 'Towel-free door row'], equipment: ['Body weight', 'Open door with a handle on both sides (wedge or lock it so it cannot swing)'],
  setup: 'Open the door, wedge it, and face its edge; hold both handles (one each side), feet either side of the door, lean back with straight arms and a straight body.',
  extraMistake: ['Door swinging or the handle turning', 'Wedge the door open with the latch side toward you and use a sturdy handle; test it before leaning back.'],
  caution: 'Only use a solid door with sturdy handles; wedge it so it cannot swing, and straddle it with the feet.',
}));
const HZ = ENV('HZ', 8);
const res = P.doorRow(meta, { alphaT: ENV('AT', 70), HU: ENV('HU', -24), HN: ENV('HN', 16), HZ, elbowZ: 6 });
const { ex, lp, alphaB, alphaT, contacts, poses, N, timing, Ht } = res;
const fails = res.fails.slice();
// the door: thin slab in the x-y plane at z = 0, its edge just in front of the handles; a small box for each handle
const EDGE = r1(Ht[0] - ENV('KE', 5)), DOOR_T = 4, HY = r1(Ht[1]);
ex.props = [{ id: 'door', kind: 'box', center: [r1(EDGE + 42), 0, 0], size: [84, 203, DOOR_T] },
  { id: 'handle_r', kind: 'box', center: [r1(Ht[0] + 2), r1(HY - 2), r1((DOOR_T / 2 + HZ) / 2)], size: [3, 4, r1(HZ - DOOR_T / 2)] },
  { id: 'handle_l', kind: 'box', center: [r1(Ht[0] + 2), r1(HY - 2), -r1((DOOR_T / 2 + HZ) / 2)], size: [3, 4, r1(HZ - DOOR_T / 2)] }];
const clr = res.boxClear(ex.props.slice(0, 1));
if (clr.d < 0) fails.push(`body into the door (${JSON.stringify(clr)})`);
ex.props.push({ id: 'grip_helper', kind: 'rings', center: [0, 0, 0], size: [1, 1, 1], params: { role: 'grip' } });
const Wb = L.fk(poses.r0, contacts), Wt = L.fk(poses[`r${N}`], contacts);
ROW.kin(ex, { alphaB, alphaT, Wb, Wt, timing, elbowDeg: res.elbowDeg, grip: `Neutral grip on the two door handles, hands ${Math.round(2 * HZ)} cm apart at ${Math.round(HY)} cm`, peakNote: 'chest to the door edge' });
const pk = P.measureRange(ex, meta, { name: 'rootTravel', pad: 3 });
fails.push(...P.check(ex, {}).bad.filter((b) => !/slides|peak/.test(b)));
console.log(`Bodyweight Row Door Handle: wrote ${L.write(ex)}\n  ${JSON.stringify({ alpha: [alphaB, alphaT], Ht: Ht.map(r1), gripErr: res.worst, clr, hand2: r1(lp.hand2), sweep: { floor: res.sweep.floor, slide: res.sweep.slide }, pk })}`);
res.report(ID, fails);
