// Episode 6, "The lands of dusk": a frozen world in a perpetual sunset.
// - Winter colors for the outdoor renderer (snow instead of grass, pines or ice crystals instead of
//   leaves, ice instead of water), in two versions: dusk (day) and night (the cloak of Dusk).
// - Shadow bridges ('Y') and shadow brambles ('Z'): they are drawn with their own palette, which by
//   day has every color equal to what's around them (the void of the chasm, the snow), so they only
//   show up at night, when that palette changes.
// - Frost wolf, spirit of stolen light, Ilse (the elder of Velaluna) and the Wolf of the Long Winter.
const A = require('./arte_bosque');
const { bola, caja, contorno, pon } = require('./estilo');

Object.assign(A.COLORES, {
  wL0: '#3c4868', wL1: '#7890b8', wL2: '#b8cce8', wL3: '#f0f6ff', wL4: '#78d8ff', wLo: '#ffc830', // wolf
  wE0: '#e08818', wE1: '#ffc850', wE2: '#fff4c8', wE3: '#804010', // spirit of stolen light
  wIl0: '#787890', wIl1: '#b8b8cc', wIl2: '#ececf8', // Ilse: grey hair
  wIv0: '#482868', wIv1: '#7848a8', wIv2: '#a880d8', // Ilse: dusk-purple dress
});

// ---------------------------------------------------------------- winter colors
const INVIERNO = {
  xH0: '#8890b8', xH1: '#c8cce8', xH2: '#e2e4f4', xH3: '#ffffff', // snow
  xA0: '#5878b0', xA1: '#88b0d8', xA2: '#b8d8f0', xA3: '#f0f8ff', // ice
  xS0: '#7c7498', xS1: '#a49cc4', xS2: '#c6bede', xS3: '#e8e2f6', // trodden snow
  xFr: '#a0e0ff', xFy: '#e8faff', xFl: '#c4b4ff', xD1: '#f0f0ff', // ice crystals instead of flowers
};
const PINOS = { xF0: '#163640', xF1: '#285664', xF2: '#468694', xF3: '#b0e0ec' }; // pines with snow
const CRISTALES = { xF0: '#2448a0', xF1: '#4888d8', xF2: '#88c8f8', xF3: '#e4faff' }; // trees of ice
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const hex = (v) => '#' + v.map((x) => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, '0')).join('');
const DIA = ([r, g, b]) => [r * 1.04 + 6, g * 0.92, b * 0.88]; // the eternal sunset: warm light
const NOCHE = ([r, g, b]) => [r * 0.34, g * 0.4, b * 0.68 + 10]; // the cloak of Dusk: blue night
const PALETA_SOMBRA = ['SV', 'SB0', 'SB1', 'SB2', 'SN', 'SZ0', 'SZ1', 'SZ2'];
function colores(modo, cristal) {
  const c = {};
  const base = { ...A.COLORES, ...INVIERNO, ...(cristal ? CRISTALES : PINOS) };
  for (const [k, v] of Object.entries(base)) c[k] = typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v) ? hex((modo === 'noche' ? NOCHE : DIA)(rgb(v))) : v;
  if (modo === 'noche') Object.assign(c, { SV: c.K, SB0: '#3c2464', SB1: '#6c4cb0', SB2: '#a68cec', SN: c.xH1, SZ0: '#1c1030', SZ1: '#4c2c74', SZ2: '#8454b8' });
  else Object.assign(c, { SV: c.K, SB0: c.K, SB1: c.K, SB2: c.K, SN: c.xH1, SZ0: c.xH1, SZ1: c.xH1, SZ2: c.xH1 });
  return c;
}

// ---------------------------------------------------------------- shadow bridges and brambles
function sombras(escena, plano) {
  plano.forEach((fila, by) => fila.forEach((ch, bx) => {
    if (ch !== 'Y' && ch !== 'Z') return;
    const x0 = bx * 16, y0 = by * 16;
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      let c;
      if (ch === 'Y') { // planks of shadow over the void, with a rope at each side
        const dy = y % 4;
        c = x === 1 || x === 14 ? 'SB0' : x < 1 || x > 14 ? 'SV' : dy === 3 ? 'SB0' : dy === 0 ? 'SB2' : 'SB1';
      } else { // thorny vines of shadow over the snow
        const o1 = Math.round(3 * Math.sin((x + bx * 16) / 2.5)), o2 = Math.round(3 * Math.sin((x + bx * 16) / 2.5 + 2));
        const a = y - (5 + Math.round(o1 / 2)), b = y - (11 + Math.round(o2 / 2));
        c = 'SN';
        if (Math.abs(a) <= 3 || Math.abs(b) <= 3) c = 'SZ1'; // two thick vines
        if (a === -3 || b === -3) c = 'SZ2';
        if (a === 3 || b === 3) c = 'SZ0';
        if (c === 'SN' && (x + bx * 3) % 5 === 0 && (a === -4 || b === 4)) c = 'SZ0'; // thorns
        if (c === 'SZ1' && (x * 5 + y * 3) % 13 === 0) c = 'SZ0';
      }
      A.pon(escena, x0 + x, y0 + y, c);
    }
  }));
}

