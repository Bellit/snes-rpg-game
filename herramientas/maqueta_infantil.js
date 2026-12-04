// Visual prototype of a brighter, more childlike style (in the spirit of the 16-bit action
// adventures of the early 90s): saturated colors, thick black outlines on everything, flat
// shading with 2-3 tones, round trees and chunky characters with big heads and big eyes.
// Everything here is original art for Crónicas de Brezal.
//
// Uso: node herramientas/maqueta_infantil.js
// Salida: graficos/maqueta_infantil.png (x3), graficos/maqueta_infantil_sprites.png (x4)
// It also checks that the background fits the SNES (8x8 tiles, 15 colors per tile).

const path = require('path');
const SNES = require('./snes');

const RAIZ = path.join(__dirname, '..');
const ANCHO = 256, ALTO = 224;

// ---------------------------------------------------------------- palette (few colors, very saturated)
const C = {
  K: '#181010', // outline
  // grass
  H0: '#2c7818', H1: '#48a028', H2: '#68c038', H3: '#a0e060',
  // path
  S0: '#a07038', S1: '#d8a858', S2: '#f0d088', S3: '#fff0c0',
  // water
  A0: '#1848b8', A1: '#3078e8', A2: '#70b0ff', A3: '#e0f4ff',
  // treetops and bushes
  F0: '#105818', F1: '#208830', F2: '#40b840', F3: '#90e060',
  // wood
  M0: '#582808', M1: '#985020', M2: '#d08840',
  // stone
  P0: '#585870', P1: '#9898b0', P2: '#d0d0e0',
  // roof, walls, glass
  T0: '#a82018', T1: '#e04830', T2: '#ff8860', W0: '#c8a878', W1: '#f8e8c0', V0: '#3870d0', V1: '#a8d8ff',
  // flowers
  R1: '#ff4058', Y1: '#ffe040', B1: '#ffffff', L1: '#c070ff',
  // skin, hair, clothes
  P_0: '#b86848', P_1: '#f8b088', P_2: '#ffe0c0',
  O0: '#702810', O1: '#b85020', O2: '#e88838', // hero's hair (chestnut)
  G0: '#186820', G1: '#30a838', G2: '#70e060', // headband / trousers
  Q0: '#a89068', Q1: '#e8dcb8', Q2: '#ffffff', // light cloth
  TN0: '#106058', TN1: '#20a090', TN2: '#60e0c0', // hero's tunic (teal)
  N0: '#383060', N1: '#5850a0', // boots / eyes
  BA0: '#8888a0', BA1: '#e8e8f0', // beard
  TU0: '#603018', TU1: '#985830', TU2: '#c88850', // robe
  RU0: '#c89020', RU1: '#ffd040', RU2: '#fff0a0', // blond
  AZ0: '#2048a0', AZ1: '#3878e0', AZ2: '#80b8ff', // blue shirt
  // enemy (beetle)
  E0: '#401060', E1: '#8030b0', E2: '#c070f0', E3: '#f0c0ff',
  // HUD
  C0: '#a01010', C1: '#f03030', C2: '#ff9090', D0: '#c08000', D1: '#ffd030', D2: '#fff8b0',
};

