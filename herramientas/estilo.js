// The childlike style (see herramientas/maqueta_infantil.js): saturated colors, thick black
// outlines, flat shading in 2-3 bands with the light from the top left, round shapes.
// Colors, drawing helpers and the outdoor props (trees, rocks, fences, houses, fountain).
// The colors start with 'x' so they don't clash with the names of the older art.

const A = require('./arte_bosque');

Object.assign(A.COLORES, {
  // grass, path, water
  xH0: '#2c7818', xH1: '#48a028', xH2: '#68c038', xH3: '#a0e060',
  xS0: '#a07038', xS1: '#d8a858', xS2: '#f0d088', xS3: '#fff0c0',
  xA0: '#1848b8', xA1: '#3078e8', xA2: '#70b0ff', xA3: '#e0f4ff',
  // treetops
  xF0: '#105818', xF1: '#208830', xF2: '#40b840', xF3: '#90e060',
  // wood, stone, cliff
  xM0: '#582808', xM1: '#985020', xM2: '#d08840',
  xP0: '#585870', xP1: '#9898b0', xP2: '#d0d0e0',
  xR0: '#603818', xR1: '#a06830', xR2: '#d09850', xR3: '#f0c880',
  // roofs, walls, glass
  xT0: '#a82018', xT1: '#e04830', xT2: '#ff8860', xU0: '#1c4898', xU1: '#3070d8', xU2: '#78a8ff',
  xW0: '#c8a878', xW1: '#f8e8c0', xV0: '#3870d0', xV1: '#a8d8ff',
  // flowers and gold
  xFr: '#ff4058', xFy: '#ffe040', xFb: '#ffffff', xFl: '#c070ff', xD1: '#ffd030',
});

const lienzo = A.lienzo;
const pon = A.pon;
const leer = (l, x, y) => (x >= 0 && y >= 0 && x < l.ancho && y < l.alto ? l.px[y * l.ancho + x] : null);

// Thick dark outline around everything drawn on the canvas
function contorno(l, c = 'K') {
  const borde = [];
  for (let y = 0; y < l.alto; y++) for (let x = 0; x < l.ancho; x++) {
    if (leer(l, x, y)) continue;
    if (leer(l, x + 1, y) || leer(l, x - 1, y) || leer(l, x, y + 1) || leer(l, x, y - 1)) borde.push([x, y]);
  }
  for (const [x, y] of borde) pon(l, x, y, c);
  return l;
}
// Ellipse with flat bands of light (lit from the top left); tonos: from dark to light
function bola(l, cx, cy, rx, ry, tonos, recorte) {
  for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
    const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry;
    if (dx * dx + dy * dy > 1 || (recorte && !recorte(x, y))) continue;
    const luz = -dx * 0.55 - dy * 0.75;
    const n = tonos.length;
    const i = n >= 4 ? (luz > 0.75 ? 3 : luz > 0.15 ? 2 : luz > -0.55 ? 1 : 0) : n === 3 ? (luz > 0.3 ? 2 : luz > -0.5 ? 1 : 0) : luz > -0.2 ? 1 : 0;
    pon(l, x, y, tonos[Math.min(i, n - 1)]);
  }
}
function caja(l, x1, y1, x2, y2, c) {
  for (let y = y1; y < y2; y++) for (let x = x1; x < x2; x++) { const v = typeof c === 'function' ? c(x, y) : c; if (v) pon(l, x, y, v); }
}
const estampar = A.estampar;

// ---------------------------------------------------------------- props
const HOJAS = ['xF0', 'xF1', 'xF2', 'xF3'];

function arbusto() { // 16x14
  const l = lienzo(16, 14);
  bola(l, 8, 7.5, 7.5, 6.3, HOJAS);
  for (let k = -3; k <= 3; k++) pon(l, 8 + k, 9 + Math.round(Math.abs(k) * 0.5), 'xF0');
  pon(l, 5, 4, 'xF3'); pon(l, 6, 3, 'xF3');
  return contorno(l);
}
function roca() { // 16x13
  const l = lienzo(16, 13);
  bola(l, 8, 7, 7.5, 5.8, ['xP0', 'xP1', 'xP2', 'xP2']);
  pon(l, 9, 7, 'xP0'); pon(l, 10, 8, 'xP0'); pon(l, 5, 4, 'xFb');
  return contorno(l);
}
const COLOR_FLOR = ['xFr', 'xFy', 'xFb', 'xFl'];
function flor(k) { // 5x5 four petals and a yellow centre
  const l = lienzo(5, 5);
  for (const [x, y] of [[2, 0], [0, 2], [4, 2], [2, 4]]) pon(l, x, y, COLOR_FLOR[k % 4]);
  pon(l, 2, 2, k % 4 === 1 ? 'xD1' : 'xFy');
  return contorno(l);
}
function valla() { // 16x16, continuous between blocks
  const l = lienzo(16, 16);
  for (let x = 0; x < 16; x++) for (const [y, c] of [[5, 'xM2'], [6, 'xM1'], [10, 'xM2'], [11, 'xM1']]) pon(l, x, y, c);
  for (const px of [2, 10]) caja(l, px, 2, px + 4, 15, (x, y) => (y === 2 ? 'xM2' : x === px ? 'xM2' : 'xM1'));
  for (let x = 0; x < 16; x++) if (!leer(l, x, 4)) pon(l, x, 4, 'K');
  for (let x = 0; x < 16; x++) { if (!leer(l, x, 7)) pon(l, x, 7, 'K'); if (!leer(l, x, 12)) pon(l, x, 12, 'K'); if (!leer(l, x, 9)) pon(l, x, 9, 'K'); }
  for (const px of [1, 6, 9, 14]) for (let y = 1; y < 16; y++) if (!leer(l, px, y)) pon(l, px, y, 'K');
  for (const px of [2, 10]) for (let x = px; x < px + 4; x++) { pon(l, x, 1, 'K'); pon(l, x, 15, 'K'); }
  return l;
}

