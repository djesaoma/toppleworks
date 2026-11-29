'use strict';
(function (T, M) {
  function advance(app, count, score = true) {
    for (let i = 0; i < count; i++) { app.sim.step(); if (score) T.updateChallenge(app, T.STEP); app.effects.update(T.STEP); }
  }
  function bridgeScene(app) {
    T.setupLevel(app, 'bridge');
    const deck = app.sim.parts.filter(b => b.plugin.kind === 'beam');
    for (const b of deck) T.togglePin(app.sim, b);
    for (let i = 0; i < 4; i++) {
      const x = 454 + i * 120, y = 378 + Math.abs(i - 1.5) * 24;
      const top = T.spawnPart(app.sim, 'beam', x, y, i < 2 ? -.19 : .19);
      T.addRope(app.sim, deck[i], top, { x: x - 45, y: 470 }, { x: x - 45, y });
      T.addRope(app.sim, deck[i], top, { x: x + 45, y: 470 }, { x: x + 45, y });
      T.togglePin(app.sim, top);
    }
    T.startTest(app); advance(app, 72);
    const crate = T.spawnPart(app.sim, 'wood', 944, 360, .6); M.Body.setVelocity(crate, { x: -3, y: -2 });
    advance(app, 5, false);
    app.screen = 'title'; app.testActive = false; app.finished = false;
  }
  T.stageShot = function (name, seed, app) {
    app.staged = true; app.effects.noiseSeed(seed);
    const random = T.random(seed), variation = Math.floor(random() * 4);
    if (name === 'start') bridgeScene(app);
    else if (name === 'play') {
      T.setupLevel(app, 'tower');
      const supports = [app.sim.parts[1], app.sim.parts[4]]; supports.forEach(b => app.sim.remove(b));
      T.startTest(app); advance(app, 86 + variation);
      app.notice = 'SWING TEST / the open right leg buckles under the load';
    } else if (name === 'build') {
      T.setupLevel(app, 'free'); app.sim.clear(); app.sim.bounds(false);
      for (const x of [520, 660]) { const wheel = T.spawnPart(app.sim, 'wheel', x, 543); T.togglePin(app.sim, wheel); }
      for (const x of [530, 650]) { const beam = T.spawnPart(app.sim, 'beam', x, 510); T.togglePin(app.sim, beam); }
      T.spawnPart(app.sim, 'wood', 575, 477); T.spawnPart(app.sim, 'metal', 670, 477);
      const falling = T.spawnPart(app.sim, 'beam', 812, 303, -.4); M.Body.setVelocity(falling, { x: -3, y: 2 });
      T.spawnPart(app.sim, 'rubber', 922, 392);
      advance(app, 17 + variation, false); app.frozen = true; app.tools.run(app, 'beam');
      app.pointer = { x: 755, y: 390 }; app.selected = app.sim.parts[4]; app.notice = 'BUILD BENCH / Shift snaps to 10 px · R rotates 15° · arrows nudge 1 px';
    } else {
      T.setupLevel(app, 'demolition'); T.startTest(app);
      T.launchBall(app, { x: 770, y: 505 }); advance(app, 95 + variation);
      app.screen = app.finished ? 'over' : 'play';
    }
    app.staged = true; app.effects.noiseSeed(seed); app.paused = false;
  };
})(window.Toppleworks, window.Matter);
