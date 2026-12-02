// Forest art, "detailed" style: lighting with volume, rich textures and
// characters with outlines. Everything respects the SNES limits (paletas de 15 colores
// + transparente, tiles de 8x8, una paleta por tile).
//
// Exports drawing functions; herramientas/maqueta_bosque.js uses them to build
// a test screen.

// ---------------------------------------------------------------- colors
const COLORES = {
  // grass (shared by every background palette)
  G0: '#1a3418', G1: '#2a4e20', G2: '#3e6a28', G3: '#5a8a32', G4: '#7eaa40', Gh: '#a8c858',
  // earth / path
  E0: '#2a1e16', E1: '#4a3624', E2: '#6a5034', E3: '#8a6c48', E4: '#a8895e', E5: '#c8ac7c',
  // rock
  R0: '#26262a', R1: '#3e3e40', R2: '#5e5c58', R3: '#827e74', R4: '#a8a294',
  // foliage (darks and highlights; the mids are the grass greens)
  F0: '#0c1c10', F1: '#16301a', F5: '#86b83c', F6: '#b4dc5c',
  // trunk
  T0: '#2e1c12', T1: '#4e3220', T2: '#72502e',
  // flowers
  Fw: '#f0ead8', Fp: '#e06a80', Fy: '#f0c848', Fv: '#8a78d8',
  K: '#100c10',
};

// Background palettes: each 8x8 tile uses exactly one
const PALETAS_BG = [
  ['G0', 'G1', 'G2', 'G3', 'G4', 'Gh', 'E0', 'E1', 'E2', 'E3', 'E4', 'E5', 'R2', 'R3', 'R4'], // ground
  ['G0', 'G1', 'G2', 'G3', 'G4', 'Gh', 'F0', 'F1', 'F5', 'F6', 'T0', 'T1', 'T2', 'E1', 'K'], // foliage
  ['G0', 'G1', 'G2', 'G3', 'G4', 'Gh', 'R0', 'R1', 'R2', 'R3', 'R4', 'E0', 'E1', 'E2', 'K'], // rock
  ['G0', 'G1', 'G2', 'G3', 'G4', 'Gh', 'Fw', 'Fp', 'Fy', 'Fv', 'K', 'E1', 'E2', 'E3', 'F1'], // flowers
];