const lienzo = (ancho, alto) => ({ ancho, alto, px: new Array(ancho * alto).fill(null) });
const pon = (l, x, y, c) => { x = Math.floor(x); y = Math.floor(y); if (x >= 0 && y >= 0 && x < l.ancho && y < l.alto) l.px[y * l.ancho + x] = c; };
const leer = (l, x, y) => (x >= 0 && y >= 0 && x < l.ancho && y < l.alto ? l.px[y * l.ancho + x] : null);
function contorno(l, c = 'K') {
  const borde = [];
  for (let y = 0; y < l.alto; y++) for (let x = 0; x < l.ancho; x++) {
    if (leer(l, x, y)) continue;
    if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => leer(l, x + dx, y + dy))) borde.push([x, y]);
  }
  for (const [x, y] of borde) pon(l, x, y, c);
  return l;
}
function estampar(dest, obj, x0, y0) { for (let y = 0; y < obj.alto; y++) for (let x = 0; x < obj.ancho; x++) { const c = obj.px[y * obj.ancho + x]; if (c) pon(dest, x0 + x, y0 + y, c); } }
// filled ellipse with flat bands of light (top-left lit)
function bola(l, cx, cy, rx, ry, tonos, recorte) {
  for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
    const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry;
    if (dx * dx + dy * dy > 1 || (recorte && !recorte(x, y))) continue;
    const luz = -dx * 0.55 - dy * 0.75; // light from the top left
    const i = luz > 0.75 ? 3 : luz > 0.15 ? 2 : luz > -0.55 ? 1 : 0;
    pon(l, x, y, tonos[Math.min(i, tonos.length - 1)]);
  }
}
function caja(l, x1, y1, x2, y2, c) { for (let y = y1; y < y2; y++) for (let x = x1; x < x2; x++) pon(l, x, y, typeof c === 'function' ? c(x, y) : c); }

