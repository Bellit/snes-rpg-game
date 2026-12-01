// Village objects in the detailed style: house (48x48), fountain (32x32) and fence (16x16).
// They add their colors and palettes to the ones in arte_bosque.

const A = require('./arte_bosque');

Object.assign(A.COLORES, {
  // terracotta roof
  RT0: '#4a1a14', RT1: '#7e2e1e', RT2: '#b04a2a', RT3: '#dc7a48',
  // plaster
  WA0: '#9a8a70', WA1: '#d4c6a4', WA2: '#f4ead0',
});
// House palette (roof, plaster, wood, stone base and the grass at the edges)
A.PALETAS_BG.push(['K', 'RT0', 'RT1', 'RT2', 'RT3', 'WA0', 'WA1', 'WA2', 'T0', 'T1', 'T2', 'E1', 'G1', 'G2', 'G3']);
// Fountain palette (grey stone and water, over the cobbles of the plaza)
A.PALETAS_BG.push(['K', 'R0', 'R1', 'R2', 'R3', 'R4', 'W0', 'W1', 'W2', 'W3', 'Fw', 'E1', 'E2', 'E3', 'G2']);

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
const tono = (rampa, v, x, y) => {
  const f = Math.min(Math.max(v, 0), 0.9999) * rampa.length + (BAYER[(y & 3) * 4 + (x & 3)] - 0.5) * 0.6;
  return rampa[Math.min(Math.max(Math.floor(f), 0), rampa.length - 1)];
};

// House seen from the front: tiled roof, timber-framed wall, door and two windows
function casa() {
  const l = A.lienzo(48, 48);
  const n = A.ruido(91, 4, 32);
  // roof (rows of tiles, staggered)
  for (let y = 1; y < 30; y++) {
    const margen = y < 4 ? 4 - y : 0;
    for (let x = 1 + margen; x < 47 - margen; x++) {
      let c;
      if (y <= 3) c = y === 3 ? 'RT1' : 'RT0'; // ridge
      else {
        const fila = Math.floor((y - 4) / 4), yy = (y - 4) % 4;
        const v = 0.85 - (y - 4) / 40 - (x > 30 ? 0.12 : 0) + (n(x, y) - 0.5) * 0.15;
        if (yy === 3) c = 'RT0';
        else if ((x + fila * 3) % 6 === 0) c = 'RT0';
        else if (yy === 0) c = tono(['RT1', 'RT2', 'RT3'], v + 0.15, x, y);
        else c = tono(['RT1', 'RT2', 'RT3'], v - 0.15 * yy, x, y);
      }
      A.pon(l, x, y, c);
    }
  }
  // chimney
  for (let y = 0; y < 9; y++) for (let x = 34; x < 40; x++) A.pon(l, x, y, y < 2 ? 'K' : x === 34 ? 'WA2' : x === 39 ? 'WA0' : 'WA1');
  // eave shadow and wall
  for (let x = 2; x < 46; x++) { A.pon(l, x, 30, 'K'); A.pon(l, x, 31, 'WA0'); }
  for (let y = 32; y < 45; y++) for (let x = 3; x < 45; x++) {
    const v = 0.6 - (x - 3) / 90 + (n(x + 7, y) - 0.5) * 0.35;
    A.pon(l, x, y, tono(['WA0', 'WA1', 'WA2'], v, x, y));
  }
  // timber frame
  for (const bx of [3, 15, 32, 43]) for (let y = 31; y < 45; y++) { A.pon(l, bx, y, 'T1'); A.pon(l, bx + 1, y, 'T0'); }
  for (let x = 3; x < 45; x++) { A.pon(l, x, 32, 'T1'); A.pon(l, x, 33, 'T0'); }
  // door with planks
  for (let y = 35; y < 46; y++) for (let x = 19; x < 29; x++) {
    let c = x === 19 || x === 28 || y === 35 ? 'T0' : (x - 20) % 3 === 2 ? 'T0' : x < 24 ? 'T2' : 'T1';
    if (x === 26 && y === 41) c = 'WA2'; // knob
    A.pon(l, x, y, c);
  }
  // windows with shutters
  for (const vx of [6, 35]) for (let y = 36; y < 42; y++) for (let x = vx; x < vx + 7; x++) {
    let c = x === vx || x === vx + 6 ? 'T1' : y === 36 || y === 41 ? 'T0' : 'K';
    if (c === 'K' && x === vx + 2 && y === 37) c = 'WA2'; // reflection on the glass
    A.pon(l, x, y, c);
  }
  // stone base
  for (let y = 45; y < 48; y++) for (let x = 3; x < 45; x++) if (!(x >= 19 && x < 29)) A.pon(l, x, y, (x + y * 3) % 7 === 0 ? 'K' : y === 45 ? 'WA0' : 'E1');
  A.contornoExterior(l, 'K');
  return l;
}

