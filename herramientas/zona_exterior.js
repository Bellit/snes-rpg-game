// Draws an outdoor zone (512x448 px: forest, village...) in the childlike style, from its
// plan of 32x28 blocks: flat bright grass with tufts, paths with rounded edges, water with a
// dark shore, chunky cliffs, round treetops and everything outlined in black. The patterns
// repeat every 16 or 32 px so that the tiles get reused and the zone fits in video memory.
//
// Plan letters: '.' grass, '*' flowers, '=' path, 'w' water, 'o' rock,
//                'T' tree, 'A' cliff, 'c' cave mouth, 'p' plaza (cobbles),
//                'v' fence, 'H' house (5x5), 'I' inn (8x6), 'S' shop (6x5), 'F' fountain (2x2),
//                '+' covered by an object, 'd' wooden jetty over the water, 'D' door, 'h' chasm

const A = require('./arte_bosque');
const E = require('./estilo');

const ANCHO = 512, ALTO = 512, ALTO_ZONA = 448;
const TAMANO_OBJETO = { H: [5, 5], I: [8, 6], S: [6, 5], F: [2, 2] }; // width, height in blocks

// Background palettes (each 8x8 tile uses one): ground, trees, cliff, buildings, water
const PALETAS_EXTERIOR = [
  ['xH0', 'xH1', 'xH2', 'xH3', 'xS0', 'xS1', 'xS2', 'xS3', 'K', 'xFr', 'xFy', 'xFb', 'xFl', 'xD1', 'xP1'],
  ['xH0', 'xH1', 'xH2', 'xH3', 'xF0', 'xF1', 'xF2', 'xF3', 'K', 'xM0', 'xM1', 'xM2', 'xS1', 'xS2', 'xFb'],
  ['xH0', 'xH1', 'xH2', 'xH3', 'xR0', 'xR1', 'xR2', 'xR3', 'K', 'xP0', 'xP1', 'xP2', 'xS0', 'xS1', 'xS2'],
  ['K', 'xT0', 'xT1', 'xT2', 'xW0', 'xW1', 'xV0', 'xV1', 'xM0', 'xM1', 'xM2', 'xD1', 'xP1', 'xP2', 'xH1'],
  ['xA0', 'xA1', 'xA2', 'xA3', 'K', 'xH0', 'xH1', 'xH2', 'xH3', 'xF1', 'xF2', 'xFb', 'xM0', 'xM1', 'xM2'],
  ['K', 'xU0', 'xU1', 'xU2', 'xW0', 'xW1', 'xV0', 'xV1', 'xM0', 'xM1', 'xM2', 'xD1', 'xP1', 'xP2', 'xFb'],
  ['K', 'xF0', 'xF1', 'xF2', 'xT0', 'xT1', 'xW0', 'xW1', 'xV0', 'xV1', 'xM0', 'xM1', 'xM2', 'xP1', 'xFb'],
];