// ---------------------------------------------------------------- utilities
function rng(semilla) {
  let s = semilla >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
const dither = (x, y) => BAYER[(y & 3) * 4 + (x & 3)];
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
// Pick a ramp tone from a value 0..1, with ordered dithering between tones
function tono(rampa, v, x, y, fuerza = 1) {
  const n = rampa.length;
  const f = clamp(v, 0, 0.9999) * n + (dither(x, y) - 0.5) * fuerza;
  return rampa[clamp(Math.floor(f), 0, n - 1)];
}

// Periodic value noise (repeats every 'periodo' pixels)
function ruido(semilla, celda, periodo) {
  const n = Math.round(periodo / celda), r = rng(semilla), red = [];
  for (let i = 0; i < n * n; i++) red.push(r());
  const v = (i, j) => red[(((j % n) + n) % n) * n + (((i % n) + n) % n)];
  const s = (t) => t * t * (3 - 2 * t);
  return (x, y) => {
    const gx = x / celda, gy = y / celda, i = Math.floor(gx), j = Math.floor(gy);
    const fx = s(gx - i), fy = s(gy - j);
    const a = v(i, j) + (v(i + 1, j) - v(i, j)) * fx;
    const b = v(i, j + 1) + (v(i + 1, j + 1) - v(i, j + 1)) * fx;
    return a + (b - a) * fy;
  };
}

// A canvas of color names (null = transparent)
const lienzo = (ancho, alto, color = null) => ({ ancho, alto, px: new Array(ancho * alto).fill(color) });
const leer = (l, x, y) => l.px[(((y % l.alto) + l.alto) % l.alto) * l.ancho + (((x % l.ancho) + l.ancho) % l.ancho)];
const pon = (l, x, y, c) => { x = Math.floor(x); y = Math.floor(y); if (x >= 0 && y >= 0 && x < l.ancho && y < l.alto) l.px[y * l.ancho + x] = c; };
const dentro = (l, x, y) => x >= 0 && y >= 0 && x < l.ancho && y < l.alto;

// Darken a color one or two steps within its ramp (for cast shadows)
const OSCURECER = {
  G1: 'G0', G2: 'G1', G3: 'G1', G4: 'G2', Gh: 'G3', G0: 'G0',
  E1: 'E0', E2: 'E1', E3: 'E1', E4: 'E2', E5: 'E3', E0: 'E0',
  Fw: 'E3', Fp: 'E2', Fy: 'E3', Fv: 'E2', R1: 'R0', R2: 'R1', R3: 'R2', R4: 'R2',
};
const oscurecer = (c) => OSCURECER[c] || c;

// ---------------------------------------------------------------- textures (repeat every 64 px)
const RAMPA_HIERBA = ['G1', 'G2', 'G3'];
function texturaHierba(P = 64) {
  const t = lienzo(P, P), n1 = ruido(11, 16, P), n2 = ruido(12, 8, P), n3 = ruido(13, 4, P);
  for (let y = 0; y < P; y++) for (let x = 0; x < P; x++) {
    const v = 0.5 * n1(x, y) + 0.3 * n2(x, y) + 0.2 * n3(x, y);
    pon(t, x, y, tono(RAMPA_HIERBA, (v - 0.25) * 1.9, x, y, 0.9));
  }
  // blades: light stroke with a dark pixel at the base
  const r = rng(77);
  for (let k = 0; k < Math.round(260 * (P / 64) ** 2); k++) {
    const x = Math.floor(r() * P), y = Math.floor(r() * P), largo = 2 + Math.floor(r() * 3);
    const claro = n1(x, y) > 0.5;
    pon(t, x, (y + 1) % P, 'G0');
    for (let i = 0; i < largo; i++) {
      const yy = (y - i + P) % P, xx = (x + (i === largo - 1 && r() < 0.4 ? (r() < 0.5 ? -1 : 1) : 0) + P) % P;
      pon(t, xx, yy, i === largo - 1 ? (claro && r() < 0.35 ? 'Gh' : 'G4') : 'G3');
    }
  }
  return t;
}

// Cobbled path: rounded stones (Voronoi) lit from the top left
const RAMPA_PIEDRA_CAMINO = ['E1', 'E2', 'E3', 'E4', 'E5'];
function texturaCamino(P = 64, rampa = RAMPA_PIEDRA_CAMINO, grieta = 'E0', semilla = 31, celda = 16, porCelda = 2) {
  const t = lienzo(P, P), r = rng(semilla), puntos = [], n = P / celda;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) for (let k = 0; k < porCelda; k++)
    puntos.push({ x: i * celda + r() * celda, y: j * celda + r() * celda, tinte: r() * 0.25 - 0.1 });
  const ruidoFino = ruido(semilla + 1, 4, P);
  for (let y = 0; y < P; y++) for (let x = 0; x < P; x++) {
    let d1 = 1e9, d2 = 1e9, p1 = null;
    for (const p of puntos) for (const ox of [-P, 0, P]) for (const oy of [-P, 0, P]) {
      const dx = x + 0.5 - (p.x + ox), dy = y + 0.5 - (p.y + oy), d = Math.sqrt(dx * dx + dy * dy);
      if (d < d1) { d2 = d1; d1 = d; p1 = { dx, dy, tinte: p.tinte }; } else if (d < d2) d2 = d;
    }
    const borde = d2 - d1;
    if (borde < 1.3) { pon(t, x, y, grieta); continue; }
    const alto = clamp(borde / (celda * 0.38), 0, 1);
    const luz = (-p1.dx - p1.dy) / (d1 + 0.01);
    let v = 0.25 + alto * 0.45 + luz * 0.18 * (1 - alto * 0.5) + p1.tinte + (ruidoFino(x, y) - 0.5) * 0.15;
    if (borde < 2.4 && p1.dx + p1.dy > 0) v -= 0.3; // shadow on the bottom-right edge of the stone
    pon(t, x, y, tono(rampa, v, x, y, 0.8));
  }
  return t;
}

// ---------------------------------------------------------------- objects on the map
// Bush: lots of shaded little leaves inside a rounded silhouette
const RAMPA_HOJAS = ['F0', 'F1', 'G1', 'G2', 'G3', 'G4', 'F5', 'F6'];
function arbusto(semilla, rx, ry) {
  const ancho = Math.ceil(rx * 2) + 4, alto = Math.ceil(ry * 2) + 4, cx = ancho / 2, cy = alto / 2;
  const l = lienzo(ancho, alto), r = rng(semilla), hojas = [];
  for (let k = 0; k < Math.round(rx * ry * 0.55); k++) {
    const a = r() * Math.PI * 2, d = Math.sqrt(r());
    hojas.push({ x: cx + Math.cos(a) * d * (rx - 2.5), y: cy + Math.sin(a) * d * (ry - 2.5), r: 2.2 + r() * 1.8 });
  }
  hojas.sort((a, b) => a.y - b.y);
  for (const h of hojas) {
    for (let y = Math.floor(h.y - h.r); y <= h.y + h.r; y++) for (let x = Math.floor(h.x - h.r); x <= h.x + h.r; x++) {
      const dx = (x + 0.5 - h.x) / h.r, dy = (y + 0.5 - h.y) / h.r, d = dx * dx + dy * dy;
      if (d > 1 || !dentro(l, x, y)) continue;
      const gx = (x - cx) / rx, gy = (y - cy) / ry;
      const global = 0.5 - gx * 0.3 - gy * 0.4; // the whole bush is lit from the top left
      const local = (-dx - dy) * 0.16 + (1 - d) * 0.12;
      let v = global + local;
      if (d > 0.7) v -= 0.3; // dark edge between leaves
      pon(l, x, y, tono(RAMPA_HOJAS, v, x, y, 0.7));
    }
  }
  contornoExterior(l, 'F0');
  return l;
}

