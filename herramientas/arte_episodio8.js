// Episode 8, "The shared dawn": the Tower of Dawn and its summit.
// - Colors of the tower for the outdoor renderer: pale golden stone, columns of stolen light
//   instead of trees, and on the summit the sky (the water letter) all around. Three moods: the
//   stolen day ('dia'), the cloak's night ('noche') and the real dawn of the ending ('alba').
// - The Custodian of Dawn (64x64): Tobías fused with the stolen sun, a crown of rays.
// - The four Lights rising to the sky (16x16).
const A = require('./arte_bosque');
const { bola, caja, contorno, pon } = require('./estilo');

Object.assign(A.COLORES, {
  uS0: '#b05010', uS1: '#f09020', uS2: '#ffd040', uS3: '#fff4b0', uS4: '#ffffff', // the stolen sun
  uR0: '#c03018', uR1: '#ff7838', // rays
  uC0: '#5a3a20', uC1: '#8a6040', uCp: '#f0c8a0', // Tobías inside the sun (robe, skin)
  uL1: '#a0e0ff', uL2: '#ffffff', uL3: '#ffe080', uL4: '#ff9cd0', // the Lights
});

// ---------------------------------------------------------------- colors of the tower
const TORRE = {
  xH0: '#5a4630', xH1: '#8a7050', xH2: '#b09468', xH3: '#d8bc88', // floor of golden stone
  xS0: '#6a4a20', xS1: '#a07838', xS2: '#d0a850', xS3: '#fff0a0', // the path of light
  xR0: '#3a2c24', xR1: '#6c5640', xR2: '#a08a68', xR3: '#e0d0a8', // walls of the tower
  xF0: '#604010', xF1: '#b08020', xF2: '#f0d050', xF3: '#ffffd0', // columns of stolen light
  xP0: '#4a3c2c', xP1: '#7a6448', xP2: '#a89070', // flagstones
  xA0: '#3a2a5a', xA1: '#6a4a8a', xA2: '#c07aa8', xA3: '#ffd0a0', // the sky (seen from the summit)
  xFr: '#ff7c60', xFy: '#fff070', xFb: '#ffd0a0', xFl: '#ffe0f0', xD1: '#ffffff', // small lights
};
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const hex = (v) => '#' + v.map((x) => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, '0')).join('');
const MODOS = {
  dia: ([r, g, b]) => [r * 1.04 + 6, g, b * 0.86], // the stolen day: hot and yellow
  noche: ([r, g, b]) => [r * 0.34, g * 0.4, b * 0.72 + 14], // the cloak of Dusk
  alba: ([r, g, b]) => [r * 0.92 + 26, g * 0.86 + 18, b * 0.9 + 34], // the real dawn: soft pink and blue
};
function colores(modo) {
  const c = {};
  const base = { ...A.COLORES, ...TORRE };
  for (const [k, v] of Object.entries(base)) c[k] = typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v) ? hex(MODOS[modo](rgb(v))) : v;
  if (modo === 'alba') Object.assign(c, { xA0: '#4a6cc0', xA1: '#7aa0e0', xA2: '#f0a8c8', xA3: '#fff0c0' }); // a clean sky at last
  if (modo === 'noche') Object.assign(c, { SV: c.K, SB0: '#3c2464', SB1: '#6c4cb0', SB2: '#a68cec', SN: c.xH1, SZ0: '#1c1030', SZ1: '#4c2c74', SZ2: '#8454b8', SR0: c.xH1, SR1: c.xH1, SR2: c.xH1, SR3: c.xH1 });
  else Object.assign(c, { SV: c.K, SB0: c.K, SB1: c.K, SB2: c.K, SN: c.xH1, SZ0: c.xH1, SZ1: c.xH1, SZ2: c.xH1, SR0: c.xH1, SR1: c.xH1, SR2: c.xH1, SR3: c.xH1 });
  return c;
}

// ---------------------------------------------------------------- the Custodian of Dawn (64x64)
// A great sun with a crown of rays and, in the middle, Tobías with his arms open. f = 1: flaring.
function custodio(f = 0) {
  const l = A.lienzo(64, 64);
  const rayos = 12;
  for (let k = 0; k < rayos; k++) { // the crown of rays
    const a = (k / rayos) * Math.PI * 2 + (f ? Math.PI / rayos : 0);
    const largo = k % 2 ? 29 : 25 + f * 3;
    for (let d = 15; d < largo; d++) {
      const ancho = d < 22 ? 1.6 : 0.8;
      for (let s = -ancho; s <= ancho; s += 0.5) {
        const x = 32 + Math.cos(a) * d - Math.sin(a) * s, y = 31 + Math.sin(a) * d + Math.cos(a) * s;
        pon(l, x, y, d > largo - 4 ? 'uR1' : 'uR0');
      }
    }
  }
  bola(l, 32, 31, 18, 18, ['uS0', 'uS1', 'uS2', 'uS3']); // the sun
  bola(l, 32, 31, 13, 13, f ? ['uS2', 'uS3', 'uS4'] : ['uS1', 'uS2', 'uS3']);
  // Tobías inside: robe, open arms, bald head and white beard
  bola(l, 32, 38, 6, 8, ['uC0', 'uC1']);
  caja(l, 20, 31, 44, 34, (x) => (Math.abs(x - 32) > 5 ? 'uC1' : null));
  bola(l, 20, 32, 1.8, 1.8, ['uCp']); bola(l, 44, 32, 1.8, 1.8, ['uCp']);
  bola(l, 32, 26, 4.6, 4.6, ['uCp']);
  bola(l, 32, 31, 3.6, 3, ['uS4']); // the beard
  pon(l, 30, 26, 'K'); pon(l, 34, 26, 'K');
  if (f) { pon(l, 30, 25, 'uS4'); pon(l, 34, 25, 'uS4'); } // the eyes burn
  return contorno(l, 'uS0');
}

// Tobías without strength (32x32 frame): kneeling, the light gone out of him
function tobiasRendido() {
  const l = A.lienzo(16, 24);
  bola(l, 8, 18, 7, 6, ['uC0', 'uC1']); // the robe, on his knees
  caja(l, 2, 21, 14, 24, 'uC0');
  bola(l, 8, 10, 4.4, 4.4, ['uCp']); // the head, bowed
  bola(l, 8, 14, 3.4, 2.6, ['xWh', 'xWh']); // the white beard
  pon(l, 6, 10, 'K'); pon(l, 10, 10, 'K');
  bola(l, 2.5, 17, 1.6, 1.6, ['uCp']); bola(l, 13.5, 17, 1.6, 1.6, ['uCp']);
  contorno(l, 'K');
  const r = A.lienzo(32, 32);
  A.estampar(r, l, 8, 6);
  return r;
}

// One of the four Lights going back to the sky (16x16). k: which one (color)
function luz(k = 0) {
  const l = A.lienzo(16, 16);
  const c = ['uL1', 'uL3', 'uL4', 'uL2'][k & 3];
  bola(l, 7.5, 7.5, 5, 5, [c, 'uL2']);
  for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) for (let d = 5.5; d < 7.5; d++) pon(l, 7.5 + dx * d, 7.5 + dy * d, c);
  return l;
}

module.exports = { colores, custodio, tobiasRendido, luz };
