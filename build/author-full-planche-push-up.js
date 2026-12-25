// Full Planche Push-up: a push-up
// held in a full planche on the floor. Palms flat by the waist with the fingers turned back and out, arms straight, the
// body straight and level with the feet off the floor and the shoulders far in front of the hands; bend the elbows back
// along the body and lower the level body until the chest is close to the floor, then press back up without piking.
// Bilateral. Hands planted; the whole-body centre of mass is kept over the hands in every key. Built by
// build/families/b8-61.js planchePush.
const meta = require('./meta/full-planche-push-up.json');
module.exports = { ex: require('./families/b8-61').planchePush(meta) };