// ---------------------------------------------------------------- background pieces
// Grass: flat green with little "v" tufts on a loose grid (the classic look)
function hierba(l) {
  for (let y = 0; y < ALTO; y++) for (let x = 0; x < ANCHO; x++) pon(l, x, y, 'H1');
  for (let gy = 0; gy < ALTO; gy += 16) for (let gx = 0; gx < ANCHO; gx += 16) {
    const ox = gx + ((gy / 16) % 2 ? 9 : 3), oy = gy + 6;
    for (const [dx, dy, c] of [[0, 0, 'H0'], [1, 1, 'H0'], [2, 0, 'H0'], [4, -1, 'H0'], [3, 0, 'H0'], [1, 0, 'H2'], [3, -1, 'H2']]) pon(l, ox + dx, oy + dy, c);
    if ((gx + gy) % 48 === 0) for (const [dx, dy] of [[6, 6], [7, 5], [8, 6]]) pon(l, ox + dx, oy + dy, 'H3');
  }
}
// Path: smooth band with a darker rim and a few pebbles
function camino(l, dentro) {
  for (let y = 0; y < ALTO; y++) for (let x = 0; x < ANCHO; x++) {
    if (!dentro(x, y)) continue;
    const borde = !dentro(x - 2, y) || !dentro(x + 2, y) || !dentro(x, y - 2) || !dentro(x, y + 2);
    const filo = !dentro(x - 1, y) || !dentro(x + 1, y) || !dentro(x, y - 1) || !dentro(x, y + 1);
    pon(l, x, y, filo ? 'S0' : borde ? 'S1' : 'S2');
  }
  for (let y = 4; y < ALTO; y += 13) for (let x = 3; x < ANCHO; x += 17) {
    const px = x + (y % 3) * 4, py = y;
    if (dentro(px - 3, py - 3) && dentro(px + 3, py + 3)) { pon(l, px, py, 'S0'); pon(l, px + 1, py, 'S0'); pon(l, px, py - 1, 'S3'); }
  }
}
function arbol() { // round tree, 32x40: a big puffy top and a short trunk
  const l = lienzo(32, 40);
  caja(l, 12, 26, 20, 38, (x) => (x < 14 ? 'M2' : x < 17 ? 'M1' : 'M0'));
  for (const [x, y] of [[10, 37], [11, 37], [20, 37], [21, 37]]) pon(l, x, y, 'M0');
  bola(l, 16, 15, 15, 14, ['F0', 'F1', 'F2', 'F3']);
  for (const [cx, cy] of [[9, 9], [21, 7], [15, 18], [24, 17], [7, 19]]) { // clumps of leaves
    for (let k = -3; k <= 3; k++) pon(l, cx + k, cy + Math.round(Math.abs(k) * 0.6), 'F0');
  }
  for (const [x, y] of [[7, 5], [8, 5], [9, 4], [12, 3], [13, 3]]) pon(l, x, y, 'F3');
  return contorno(l);
}
function arbusto() { // 16x14 round bush
  const l = lienzo(16, 14);
  bola(l, 8, 7.5, 7.5, 6.3, ['F0', 'F1', 'F2', 'F3']);
  for (let k = -3; k <= 3; k++) pon(l, 8 + k, 9 + Math.round(Math.abs(k) * 0.5), 'F0');
  pon(l, 5, 4, 'F3'); pon(l, 6, 3, 'F3');
  return contorno(l);
}
function flor(c) { const l = lienzo(5, 5); for (const [x, y] of [[2, 0], [0, 2], [4, 2], [2, 4]]) pon(l, x, y, c); pon(l, 2, 2, 'Y1'); return contorno(l); }
function roca() { const l = lienzo(16, 13); bola(l, 8, 7, 7.5, 5.8, ['P0', 'P1', 'P2', 'P2']); pon(l, 9, 7, 'P0'); pon(l, 10, 8, 'P0'); return contorno(l); }
function valla(n) { // n sections of 8 px
  const l = lienzo(n * 8 + 2, 14);
  for (let x = 0; x < n * 8 + 2; x++) { pon(l, x, 4, 'M2'); pon(l, x, 5, 'M1'); pon(l, x, 9, 'M2'); pon(l, x, 10, 'M1'); }
  for (let k = 0; k <= n; k++) caja(l, k * 8, 1, k * 8 + 3, 14, (x, y) => (y === 1 ? 'M2' : x === k * 8 ? 'M2' : 'M1'));
  return contorno(l);
}
function casa() { // 72x64 cottage with a round red roof
  const l = lienzo(72, 64);
  caja(l, 8, 30, 64, 62, (x, y) => ((y - 30) % 8 === 7 ? 'W0' : 'W1')); // wall of planks
  caja(l, 30, 40, 42, 62, (x, y) => (x === 30 || x === 41 ? 'M0' : y < 44 ? 'M1' : x < 36 ? 'M2' : 'M1')); // door
  pon(l, 39, 51, 'D1');
  for (const vx of [13, 49]) caja(l, vx, 38, vx + 10, 48, (x, y) => (x === vx || x === vx + 9 || y === 38 || y === 47 ? 'M1' : y < 42 && x < vx + 4 ? 'V1' : 'V0'));
  for (let y = 2; y < 34; y++) { // roof: a big rounded triangle with rows of tiles
    const medio = Math.max(0, (y - 2) * 1.15 + 6);
    for (let x = Math.floor(36 - medio); x <= 36 + medio; x++) {
      const fila = (y - 2) % 6;
      pon(l, x, y, fila === 5 ? 'T0' : x < 36 - medio * 0.4 ? 'T2' : 'T1');
    }
  }
  caja(l, 50, 0, 58, 16, (x, y) => (y < 3 ? 'P2' : x < 52 ? 'P2' : 'P1')); // chimney
  return contorno(l);
}
function estanque(l, cx, cy, rx, ry) {
  for (let y = Math.floor(cy - ry - 2); y <= cy + ry + 2; y++) for (let x = Math.floor(cx - rx - 2); x <= cx + rx + 2; x++) {
    const d = ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2;
    if (d > 1.18) continue;
    if (d > 1) { pon(l, x, y, 'K'); continue; }
    pon(l, x, y, d > 0.8 && y < cy ? 'A0' : 'A1');
  }
  for (const [x, y, n] of [[cx - 14, cy - 3, 6], [cx + 4, cy + 2, 8], [cx - 6, cy + 7, 5], [cx + 12, cy - 6, 4]]) for (let k = 0; k < n; k++) pon(l, x + k, y, k === 0 || k === n - 1 ? 'A2' : 'A3');
}

