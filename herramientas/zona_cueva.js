// Draws the cave (512x448 px) in the detailed style, from its plan of 32x28 blocks.
// Rock walls with a vertical front (3/4 depth), dirt floor with pebbles,
// crystals that light up the floor around them, and light coming in from the exit.
//
// Plan letters: '#' wall, ':' floor, 'k' crystal (solid), 'C' exit (light),
//                'N' dark passage further inside, 'a' altar (solid)

const A = require('./arte_bosque');

Object.assign(A.COLORES, {
  CW0: '#1a1420', CW1: '#2e2434', CW2: '#463a4c', CW3: '#625468', CW4: '#82748a',
  CF0: '#1e160f', CF1: '#33261a', CF2: '#4a3825', CF3: '#644c32',
  CR0: '#1e5a78', CR1: '#38a8c8', CR2: '#a0f0ff', LZ0: '#8a7a58', LZ1: '#d8c890',
});
const PALETAS_CUEVA = [['K', 'CW0', 'CW1', 'CW2', 'CW3', 'CW4', 'CF0', 'CF1', 'CF2', 'CF3', 'CR0', 'CR1', 'CR2', 'LZ0', 'LZ1']];

const P = 32, ANCHO = 512, ALTO = 512, ALTO_ZONA = 448;
const FRENTE = 16; // height of the vertical front of the walls, in px
const SUELO = ['CF1', 'CF2', 'CF3'];

