// Converts images (canvases of color names) to SNES formats:
//   - 4bpp tiles (.pic), 64x64 maps in 32x32 pages (.map) and BGR555 palettes (.pal)
//   - sprite sheets 128 px wide (16 tiles per row, like in VRAM)

// SNES color: 5 bits per channel, BGR order
function bgr555(hex) {
  const r = parseInt(hex.slice(1, 3), 16) >> 3, g = parseInt(hex.slice(3, 5), 16) >> 3, b = parseInt(hex.slice(5, 7), 16) >> 3;
  return r | (g << 5) | (b << 10);
}
// The color as it ends up on screen (for the previews)
function rgbSNES(hex) {
  return [1, 3, 5].map((i) => { const v = parseInt(hex.slice(i, i + 2), 16) >> 3; return (v << 3) | (v >> 2); });
}

// 8x8 tile, 4 bitplanes: rows of planes 0-1, then rows of planes 2-3
function tile4bpp(indices) {
  const b = Buffer.alloc(32);
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
    const v = indices[y * 8 + x], bit = 7 - x;
    if (v & 1) b[y * 2] |= 1 << bit;
    if (v & 2) b[y * 2 + 1] |= 1 << bit;
    if (v & 4) b[16 + y * 2] |= 1 << bit;
    if (v & 8) b[16 + y * 2 + 1] |= 1 << bit;
  }
  return b;
}

function paletaBuffer(paletas, colores, colorFondo) {
  const b = Buffer.alloc(paletas.length * 32);
  paletas.forEach((pal, p) => {
    if (pal.length > 15) throw new Error(`Paleta ${p} tiene ${pal.length} colores (máximo 15)`);
    b.writeUInt16LE(p === 0 && colorFondo ? bgr555(colores[colorFondo]) : 0, p * 32);
    pal.forEach((nombre, i) => {
      if (!colores[nombre]) throw new Error(`Color desconocido: ${nombre}`);
      b.writeUInt16LE(bgr555(colores[nombre]), p * 32 + (i + 1) * 2);
    });
  });
  return b;
}

function distancia(colores, a, b) {
  const p = rgbSNES(colores[a]), q = rgbSNES(colores[b]);
  return (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2;
}

// Background: canvas 512x512 (or smaller, multiple of 8) -> tiles + 64x64 map + palettes.
// Each 8x8 tile uses the palette that covers the most of its colors; missing colors
// are replaced by the closest one. Repeated tiles (also mirrored) are stored only once.
// paletaBase: first BG palette the zone uses (the ones before it stay for other layers)
function convertirFondo(lienzo, colores, paletas, colorFondo, paletaBase = 0) {
  if (paletaBase + paletas.length > 8) throw new Error(`Demasiadas paletas de fondo: ${paletas.length} a partir de la ${paletaBase}`);
  const { ancho, alto, px } = lienzo;
  const tiles = [], indicePorFirma = new Map(), mapa = Buffer.alloc(64 * 64 * 2);
  let corregidos = 0;
  for (let ty = 0; ty < alto / 8; ty++) for (let tx = 0; tx < ancho / 8; tx++) {
    const colores8 = [];
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) colores8.push(px[(ty * 8 + y) * ancho + tx * 8 + x]);
    const distintos = [...new Set(colores8)];
    let mejor = 0, cubiertos = -1;
    paletas.forEach((pal, i) => { const n = distintos.filter((c) => pal.includes(c)).length; if (n > cubiertos) { cubiertos = n; mejor = i; } });
    const pal = paletas[mejor];
    if (cubiertos < distintos.length) corregidos++;
    const indices = colores8.map((c) => {
      let i = pal.indexOf(c);
      if (i < 0) i = pal.reduce((m, p, k) => (distancia(colores, p, c) < distancia(colores, pal[m], c) ? k : m), 0);
      return i + 1;
    });
    // look for the same tile, also mirrored horizontally / vertically
    const variantes = [[0, 0], [1, 0], [0, 1], [1, 1]];
    let encontrado = null;
    for (const [hf, vf] of variantes) {
      const v = [];
      for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) v.push(indices[(vf ? 7 - y : y) * 8 + (hf ? 7 - x : x)]);
      const firma = v.join(',');
      if (indicePorFirma.has(firma)) { encontrado = [indicePorFirma.get(firma), hf, vf]; break; }
    }
    if (!encontrado) {
      indicePorFirma.set(indices.join(','), tiles.length);
      encontrado = [tiles.length, 0, 0];
      tiles.push(tile4bpp(indices));
    }
    const [n, hf, vf] = encontrado;
    if (n > 1023) throw new Error(`Demasiados tiles en el fondo (más de 1024)`);
    const entrada = n | ((mejor + paletaBase) << 10) | (hf << 14) | (vf << 15);
    const pagina = (ty >= 32 ? 2 : 0) + (tx >= 32 ? 1 : 0);
    mapa.writeUInt16LE(entrada, (pagina * 1024 + (ty % 32) * 32 + (tx % 32)) * 2);
  }
  return { pic: Buffer.concat(tiles), map: mapa, pal: paletaBuffer(paletas, colores, colorFondo), numTiles: tiles.length, corregidos };
}

