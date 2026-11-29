'use strict';
(function (T, M) {
  const C = T.COLORS;
  T.MATERIALS = {
    beam: { name: 'Wood beam', w: 124, h: 20, density: .0015, friction: .65, restitution: .08, color: C.wood },
    wood: { name: 'Wood box', w: 48, h: 48, density: .0018, friction: .7, restitution: .08, color: C.woodBox },
    metal: { name: 'Metal box', w: 48, h: 48, density: .005, friction: .45, restitution: .06, color: C.metal },
    rubber: { name: 'Rubber ball', r: 25, density: .0013, friction: .8, restitution: .8, color: C.rubber },
    steel: { name: 'Steel ball', r: 29, density: .009, friction: .3, restitution: .18, color: C.metalDark },
    wheel: { name: 'Wheel', r: 29, density: .0025, friction: .95, restitution: .12, color: C.wheel }
  };
  T.spawnPart = function (sim, kind, x, y, angle = 0) {
    const m = T.MATERIALS[kind]; if (!m || sim.parts.length >= T.MAX_PARTS) return null;
    const options = { density: m.density, friction: m.friction, frictionStatic: .9, restitution: m.restitution, frictionAir: .006, sleepThreshold: 80, angle, label: kind };
    const b = m.r ? M.Bodies.circle(x, y, m.r, options) : M.Bodies.rectangle(x, y, m.w, m.h, options);
    b.plugin = { kind, w: m.w, h: m.h, r: m.r, color: m.color, built: true };
    sim.parts.push(b); return sim.add(b);
  };
  function endpoint(body, point) { return body ? { x: point.x - body.position.x, y: point.y - body.position.y } : { ...point }; }
  T.addRope = function (sim, a, b, pa, pb) {
    if (sim.links.length >= 240 || (a === b && a)) return null;
    const rope = M.Constraint.create({ bodyA: a, bodyB: b, pointA: endpoint(a, pa), pointB: endpoint(b, pb), stiffness: .88, damping: .08, label: 'rope' });
    sim.links.push(rope); sim.add(rope); return rope;
  };
  T.togglePin = function (sim, body) {
    if (!body || body.plugin.hazard) return;
    const old = sim.links.find(c => c.label === 'pin' && c.bodyB === body);
    if (old) { M.Composite.remove(sim.world, old); sim.links.splice(sim.links.indexOf(old), 1); M.Sleeping.set(body, false); return; }
    const pin = M.Constraint.create({ pointA: { ...body.position }, bodyB: body, pointB: { x: 0, y: 0 }, length: 0, stiffness: 1, damping: .1, label: 'pin' });
    sim.links.push(pin); sim.add(pin);
  };
})(window.Toppleworks, window.Matter);
