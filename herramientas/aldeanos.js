// Villagers of Brezal (32x32, front view). Two frames each: still and "breathing".
// Each one has its own sprite palette (max 15 colors).

const A = require('./arte_bosque');

Object.assign(A.COLORES, {
  // elder
  PV0: '#8a4c38', PV1: '#c08468', PV2: '#e8b896', // older skin
  TU0: '#3a2418', TU1: '#5e3c26', TU2: '#86603c', // brown robe
  BW0: '#8a8a94', BW1: '#c8c8d0', BW2: '#f4f4f8', // white beard
  SG0: '#a89060', ST0: '#4a2e18', ST1: '#7a5430', // rope belt and staff
  // Marta
  VD0: '#1e3c28', VD1: '#2e6a3c', VD2: '#4e9a54', // green dress
  AP0: '#b8b4a8', AP1: '#f0ece0', // apron and blouse
  HR0: '#4a1a10', HR1: '#7e3018', HR2: '#b4562c', // auburn hair
  RB: '#e88878', // cheeks
  // Pip
  AZ0: '#1c2c5a', AZ1: '#30509a', AZ2: '#5a84d0', // blue shirt
  YE0: '#8a6420', YE1: '#c89a38', YE2: '#f0d070', // fair hair
  BR0: '#3e2a1a', BR1: '#6a4a2c', // shorts and shoes
});

const PIEL = ['S0', 'S1', 'S2'];

// Moves the upper body down a little in the "breathing" frame
const respirar = (partes, f) => partes.map((p) => (p.fijo ? p : { ...p, cy: p.cy + f * 0.6 }));

function anciano(f = 0) {
  const T = ['TU0', 'TU1', 'TU2'], B = ['BW0', 'BW1', 'BW2'], P = ['PV0', 'PV1', 'PV2'];
  const partes = respirar([
    { cx: 13.6, cy: 28.6, rx: 2.2, ry: 1.3, rampa: ['ST0', 'ST1'], fijo: true },
    { cx: 18.4, cy: 28.6, rx: 2.2, ry: 1.3, rampa: ['ST0', 'ST1'], fijo: true },
    { cx: 16, cy: 20.5, rx: 6.6, ry: 8, rampa: T, forma: 'caja' }, // robe down to the feet
    { cx: 16, cy: 18.6, rx: 6.7, ry: 0.8, rampa: ['ST1', 'SG0'], forma: 'caja', sinJunta: true }, // rope
    { cx: 9.2, cy: 17, rx: 2.4, ry: 4.8, rampa: T }, // sleeves
    { cx: 22.8, cy: 17, rx: 2.4, ry: 4.8, rampa: T },
    { cx: 9.2, cy: 21.6, rx: 1.8, ry: 1.6, rampa: P },
    { cx: 22.8, cy: 21.6, rx: 1.8, ry: 1.6, rampa: P },
    { cx: 16, cy: 8, rx: 5.8, ry: 6.1, rampa: P }, // head (bald)
    { cx: 10.6, cy: 8.4, rx: 1.6, ry: 2.6, rampa: B, sinJunta: true }, // white hair on the sides
    { cx: 21.4, cy: 8.4, rx: 1.6, ry: 2.6, rampa: B, sinJunta: true },
    { cx: 16, cy: 13.4, rx: 5, ry: 4.6, rampa: B, recorte: (x, y) => y >= 10 }, // beard
  ], f);
  const d = f ? 1 : 0;
  const detalles = [
    [13, 8 + d, 'BW2'], [14, 8 + d, 'BW2'], [18, 8 + d, 'BW2'], [19, 8 + d, 'BW2'], // eyebrows
    [13, 9 + d, 'K'], [18, 9 + d, 'K'], [15, 11 + d, 'PV0'], [16, 11 + d, 'PV0'], // eyes and nose
    [14, 4 + d, 'PV2'], [15, 4 + d, 'PV2'], // shine on the bald head
  ];
  for (let y = 5; y < 30; y++) detalles.push([25, y, y < 7 ? 'ST1' : 'ST0'], [26, y, 'ST1']); // staff
  detalles.push([24, 5, 'ST1'], [25, 4, 'ST1'], [26, 4, 'ST0']);
  return A.personaje(32, 32, partes, { detalles, sombra: [16, 30.2, 7.5, 1.6] });
}

