// Draws the cave (512x448 px) in the childlike style (flat tones, thick outlines), from its plan of 32x28 blocks.
// Rock walls with a vertical front (3/4 depth), dirt floor with pebbles,
// crystals that light up the floor around them, and light coming in from the exit.
//
// Plan letters: '#' wall, ':' floor, 'k' crystal (solid), 'C' exit (light),
//                'N' dark passage further inside, 'a' altar (solid), 'w' water (solid),
//                'b' stone bridge, 'P' pressure plate, 'W' / 'E' dark side passage (west / east)

const A = require('./arte_bosque');

Object.assign(A.COLORES, {
  CW0: '#2a1838', CW1: '#4a3068', CW2: '#7050a0', CW3: '#9878c8', CW4: '#c8a8f0', // lilac rock
  CF0: '#5a3a20', CF1: '#8a5c30', CF2: '#b88048', CF3: '#e0b070', // warm earth
  CR0: '#1e5a78', CR1: '#38a8c8', CR2: '#a0f0ff', LZ0: '#8a7a58', LZ1: '#d8c890',
});
const PALETAS_CUEVA = [['K', 'CW0', 'CW1', 'CW2', 'CW3', 'CW4', 'CF0', 'CF1', 'CF2', 'CF3', 'CR0', 'CR1', 'CR2', 'LZ0', 'LZ1']];
Object.assign(A.COLORES, {
  TP0: '#1c3048', TP1: '#2c5078', TP2: '#4878b0', TP3: '#70a8e0', TP4: '#b0d8ff', // temple stone
  TF0: '#305858', TF1: '#488880', TF2: '#68b0a0', TF3: '#a0e0c8', // temple floor
});
// Temple (episode 2): blue stone and water. It's drawn with the cave's names and repainted at the end.
const PALETAS_TEMPLO = [['K', 'TP0', 'TP1', 'TP2', 'TP3', 'TP4', 'TF0', 'TF1', 'TF2', 'TF3', 'W0', 'W1', 'W2', 'W3', 'LZ1']];
// Ruins of the sundial (episode 3): sandstone, drawn like the temple and repainted.
Object.assign(A.COLORES, {
  RU0: '#4a2c10', RU1: '#8a5a28', RU2: '#c08848', RU3: '#e8b870', RU4: '#fff0b0', // walls
  RF0: '#6a4a28', RF1: '#a07848', RF2: '#c8a068', RF3: '#f0d098', // floor
  MU0: '#8a2a14', MU1: '#e0a040', // paint of the murals
});
const PALETAS_RUINAS = [['K', 'RU0', 'RU1', 'RU2', 'RU3', 'RU4', 'RF0', 'RF1', 'RF2', 'RF3', 'MU0', 'MU1', 'W2', 'W3', 'LZ1']];
const COLOR_RUINAS = { CW0: 'RU0', CW1: 'RU1', CW2: 'RU2', CW3: 'RU3', CW4: 'RU4', CF0: 'RF0', CF1: 'RF1', CF2: 'RF2', CF3: 'RF3', LZ0: 'RF3', CR0: 'MU0', CR1: 'MU1', CR2: 'LZ1' };
const COLOR_TEMPLO = { CW0: 'TP0', CW1: 'TP1', CW2: 'TP2', CW3: 'TP3', CW4: 'TP4', CF0: 'TF0', CF1: 'TF1', CF2: 'TF2', CF3: 'TF3', LZ0: 'TF3', CR0: 'W1', CR1: 'W2', CR2: 'W3' };

const P = 32, ANCHO = 512, ALTO = 512, ALTO_ZONA = 448;
const FRENTE = 16; // height of the vertical front of the walls, in px
const SUELO = ['CF1', 'CF2', 'CF3'];

