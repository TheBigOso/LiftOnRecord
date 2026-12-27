// Gear: a machine drawn from a list of plain solids, for exercises whose movement and equipment were first modelled in
// Blender (GYM-400, the 47 machine and Smith exercises). A style of the lever machine (GEAR.prop('lever_machine') with
// params.solids); a lever machine without params.solids is drawn as before.
//
// Prop: { id, kind: 'lever_machine', center, params: { solids, sig, path } }
//  - solids: [{ id, parts, move? }]. Each solid is one named node. All lengths are prop cm (+X forward, +Y up).
//      parts: { k: 'box',  m, c: [x, y, z], s: [x, y, z], q?: [w, x, y, z] }
//             { k: 'tube', m, p: [[x, y, z], ...], r: radius or one radius per point }
//             { k: 'disc', m, c, a: axis, r, h }
//             { k: 'ball', m, c, r }
//      m is one of the MATERIAL names below.
//      move: where the solid is at each row of sig: [x, y, z, qw, qx, qy, qz, stretch along Y], applied to the parts as built
//  - path: rig joints that describe the body position; sig: their coordinates (rig cm) at each keyframe.
// A gear plug-in is told the pose of the body, not the time, so the moving parts are placed by finding where the body is on
// its own path (the nearest point between two neighbouring rows) and blending the two matching rows of `move`.
// On a one-sided exercise the export draws a mirrored twin for the other side: its id ends in "_left".
// The exercises are put together by build/families/m47.js.
{
  const MATERIAL = {
    Steel: { color: 0x9aa1aa, roughness: 0.35, metalness: 0.75 }, Frame: { color: 0x2b3038, roughness: 0.5, metalness: 0.3 },
    Black: { color: 0x17191d, roughness: 0.6, metalness: 0 }, Pad: { color: 0x33373f, roughness: 0.8, metalness: 0 },
    Orange: { color: 0xff7a1a, roughness: 0.5, metalness: 0 }, Mat: { color: 0x3b4048, roughness: 0.9, metalness: 0 },
  };
  const BEVEL = 0.6; // cm, on the rim of a disc

  // a round bar through the points, with flat ends
  function tubeGeometry(THREE, U, points, radius, sides) {
    const P = points.map((p) => new THREE.Vector3(p[0] * U, p[1] * U, p[2] * U)), pos = [], idx = [], last = P.length - 1;
    const rad = (i) => (Array.isArray(radius) ? radius[i] : radius) * U;
    const x = new THREE.Vector3(), y = new THREE.Vector3(), d = new THREE.Vector3(), v = new THREE.Vector3();
    const ring = (i) => { for (let k = 0; k < sides; k++) { const a = (k / sides) * Math.PI * 2; v.copy(P[i]).addScaledVector(x, Math.cos(a) * rad(i)).addScaledVector(y, Math.sin(a) * rad(i)); pos.push(v.x, v.y, v.z); } };
    const cap = (i, flip) => { const o = pos.length / 3; ring(i); for (let k = 1; k < sides - 1; k++) idx.push(...(flip ? [o, o + k + 1, o + k] : [o, o + k, o + k + 1])); };
    P.forEach((p, i) => {
      d.subVectors(P[Math.min(i + 1, last)], P[Math.max(i - 1, 0)]).normalize();
      if (!i) x.set(0, 1, 0).cross(d).lengthSq() < 0.05 ? x.set(1, 0, 0) : x.normalize();
      x.addScaledVector(d, -x.dot(d)).normalize(); y.crossVectors(d, x);
      if (!i) cap(0, true);
      const o = pos.length / 3; ring(i);
      if (i) { const b = o - sides; for (let k = 0; k < sides; k++) { const n = (k + 1) % sides; idx.push(b + k, b + n, o + n, b + k, o + n, o + k); } }
      if (i === last) cap(last, false);
    });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
  }
  function partGeometry(THREE, U, p) {
    if (p.k === 'tube') return tubeGeometry(THREE, U, p.p, p.r, 14);
    if (p.k === 'disc') { const a = new THREE.Vector3(...p.a).normalize().toArray(), b = Math.min(BEVEL, p.h / 3), at = (t) => p.c.map((c, i) => c + a[i] * t); return tubeGeometry(THREE, U, [at(-p.h / 2), at(-p.h / 2 + b), at(p.h / 2 - b), at(p.h / 2)], [p.r - b, p.r, p.r, p.r - b], 28); }
    const g = p.k === 'ball' ? new THREE.SphereGeometry(p.r * U, 16, 10) : new THREE.BoxGeometry(...p.s.map((s) => s * U));
    if (p.q) g.applyQuaternion(new THREE.Quaternion(p.q[1], p.q[2], p.q[3], p.q[0]));
    return g.translate(p.c[0] * U, p.c[1] * U, p.c[2] * U);
  }
  // one mesh per material, so a machine of forty pieces is a handful of draws
  function joined(THREE, geometries) {
    const pos = [], nor = [], idx = [];
    for (const g of geometries) { const o = pos.length / 3; for (const v of g.attributes.position.array) pos.push(v); for (const v of g.attributes.normal.array) nor.push(v); for (const i of g.index.array) idx.push(i + o); g.dispose(); }
    const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); out.setIndex(idx); return out;
  }
  function build(pr, ctx) {
    const { THREE, U } = ctx, g = new THREE.Group(), side = new THREE.Group(), c = pr.center || [0, 0, 0], left = /_left$/.test(pr.id);
    side.name = 'machine'; if (left) side.scale.z = -1; side.position.set(-c[0] * U, -c[1] * U, -c[2] * U); g.add(side);
    const moving = [];
    for (const s of pr.params.solids) {
      const node = new THREE.Group(), by = {}; node.name = s.id; side.add(node);
      for (const p of s.parts) (by[p.m] || (by[p.m] = [])).push(partGeometry(THREE, U, p));
      for (const m in by) node.add(new THREE.Mesh(joined(THREE, by[m]), new THREE.MeshStandardMaterial({ ...MATERIAL[m], side: left ? THREE.DoubleSide : THREE.FrontSide })));
      if (s.move) { node.userData.move = s.move; moving.push(node); }
    }
    g.userData.moving = moving; g.userData.solids = true;
    return g;
  }
  // the body position as one long vector: the listed joints, plus a point in front of the face so a nod or tilt counts
  function bodyAt(V, Q, W, path) { const out = []; for (const j of path) out.push(...(j === 'face' ? V.add(W.head_c1.p, Q.rot(W.head_c1.q, [20, 20, 0])) : W[j].p)); return out; }
  function update(obj, live) {
    const { sig, path } = live.pr.params, { THREE, U } = live, b = bodyAt(live.V, live.Q, live.W, path);
    let best = Infinity, row = 0, f = 0;
    for (let i = 0; i < sig.length - 1; i++) {
      const A = sig[i], B = sig[i + 1]; let dd = 0, dot = 0;
      for (let k = 0; k < b.length; k++) { const e = B[k] - A[k]; dd += e * e; dot += e * (b[k] - A[k]); }
      const t = dd > 1e-9 ? Math.max(0, Math.min(1, dot / dd)) : 0; let err = 0;
      for (let k = 0; k < b.length; k++) { const e = A[k] + (B[k] - A[k]) * t - b[k]; err += e * e; }
      if (err < best - 1e-9) { best = err; row = i; f = t; }
    }
    const qa = new THREE.Quaternion(), qb = new THREE.Quaternion();
    for (const node of obj.userData.moving) {
      const A = node.userData.move[row], B = node.userData.move[row + 1], mix = (i) => A[i] + (B[i] - A[i]) * f;
      node.position.set(mix(0) * U, mix(1) * U, mix(2) * U);
      node.quaternion.copy(qa.set(A[4], A[5], A[6], A[3]).slerp(qb.set(B[4], B[5], B[6], B[3]), f)); node.scale.set(1, mix(7), 1);
    }
  }
  const prev = GEAR.props.lever_machine;
  GEAR.props.lever_machine = {
    ...prev,
    build(pr, ctx) { return pr.params && pr.params.solids ? build(pr, ctx) : prev.build(pr, ctx); },
    update(obj, live) { if (obj.userData.solids) update(obj, live); else if (prev.update) prev.update(obj, live); },
  };
}
