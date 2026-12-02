// Episode 3 art: the sundial of the ruins (gnomon, sun stones and the shadow), the sun door,
// the false wall of the dark gallery, the Sentinel of the Gnomon (64x64 boss) and its eye,
// and Nyra's shadow orb.

const A = require('./arte_bosque');
require('./zona_cueva'); // RU*, MU* (sandstone of the ruins)
require('./arte_episodio1'); // GD*
require('./arte_episodio2'); // NY*

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
const tono = (rampa, v, x, y) => {
  const f = Math.min(Math.max(v, 0), 0.9999) * rampa.length + (BAYER[(y & 3) * 4 + (x & 3)] - 0.5) * 0.5;
  return rampa[Math.min(Math.max(Math.floor(f), 0), rampa.length - 1)];
};
const PIEDRA = ['RU1', 'RU2', 'RU3', 'RU4'];

// Gnomon (32x32): stone dial on the floor with a tall triangular blade in the middle
function gnomon() {
  const l = A.lienzo(32, 32);
  for (let y = 18; y < 31; y++) for (let x = 1; x < 31; x++) { // the dial (ellipse)
    const dx = (x + 0.5 - 16) / 15, dy = (y + 0.5 - 24) / 6.5, d = dx * dx + dy * dy;
    if (d > 1) continue;
    let c = tono(PIEDRA, 0.7 - dy * 0.3 - dx * 0.2, x, y);
    if (d > 0.82) c = 'RU1';
    if (Math.abs(d - 0.55) < 0.05 && (x + y) % 2) c = 'MU1'; // ring of hours
    A.pon(l, x, y, c);
  }
  for (let y = 2; y < 25; y++) { // the blade
    const ancho = Math.max(1, Math.floor((y - 2) / 3.5));
    for (let x = 16 - ancho; x <= 16 + ancho; x++) A.pon(l, x, y, x < 16 ? 'RU4' : x === 16 ? 'RU3' : 'RU2');
  }
  A.pon(l, 16, 1, 'MU1');
  A.contornoExterior(l, 'K');
  return l;
}

// Sun stone (16x16): a stone with a carved sun; lit, it shines gold
function piedraSol(encendida) {
  const l = A.lienzo(16, 16);
  for (let y = 3; y < 16; y++) for (let x = 2; x < 14; x++) A.pon(l, x, y, y === 3 ? 'RU4' : x < 5 ? 'RU3' : x > 11 ? 'RU1' : 'RU2');
  const C = encendida ? ['GD3', 'GD2'] : ['RU1', 'RU0'];
  for (let y = 6; y < 13; y++) for (let x = 4; x < 12; x++) {
    const d = Math.hypot(x + 0.5 - 8, y + 0.5 - 9.5);
    if (d < 2.2) A.pon(l, x, y, C[0]);
    else if (d < 3.6 && (x + y) % 2) A.pon(l, x, y, C[1]);
  }
  if (encendida) for (const [x, y] of [[1, 1], [14, 2], [8, 0], [0, 9], [15, 10]]) A.pon(l, x, y, 'GD3');
  A.contornoExterior(l, 'K');
  return l;
}

// Piece of the gnomon's shadow on the floor (16x16)
function sombra() {
  const l = A.lienzo(16, 16);
  for (let y = 4; y < 12; y++) for (let x = 0; x < 16; x++) if (Math.abs(y - 7.5) < 3.5 - Math.abs(x - 7.5) * 0.15) A.pon(l, x, y, (x + y) % 2 ? 'K' : 'RU0');
  return l;
}