function marta(f = 0) {
  const V = ['VD0', 'VD1', 'VD2'], H = ['HR0', 'HR1', 'HR2'];
  const partes = respirar([
    { cx: 13.8, cy: 28.6, rx: 2, ry: 1.2, rampa: ['BR0', 'BR1'], fijo: true },
    { cx: 18.2, cy: 28.6, rx: 2, ry: 1.2, rampa: ['BR0', 'BR1'], fijo: true },
    { cx: 16, cy: 22.4, rx: 6.8, ry: 6.4, rampa: V, forma: 'caja' }, // skirt
    { cx: 16, cy: 15.6, rx: 4.4, ry: 3.2, rampa: V, forma: 'caja' }, // bodice
    { cx: 16, cy: 22.6, rx: 3.6, ry: 5.4, rampa: ['AP0', 'AP1'], forma: 'caja', sinJunta: true }, // apron
    { cx: 10, cy: 16.6, rx: 2, ry: 4, rampa: ['AP0', 'AP1'] }, // sleeves
    { cx: 22, cy: 16.6, rx: 2, ry: 4, rampa: ['AP0', 'AP1'] },
    { cx: 10, cy: 20.8, rx: 1.7, ry: 1.6, rampa: PIEL },
    { cx: 22, cy: 20.8, rx: 1.7, ry: 1.6, rampa: PIEL },
    { cx: 16, cy: 8.4, rx: 5.6, ry: 6, rampa: PIEL }, // head
    { cx: 16, cy: 6, rx: 6.4, ry: 4.8, rampa: H, luz: 0.35, recorte: (x, y) => y <= 6 || x < 11 || x > 20 }, // hair
    { cx: 16, cy: 1.6, rx: 3, ry: 2.2, rampa: H, luz: 0.35, sinJunta: true }, // bun
    { cx: 10.4, cy: 10, rx: 1.5, ry: 3, rampa: H, luz: 0.35, sinJunta: true },
    { cx: 21.6, cy: 10, rx: 1.5, ry: 3, rampa: H, luz: 0.35, sinJunta: true },
  ], f);
  const d = f ? 1 : 0;
  const detalles = [[13, 9 + d, 'K'], [13, 10 + d, 'K'], [18, 9 + d, 'K'], [18, 10 + d, 'K'], [12, 11 + d, 'RB'], [19, 11 + d, 'RB'], [15, 12 + d, 'S0'], [16, 12 + d, 'S0']];
  return A.personaje(32, 32, partes, { detalles, sombra: [16, 30.2, 7.5, 1.6] });
}

function pip(f = 0) {
  const Z = ['AZ0', 'AZ1', 'AZ2'], Y = ['YE0', 'YE1', 'YE2'];
  const partes = respirar([
    { cx: 14, cy: 28.6, rx: 2, ry: 1.2, rampa: ['BR0', 'BR1'], fijo: true },
    { cx: 18, cy: 28.6, rx: 2, ry: 1.2, rampa: ['BR0', 'BR1'], fijo: true },
    { cx: 14.2, cy: 25.6, rx: 1.6, ry: 2.4, rampa: PIEL, fijo: true }, // legs
    { cx: 17.8, cy: 25.6, rx: 1.6, ry: 2.4, rampa: PIEL, fijo: true },
    { cx: 16, cy: 22.6, rx: 4.4, ry: 1.8, rampa: ['BR0', 'BR1'], forma: 'caja' }, // shorts
    { cx: 16, cy: 18.6, rx: 4.6, ry: 3.6, rampa: Z, forma: 'caja' }, // shirt
    { cx: 11, cy: 18.6, rx: 1.8, ry: 3.2, rampa: Z },
    { cx: 21, cy: 18.6, rx: 1.8, ry: 3.2, rampa: Z },
    { cx: 11, cy: 22, rx: 1.5, ry: 1.4, rampa: PIEL },
    { cx: 21, cy: 22, rx: 1.5, ry: 1.4, rampa: PIEL },
    { cx: 16, cy: 11, rx: 5.6, ry: 5.6, rampa: PIEL }, // head (big: he's a kid)
    { cx: 16, cy: 8.6, rx: 6.4, ry: 4.4, rampa: Y, luz: 0.4, recorte: (x, y) => y <= 9 || x < 11 || x > 20 },
    ...[[11, 5], [14.5, 3.8], [18, 4], [21.4, 6]].map(([cx, cy]) => ({ cx, cy, rx: 1.7, ry: 1.9, rampa: Y, luz: 0.4, sinJunta: true })),
  ], f);
  const d = f ? 1 : 0;
  const detalles = [[13, 12 + d, 'K'], [13, 13 + d, 'K'], [18, 12 + d, 'K'], [18, 13 + d, 'K'], [14, 12 + d, 'BW2'], [19, 12 + d, 'BW2'], [15, 15 + d, 'S0'], [16, 15 + d, 'S0'], [17, 14 + d, 'S0']];
  return A.personaje(32, 32, partes, { detalles, sombra: [16, 30.2, 6, 1.5] });
}

module.exports = { anciano, marta, pip };