function dibujarExterior(plano) {
  const escena = A.lienzo(ANCHO, ALTO);
  // what's underneath each block covered by an object
  const debajo = plano.map((fila) => fila.slice());
  for (let by = 0; by < 28; by++) for (let bx = 0; bx < 32; bx++) {
    const ch = plano[by][bx], t = TAMANO_OBJETO[ch];
    if (!t) continue;
    for (let y = by; y < by + t[1]; y++) for (let x = bx; x < bx + t[0]; x++) debajo[y][x] = ch === 'F' ? 'p' : '.';
  }
  const bloque = (x, y) => {
    const bx = Math.floor(x / 16), by = Math.floor(y / 16);
    if (bx < 0 || by < 0 || bx >= 32 || by >= 28) return 'T';
    const c = debajo[by][bx];
    return c === 'D' ? '.' : c;
  };
  const clase = (c) => (c === '=' ? 'camino' : c === 'p' ? 'plaza' : c === 'w' || c === 'd' ? 'agua' : c === 'A' || c === 'c' ? 'roca' : c === 'h' ? 'hueco' : 'hierba');
  // rounded edges: a point belongs to a kind if most of the samples around it do
  const tipo = (x, y) => {
    const centro = clase(bloque(x, y));
    let iguales = 0;
    for (const [dx, dy] of [[-5, -5], [5, -5], [-5, 5], [5, 5]]) if (clase(bloque(x + dx, y + dy)) === centro) iguales++;
    if (iguales >= 2) return centro;
    return clase(bloque(x - 5, y - 5)) === clase(bloque(x + 5, y + 5)) ? clase(bloque(x - 5, y - 5)) : clase(bloque(x + 5, y - 5));
  };
  const tipos = new Array(ANCHO * ALTO);
  for (let y = 0; y < ALTO; y++) for (let x = 0; x < ANCHO; x++) tipos[y * ANCHO + x] = y < ALTO_ZONA ? tipo(x, y) : 'hierba';
  const T = (x, y) => (x < 0 || y < 0 || x >= ANCHO || y >= ALTO ? 'hierba' : tipos[y * ANCHO + x]);
  const borde = (x, y, t) => T(x - 1, y) !== t || T(x + 1, y) !== t || T(x, y - 1) !== t || T(x, y + 1) !== t;

  // ---- ground
  for (let y = 0; y < ALTO; y++) for (let x = 0; x < ANCHO; x++) {
    const t = T(x, y);
    let c;
    if (t === 'camino') {
      c = borde(x, y, t) ? 'xS0' : (T(x - 2, y) !== t || T(x, y - 2) !== t) ? 'xS1' : 'xS2';
      if (c === 'xS2' && (x % 16 === 5 && y % 16 === 9 || x % 16 === 12 && y % 16 === 3)) c = 'xS0'; // pebbles
      if (c === 'xS2' && (x % 16 === 5 && y % 16 === 8 || x % 16 === 12 && y % 16 === 2)) c = 'xS3';
    } else if (t === 'plaza') { // big flat cobbles
      const bx = (x + (Math.floor(y / 8) % 2) * 4) % 8, by = y % 8;
      c = borde(x, y, t) ? 'xP0' : bx === 7 || by === 7 ? 'xP0' : bx === 0 || by === 0 ? 'xP2' : 'xP1';
    } else if (t === 'agua') {
      c = 'xA1';
      if (borde(x, y, t)) c = 'K';
      else if (T(x, y - 2) !== t || T(x, y - 3) !== t) c = 'xA0'; // shade under the shore
      else if ((y % 16 === 6 && x % 32 >= 4 && x % 32 < 10) || (y % 16 === 13 && x % 32 >= 18 && x % 32 < 26)) c = x % 32 === 4 || x % 32 === 9 || x % 32 === 18 || x % 32 === 25 ? 'xA2' : 'xA3';
    } else if (t === 'hueco') { // chasm: the far wall of rock under the edge, then darkness
      let k = 0;
      for (let i = 1; i <= 10; i++) if (T(x, y - i) !== t) { k = i; break; }
      c = borde(x, y, t) ? 'K' : k && k <= 8 ? ((x + Math.floor((y - k) / 4) * 4) % 12 === 0 || k === 8 ? 'xR0' : k < 4 ? 'xR1' : 'xR0') : (x * 7 + y * 13) % 97 === 0 ? 'xR0' : 'K';
    } else if (t === 'roca') { // chunky blocks of rock, darker towards the bottom
      const fila = Math.floor(y / 12), dx = (x + (fila % 2) * 8) % 16, dy = y % 12;
      c = dy === 11 || dx === 15 ? 'xR0' : dy === 0 || dx === 0 ? 'xR3' : dy < 4 && dx < 6 ? 'xR3' : dy > 7 ? 'xR1' : 'xR2';
      if (T(x, y + 1) !== t) c = 'K'; // foot of the cliff
      else if (T(x - 1, y) !== t || T(x + 1, y) !== t) c = 'K';
      else if (T(x, y - 1) !== t) c = 'K';
      else if (T(x, y - 2) !== t || T(x, y - 3) !== t) c = 'xH2'; // grass on top
    } else { // grass: flat, with little "v" tufts on a loose grid
      c = 'xH1';
      const fila = Math.floor(y / 16), gx = (x + (fila % 2) * 8) % 16, gy = y % 16;
      if ((gy === 7 && (gx === 3 || gx === 5 || gx === 7)) || (gy === 8 && (gx === 4 || gx === 6))) c = 'xH0';
      if (gy === 6 && (gx === 4 || gx === 6)) c = 'xH2';
      if ((x + y * 3) % 61 === 0) c = 'xH3';
      for (let k = 1; k <= 4; k++) if (T(x, y - k) === 'roca') { c = k < 3 ? 'xH0' : (c === 'xH1' ? 'xH0' : c); break; } // shadow of the cliff
    }
    A.pon(escena, x, y, c);
  }

  // ---- lily pads
  for (let by = 0; by < 28; by++) for (let bx = 0; bx < 32; bx++) {
    if (plano[by][bx] !== 'w' || (bx * 5 + by * 3) % 7 !== 0) continue;
    const cx = bx * 16 + 8, cy = by * 16 + 9;
    for (let y = cy - 4; y <= cy + 4; y++) for (let x = cx - 6; x <= cx + 6; x++) {
      const d = Math.hypot((x - cx) / 5, (y - cy) / 3);
      if (d > 1.25 || T(x, y) !== 'agua') continue;
      if (d > 1) { A.pon(escena, x, y, 'K'); continue; }
      if (x > cx && Math.abs(y - cy) < 1) continue; // notch of the leaf
      A.pon(escena, x, y, x + y < cx + cy - 1 ? 'xH3' : 'xH2');
    }
    if ((bx + by) % 2) { A.pon(escena, cx - 2, cy - 1, 'xFb'); A.pon(escena, cx - 1, cy - 2, 'xFb'); A.pon(escena, cx - 2, cy - 2, 'xFy'); }
  }

  // ---- wooden jetty ('d') over the water
  const esMuelle = (bx, by) => bx >= 0 && by >= 0 && bx < 32 && by < 28 && plano[by][bx] === 'd';
  for (let by = 0; by < 28; by++) for (let bx = 0; bx < 32; bx++) {
    if (!esMuelle(bx, by)) continue;
    for (let y = by * 16; y < by * 16 + 16; y++) for (let x = bx * 16; x < bx * 16 + 16; x++) {
      const yy = y - by * 16, xx = x - bx * 16;
      let col = yy % 4 === 3 ? 'xM0' : yy % 4 === 0 ? 'xM2' : 'xM1';
      if ((xx === 0 && !esMuelle(bx - 1, by)) || (xx === 15 && !esMuelle(bx + 1, by))) col = 'K';
      if (yy === 0 && !esMuelle(bx, by - 1) && T(x, y - 1) === 'agua') col = 'K';
      A.pon(escena, x, y, col);
    }
    if (!esMuelle(bx, by + 1)) for (let x = bx * 16; x < bx * 16 + 16; x++) for (let y = by * 16 + 16; y < by * 16 + 19; y++) if (T(x, y) === 'agua') A.pon(escena, x, y, 'xA0');
  }

  // ---- cave mouth: a dark arch in the cliff
  for (let by = 0; by < 28; by++) for (let bx = 0; bx < 32; bx++) {
    if (plano[by][bx] !== 'c') continue;
    const cx = bx * 16 + 8, cy = by * 16 + 16;
    for (let y = cy - 18; y < cy; y++) for (let x = cx - 10; x <= cx + 10; x++) {
      const dx = (x + 0.5 - cx) / 9.5, dy = (y + 0.5 - cy) / 16, d = dx * dx + dy * dy;
      if (d > 1) continue;
      A.pon(escena, x, y, d > 0.78 ? 'K' : d > 0.6 && dy < -0.3 ? 'xR0' : 'K');
    }
  }

  // ---- flowers, rocks and village objects
  for (let by = 0; by < 28; by++) for (let bx = 0; bx < 32; bx++) {
    const ch = plano[by][bx];
    if (ch === '*') for (const [fx, fy, k] of [[2, 2, 0], [9, 4, 1], [5, 9, 2], [11, 11, 3]]) E.estampar(escena, E.flor(k + bx), bx * 16 + fx, by * 16 + fy);
    if (ch === '.' && (bx * 7 + by * 13) % 11 === 0) E.estampar(escena, E.flor(bx + by), bx * 16 + 6, by * 16 + 6);
    if (ch === 'o') E.estamparConSombra(escena, E.roca(), bx * 16, by * 16 + 2, 2, 2);
  }
  for (let by = 0; by < 28; by++) for (let bx = 0; bx < 32; bx++) {
    const ch = plano[by][bx];
    if (ch === 'v') E.estamparConSombra(escena, E.valla(), bx * 16, by * 16, 1, 2);
    if (ch === 'H') E.estamparConSombra(escena, E.casa(), bx * 16, by * 16, 4, 3);
    if (ch === 'I') E.estamparConSombra(escena, E.hostal(), bx * 16, by * 16, 4, 3);
    if (ch === 'S') E.estamparConSombra(escena, E.tienda(), bx * 16, by * 16, 4, 3);
    if (ch === 'F') E.estamparConSombra(escena, E.fuente(), bx * 16, by * 16, 2, 2);
  }

  // ---- trees: round treetops (continuous in the woods), outlined, with a trunk if alone
  const esArbol = (bx, by) => bx < 0 || by < 0 || bx >= 32 || by >= 28 || plano[by][bx] === 'T';
  const circulos = [];
  for (let by = -1; by <= 28; by++) for (let bx = -1; bx <= 32; bx++) {
    if (!esArbol(bx, by)) continue;
    const suelto = bx >= 0 && by >= 0 && bx < 32 && by < 28 && !esArbol(bx - 1, by) && !esArbol(bx + 1, by) && !esArbol(bx, by - 1) && !esArbol(bx, by + 1);
    circulos.push({ x: bx * 16 + 8, y: by * 16 + (suelto ? 2 : 6), r: suelto ? 13 : 12, suelto });
  }
  const copa = new Int16Array(ANCHO * ALTO).fill(-1); // which circle covers each pixel (the lowest one wins)
  circulos.forEach((c, i) => {
    for (let y = Math.floor(c.y - c.r); y <= c.y + c.r; y++) for (let x = Math.floor(c.x - c.r); x <= c.x + c.r; x++) {
      if (x < 0 || y < 0 || x >= ANCHO || y >= ALTO) continue;
      const dx = x + 0.5 - c.x, dy = y + 0.5 - c.y;
      if (dx * dx + dy * dy > c.r * c.r) continue;
      const k = y * ANCHO + x, j = copa[k];
      if (j < 0 || circulos[j].y <= c.y) copa[k] = i;
    }
  });
  for (let y = ALTO_ZONA; y < ALTO; y++) for (let x = 0; x < ANCHO; x++) if (copa[y * ANCHO + x] < 0) copa[y * ANCHO + x] = 0;
  const enCopa = (x, y) => (x < 0 || y < 0 || x >= ANCHO || y >= ALTO ? true : copa[y * ANCHO + x] >= 0);
  // shadow on the ground, trunks of the lone trees
  for (let y = 0; y < ALTO; y++) for (let x = 0; x < ANCHO; x++) {
    if (enCopa(x, y) || !enCopa(x - 2, y - 4)) continue;
    const i = y * ANCHO + x;
    escena.px[i] = E.OSCURO[escena.px[i]] || escena.px[i];
  }
  for (const c of circulos) {
    if (!c.suelto) continue;
    for (let y = c.y + 8; y < c.y + 22; y++) for (let x = c.x - 5; x <= c.x + 5; x++) {
      const ancho = y > c.y + 18 ? 4 + (y - c.y - 18) : 3;
      if (Math.abs(x - c.x) > ancho + 1) continue;
      A.pon(escena, x, y, Math.abs(x - c.x) === ancho + 1 || y === c.y + 21 ? 'K' : x < c.x - 1 ? 'xM2' : x < c.x + 1 ? 'xM1' : 'xM0');
    }
  }
  // the treetops: each circle shaded in bands, a dark line where one overlaps another
  for (let y = 0; y < ALTO; y++) for (let x = 0; x < ANCHO; x++) {
    const i = copa[y * ANCHO + x];
    if (i < 0) continue;
    if (!enCopa(x + 1, y) || !enCopa(x - 1, y) || !enCopa(x, y + 1) || !enCopa(x, y - 1)) { A.pon(escena, x, y, 'K'); continue; }
    const c = circulos[i];
    const debajoOtro = copa[(y + 1) * ANCHO + x] !== i && y + 1 < ALTO && copa[(y + 1) * ANCHO + x] >= 0 && circulos[copa[(y + 1) * ANCHO + x]].y > c.y;
    if (debajoOtro) { A.pon(escena, x, y, 'xF0'); continue; }
    const dx = (x + 0.5 - c.x) / c.r, dy = (y + 0.5 - c.y) / c.r, luz = -dx * 0.55 - dy * 0.75;
    let col = luz > 0.7 ? 'xF3' : luz > 0.1 ? 'xF2' : luz > -0.55 ? 'xF1' : 'xF0';
    // a little clump of leaves in the middle of each treetop
    const lx = x - c.x, ly = y - c.y;
    if (ly === 3 + Math.round(Math.abs(lx + 2) * 0.5) && Math.abs(lx + 2) <= 3) col = 'xF0';
    A.pon(escena, x, y, col);
  }
  return escena;
}

module.exports = { dibujarExterior, PALETAS_EXTERIOR };