// ---------------------------------------------------------------- characters (chibi: big head, 16x24)
function heroe(dir, paso = 0) {
  const l = lienzo(16, 24);
  const piernas = dir === 'lado' ? [[5 + paso, 'G1'], [9 - paso, 'G0']] : [[5, 'G1'], [10, 'G0']];
  for (const [x, c] of piernas) { caja(l, x, 18, x + 3, 22 - (paso && dir !== 'lado' && x === 5 ? 1 : 0), c); caja(l, x - 1, 21, x + 3, 24, 'N0'); }
  bola(l, 8, 16, 5.4, 4.6, ['TN0', 'TN1', 'TN2', 'TN2']); // teal tunic
  caja(l, 3, 18, 13, 19, 'M1'); pon(l, 8, 18, 'D1'); // belt
  if (dir !== 'lado') { pon(l, 7, 12, 'Q1'); pon(l, 8, 12, 'Q1'); pon(l, 7, 13, 'TN0'); pon(l, 8, 13, 'TN0'); } // collar
  if (dir !== 'arriba') { bola(l, 2.5, 15.5, 1.6, 2.6, ['P_0', 'P_1', 'P_1']); bola(l, 13.5, 15.5, 1.6, 2.6, ['P_0', 'P_1', 'P_1']); }
  if (dir === 'abajo') {
    bola(l, 8, 7, 7.2, 6.4, ['P_0', 'P_1', 'P_2', 'P_2']); // big head
    bola(l, 8, 4.5, 7.4, 4.5, ['O0', 'O1', 'O2', 'O2'], (x, y) => y < 6 || x < 2 || x > 13);
    caja(l, 1, 5, 15, 7, (x) => (x < 4 ? 'G2' : 'G1')); pon(l, 8, 5, 'D1'); pon(l, 8, 6, 'D1'); // headband with the sun
    for (const ex of [5, 10]) { caja(l, ex, 8, ex + 2, 11, 'K'); pon(l, ex, 8, 'B1'); } // big eyes
    pon(l, 7, 12, 'P_0'); pon(l, 8, 12, 'P_0'); // little mouth
    pon(l, 3, 10, 'R1'); pon(l, 13, 10, 'R1'); // blush
  } else if (dir === 'arriba') {
    bola(l, 8, 7, 7.4, 6.6, ['O0', 'O1', 'O2', 'O2']); // only hair from behind
    caja(l, 1, 5, 15, 7, (x) => (x < 4 ? 'G2' : 'G1'));
    caja(l, 7, 7, 10, 10, 'G0'); caja(l, 6, 9, 8, 12, 'G1'); caja(l, 9, 9, 11, 12, 'G0'); // knot and tails of the headband
  } else { // side, looking right: hair at the back, the face at the front, one eye and a nose
    bola(l, 8, 7, 7, 6.4, ['P_0', 'P_1', 'P_2', 'P_2']);
    bola(l, 6.5, 6, 7, 6.2, ['O0', 'O1', 'O2', 'O2'], (x, y) => y < 6 || x < 8);
    caja(l, 1, 5, 15, 7, (x) => (x < 4 ? 'G2' : 'G1'));
    caja(l, 1, 7, 3, 11, 'G0'); // tails of the headband behind
    caja(l, 11, 8, 13, 11, 'K'); pon(l, 11, 8, 'B1');
    pon(l, 15, 9, 'P_1'); pon(l, 15, 10, 'P_0'); // nose
    pon(l, 13, 12, 'P_0');
    pon(l, 10, 11, 'R1');
  }
  return contorno(l);
}
function anciano() {
  const l = lienzo(16, 24);
  bola(l, 8, 17, 6, 6.5, ['TU0', 'TU1', 'TU2', 'TU2']);
  caja(l, 4, 22, 7, 24, 'M0'); caja(l, 9, 22, 12, 24, 'M0');
  bola(l, 8, 7.5, 6.8, 6.6, ['P_0', 'P_1', 'P_2', 'P_2']);
  bola(l, 8, 12.5, 5.5, 5, ['BA0', 'BA1', 'B1', 'B1'], (x, y) => y >= 10); // beard
  for (const ex of [5, 10]) { caja(l, ex, 7, ex + 2, 9, 'K'); }
  caja(l, 4, 5, 7, 6, 'BA1'); caja(l, 9, 5, 12, 6, 'BA1'); // eyebrows
  caja(l, 14, 4, 16, 24, (x, y) => (y < 6 ? 'M2' : x === 14 ? 'M2' : 'M1')); // staff
  return contorno(l);
}
function pip() {
  const l = lienzo(16, 22);
  caja(l, 5, 17, 7, 20, 'P_1'); caja(l, 9, 17, 11, 20, 'P_1'); caja(l, 4, 19, 8, 22, 'M0'); caja(l, 8, 19, 12, 22, 'M0');
  bola(l, 8, 14.5, 4.8, 3.8, ['AZ0', 'AZ1', 'AZ2', 'AZ2']);
  bola(l, 8, 7.5, 7, 6.8, ['P_0', 'P_1', 'P_2', 'P_2']);
  bola(l, 8, 4, 7.4, 4.2, ['RU0', 'RU1', 'RU2', 'RU2'], (x, y) => y < 5 || x < 2 || x > 13);
  for (const [x, y] of [[3, 0], [8, -1], [12, 0]]) bola(l, x, y + 1.5, 1.6, 1.8, ['RU0', 'RU1', 'RU2']);
  for (const ex of [5, 10]) { caja(l, ex, 7, ex + 2, 11, 'K'); pon(l, ex, 7, 'B1'); }
  pon(l, 7, 12, 'P_0'); pon(l, 8, 12, 'P_0'); pon(l, 3, 10, 'R1'); pon(l, 13, 10, 'R1');
  return contorno(l);
}
function escarabajo(f = 0) { // cute round beetle with big eyes, 16x14
  const l = lienzo(16, 14);
  for (const x of [3, 7, 11]) { pon(l, x + f, 12, 'K'); pon(l, x + 1 - f, 13, 'K'); }
  bola(l, 8.5, 7, 7, 5.6, ['E0', 'E1', 'E2', 'E3']);
  for (let y = 2; y < 12; y++) pon(l, 9, y, 'E0'); // line between the wing cases
  bola(l, 3.5, 8.5, 3.2, 3, ['P_0', 'P_1', 'P_2']); // face
  caja(l, 2, 7, 3, 9, 'K'); caja(l, 4, 7, 5, 9, 'K'); pon(l, 2, 7, 'B1'); pon(l, 4, 7, 'B1');
  pon(l, 1, 3, 'K'); pon(l, 2, 4, 'K'); pon(l, 0, 2, 'E2'); // antenna
  pon(l, 12, 4, 'E3'); pon(l, 13, 5, 'E3');
  return contorno(l);
}
function corazon(lleno) {
  const l = lienzo(9, 8);
  const forma = ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...'];
  forma.forEach((f, y) => [...f].forEach((ch, x) => { if (ch === '#') pon(l, x + 1, y + 1, lleno ? (y === 1 && x === 1 ? 'C2' : y > 2 ? 'C0' : 'C1') : 'P0'); }));
  return contorno(l);
}
function moneda() { const l = lienzo(9, 9); bola(l, 4.5, 4.5, 3.6, 3.6, ['D0', 'D1', 'D2', 'D2']); pon(l, 4, 3, 'D0'); pon(l, 4, 4, 'D0'); pon(l, 4, 5, 'D0'); return contorno(l); }

