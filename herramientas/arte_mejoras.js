// Art for the expansion of episodes 1 and 2:
//  - village buildings at the right scale for the characters: house (80x80),
//    inn (128x96) and the blacksmith's shop (96x80)
//  - Bram the blacksmith and Odo the fisherman
//  - spitting mushroom and its spore, bramble (cut with the sword)
//  - crystal switch (off / on) and crystal barrier of the gallery
//  - coin and material pouch (enemy drops and HUD)

const A = require('./arte_bosque');
require('./objetos_aldea'); // colors of the houses (RT*, WA*)
require('./aldeanos'); // colors of the villagers
require('./arte_episodio1'); // MB*, GD*
require('./zona_cueva'); // CR*

Object.assign(A.COLORES, {
  // Odo the fisherman: oilskin raincoat and hat
  OD0: '#3a3a10', OD1: '#6a6a1c', OD2: '#a0a030', OD3: '#d4d468',
  // spitting mushroom: violet cap, cream stem
  HG0: '#3a1030', HG1: '#6a1c4c', HG2: '#a03070', HG3: '#d8609a',
  HS0: '#8a7a5a', HS1: '#cabc94', HS2: '#f0e8c8',
  // spore
  SP0: '#6a7a1a', SP1: '#a8c030', SP2: '#e8f490',
  // dark gold (coin)
  OR0: '#8a5a10',
});
A.UI_PAL.push('OR0');

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
const tono = (rampa, v, x, y) => {
  const f = Math.min(Math.max(v, 0), 0.9999) * rampa.length + (BAYER[(y & 3) * 4 + (x & 3)] - 0.5) * 0.6;
  return rampa[Math.min(Math.max(Math.floor(f), 0), rampa.length - 1)];
};

// ---------------------------------------------------------------- buildings
// Tiled roof between rows y0..y1, slightly narrower at the ridge
function techo(l, x0, x1, y0, y1, n) {
  for (let y = y0; y < y1; y++) {
    const margen = y - y0 < 4 ? 4 - (y - y0) : 0;
    for (let x = x0 + margen; x < x1 - margen; x++) {
      let c;
      const yy = y - y0;
      if (yy <= 3) c = yy === 3 ? 'RT1' : 'RT0'; // ridge
      else {
        const fila = Math.floor((yy - 4) / 5), r = (yy - 4) % 5;
        const v = 0.9 - (yy - 4) / (y1 - y0) * 0.5 - (x > x0 + (x1 - x0) * 0.65 ? 0.12 : 0) + (n(x, y) - 0.5) * 0.15;
        if (r === 4) c = 'RT0';
        else if ((x + fila * 4) % 8 === 0) c = 'RT0';
        else if (r === 0) c = tono(['RT1', 'RT2', 'RT3'], v + 0.15, x, y);
        else c = tono(['RT1', 'RT2', 'RT3'], v - 0.12 * r, x, y);
      }
      A.pon(l, x, y, c);
    }
  }
  // eave: dark shadow line under the roof
  for (let x = x0 + 1; x < x1 - 1; x++) { A.pon(l, x, y1, 'K'); A.pon(l, x, y1 + 1, 'WA0'); }
}

// Plastered wall with timber frame between rows y0..y1
function pared(l, x0, x1, y0, y1, n, postes) {
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const v = 0.62 - (x - x0) / ((x1 - x0) * 2.2) + (n(x + 7, y) - 0.5) * 0.35;
    A.pon(l, x, y, tono(['WA0', 'WA1', 'WA2'], v, x, y));
  }
  for (const bx of postes) for (let y = y0; y < y1; y++) { A.pon(l, bx, y, 'T1'); A.pon(l, bx + 1, y, 'T0'); }
  for (let x = x0; x < x1; x++) { A.pon(l, x, y0, 'T1'); A.pon(l, x, y0 + 1, 'T0'); }
}

