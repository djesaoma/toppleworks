'use strict';
(function (T) {
  const C = T.COLORS;
  T.createTools = function () {
    let selected = 'beam'; const buttons = [];
    const labels = { beam: 'Beam', wood: 'Wood box', metal: 'Metal box', rubber: 'Rubber', steel: 'Steel', wheel: 'Wheel', rope: 'Rope' };
    function run(app, action) {
      app.ropeStart = null; app.notice = '';
      if (action === 'menu') { app.screen = 'title'; app.paused = false; return; }
      if (action === 'reset') { if (app.challenge === 'free') T.setupLevel(app, 'free'); else T.rebuild(app); return; }
      if (action === 'pause') { app.frozen = !app.frozen; return; }
      if (action === 'test') { T.startTest(app); return; }
      if (!T.canEdit(app)) return;
      if (T.PART_KEYS.includes(action)) { selected = action; app.tool = action === 'rope' ? 'rope' : 'spawn'; }
      else if (['select', 'rotate', 'delete', 'pin'].includes(action)) app.tool = action;
      else if (action === 'undo') {
        const parts = app.sim.parts.filter(p => !p.plugin.hazard), b = parts[parts.length - 1];
        if (b) app.sim.remove(b); // sim.remove removes every attached link before the body.
      }
    }
    function draw(c, app, drawPart) {
      buttons.length = 0;
      c.fillStyle = C.paperDeep; c.fillRect(0, 592, T.W, 128); c.fillStyle = C.edge; c.fillRect(0, 592, T.W, 2);
      paperTexture(c);
      const locked = app.testActive || app.finished;
      let x = 18;
      for (const [id, label, icon] of [['select', 'Move', '↖'], ['rotate', 'Turn', '↻'], ['delete', 'Erase', '×'], ['pin', 'Anchor', '⊙']]) {
        buttons.push({ x, y: 608, w: 58, h: 60, action: id });
        tile(c, x, 608, 58, 60, app.tool === id ? T.SELECT_STYLE.fill : C.paper, app.tool === id ? T.SELECT_STYLE.stroke : C.edge);
        toolIcon(c, icon, x + 29, 635, false);
        text(c, label, x + 29, 655, 10, C.ink, 650, 'center'); x += 63;
      }
      x = 284;
      for (const [i, kind] of T.PART_KEYS.entries()) {
        const w = 83, active = selected === kind && (app.tool === 'spawn' || app.tool === 'rope');
        buttons.push({ x, y: 607, w, h: 63, action: kind }); tile(c, x, 607, w, 63, active ? T.SELECT_STYLE.fill : C.paperLight, active ? T.SELECT_STYLE.stroke : C.edge);
        partIcon(c, kind, x + 41, drawPart);
        text(c, (i + 1) + '  ' + labels[kind], x + 41, 658, 10, C.ink, 700, 'center'); x += 88;
      }
      x = 918;
      const actions = app.challenge === 'free' ? [['pause', app.frozen ? 'Run bench' : 'Freeze bench', 110], ['reset', 'Reset bench', 90], ['menu', 'Pick lab', 75]] : [['test', locked ? (app.finished ? 'Test complete' : 'Testing') : 'Test build', 120], ['reset', 'Rebuild', 80], ['menu', 'Pick lab', 75]];
      for (const [id, label, w] of actions) {
        buttons.push({ x, y: 610, w, h: 54, action: id });
        if (id === 'test' && locked) { c.fillStyle = T.STATUS_STYLE.fill; c.fillRect(x, 610, w, 54); }
        else tile(c, x, 610, w, 54, id === 'test' || (id === 'pause' && app.challenge === 'free' && app.frozen) ? T.ACCENT_ACTION : C.paper, C.edge);
        text(c, label, x + w / 2, 642, 11, id === 'test' && locked ? T.STATUS_STYLE.text : C.ink, 750, 'center'); x += w + 6;
      }
      text(c, app.notice || (app.testActive ? (app.challenge === 'demolition' ? 'Click the scene to aim and fire a ball from the left.' : 'Test in progress / editing locked / Space pauses') : '1–7 parts / V move / R turn / Del erase / P anchor / Shift snap / arrows nudge / Space freeze / Esc menu'), 22, 699, 11, C.muted, 500);
    }
    return { get selected() { return selected; }, run, draw, hit(x, y) { return buttons.find(b => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h)?.action || null; } };
  };
  function paperTexture(c) {
    c.save();
    const random = T.random(592128);
    for (let i = 0; i < 320; i++) {
      const x = random() * T.W, y = 595 + random() * 125;
      c.fillStyle = i % 2 ? C.texture : C.fibreLight;
      c.fillRect(x, y, .4 + random() * .7, .4 + random() * .5);
      if (i % 5 === 0) {
        c.strokeStyle = C.textureLine; c.lineWidth = .5;
        c.beginPath(); c.moveTo(x, y); c.lineTo(x + 2 + random() * 3, y + .5); c.stroke();
      }
    }
    c.restore();
  }
  function toolIcon(c, icon, x, y, active) {
    c.save();
    const finish = c.createLinearGradient(0, y - 22, 0, y + 1);
    finish.addColorStop(0, active ? C.paper : C.muted);
    finish.addColorStop(.3, active ? C.paper : C.metalDark);
    finish.addColorStop(.34, active ? C.edge : C.steel);
    finish.addColorStop(.4, active ? C.paper : C.metalDark);
    finish.addColorStop(.72, active ? C.paperDeep : C.metalDark);
    finish.addColorStop(.76, active ? C.paper : C.steel);
    finish.addColorStop(1, active ? C.edge : C.ink);
    c.font = '600 23px ' + T.FONT; c.textAlign = 'center';
    c.shadowColor = C.shadow; c.shadowBlur = 1; c.shadowOffsetY = 1;
    c.strokeStyle = active ? C.edge : C.ink; c.lineWidth = .55; c.strokeText(icon, x, y);
    c.fillStyle = finish; c.fillText(icon, x, y);
    c.restore();
  }
  function partIcon(c, kind, x, drawPart) {
    c.save(); c.beginPath(); c.rect(x - 22, 610, 44, 37); c.clip();
    c.translate(x, kind === 'beam' ? 625.5 : kind === 'wood' || kind === 'metal' ? 631.5 : 630);
    if (kind === 'rope') {
      c.lineCap = 'round';
      const curve = () => { c.beginPath(); c.moveTo(-16, 5); c.quadraticCurveTo(1, 27, 18, -5); };
      c.save(); c.translate(1, 2); c.strokeStyle = C.ropeShadow; c.lineWidth = 5; curve(); c.stroke(); c.restore();
      c.strokeStyle = C.rope; c.lineWidth = 4; curve(); c.stroke();
      c.setLineDash([3, 6]); c.strokeStyle = C.ropeLight; c.lineWidth = 1.4; curve(); c.stroke(); c.setLineDash([]);
      c.lineWidth = .65; c.beginPath();
      c.moveTo(-16, 5); c.lineTo(-19, 4); c.moveTo(-16, 5); c.lineTo(-18, 2);
      c.moveTo(18, -5); c.lineTo(18, -8); c.moveTo(18, -5); c.lineTo(20, -7); c.stroke();
    } else {
      const m = T.MATERIALS[kind], scale = kind === 'beam' ? 38 / m.w : m.r ? 11 / m.r : 21 / m.w;
      c.scale(scale, scale);
      drawPart({ position: { x: 0, y: 0 }, angle: 0, plugin: { ...m, kind }, speed: 0 }, true);
      if (kind === 'metal') {
        c.lineWidth = .7;
        for (let y = -11; y < 18; y += 3) {
          c.strokeStyle = y % 2 ? C.metalScratch : C.metalScuff;
          c.beginPath(); c.moveTo(-19, y); c.lineTo(18 - y % 4, y - .5); c.stroke();
        }
      }
      if (kind === 'steel') {
        c.strokeStyle = C.steelShine; c.lineWidth = 3; c.lineCap = 'round';
        c.beginPath(); c.arc(-3, -3, m.r * .68, 3.65, 4.85); c.stroke();
        c.strokeStyle = C.steelScuff; c.lineWidth = 1.2;
        c.beginPath(); c.arc(0, 0, m.r * .84, .2, 1.3); c.stroke();
      }
      if (kind === 'wheel') {
        c.strokeStyle = C.metalDark; c.lineWidth = 2;
        for (let i = 0; i < 16; i++) {
          const a = i * Math.PI / 8;
          c.beginPath(); c.moveTo(Math.cos(a) * 24, Math.sin(a) * 24); c.lineTo(Math.cos(a + .08) * 28, Math.sin(a + .08) * 28); c.stroke();
        }
      }
    }
    c.restore();
  }
  function tile(c, x, y, w, h, fill, stroke) {
    c.save(); c.beginPath(); c.roundRect(x, y, w, h, T.RADIUS.tag); c.clip();
    c.fillStyle = fill; c.fillRect(x, y, w, h);
    c.strokeStyle = stroke; c.lineWidth = 1; c.strokeRect(x + .5, y + .5, w - 1, h - 1);
    c.strokeStyle = C.texture; c.lineWidth = .6;
    for (let i = 5; i < w; i += 7) { c.beginPath(); c.moveTo(x + i, y + 3); c.lineTo(x + i + 3, y + h - 3); c.stroke(); }
    c.fillStyle = C.shadow; c.fillRect(x, y + h - 3, w, 3);
    c.fillStyle = C.fibreLight; c.fillRect(x + 1, y + 1, w - 2, 1);
    c.strokeStyle = C.edge; c.lineWidth = .7; c.beginPath(); c.arc(x + 5, y + 5, 1.2, 0, Math.PI * 2); c.stroke(); c.restore();
  }
  function text(c, s, x, y, size, color, weight, align = 'left') { c.fillStyle = color; c.font = weight + ' ' + size + 'px ' + T.FONT; c.textAlign = align; c.fillText(s, x, y); }
})(window.Toppleworks);