// Sprites: sheet 128 px wide. 'regiones' says which palette each zone of the sheet uses.
function convertirSprites(lienzo, colores, paletas, regiones) {
  const { ancho, alto, px } = lienzo;
  if (ancho !== 128) throw new Error('La hoja de sprites debe medir 128 px de ancho');
  const paletaDe = (x, y) => {
    const r = regiones.find((r) => x >= r.x && y >= r.y && x < r.x + r.ancho && y < r.y + r.alto);
    return r ? r.paleta : 0;
  };
  const tiles = [];
  for (let ty = 0; ty < alto / 8; ty++) for (let tx = 0; tx < 16; tx++) {
    const indices = [];
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
      const X = tx * 8 + x, Y = ty * 8 + y, c = px[Y * ancho + X];
      if (!c) { indices.push(0); continue; }
      const pal = paletas[paletaDe(X, Y)];
      let i = pal.indexOf(c);
      if (i < 0) throw new Error(`El color ${c} (${X}, ${Y}) no está en la paleta de sprites ${paletaDe(X, Y)}`);
      indices.push(i + 1);
    }
    tiles.push(tile4bpp(indices));
  }
  return { pic: Buffer.concat(tiles), pal: paletaBuffer(paletas, colores, null), numTiles: tiles.length };
}

// Preview: saves a region of the canvas as a PNG, with the colors the SNES would show
function guardarPNG(ruta, lienzo, colores, x0, y0, ancho, alto, escala = 1, colorFondo = null) {
  const fs = require('fs'), zlib = require('zlib');
  const W = ancho * escala, H = alto * escala, raw = Buffer.alloc((W * 3 + 1) * H);
  const fondo = colorFondo ? rgbSNES(colores[colorFondo]) : [0, 0, 0];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const c = lienzo.px[(y0 + Math.floor(y / escala)) * lienzo.ancho + x0 + Math.floor(x / escala)];
    const rgb = c ? rgbSNES(colores[c]) : fondo;
    raw.set(rgb, y * (W * 3 + 1) + 1 + x * 3);
  }
  const tabla = []; for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; tabla[n] = c >>> 0; }
  const crc = (b) => { let c = 0xffffffff; for (const x of b) c = tabla[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  const trozo = (tipo, datos) => { const l = Buffer.alloc(4); l.writeUInt32BE(datos.length); const td = Buffer.concat([Buffer.from(tipo), datos]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]); };
  const ih = Buffer.alloc(13); ih.writeUInt32BE(W, 0); ih.writeUInt32BE(H, 4); ih[8] = 8; ih[9] = 2;
  fs.writeFileSync(ruta, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), trozo('IHDR', ih), trozo('IDAT', zlib.deflateSync(raw)), trozo('IEND', Buffer.alloc(0))]));
}

module.exports = { bgr555, rgbSNES, convertirFondo, convertirSprites, guardarPNG };