// Roof of tiles in rows, rounded at the ridge: between rows y0..y1 and columns x0..x1
function tejado(l, x0, x1, y0, y1, tonos) {
  const [oscuro, medio, claro] = tonos;
  for (let y = y0; y < y1; y++) {
    const margen = y - y0 < 5 ? Math.round(5 - Math.sqrt(25 - (5 - (y - y0)) ** 2)) : 0;
    for (let x = x0 + margen; x < x1 - margen; x++) {
      const fila = Math.floor((y - y0) / 6), r = (y - y0) % 6;
      let c = r === 5 ? oscuro : (x - x0 + fila * 5) % 10 === 0 ? oscuro : r < 2 ? claro : medio;
      if (x > x0 + (x1 - x0) * 0.72 && r !== 5) c = r < 2 ? medio : oscuro; // shadow side
      pon(l, x, y, c);
    }
  }
  for (let x = x0 + 1; x < x1 - 1; x++) pon(l, x, y1, oscuro); // eave
}
function pared(l, x0, x1, y0, y1) { // planks of light wood
  caja(l, x0, y0, x1, y1, (x, y) => ((y - y0) % 7 === 6 ? 'xW0' : x > x0 + (x1 - x0) * 0.8 ? 'xW0' : 'xW1'));
  for (let x = x0; x < x1; x++) pon(l, x, y0, 'xM1');
}
function puerta(l, x0, y0, ancho, alto, doble) {
  caja(l, x0, y0, x0 + ancho, y0 + alto, (x, y) => {
    const arco = y - y0 < 4 && Math.hypot(x + 0.5 - (x0 + ancho / 2), (y0 + 4) - y) > ancho / 2;
    if (arco) return null;
    if (doble && x === x0 + Math.floor(ancho / 2)) return 'xM0';
    return (x - x0) % 5 === 4 ? 'xM0' : x < x0 + 3 ? 'xM2' : 'xM1';
  });
  pon(l, x0 + ancho - 4, y0 + Math.floor(alto / 2) + 1, 'xD1');
  if (doble) pon(l, x0 + Math.floor(ancho / 2) - 3, y0 + Math.floor(alto / 2) + 1, 'xD1');
}
function ventana(l, x0, y0, ancho = 12, alto = 11) {
  caja(l, x0, y0, x0 + ancho, y0 + alto, (x, y) => {
    if (x === x0 || x === x0 + ancho - 1 || y === y0 || y === y0 + alto - 1) return 'xM1';
    if (x === x0 + Math.floor(ancho / 2) || y === y0 + Math.floor(alto / 2)) return 'xM1';
    return (x - x0) + (y - y0) < 6 ? 'xV1' : 'xV0';
  });
}
function chimenea(l, x0, y0, alto) {
  caja(l, x0, y0, x0 + 8, y0 + alto, (x, y) => (y < y0 + 2 ? 'xP2' : x < x0 + 3 ? 'xP2' : 'xP1'));
}
// The doors keep the same position as in the old art (the exits depend on them)
function casa() { // 80x80 (5x5 blocks)
  const l = lienzo(80, 80);
  chimenea(l, 56, 4, 14);
  tejado(l, 2, 78, 8, 44, ['xT0', 'xT1', 'xT2']);
  pared(l, 6, 74, 45, 76);
  puerta(l, 32, 52, 16, 24);
  ventana(l, 12, 54); ventana(l, 56, 54);
  caja(l, 6, 76, 74, 80, (x) => (x >= 32 && x < 48 ? null : 'xP1'));
  return contorno(l);
}
function hostal() { // 128x96 (8x6 blocks): two floors, blue roof and a sign with a bed
  const l = lienzo(128, 96);
  chimenea(l, 22, 2, 12); chimenea(l, 98, 2, 12);
  tejado(l, 2, 126, 6, 38, ['xU0', 'xU1', 'xU2']);
  pared(l, 6, 122, 39, 92);
  for (let x = 6; x < 122; x++) { pon(l, x, 61, 'xM2'); pon(l, x, 62, 'xM1'); pon(l, x, 63, 'xM0'); }
  for (const vx of [14, 32, 86, 104]) ventana(l, vx, 45, 10, 10);
  puerta(l, 52, 66, 24, 26, true);
  ventana(l, 14, 70, 16, 11); ventana(l, 98, 70, 16, 11);
  caja(l, 80, 64, 92, 65, 'xM0'); // sign with a bed
  caja(l, 79, 66, 93, 78, (x, y) => (x === 79 || x === 92 || y === 66 || y === 77 ? 'xM0' : 'xM2'));
  caja(l, 81, 71, 91, 73, (x, y) => (y === 71 ? 'xFb' : 'xT1')); caja(l, 81, 70, 84, 71, 'xFb');
  caja(l, 6, 92, 122, 96, (x) => (x >= 52 && x < 76 ? null : 'xP1'));
  return contorno(l);
}
function tienda() { // 96x80 (6x5 blocks): green roof, striped awnings and a sword sign
  const l = lienzo(96, 80);
  chimenea(l, 70, 0, 16);
  tejado(l, 2, 94, 6, 38, ['xF0', 'xF1', 'xF2']);
  pared(l, 6, 90, 39, 76);
  puerta(l, 32, 50, 16, 26);
  for (const [ax, aw] of [[6, 22], [56, 32]]) {
    caja(l, ax, 41, ax + aw, 49, (x, y) => (Math.floor((x - ax) / 4) % 2 ? (y > 46 ? 'xT0' : 'xT1') : y > 46 ? 'xW0' : 'xFb'));
  }
  caja(l, 8, 54, 28, 70, (x, y) => (y < 56 ? 'xM2' : y === 56 ? 'xM0' : (x - 8) % 5 === 4 ? 'xM0' : 'xM1')); // counter
  for (const bx of [10, 16, 22]) caja(l, bx, 50, bx + 4, 54, (x, y) => (y === 50 ? 'xFb' : 'xP1')); // ingots
  ventana(l, 62, 54, 22, 12);
  caja(l, 30, 26, 50, 38, (x, y) => (x === 30 || x === 49 || y === 26 || y === 37 ? 'xM0' : 'xM2')); // sign
  for (let x = 33; x < 45; x++) { pon(l, x, 31, 'xFb'); pon(l, x, 32, 'xP1'); }
  for (let y = 29; y < 35; y++) pon(l, 43, y, 'xM0');
  caja(l, 6, 76, 90, 80, (x) => (x >= 32 && x < 48 ? null : 'xP1'));
  return contorno(l);
}
function fuente() { // 32x32
  const l = lienzo(32, 32);
  bola(l, 16, 19, 15, 11, ['xP0', 'xP1', 'xP2', 'xP2']);
  bola(l, 16, 17, 11.5, 7.5, ['xA0', 'xA1', 'xA2', 'xA2']);
  caja(l, 14, 6, 19, 17, (x) => (x === 14 ? 'xP2' : x === 18 ? 'xP0' : 'xP1'));
  for (const [x, y] of [[16, 2], [15, 3], [17, 3], [16, 4], [12, 8], [20, 8], [11, 11], [21, 11]]) pon(l, x, y, 'xA3');
  for (const [x, y, n] of [[8, 18, 3], [19, 20, 4], [12, 21, 3]]) for (let i = 0; i < n; i++) pon(l, x + i, y, 'xA3');
  return contorno(l);
}
// Stamps an object and first darkens the ground where its shadow falls
const OSCURO = { xH1: 'xH0', xH2: 'xH0', xH3: 'xH1', xS1: 'xS0', xS2: 'xS1', xS3: 'xS2', xP1: 'xP0', xP2: 'xP1' };
function estamparConSombra(escena, obj, x0, y0, dx, dy) {
  for (let y = 0; y < obj.alto; y++) for (let x = 0; x < obj.ancho; x++) {
    if (!obj.px[y * obj.ancho + x]) continue;
    const X = x0 + x + dx, Y = y0 + y + dy;
    if (!A.dentro(escena, X, Y)) continue;
    const k = Y * escena.ancho + X;
    escena.px[k] = OSCURO[escena.px[k]] || escena.px[k];
  }
  estampar(escena, obj, x0, y0);
}

module.exports = { contorno, bola, caja, leer, lienzo, pon, estampar, HOJAS, arbusto, roca, flor, valla, casa, hostal, tienda, fuente, estamparConSombra, OSCURO };

// Brightens and saturates some colors of the older art so they match the new style
function avivar(nombres) {
  for (const n of nombres) {
    const h = A.COLORES[n];
    if (!h) continue;
    let r = parseInt(h.slice(1, 3), 16) / 255, g = parseInt(h.slice(3, 5), 16) / 255, b = parseInt(h.slice(5, 7), 16) / 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    let hu = 0, s = 0, l = (max + min) / 2;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      hu = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
      hu /= 6;
    }
    s = Math.min(1, s * 1.3 + 0.12);
    l = Math.min(0.92, l * 1.18 + 0.07);
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
    const f = (t) => { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; };
    const hex = (v) => Math.round(v * 255).toString(16).padStart(2, '0');
    A.COLORES[n] = '#' + hex(f(hu + 1 / 3)) + hex(f(hu)) + hex(f(hu - 1 / 3));
  }
}
module.exports.avivar = avivar;
