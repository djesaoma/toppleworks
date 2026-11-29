'use strict';
(function (T) {
  T.createEffects = function () {
    let seed = 1, audio = null, lastSound = 0, shake = 0;
    const motes = Array.from({ length: 32 }, (_, i) => ({ x: (i * 317) % 1280, y: (i * 191) % 548, r: 1 + i % 3 })), particles = [];
    function random() { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; }
    function thud(energy) {
      if (!audio || audio.state !== 'running' || audio.currentTime - lastSound < .07) return;
      const now = audio.currentTime, osc = audio.createOscillator(), gain = audio.createGain(); lastSound = now;
      osc.type = energy > 7 ? 'triangle' : 'sine'; osc.frequency.setValueAtTime(90 + Math.min(energy, 15) * 11, now); osc.frequency.exponentialRampToValueAtTime(38, now + .12);
      gain.gain.setValueAtTime(Math.min(.17, .02 + energy * .008), now); gain.gain.exponentialRampToValueAtTime(.001, now + .14);
      osc.connect(gain); gain.connect(audio.destination); osc.start(now); osc.stop(now + .15);
    }
    return {
      motes,
      unlock() { if (!audio) { const C = window.AudioContext || window.webkitAudioContext; if (C) audio = new C(); } if (audio && audio.state === 'suspended') audio.resume(); },
      clear() { particles.length = 0; shake = 0; },
      collision(event) {
        let peak = 0;
        for (const pair of event.pairs) {
          const a = pair.bodyA, b = pair.bodyB, n = pair.collision.normal;
          const normalSpeed = Math.abs((a.velocity.x - b.velocity.x) * n.x + (a.velocity.y - b.velocity.y) * n.y);
          const ma = Number.isFinite(a.mass) ? a.mass : 2, mb = Number.isFinite(b.mass) ? b.mass : 2;
          const impact = normalSpeed * Math.sqrt(ma * mb / Math.max(.1, ma + mb)); peak = Math.max(peak, impact);
          if (impact > 1.4) {
            const point = pair.collision.supports[0] || a.position, wood = ['beam', 'wood'].includes(a.label) || ['beam', 'wood'].includes(b.label);
            for (let i = 0; i < Math.min(14, Math.ceil(impact)); i++) particles.push({ x: point.x, y: point.y, vx: (random() - .5) * impact * 2, vy: -random() * impact * 1.5, age: 0, life: .3 + random() * .4, size: 2 + random() * 4, color: wood ? T.COLORS.woodLight : T.COLORS.particleMetal });
          }
        }
        if (peak > 1.4) thud(peak); if (peak > 5) shake = Math.min(8, Math.max(shake, peak * .35)); return peak;
      },
      update(dt) { shake *= Math.pow(.008, dt / 1000); for (let i = particles.length - 1; i >= 0; i--) { const p = particles[i]; p.age += dt / 1000; if (p.age >= p.life) particles.splice(i, 1); else { p.x += p.vx * dt / 1000; p.y += p.vy * dt / 1000; p.vy += 260 * dt / 1000; } } },
      draw(c) { for (const p of particles) { c.globalAlpha = 1 - p.age / p.life; c.fillStyle = p.color; c.beginPath(); c.ellipse(p.x, p.y, p.size * (1 - p.age / p.life), Math.max(1, p.size * .48), p.age * 2, 0, Math.PI * 2); c.fill(); } c.globalAlpha = 1; },
      jitter() { return shake ? (random() - .5) * shake : 0; },
      noiseSeed(value) { seed = value >>> 0 || 1; }
    };
  };
})(window.Toppleworks);