// Tree: a bush crown over a trunk
function arbol(semilla) {
  const copa = arbusto(semilla, 22, 17);
  const ancho = copa.ancho, alto = copa.alto + 16, l = lienzo(ancho, alto), cx = Math.floor(ancho / 2);
  for (let y = copa.alto - 12; y < alto - 1; y++) for (let x = cx - 5; x <= cx + 5; x++) {
    const raiz = y > alto - 5 ? (y - (alto - 5)) : 0;
    if (Math.abs(x - cx) > 4 + raiz) continue;
    const u = (x - (cx - 5)) / 10;
    const v = 0.75 - u * 0.65 + ((x * 7 + Math.floor(y / 3)) % 5 === 0 ? -0.3 : 0);
    pon(l, x, y, tono(['T0', 'T1', 'T2'], v, x, y, 0.6));
  }
  for (let y = 0; y < copa.alto; y++) for (let x = 0; x < ancho; x++) { const c = leer(copa, x, y); if (c) pon(l, x, y, c); }
  contornoExterior(l, 'K');
  return l;
}

// Boulder with moss on top
const RAMPA_ROCA = ['R0', 'R1', 'R2', 'R3', 'R4'];
function roca(semilla, rx, ry) {
  const ancho = Math.ceil(rx * 2) + 2, alto = Math.ceil(ry * 2) + 2, cx = ancho / 2, cy = alto / 2;
  const l = lienzo(ancho, alto), n = ruido(semilla, 4, 64), r = rng(semilla);
  const grietas = [];
  for (let k = 0; k < 3; k++) grietas.push({ x: cx + (r() - 0.5) * rx, y: cy + (r() - 0.5) * ry, a: r() * 3 });
  for (let y = 0; y < alto; y++) for (let x = 0; x < ancho; x++) {
    const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry, d = dx * dx + dy * dy + (n(x, y) - 0.5) * 0.25;
    if (d > 1) continue;
    const nz = Math.sqrt(1 - Math.min(d, 1));
    let v = 0.35 - dx * 0.3 - dy * 0.35 + nz * 0.35 + (n(x * 2, y * 2) - 0.5) * 0.2;
    let c = tono(RAMPA_ROCA, v, x, y, 0.8);
    if (dy < -0.25 && n(x + 20, y) > 0.55) c = n(x, y + 9) > 0.6 ? 'G4' : 'G2'; // moss
    pon(l, x, y, c);
  }
  for (const g of grietas) {
    let x = g.x, y = g.y;
    for (let i = 0; i < 6; i++) { if (leer(l, Math.floor(x), Math.floor(y))) pon(l, Math.floor(x), Math.floor(y), 'R0'); x += Math.cos(g.a); y += Math.sin(g.a) * 0.7 + 0.4; }
  }
  contornoExterior(l, 'K');
  return l;
}

// Small cluster of flowers
function flor(r) {
  const colores = ['Fp', 'Fy', 'Fw', 'Fv'], c = colores[Math.floor(r() * colores.length)];
  const l = lienzo(5, 5);
  for (const [x, y] of [[2, 1], [1, 2], [3, 2], [2, 3]]) pon(l, x, y, c);
  pon(l, 2, 2, c === 'Fy' ? 'E2' : 'Fy');
  pon(l, 2, 4, 'G0');
  return l;
}

// Draws a 1 px outline around the visible pixels
function contornoExterior(l, color) {
  const borde = [];
  for (let y = 0; y < l.alto; y++) for (let x = 0; x < l.ancho; x++) {
    if (leer(l, x, y)) continue;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const xx = x + dx, yy = y + dy;
      if (dentro(l, xx, yy) && l.px[yy * l.ancho + xx]) { borde.push([x, y]); break; }
    }
  }
  for (const [x, y] of borde) pon(l, x, y, color);
}

// Stamps an object onto the scene; also returns its silhouette for shadows
function estampar(escena, obj, x0, y0) {
  for (let y = 0; y < obj.alto; y++) for (let x = 0; x < obj.ancho; x++) {
    const c = obj.px[y * obj.ancho + x];
    if (c) pon(escena, x0 + x, y0 + y, c);
  }
}
// Soft cast shadow (ellipse) darkening what is underneath
function sombra(escena, cx, cy, rx, ry) {
  for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
    const dx = (x - cx) / rx, dy = (y - cy) / ry, d = dx * dx + dy * dy;
    if (d > 1 || !dentro(escena, x, y)) continue;
    let c = escena.px[y * escena.ancho + x];
    c = oscurecer(c);
    if (d < 0.55) c = oscurecer(c);
    escena.px[y * escena.ancho + x] = c;
  }
}

