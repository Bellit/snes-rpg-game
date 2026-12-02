// Draws an outdoor zone (512x448 px: forest, village...) in the detailed style,
// from its plan of 32x28 blocks. Textures repeat every 32 px so that the tiles
// get reused and the whole zone fits in video memory.
//
// Plan letters: '.' grass, '*' flowers, '=' path, 'w' water, 'o' rock,
//                'T' tree, 'A' cliff, 'c' cave mouth, 'p' plaza (cobbles),
//                'v' fence, 'H' house (5x5), 'I' inn (8x6), 'S' shop (6x5), 'F' fountain (2x2), '+' covered by an object,
//                'd' wooden jetty over the water

const A = require('./arte_bosque');
const OBJ = require('./objetos_aldea');

const P = 32; // texture period
const ANCHO = 512, ALTO = 512, ALTO_ZONA = 448;
const MEJ = require('./arte_mejoras');
const TAMANO_OBJETO = { H: [5, 5], I: [8, 6], S: [6, 5], F: [2, 2] }; // width, height in blocks

function dibujarExterior(plano) {
  const escena = A.lienzo(ANCHO, ALTO);
  // what's underneath each block covered by an object ('+')
  const debajo = plano.map((fila) => fila.slice());
  for (let by = 0; by < 28; by++) for (let bx = 0; bx < 32; bx++) {
    const ch = plano[by][bx], t = TAMANO_OBJETO[ch];
    if (!t) continue;
    for (let y = by; y < by + t[1]; y++) for (let x = bx; x < bx + t[0]; x++) debajo[y][x] = ch === 'F' ? 'p' : '.';
  }
  const bloque = (x, y) => {
    const bx = Math.floor(x / 16), by = Math.floor(y / 16);
    if (bx < 0 || by < 0 || bx >= 32 || by >= 28) return 'T';
    return debajo[by][bx];
  };
  // irregular edges: shift the point a little with a noise that also repeats
  const nj = A.ruido(41, 8, P);
  const tipo = (x, y) => {
    const jx = Math.round((nj(x, y) - 0.5) * 7), jy = Math.round((nj(x + 11, y + 5) - 0.5) * 7);
    const c = bloque(x + jx, y + jy);
    if (c === '=') return 'camino';
    if (c === 'p') return 'plaza';
    if (c === 'w' || c === 'd') return 'agua'; // the jetty is over the water
    if (c === 'A' || c === 'c') return 'roca';
    return 'hierba';
  };
  const tipos = new Array(ANCHO * ALTO);
  for (let y = 0; y < ALTO; y++) for (let x = 0; x < ANCHO; x++) tipos[y * ANCHO + x] = y < ALTO_ZONA ? tipo(x, y) : 'hierba';
  const T = (x, y) => (x < 0 || y < 0 || x >= ANCHO || y >= ALTO ? 'hierba' : tipos[y * ANCHO + x]);

  const hierba = A.texturaHierba(P), camino = A.texturaCamino(P), agua = A.texturaAgua(P), roca = A.texturaAcantilado(P);
  const adoquin = A.texturaCamino(P, ['R2', 'R3', 'R4'], 'R1', 83, 8, 1);

  // ---- ground
  for (let y = 0; y < ALTO; y++) for (let x = 0; x < ANCHO; x++) {
    const t = T(x, y);
    let c;
    if (t === 'camino' || t === 'plaza') {
      c = A.leer(t === 'camino' ? camino : adoquin, x, y);
      // the grass is "higher": it casts shadow on the edge of the path and the plaza
      let borde = 0;
      for (let k = 1; k <= 3; k++) if (T(x - k, y - k) === 'hierba' || T(x, y - k) === 'hierba') borde++;
      if (borde >= 3) c = t === 'camino' ? 'E0' : 'R0'; else if (borde >= 1) c = A.oscurecer(c);
    } else if (t === 'agua') {
      c = A.leer(agua, x, y);
      if (T(x, y - 1) !== 'agua') c = 'E1'; // shore
      else if (T(x, y - 2) !== 'agua' || T(x, y - 3) !== 'agua') c = 'W0'; // shadow of the shore over the water
      else if (T(x - 1, y) !== 'agua' || T(x + 1, y) !== 'agua' || T(x, y + 1) !== 'agua') c = 'E1';
    } else if (t === 'roca') {
      c = A.leer(roca, x, y);
      if (T(x, y + 1) !== 'roca' || T(x, y + 2) !== 'roca') c = 'R0'; // foot of the cliff
      else if (T(x - 1, y) !== 'roca' || T(x + 1, y) !== 'roca') c = 'K';
      else if (T(x, y - 1) !== 'roca') c = 'G4'; // grass at the top edge
      else if (T(x, y - 2) !== 'roca') c = 'G2';
    } else {
      c = A.leer(hierba, x, y);
      // shadow cast by the cliff onto the grass below
      for (let k = 1; k <= 6; k++) if (T(x, y - k) === 'roca') { c = A.oscurecer(k < 4 ? A.oscurecer(c) : c); break; }
    }
    A.pon(escena, x, y, c);
  }
  // tufts of grass sticking out over the path edge (same pattern every 32 px)
  const r0 = A.rng(9), mata = [];
  for (let i = 0; i < P * P; i++) mata.push(r0() < 0.45 ? 1 + Math.floor(r0() * 3) : 0);
  for (let y = 1; y < ALTO_ZONA; y++) for (let x = 0; x < ANCHO; x++) {
    if (T(x, y) !== 'hierba' || (T(x, y + 1) !== 'camino' && T(x, y + 1) !== 'plaza')) continue;
    const largo = mata[(y % P) * P + (x % P)];
    for (let i = 1; i <= largo; i++) A.pon(escena, x, y + i, i === largo ? 'G4' : 'G2');
  }

  // ---- lily pads on the water (always in the same spots in each block)
  for (let by = 0; by < 28; by++) for (let bx = 0; bx < 32; bx++) {
    if (plano[by][bx] !== 'w' || (bx * 5 + by * 3) % 7 !== 0) continue;
    const cx = bx * 16 + 8, cy = by * 16 + 9;
    for (let y = cy - 3; y <= cy + 3; y++) for (let x = cx - 5; x <= cx + 5; x++) {
      const d = Math.hypot((x - cx) / 5, (y - cy) / 3);
      if (d > 1 || (x > cx && Math.abs(y - cy) < 1)) continue; // notch of the leaf
      A.pon(escena, x, y, d > 0.75 ? 'G1' : x + y < cx + cy - 2 ? 'G4' : 'G3');
    }
    if ((bx + by) % 2) { A.pon(escena, cx - 1, cy - 1, 'Fw'); A.pon(escena, cx, cy - 2, 'Fw'); A.pon(escena, cx + 1, cy - 1, 'Fw'); }
  }

  // ---- wooden jetty ('d') over the water, with planks and shadow
  const esMuelle = (bx, by) => bx >= 0 && by >= 0 && bx < 32 && by < 28 && plano[by][bx] === 'd';
  for (let by = 0; by < 28; by++) for (let bx = 0; bx < 32; bx++) {
    if (!esMuelle(bx, by)) continue;
    for (let y = by * 16; y < by * 16 + 20; y++) for (let x = bx * 16; x < bx * 16 + 18; x++) { // shadow on the water
      const dentro = esMuelle(Math.floor((x - 2) / 16), Math.floor((y - 3) / 16)) && !esMuelle(Math.floor(x / 16), Math.floor(y / 16));
      if (dentro && T(x, y) === 'agua') A.pon(escena, x, y, 'W0');
    }
    for (let y = by * 16; y < by * 16 + 16; y++) for (let x = bx * 16; x < bx * 16 + 16; x++) {
      const yy = y - by * 16, xx = x - bx * 16;
      let col = yy % 4 === 3 ? 'T0' : yy % 4 === 0 ? 'T2' : (x * 7 + yy) % 11 === 0 ? 'T0' : 'T1';
      if ((xx === 0 && !esMuelle(bx - 1, by)) || (xx === 15 && !esMuelle(bx + 1, by))) col = 'K';
      if ((xx === 1 && !esMuelle(bx - 1, by)) || (xx === 14 && !esMuelle(bx + 1, by))) col = 'T0';
      if (yy === 0 && !esMuelle(bx, by - 1) && T(x, y - 1) === 'agua') col = 'K';
      A.pon(escena, x, y, col);
    }
  }

  // ---- cave mouth
  for (let by = 0; by < 28; by++) for (let bx = 0; bx < 32; bx++) {
    if (plano[by][bx] !== 'c') continue;
    const cx = bx * 16 + 8, cy = by * 16 + 18;
    for (let y = cy - 16; y < cy; y++) for (let x = cx - 9; x <= cx + 9; x++) {
      const dx = (x + 0.5 - cx) / 8.5, dy = (y + 0.5 - cy) / 14, d = dx * dx + dy * dy;
      if (d > 1) continue;
      A.pon(escena, x, y, d > 0.8 ? 'R1' : d > 0.6 ? 'R0' : 'K');
    }
  }

  // ---- flowers and rocks
  const flores = [[3, 3], [10, 5], [6, 10], [12, 12], [2, 13]];
  for (let by = 0; by < 28; by++) for (let bx = 0; bx < 32; bx++) {
    const ch = plano[by][bx];
    if (ch === '*') for (const [fx, fy] of flores) A.estampar(escena, A.flor(A.rng(fx * 31 + fy)), bx * 16 + fx - 2, by * 16 + fy - 2);
    if (ch === '.' && (bx * 7 + by * 13) % 9 === 0) A.estampar(escena, A.flor(A.rng(bx + by)), bx * 16 + 6, by * 16 + 6);
  }
  const piedra = A.roca(8, 8, 6.5);
  for (let by = 0; by < 28; by++) for (let bx = 0; bx < 32; bx++) {
    if (plano[by][bx] !== 'o') continue;
    A.sombra(escena, bx * 16 + 10, by * 16 + 14, 9, 3.5);
    A.estampar(escena, piedra, bx * 16 + 8 - Math.floor(piedra.ancho / 2), by * 16 + 9 - Math.floor(piedra.alto / 2));
  }

  // ---- village objects: fences, houses and the fountain (with cast shadow)
  for (let by = 0; by < 28; by++) for (let bx = 0; bx < 32; bx++) {
    const ch = plano[by][bx];
    if (ch === 'v') OBJ.estamparConSombra(escena, OBJ.valla(), bx * 16, by * 16, 2, 2);
    if (ch === 'H') OBJ.estamparConSombra(escena, MEJ.casa(), bx * 16, by * 16, 6, 4);
    if (ch === 'I') OBJ.estamparConSombra(escena, MEJ.hostal(), bx * 16, by * 16, 6, 4);
    if (ch === 'S') OBJ.estamparConSombra(escena, MEJ.tienda(), bx * 16, by * 16, 6, 4);
    if (ch === 'F') OBJ.estamparConSombra(escena, OBJ.fuente(), bx * 16, by * 16, 3, 3);
  }

  // ---- trees: continuous treetops made of circles, with the same texture repeated
  const esArbol = (bx, by) => bx < 0 || by < 0 || bx >= 32 || by >= 28 || plano[by][bx] === 'T';
  const circulos = [];
  for (let by = 0; by < 28; by++) for (let bx = 0; bx < 32; bx++) {
    if (!esArbol(bx, by)) continue;
    const suelto = !esArbol(bx - 1, by) && !esArbol(bx + 1, by) && !esArbol(bx, by - 1) && !esArbol(bx, by + 1);
    circulos.push({ x: bx * 16 + 8, y: by * 16 + (suelto ? 3 : 6), r: suelto ? 13 : 12.5, suelto });
  }
  // extra rows outside the zone so the edge looks like dense woodland
  for (let bx = -1; bx <= 32; bx++) for (const by of [-1, 28]) circulos.push({ x: bx * 16 + 8, y: by * 16 + 6, r: 12.5 });
  for (let by = -1; by <= 28; by++) for (const bx of [-1, 32]) circulos.push({ x: bx * 16 + 8, y: by * 16 + 6, r: 12.5 });

  const copa = new Uint8Array(ANCHO * ALTO);
  for (const c of circulos) for (let y = Math.floor(c.y - c.r); y <= c.y + c.r; y++) for (let x = Math.floor(c.x - c.r); x <= c.x + c.r; x++) {
    if (x < 0 || y < 0 || x >= ANCHO || y >= ALTO) continue;
    const dx = x + 0.5 - c.x, dy = y + 0.5 - c.y;
    if (dx * dx + dy * dy <= c.r * c.r) copa[y * ANCHO + x] = 1;
  }
  for (let y = ALTO_ZONA; y < ALTO; y++) for (let x = 0; x < ANCHO; x++) copa[y * ANCHO + x] = 1;
  const enCopa = (x, y) => (x < 0 || y < 0 || x >= ANCHO || y >= ALTO ? true : copa[y * ANCHO + x] === 1);

  // shadow of the treetops on the ground (shifted down and to the right)
  for (let y = 0; y < ALTO; y++) for (let x = 0; x < ANCHO; x++) {
    if (enCopa(x, y) || !enCopa(x - 3, y - 6)) continue;
    const i = y * ANCHO + x;
    escena.px[i] = A.oscurecer(A.oscurecer(escena.px[i]));
  }
  // trunks of the lone trees
  for (const c of circulos) {
    if (!c.suelto) continue;
    for (let y = c.y + 8; y < c.y + 20; y++) for (let x = c.x - 4; x <= c.x + 4; x++) {
      const ancho = y > c.y + 16 ? 4 + (y - c.y - 16) : 3;
      if (Math.abs(x - c.x) > ancho) continue;
      const v = Math.abs(x - c.x) === ancho ? 'K' : x < c.x - 1 ? 'T2' : x < c.x + 1 ? 'T1' : 'T0';
      A.pon(escena, x, y, v);
    }
  }
  // the treetops
  const texCopa = A.texturaCopa(P), R = A.RAMPA_HOJAS;
  for (let y = 0; y < ALTO; y++) for (let x = 0; x < ANCHO; x++) {
    if (!enCopa(x, y)) continue;
    let c = A.leer(texCopa, x, y), i = R.indexOf(c);
    if (!enCopa(x + 1, y) || !enCopa(x - 1, y) || !enCopa(x, y + 1) || !enCopa(x, y - 1)) c = 'F0';
    else {
      if (!enCopa(x + 3, y + 4) || !enCopa(x + 1, y + 2)) i = Math.max(0, i - 2); // edge in shadow
      else if (!enCopa(x - 3, y - 3)) i = Math.min(R.length - 1, i + 1); // lit edge
      c = R[i];
    }
    A.pon(escena, x, y, c);
  }
  return escena;
}

module.exports = { dibujarExterior };
