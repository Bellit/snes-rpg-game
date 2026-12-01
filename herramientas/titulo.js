// Title screen (256x224): sunset over Brezal with the gold logo.
// The whole image goes on BG1 with its own palettes (max 7, from palette 1).

const A = require('./arte_bosque');
const { GLIFOS } = require('./fuente');

Object.assign(A.COLORES, {
  // sky, from top (night) to the horizon (sunset)
  SK0: '#141430', SK1: '#22224a', SK2: '#3a2c64', SK3: '#5a3672', SK4: '#864274',
  SK5: '#b4566e', SK6: '#de7462', SK7: '#f2a05c', SK8: '#fcd088', SOL: '#fff4cc',
  // distant mountains
  MT0: '#3a2c5c', MT1: '#56406e', MT2: '#7c5a82',
  // forest and village in the shade, with the light of the sunset on the edges
  BQ0: '#0c1418', BQ1: '#16242a', BQ2: '#22382e', BQ3: '#344e36', BRD: '#d08050', VEN: '#ffd070',
  // gold of the logo
  LG0: '#4a2410', LG1: '#8a4e16', LG2: '#cc8a26', LG3: '#f4c858', LG4: '#fff2c0', SH: '#0a0818',
});
const PALETAS_TITULO = [
  ['SK0', 'SK1', 'SK2', 'SK3', 'SK4', 'SK5', 'SK6', 'SK7', 'SK8', 'SOL', 'MT0', 'MT1', 'MT2', 'BQ0', 'BQ1'], // sky
  ['BQ0', 'BQ1', 'BQ2', 'BQ3', 'BRD', 'VEN', 'MT0', 'MT1', 'MT2', 'SK5', 'SK6', 'SK7', 'SK8', 'SOL', 'K'], // forest and mountains
  ['G0', 'G1', 'G2', 'G3', 'G4', 'Gh', 'BQ0', 'BQ1', 'BQ2', 'BRD', 'E1', 'E2', 'Fp', 'Fy', 'Fw'], // meadow
  ['LG0', 'LG1', 'LG2', 'LG3', 'LG4', 'K', 'SH', 'SK0', 'SK1', 'SK2', 'SK3', 'SK4', 'SK5', 'MT0', 'MT1'], // logo
];

const ANCHO = 256, ALTO = 224;
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
const tono = (rampa, v, x, y, f = 1) => {
  const n = rampa.length, k = Math.min(Math.max(v, 0), 0.9999) * n + (BAYER[(y & 3) * 4 + (x & 3)] - 0.5) * f;
  return rampa[Math.min(Math.max(Math.floor(k), 0), n - 1)];
};
const HORIZONTE = 150, SOL_X = 150, SOL_Y = 112;