// ---------------------------------------------------------------- characters
// Each body part is an ellipse or a rounded rectangle with its own color ramp,
// lit from the top left. Then an outline is added and the joints between parts are darkened.
function personaje(ancho, alto, partes, opciones = {}) {
  const l = lienzo(ancho, alto), parte = new Array(ancho * alto).fill(-1);
  partes.forEach((p, z) => {
    const x1 = Math.floor(p.cx - p.rx - 1), x2 = Math.ceil(p.cx + p.rx + 1);
    const y1 = Math.floor(p.cy - p.ry - 1), y2 = Math.ceil(p.cy + p.ry + 1);
    for (let y = y1; y <= y2; y++) for (let x = x1; x <= x2; x++) {
      if (!dentro(l, x, y)) continue;
      if (p.recorte && !p.recorte(x, y)) continue;
      const dx = (x + 0.5 - p.cx) / p.rx, dy = (y + 0.5 - p.cy) / p.ry;
      const d = p.forma === 'caja' ? Math.pow(Math.abs(dx), 4) + Math.pow(Math.abs(dy), 4) : dx * dx + dy * dy;
      if (d > 1) continue;
      const nz = Math.sqrt(1 - Math.min(d, 1));
      const v = (p.luz ?? 0.5) - dx * 0.32 - dy * 0.28 + nz * 0.25;
      l.px[y * ancho + x] = tono(p.rampa, v, x, y, opciones.dither ?? 0.5);
      parte[y * ancho + x] = z;
    }
  });
  // joints: a part behind another gets its darkest tone at the border
  const copia = l.px.slice();
  for (let y = 0; y < alto; y++) for (let x = 0; x < ancho; x++) {
    const z = parte[y * ancho + x];
    if (z < 0 || partes[z].sinJunta) continue;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const xx = x + dx, yy = y + dy;
      if (!dentro(l, xx, yy)) continue;
      const z2 = parte[yy * ancho + xx];
      if (z2 > z && partes[z2].rampa !== partes[z].rampa && !partes[z2].sinJunta) { copia[y * ancho + x] = partes[z].rampa[0]; break; }
    }
  }
  l.px = copia;
  for (const [x, y, c] of opciones.detalles || []) pon(l, x, y, c);
  contornoExterior(l, 'K');
  if (opciones.sombra) { // shadow on the floor (dark, under the feet)
    const [cx, cy, rx, ry] = opciones.sombra;
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
      const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry;
      if (dx * dx + dy * dy <= 1 && dentro(l, x, y) && !leer(l, x, y)) pon(l, x, y, 'K');
    }
  }
  return l;
}

// Hero palette (15 colors): hair/leather, skin, cloth, green, gold, white
const HEROE = {
  pelo: ['H0', 'H1', 'H2', 'H3'], piel: ['S0', 'S1', 'S2'], tela: ['C0', 'C1', 'C2'],
  verde: ['V0', 'V1', 'V2'], cuero: ['H0', 'H1', 'H2'],
};
Object.assign(COLORES, {
  H0: '#3a1e14', H1: '#6a3a20', H2: '#9a5a30', H3: '#c88848',
  S0: '#9a5038', S1: '#d08060', S2: '#f4b890', S3: '#ffe0c0',
  C0: '#8a7a68', C1: '#cabca0', C2: '#f4ecd4',
  V0: '#2a5a2a', V1: '#4a8a34', V2: '#86c04c',
  Y: '#f0c848', W: '#ffffff',
});

