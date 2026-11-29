'use strict';
(function (T, M) {
  T.CHALLENGES = [
    { id: 'bridge', name: '01 / LOAD LAB', title: 'Bridge', goal: 'Span the gap. Hold the weight for 5 seconds.', color: T.COLORS.accent },
    { id: 'tower', name: '02 / SWING LAB', title: 'Tower', goal: 'Build tall. Survive the wrecking ball.', color: T.COLORS.accent },
    { id: 'demolition', name: '03 / IMPACT LAB', title: 'Demolition', goal: 'Topple 75% of the frame with three balls.', color: T.COLORS.accent },
    { id: 'free', name: '04 / YOUR BENCH', title: 'Free Play', goal: 'No rules. Just gravity and a good idea.', color: T.COLORS.accent }
  ];
  T.canEdit = app => app.screen === 'play' && !app.testActive && !app.finished && app.challenge !== 'demolition';
  T.setupLevel = function (app, id) {
    if (!T.CHALLENGES.some(c => c.id === id)) id = 'free';
    const sim = app.sim; sim.clear(); sim.bounds(id === 'bridge');
    Object.assign(app, { challenge: id, screen: 'play', progress: 0, score: 0, testTime: 0, holdTime: 0, testState: 'build', testActive: false, finished: false, paused: false, frozen: false, selected: null, drag: null, ropeStart: null, target: [], ammo: 3, shots: 0, shotAge: 0, initialHeight: 0, hitTower: false, notice: '', blueprint: null, angle: 0, pointer: null });
    app.effects?.clear();
    if (id === 'bridge') {
      for (const x of [406, 874]) { T.spawnPart(sim, 'wood', x, 550); T.spawnPart(sim, 'wood', x, 502); }
      for (const x of [454, 574, 694, 814]) T.spawnPart(sim, 'beam', x, 470);
      for (let i = 4; i < 7; i++) {
        const a = sim.parts[i], b = sim.parts[i + 1], p = { x: (a.position.x + b.position.x) / 2, y: 470 };
        T.addRope(sim, a, b, p, p);
      }
      app.notice = 'The deck is hinged. Add ropes or braces before dropping the weight.';
    } else if (id === 'tower' || id === 'demolition') {
      for (let i = 0; i < 5; i++) {
        const y = 550 - i * 68;
        app.target.push(T.spawnPart(sim, 'wood', 728, y)); app.target.push(T.spawnPart(sim, 'wood', 812, y));
        app.target.push(T.spawnPart(sim, 'beam', 770, y - 34));
      }
      if (id === 'tower') {
        const wreck = T.spawnPart(sim, 'steel', 1120, 295);
        M.Body.scale(wreck, 1.35, 1.35); wreck.plugin.r *= 1.35;
        wreck.plugin.hazard = true; wreck.label = 'wrecking ball';
        const rope = M.Constraint.create({ pointA: { x: 1020, y: 120 }, bodyB: wreck, length: Math.hypot(100, 175), stiffness: .99, damping: .001, label: 'swing' });
        sim.links.push(rope); sim.add(rope);
        app.notice = 'Build higher or brace the base. Only ground-level parts can be anchored.';
      } else app.notice = 'Three balls. Choose Test build, then click your target.';
    } else {
      for (const x of [620, 744]) T.spawnPart(sim, 'beam', x, 510);
      T.spawnPart(sim, 'wood', 568, 550); T.spawnPart(sim, 'wood', 796, 550);
      T.spawnPart(sim, 'rubber', 670, 471); T.spawnPart(sim, 'wheel', 918, 545);
    }
  };
  function captureBuild(app) {
    const parts = app.sim.parts;
    return {
      id: app.challenge,
      parts: parts.map(b => ({ kind: b.plugin.kind, x: b.position.x, y: b.position.y, angle: b.angle, hazard: !!b.plugin.hazard, label: b.label, r: b.plugin.r })),
      links: app.sim.links.map(c => ({ a: parts.indexOf(c.bodyA), b: parts.indexOf(c.bodyB), pa: M.Constraint.pointAWorld(c), pb: M.Constraint.pointBWorld(c), length: c.length, label: c.label, stiffness: c.stiffness, damping: c.damping }))
    };
  }
  T.rebuild = function (app) {
    const saved = app.blueprint;
    T.setupLevel(app, app.challenge);
    if (!saved || saved.id !== app.challenge) return;
    app.sim.clear(); app.sim.bounds(app.challenge === 'bridge');
    for (const p of saved.parts) {
      const b = T.spawnPart(app.sim, p.kind, p.x, p.y, p.angle);
      if (p.r && b.plugin.r !== p.r) { M.Body.scale(b, p.r / b.plugin.r, p.r / b.plugin.r); b.plugin.r = p.r; }
      b.plugin.hazard = p.hazard; b.label = p.label;
    }
    for (const link of saved.links) {
      const c = T.addRope(app.sim, app.sim.parts[link.a] || null, app.sim.parts[link.b] || null, link.pa, link.pb);
      if (c) Object.assign(c, { label: link.label, length: link.length, stiffness: link.stiffness, damping: link.damping });
    }
    app.target = app.sim.parts.filter(b => !b.plugin.hazard); app.blueprint = saved;
    app.notice = 'Your original build is back. Change a joint, then test again.';
  };
  T.startTest = function (app) {
    if (app.challenge === 'free' || app.finished || app.testActive || app.screen === 'title') return;
    if (app.challenge === 'bridge' && app.sim.parts.length >= T.MAX_PARTS) { app.notice = 'Remove a part to make room for the test weight.'; return; }
    app.blueprint = captureBuild(app);
    Object.assign(app, { testActive: true, testState: 'test', testTime: 0, holdTime: 0, progress: 0, paused: false, frozen: false, drag: null, selected: null, notice: '', screen: 'play' });
    if (app.sim.mouse) { app.sim.mouse.constraint.bodyB = null; app.sim.mouse.body = null; app.sim.mouse.mouse.button = -1; }
    for (const b of app.sim.parts) M.Sleeping.set(b, false);
    if (app.challenge === 'bridge') {
      app.weight = T.spawnPart(app.sim, 'steel', 640, 250); app.weight.plugin.hazard = true;
    } else if (app.challenge === 'tower') {
      app.target = app.sim.parts.filter(b => !b.plugin.hazard);
      app.initialHeight = app.target.length ? T.GROUND - Math.min(...app.target.map(b => b.bounds.min.y)) : 0;
      const wreck = app.sim.parts.find(b => b.label === 'wrecking ball');
      if (wreck) M.Body.setVelocity(wreck, { x: -7, y: 4 });
    } else app.target.forEach(b => { b.plugin.target = true; b.plugin.origin = { ...b.position }; });
  };
  T.launchBall = function (app, aim) {
    if (app.challenge !== 'demolition' || !app.testActive || app.ammo <= 0 || app.paused || app.frozen || app.finished || aim.x < 300) return false;
    const start = { x: 190, y: 485 }, dx = aim.x - start.x, dy = aim.y - start.y;
    const flight = dx / 24;
    const ball = T.spawnPart(app.sim, 'steel', start.x, start.y); if (!ball) return false;
    ball.plugin.hazard = true;
    M.Body.setVelocity(ball, { x: 24, y: T.clamp((dy - .5 * .278 * flight * flight) / flight, -18, 7) });
    app.ammo--; app.shots++; app.shotAge = 0; return true;
  };
  function supportedHeight(app) {
    const pending = app.target.filter(b => app.sim.parts.includes(b) && !b.plugin.hazard && b.speed < 2);
    const supported = pending.filter(b => b.bounds.max.y > T.GROUND - 7);
    let changed = true;
    while (changed) {
      changed = false;
      for (const b of pending) if (!supported.includes(b) && supported.some(a => Math.abs(b.bounds.max.y - a.bounds.min.y) < 9 && Math.min(a.bounds.max.x, b.bounds.max.x) - Math.max(a.bounds.min.x, b.bounds.min.x) > 8)) { supported.push(b); changed = true; }
    }
    return supported.length ? Math.max(0, T.GROUND - Math.min(...supported.map(b => b.bounds.min.y))) : 0;
  }
  T.updateChallenge = function (app, dt) {
    if (!app.testActive || app.finished) return;
    const seconds = dt / 1000; app.testTime += seconds; app.shotAge += seconds;
    if (app.challenge === 'bridge') {
      const b = app.weight;
      const contact = b && M.Query.collides(b, app.sim.parts.filter(p => p !== b)).length > 0;
      const seated = contact && b.position.x > 450 && b.position.x < 830 && b.position.y > 350 && b.position.y < 547 && b.speed < 1.1;
      app.holdTime = seated ? app.holdTime + seconds : 0; app.progress = Math.min(5, app.holdTime); app.score = Math.round(app.progress * 200);
      if (app.progress >= 5) T.finish(app, 'SPAN HELD', 'Five seconds. One very satisfied weight.', true);
      else if ((b && b.position.y > 650) || app.testTime > 20) T.finish(app, 'SPAN LOST', 'Brace the deck and put it to the test again.', false);
    } else if (app.challenge === 'tower') {
      const wreck = app.sim.parts.find(b => b.label === 'wrecking ball');
      if (wreck && M.Query.collides(wreck, app.target).length) app.hitTower = true;
      const height = supportedHeight(app);
      app.progress = T.clamp(app.testTime / 8, 0, 1); app.score = Math.round(height * 3);
      if (app.testTime >= 8) {
        const survived = app.hitTower && height >= Math.max(120, app.initialHeight * .55);
        T.finish(app, survived ? 'STILL STANDING' : 'TIMBER!', survived ? 'A tall idea with a steady footing.' : 'Try a wider base and stronger joints.', survived);
      }
    } else if (app.challenge === 'demolition') {
      const down = app.target.filter(b => Math.hypot(b.position.x - b.plugin.origin.x, b.position.y - b.plugin.origin.y) > 48 || Math.abs(b.angle) > .65).length;
      app.progress = down / Math.max(1, app.target.length); app.score = down * 100;
      if (app.progress >= .75) { app.score += app.ammo * 50; T.finish(app, 'FRAME CLEARED', 'Good aim. Glorious structural failure.', true); }
      else if ((app.ammo === 0 && app.shotAge > 5) || app.testTime > 45) T.finish(app, 'FRAME HELD', 'Aim at the feet. The rest will follow.', false);
    }
  };
  T.finish = function (app, title, note, won) {
    Object.assign(app, { finished: true, testActive: false, testState: 'result', screen: 'over', resultTitle: title, resultNote: note, won });
    if (!app.staged) {
      try { const key = 'toppleworks.best.' + app.challenge, best = Number(localStorage.getItem(key)) || 0; if (app.score > best) localStorage.setItem(key, String(app.score)); } catch (_) { /* Private browsing can disable persistence. */ }
    }
  };
})(window.Toppleworks, window.Matter);