function puerta(l, x0, y0, ancho, alto, doble) {
  for (let y = y0; y < y0 + alto; y++) for (let x = x0; x < x0 + ancho; x++) {
    const arco = y - y0 < 3 && (x - x0 < 3 - (y - y0) || x0 + ancho - 1 - x < 3 - (y - y0));
    if (arco) continue;
    let c = x === x0 || x === x0 + ancho - 1 || y === y0 ? 'T0' : (x - x0) % 4 === 3 ? 'T0' : x < x0 + ancho / 2 ? 'T2' : 'T1';
    if (doble && x === x0 + Math.floor(ancho / 2)) c = 'K';
    A.pon(l, x, y, c);
  }
  // marco de piedra y pomo
  for (let y = y0 - 1; y < y0 + alto; y++) { A.pon(l, x0 - 1, y, 'WA0'); A.pon(l, x0 + ancho, y, 'WA0'); }
  A.pon(l, x0 + ancho - 4, y0 + Math.floor(alto / 2) + 1, 'WA2');
  if (doble) A.pon(l, x0 + Math.floor(ancho / 2) - 3, y0 + Math.floor(alto / 2) + 1, 'WA2');
}

function ventana(l, x0, y0, ancho = 12, alto = 11) {
  for (let y = y0; y < y0 + alto; y++) for (let x = x0; x < x0 + ancho; x++) {
    let c = x === x0 || x === x0 + ancho - 1 ? 'T1' : y === y0 || y === y0 + alto - 1 ? 'T0' : 'K';
    if (c === 'K' && (x === x0 + Math.floor(ancho / 2))) c = 'T0'; // mullion
    if (c === 'K' && (y === y0 + Math.floor(alto / 2))) c = 'T0';
    if (c === 'K' && x === x0 + 2 && y === y0 + 2) c = 'WA2'; // reflection
    if (c === 'K' && x === x0 + 3 && y === y0 + 2) c = 'WA1';
    A.pon(l, x, y, c);
  }
  for (let x = x0 - 1; x <= x0 + ancho; x++) A.pon(l, x, y0 + alto, 'WA0'); // sill
}

function chimenea(l, x0, y0, alto) {
  for (let y = y0; y < y0 + alto; y++) for (let x = x0; x < x0 + 8; x++) A.pon(l, x, y, y < y0 + 2 ? 'K' : x === x0 ? 'WA2' : x === x0 + 7 ? 'WA0' : (y - y0) % 4 === 0 ? 'WA0' : 'WA1');
}

function zocalo(l, x0, x1, y0, y1, hueco) {
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    if (hueco && x >= hueco[0] && x < hueco[1]) continue;
    A.pon(l, x, y, (x * 5 + y * 3) % 9 === 0 ? 'K' : y === y0 ? 'WA0' : 'E1');
  }
}

// House: 80x80 (5x5 blocks). The door is tall enough for the hero to fit through.
function casa() {
  const l = A.lienzo(80, 80), n = A.ruido(91, 4, 32);
  chimenea(l, 56, 2, 14);
  techo(l, 1, 79, 6, 44, n);
  pared(l, 4, 76, 46, 76, n, [4, 26, 52, 74]);
  puerta(l, 32, 50, 16, 26);
  ventana(l, 10, 54); ventana(l, 58, 54);
  zocalo(l, 4, 76, 76, 80, [32, 48]);
  A.contornoExterior(l, 'K');
  return l;
}