// dir: 'abajo' | 'arriba' | 'lado' (looking right). paso: -1, 0, 1 (walking)
function heroe(dir, paso = 0, ataque = false) {
  const P = HEROE, partes = [];
  const golpe = ataque === true, preparar = ataque === 'preparar';
  // the sword arm: stretched out in the blow, raised in the wind-up
  const brazo = golpe ? (dir === 'arriba' ? -3.5 : 3.5) : preparar ? (dir === 'arriba' ? 2.5 : -3.5) : 0;
  const pi = paso, pd = -paso; // left/right leg forward
  if (dir === 'abajo' || dir === 'arriba') {
    partes.push({ cx: 13.5, cy: 23.5 + pi * 0.5, rx: 2.6, ry: 4, rampa: P.verde, forma: 'caja' });
    partes.push({ cx: 18.5, cy: 23.5 + pd * 0.5, rx: 2.6, ry: 4, rampa: P.verde, forma: 'caja' });
    partes.push({ cx: 13.2, cy: 27.6 + Math.max(pi, 0), rx: 3, ry: 1.9, rampa: P.cuero, forma: 'caja' });
    partes.push({ cx: 18.8, cy: 27.6 + Math.max(pd, 0), rx: 3, ry: 1.9, rampa: P.cuero, forma: 'caja' });
    partes.push({ cx: 16, cy: 17.5, rx: 6.2, ry: 5.2, rampa: P.tela, forma: 'caja' }); // tunic
    partes.push({ cx: 11.6, cy: 17, rx: 2.2, ry: 4.6, rampa: P.cuero, forma: 'caja' }); // vest L
    partes.push({ cx: 20.4, cy: 17, rx: 2.2, ry: 4.6, rampa: P.cuero, forma: 'caja' }); // vest R
    partes.push({ cx: 16, cy: 21.6, rx: 6.3, ry: 1.1, rampa: P.cuero, forma: 'caja', sinJunta: true }); // belt
    partes.push({ cx: 8.6, cy: 17.5 - pi * 0.6, rx: 2.1, ry: 4.4, rampa: P.tela }); // arms
    partes.push({ cx: 23.4, cy: 17.5 - pd * 0.6 + brazo, rx: 2.1, ry: 4.4, rampa: P.tela });
    partes.push({ cx: 8.6, cy: 22 - pi * 0.6, rx: 1.8, ry: 1.7, rampa: P.piel }); // hands
    partes.push({ cx: 23.4, cy: (dir === 'arriba' && golpe ? 12 : 22 + brazo) - pd * 0.6, rx: 1.8, ry: 1.7, rampa: P.piel });
    partes.push({ cx: 16, cy: 8.2, rx: 6.4, ry: 6.3, rampa: P.piel }); // head
    if (dir === 'abajo') {
      // hair: cap + spikes + side locks
      partes.push({ cx: 16, cy: 5.4, rx: 7.8, ry: 5.4, rampa: P.pelo, luz: 0.3, recorte: (x, y) => y <= 6 || x < 10 || x > 21 });
      for (const [cx, cy, rx, ry] of [[11.6, 7.4, 1.5, 1.8], [14.4, 7.8, 1.4, 1.6], [17.6, 7.6, 1.4, 1.7], [20.4, 7.2, 1.5, 1.8], [20.5, 0.9, 1.6, 1.6]]) partes.push({ cx, cy, rx, ry, rampa: P.pelo, luz: 0.3, sinJunta: true });
      partes.push({ cx: 9.4, cy: 8.5, rx: 1.6, ry: 3.4, rampa: P.pelo, luz: 0.3, sinJunta: true });
      partes.push({ cx: 22.6, cy: 8.5, rx: 1.6, ry: 3.4, rampa: P.pelo, luz: 0.3, sinJunta: true });
      partes.push({ cx: 16, cy: 4.4, rx: 7.4, ry: 0.9, rampa: P.verde, forma: 'caja', sinJunta: true }); // headband
    } else {
      partes.push({ cx: 16, cy: 7.4, rx: 7.4, ry: 6.8, rampa: P.pelo, luz: 0.3 });
      for (const [cx, cy] of [[20.5, 1.2], [13, 12.6], [16.5, 13], [19.6, 12.4]]) partes.push({ cx, cy, rx: 1.7, ry: 1.9, rampa: P.pelo, luz: 0.3, sinJunta: true });
      partes.push({ cx: 16, cy: 4.4, rx: 7.6, ry: 0.9, rampa: P.verde, forma: 'caja', sinJunta: true });
    }
  } else { // side, looking right
    partes.push({ cx: 14 - paso * 2, cy: 23.8, rx: 2.4, ry: 4, rampa: P.verde, forma: 'caja' });
    partes.push({ cx: 18 + paso * 2, cy: 23.8, rx: 2.4, ry: 4, rampa: P.verde, forma: 'caja' });
    partes.push({ cx: 14.6 - paso * 2, cy: 27.8, rx: 3, ry: 1.8, rampa: P.cuero, forma: 'caja' });
    partes.push({ cx: 18.6 + paso * 2, cy: 27.8, rx: 3, ry: 1.8, rampa: P.cuero, forma: 'caja' });
    partes.push({ cx: 16, cy: 17.5, rx: 4.6, ry: 5.2, rampa: P.tela, forma: 'caja' });
    partes.push({ cx: 13, cy: 17, rx: 2.2, ry: 4.6, rampa: P.cuero, forma: 'caja' });
    partes.push({ cx: 16, cy: 21.6, rx: 4.7, ry: 1.1, rampa: P.cuero, forma: 'caja', sinJunta: true });
    if (golpe) {
      partes.push({ cx: 20.5, cy: 16.6, rx: 4.4, ry: 1.9, rampa: P.tela }); // arm stretched forward
      partes.push({ cx: 25.2, cy: 16.6, rx: 1.8, ry: 1.7, rampa: P.piel });
    } else if (preparar) {
      partes.push({ cx: 13.2, cy: 14.2, rx: 2, ry: 3.8, rampa: P.tela }); // arm raised behind the head
      partes.push({ cx: 12.4, cy: 10.4, rx: 1.8, ry: 1.7, rampa: P.piel });
    } else {
      partes.push({ cx: 16.5 + paso * 1.5, cy: 17.6, rx: 2, ry: 4.4, rampa: P.tela }); // arm
      partes.push({ cx: 16.8 + paso * 2, cy: 22, rx: 1.8, ry: 1.7, rampa: P.piel });
    }
    partes.push({ cx: 16.6, cy: 8.2, rx: 6, ry: 6.3, rampa: P.piel });
    partes.push({ cx: 14.6, cy: 6.6, rx: 6.6, ry: 5.6, rampa: P.pelo, luz: 0.3, recorte: (x, y) => y <= 6 || x < 15 });
    for (const [cx, cy] of [[9.4, 4], [8.6, 7.6], [9.6, 10.8], [19.4, 7.4], [17, 1.1]]) partes.push({ cx, cy, rx: 1.7, ry: 2, rampa: P.pelo, luz: 0.3, sinJunta: true });
    partes.push({ cx: 16, cy: 4.4, rx: 6.8, ry: 0.9, rampa: P.verde, forma: 'caja', sinJunta: true });
  }
  const detalles = [];
  if (dir === 'abajo') detalles.push([13, 9, 'K'], [13, 10, 'K'], [14, 9, 'W'], [18, 9, 'K'], [18, 10, 'K'], [19, 9, 'W'], [15, 12, 'S0'], [16, 12, 'S0'], [15, 21, 'H3'], [16, 21, 'H3']);
  if (dir === 'lado') detalles.push([20, 9, 'K'], [20, 10, 'K'], [21, 9, 'W'], [22, 11, 'S0'], [20, 12, 'S0']);
  return personaje(32, 32, partes, { detalles, sombra: [16, 30.2, 7, 1.6] });
}

