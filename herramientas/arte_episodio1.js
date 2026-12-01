// Episode 1 art: crystal bat, chest, locked door, the Quartz Guardian
// (64x64 boss), its shards and the icons (key, small heart, Amber Light).

const A = require('./arte_bosque');

Object.assign(A.COLORES, {
  // crystal bat
  MB0: '#1c1430', MB1: '#3a2860', MB2: '#6050a0', MB3: '#9a88d8',
  // gold (chests, door, the Guardian's core)
  GD0: '#5a3410', GD1: '#a06a18', GD2: '#e0a830', GD3: '#fff0a0',
  // quartz of the Guardian
  QZ0: '#3a2840', QZ1: '#6a4a78', QZ2: '#a07ab0', QZ3: '#d0b0e0', QZ4: '#f8ecff',
});

// Fills a triangle (for the wings)
function triangulo(l, a, b, c, color) {
  const minX = Math.floor(Math.min(a[0], b[0], c[0])), maxX = Math.ceil(Math.max(a[0], b[0], c[0]));
  const minY = Math.floor(Math.min(a[1], b[1], c[1])), maxY = Math.ceil(Math.max(a[1], b[1], c[1]));
  const lado = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
  for (let y = minY; y <= maxY; y++) for (let x = minX; x <= maxX; x++) {
    const p = [x + 0.5, y + 0.5], d1 = lado(a, b, p), d2 = lado(b, c, p), d3 = lado(c, a, p);
    if ((d1 >= 0 && d2 >= 0 && d3 >= 0) || (d1 <= 0 && d2 <= 0 && d3 <= 0)) A.pon(l, x, y, typeof color === 'function' ? color(x, y) : color);
  }
}

// Crystal bat: 2 frames (wings up / down). Flying: its shadow on the floor is far below.
function murcielago(f) {
  const l = A.lienzo(32, 32);
  const puntaY = f ? 21 : 5, membrana = (x, y) => ((x + y) % 5 === 0 ? 'MB0' : y < 13 ? 'MB2' : 'MB1');
  for (const s of [-1, 1]) {
    const hombro = [16 + s * 4, 13], codo = [16 + s * 10, f ? 17 : 8], punta = [16 + s * 14, puntaY];
    triangulo(l, hombro, codo, [16 + s * 4, 18], membrana);
    triangulo(l, codo, punta, [16 + s * 9, f ? 22 : 15], membrana);
    triangulo(l, codo, [16 + s * 4, 18], [16 + s * 9, f ? 22 : 15], membrana);
  }
  const cuerpo = A.personaje(32, 32, [
    { cx: 16, cy: 15, rx: 5, ry: 5.5, rampa: ['MB0', 'MB1', 'MB2', 'MB3'] },
    { cx: 13.5, cy: 9.5, rx: 1.6, ry: 2.2, rampa: ['MB1', 'MB3'], sinJunta: true },
    { cx: 18.5, cy: 9.5, rx: 1.6, ry: 2.2, rampa: ['MB1', 'MB3'], sinJunta: true },
  ], { detalles: [[14, 14, 'OJ2'], [18, 14, 'OJ2'], [15, 17, 'W'], [17, 17, 'W'], [16, 10, 'CR1'], [16, 11, 'CR2']] });
  A.estampar(l, cuerpo, 0, 0);
  A.contornoExterior(l, 'K');
  for (let x = 12; x <= 20; x++) A.pon(l, x, 30, 'K'); // shadow on the floor
  for (let x = 14; x <= 18; x++) A.pon(l, x, 31, 'K');
  return l;
}