// Inn: 128x96 (8x6 blocks), two floors and a hanging sign with a bed
function hostal() {
  const l = A.lienzo(128, 96), n = A.ruido(93, 4, 32);
  chimenea(l, 22, 0, 12); chimenea(l, 98, 0, 12);
  techo(l, 1, 127, 4, 38, n);
  pared(l, 4, 124, 40, 92, n, [4, 42, 84, 122]);
  // upper floor: four windows and a wooden beam between floors
  for (const vx of [12, 30, 88, 106]) ventana(l, vx, 46, 10, 10);
  for (let x = 4; x < 124; x++) { A.pon(l, x, 61, 'T2'); A.pon(l, x, 62, 'T1'); A.pon(l, x, 63, 'T0'); }
  // lower floor: double door and two wide windows
  puerta(l, 52, 66, 24, 26, true);
  ventana(l, 14, 70, 16, 11); ventana(l, 98, 70, 16, 11);
  // sign hanging from a bracket: bed on a board
  for (let x = 80; x < 92; x++) A.pon(l, x, 64, 'T0');
  A.pon(l, 82, 65, 'T0'); A.pon(l, 89, 65, 'T0');
  for (let y = 66; y < 78; y++) for (let x = 79; x < 93; x++) A.pon(l, x, y, x === 79 || x === 92 || y === 66 || y === 77 ? 'T0' : 'T2');
  for (let x = 81; x < 91; x++) { A.pon(l, x, 72, 'WA2'); A.pon(l, x, 73, 'RT2'); } // mattress and blanket
  for (let x = 81; x < 84; x++) A.pon(l, x, 71, 'WA2'); // pillow
  A.pon(l, 81, 74, 'T0'); A.pon(l, 90, 74, 'T0');
  zocalo(l, 4, 124, 92, 96, [52, 76]);
  A.contornoExterior(l, 'K');
  return l;
}

// Blacksmith's shop: 96x80 (6x5 blocks), striped awning and a sign with a sword
function tienda() {
  const l = A.lienzo(96, 80), n = A.ruido(97, 4, 32);
  chimenea(l, 70, 0, 16); // the forge chimney, taller
  for (let y = 0; y < 3; y++) for (let x = 71; x < 77; x++) if ((x + y) % 2) A.pon(l, x, y, 'WA0'); // smoke
  techo(l, 1, 95, 6, 38, n);
  pared(l, 4, 92, 40, 76, n, [4, 30, 64, 90]);
  puerta(l, 32, 50, 16, 26); // aligned with a block: you can go in
  // awning over the counter (left) and the window (right)
  for (const [ax, aw] of [[4, 26], [60, 30]]) {
    for (let y = 42; y < 50; y++) for (let x = ax; x < ax + aw; x++) {
      const franja = Math.floor((x - ax) / 5) % 2;
      A.pon(l, x, y, y === 49 ? (franja ? 'RT0' : 'WA0') : franja ? (y < 45 ? 'RT3' : 'RT2') : (y < 45 ? 'WA2' : 'WA1'));
    }
    for (let x = ax; x < ax + aw; x += 5) A.pon(l, x + 2, 50, 'RT1'); // scalloped edge
  }
  // counter with goods (left) and window (right)
  for (let y = 56; y < 72; y++) for (let x = 6; x < 29; x++) A.pon(l, x, y, y < 58 ? 'T2' : y === 58 ? 'T0' : (x - 6) % 6 === 5 ? 'T0' : 'T1');
  for (const [bx, by] of [[8, 52], [14, 53], [20, 52]]) for (let y = by; y < 56; y++) for (let x = bx; x < bx + 5; x++) A.pon(l, x, y, x === bx ? 'WA2' : y === by ? 'WA2' : 'WA0'); // ingots
  ventana(l, 66, 56, 22, 12);
  // sign with a sword, above the door
  for (let y = 26; y < 38; y++) for (let x = 30; x < 50; x++) A.pon(l, x, y, x === 30 || x === 49 || y === 26 || y === 37 ? 'T0' : 'T2');
  for (let x = 33; x < 45; x++) A.pon(l, x, 31, 'WA2');
  for (let x = 33; x < 45; x++) A.pon(l, x, 32, 'WA0');
  for (let y = 29; y < 35; y++) A.pon(l, 43, y, 'T0');
  for (let x = 44; x < 47; x++) { A.pon(l, x, 31, 'T0'); A.pon(l, x, 32, 'T0'); }
  zocalo(l, 4, 92, 76, 80, [32, 48]);
  A.contornoExterior(l, 'K');
  return l;
}