// Moss beetle: forest enemy (side view)
Object.assign(COLORES, {
  M0: '#0c2018', M1: '#163a26', M2: '#245a30', M3: '#3e8040', M4: '#a8e070',
  B0: '#2a1c16', B1: '#4e3626', B2: '#7a5838', OJ: '#e84a30', OJ2: '#ffc070',
});
function escarabajo(fase = 0) {
  const caparazon = ['M0', 'M1', 'M2', 'M3', 'M4'], vientre = ['B0', 'B1', 'B2'];
  const partes = [
    { cx: 17, cy: 19.5, rx: 10, ry: 2.4, rampa: vientre, forma: 'caja' },
    { cx: 7.2, cy: 17.4, rx: 4.6, ry: 4, rampa: vientre },
    { cx: 17.5, cy: 14.5 - fase * 0.5, rx: 11, ry: 7.4, rampa: caparazon, luz: 0.22, recorte: (x, y) => y < 19 },
  ];
  const detalles = [[5, 16, 'OJ'], [5, 15, 'OJ2'], [3, 19, 'B2'], [2, 20, 'B2'], [3, 20, 'B0'], [4, 13, 'B1'], [3, 12, 'B2'], [2, 11, 'B2'], [2, 10, 'B1']];
  // shine on the shell
  for (const [x, y] of [[12, 9], [13, 9], [14, 9], [11, 10], [12, 10], [15, 8]]) detalles.push([x, y, 'M4']);
  // moss and shell seams
  const r = rng(5);
  for (let k = 0; k < 16; k++) { const x = 17 + Math.floor(r() * 10), y = 9 + Math.floor(r() * 5); detalles.push([x, y, r() < 0.4 ? 'M3' : 'M2']); }
  for (let y = 9; y < 19; y++) detalles.push([18 + Math.floor((y - 9) / 4), y, 'M0']);
  // legs (alternate when walking)
  for (const [x, des] of [[10, 0], [16, 1], [22, 0]]) {
    const d = (fase + des) % 2 ? 1 : -1;
    detalles.push([x, 21, 'B0'], [x + d, 22, 'B0'], [x + d, 23, 'B1']);
  }
  return personaje(32, 26, partes, { detalles, sombra: [17, 24.4, 11, 1.6] });
}

// ---------------------------------------------------------------- forest extras
Object.assign(COLORES, { W0: '#18305a', W1: '#284e86', W2: '#3c72aa', W3: '#78aed8' });
PALETAS_BG.push(['G0', 'G1', 'G2', 'G3', 'G4', 'Gh', 'W0', 'W1', 'W2', 'W3', 'E0', 'E1', 'E2', 'Fw', 'K']); // water

