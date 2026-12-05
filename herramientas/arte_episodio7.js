// Episode 7, "The roots of the world": caverns under the Mist, lit by the roots of the old world,
// through which the stolen light flows up to the Tower of Dawn.
// - Cavern colors for the outdoor renderer (loam and moss instead of grass, glowing root knots
//   instead of trees, luminous mushrooms instead of flowers), by "day" (the roots glow gold) and by
//   night (the cloak of Dusk: blue darkness).
// - Sleeping roots ('R'): a wall of roots that, at night, recoils from the light of the lantern of
//   Dawn (drawn with the shadow palette: by day roots, at night the bare ground). Plates ('P').
// - Maren and Corvin, echoes of light of Tobías's old companions; the shield of Corvin; the glow of
//   the pillar where Maren hides.
const A = require('./arte_bosque');
const { bola, caja, contorno, pon } = require('./estilo');
const E6 = require('./arte_episodio6');

Object.assign(A.COLORES, {
  mR0: '#c08a20', mR1: '#f0c850', mR2: '#fff0a8', mR3: '#ffffff', mRp: '#ffe0c8', mRo: '#a05a28', // Maren: light
  cV0: '#7a6a3a', cV1: '#c8b070', cV2: '#f4e6b0', cV3: '#ffffff', cVr: '#e05030', cVo: '#3a3020', // Corvin: armor of light, red plume
  rG0: '#ffb020', rG1: '#ffe680', rG2: '#ffffff', // glow of the pillar
});

// ---------------------------------------------------------------- cavern colors
const RAICES = {
  xH0: '#221a2c', xH1: '#342842', xH2: '#4c3c5e', xH3: '#6e5c86', // loam with moss
  xS0: '#3e2414', xS1: '#6a4224', xS2: '#94643a', xS3: '#e0b070', // path over a glowing root
  xR0: '#16121e', xR1: '#30293e', xR2: '#4c4460', xR3: '#787096', // rock of the cavern
  xF0: '#0c3c40', xF1: '#187468', xF2: '#40c0a0', xF3: '#b4fff0', // knots of luminous roots
  xP0: '#2a2438', xP1: '#463e5c', xP2: '#625a80', // old flagstones
  xA0: '#0c2040', xA1: '#163c70', xA2: '#3474b8', xA3: '#9cdcff', // dark water
  xFr: '#ff7cc0', xFy: '#fff070', xFb: '#7ce0ff', xFl: '#c4a0ff', xD1: '#ffffff', // glowing mushrooms
};
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const hex = (v) => '#' + v.map((x) => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, '0')).join('');
const DIA = ([r, g, b]) => [r * 1.06 + 4, g * 1.0, b * 0.9]; // the roots glow warm
const NOCHE = ([r, g, b]) => [r * 0.36, g * 0.42, b * 0.7 + 12]; // the cloak of Dusk
// the shadow palette of episode 6 + the sleeping roots (SR*)
const PALETA_SOMBRA = [...E6.PALETA_SOMBRA, 'SR0', 'SR1', 'SR2', 'SR3'];
function colores(modo) {
  const c = {};
  const base = { ...A.COLORES, ...RAICES };
  for (const [k, v] of Object.entries(base)) c[k] = typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v) ? hex((modo === 'noche' ? NOCHE : DIA)(rgb(v))) : v;
  if (modo === 'noche') Object.assign(c, { SV: c.K, SB0: '#3c2464', SB1: '#6c4cb0', SB2: '#a68cec', SN: c.xH1, SZ0: '#1c1030', SZ1: '#4c2c74', SZ2: '#8454b8', SR0: c.xH1, SR1: c.xH1, SR2: c.xH1, SR3: c.xH1 });
  else Object.assign(c, { SV: c.K, SB0: c.K, SB1: c.K, SB2: c.K, SN: c.xH1, SZ0: c.xH1, SZ1: c.xH1, SZ2: c.xH1, SR0: '#3a1c0c', SR1: '#7a4420', SR2: '#c07a38', SR3: '#f8c870' });
  return c;
}

// ---------------------------------------------------------------- sleeping roots and plates
function raices(escena, plano) {
  E6.sombras(escena, plano);
  plano.forEach((fila, by) => fila.forEach((ch, bx) => {
    const x0 = bx * 16, y0 = by * 16;
    if (ch === 'R') { // a tangle of thick roots, hanging from the rock
      for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
        let c = 'SN';
        for (const [cx, f] of [[3, 0], [8, 2], [13, 4]]) {
          const xx = cx + Math.round(1.6 * Math.sin((y + bx * 5 + f) / 2.6));
          const d = Math.abs(x - xx);
          if (d <= 2) c = d === 2 ? 'SR0' : x < xx ? 'SR2' : 'SR1';
          if (d === 0 && (y + f) % 6 === 0) c = 'SR3';
        }
        A.pon(escena, x0 + x, y0 + y, c);
      }
    } else if (ch === 'P') { // a stone plate set in the floor
      for (let y = 2; y < 15; y++) for (let x = 1; x < 15; x++) {
        const borde = x === 1 || x === 14 || y === 2 || y === 14;
        A.pon(escena, x0 + x, y0 + y, borde ? 'K' : y === 3 || x === 2 ? 'xR3' : y === 13 || x === 13 ? 'xR1' : (x + y) % 5 === 0 ? 'xR3' : 'xR2');
      }
    }
  }));
}