// ---------------------------------------------------------------- characters
const respirar = (partes, f) => partes.map((p) => (p.fijo ? p : { ...p, cy: p.cy + f * 0.6 }));

// Bram the blacksmith: big arms, leather apron, dark beard and a hammer (elder's palette)
function bram(f = 0) {
  const P = ['PV0', 'PV1', 'PV2'], M = ['TU0', 'TU1', 'TU2'], B = ['ST0', 'ST1'];
  const partes = respirar([
    { cx: 13.4, cy: 28.6, rx: 2.4, ry: 1.3, rampa: ['TU0', 'TU1'], fijo: true },
    { cx: 18.6, cy: 28.6, rx: 2.4, ry: 1.3, rampa: ['TU0', 'TU1'], fijo: true },
    { cx: 16, cy: 24.6, rx: 5.6, ry: 3.6, rampa: ['ST0', 'ST1'], forma: 'caja' }, // trousers
    { cx: 16, cy: 17.6, rx: 7.4, ry: 5.4, rampa: ['BW0', 'BW1', 'BW2'], forma: 'caja' }, // shirt
    { cx: 16, cy: 20, rx: 5, ry: 6.4, rampa: M, forma: 'caja', sinJunta: true }, // apron
    { cx: 7.8, cy: 18, rx: 2.8, ry: 4.6, rampa: P }, // strong arms
    { cx: 24.2, cy: 18, rx: 2.8, ry: 4.6, rampa: P },
    { cx: 16, cy: 8, rx: 5.6, ry: 5.8, rampa: P }, // head
    { cx: 16, cy: 13.2, rx: 4.2, ry: 2.6, rampa: B, recorte: (x, y) => y >= 12 }, // beard
    { cx: 16, cy: 3.4, rx: 5.2, ry: 1.8, rampa: B, recorte: (x, y) => y <= 4 }, // short hair
  ], f);
  const d = f ? 1 : 0;
  const detalles = [[13, 8 + d, 'K'], [18, 8 + d, 'K'], [12, 7 + d, 'ST0'], [13, 7 + d, 'ST0'], [18, 7 + d, 'ST0'], [19, 7 + d, 'ST0'], [15, 10 + d, 'PV0'], [16, 10 + d, 'PV0']];
  // hammer in the right hand
  for (let y = 14; y < 24; y++) detalles.push([27, y + d, 'ST1']);
  for (let y = 12; y < 16; y++) for (let x = 25; x < 30; x++) detalles.push([x, y + d, x === 25 ? 'BW2' : y === 15 ? 'BW0' : 'BW1']);
  return A.personaje(32, 32, partes, { detalles, sombra: [16, 30.2, 8, 1.6] });
}

// Odo the fisherman: oilskin hat and raincoat, grey beard, fishing rod
function odo(f = 0) {
  const P = ['S0', 'S1', 'S2'], O = ['OD0', 'OD1', 'OD2', 'OD3'];
  const partes = respirar([
    { cx: 13.6, cy: 28.6, rx: 2.2, ry: 1.2, rampa: ['T0', 'T1'], fijo: true },
    { cx: 18.4, cy: 28.6, rx: 2.2, ry: 1.2, rampa: ['T0', 'T1'], fijo: true },
    { cx: 16, cy: 20.4, rx: 7, ry: 7.6, rampa: O, forma: 'caja' }, // long raincoat
    { cx: 9, cy: 17.4, rx: 2.3, ry: 4.4, rampa: O },
    { cx: 23, cy: 17.4, rx: 2.3, ry: 4.4, rampa: O },
    { cx: 9, cy: 21.8, rx: 1.7, ry: 1.5, rampa: P },
    { cx: 23, cy: 21.8, rx: 1.7, ry: 1.5, rampa: P },
    { cx: 16, cy: 9.4, rx: 5.4, ry: 5.4, rampa: P },
    { cx: 16, cy: 13.2, rx: 4.4, ry: 3, rampa: ['BW0', 'BW1'], recorte: (x, y) => y >= 12 }, // beard
    { cx: 16, cy: 5.6, rx: 9, ry: 2.2, rampa: O }, // brim
    { cx: 16, cy: 3.4, rx: 5, ry: 2.8, rampa: O, forma: 'caja' },
  ], f);
  const d = f ? 1 : 0;
  const detalles = [[13, 9 + d, 'K'], [18, 9 + d, 'K'], [16, 11 + d, 'S0'], [16, 16 + d, 'OD3'], [16, 19 + d, 'OD3'], [16, 22 + d, 'OD3']];
  for (let k = 0; k < 18; k++) detalles.push([24 + Math.floor(k / 3), 21 - k + d, 'T1']); // rod
  detalles.push([30, 3 + d, 'BW1'], [30, 4 + d, 'BW1'], [30, 5 + d, 'BW1']); // line
  return A.personaje(32, 32, partes, { detalles, sombra: [16, 30.2, 7.5, 1.6] });
}