// ---------------------------------------------------------------- scene: the edge of Brezal by the woods
const fondo = lienzo(ANCHO, ALTO);
hierba(fondo);
const esCamino = (x, y) => {
  const vertical = Math.abs(x - (128 + Math.sin(y / 30) * 10)) < 15 && y > 70;
  const horizontal = Math.abs(y - (124 + Math.sin(x / 40) * 4)) < 11 && x > 130;
  return vertical || horizontal;
};
camino(fondo, esCamino);
estanque(fondo, 46, 168, 30, 18);
const objetos = [];
for (const x of [-10, 18, 46, 194, 222, 248]) objetos.push([arbol(), x, -14]); // the woods at the top
for (const x of [6, 236]) objetos.push([arbol(), x, 18]);
objetos.push([arbol(), -8, 92], [arbol(), 226, 150], [arbol(), 90, 176]);
objetos.push([casa(), 150, 30]);
objetos.push([valla(4), 156, 98]);
for (const [x, y] of [[72, 96], [88, 96], [100, 138], [196, 176], [212, 176], [40, 52]]) objetos.push([arbusto(), x, y]);
objetos.push([roca(), 180, 150], [roca(), 88, 64]);
for (const [x, y, c] of [[60, 120], [66, 128], [110, 200], [180, 200], [206, 90], [24, 128], [150, 160], [236, 120]].map(([x, y], i) => [x, y, ['R1', 'Y1', 'B1', 'L1'][i % 4]])) objetos.push([flor(c), x, y]);
objetos.sort((a, b) => a[2] + a[0].alto - (b[2] + b[0].alto));
for (const [o, x, y] of objetos) estampar(fondo, o, x, y);

