// Episode 2 art: frog, shadow owl, Bruno the boatman, Nyra (the Lady of Dusk),
// the Lily-Pad Eel, push block, bridge grille, water drop and icons.

const A = require('./arte_bosque');
require('./aldeanos'); // colors of the villagers (skin, hair, clothes)
require('./arte_episodio1'); // gold (GD*)

Object.assign(A.COLORES, {
  RN0: '#103828', RN1: '#1e5a3a', RN2: '#3a8a4a', RN3: '#7ac060', RNV: '#e8e0b0', // frog
  LC0: '#140c20', LC1: '#2c1c40', LC2: '#4a3060', LC3: '#7a5a90', // owl
  NY0: '#1a1028', NY1: '#2e1c48', NY2: '#4a2e6e', NY3: '#6e4a96', // Nyra's cloak
  AN0: '#0c2a2a', AN1: '#164a42', AN2: '#2a6e5a', AN3: '#4a9a6e', AN4: '#8ac88a', // eel
  TP0: '#141c24', TP1: '#24323e', TP2: '#3a4e5c', TP3: '#5a7280', TP4: '#8aa2ac', // temple stone
  TF0: '#1c2a2c', TF1: '#2e4244', TF2: '#46605e', TF3: '#6a8a84', // temple floor
});

// Frog (side view, looking left). f=0 sitting, f=1 jumping (stretched).
function rana(f) {
  const R = ['RN0', 'RN1', 'RN2', 'RN3'];
  const s = f ? -5 : 0; // when it jumps it rises
  const partes = f
    ? [
        { cx: 22, cy: 22 + s, rx: 6, ry: 2.2, rampa: R }, // back legs stretched out
        { cx: 16, cy: 16 + s, rx: 9, ry: 5.5, rampa: R },
        { cx: 15, cy: 19 + s, rx: 7, ry: 2.5, rampa: ['RNV', 'RNV'], sinJunta: true },
        { cx: 8, cy: 20 + s, rx: 2.5, ry: 3, rampa: R },
        { cx: 9, cy: 11 + s, rx: 3, ry: 3, rampa: R },
      ]
    : [
        { cx: 21, cy: 21, rx: 6, ry: 5, rampa: R }, // folded legs
        { cx: 15, cy: 18, rx: 9, ry: 6, rampa: R },
        { cx: 14, cy: 21.5, rx: 7, ry: 2.5, rampa: ['RNV', 'RNV'], sinJunta: true },
        { cx: 9, cy: 23, rx: 2.5, ry: 2, rampa: R },
        { cx: 10, cy: 12, rx: 3.2, ry: 3.2, rampa: R }, // eyes on top
        { cx: 16, cy: 12, rx: 3, ry: 3, rampa: R },
      ];
  const detalles = [[9, 11 + s, 'OJ2'], [10, 11 + s, 'K'], [15, 11 + (f ? 0 : 0), 'OJ2'], [6, 17 + s, 'RN0'], [7, 17 + s, 'RN0']];
  for (const [x, y] of [[17, 15], [20, 17], [14, 16], [22, 19]]) detalles.push([x, y + s, 'RN3']);
  return A.personaje(32, 32, partes, { detalles, sombra: [16, 29.5, 9, 1.5] });
}

// Shadow owl: dark, with amber eyes. f = wings open / closed.
function lechuza(f) {
  const L = ['LC0', 'LC1', 'LC2', 'LC3'];
  const partes = [
    { cx: 7, cy: f ? 10 : 16, rx: 6, ry: f ? 4 : 6.5, rampa: L }, // wings
    { cx: 25, cy: f ? 10 : 16, rx: 6, ry: f ? 4 : 6.5, rampa: L },
    { cx: 16, cy: 16, rx: 7, ry: 8, rampa: L },
    { cx: 16, cy: 9, rx: 6.5, ry: 5.5, rampa: L },
    { cx: 11.5, cy: 4, rx: 1.6, ry: 2.4, rampa: L, sinJunta: true }, // ear tufts
    { cx: 20.5, cy: 4, rx: 1.6, ry: 2.4, rampa: L, sinJunta: true },
  ];
  const detalles = [[13, 9, 'OJ2'], [14, 9, 'OJ2'], [18, 9, 'OJ2'], [19, 9, 'OJ2'], [13, 10, 'K'], [19, 10, 'K'], [16, 11, 'GD2'], [16, 12, 'GD1']];
  for (let y = 14; y < 22; y += 2) for (let x = 13; x < 20; x += 3) detalles.push([x + (y % 4 ? 1 : 0), y, 'LC3']);
  return A.personaje(32, 32, partes, { detalles, sombra: [16, 30.5, 6, 1.2] });
}