// ---------------------------------------------------------------- wolves
// side view looking left; s = scale; f = 1: lunging (legs stretched); aullar: head up, howling
function dibujarLobo(b, s, f, aullar, grande) {
  const P = (x, y, c) => caja(b, Math.round(x * s), Math.round(y * s), Math.round(x * s) + Math.max(1, Math.round(s)), Math.round(y * s) + Math.max(1, Math.round(s)), c);
  const piernas = f ? [[4, -1], [7, -1], [15, 1], [18, 1]] : [[5.5, 0], [8, 0], [14.5, 0], [17, 0]];
  for (const [x, d] of piernas) {
    const x0 = Math.round((x + d) * s), x1 = Math.round((x + d) * s + 1.3 * s);
    caja(b, x0, Math.round(11 * s), x1, Math.round(17 * s), 'wL1'); // thin legs
    caja(b, x0, Math.round(17 * s) - Math.max(1, Math.round(s) - 1), x1 + (s > 1 ? 1 : 0), Math.round(17 * s), 'wL0'); // paws
  }
  bola(b, 12.5 * s, 9.5 * s, 7 * s, 3.4 * s, ['wL1', 'wL2', 'wL3']); // slim body
  bola(b, 20.5 * s, 7 * s, 1.8 * s, 3.4 * s, ['wL1', 'wL2', 'wL3']); // bushy tail, up
  bola(b, 21.2 * s, 4.2 * s, 1.1 * s, 1.3 * s, ['wL3']);
  if (grande) for (let k = 0; k < 3; k++) bola(b, (9.5 + k * 2.6) * s, (6 - (k % 2) * 0.6) * s, 1 * s, 2 * s, ['wL4', 'wL3']); // frost spikes on the back
  const hy = aullar ? 3.4 : f ? 7 : 6, hx = aullar ? 6.5 : 5.5;
  bola(b, 7 * s, 10 * s, 2.8 * s, 3.2 * s, ['wL2', 'wL3']); // ruff on the chest
  bola(b, hx * s, hy * s, 3.3 * s, 2.9 * s, ['wL1', 'wL2', 'wL3']); // head
  if (aullar) bola(b, (hx - 1.8) * s, (hy - 2.8) * s, 1.3 * s, 2.2 * s, ['wL2', 'wL3']); // snout up, howling
  else bola(b, (hx - 3.4) * s, (hy + 1.2) * s, 2.6 * s, 1.4 * s, ['wL2', 'wL3']); // long snout
  for (const [x, y] of [[hx - 0.5, hy - 3], [hx + 0.5, hy - 3], [hx, hy - 4], [hx, hy - 5], [hx + 1.8, hy - 3], [hx + 2.6, hy - 3], [hx + 2.2, hy - 4], [hx + 2.2, hy - 5]]) P(x, y, 'wL1'); // pointed ears
  P(hx - 1.2, hy - 0.6, 'wLo'); // eye
  if (!aullar) P(hx - 5.8, hy + 0.6, 'K'); // nose
}
function lobo(f = 0) {
  const b = A.lienzo(23, 19);
  dibujarLobo(b, 1, f, false, false);
  contorno(b);
  const l = A.lienzo(32, 32);
  A.estampar(l, b, 5, 12);
  return l;
}
// The Wolf of the Long Winter: 64x64, with a mane of frost
function loboGrande(aullar = false) {
  const b = A.lienzo(60, 46);
  dibujarLobo(b, 2.5, 0, aullar, true);
  contorno(b);
  const l = A.lienzo(64, 64);
  A.estampar(l, b, 2, 16);
  return l;
}

// A spirit of stolen light: a warm wisp with a face and a flickering tail
function espiritu(f = 0) {
  const l = A.lienzo(32, 32);
  const o = f ? 1 : -1;
  bola(l, 16 + o, 25, 1.6, 1.6, ['wE0', 'wE1']);
  bola(l, 16 - o, 22, 2.6, 2.4, ['wE0', 'wE1']);
  bola(l, 16, 15, 6.4, 6.2, ['wE0', 'wE1', 'wE2']);
  for (const [x, y] of [[13, 14], [13, 15], [18, 14], [18, 15]]) pon(l, x, y, 'wE3');
  pon(l, 15, 18, 'wE3'); pon(l, 16, 18, 'wE3');
  return contorno(l, 'wE3');
}

// Ilse, the elder of Velaluna: like Marta, with grey hair and a dusk-purple dress
function recolorear(spr, mapa) { return { ...spr, px: spr.px.map((c) => mapa[c] || c) }; }
function ilse(marta) {
  return recolorear(marta, { xQ0: 'wIl0', xQ1: 'wIl1', xQ2: 'wIl2', xV0: 'wIv0', xV1: 'wIv1', xV2: 'wIv2' });
}

module.exports = { colores, sombras, PALETA_SOMBRA, lobo, loboGrande, espiritu, ilse };