// Round fountain seen in 3/4 view: rim, water, central pillar and spout
function fuente() {
  const l = A.lienzo(32, 32);
  const cx = 16, cy = 15;
  // front face of the basin (below the rim)
  for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
    const dx = (x + 0.5 - cx) / 15, dy = (y + 0.5 - cy - 4) / 11;
    if (dx * dx + dy * dy <= 1 && y > cy) A.pon(l, x, y, dx < -0.4 ? 'R2' : dx > 0.4 ? 'R0' : 'R1');
  }
  // rim and water
  for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
    const dx = (x + 0.5 - cx) / 15, dy = (y + 0.5 - cy) / 11, d = dx * dx + dy * dy;
    if (d > 1) continue;
    if (d > 0.62) A.pon(l, x, y, tono(['R1', 'R2', 'R3', 'R4'], 0.55 - dx * 0.35 - dy * 0.4, x, y));
    else A.pon(l, x, y, d > 0.5 && dy < 0 ? 'W0' : tono(['W0', 'W1', 'W2'], 0.55 + dy * 0.3 - dx * 0.1, x, y));
  }
  // ripples
  for (const [x, y, n] of [[9, 15, 3], [19, 18, 4], [12, 20, 3], [21, 12, 2]]) for (let i = 0; i < n; i++) A.pon(l, x + i, y, 'W3');
  // pillar and spout
  for (let y = 7; y < 17; y++) for (let x = 14; x < 19; x++) A.pon(l, x, y, x === 14 ? 'R4' : x === 18 ? 'R1' : 'R3');
  for (let x = 13; x < 20; x++) { A.pon(l, x, 6, 'R4'); A.pon(l, x, 7, 'R2'); }
  for (const [x, y] of [[16, 3], [15, 4], [17, 4], [16, 5], [12, 8], [20, 8], [11, 10], [21, 10], [11, 12], [21, 12]]) A.pon(l, x, y, y < 6 ? 'Fw' : 'W3');
  A.contornoExterior(l, 'K');
  return l;
}

// Wooden fence: two rails and two posts per block (continuous between blocks)
function valla() {
  const l = A.lienzo(16, 16);
  for (let x = 0; x < 16; x++) for (const [y, c] of [[5, 'T2'], [6, 'T1'], [7, 'T0'], [10, 'T2'], [11, 'T1'], [12, 'T0']]) A.pon(l, x, y, c);
  for (const px of [2, 11]) for (let y = 2; y < 15; y++) { A.pon(l, px, y, 'T2'); A.pon(l, px + 1, y, 'T1'); A.pon(l, px + 2, y, 'T0'); }
  for (const px of [2, 11]) { A.pon(l, px, 2, 'T2'); A.pon(l, px + 1, 2, 'T2'); }
  A.contornoExterior(l, 'K');
  return l;
}

// Stamps an object and first darkens the ground where its shadow falls (shifted dx, dy)
function estamparConSombra(escena, obj, x0, y0, dx, dy) {
  const hecho = new Set();
  for (let y = 0; y < obj.alto; y++) for (let x = 0; x < obj.ancho; x++) {
    if (!obj.px[y * obj.ancho + x]) continue;
    const sx = x + dx, sy = y + dy;
    if (sx < obj.ancho && sy < obj.alto && obj.px[sy * obj.ancho + sx]) continue;
    const X = x0 + sx, Y = y0 + sy, k = Y * escena.ancho + X;
    if (hecho.has(k) || !A.dentro(escena, X, Y)) continue;
    hecho.add(k);
    escena.px[k] = A.oscurecer(A.oscurecer(escena.px[k]));
  }
  A.estampar(escena, obj, x0, y0);
}

module.exports = { casa, fuente, valla, estamparConSombra };