// Bruno the boatman: straw hat, grey beard, blue shirt
function barquero(f = 0) {
  const P = ['PV0', 'PV1', 'PV2'], Z = ['AZ0', 'AZ1', 'AZ2'], Y = ['YE0', 'YE1', 'YE2'];
  const d = f * 0.6;
  const partes = [
    { cx: 13.8, cy: 28.6, rx: 2.2, ry: 1.2, rampa: ['BR0', 'BR1'] },
    { cx: 18.2, cy: 28.6, rx: 2.2, ry: 1.2, rampa: ['BR0', 'BR1'] },
    { cx: 16, cy: 24.5, rx: 5, ry: 3.5, rampa: ['BR0', 'BR1'], forma: 'caja' },
    { cx: 16, cy: 17.5 + d, rx: 6.2, ry: 5, rampa: Z, forma: 'caja' },
    { cx: 9.4, cy: 17.5 + d, rx: 2.2, ry: 4.4, rampa: Z },
    { cx: 22.6, cy: 17.5 + d, rx: 2.2, ry: 4.4, rampa: Z },
    { cx: 9.4, cy: 22 + d, rx: 1.8, ry: 1.6, rampa: P },
    { cx: 22.6, cy: 22 + d, rx: 1.8, ry: 1.6, rampa: P },
    { cx: 16, cy: 9 + d, rx: 5.6, ry: 5.8, rampa: P },
    { cx: 16, cy: 13 + d, rx: 4.6, ry: 3.4, rampa: ['BW0', 'BW1'], recorte: (x, y) => y >= 11 + d }, // beard
    { cx: 16, cy: 5.5 + d, rx: 9.5, ry: 2, rampa: Y }, // brim of the hat
    { cx: 16, cy: 3.5 + d, rx: 5, ry: 3, rampa: Y, forma: 'caja' },
  ];
  const e = Math.round(d);
  const detalles = [[13, 9 + e, 'K'], [18, 9 + e, 'K'], [12, 6 + e, 'BR0'], [20, 6 + e, 'BR0'], [16, 11 + e, 'PV0']];
  for (let x = 11; x <= 21; x++) detalles.push([x, 5 + e, 'BR1']); // band of the hat
  return A.personaje(32, 32, partes, { detalles, sombra: [16, 30.2, 7, 1.6] });
}

// Nyra, the Lady of Dusk: violet cloak with a hood, silver hair and amber eyes
function nyra(f = 0) {
  const N = ['NY0', 'NY1', 'NY2', 'NY3'];
  const vuelo = f ? 1 : 0;
  const partes = [
    { cx: 16, cy: 20, rx: 8 + vuelo, ry: 10, rampa: N, recorte: (x, y) => y < 30 - Math.abs(x - 16) % 3 }, // cloak
    { cx: 16, cy: 9, rx: 6.5, ry: 7, rampa: N }, // hood
    { cx: 16, cy: 10.5, rx: 4.2, ry: 4.6, rampa: ['S0', 'S1', 'S2'], luz: 0.3 }, // face in shadow
  ];
  const detalles = [[14, 10, 'GD3'], [18, 10, 'GD3'], [12, 12, 'BW2'], [12, 13, 'BW1'], [20, 12, 'BW2'], [20, 13, 'BW1'], [12, 14, 'BW1']];
  for (let y = 14; y < 29; y++) detalles.push([16, y, y % 3 ? 'NY0' : 'GD2']); // trim of the cloak
  for (let x = 13; x <= 19; x++) detalles.push([x, 6, 'NY0']);
  return A.personaje(32, 32, partes, { detalles, sombra: [16, 30.5, 8, 1.5] });
}

// Lily-Pad Eel: the head (with a lily pad and a flower on top) and a segment of the body
function anguilaCabeza(abierta) {
  const E = ['AN0', 'AN1', 'AN2', 'AN3', 'AN4'];
  const partes = [
    { cx: 16, cy: 20, rx: 9, ry: 9, rampa: E },
    { cx: 16, cy: 25, rx: 6, ry: abierta ? 4 : 2.5, rampa: abierta ? ['K', 'RC1'] : ['AN3', 'AP1'], sinJunta: true }, // mouth / belly
    { cx: 16, cy: 9, rx: 10, ry: 3.5, rampa: ['AN1', 'V1', 'V2'] }, // the lily pad
  ];
  const detalles = [[10, 17, 'OJ'], [11, 17, 'OJ2'], [21, 17, 'OJ'], [22, 17, 'OJ2'], [10, 18, 'K'], [22, 18, 'K']];
  for (const [x, y] of [[15, 6], [16, 5], [17, 6], [16, 6], [16, 7]]) detalles.push([x, y, x === 16 && y === 6 ? 'AM' : 'Fp']);
  for (let x = 6; x <= 26; x += 4) detalles.push([x, 9, 'AN1']);
  if (abierta) for (const x of [13, 16, 19]) detalles.push([x, 23, 'AP1']); // teeth
  return A.personaje(32, 32, partes, { detalles });
}
function anguilaCuello() {
  const E = ['AN0', 'AN1', 'AN2', 'AN3', 'AN4'];
  const partes = [{ cx: 16, cy: 16, rx: 7, ry: 16, rampa: E, forma: 'caja' }, { cx: 16, cy: 16, rx: 3, ry: 16, rampa: ['AN3', 'AP1'], forma: 'caja', sinJunta: true }];
  const detalles = [];
  for (let y = 2; y < 32; y += 5) for (const x of [10, 22]) detalles.push([x, y, 'AN4']);
  return A.personaje(32, 32, partes, { detalles });
}