// Treetop texture that repeats every P px (to fill continuous woodland)
function texturaCopa(P = 32) {
  const t = lienzo(P, P, 'G1'), r = rng(57), hojas = [];
  for (let k = 0; k < Math.round(P * P * 0.11); k++) hojas.push({ x: r() * P, y: r() * P, r: 2.2 + r() * 1.8 });
  hojas.sort((a, b) => a.y - b.y);
  for (const h of hojas) for (let y = Math.floor(h.y - h.r); y <= h.y + h.r; y++) for (let x = Math.floor(h.x - h.r); x <= h.x + h.r; x++) {
    const dx = (x + 0.5 - h.x) / h.r, dy = (y + 0.5 - h.y) / h.r, d = dx * dx + dy * dy;
    if (d > 1) continue;
    let v = 0.5 + (-dx - dy) * 0.18 + (1 - d) * 0.12;
    if (d > 0.7) v -= 0.3;
    pon(t, ((x % P) + P) % P, ((y % P) + P) % P, tono(RAMPA_HOJAS, v, x, y, 0.7));
  }
  return t;
}
// Water with ripples that repeats every P px
function texturaAgua(P = 32) {
  const t = lienzo(P, P), n = ruido(61, 8, P), r = rng(62);
  for (let y = 0; y < P; y++) for (let x = 0; x < P; x++) pon(t, x, y, tono(['W0', 'W1', 'W2'], 0.35 + (n(x, y) - 0.5) * 0.9, x, y, 0.8));
  for (let k = 0; k < P / 4; k++) {
    const x = Math.floor(r() * P), y = Math.floor(r() * P), largo = 2 + Math.floor(r() * 4);
    for (let i = 0; i < largo; i++) pon(t, (x + i) % P, y, i === 0 || i === largo - 1 ? 'W2' : 'W3');
  }
  return t;
}
const RAMPA_ROCA_ACANTILADO = ['R0', 'R1', 'R2', 'R3', 'R4'];
const texturaAcantilado = (P = 32) => texturaCamino(P, RAMPA_ROCA_ACANTILADO, 'R0', 71, 16, 1);

// ---------- 16x16 sprites: sword, hearts and sparkle
const ESPADA_PAL = ['C0', 'C1', 'C2', 'W', 'H1', 'H2', 'H3', 'K'];
function espada(dir) { // dir: 'abajo' | 'arriba' | 'lado' (pointing right)
  const l = lienzo(16, 16);
  // pointing down: hilt at the top, blade towards the bottom
  for (let y = 0; y < 3; y++) { pon(l, 7, y, 'H1'); pon(l, 8, y, 'H2'); }
  for (let x = 4; x < 12; x++) { pon(l, x, 3, x < 8 ? 'H3' : 'H2'); pon(l, x, 4, 'H1'); }
  for (let y = 5; y < 14; y++) { pon(l, 7, y, 'W'); pon(l, 8, y, y < 9 ? 'C2' : 'C1'); }
  pon(l, 7, 14, 'C1'); pon(l, 8, 14, 'C0'); pon(l, 7, 15, 'C0');
  contornoExterior(l, 'K');
  if (dir === 'abajo') return l;
  const g = lienzo(16, 16);
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    const c = dir === 'arriba' ? leer(l, x, 15 - y) : leer(l, y, x);
    if (c) pon(g, x, y, c);
  }
  return g;
}
Object.assign(COLORES, { RC0: '#5a0c1c', RC1: '#a01c30', RC2: '#e0384c', RC3: '#ff98a0', N0: '#2a1820', N1: '#4a3038', AM: '#f8d850', AM2: '#fff8d8' });
const UI_PAL = ['K', 'RC0', 'RC1', 'RC2', 'RC3', 'N0', 'N1', 'AM', 'AM2', 'W', 'W2', 'W3'];
function corazon(lleno) { // lleno: 2 = full, 1 = half, 0 = empty
  const l = lienzo(16, 16);
  for (let y = 2; y < 14; y++) for (let x = 1; x < 15; x++) {
    const px = x + 0.5, py = y + 0.5;
    const lobulo = (cx) => (px - cx) ** 2 + (py - 6) ** 2 <= 3.4 * 3.4;
    const punta = py >= 6 && Math.abs(px - 8) <= (13.6 - py) * 1.02;
    if (!lobulo(4.9) && !lobulo(11.1) && !punta) continue;
    const fx = (px - 8) / 6.4, fy = (py - 8) / 6;
    const rojo = lleno === 2 || (lleno === 1 && x < 8);
    const v = 0.6 - fx * 0.25 - fy * 0.35;
    pon(l, x, y, rojo ? tono(['RC0', 'RC1', 'RC2', 'RC3'], v, x, y, 0.5) : tono(['N0', 'N1'], v, x, y, 0.5));
  }
  if (lleno) { pon(l, 4, 5, 'W'); pon(l, 5, 5, 'RC3'); }
  contornoExterior(l, 'K');
  return l;
}
function destello() {
  const l = lienzo(16, 16);
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2, largo = k % 2 ? 4 : 7;
    for (let i = 2; i <= largo; i++) pon(l, Math.round(7.5 + Math.cos(a) * i), Math.round(7.5 + Math.sin(a) * i), i > largo - 2 ? 'AM' : 'AM2');
  }
  pon(l, 7, 7, 'W'); pon(l, 8, 7, 'W'); pon(l, 7, 8, 'W'); pon(l, 8, 8, 'W');
  return l;
}