// check that the background fits the SNES: 8x8 tiles with one palette of 15 colors each
const nombres = [...new Set(fondo.px)];
const PAL = [
  ['H0', 'H1', 'H2', 'H3', 'S0', 'S1', 'S2', 'S3', 'K', 'A0', 'A1', 'A2', 'A3', 'R1', 'Y1'],
  ['H0', 'H1', 'H2', 'H3', 'F0', 'F1', 'F2', 'F3', 'K', 'M0', 'M1', 'M2', 'B1', 'L1', 'Y1'],
  ['H1', 'K', 'T0', 'T1', 'T2', 'W0', 'W1', 'V0', 'V1', 'M0', 'M1', 'M2', 'D1', 'P1', 'P2'],
  ['H0', 'H1', 'H2', 'H3', 'P0', 'P1', 'P2', 'K', 'S0', 'S1', 'S2', 'M1', 'M2', 'F2', 'F3'],
];
const faltan = nombres.filter((n) => !PAL.some((p) => p.includes(n)));
if (faltan.length) throw new Error('colores sin paleta: ' + faltan.join(' '));
const fondoSNES = { ancho: 256, alto: 224, px: fondo.px };
const conv = SNES.convertirFondo(fondoSNES, C, PAL, 'H1', 1);
console.log(`  fondo: ${conv.numTiles} tiles distintos, ${PAL.length} paletas, ${conv.corregidos || 0} tiles con algún color aproximado`);

// sprites on top: hero, Tobías, Pip, a beetle; HUD
const escena = lienzo(ANCHO, ALTO);
escena.px = fondo.px.slice();
estampar(escena, anciano(), 110, 100);
estampar(escena, pip(), 92, 116);
estampar(escena, heroe('abajo'), 124, 138);
estampar(escena, escarabajo(0), 60, 64);
estampar(escena, escarabajo(1), 200, 132);
for (let k = 0; k < 5; k++) estampar(escena, corazon(k < 4), 6 + k * 10, 6);
estampar(escena, moneda(), 212, 6);
for (const [x, d] of [[223, '0'], [229, '4'], [235, '5']]) { // coin counter in white chunky digits
  const DIG = { 0: ['###', '#.#', '#.#', '#.#', '###'], 4: ['#.#', '#.#', '###', '..#', '..#'], 5: ['###', '#..', '###', '..#', '###'] };
  const g = lienzo(5, 7); DIG[d].forEach((f, y) => [...f].forEach((ch, xx) => { if (ch === '#') pon(g, xx + 1, y + 1, 'B1'); }));
  estampar(escena, contorno(g), x, 7);
}
SNES.guardarPNG(path.join(RAIZ, 'graficos', 'maqueta_infantil.png'), escena, C, 0, 0, ANCHO, ALTO, 3);

// character sheet (x4): hero in 3 directions + walking, Tobías, Pip, beetle
const hoja = lienzo(128, 32);
[heroe('abajo'), heroe('arriba'), heroe('lado'), heroe('lado', 1), anciano(), pip(), escarabajo(0), escarabajo(1)].forEach((s, i) => estampar(hoja, s, i * 16, 32 - s.alto - 2));
SNES.guardarPNG(path.join(RAIZ, 'graficos', 'maqueta_infantil_sprites.png'), hoja, C, 0, 0, 128, 32, 4, 'H1');
console.log('Maqueta en graficos/maqueta_infantil.png y graficos/maqueta_infantil_sprites.png');