// Sun door (32 wide): heavy stone slab with a sun in relief
function puertaSol() {
  const l = A.lienzo(32, 32);
  for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
    let c = x < 3 || x > 28 ? (x === 0 || x === 31 ? 'RU0' : 'RU1') : tono(PIEDRA, 0.6 - (x - 16) / 60 - y / 120, x, y);
    if (y % 8 === 7 && (x < 3 || x > 28)) c = 'RU0';
    A.pon(l, x, y, c);
  }
  for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
    const d = Math.hypot(x + 0.5 - 16, y + 0.5 - 15);
    if (d < 5) A.pon(l, x, y, d < 3.5 ? 'MU1' : 'GD2');
    else if (d < 9 && Math.round(Math.atan2(y - 15, x - 16) / (Math.PI / 4) * 2) % 2 === 0 && d > 6) A.pon(l, x, y, 'GD1');
  }
  A.contornoExterior(l, 'K');
  return l;
}

// False wall (32x32): it looks just like the sandstone wall of the ruins
function muroFalso() {
  const l = A.lienzo(32, 32);
  for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
    const fila = Math.floor(y / 8), dx = (x + (fila % 2) * 8) % 16;
    let c = y % 8 === 7 || dx === 15 ? 'RU0' : y % 8 === 0 ? 'RU3' : 'RU2';
    if (y > 24) c = y % 8 === 7 ? 'RU0' : 'RU1';
    A.pon(l, x, y, c);
  }
  for (const [x, y] of [[9, 12], [10, 13], [11, 14], [11, 15], [22, 5], [21, 6]]) A.pon(l, x, y, 'RU0'); // hairline cracks
  return l;
}

// The Sentinel of the Gnomon (64x64): a huge round stone guardian with a sun on its head.
// It has no face: its single eye (a separate sprite) shows where it is looking.
function centinela() {
  const l = A.lienzo(64, 64);
  const partes = [
    { cx: 32, cy: 58, rx: 22, ry: 5, rampa: ['RU0', 'RU1', 'RU2'], forma: 'caja' }, // base
    { cx: 32, cy: 38, rx: 19, ry: 18, rampa: PIEDRA }, // body
    { cx: 11, cy: 36, rx: 6, ry: 11, rampa: PIEDRA }, // arms
    { cx: 53, cy: 36, rx: 6, ry: 11, rampa: PIEDRA },
    { cx: 32, cy: 14, rx: 11, ry: 9, rampa: PIEDRA }, // head
  ];
  const cuerpo = A.personaje(64, 64, partes, {
    detalles: [...Array.from({ length: 30 }, (_, k) => [17 + k, 40, k % 4 ? 'RU1' : 'RU0']), [32, 26, 'RU1'], [31, 27, 'RU1']],
  });
  A.estampar(l, cuerpo, 0, 0);
  for (let y = 0; y < 8; y++) for (let x = 24; x < 40; x++) { // sun crown
    const d = Math.hypot(x + 0.5 - 32, y + 0.5 - 6);
    if (d < 5 && y < 6) A.pon(l, x, y, d < 3 ? 'MU1' : 'GD2');
  }
  for (const [x, y] of [[20, 30], [44, 46], [26, 50], [40, 22]]) A.pon(l, x, y, 'RU0'); // cracks
  A.contornoExterior(l, 'K');
  return l;
}

// The Sentinel's eye (16x16): a burning amber eye
function ojoCentinela() {
  const l = A.lienzo(16, 16);
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    const dx = (x + 0.5 - 8) / 6, dy = (y + 0.5 - 8) / 4, d = dx * dx + dy * dy;
    if (d <= 1) A.pon(l, x, y, d < 0.25 ? 'K' : d < 0.55 ? 'MU1' : 'MU0');
  }
  A.pon(l, 7, 6, 'GD3');
  A.contornoExterior(l, 'K');
  return l;
}

// Nyra's shadow orb (16x16)
function orbe(f) {
  const l = A.lienzo(16, 16);
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    const d = Math.hypot(x + 0.5 - 8, y + 0.5 - 8);
    if (d < (f ? 5.5 : 4.8)) A.pon(l, x, y, d < 2 ? 'NY3' : d < 3.6 ? 'NY2' : 'NY1');
  }
  A.pon(l, 6, 6, 'BW2');
  A.contornoExterior(l, 'K');
  return l;
}

module.exports = { gnomon, piedraSol, sombra, puertaSol, muroFalso, centinela, ojoCentinela, orbe };