function dibujarCueva(plano) {
  const escena = A.lienzo(ANCHO, ALTO);
  const nj = A.ruido(141, 8, P);
  const bloque = (x, y) => {
    const bx = Math.floor(x / 16), by = Math.floor(y / 16);
    if (bx < 0 || by < 0 || bx >= 32 || by >= 28) return '#';
    return plano[by][bx];
  };
  // irregular edges between wall and floor
  const tipos = new Uint8Array(ANCHO * ALTO); // 1 = wall
  for (let y = 0; y < ALTO; y++) for (let x = 0; x < ANCHO; x++) {
    if (y >= ALTO_ZONA) { tipos[y * ANCHO + x] = 1; continue; }
    const jx = Math.round((nj(x, y) - 0.5) * 8), jy = Math.round((nj(x + 13, y + 7) - 0.5) * 8);
    tipos[y * ANCHO + x] = bloque(x + jx, y + jy) === '#' ? 1 : 0;
  }
  const pared = (x, y) => (x < 0 || y < 0 || x >= ANCHO || y >= ALTO ? true : tipos[y * ANCHO + x] === 1);

  const roca = A.texturaCamino(P, ['CW1', 'CW2', 'CW3', 'CW4'], 'CW0', 151, 16, 1);
  const nSuelo = A.ruido(161, 8, P), nFino = A.ruido(162, 4, P), r = A.rng(163), guijarros = new Set();
  for (let k = 0; k < 14; k++) guijarros.add(Math.floor(r() * P) * P + Math.floor(r() * P));
  const vetas = A.ruido(171, 4, P);

  for (let y = 0; y < ALTO; y++) for (let x = 0; x < ANCHO; x++) {
    let c;
    if (pared(x, y)) {
      // is there floor right below? then this pixel is the vertical front of the wall
      let k = 0;
      for (let i = 1; i <= FRENTE; i++) if (!pared(x, y + i)) { k = i; break; }
      if (k) {
        // lit rock face: texture of blocks + vertical veins, darker towards the foot
        const base = A.leer(roca, x, y);
        const v = 0.75 - (FRENTE - k) / (FRENTE * 2.2) + (vetas(x * 3, y) - 0.5) * 0.35;
        c = base === 'CW0' ? 'CW0' : (['CW1', 'CW2', 'CW3', 'CW4'])[Math.max(0, Math.min(3, Math.floor(v * 4)))];
        if (k === FRENTE) c = 'K';
        else if (k === 1) c = 'CW0';
      } else {
        // top of the wall: dark, like a void, with some speckles
        const v = 0.35 + (vetas(x, y) - 0.5) * 0.6;
        c = v > 0.62 ? 'CW1' : v > 0.3 ? 'CW0' : 'K';
        if (!pared(x - 1, y) || !pared(x + 1, y) || !pared(x, y - 1)) c = 'CW2'; // lit edge at the top
      }
    } else {
      const v = 0.45 + (nSuelo(x, y) - 0.5) * 0.7 + (nFino(x, y) - 0.5) * 0.3;
      c = SUELO[Math.max(0, Math.min(2, Math.floor(v * 3 + ((x * 5 + y * 3) % 4) / 8 - 0.2)))];
      if (guijarros.has((y % P) * P + (x % P))) c = 'CF3';
      if (guijarros.has(((y - 1 + P) % P) * P + (x % P))) c = 'CF0';
      // shadow at the foot of the walls (above and on the left)
      if (pared(x, y - 1) || pared(x, y - 2) || pared(x - 1, y)) c = 'CF0';
      else if (pared(x, y - 3) || pared(x, y - 4) || pared(x - 2, y)) c = 'CF1';
    }
    A.pon(escena, x, y, c);
  }

  // light from the exit: bright floor that fades going up
  for (let by = 0; by < 28; by++) for (let bx = 0; bx < 32; bx++) {
    if (plano[by][bx] !== 'C') continue;
    for (let y = by * 16 - 40; y < by * 16 + 16; y++) for (let x = bx * 16 - 6; x < bx * 16 + 22; x++) {
      if (!A.dentro(escena, x, y) || pared(x, y)) continue;
      const fuerza = (y - (by * 16 - 40)) / 56 - Math.abs(x - (bx * 16 + 8)) / 40;
      const umbral = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) * 4 + (x & 3)] / 16;
      if (fuerza > 0.75 + umbral * 0.25) A.pon(escena, x, y, 'LZ1');
      else if (fuerza > 0.35 + umbral * 0.3) A.pon(escena, x, y, 'LZ0');
      else if (fuerza > 0.1 + umbral * 0.3) A.pon(escena, x, y, 'CF3');
    }
  }

  // crystals: they light up the floor around them, then the shiny prisms
  for (let by = 0; by < 28; by++) for (let bx = 0; bx < 32; bx++) {
    if (plano[by][bx] !== 'k') continue;
    const cx = bx * 16 + 8, cy = by * 16 + 12;
    for (let y = cy - 18; y <= cy + 14; y++) for (let x = cx - 20; x <= cx + 20; x++) {
      if (!A.dentro(escena, x, y) || pared(x, y)) continue;
      const d = Math.hypot((x - cx) / 20, (y - cy) / 14);
      const c = escena.px[y * ANCHO + x];
      if (d < 0.55 && (x + y) % 2 === 0) escena.px[y * ANCHO + x] = c === 'CF0' ? 'CF2' : 'CF3';
      else if (d < 1 && (x * 3 + y) % 4 === 0 && c !== 'CF0') escena.px[y * ANCHO + x] = 'CF3';
    }
    A.estampar(escena, cristales(), bx * 16, by * 16 - 4);
  }
  // dark passage towards the inside of the cave: the floor fades into darkness going up
  for (let by = 0; by < 28; by++) for (let bx = 0; bx < 32; bx++) {
    if (plano[by][bx] !== 'N') continue;
    for (let y = by * 16; y < by * 16 + 48; y++) for (let x = bx * 16; x < bx * 16 + 16; x++) {
      if (!A.dentro(escena, x, y) || pared(x, y)) continue;
      const oscuro = 1 - (y - by * 16) / 48, umbral = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) * 4 + (x & 3)] / 16;
      if (oscuro > 0.55 + umbral * 0.3) A.pon(escena, x, y, 'K');
      else if (oscuro > 0.2 + umbral * 0.3) A.pon(escena, x, y, 'CF0');
    }
  }

  // altar of the Amber Light: stone pedestal with a glowing top and golden light on the floor
  const altar = [];
  for (let by = 0; by < 28; by++) for (let bx = 0; bx < 32; bx++) if (plano[by][bx] === 'a') altar.push([bx, by]);
  if (altar.length) {
    const x1 = Math.min(...altar.map((a) => a[0])) * 16, x2 = (Math.max(...altar.map((a) => a[0])) + 1) * 16;
    const y1 = Math.min(...altar.map((a) => a[1])) * 16, y2 = (Math.max(...altar.map((a) => a[1])) + 1) * 16;
    const cx = (x1 + x2) / 2;
    for (let y = y2; y < y2 + 40; y++) for (let x = x1 - 24; x < x2 + 24; x++) { // glow on the floor
      if (!A.dentro(escena, x, y) || pared(x, y)) continue;
      const d = Math.hypot((x - cx) / ((x2 - x1) / 2 + 24), (y - y2) / 40);
      if (d < 0.5 && (x + y) % 2 === 0) A.pon(escena, x, y, 'LZ0');
      else if (d < 1 && (x * 3 + y) % 4 === 0) A.pon(escena, x, y, 'CF3');
    }
    for (let y = y1; y < y2; y++) for (let x = x1; x < x2; x++) {
      const borde = x === x1 || x === x2 - 1 || y === y2 - 1;
      let c = borde ? 'K' : y < y1 + 7 ? (y === y1 + 1 ? 'LZ1' : 'LZ0') : y < y1 + 9 ? 'CW4' : (x - x1) % 8 === 7 ? 'CW1' : x < cx ? 'CW3' : 'CW2';
      if (y === y1 && !borde) c = 'K';
      A.pon(escena, x, y, c);
    }
    for (let y = y2; y < y2 + 3; y++) for (let x = x1 + 4; x < x2 - 4; x++) A.pon(escena, x, y, y === y2 + 2 ? 'K' : 'CW2'); // step
  }
  return { escena, paletas: PALETAS_CUEVA };
}

// Cluster of crystals (16x20)
function cristales() {
  const l = A.lienzo(16, 20);
  for (const [cx, base, alto, ancho] of [[4.5, 19, 10, 2], [8.5, 19, 16, 3], [12, 19, 9, 2]]) {
    for (let y = base - alto; y < base; y++) for (let x = Math.floor(cx - ancho); x <= Math.ceil(cx + ancho); x++) {
      const desde = base - alto + Math.abs(x - cx) * 1.6; // pointed tip
      if (y < desde) continue;
      A.pon(l, x, y, x < cx - 0.6 ? 'CR2' : x < cx + 0.6 ? 'CR1' : 'CR0');
    }
  }
  A.pon(l, 7, 6, 'CR2'); A.pon(l, 7, 7, 'CR2');
  A.contornoExterior(l, 'K');
  return l;
}

module.exports = { dibujarCueva };
