// Title screen (256x224): sunset over Brezal with the gold logo, in the childlike style
// (flat bands, outlines, round trees).
// The whole image goes on BG1 with its own palettes (max 7, from palette 1).

const A = require('./arte_bosque');
const { GLIFOS } = require('./fuente');
require('./estilo'); // colors of the childlike style (xH*, xF*)

Object.assign(A.COLORES, {
  // sky, from top (night) to the horizon (sunset)
  SK0: '#141430', SK1: '#22224a', SK2: '#3a2c64', SK3: '#5a3672', SK4: '#864274',
  SK5: '#b4566e', SK6: '#de7462', SK7: '#f2a05c', SK8: '#fcd088', SOL: '#fff4cc',
  // distant mountains
  MT0: '#3a2c5c', MT1: '#56406e', MT2: '#7c5a82',
  // forest and village in the shade, with the light of the sunset on the edges
  BQ0: '#183818', BQ1: '#2c6028', BQ2: '#48903a', BQ3: '#78c050', BRD: '#f0a860', VEN: '#ffd070',
  // gold of the logo
  LG0: '#4a2410', LG1: '#8a4e16', LG2: '#cc8a26', LG3: '#f4c858', LG4: '#fff2c0', SH: '#0a0818',
});
const PALETAS_TITULO = [
  ['SK0', 'SK1', 'SK2', 'SK3', 'SK4', 'SK5', 'SK6', 'SK7', 'SK8', 'SOL', 'MT0', 'MT1', 'MT2', 'BQ0', 'BQ1'], // sky
  ['BQ0', 'BQ1', 'BQ2', 'BQ3', 'BRD', 'VEN', 'MT0', 'MT1', 'MT2', 'SK5', 'SK6', 'SK7', 'SK8', 'SOL', 'K'], // forest and mountains
  ['xH0', 'xH1', 'xH2', 'xH3', 'K', 'xFr', 'xFy', 'xFb', 'xFl', 'BQ0', 'BQ1', 'BQ2', 'BQ3', 'BRD', 'SK8'], // meadow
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
  const r = A.rng(204);
  const contornear = (mascara, color = 'K') => { // outline around a shape (x, y) -> bool
    for (let y = 0; y < ALTO; y++) for (let x = 0; x < ANCHO; x++) {
      if (mascara(x, y)) continue;
      if (mascara(x + 1, y) || mascara(x - 1, y) || mascara(x, y + 1) || mascara(x, y - 1)) A.pon(l, x, y, color);
    }
  };

  // ---- sky in flat bands (no dithering), from the night at the top to the sunset
  const CIELO = ['SK0', 'SK1', 'SK2', 'SK3', 'SK4', 'SK5', 'SK6', 'SK7', 'SK8'];
  for (let y = 0; y < ALTO; y++) for (let x = 0; x < ANCHO; x++) {
    const banda = Math.min(8, Math.floor(Math.pow(y / HORIZONTE, 1.1) * 9));
    A.pon(l, x, y, CIELO[banda]);
  }
  for (let k = 0; k < 30; k++) { const x = Math.floor(r() * ANCHO), y = Math.floor(r() * 44); A.pon(l, x, y, 'SK8'); if (k % 4 === 0) { A.pon(l, x + 1, y, 'SK5'); A.pon(l, x - 1, y, 'SK5'); A.pon(l, x, y + 1, 'SK5'); A.pon(l, x, y - 1, 'SK5'); } }
  // the sun: a big disc with an outline and a ring of light
  const sol = (x, y) => Math.hypot(x - SOL_X, y - SOL_Y) < 15;
  for (let y = SOL_Y - 22; y <= SOL_Y + 22; y++) for (let x = SOL_X - 22; x <= SOL_X + 22; x++) {
    const d = Math.hypot(x - SOL_X, y - SOL_Y);
    if (d < 15) A.pon(l, x, y, d < 10 && x - SOL_X + y - SOL_Y < -4 ? 'SOL' : d < 12 ? 'SOL' : 'SK8');
    else if (d < 20 && (x + y) % 3 === 0) A.pon(l, x, y, 'SK8');
  }
  contornear(sol, 'SK6');

  // ---- distant mountains: rounded, flat, outlined
  const cima = (x) => 112 + 16 * Math.sin(x / 31) + 9 * Math.sin(x / 13 + 1) + 22 * Math.exp(-(((x - SOL_X) / 30) ** 2)); // lower by the sun
  const monte = (x, y) => x >= 0 && x < ANCHO && y < ALTO && y >= cima(x);
  for (let y = 0; y < ALTO; y++) for (let x = 0; x < ANCHO; x++) {
    if (!monte(x, y)) continue;
    const lado = cima(x + 2) - cima(x - 2) < 0; // the side facing the sun
    A.pon(l, x, y, y - cima(x) < 3 ? 'MT2' : lado ? 'MT1' : 'MT0');
  }
  contornear(monte);

  // ---- the hill of Brezal with round trees and little houses
  const colina = (x) => 160 - 32 * Math.exp(-(((x - 62) / 60) ** 2)) + 3 * Math.sin(x / 9);
  const arboles = [];
  for (let i = 0; i < 34; i++) {
    const cx = (i * 29) % (ANCHO + 30) - 10 + r() * 8;
    if (cx > 28 && cx < 98) continue; // the village
    arboles.push({ x: cx, y: colina(cx) - 2 - r() * 4, r: 7 + r() * 5 });
  }
  const enArbol = (x, y) => arboles.some((t) => (x - t.x) ** 2 + (y - t.y) ** 2 <= t.r * t.r);
  const enColina = (x, y) => x >= 0 && x < ANCHO && y < ALTO && y >= colina(x);
  const tierra = (x, y) => enColina(x, y) || enArbol(x, y);
  for (let y = 0; y < ALTO; y++) for (let x = 0; x < ANCHO; x++) {
    if (!tierra(x, y)) continue;
    let c = 'BQ1';
    const t = arboles.find((t) => (x - t.x) ** 2 + (y - t.y) ** 2 <= t.r * t.r);
    if (t) { // flat bands, with the warm light of the sunset on the right side
      const dx = (x - t.x) / t.r, dy = (y - t.y) / t.r;
      c = dx - dy * 0.3 > 0.72 ? 'BRD' : dy < -0.2 ? 'BQ3' : dy < 0.4 ? 'BQ2' : 'BQ1';
    } else c = y - colina(x) < 3 ? 'BQ3' : 'BQ2';
    A.pon(l, x, y, c);
  }
  contornear(tierra);
  for (const t of arboles) { // dark line where a treetop sits on another
    for (let k = -3; k <= 3; k++) A.pon(l, Math.round(t.x + k), Math.round(t.y + 3 + Math.abs(k) * 0.5), 'BQ0');
  }
  for (const [hx, ancho, alto] of [[38, 16, 11], [56, 20, 14], [80, 15, 10]]) { // houses
    const mitad = Math.floor(ancho / 2);
    const base = Math.floor(colina(hx + mitad)) + 3;
    const techo = base - alto;
    const casa = (x, y) => (y >= techo && y < base && x >= hx && x < hx + ancho) || (y < techo && y >= techo - mitad && Math.abs(x - (hx + mitad - 0.5)) <= y - (techo - mitad) + 0.5 + 1);
    for (let y = techo - mitad - 1; y < base; y++) for (let x = hx - 2; x < hx + ancho + 2; x++) {
      if (!casa(x, y)) continue;
      A.pon(l, x, y, y < techo ? (x < hx + mitad ? 'SK6' : 'SK5') : x > hx + ancho - 4 ? 'BRD' : 'SK8');
    }
    for (const vx of [hx + 3, hx + ancho - 6]) for (let y = techo + 3; y < techo + 6; y++) for (let x = vx; x < vx + 3; x++) A.pon(l, x, y, 'VEN');
    for (let y = base - 6; y < base; y++) for (let x = hx + mitad - 1; x < hx + mitad + 2; x++) A.pon(l, x, y, 'BQ0'); // door
    contornear(casa);
  }

  // ---- bright meadow in the foreground, with tufts and flowers
  const suelo = (x) => 188 + 4 * Math.sin(x / 23) + 3 * Math.sin(x / 9 + 2);
  const prado = (x, y) => x >= 0 && x < ANCHO && y < ALTO && y >= suelo(x);
  for (let y = 0; y < ALTO; y++) for (let x = 0; x < ANCHO; x++) {
    if (!prado(x, y)) continue;
    let c = y - suelo(x) < 3 ? 'xH3' : 'xH1';
    const gx = (x + (Math.floor(y / 8) % 2) * 6) % 12, gy = y % 8;
    if ((gy === 4 && (gx === 3 || gx === 5)) || (gy === 5 && gx === 4)) c = 'xH0';
    if (gy === 3 && gx === 4) c = 'xH2';
    A.pon(l, x, y, c);
  }
  contornear(prado);
  for (let k = 0; k < 16; k++) {
    const x = 6 + Math.floor(r() * 244), y = 198 + Math.floor(r() * 20), c = ['xFr', 'xFy', 'xFb', 'xFl'][k % 4];
    for (const [dx, dy] of [[0, -1], [-1, 0], [1, 0], [0, 1]]) A.pon(l, x + dx, y + dy, c);
    A.pon(l, x, y, 'xFy');
    for (const [dx, dy] of [[0, -2], [-2, 0], [2, 0], [0, 2], [-1, -1], [1, -1], [-1, 1], [1, 1]]) if (A.leer(l, x + dx, y + dy) !== c && A.leer(l, x + dx, y + dy) !== 'xFy') A.pon(l, x + dx, y + dy, 'K');
  }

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
    else c = (y / alto) < 0.4 ? 'LG3' : (y / alto) < 0.75 ? 'LG2' : 'LG1'; // flat bands of gold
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