function dibujarTitulo() {
  const l = A.lienzo(ANCHO, ALTO);
  const n1 = A.ruido(201, 32, 256), n2 = A.ruido(202, 8, 256), n3 = A.ruido(203, 16, 256);

  // ---- sky with a gradient and the glow of the sun
  const CIELO = ['SK0', 'SK1', 'SK2', 'SK3', 'SK4', 'SK5', 'SK6', 'SK7', 'SK8'];
  for (let y = 0; y < ALTO; y++) for (let x = 0; x < ANCHO; x++) {
    const d = Math.hypot(x - SOL_X, (y - SOL_Y) * 1.6);
    let v = Math.pow(y / HORIZONTE, 1.15) + Math.max(0, 0.22 - d / 400);
    let c = tono(CIELO, v, x, y);
    if (d < 13) c = 'SOL'; else if (d < 17) c = (x + y) % 2 ? 'SOL' : 'SK8';
    A.pon(l, x, y, c);
  }
  // some stars at the top
  const r = A.rng(204);
  for (let k = 0; k < 40; k++) { const x = Math.floor(r() * ANCHO), y = Math.floor(r() * 50); A.pon(l, x, y, r() < 0.3 ? 'SK4' : 'SK3'); }

  // ---- distant mountains (side facing the sun lit up)
  const cima = (x) => 104 + n1(x * 1.5, 0) * 36 + n2(x * 2, 3) * 10 + 14 * Math.exp(-(((x - SOL_X) / 26) ** 2));
  for (let x = 0; x < ANCHO; x++) {
    const h = cima(x), pendiente = cima(x + 2) - cima(x - 2);
    for (let y = Math.floor(h); y < ALTO; y++) {
      let v = 0.35 + (pendiente < 0 ? 0.35 : -0.05) - (y - h) / 90 + (n2(x, y) - 0.5) * 0.2;
      if (y - h < 1.5) v += 0.3;
      A.pon(l, x, y, tono(['MT0', 'MT1', 'MT2'], v, x, y));
    }
  }

  // ---- hill with the forest, and Brezal on top on the left
  const colina = (x) => 158 - 30 * Math.exp(-(((x - 62) / 58) ** 2)) + (n3(x, 9) - 0.5) * 6;
  const copas = new Uint8Array(ANCHO * ALTO);
  for (let i = 0; i < 70; i++) { // treetops: circles along the hill
    const cx = (i * 37) % (ANCHO + 20) - 10 + r() * 6, cy = colina(cx) + 3 + r() * 5, rad = 5 + r() * 5;
    if (cx > 30 && cx < 95) continue; // gap for the village
    for (let y = Math.floor(cy - rad); y <= cy + rad; y++) for (let x = Math.floor(cx - rad); x <= cx + rad; x++) {
      if (x < 0 || y < 0 || x >= ANCHO || y >= ALTO) continue;
      if ((x - cx) ** 2 + (y - cy) ** 2 <= rad * rad) copas[y * ANCHO + x] = 1;
    }
  }
  const tex = A.texturaCopa(32);
  const enCopa = (x, y) => x >= 0 && y >= 0 && x < ANCHO && y < ALTO && copas[y * ANCHO + x];
  for (let y = 0; y < ALTO; y++) for (let x = 0; x < ANCHO; x++) {
    const enColina = y >= colina(x);
    if (!enColina && !enCopa(x, y)) continue;
    // the forest is backlit: dark, with the warm edge on the side facing the sun
    let c = A.leer(tex, x, y);
    const i = ['F0', 'F1', 'G1', 'G2', 'G3', 'G4', 'F5', 'F6'].indexOf(c);
    c = ['BQ0', 'BQ0', 'BQ1', 'BQ1', 'BQ2', 'BQ2', 'BQ3', 'BQ3'][Math.max(0, i)];
    const borde = !enCopa(x, y - 1) && y - 1 < colina(x);
    if (borde) c = x > 100 ? 'BRD' : 'BQ3';
    else if (!enCopa(x + 2, y - 2) && y - 2 < colina(x + 2) && x > 120) c = 'BQ3';
    A.pon(l, x, y, c);
  }
  // houses of Brezal: silhouettes with lit windows
  for (const [hx, ancho, alto] of [[38, 14, 10], [54, 18, 13], [76, 13, 9]]) {
    const mitad = Math.floor(ancho / 2); // integer: a fractional row would shift the pixel half a screen
    const base = Math.floor(colina(hx + mitad)) + 2;
    for (let y = base - alto - mitad; y < base; y++) for (let x = hx - 1; x <= hx + ancho; x++) {
      const tejado = y < base - alto && Math.abs(x - (hx + mitad)) > (y - (base - alto - mitad)) + 0.5;
      if (tejado) continue;
      A.pon(l, x, y, y < base - alto ? (x < hx + mitad ? 'BRD' : 'BQ1') : 'BQ0');
    }
    for (const vx of [hx + 3, hx + ancho - 5]) for (let y = base - alto + 3; y < base - alto + 6; y++) for (let x = vx; x < vx + 2; x++) A.pon(l, x, y, 'VEN');
    for (let y = base - alto - mitad - 4; y < base - alto - 1; y++) A.pon(l, hx + ancho - 4, y, 'BQ0'); // chimney
  }

  // ---- meadow in the foreground
  const hierba = A.texturaHierba(64), suelo = (x) => 186 + n3(x * 2, 40) * 10;
  for (let y = 0; y < ALTO; y++) for (let x = 0; x < ANCHO; x++) {
    if (y < suelo(x)) continue;
    let c = A.leer(hierba, x, y);
    if (y - suelo(x) < 3) c = x > 120 ? 'Gh' : 'G3'; // edge lit by the sunset
    if (y > 212) c = A.oscurecer(c);
    A.pon(l, x, y, c);
  }
  for (let k = 0; k < 14; k++) { const x = Math.floor(r() * 250), y = 196 + Math.floor(r() * 20); A.estampar(l, A.flor(r), x, y); }
  // tall blades in the foreground, in silhouette
  for (let x = 0; x < ANCHO; x += 2) { const alto = 4 + Math.floor(n2(x * 4, 77) * 14); for (let i = 0; i < alto; i++) A.pon(l, x + (i > alto - 3 ? 1 : 0), ALTO - 1 - i, 'BQ0'); }

  // ---- logo
  dibujarLogo(l);
  return { lienzo: l, paletas: PALETAS_TITULO };
}