// Spitting mushroom: f=0 closed (cap down), f=1 open (cap up, mouth open to spit)
function hongo(f) {
  const C = ['HG0', 'HG1', 'HG2', 'HG3'], T = ['HS0', 'HS1', 'HS2'];
  const sube = f ? -3 : 0;
  const partes = [
    { cx: 16, cy: 24, rx: 6.4, ry: 5.4, rampa: T }, // stem
    { cx: 16, cy: 14 + sube, rx: 12, ry: f ? 7.5 : 8.5, rampa: C, luz: 0.35, recorte: (x, y) => y <= 17 + sube }, // cap
  ];
  const detalles = [];
  for (const [x, y] of [[10, 10], [15, 8], [21, 10], [8, 14], [24, 14], [18, 12]]) detalles.push([x, y + sube, 'HS2'], [x + 1, y + sube, 'HS2'], [x, y + 1 + sube, 'HS1']);
  if (f) { // eyes wide open and round mouth
    detalles.push([13, 21, 'K'], [13, 22, 'K'], [19, 21, 'K'], [19, 22, 'K'], [12, 21, 'W'], [18, 21, 'W']);
    for (const [x, y] of [[15, 25], [16, 25], [17, 25], [15, 26], [17, 26], [15, 27], [16, 27], [17, 27]]) detalles.push([x, y, 'K']);
    detalles.push([16, 26, 'HG1']);
  } else { // sleepy eyes
    detalles.push([12, 22, 'K'], [13, 22, 'K'], [18, 22, 'K'], [19, 22, 'K']);
  }
  return A.personaje(32, 32, partes, { detalles, sombra: [16, 30, 8, 1.6] });
}

// Spore cloud (16x16), two frames
function espora(f) {
  const l = A.lienzo(16, 16);
  const bolas = f ? [[6, 7, 3.4], [10, 9, 2.8], [8, 11, 2]] : [[8, 8, 3.6], [5, 10, 2.2], [11, 6, 2]];
  for (const [cx, cy, r] of bolas) for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    const dx = x + 0.5 - cx, dy = y + 0.5 - cy, d = Math.hypot(dx, dy);
    if (d <= r) A.pon(l, x, y, d < r * 0.45 && dx < 0.5 && dy < 0.5 ? 'SP2' : dx + dy < 0 ? 'SP1' : 'SP0');
  }
  A.contornoExterior(l, 'K');
  return l;
}

