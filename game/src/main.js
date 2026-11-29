'use strict';
(function (T, M) {
  const canvas = document.getElementById('game'), status = document.getElementById('status');
  if (!M || !M.Constraint || typeof M.Constraint.pointAWorld !== 'function' || typeof M.Constraint.pointBWorld !== 'function') {
    const message = 'Toppleworks could not start: physics engine unavailable. Reload to try again.';
    const c = canvas.getContext('2d');
    c.fillStyle = '#f8f3df'; c.fillRect(0, 0, canvas.width, canvas.height);
    c.fillStyle = '#262f2c'; c.font = '20px system-ui, sans-serif'; c.fillText(message, 40, 100);
    status.textContent = message;
    return;
  }
  const params = new URLSearchParams(location.search), seed = Number.parseInt(params.get('seed') || '29', 10) || 29;
  const app = { sim: T.createPhysics(), challenge: 'free', screen: 'title', paused: false, frozen: false, testActive: false, finished: false, progress: 0, score: 0, tool: 'select', ammo: 3, shots: 0 };
  app.effects = T.createEffects(); app.tools = T.createTools();
  T.setupLevel(app, 'free');
  app.renderer = T.createRenderer(canvas, app, app.tools, app.effects);
  M.Events.on(app.sim.engine, 'collisionStart', event => app.effects.collision(event));
  if (params.has('shot')) {
    T.stageShot(params.get('shot'), seed, app);
    let painted = 0;
    function paint() { app.renderer.draw(); if (++painted < 2) requestAnimationFrame(paint); else window.__shotReady = true; }
    requestAnimationFrame(paint);
    return;
  }
  app.input = T.createInput(app, canvas, app.tools);
  T.stageShot('start', seed, app); app.staged = false; app.screen = 'title';
  let last = performance.now(), accumulator = 0, announced = '';
  function frame(now) {
    requestAnimationFrame(frame);
    const elapsed = Math.max(0, Math.min(100, now - last)); last = now;
    app.input.update();
    const live = app.screen === 'play' && !app.paused && !app.frozen && !app.finished && (app.challenge === 'free' || app.testActive);
    if (live) {
      accumulator += elapsed;
      let steps = 0;
      while (accumulator >= T.STEP && steps < 6 && !app.finished) {
        app.sim.step(); T.updateChallenge(app, T.STEP); app.effects.update(T.STEP); accumulator -= T.STEP; steps++;
      }
    } else accumulator = 0;
    const message = app.screen + ':' + app.challenge + ':' + app.finished + ':' + app.testActive + ':' + app.paused + ':' + app.frozen;
    if (message !== announced) {
      status.textContent = app.finished ? app.resultTitle + '. Score ' + app.score + '. Enter to rebuild.' : app.paused ? 'Paused. Space to resume.' : app.screen === 'title' ? 'Choose Bridge, Tower, Demolition or Free Play.' : (T.CHALLENGES.find(ch => ch.id === app.challenge) || T.CHALLENGES[T.CHALLENGES.length - 1]).goal;
      announced = message;
    }
    app.renderer.draw();
  }
  function pauseHidden() {
    app.drag = null;
    if (app.sim.mouse) { app.sim.mouse.body = null; app.sim.mouse.constraint.bodyB = null; app.sim.mouse.mouse.button = -1; }
    if (app.screen === 'play' && !app.finished) { app.paused = true; app.screen = 'paused'; }
    accumulator = 0;
  }
  window.addEventListener('blur', pauseHidden);
  document.addEventListener('visibilitychange', () => { if (document.hidden) pauseHidden(); last = performance.now(); });
  requestAnimationFrame(frame);
})(window.Toppleworks, window.Matter);
