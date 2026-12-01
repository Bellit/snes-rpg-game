// Forest test screen (256x224) with the new style, following the SNES rules.
// Uso: node herramientas/maqueta_bosque.js
// Salida: graficos/maqueta_bosque.png (x3) and graficos/maqueta_sprites.png (x4)

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const A = require('./arte_bosque');

const RAIZ = path.join(__dirname, '..');
const ANCHO = 256, ALTO = 224;

// ---------------------------------------------------------------- PNG
function guardarPNG(ruta, ancho, alto, rgb, escala) {
  const W = ancho * escala, H = alto * escala, raw = Buffer.alloc((W * 3 + 1) * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const o = (Math.floor(y / escala) * ancho + Math.floor(x / escala)) * 3;
    raw[y * (W * 3 + 1) + 1 + x * 3] = rgb[o];
    raw[y * (W * 3 + 1) + 2 + x * 3] = rgb[o + 1];
    raw[y * (W * 3 + 1) + 3 + x * 3] = rgb[o + 2];
  }
  const tabla = []; for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; tabla[n] = c >>> 0; }
  const crc = (b) => { let c = 0xffffffff; for (const x of b) c = tabla[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  const trozo = (tipo, datos) => { const l = Buffer.alloc(4); l.writeUInt32BE(datos.length); const td = Buffer.concat([Buffer.from(tipo), datos]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]); };
  const ih = Buffer.alloc(13); ih.writeUInt32BE(W, 0); ih.writeUInt32BE(H, 4); ih[8] = 8; ih[9] = 2;
  fs.writeFileSync(ruta, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), trozo('IHDR', ih), trozo('IDAT', zlib.deflateSync(raw)), trozo('IEND', Buffer.alloc(0))]));
}
// The SNES only has 5 bits per channel: round the colors the same way
const aRGB = (nombre) => {
  const h = A.COLORES[nombre];
  return [1, 3, 5].map((i) => { const v = parseInt(h.slice(i, i + 2), 16) >> 3; return (v << 3) | (v >> 2); });
};

// ---------------------------------------------------------------- scene
const escena = A.lienzo(ANCHO, ALTO);
const hierba = A.texturaHierba(), camino = A.texturaCamino();
const nCamino = A.ruido(41, 16, 256), nFino = A.ruido(42, 4, 256);

// Path: a curve coming up from the bottom with a branch to the right
function esCamino(x, y) {
  const j = (nCamino(x, y) - 0.5) * 10 + (nFino(x, y) - 0.5) * 3;
  const cx = 118 + Math.sin(y / 46) * 34;
  if (Math.abs(x + j - cx) < 19) return true;
  if (y + j > 62 && y + j < 92 && x > cx) return true;
  return false;
}
const mascara = [];
for (let y = 0; y < ALTO; y++) for (let x = 0; x < ANCHO; x++) mascara.push(esCamino(x, y));
const enCamino = (x, y) => x >= 0 && y >= 0 && x < ANCHO && y < ALTO && mascara[y * ANCHO + x];

for (let y = 0; y < ALTO; y++) for (let x = 0; x < ANCHO; x++) {
  if (!enCamino(x, y)) { A.pon(escena, x, y, A.leer(hierba, x, y)); continue; }
  let c = A.leer(camino, x, y);
  // shadow from the grass onto the path (the grass is "higher")
  let grass = 0;
  for (let k = 1; k <= 3; k++) if (!enCamino(x - k, y - k) || !enCamino(x, y - k)) grass++;
  if (grass >= 2) c = 'E0'; else if (grass === 1) c = A.oscurecer(c);
  A.pon(escena, x, y, c);
}
// tufts of grass sticking out over the path edge
const r = A.rng(9);
for (let y = 1; y < ALTO; y++) for (let x = 0; x < ANCHO; x++) {
  if (enCamino(x, y) || !enCamino(x, y + 1) || r() < 0.55) continue;
  const largo = 1 + Math.floor(r() * 3);
  for (let i = 1; i <= largo; i++) A.pon(escena, x, y + i, i === largo ? 'G4' : 'G2');
}

// Flowers on the grass
for (let k = 0; k < 40; k++) {
  const x = Math.floor(r() * (ANCHO - 6)), y = Math.floor(r() * (ALTO - 6));
  let libre = true;
  for (let dy = -2; dy < 8; dy++) for (let dx = -2; dx < 8; dx++) if (enCamino(x + dx, y + dy)) libre = false;
  if (libre) A.estampar(escena, A.flor(r), x, y);
}