// ---------------------------------------------------------------- the echoes
function marco(dibujar) {
  const f = A.lienzo(16, 24);
  dibujar(f);
  contorno(f, 'mR0');
  const l = A.lienzo(32, 32);
  A.estampar(l, f, 8, 6);
  return l;
}
// Maren: an echo of light with long flowing hair; f = 1: arms up, casting
function maren(f = 0) {
  return marco((l) => {
    bola(l, 8, 17, 6.6, 7, ['mR0', 'mR1', 'mR2'], (x, y) => y < 24 - ((x + f) % 3 === 0 ? 1 : 0)); // robe
    for (let y = 12; y < 23; y += 2) pon(l, 8, y, 'mR3');
    const manos = f ? [[2, 8], [14, 8]] : [[2.5, 16], [13.5, 16]];
    for (const [hx, hy] of manos) { bola(l, hx, hy, 1.6, 1.6, ['mRp']); if (f) caja(l, hx - 0.5, hy, hx + 0.5, 15, 'mR1'); }
    bola(l, 8, 8, 7, 7, ['mR0', 'mR1', 'mR2']); // hair
    caja(l, 1, 8, 3, 18, (x, y) => (y % 3 ? 'mR1' : 'mR2')); caja(l, 13, 8, 15, 18, (x, y) => (y % 3 ? 'mR1' : 'mR2'));
    bola(l, 8, 9, 4.8, 4.6, ['mRp']); // face
    for (const ex of [6, 9]) caja(l, ex, 9, ex + 1, 11, 'mRo');
    pon(l, 7, 12, 'mR0'); pon(l, 8, 12, 'mR0');
    bola(l, 8, 1.5, 2.2, 1.6, ['mR3']); // a star on the forehead
  });
}
// Corvin: a knight of light with a red plume; f = 1: raising the head, shouting
function corvin(f = 0) {
  const l = A.lienzo(16, 24);
  for (const x of [4, 9]) caja(l, x - 1, 19, x + 3, 24, 'cV0'); // greaves
  bola(l, 8, 15.5, 6.4, 5.4, ['cV0', 'cV1', 'cV2']); // breastplate
  caja(l, 3, 18, 13, 19, 'cVo');
  for (let y = 11; y < 18; y++) pon(l, 8, y, 'cV3');
  for (const hx of [1.8, 14.2]) bola(l, hx, f ? 11 : 15, 2, 2.2, ['cV0', 'cV1']); // gauntlets
  bola(l, 8, 6.5 - f, 6, 5.8, ['cV0', 'cV1', 'cV2', 'cV3']); // helmet
  caja(l, 3, 7 - f, 13, 8 - f, 'cVo'); // visor
  pon(l, 5, 7 - f, 'cV3'); pon(l, 11, 7 - f, 'cV3');
  for (let k = 0; k < 6; k++) bola(l, 8 + k * 0.6, 0.5 - f + k * 0.2, 1.4, 1.2, ['cVr']); // plume
  contorno(l, 'cVo');
  const r = A.lienzo(32, 32);
  A.estampar(r, l, 8, 6);
  return r;
}
// The shield of Corvin (16x16): round, with the sun
function escudo() {
  const l = A.lienzo(16, 16);
  bola(l, 7.5, 7.5, 6.6, 6.6, ['cV0', 'cV1', 'cV2']);
  bola(l, 7.5, 7.5, 2.6, 2.6, ['rG0', 'rG1']);
  for (let a = 0; a < 8; a++) pon(l, 7.5 + Math.cos((a * Math.PI) / 4) * 4.4, 7.5 + Math.sin((a * Math.PI) / 4) * 4.4, 'rG1');
  return contorno(l, 'cVo');
}
// The glow of the pillar where Maren hides (16x16, 2 frames)
function resplandor(f = 0) {
  const l = A.lienzo(16, 16);
  const r = f ? 5.4 : 4.6;
  bola(l, 7.5, 7.5, r, r, ['rG0', 'rG1', 'rG2']);
  for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) for (let k = r + 0.5; k < r + 2.5 + f; k++) pon(l, 7.5 + dx * k, 7.5 + dy * k, 'rG1');
  return l;
}

module.exports = { colores, raices, PALETA_SOMBRA, maren, corvin, escudo, resplandor };
