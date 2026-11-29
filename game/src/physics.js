'use strict';
(function (T, M) {
  T.createPhysics = function () {
    const engine = M.Engine.create({ enableSleeping: true, positionIterations: 10, velocityIterations: 8, constraintIterations: 4 });
    engine.gravity.y = 1;
    const sim = { engine, world: engine.world, parts: [], links: [], terrain: [], mouse: null };
    sim.add = function (body) { M.Composite.add(sim.world, body); return body; };
    sim.clear = function () {
      M.Composite.clear(sim.world, false); M.Engine.clear(engine);
      engine.timing.timestamp = 0;
      sim.parts.length = 0; sim.links.length = 0; sim.terrain.length = 0;
      if (sim.mouse) { sim.mouse.body = null; sim.mouse.constraint.bodyB = null; sim.add(sim.mouse); }
    };
    sim.platform = function (x, y, w, h) {
      const body = M.Bodies.rectangle(x, y, w, h, { isStatic: true, friction: 0.85, label: 'terrain' });
      body.plugin = { terrain: true, w, h }; sim.terrain.push(body); return sim.add(body);
    };
    sim.bounds = function (gap) {
      sim.platform(-30, 300, 60, 900); sim.platform(1310, 300, 60, 900);
      if (gap) { sim.platform(215, 624, 430, 100); sim.platform(1065, 624, 430, 100); sim.platform(640, 750, 430, 40); }
      else sim.platform(640, 624, 1280, 100);
    };
    sim.step = function () { M.Engine.update(engine, T.STEP); };
    sim.at = function (p) { return M.Query.point(sim.parts, p).reverse()[0] || null; };
    sim.remove = function (body) {
      if (!body || !sim.parts.includes(body)) return;
      for (const link of sim.links.slice()) if (link.bodyA === body || link.bodyB === body) { M.Composite.remove(sim.world, link); sim.links.splice(sim.links.indexOf(link), 1); }
      M.Composite.remove(sim.world, body); sim.parts.splice(sim.parts.indexOf(body), 1);
    };
    return sim;
  };
})(window.Toppleworks, window.Matter);