// ---------------------------------------------------------------- attacks and movement
// Sword at 8 angles (16x16): 0 right, 1 down-right, 2 down, 3 down-left, 4 left,
// 5 up-left, 6 up, 7 up-right. The hilt points to the center (towards the hero).
function espadaAngulo(a) {
  const l = lienzo(16, 16), ang = (a * Math.PI) / 4, dx = Math.cos(ang), dy = Math.sin(ang);
  const cx = 7.5, cy = 7.5;
  for (let t = -6.5; t <= 6.5; t += 0.25) {
    const x = cx + dx * t, y = cy + dy * t;
    if (t < -3.6) pon(l, x, y, t < -6 ? 'H3' : 'H1'); // pommel and grip
    else if (t < -2.6) for (let k = -3; k <= 3; k += 0.5) pon(l, x - dy * k, y + dx * k, k < 0 ? 'H3' : 'H2'); // guard
    else { pon(l, x, y, t > 4.5 ? 'C2' : 'W'); pon(l, x - dy * 0.9, y + dx * 0.9, t > 4.5 ? 'C0' : 'C1'); } // blade
  }
  contornoExterior(l, 'K');
  return l;
}
// Trail of the swing (32x32): bright arc around the hero, towards where it faces
function tajo(dir) { // 'abajo' | 'arriba' | 'lado' (right)
  const l = lienzo(32, 32), f = dir === 'abajo' ? [0, 1] : dir === 'arriba' ? [0, -1] : [1, 0];
  const ox = 16 - f[0] * 12, oy = 16 - f[1] * 12, angF = Math.atan2(f[1], f[0]);
  for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
    const dx = x + 0.5 - ox, dy = y + 0.5 - oy, r = Math.hypot(dx, dy);
    let d = Math.abs(Math.atan2(dy, dx) - angF); if (d > Math.PI) d = 2 * Math.PI - d;
    if (r < 12 || r > 19 || d > 1.25) continue;
    const ancho = 19 - 12 * (d / 1.25) * 0.4; // the arc gets thinner at the ends
    if (r > ancho) continue;
    if (d > 0.9 && (x + y) % 2) continue; // fades out at the ends
    pon(l, x, y, r > ancho - 2 ? 'W' : r > 14 ? 'AM2' : 'AM');
  }
  return l;
}
Object.assign(COLORES, { PL0: '#a89878', PL1: '#e0d4b4' });
UI_PAL.push('PL0', 'PL1');
// Puff of dust when running (2 sizes)
function polvo(grande) {
  const l = lienzo(16, 16), r = grande ? 3.2 : 2;
  for (const [cx, cy] of grande ? [[6, 10], [10, 9], [8, 7]] : [[7, 10], [10, 10]]) {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
      if (d <= r) pon(l, x, y, d < r * 0.5 && y < cy ? 'PL1' : (x + y) % 2 && !grande ? 'PL0' : 'PL1');
    }
  }
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) if (leer(l, x, y) && !leer(l, x, y + 1) && y > 8) pon(l, x, y, 'PL0');
  return l;
}
// Glint of the charged attack (4-point star, 2 sizes)
function brillo(grande) {
  const l = lienzo(16, 16), n = grande ? 5 : 3;
  for (let i = -n; i <= n; i++) { pon(l, 7 + i, 7, Math.abs(i) < 2 ? 'W' : 'AM2'); pon(l, 7, 7 + i, Math.abs(i) < 2 ? 'W' : 'AM2'); }
  if (grande) for (const [x, y] of [[6, 6], [8, 6], [6, 8], [8, 8]]) pon(l, x, y, 'AM');
  return l;
}

module.exports = {
  espadaAngulo, tajo, polvo, brillo,
  texturaCopa, texturaAgua, texturaAcantilado, espada, corazon, destello, ESPADA_PAL, UI_PAL, RAMPA_HOJAS, contornoExterior,
  COLORES, PALETAS_BG, rng, ruido, lienzo, leer, pon, dentro,
  texturaHierba, texturaCamino, arbusto, arbol, roca, flor, estampar, sombra, oscurecer,
  heroe, escarabajo, personaje,
};