// Wooden chest with gold bands. Open: lid raised and golden glow.
function cofre(abierto) {
  const l = A.lienzo(32, 32);
  for (let y = 15; y < 29; y++) for (let x = 5; x < 27; x++) {
    let c = (x - 5) % 7 === 6 ? 'T0' : x < 12 ? 'T2' : 'T1';
    if (x === 9 || x === 10 || x === 21 || x === 22) c = y === 15 ? 'GD3' : x === 9 || x === 21 ? 'GD2' : 'GD1';
    if (y === 28) c = 'T0';
    A.pon(l, x, y, c);
  }
  if (!abierto) {
    for (let y = 8; y < 15; y++) for (let x = 5; x < 27; x++) {
      const borde = Math.abs(x - 15.5) > 10.5 - Math.max(0, 10 - y) * 0.6;
      if (borde && y < 11) continue;
      let c = y < 10 ? 'T2' : y === 14 ? 'GD1' : x < 12 ? 'T2' : 'T1';
      if (x === 9 || x === 10 || x === 21 || x === 22) c = 'GD2';
      A.pon(l, x, y, c);
    }
    for (let y = 12; y < 18; y++) for (let x = 14; x < 18; x++) A.pon(l, x, y, y === 12 ? 'GD3' : 'GD2'); // lock
    A.pon(l, 15, 15, 'K'); A.pon(l, 16, 15, 'K'); A.pon(l, 15, 16, 'K');
  } else {
    for (let y = 2; y < 10; y++) for (let x = 6; x < 26; x++) A.pon(l, x, y, y === 9 ? 'GD1' : x < 12 ? 'T1' : 'T0'); // lid raised (seen from inside)
    for (let y = 10; y < 15; y++) for (let x = 5; x < 27; x++) A.pon(l, x, y, y < 12 ? 'K' : 'GD1');
    for (const [x, y] of [[12, 11], [16, 10], [20, 11], [14, 12], [18, 12]]) A.pon(l, x, y, 'GD3');
  }
  A.contornoExterior(l, 'K');
  for (let x = 6; x < 27; x++) A.pon(l, x, 29, 'K');
  return l;
}

// Wooden door with iron bands, crystal studs and a gold lock
function puerta() {
  const l = A.lienzo(32, 32);
  for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
    const arco = y < 6 && Math.hypot(x - 15.5, y - 6) > 13.5;
    if (arco) continue;
    let c;
    if (x < 3 || x > 28) c = x === 0 || x === 31 ? 'R1' : x < 3 ? 'R3' : 'R2'; // stone frame
    else {
      c = (x - 3) % 6 === 5 ? 'T0' : x < 10 ? 'T2' : 'T1';
      if (y === 9 || y === 10 || y === 23 || y === 24) c = y === 9 || y === 23 ? 'R3' : 'R2';
    }
    A.pon(l, x, y, c);
  }
  for (const [x, y] of [[5, 9], [26, 9], [5, 23], [26, 23]]) { A.pon(l, x, y, 'CR1'); A.pon(l, x + 1, y, 'CR2'); }
  for (let y = 14; y < 20; y++) for (let x = 13; x < 19; x++) A.pon(l, x, y, y === 14 ? 'GD3' : x === 13 ? 'GD2' : 'GD1');
  A.pon(l, 15, 16, 'K'); A.pon(l, 16, 16, 'K'); A.pon(l, 15, 17, 'K'); A.pon(l, 16, 17, 'K'); A.pon(l, 16, 18, 'K');
  return l;
}