// tema: 'cueva' (rock, irregular edges) or 'templo' (bricks, flagstones, straight walls and water)
function dibujarCueva(plano, tema = 'cueva') {
  const templo = tema !== 'cueva'; // the temple and the ruins have straight walls and flagstones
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
    const jx = templo ? 0 : Math.round((nj(x, y) - 0.5) * 8), jy = templo ? 0 : Math.round((nj(x + 13, y + 7) - 0.5) * 8);
    tipos[y * ANCHO + x] = bloque(x + jx, y + jy) === '#' || bloque(x + jx, y + jy) === 'M' ? 1 : 0;
  }
  const pared = (x, y) => (x < 0 || y < 0 || x >= ANCHO || y >= ALTO ? true : tipos[y * ANCHO + x] === 1);

  const roca = A.texturaCamino(P, ['CW1', 'CW2', 'CW3', 'CW4'], 'CW0', 151, 16, 1);
  const nSuelo = A.ruido(161, 8, P), nFino = A.ruido(162, 4, P), r = A.rng(163), guijarros = new Set();
  for (let k = 0; k < 14; k++) guijarros.add(Math.floor(r() * P) * P + Math.floor(r() * P));
  const vetas = A.ruido(171, 4, P);
  // square temple slabs (16x16) with the edges lit at the top left and the joint dark
  const losas = A.lienzo(P, P), rl = A.rng(181);
  for (let y = 0; y < P; y++) for (let x = 0; x < P; x++) {
    const xx = x % 16, yy = y % 16, par = ((x >> 4) + (y >> 4)) & 1;
    let col = xx === 15 || yy === 15 ? 'CF0' : xx === 0 || yy === 0 ? 'CF3' : par ? 'CF2' : 'CF1';
    if ((xx === 14 && yy > 0) || (yy === 14 && xx > 0)) col = 'CF1';
    A.pon(losas, x, y, col);
  }

  for (let y = 0; y < ALTO; y++) for (let x = 0; x < ANCHO; x++) {
    let c;
    if (pared(x, y)) {
      // is there floor right below? then this pixel is the vertical front of the wall
      let k = 0;
      for (let i = 1; i <= FRENTE; i++) if (!pared(x, y + i)) { k = i; break; }
      if (k) {
        // lit rock face: texture of blocks + vertical veins, darker towards the foot
        // chunky blocks (rock) or bricks (temple, ruins) in flat tones, lit at the top left
        const alto = templo ? 5 : 8, ancho = templo ? 10 : 16;
        const fila = Math.floor((FRENTE - k) / alto), yy = (FRENTE - k) % alto, xx = (x + (fila % 2) * (ancho / 2)) % ancho;
        c = yy === alto - 1 || xx === ancho - 1 ? 'CW1' : yy === 0 || xx === 0 ? 'CW4' : yy < alto / 2 ? 'CW3' : 'CW2';
        if (k === FRENTE || k === 1) c = 'K';
      } else {
        // top of the wall: dark, like a void, with some speckles
        c = (x + y * 2) % 23 === 0 ? 'CW1' : 'CW0';
        if (!pared(x - 1, y) || !pared(x + 1, y) || !pared(x, y - 1)) c = 'K'; // thick outline
        else if (!pared(x - 2, y) || !pared(x + 2, y) || !pared(x, y - 2)) c = 'CW2';
      }
    } else {
      c = 'CF2';
      const gx = (x + (Math.floor(y / 16) % 2) * 8) % 16, gy = y % 16;
      if ((gx === 4 && gy === 6) || (gx === 11 && gy === 12)) c = 'CF1';
      if ((gx === 4 && gy === 5) || (gx === 11 && gy === 11)) c = 'CF3';
      if (templo) c = A.leer(losas, x, y);
      else if (guijarros.has((y % P) * P + (x % P))) c = 'CF3';
      if (!templo && guijarros.has(((y - 1 + P) % P) * P + (x % P))) c = 'CF0';
      // shadow at the foot of the walls (above and on the left)
      if (pared(x - 1, y) || pared(x + 1, y)) c = 'K'; // outline at the sides of the walls
      else if (pared(x, y - 1) || pared(x, y - 2) || pared(x - 2, y)) c = 'CF0';
      else if (pared(x, y - 3) || pared(x, y - 4) || pared(x - 3, y)) c = 'CF1';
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

  // side passages: 'W' fades into darkness to the west, 'E' to the east
  for (let by = 0; by < 28; by++) for (let bx = 0; bx < 32; bx++) {
    const ch = plano[by][bx];
    if (ch !== 'W' && ch !== 'E') continue;
    const x0 = ch === 'W' ? bx * 16 : bx * 16 + 16 - 48;
    for (let y = by * 16; y < by * 16 + 16; y++) for (let x = x0; x < x0 + 48; x++) {
      if (!A.dentro(escena, x, y) || pared(x, y)) continue;
      const oscuro = ch === 'W' ? 1 - (x - x0) / 48 : (x - x0) / 48;
      const umbral = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) * 4 + (x & 3)] / 16;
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
  // water channels, stone bridges and pressure plates (block by block)
  const en = (bx, by, ch) => bx >= 0 && by >= 0 && bx < 32 && by < 28 && plano[by][bx] === ch;
  const agua = A.texturaAgua(P);
  for (let by = 0; by < 28; by++) for (let bx = 0; bx < 32; bx++) {
    const ch = plano[by][bx];
    if (ch !== 'w' && ch !== 'b' && ch !== 'P') continue;
    for (let y = by * 16; y < by * 16 + 16; y++) for (let x = bx * 16; x < bx * 16 + 16; x++) {
      const yy = y - by * 16, xx = x - bx * 16;
      let col;
      if (ch === 'w') {
        col = A.leer(agua, x, y);
        if (!en(bx, by - 1, 'w') && !en(bx, by - 1, 'b') && yy < 3) col = yy === 0 ? 'CW3' : 'CF0'; // stone edge and shadow
        if (en(bx, by - 1, 'b') && yy < 4) col = 'W0'; // shadow of the bridge
      } else if (ch === 'b') {
        col = A.leer(losas, x, y);
        if ((xx < 2 && !en(bx - 1, by, 'b')) || (xx > 13 && !en(bx + 1, by, 'b'))) col = xx === 0 || xx === 15 ? 'K' : 'CW1';
      } else {
        col = A.leer(losas, x, y);
        if (xx >= 2 && xx <= 13 && yy >= 2 && yy <= 13) col = xx === 2 || yy === 2 ? 'CW4' : xx === 13 || yy === 13 ? 'CW1' : (xx >= 6 && xx <= 9 && yy >= 6 && yy <= 9) ? 'LZ1' : 'CW3';
      }
      A.pon(escena, x, y, col);
    }
  }
  // murals ('M'): a painted panel on the wall, above the floor
  for (let by = 0; by < 28; by++) for (let bx = 0; bx < 32; bx++) {
    if (plano[by][bx] !== 'M') continue;
    const x0 = bx * 16, y0 = by * 16;
    for (let y = y0 + 1; y < y0 + 15; y++) for (let x = x0 + 1; x < x0 + 15; x++) {
      const dx = x - x0, dy = y - y0;
      let c = dx === 1 || dx === 14 || dy === 1 || dy === 14 ? 'CW0' : 'CW4';
      const figura = (bx + by) % 2 === 0;
      if (figura) { // a robed figure with a staff (the Guardians)
        if (Math.hypot(dx - 7, dy - 5) < 2) c = 'CR0';
        if (dy >= 7 && dy <= 12 && Math.abs(dx - 7) <= (dy - 5) / 2) c = 'CR0';
        if (dx === 11 && dy >= 3 && dy <= 12) c = 'CR1';
        if (dx === 11 && dy === 3) c = 'CR2';
      } else { // the sun over the mountains
        if (Math.hypot(dx - 7.5, dy - 5.5) < 2.6) c = 'CR1';
        if (dy >= 9 && dy <= 12 && Math.abs(dx - 7.5) <= dy - 8) c = 'CR0';
      }
      A.pon(escena, x, y, c);
    }
  }
  if (tema === 'ruinas') {
    for (let i = 0; i < escena.px.length; i++) { const k = escena.px[i]; if (COLOR_RUINAS[k]) escena.px[i] = COLOR_RUINAS[k]; }
    return { escena, paletas: PALETAS_RUINAS };
  }
  if (templo) {
    for (let i = 0; i < escena.px.length; i++) { const k = escena.px[i]; if (COLOR_TEMPLO[k]) escena.px[i] = COLOR_TEMPLO[k]; }
    return { escena, paletas: PALETAS_TEMPLO };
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