// Stone block that can be pushed (16x16 footprint, drawn in a 32x32 cell like the characters)
function bloque() {
  const l = A.lienzo(32, 32);
  for (let y = 8; y < 30; y++) for (let x = 8; x < 24; x++) {
    let c = y < 14 ? (x < 12 ? 'TP4' : 'TP3') : (x - 8) % 8 === 7 || y === 21 ? 'TP1' : x < 12 ? 'TP3' : 'TP2';
    if (y === 14) c = 'TP1';
    A.pon(l, x, y, c);
  }
  for (const [x, y] of [[11, 10], [19, 11], [14, 25], [21, 18]]) A.pon(l, x, y, 'TP1');
  A.contornoExterior(l, 'K');
  return l;
}

// Iron grille on the bridge (32 wide): stone posts and bars
function reja() {
  const l = A.lienzo(32, 32);
  for (let y = 4; y < 32; y++) for (let x = 0; x < 32; x++) {
    let c = null;
    if (x < 4 || x > 27) c = x === 0 || x === 31 ? 'TP1' : x < 4 ? 'TP3' : 'TP2'; // posts
    else if ((x - 4) % 5 === 2) c = 'R3';
    else if ((x - 4) % 5 === 3) c = 'R2';
    else if (y === 8 || y === 9 || y === 24 || y === 25) c = y % 2 ? 'R2' : 'R3';
    if (c) A.pon(l, x, y, c);
  }
  for (let x = 0; x < 32; x++) for (let y = 2; y < 5; y++) A.pon(l, x, y, y === 2 ? 'TP4' : 'TP3');
  A.contornoExterior(l, 'K');
  return l;
}

// Drop of water that the Eel spits (16x16) and ripple on the water where it is hiding
function gota(f) {
  const l = A.lienzo(16, 16);
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    const dx = x - 7.5, dy = y - (f ? 8.5 : 7.5);
    if (dx * dx + dy * dy * (f ? 1.4 : 1) <= 16 && dy + Math.abs(dx) * 0.4 > -6) A.pon(l, x, y, dx + dy < -2 ? 'W' : dx + dy < 1 ? 'W3' : 'W2');
  }
  A.contornoExterior(l, 'W1');
  return l;
}
function onda(f) {
  const l = A.lienzo(16, 16);
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    const d = Math.hypot((x - 7.5) / (f ? 7 : 5), (y - 9.5) / (f ? 3.5 : 2.5));
    if (d > 0.75 && d <= 1) A.pon(l, x, y, y < 9 ? 'W3' : 'W2');
  }
  return l;
}

// Icons (UI palette): Dew Light (blue gem) and root bracelet
function cristalRocio() {
  const l = A.lienzo(16, 16);
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    const u = x - 7.5, v = y - 8;
    if (Math.abs(u) * 1.3 + Math.abs(v) <= 7 && v > -7) A.pon(l, x, y, u < -1.5 ? 'W' : u < 0.5 ? 'W3' : 'W2');
  }
  A.contornoExterior(l, 'K');
  return l;
}
function brazalete() {
  const l = A.lienzo(16, 16);
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    const d = Math.hypot((x - 7.5) / 6, (y - 8) / 4.5);
    if (d <= 1 && d > 0.6) A.pon(l, x, y, y < 7 ? 'PL1' : (x + y) % 3 ? 'PL0' : 'AM');
  }
  A.pon(l, 7, 4, 'AM2'); A.pon(l, 8, 4, 'AM2');
  A.contornoExterior(l, 'K');
  return l;
}

module.exports = { rana, lechuza, barquero, nyra, anguilaCabeza, anguilaCuello, bloque, reja, gota, onda, cristalRocio, brazalete };