// Bramble: tangle of thorny branches with a few leaves (16x16); the sword cuts it
function zarza() {
  const l = A.lienzo(16, 16);
  for (let y = 1; y < 16; y++) for (let x = 0; x < 16; x++) {
    const dx = (x + 0.5 - 8) / 7.8, dy = (y + 0.5 - 9) / 7, d = dx * dx + dy * dy;
    if (d > 1) continue;
    const rama = (x * 3 + y * 5) % 7 === 0 || (x * 5 + y * 2) % 9 === 0 || (x + y * 3) % 11 === 0;
    if (rama) A.pon(l, x, y, dx + dy < -0.2 ? 'T2' : 'T1');
    else if ((x * 7 + y * 3) % 5 === 0) A.pon(l, x, y, dx + dy < 0 ? 'G3' : 'G2');
    else A.pon(l, x, y, d > 0.7 ? 'T0' : (x + y) % 2 ? 'T0' : 'G2');
  }
  for (const [x, y] of [[3, 6], [12, 5], [7, 3], [14, 11], [2, 12], [9, 14]]) A.pon(l, x, y, 'T2'); // thorns
  A.contornoExterior(l, 'K');
  return l;
}

// Crystal switch on a stone pedestal (16x16). Off: dull blue; on: shining amber.
function interruptor(encendido) {
  const l = A.lienzo(16, 16);
  for (let y = 11; y < 16; y++) for (let x = 2; x < 14; x++) A.pon(l, x, y, y === 11 ? 'MB2' : x < 5 ? 'MB2' : x > 11 ? 'MB0' : 'MB1');
  const R = encendido ? ['AM2', 'AM', 'W'] : ['CR0', 'CR1', 'CR2'];
  for (let y = 1; y < 11; y++) {
    const ancho = y < 4 ? y : y < 8 ? 4 : 11 - y + 1;
    for (let x = 8 - ancho; x < 8 + ancho; x++) A.pon(l, x, y, x < 7 ? R[2] : x < 9 ? R[1] : R[0]);
  }
  if (encendido) for (const [x, y] of [[1, 2], [14, 3], [2, 8], [13, 9], [8, 0]]) A.pon(l, x, y, 'AM2');
  A.contornoExterior(l, 'K');
  return l;
}

// Crystal barrier (32 wide): crystal columns that close a doorway
function barrera() {
  const l = A.lienzo(32, 32);
  for (let k = 0; k < 6; k++) {
    const cx = 3 + k * 5.2, alto = 22 + ((k * 7) % 5);
    for (let y = 31 - alto; y < 32; y++) for (let x = Math.floor(cx - 2.6); x <= Math.ceil(cx + 2.6); x++) {
      const desde = 31 - alto + Math.abs(x - cx) * 1.5;
      if (y < desde || x < 0 || x > 31) continue;
      A.pon(l, x, y, x < cx - 0.8 ? 'CR2' : x < cx + 0.8 ? 'CR1' : 'CR0');
    }
  }
  for (const [x, y] of [[4, 12], [14, 9], [24, 11], [9, 20]]) A.pon(l, x, y, 'W');
  A.contornoExterior(l, 'K');
  return l;
}

// ---------------------------------------------------------------- drops and HUD (16x16)
function moneda() {
  const l = A.lienzo(16, 16);
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    const dx = (x + 0.5 - 8) / 5.2, dy = (y + 0.5 - 8) / 5.8, d = dx * dx + dy * dy;
    if (d > 1) continue;
    A.pon(l, x, y, d > 0.62 ? (dx + dy < 0 ? 'AM' : 'OR0') : dx + dy < -0.3 ? 'AM2' : 'AM');
  }
  for (let y = 6; y < 11; y++) A.pon(l, 8, y, 'OR0'); // engraving
  A.pon(l, 6, 5, 'W');
  A.contornoExterior(l, 'K');
  return l;
}

function saquito() {
  const l = A.lienzo(16, 16);
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    const dx = (x + 0.5 - 8) / 5.6, dy = (y + 0.5 - 10) / 4.6, d = dx * dx + dy * dy;
    if (d <= 1 && y >= 6) A.pon(l, x, y, dx + dy < -0.3 ? 'PL1' : dx + dy < 0.6 ? 'PL0' : 'N1');
  }
  for (let y = 3; y < 6; y++) for (let x = 6; x < 10; x++) A.pon(l, x, y, x < 8 ? 'PL1' : 'PL0'); // neck
  for (let x = 5; x < 11; x++) A.pon(l, x, 6, 'RC2'); // string
  A.pon(l, 11, 7, 'RC2'); A.pon(l, 12, 8, 'RC1');
  A.contornoExterior(l, 'K');
  return l;
}

