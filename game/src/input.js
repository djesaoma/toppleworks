'use strict';
(function (T, M) {
  T.createInput = function (app, canvas, tools) {
    const sim = app.sim, mouse = M.Mouse.create(canvas);
    const constraint = M.MouseConstraint.create(sim.engine, { mouse, collisionFilter: { mask: 0 }, constraint: { stiffness: .16, damping: .12, render: { visible: false } } });
    sim.mouse = constraint; sim.add(constraint);
    function resize() { const r = canvas.getBoundingClientRect(); mouse.pixelRatio = canvas.width / r.width; M.Mouse.setScale(mouse, { x: T.W / r.width, y: T.H / r.height }); M.Mouse.setOffset(mouse, { x: 0, y: 0 }); }
    function point(e) { const r = canvas.getBoundingClientRect(); return { x: (e.clientX - r.left) * T.W / r.width, y: (e.clientY - r.top) * T.H / r.height }; }
    function snap(p, e) { return e.shiftKey ? { x: Math.round(p.x / 10) * 10, y: Math.round(p.y / 10) * 10 } : p; }
    function release() { app.drag = null; constraint.body = null; constraint.constraint.bodyB = null; mouse.button = -1; }
    canvas.addEventListener('pointerdown', e => {
      if (e.button !== 0) return;
      app.effects.unlock(); canvas.focus(); app.pointer = snap(point(e), e); const p = app.pointer;
      if (app.screen === 'title') { const id = titleCard(p); if (id) { T.setupLevel(app, id); app.tool = 'select'; } return; }
      const action = tools.hit(p.x, p.y); if (action) { release(); tools.run(app, action); return; }
      if (app.paused) { if (p.x > 370 && p.x < 910 && p.y > 210 && p.y < 410) { app.paused = false; app.screen = 'play'; } return; }
      if (p.y < 105 || p.y > 570) return;
      if (app.testActive) { T.launchBall(app, p); return; }
      if (!T.canEdit(app)) return;
      const b = sim.at(p); app.selected = b;
      if (app.tool === 'spawn') {
        if (app.challenge === 'tower' && p.y < 210) { app.notice = 'Keep the swing lane above y=210 clear.'; return; }
        app.selected = T.spawnPart(sim, tools.selected, p.x, p.y, app.angle || 0);
        if (!app.selected) app.notice = 'Part limit reached. Erase a part before adding another.';
      } else if (app.tool === 'rotate' && b && !b.plugin.hazard) { M.Body.setAngle(b, b.angle + Math.PI / (e.shiftKey ? 36 : 12)); M.Sleeping.set(b, false); }
      else if (app.tool === 'delete' && b && !b.plugin.hazard) { sim.remove(b); app.selected = null; }
      else if (app.tool === 'pin') pin(b);
      else if (app.tool === 'rope') {
        if (app.challenge === 'tower' && !b) { app.notice = 'Tower ropes must connect two parts. Anchor only at the ground.'; return; }
        if (!app.ropeStart) app.ropeStart = { body: b, point: { ...p } };
        else { T.addRope(sim, app.ropeStart.body, b, app.ropeStart.point, p); app.ropeStart = null; }
      } else if (app.tool === 'select' && b && !b.plugin.hazard) {
        app.drag = { body: b, offset: { x: b.position.x - p.x, y: b.position.y - p.y } }; canvas.setPointerCapture(e.pointerId);
      }
    });
    canvas.addEventListener('pointermove', e => {
      app.pointer = snap(point(e), e); app.snap = e.shiftKey;
      if (app.drag && T.canEdit(app) && (app.challenge !== 'free' || app.frozen || app.paused)) {
        const b = app.drag.body;
        M.Body.setPosition(b, { x: T.clamp(app.pointer.x + app.drag.offset.x, 25, 1255), y: T.clamp(app.pointer.y + app.drag.offset.y, app.challenge === 'tower' ? 210 : 110, 550) });
        M.Body.setVelocity(b, { x: 0, y: 0 }); M.Sleeping.set(b, false);
      }
    });
    function pin(b) {
      if (app.challenge === 'tower' && b && b.bounds.max.y < 565) { app.notice = 'Only parts touching the ground can be anchored in this lab.'; return; }
      T.togglePin(sim, b);
    }
    canvas.addEventListener('pointerup', release); canvas.addEventListener('pointercancel', release); window.addEventListener('blur', release);
    window.addEventListener('keydown', e => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      const i = Number(e.key) - 1; let handled = true;
      if (i >= 0 && i < 7) tools.run(app, T.PART_KEYS[i]);
      else if (e.code === 'Space') {
        release();
        if (app.screen === 'title') { T.setupLevel(app, 'free'); }
        else if (!app.finished) {
          if (app.paused) { app.paused = false; app.screen = 'play'; }
          else if (app.challenge === 'free') app.frozen = !app.frozen;
          else { app.paused = true; app.screen = 'paused'; }
        }
      } else if (e.key === 'Escape') {
        app.ropeStart = null; release();
        if (!app.finished && app.screen !== 'title') { app.paused = !app.paused; app.screen = app.paused ? 'paused' : 'play'; }
      } else if (e.code === 'KeyR' && T.canEdit(app)) {
        if (app.selected && !app.selected.plugin.hazard) { M.Body.setAngle(app.selected, app.selected.angle + Math.PI / (e.shiftKey ? 36 : 12)); M.Sleeping.set(app.selected, false); }
        else app.angle = (app.angle || 0) + Math.PI / 12;
      } else if ((e.key === 'Delete' || e.key === 'Backspace') && T.canEdit(app)) { sim.remove(app.selected); app.selected = null; }
      else if (e.code === 'KeyV') tools.run(app, 'select');
      else if (e.code === 'KeyP' && T.canEdit(app)) { if (app.selected) pin(app.selected); else tools.run(app, 'pin'); }
      else if (e.code === 'Enter') { if (app.screen === 'title') T.setupLevel(app, 'free'); else if (app.finished) T.rebuild(app); else if (app.paused) { app.paused = false; app.screen = 'play'; } else T.startTest(app); }
      else if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key) && T.canEdit(app) && app.selected && !app.selected.plugin.hazard && (app.challenge !== 'free' || app.frozen)) {
        const d = e.shiftKey ? 10 : 1; M.Body.translate(app.selected, { x: e.key === 'ArrowLeft' ? -d : e.key === 'ArrowRight' ? d : 0, y: e.key === 'ArrowUp' ? -d : e.key === 'ArrowDown' ? d : 0 });
      } else handled = false;
      if (handled) { e.preventDefault(); app.effects.unlock(); }
    });
    function titleCard(p) { if (p.x < 40 || p.x > 355) return null; const i = Math.floor((p.y - 220) / 76); return i >= 0 && i < 4 && (p.y - 220) % 76 < 65 ? T.CHALLENGES[i].id : null; }
    window.addEventListener('resize', resize); resize();
    return { mouse, constraint, resize, update() {
      const enabled = T.canEdit(app) && app.challenge === 'free' && !app.paused && !app.frozen && app.tool === 'select' && app.pointer?.y < 570 && app.pointer?.y > 105;
      constraint.collisionFilter.mask = enabled ? 0xffffffff : 0;
      if (!enabled) { constraint.body = null; constraint.constraint.bodyB = null; }
    } };
  };
})(window.Toppleworks, window.Matter);
