'use strict';
window.Toppleworks = window.Toppleworks || {};
(function (T) {
  // Hum, dealt 1/3: fibrous paper, pressed stock; workshop serif by request.
  T.COLORS = {
    ink: '#262f2c', muted: '#454e46', cream: '#f8f3df', paper: '#f8f3df', paperDeep: '#e8dfc2', paperLight: '#fff9e9',
    accent: '#596158', accentDeep: '#454e46', accentInk: '#262f2c', edge: '#b7a986', tape: '#d7c68e',
    wood: '#b98445', woodBox: '#cfa05e', woodLight: '#e7c087', woodDark: '#684426', woodBrace: '#aa773b', woodNail: '#665036',
    steel: '#697870', metal: '#8b9680', metalLight: '#b6bda3', metalDark: '#48594f', metalRivet: '#e4dfb9',
    rubber: '#a59647', rubberLight: '#dfd38c', rubberDark: '#756329', wheel: '#39483e', wheelHub: '#aaa88a',
    rope: '#896a3f', ropeLight: '#d1c8a1', swing: '#4d6052', pin: '#d5bd78',
    sky: '#f0ecd7', horizon: '#e7dfbb', distance: '#d9d2ae', hill: '#c8c5a0', fence: '#a6ab87',
    sun: '#f6efc5', bench: '#c6a16c', benchGrain: '#a68554', ground: '#766b4d', stripe: '#d6c665',
    blueprint: '#f8f3df', blueprintFold: '#ded4b6', blueprintPin: '#96997d', measurement: '#727b64',
    fibre: 'rgba(113,87,41,.045)', fibreLight: 'rgba(255,249,226,.35)', grain: 'rgba(113,69,30,.38)',
    texture: 'rgba(113,69,30,.035)', textureLine: 'rgba(113,69,30,.025)',
    shadow: 'rgba(44,50,32,.23)', ropeShadow: 'rgba(55,50,35,.14)', motion: 'rgba(93,78,49,.18)',
    blueprintGrid: 'rgba(98,113,103,.13)', blueprintInk: 'rgba(98,113,103,.52)',
    hangingRope: 'rgba(137,106,63,.48)', hangingLoop: 'rgba(137,106,63,.46)', hangingKnot: 'rgba(137,106,63,.6)',
    dust: 'rgba(255,253,227,.65)', shavings: '#ebd2a3', sawdust: '#fff0c9',
    metalScratch: 'rgba(229,226,189,.3)', metalScuff: 'rgba(50,86,75,.18)',
    steelShine: 'rgba(255,248,232,.85)', steelScuff: 'rgba(165,185,170,.45)',
    scrim: 'rgba(34,56,44,.26)', particleWood: '#c58a4b', particleMetal: '#b2b6a0',
    selection: '#262f2c', crosshair: '#fff8d7', result: '#303c32', resultMuted: '#d5d7bd'
  };
  T.ACCENT_ACTION = '#d6cf48';
  T.SELECT_STYLE = Object.freeze({ fill: T.COLORS.paperDeep, stroke: T.COLORS.ink });
  T.STATUS_STYLE = Object.freeze({ fill: T.COLORS.paper, text: T.COLORS.ink });
  T.FONTS = { display: 'Georgia, "Times New Roman", serif', label: 'system-ui, -apple-system, "Segoe UI", sans-serif' };
  T.FONT = T.FONTS.label;
  T.RADIUS = Object.freeze({ sheet: 3, tag: 3, pill: 9 });
  T.W = 1280; T.H = 720; T.GROUND = 574; T.STEP = 1000 / 60;
  T.MAX_PARTS = 180;
  T.PART_KEYS = ['beam', 'wood', 'metal', 'rubber', 'steel', 'wheel', 'rope'];
  if (typeof document !== 'undefined') {
    const style = document.documentElement.style;
    style.setProperty('--paper', T.COLORS.sky); style.setProperty('--ink', T.COLORS.ink);
    style.setProperty('--focus', T.COLORS.ink); style.setProperty('--font-label', T.FONTS.label);
  }
  T.random = function (seed) {
    let n = seed >>> 0;
    return function () { n = (Math.imul(n, 1664525) + 1013904223) >>> 0; return n / 4294967296; };
  };
  T.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
})(window.Toppleworks);
