// HUD icons, drops and effects in the childlike style: chunky, flat, thick outline.
// All of them use only the colors of the UI sprite palette (ARTE.UI_PAL, 15 colors):
// K, RC0-RC3 (red), N0-N1 (empty), AM/AM2/OR0 (gold), W, W2/W3 (light blue), PL0/PL1 (beige).

const A = require('./arte_bosque');
require('./arte_mejoras'); // OR0
const { bola, caja, contorno, pon } = require('./estilo');

const L = (w = 16, h = 16) => A.lienzo(w, h);
const forma = (l, x0, y0, filas, color) => filas.forEach((f, y) => [...f].forEach((c, x) => { if (c !== '.') pon(l, x0 + x, y0 + y, typeof color === 'function' ? color(x, y, c) : color); }));

// Heart of the HUD: 2 full, 1 half (left), 0 empty
const CORAZON = ['.###..###.', '##########', '##########', '##########', '.########.', '..######..', '...####...', '....##....'];
function corazon(lleno) {
  const l = L();
  forma(l, 3, 4, CORAZON, (x, y) => {
    const rojo = lleno === 2 || (lleno === 1 && x < 5);
    if (!rojo) return y < 3 ? 'N1' : 'N0';
    if ((x === 1 || x === 2) && y === 1) return 'RC3'; // shine
    return y > 4 ? 'RC0' : y > 2 && x > 5 ? 'RC1' : 'RC2';
  });
  return contorno(l);
}
// Little heart left by an enemy
function corazonPequeno() {
  const l = L();
  forma(l, 4, 5, ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...'], (x, y) => (x === 1 && y === 1 ? 'RC3' : y > 3 ? 'RC0' : 'RC2'));
  return contorno(l);
}
function llave() {
  const l = L();
  bola(l, 5, 6, 3.5, 3.5, ['OR0', 'AM', 'AM2']);
  pon(l, 5, 6, null); pon(l, 5, 5, null); // hole
  caja(l, 8, 5, 14, 8, (x, y) => (y === 5 ? 'AM2' : 'AM'));
  caja(l, 11, 8, 13, 10, 'AM'); caja(l, 13, 8, 15, 11, 'OR0');
  return contorno(l);
}
function gema(c3, c2, c1) { // a faceted crystal (the Lights)
  const l = L();
  forma(l, 4, 2, ['...##...', '..####..', '.######.', '########', '########', '.######.', '..####..', '...##...', '...##...', '....#...'].slice(0, 9), (x, y) => (x < 3 ? c3 : x < 5 ? c2 : c1));
  pon(l, 6, 4, 'W'); pon(l, 6, 5, 'W');
  return contorno(l);
}
function cristalAmbar() { return gema('AM2', 'AM', 'OR0'); }
function cristalRocio() { return gema('W', 'W3', 'W2'); }
function brazalete() { // ring of root, beige and brown
  const l = L();
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    const d = Math.hypot((x + 0.5 - 8) / 6, (y + 0.5 - 8) / 4.5);
    if (d > 1 || d < 0.55) continue;
    pon(l, x, y, y < 8 ? (x < 8 ? 'PL1' : 'PL0') : 'OR0');
  }
  pon(l, 5, 4, 'AM2'); pon(l, 11, 11, 'AM');
  return contorno(l);
}
function moneda() {
  const l = L();
  bola(l, 8, 8, 5.5, 5.5, ['OR0', 'AM', 'AM2']);
  caja(l, 7, 5, 9, 11, (x, y) => (x === 7 ? 'OR0' : 'AM'));
  pon(l, 5, 5, 'W');
  return contorno(l);
}
function saquito() {
  const l = L();
  bola(l, 8, 10, 5.5, 4.5, ['PL0', 'PL0', 'PL1']);
  caja(l, 6, 3, 10, 6, (x) => (x < 8 ? 'PL1' : 'PL0'));
  caja(l, 5, 6, 11, 7, 'RC1');
  pon(l, 11, 7, 'RC2'); pon(l, 12, 8, 'RC1');
  return contorno(l);
}
// Puff when an enemy goes: a round cloud with a star inside
function destello() {
  const l = L();
  for (const [cx, cy, r] of [[8, 8, 5], [4, 6, 3], [12, 6, 3], [5, 11, 3], [11, 11, 3]]) bola(l, cx, cy, r, r, ['PL1', 'W']);
  forma(l, 6, 5, ['..#..', '.###.', '#####', '.###.', '..#..'], 'AM2');
  return contorno(l);
}
function polvo(grande) {
  const l = L();
  for (const [cx, cy, r] of grande ? [[6, 10, 3.2], [10, 9, 3.2], [8, 7, 2.6]] : [[7, 10, 2.2], [10, 10, 1.8]]) bola(l, cx, cy, r, r, ['PL0', 'PL1']);
  return contorno(l);
}
function brillo(grande) { // sparkle: no outline, just light
  const l = L(), n = grande ? 5 : 3;
  for (let i = -n; i <= n; i++) { pon(l, 7 + i, 7, Math.abs(i) < 2 ? 'W' : 'AM2'); pon(l, 7, 7 + i, Math.abs(i) < 2 ? 'W' : 'AM2'); }
  if (grande) for (const [x, y] of [[6, 6], [8, 6], [6, 8], [8, 8]]) pon(l, x, y, 'AM');
  return l;
}

module.exports = { corazon, corazonPequeno, llave, cristalAmbar, cristalRocio, brazalete, moneda, saquito, destello, polvo, brillo };
