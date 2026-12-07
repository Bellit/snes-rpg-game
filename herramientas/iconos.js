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

// ---------------------------------------------------------------- shield, bow and arrows
// The shield of oak (seen from the front: a round shield with a golden boss) and, reinforced by
// Bram, with a rim of steel and a red sun. Side: the same shield seen edge-on (a thin rounded plank).
function escudoFrente(reforzado = false) {
  const l = L();
  bola(l, 8, 8, 6, 6.4, reforzado ? ['W2', 'W3', 'W'] : ['OR0', 'OR0', 'PL0']);
  bola(l, 8, 8, 4.4, 4.8, reforzado ? ['RC1', 'RC2', 'RC3'] : ['OR0', 'PL0', 'PL1']);
  if (!reforzado) for (let y = 4; y < 13; y++) pon(l, 8, y, 'OR0'); // the planks
  bola(l, 8, 8, 1.6, 1.6, ['OR0', 'AM', 'AM2']); // the boss
  return contorno(l);
}
function escudoLado(reforzado = false) {
  const l = L();
  for (let y = 2; y < 15; y++) {
    const w = y < 4 || y > 12 ? 1 : 2;
    for (let x = 7 - w + 1; x <= 7 + w - 1 + 1; x++) pon(l, x, y, x === 7 - w + 1 ? (reforzado ? 'W3' : 'PL1') : reforzado ? 'W2' : 'OR0');
  }
  pon(l, 9, 8, 'AM'); pon(l, 10, 8, 'AM2'); // the boss, sticking out
  return contorno(l);
}
// The bow: a curved stave of wood with a light string. vertical = held to the side
function arco(vertical = false) {
  const l = L();
  for (let k = -6; k <= 6; k++) {
    const curva = Math.round(3.2 - (k * k) / 12);
    const [x, y] = vertical ? [6 + curva, 8 + k] : [8 + k, 6 + curva];
    pon(l, x, y, Math.abs(k) > 4 ? 'PL0' : 'OR0');
    if (Math.abs(k) <= 5) pon(l, vertical ? 6 : 8 + k, vertical ? 8 + k : 6, 'PL1'); // the string
  }
  return contorno(l);
}
// An arrow: pointing right (horizontal) or down (vertical)
function flecha(vertical = false) {
  const l = L();
  const p = (a, b, c) => pon(l, vertical ? b : a, vertical ? a : b, c);
  for (let a = 2; a <= 11; a++) p(a, 7, 'PL1');
  p(12, 6, 'W3'); p(12, 7, 'W'); p(12, 8, 'W3'); p(13, 7, 'W'); p(11, 6, 'W2'); p(11, 8, 'W2'); // the tip
  for (const a of [2, 3, 4]) { p(a, 6, 'RC2'); p(a, 8, 'RC2'); } // the feathers
  p(1, 5, 'RC1'); p(1, 9, 'RC1');
  return contorno(l);
}
module.exports.escudoFrente = escudoFrente;
module.exports.escudoLado = escudoLado;
module.exports.arco = arco;
module.exports.flecha = flecha;
// A straw target on a post (the islet of the forest pond); clavada = with an arrow in it
function diana(clavada = false) {
  const l = L();
  caja(l, 7, 10, 9, 16, 'OR0'); // the post
  bola(l, 8, 7, 6, 6, ['PL0', 'PL1']);
  bola(l, 8, 7, 4, 4, ['RC1', 'RC2']);
  bola(l, 8, 7, 2.2, 2.2, ['PL1', 'W']);
  bola(l, 8, 7, 1, 1, ['RC2']);
  if (clavada) { for (let x = 9; x < 15; x++) pon(l, x, 6, 'PL1'); pon(l, 14, 5, 'RC2'); pon(l, 14, 7, 'RC2'); }
  return contorno(l);
}
module.exports.diana = diana;