// Objects: cast shadow first, then the object (sorted from back to front)
const objetos = [
  { o: A.arbusto(3, 26, 19), x: -6, y: 8 },
  { o: A.arbusto(4, 18, 14), x: 40, y: 2 },
  { o: A.arbol(5), x: 176, y: 98 },
  { o: A.arbusto(6, 22, 16), x: 196, y: -8 },
  { o: A.arbusto(7, 16, 12), x: 158, y: 10 },
  { o: A.roca(8, 11, 8), x: 70, y: 176 },
  { o: A.roca(9, 8, 6), x: 168, y: 196 },
  { o: A.arbusto(10, 20, 15), x: 2, y: 128 },
  { o: A.arbusto(11, 15, 11), x: 220, y: 186 },
].sort((a, b) => a.y + a.o.alto - (b.y + b.o.alto));
for (const { o, x, y } of objetos) A.sombra(escena, x + o.ancho * 0.58, y + o.alto - 3, o.ancho * 0.48, o.alto * 0.22);
for (const { o, x, y } of objetos) A.estampar(escena, o, x, y);

// ---------------------------------------------------------------- SNES rules for the background
// Each 8x8 tile picks the palette that covers all its colors; if none
// covers them, the missing ones are replaced by the closest in the best palette.
const dist = (a, b) => { const p = aRGB(a), q = aRGB(b); return (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2; };
let tilesCorregidos = 0;
const unicos = new Set();
for (let ty = 0; ty < ALTO / 8; ty++) for (let tx = 0; tx < ANCHO / 8; tx++) {
  const colores = new Set();
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) colores.add(escena.px[(ty * 8 + y) * ANCHO + tx * 8 + x]);
  let mejor = 0, cubiertos = -1;
  A.PALETAS_BG.forEach((pal, i) => { const n = [...colores].filter((c) => pal.includes(c)).length; if (n > cubiertos) { cubiertos = n; mejor = i; } });
  const pal = A.PALETAS_BG[mejor];
  if (cubiertos < colores.size) tilesCorregidos++;
  let firma = mejor + ':';
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
    const i = (ty * 8 + y) * ANCHO + tx * 8 + x;
    let c = escena.px[i];
    if (!pal.includes(c)) { c = pal.reduce((m, p) => (dist(p, c) < dist(m, c) ? p : m), pal[0]); escena.px[i] = c; }
    firma += pal.indexOf(c).toString(16);
  }
  unicos.add(firma);
}

// ---------------------------------------------------------------- sprites
const sprites = [
  { s: A.heroe('abajo'), x: 108, y: 112 },
  { s: A.escarabajo(0), x: 150, y: 150 },
  { s: A.escarabajo(1), x: 60, y: 92 },
];
const usadosSprite = (spr) => new Set(spr.px.filter(Boolean));
const coloresHeroe = new Set([...usadosSprite(A.heroe('abajo')), ...usadosSprite(A.heroe('arriba')), ...usadosSprite(A.heroe('lado', 1))]);
const coloresEscarabajo = new Set([...usadosSprite(A.escarabajo(0)), ...usadosSprite(A.escarabajo(1))]);

const rgb = Buffer.alloc(ANCHO * ALTO * 3);
for (let i = 0; i < ANCHO * ALTO; i++) rgb.set(aRGB(escena.px[i]), i * 3);
for (const { s, x, y } of sprites) for (let yy = 0; yy < s.alto; yy++) for (let xx = 0; xx < s.ancho; xx++) {
  const c = s.px[yy * s.ancho + xx];
  if (c && x + xx >= 0 && x + xx < ANCHO && y + yy < ALTO) rgb.set(aRGB(c), ((y + yy) * ANCHO + x + xx) * 3);
}
guardarPNG(path.join(RAIZ, 'graficos', 'maqueta_bosque.png'), ANCHO, ALTO, rgb, 3);

// Sprite sheet: the hero in 3 directions and walking, and the beetle
const hoja = [A.heroe('abajo', 0), A.heroe('abajo', 1), A.heroe('abajo', -1), A.heroe('arriba', 0), A.heroe('lado', 0), A.heroe('lado', 1), A.heroe('lado', -1), A.escarabajo(0), A.escarabajo(1)];
const HW = hoja.length * 34, HH = 34, rgbHoja = Buffer.alloc(HW * HH * 3);
for (let i = 0; i < HW * HH; i++) rgbHoja.set(aRGB('G2'), i * 3);
hoja.forEach((s, n) => { for (let y = 0; y < s.alto; y++) for (let x = 0; x < s.ancho; x++) { const c = s.px[y * s.ancho + x]; if (c) rgbHoja.set(aRGB(c), ((y + 1) * HW + n * 34 + x + 1) * 3); } });
guardarPNG(path.join(RAIZ, 'graficos', 'maqueta_sprites.png'), HW, HH, rgbHoja, 4);

console.log(`Fondo: ${unicos.size} tiles únicos de 8x8 en una pantalla (límite por capa: 1024)`);
console.log(`Tiles que mezclaban paletas y se han ajustado: ${tilesCorregidos} de ${(ANCHO / 8) * (ALTO / 8)}`);
console.log(`Colores del héroe: ${coloresHeroe.size} (máx. 15) · escarabajo: ${coloresEscarabajo.size} (máx. 15)`);