// Scale2x: doubles the size of a mask smoothing the diagonals
function scale2x(m) {
  const w = m[0].length, h = m.length, o = Array.from({ length: h * 2 }, () => new Array(w * 2).fill(0));
  const g = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : m[y][x]);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const P = g(x, y), Ab = g(x, y - 1), B = g(x + 1, y), C = g(x - 1, y), D = g(x, y + 1);
    let e0 = P, e1 = P, e2 = P, e3 = P;
    if (C === Ab && C !== D && Ab !== B) e0 = Ab;
    if (Ab === B && Ab !== C && B !== D) e1 = B;
    if (D === C && D !== B && C !== Ab) e2 = C;
    if (B === D && B !== Ab && D !== C) e3 = D;
    o[y * 2][x * 2] = e0; o[y * 2][x * 2 + 1] = e1; o[y * 2 + 1][x * 2] = e2; o[y * 2 + 1][x * 2 + 1] = e3;
  }
  return o;
}
// Mask of a text with the game font (each letter 6 px + 1 of spacing)
function mascaraTexto(texto) {
  const ancho = texto.length * 7, m = Array.from({ length: 8 }, () => new Array(ancho).fill(0));
  [...texto].forEach((ch, i) => (GLIFOS[ch] || GLIFOS[' ']).forEach((fila, y) => [...fila].forEach((p, x) => { if (p === '#') m[y][i * 7 + x] = 1; })));
  return m;
}
// Draws a text in gold with relief, outline and shadow, centered at y0
function textoDorado(l, texto, veces, y0) {
  let m = mascaraTexto(texto);
  for (let i = 0; i < veces; i++) m = scale2x(m);
  // trim empty columns on the sides to center it
  let x1 = m[0].length, x2 = 0;
  m.forEach((f) => f.forEach((v, x) => { if (v) { x1 = Math.min(x1, x); x2 = Math.max(x2, x); } }));
  const x0 = Math.round((ANCHO - (x2 - x1 + 1)) / 2) - x1, alto = m.length;
  const en = (x, y) => y >= 0 && y < alto && x >= 0 && x < m[0].length && m[y][x];
  const sombra = 2 + veces;
  // shadow and outline
  for (let y = -2; y < alto + sombra + 2; y++) for (let x = -2; x < m[0].length + sombra + 2; x++) {
    if (en(x, y)) continue;
    if (en(x - 1, y) || en(x + 1, y) || en(x, y - 1) || en(x, y + 1) || en(x - 1, y - 1) || en(x + 1, y + 1) || en(x - 1, y + 1) || en(x + 1, y - 1)) A.pon(l, x0 + x, y0 + y, 'K');
    else if (en(x - sombra, y - sombra) || en(x - sombra + 1, y - sombra)) A.pon(l, x0 + x, y0 + y, 'SH');
  }
  // letter: vertical gold gradient, top edge shining and bottom edge dark
  for (let y = 0; y < alto; y++) for (let x = 0; x < m[0].length; x++) {
    if (!en(x, y)) continue;
    let c;
    if (!en(x, y - 1)) c = 'LG4';
    else if (!en(x, y + 1) || !en(x + 1, y + 1)) c = 'LG0';
    else c = tono(['LG3', 'LG2', 'LG1'], (y / alto) * 1.1 + 0.05, x, y, 0.8);
    if (c !== 'LG4' && c !== 'LG0' && !en(x - 1, y)) c = 'LG3';
    A.pon(l, x0 + x, y0 + y, c);
  }
  return { x: x0 + x1, ancho: x2 - x1 + 1, alto };
}
function dibujarLogo(l) {
  textoDorado(l, 'Crónicas de', 1, 22);
  const grande = textoDorado(l, 'BREZAL', 2, 44);
  // ornament: line with a diamond in the middle
  const y = 44 + grande.alto + 8, cx = ANCHO / 2;
  for (let x = cx - 60; x <= cx + 60; x++) {
    const lejos = Math.abs(x - cx);
    if (lejos < 6) continue;
    A.pon(l, x, y - 1, 'K'); A.pon(l, x, y, lejos > 50 ? 'LG1' : 'LG3'); A.pon(l, x, y + 1, 'K');
  }
  for (let dy = -5; dy <= 5; dy++) for (let dx = -5; dx <= 5; dx++) {
    const d = Math.abs(dx) + Math.abs(dy);
    if (d <= 5) A.pon(l, cx + dx, y + dy, d === 5 ? 'K' : dy < 0 || (dy === 0 && dx < 0) ? 'LG4' : 'LG2');
  }
}

module.exports = { dibujarTitulo };