// The Quartz Guardian (64x64). Its core (in the bottom half) only opens to attack.
function guardian(abierto) {
  const Q = ['QZ0', 'QZ1', 'QZ2', 'QZ3', 'QZ4'];
  const partes = [
    { cx: 24, cy: 53, rx: 6, ry: 7, rampa: Q, forma: 'caja' },
    { cx: 40, cy: 53, rx: 6, ry: 7, rampa: Q, forma: 'caja' },
    { cx: 22.5, cy: 59.5, rx: 8, ry: 3, rampa: Q, forma: 'caja' },
    { cx: 41.5, cy: 59.5, rx: 8, ry: 3, rampa: Q, forma: 'caja' },
    { cx: 9, cy: 38, rx: 6, ry: 12, rampa: Q },
    { cx: 55, cy: 38, rx: 6, ry: 12, rampa: Q },
    { cx: 9, cy: 51, rx: 7, ry: 6, rampa: Q },
    { cx: 55, cy: 51, rx: 7, ry: 6, rampa: Q },
    { cx: 32, cy: 38, rx: 17, ry: 13, rampa: Q, forma: 'caja' },
    { cx: 15, cy: 26, rx: 10, ry: 8, rampa: Q },
    { cx: 49, cy: 26, rx: 10, ry: 8, rampa: Q },
    { cx: 32, cy: 16, rx: 9, ry: 8, rampa: Q },
    abierto
      ? { cx: 32, cy: 42, rx: 7, ry: 5.5, rampa: ['GD1', 'GD2', 'GD3'], luz: 0.9 }
      : { cx: 32, cy: 42, rx: 7, ry: 5.5, rampa: ['QZ0', 'QZ1', 'QZ2'], forma: 'caja' },
  ];
  const detalles = [[28, 16, 'GD3'], [29, 16, 'GD3'], [35, 16, 'GD3'], [36, 16, 'GD3'], [28, 17, 'GD2'], [36, 17, 'GD2']];
  // facets of the quartz (diagonal lines) and spikes on the shoulders
  for (let i = 0; i < 9; i++) { detalles.push([20 + i, 28 + i, 'QZ1'], [44 - i, 28 + i, 'QZ1']); }
  for (const [bx, alto] of [[8, 9], [13, 12], [18, 8], [46, 8], [51, 12], [56, 9]]) {
    for (let k = 0; k < alto; k++) { detalles.push([bx, 20 - k, k < 2 ? 'QZ2' : 'QZ3'], [bx + 1, 20 - k, k > alto - 3 ? 'QZ4' : 'QZ2']); }
  }
  if (abierto) for (const [x, y] of [[32, 38], [27, 41], [37, 41], [32, 46]]) detalles.push([x, y, 'GD3']);
  return A.personaje(64, 64, partes, { detalles, sombra: [32, 62.4, 24, 1.8] });
}

// Shard that the Guardian throws (16x16): 2 frames to make it spin
function esquirla(f) {
  const l = A.lienzo(16, 16);
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    const u = f ? (x - y) / 1.4 : x - 7.5, v = f ? (x + y - 15) / 1.4 : y - 7.5;
    if (Math.abs(u) * 2.4 + Math.abs(v) <= 6) A.pon(l, x, y, u < -0.5 ? 'QZ4' : u < 0.8 ? 'QZ3' : 'QZ2');
  }
  A.contornoExterior(l, 'K');
  return l;
}

// ---- HUD icons and objects (16x16, UI palette)
function llaveIcono() {
  const l = A.lienzo(16, 16);
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    const d = Math.hypot(x - 5, y - 6);
    if (d < 3.6 && d > 1.4) A.pon(l, x, y, x + y < 10 ? 'AM2' : 'AM');
  }
  for (let x = 8; x < 14; x++) { A.pon(l, x, 6, 'AM2'); A.pon(l, x, 7, 'AM'); }
  for (const x of [11, 13]) { A.pon(l, x, 8, 'AM'); A.pon(l, x, 9, 'AM'); }
  A.contornoExterior(l, 'K');
  return l;
}
function corazonPequeno() {
  const l = A.lienzo(16, 16);
  const filas = ['.##.##.', '#AB####', '#B#####', '#######', '.#####.', '..###..', '...#...'];
  filas.forEach((f, y) => [...f].forEach((c, x) => { if (c !== '.') A.pon(l, 4 + x, 5 + y, c === 'A' ? 'W' : c === 'B' ? 'RC3' : y > 3 ? 'RC1' : 'RC2'); }));
  A.contornoExterior(l, 'K');
  return l;
}
function cristalAmbar() {
  const l = A.lienzo(16, 16);
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    const u = x - 7.5, v = y - 7.5;
    if (Math.abs(u) * 1.6 + Math.abs(v) <= 7) A.pon(l, x, y, u < -1.5 ? 'AM2' : u < 0.5 ? 'W' : v > 2 ? 'RC1' : 'AM');
  }
  A.contornoExterior(l, 'K');
  return l;
}

module.exports = { murcielago, cofre, puerta, guardian, esquirla, llaveIcono, corazonPequeno, cristalAmbar };
