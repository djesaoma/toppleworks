'use strict';
(function (T, M) {
  T.createRenderer = function (canvas, app, tools, effects) {
    canvas.width = T.W; canvas.height = T.H;
    const c = canvas.getContext('2d'), C = T.COLORS;
    if (typeof c.roundRect !== 'function') c.roundRect = (x, y, w, h, r) => c.rect(x, y, w, h);
    const ink = C.ink, muted = C.muted, paper = C.paper;
    function text(s, x, y, size, color = ink, weight = 500, align = 'left') {
      c.fillStyle = color; c.font = weight + ' ' + size + 'px ' + (size >= 18 ? T.FONTS.display : T.FONTS.label);
      c.textAlign = align; c.textBaseline = 'alphabetic'; c.fillText(String(s), x, y);
    }
    function fibre(x, y, w, h, seed = 431) {
      const random = T.random(seed); c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
      for (let i = 0; i < w * h / 240; i++) {
        const px = x + random() * w, py = y + random() * h;
        c.strokeStyle = i % 3 ? C.fibre : C.fibreLight; c.lineWidth = .5;
        c.beginPath(); c.moveTo(px, py); c.lineTo(px + 1 + random() * 5, py + random() - .5); c.stroke();
      }
      c.restore();
    }
    function panel(x, y, w, h, fill, stroke) {
      c.save(); c.beginPath(); c.roundRect(x, y, w, h, h === 20 ? T.RADIUS.pill : T.RADIUS.sheet); c.clip();
      c.fillStyle = fill; c.fillRect(x, y, w, h); fibre(x, y, w, h);
      c.fillStyle = C.shadow; c.fillRect(x, y + h - 2, w, 2);
      c.fillStyle = C.fibreLight; c.fillRect(x, y, w, 1);
      if (stroke) { c.strokeStyle = stroke; c.lineWidth = 1; c.strokeRect(x + .5, y + .5, w - 1, h - 1); }
      c.restore();
    }
    function line(x1, y1, x2, y2, color, width = 1) {
      c.strokeStyle = color; c.lineWidth = width; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
    }
    function circle(x, y, r, fill) { c.fillStyle = fill; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); }
    function tape(x, y, w) {
      c.save(); c.globalAlpha = .8; c.fillStyle = C.tape; c.fillRect(x, y, w, 7);
      for (let i = 2; i < w; i += 4) line(x + i, y, x + i - 1, y + 7, C.fibre, .7); c.restore();
    }
    function drawWorkshop() {
      c.fillStyle = C.sky; c.fillRect(0, 0, T.W, T.H); fibre(0, 0, T.W, T.H, 574);
      circle(1098, 156, 63, C.sun); circle(1098, 156, 81, C.fibreLight);
      c.fillStyle = C.distance; c.beginPath(); c.moveTo(0, 460);
      c.bezierCurveTo(200, 292, 280, 470, 490, 418); c.bezierCurveTo(770, 288, 1020, 440, 1280, 330);
      c.lineTo(1280, 574); c.lineTo(0, 574); c.fill();
      c.fillStyle = C.hill; c.beginPath(); c.moveTo(0, 520);
      c.bezierCurveTo(300, 420, 400, 534, 700, 482); c.bezierCurveTo(1000, 372, 1170, 472, 1280, 435);
      c.lineTo(1280, 574); c.lineTo(0, 574); c.fill();
      for (let x = 14; x < 1280; x += 82) {
        line(x, 525, x, 574, C.fence, 3); line(x, 538, x + 82, 538, C.fence, 2);
      }
      for (const mote of effects.motes) circle(mote.x, mote.y, mote.r * .55, C.dust);
      c.fillStyle = C.bench; c.fillRect(0, 574, 1280, 18);
      for (let x = 0; x < 1280; x += 29) line(x, 585 + x % 4, x + 12, 584 + x % 4, C.benchGrain);
      line(0, 574, 1280, 574, C.ground, 3);
      if (app.challenge === 'bridge') {
        c.fillStyle = C.ground; c.fillRect(430, 574, 420, 18);
        for (let x = 438; x < 850; x += 25) line(x, 590, x + 14, 578, C.stripe, 5);
        // The ruler below places one meter mark every 50 pixels.
        panel(555, 548, 170, 20, C.ground);
        text((420 / 50).toFixed(1) + ' m / CLEAR SPAN', 640, 562, 11, C.paperLight, 700, 'center');
      }
      c.save(); c.globalAlpha = .55;
      c.fillStyle = C.blueprint; c.beginPath(); c.moveTo(834, 184); c.lineTo(946, 184);
      c.lineTo(946, 244); c.lineTo(936, 254); c.lineTo(834, 254); c.closePath(); c.fill();
      for (let x = 842; x < 940; x += 8) line(x, 191, x, 242, C.blueprintGrid, .6);
      for (let y = 194; y < 244; y += 8) line(840, y, 938, y, C.blueprintGrid, .6);
      c.strokeStyle = C.blueprintInk; c.lineWidth = .9; c.beginPath();
      c.moveTo(850, 226); c.lineTo(865, 210); c.lineTo(909, 212); c.lineTo(924, 226);
      c.moveTo(850, 233); c.lineTo(924, 233); c.moveTo(852, 230); c.lineTo(849, 236);
      c.moveTo(925, 230); c.lineTo(922, 236); c.moveTo(929, 210); c.lineTo(929, 226);
      c.moveTo(926, 211); c.lineTo(932, 209); c.moveTo(926, 227); c.lineTo(932, 225); c.stroke();
      c.fillStyle = C.blueprintFold; c.beginPath(); c.moveTo(936, 244); c.lineTo(946, 244); c.lineTo(936, 254); c.closePath(); c.fill();
      circle(887, 189, 2.2, C.blueprintPin); circle(886.4, 188.3, .7, C.paper);
      line(978, 69, 978, 119, C.hangingRope, 2);
      c.strokeStyle = C.hangingLoop; c.lineWidth = 2; c.beginPath();
      c.moveTo(978, 117); c.bezierCurveTo(958, 127, 957, 164, 976, 170);
      c.bezierCurveTo(997, 171, 997, 131, 978, 120);
      c.moveTo(980, 123); c.bezierCurveTo(965, 130, 964, 159, 976, 164);
      c.bezierCurveTo(990, 165, 992, 137, 980, 123); c.stroke();
      line(974, 124, 984, 127, C.hangingKnot, 3);
      line(980, 165, 986, 177, C.hangingLoop, 1.5);
      for (const base of [438, 900]) {
        for (let i = 0; i < 19; i++) circle(base + (i * 17 % 49), 565 + (i * 7 % 8), .5 + i % 3 * .22, C.sawdust);
      }
      c.strokeStyle = C.shavings; c.lineWidth = 1.3;
      for (const [x, y] of [[443, 568], [472, 566], [908, 567], [931, 569]]) {
        c.beginPath(); c.moveTo(x - 4, y + 1); c.bezierCurveTo(x - 1, y - 4, x + 6, y - 3, x + 4, y);
        c.bezierCurveTo(x + 2, y + 3, x - 1, y + 1, x + 1, y - 1); c.stroke();
      }
      for (const [x, y] of [[453, 570], [915, 571], [941, 570]]) {
        circle(x, y, 1.8, C.ground); line(x - .8, y - .5, x + .7, y - .7, C.paper, .7);
      }
      c.restore();
      for (let y = 174; y <= 574; y += 50) {
        line(1226, y, 1238, y, C.blueprintPin); text(((574 - y) / 50).toFixed(0) + ' m', 1243, y + 4, 10, C.measurement);
      }
      if (app.challenge === 'demolition') drawLauncher();
    }
    function drawLauncher() {
      c.save(); c.translate(190, 485);
      c.fillStyle = C.metalDark; c.beginPath(); c.moveTo(-55, 70); c.lineTo(-32, 20); c.lineTo(10, 20); c.lineTo(46, 70); c.fill();
      c.rotate(-.23); panel(-26, -19, 85, 38, C.steel, C.ink); panel(-12, -15, 56, 7, C.metalLight); c.restore();
      circle(157, 555, 15, C.wheel); circle(219, 555, 15, C.wheel);
      for (let i = 0; i < app.ammo; i++) circle(86 + i * 27, 557, 10, C.steel);
      text('Click to aim & fire', 190, 426, 12, ink, 750, 'center');
      if (app.testActive && app.pointer && app.pointer.x > 300) {
        c.setLineDash([5, 8]); line(228, 469, app.pointer.x, app.pointer.y, C.woodDark, 1.5); c.setLineDash([]);
      }
    }
    function drawConstraint(link) {
      const a = M.Constraint.pointAWorld(link), b = M.Constraint.pointBWorld(link);
      if (link.label === 'pin') { circle(a.x, a.y, 9, C.pin); circle(a.x, a.y, 5, C.metalDark); line(a.x - 3, a.y, a.x + 3, a.y, C.paperLight, 2); return; }
      line(a.x + 2, a.y + 3, b.x + 2, b.y + 3, C.ropeShadow, 5);
      line(a.x, a.y, b.x, b.y, link.label === 'swing' ? C.swing : C.rope, link.label === 'swing' ? 5 : 4);
      c.setLineDash([3, 6]); line(a.x, a.y, b.x, b.y, C.ropeLight, 1.4); c.setLineDash([]);
      circle(a.x, a.y, 4, C.metalDark); circle(b.x, b.y, 4, C.metalDark);
      if (link.label === 'swing') { panel(a.x - 24, a.y - 13, 48, 19, C.metalDark); text('Swing', a.x, a.y - 22, 10, ink, 750, 'center'); }
    }
    function drawPart(body, ghost = false) {
      const p = body.plugin; if (!p.kind) return;
      if (!ghost && body.speed > 1.7) {
        for (let i = 0; i < 3; i++) line(body.position.x - body.velocity.x * (2 + i * 1.4), body.position.y - body.velocity.y * (2 + i * 1.4) + i * 5, body.position.x - body.velocity.x * .7, body.position.y - body.velocity.y * .7 + i * 5, C.motion, 2 - i * .4);
      }
      c.save(); c.translate(body.position.x, body.position.y); c.rotate(body.angle);
      c.shadowColor = C.shadow; c.shadowBlur = 7; c.shadowOffsetY = 5;
      c.fillStyle = p.color; c.strokeStyle = C.woodDark; c.lineWidth = 2;
      if (p.r) {
        const r = p.r, gradient = c.createRadialGradient(-r * .4, -r * .45, 2, 0, 0, r);
        gradient.addColorStop(0, p.kind === 'rubber' ? C.rubberLight : C.metalLight); gradient.addColorStop(.35, p.color); gradient.addColorStop(1, p.kind === 'rubber' ? C.rubberDark : C.ink);
        c.fillStyle = gradient; c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.fill(); c.shadowBlur = 0; c.shadowOffsetY = 0;
        c.strokeStyle = p.kind === 'rubber' ? C.rubberDark : C.metalDark; c.stroke();
        if (p.kind === 'rubber') { c.strokeStyle = C.rubberLight; c.lineWidth = 2; c.beginPath(); c.arc(-r * .15, -r * .1, r * .72, 3.2, 5); c.stroke(); }
        if (p.kind === 'wheel') {
          circle(0, 0, r * .68, C.wheelHub); circle(0, 0, r * .48, C.metalDark);
          for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; line(Math.cos(a) * 8, Math.sin(a) * 8, Math.cos(a) * 18, Math.sin(a) * 18, C.paperDeep, 3); }
          circle(0, 0, 6, C.wood);
        }
        if (p.hazard) { c.setLineDash([7, 5]); c.strokeStyle = C.accent; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, r - 6, 0, Math.PI * 2); c.stroke(); c.setLineDash([]); }
      } else {
        const w = p.w, h = p.h; c.fillRect(-w / 2, -h / 2, w, h); c.shadowBlur = 0; c.shadowOffsetY = 0; c.strokeRect(-w / 2, -h / 2, w, h);
        if (p.kind === 'metal') {
          c.fillStyle = C.metalLight; c.fillRect(-w / 2 + 3, -h / 2 + 3, w - 6, 5);
          line(-w / 2 + 4, h / 2 - 4, w / 2 - 4, h / 2 - 4, C.metalDark, 3);
          for (const x of [-w / 2 + 7, w / 2 - 7]) for (const y of [-h / 2 + 7, h / 2 - 7]) circle(x, y, 2, C.metalRivet);
        } else {
          for (let yy = -h / 2 + 5; yy < h / 2; yy += 6) {
            c.strokeStyle = C.grain; c.lineWidth = 1; c.beginPath(); c.moveTo(-w / 2 + 4, yy); c.bezierCurveTo(-15, yy - 3, 12, yy + 3, w / 2 - 4, yy); c.stroke();
          }
          line(-w / 2 + 2, -h / 2 + 2, w / 2 - 2, -h / 2 + 2, C.woodLight, 2);
          if (p.kind === 'wood') { line(-17, -17, 17, 17, C.woodBrace, 7); line(-17, -17, 17, 17, C.woodLight, 4); }
          for (const x of [-w / 2 + 7, w / 2 - 7]) circle(x, 0, 1.7, C.woodNail);
        }
      }
      if (!ghost && body === app.selected && !app.testActive) {
        c.strokeStyle = C.selection; c.lineWidth = 2; c.setLineDash([4, 3]);
        c.strokeRect(-(p.w || p.r * 2) / 2 - 5, -(p.h || p.r * 2) / 2 - 5, (p.w || p.r * 2) + 10, (p.h || p.r * 2) + 10);
      }
      c.restore();
    }
    function drawTitle() {
      // The old enclosing card is now open wall; each lab is its own pinned sheet.
      fibre(22, 80, 354, 484, 80);
      text('TOPPLE', 40, 145, 57, ink, 850); text('WORKS.', 40, 198, 57, ink, 850);
      text('A little workshop. A lot of gravity.', 425, 163, 15, muted);
      T.CHALLENGES.forEach((challenge, i) => {
        const y = 220 + i * 76;
        c.save(); c.beginPath(); c.rect(40, y, 315, 65); c.clip();
        panel(40, y, 315, 65, [C.paperLight, C.paperDeep, C.blueprint, C.paper][i], C.edge);
        c.save(); c.translate(197.5, y + 32.5); c.rotate([-.008, .009, -.006, .007][i]); c.translate(-197.5, -y - 32.5);
        fibre(40, y, 315, 65, 220 + i);
        if (i === 1) for (let yy = y + 10; yy < y + 65; yy += 9) line(42, yy, 353, yy, C.blueprintGrid, .5);
        if (i === 2) for (let xx = 46; xx < 355; xx += 12) line(xx, y, xx, y + 65, C.blueprintGrid, .5);
        c.restore();
        tape(176, y, 43);
        text(challenge.title, 104, y + 27, 20, ink, 750);
        text(['Hold the load. Count to five.', 'Make it tall. Make it last.', 'Three shots. Bring it down.', 'Your bench. Your bright idea.'][i], 104, y + 46, 10, muted);
        c.restore();
      });
      text('Pick a lab. Try an idea. / Enter for Free Play', 40, 546, 11, muted, 600);
      panel(936, 475, 250, 73, C.paperDeep); tape(1038, 475, 43);
      text('A bridge that bends.', 953, 501, 14, ink, 750); text('Now give gravity a turn.', 953, 524, 13, muted);
    }
    function drawHeader() {
      c.fillStyle = C.paper; c.fillRect(0, 0, 1280, 69); fibre(0, 0, 1280, 69, 69); line(0, 69, 1280, 69, C.edge);
      panel(22, 17, 34, 34, C.ink); text('T', 39, 42, 25, C.paper, 850, 'center');
      text('TOPPLEWORKS', 68, 40, 19, ink, 800); text('Build it, break it.', 263, 40, 10, C.woodDark, 750);
      const challenge = T.CHALLENGES.find(item => item.id === app.challenge) || T.CHALLENGES[T.CHALLENGES.length - 1];
      text(app.screen === 'title' ? 'A physics workshop' : challenge.name.replace(/\b[A-Z]{2,}\b/g, s => s[0] + s.slice(1).toLowerCase()), 1255, 29, 12, ink, 750, 'right');
      text(app.screen === 'title' ? 'Wood / steel / a little chaos' : (app.testActive ? 'Test live' : app.finished ? 'Test complete' : 'Build & experiment'), 1255, 49, 10, muted, 600, 'right');
    }
    function drawHud() {
      const ch = T.CHALLENGES.find(item => item.id === app.challenge) || T.CHALLENGES[T.CHALLENGES.length - 1];
      panel(24, 88, 390, 110, C.paper, C.edge); tape(194, 88, 43);
      text(ch.title, 43, 117, 20, ink, 800);
      text(ch.goal, 43, 140, 12, muted);
      // Match the unchanged win timers in levels.js: bridge 5 s, tower 8 s.
      const holdSeconds = app.challenge === 'bridge' ? 5 : app.challenge === 'tower' ? 8 : 0;
      const progress = app.challenge === 'bridge' ? app.progress / 5 : app.progress;
      const held = app.challenge === 'bridge' ? app.holdTime : Math.min(app.testTime, holdSeconds);
      const label = holdSeconds ? 'Hold ' + held.toFixed(1) + ' / ' + holdSeconds + ' s' : app.challenge === 'demolition' ? Math.round(progress * 100) + '% down / ' + app.ammo + ' balls left' : app.sim.parts.length + ' parts / unlimited ideas';
      text(label, 43, 166, 11, C.woodDark, 750);
      text('Score  ' + app.score, 395, 166, 11, ink, 750, 'right');
      panel(43, 178, 352, 5, C.paperDeep); if (progress > 0) panel(43, 178, 352 * T.clamp(progress, 0, 1), 5, ch.color);
      if (!app.testActive && !app.finished) {
        text(app.challenge === 'demolition' ? 'Choose Test build, then click to aim.' : app.challenge === 'free' ? 'V to grab / Space to freeze the workshop.' : 'Place, brace, then choose Test build.', 440, 107, 13, C.muted, 650);
      }
    }
    function drawResult() {
      panel(24, 215, 390, 336, C.result); tape(194, 215, 43);
      text(app.won ? 'Test passed' : 'Test notes', 45, 251, 12, C.paperLight, 750);
      text(app.resultTitle[0] + app.resultTitle.slice(1).toLowerCase(), 45, 293, 29, paper, 850);
      text(String(app.score).padStart(4, '0'), 45, 373, 70, C.paperLight, 850);
      text('Workshop points', 48, 398, 12, C.resultMuted, 700);
      text(app.resultNote, 45, 438, 11, paper, 500);
      text('Rebuild / try another joint', 45, 494, 13, C.paperLight, 800);
      text('Enter to rebuild / Pick lab for another test', 45, 522, 10, C.resultMuted);
    }
    function drawBuildPreview() {
      const p = app.pointer;
      if (!p || app.screen !== 'play' || app.testActive || app.finished || p.y < 105 || p.y > 568) return;
      if (app.tool === 'spawn' && T.MATERIALS[tools.selected]) {
        const mat = T.MATERIALS[tools.selected]; c.save(); c.globalAlpha = .43;
        drawPart({ position: p, angle: app.angle || 0, plugin: { ...mat, kind: tools.selected }, speed: 0 }, true); c.restore();
        line(p.x - 9, p.y, p.x + 9, p.y, C.crosshair); line(p.x, p.y - 9, p.x, p.y + 9, C.crosshair);
      }
      if (app.ropeStart) { c.setLineDash([4, 5]); line(app.ropeStart.point.x, app.ropeStart.point.y, p.x, p.y, C.rope, 2); c.setLineDash([]); }
    }
    function draw() {
      c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 1280, 720);
      c.save(); if (!app.staged) c.translate(effects.jitter(), effects.jitter());
      drawWorkshop();
      for (const body of app.sim.parts) drawPart(body);
      for (const link of app.sim.links) drawConstraint(link);
      effects.draw(c); drawBuildPreview(); c.restore();
      drawHeader(); if (app.screen === 'title') drawTitle(); else drawHud();
      if (app.finished) drawResult();
      if (app.paused) {
        c.fillStyle = C.scrim; c.fillRect(0, 69, 1280, 523);
        panel(370, 210, 540, 200, paper, C.edge); tape(618, 210, 43); text('Hold that thought.', 640, 270, 31, ink, 850, 'center');
        text('Your workshop is paused.', 640, 309, 17, muted, 500, 'center');
        text('Click here / Space / Esc to resume / Pick lab for challenges', 640, 365, 13, C.woodDark, 650, 'center');
      }
      c.save(); tools.draw(c, app, drawPart); c.restore();
    }
    return { draw, resize() {} };
  };
})(window.Toppleworks, window.Matter);