// Icons of the things on the shelves (16x16): iron sword, leather armor
Object.assign(A.COLORES, { AC0: '#3e4a5e', AC1: '#7888a0', AC2: '#b8c4d0', AC3: '#f0f4f8', CU0: '#5a361e', CU1: '#985e38', CU2: '#d09868' });
function iconoEspada() {
  const l = A.lienzo(16, 16);
  for (let k = 0; k < 10; k++) { A.pon(l, 4 + k, 11 - k, 'AC3'); A.pon(l, 5 + k, 11 - k, 'AC1'); A.pon(l, 5 + k, 12 - k, 'AC2'); }
  for (let k = -2; k <= 2; k++) A.pon(l, 4 + k, 11 + k, 'GD2'); // guard
  A.pon(l, 2, 13, 'MD2'); A.pon(l, 3, 12, 'MD2'); A.pon(l, 1, 14, 'GD2');
  A.contornoExterior(l, 'K');
  return l;
}
function iconoCota() {
  const l = A.lienzo(16, 16);
  for (let y = 2; y < 15; y++) for (let x = 2; x < 14; x++) {
    const manga = y < 7 && (x < 4 || x > 11);
    const cuerpo = x >= 4 && x <= 11 && !(y < 4 && x > 5 && x < 10);
    if (!manga && !cuerpo) continue;
    A.pon(l, x, y, x < 6 ? 'CU2' : x > 9 ? 'CU0' : (y % 4 === 0 ? 'CU0' : 'CU1'));
  }
  for (let x = 4; x < 12; x++) A.pon(l, x, 10, 'GD2'); // belt
  A.contornoExterior(l, 'K');
  return l;
}

// Stone statue of the temple: a hooded guardian with glowing red eyes. It only moves when you
// don't look at it.
require('./zona_cueva'); // TP* (temple stone)
function estatua(arenisca = false) { // arenisca: sandstone of the ruins (episode 3)
  const T = ['TP1', 'TP2', 'TP3', 'TP4'];
  const partes = [
    { cx: 16, cy: 27, rx: 9, ry: 3, rampa: ['TP0', 'TP1', 'TP2'], forma: 'caja' }, // base
    { cx: 16, cy: 18, rx: 7, ry: 8.5, rampa: T, forma: 'caja' }, // robe
    { cx: 9, cy: 16, rx: 2.4, ry: 5, rampa: T }, // arms
    { cx: 23, cy: 16, rx: 2.4, ry: 5, rampa: T },
    { cx: 16, cy: 8, rx: 6, ry: 6.5, rampa: T }, // hood
  ];
  const detalles = [[13, 9, 'OJ'], [14, 9, 'OJ2'], [18, 9, 'OJ2'], [19, 9, 'OJ'], [14, 11, 'TP0'], [15, 11, 'TP0'], [16, 11, 'TP0'], [17, 11, 'TP0'], [18, 11, 'TP0']];
  for (let y = 14; y < 25; y += 3) detalles.push([16, y, 'TP1'], [12, y + 1, 'TP1']); // cracks and folds
  detalles.push([20, 6, 'TP1'], [21, 7, 'TP1'], [21, 8, 'TP0']);
  const l = A.personaje(32, 32, partes, { detalles, sombra: [16, 30.5, 9, 1.2] });
  if (arenisca) for (let i = 0; i < l.px.length; i++) if (l.px[i] && l.px[i].startsWith('TP')) l.px[i] = 'RU' + l.px[i][2];
  return l;
}

module.exports = { estatua, casa, hostal, tienda, bram, odo, hongo, espora, zarza, interruptor, barrera, moneda, saquito, iconoEspada, iconoCota };
