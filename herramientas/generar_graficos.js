// Generates all the game graphics directly in SNES format.
// Uso: node herramientas/generar_graficos.js   (desde la carpeta del proyecto)
// Salida en graficos/:
//   sprites.pic / sprites.pal   sheet of sprites (hero, sword, beetle, hearts) and 3 palettes
//   zona0..2.pic / .map / .pal  tiles, 64x64 map and palettes of each zone
//   zona0..2.col                collisions (1 byte per 16x16 block, 1 = solid)
//   vista_zona0.png, vista_sprites.png   previews to review the result

const fs = require('fs');
const path = require('path');
const SNES = require('./snes');
const ARTE = require('./arte_bosque');
const { dibujarExterior } = require('./zona_exterior');
const { dibujarCueva } = require('./zona_cueva');
const { dibujarTitulo } = require('./titulo');

const RAIZ = path.join(__dirname, '..');
const SALIDA = path.join(RAIZ, 'graficos');
fs.mkdirSync(SALIDA, { recursive: true });
const guardar = (nombre, datos) => fs.writeFileSync(path.join(SALIDA, nombre), datos);

// ---------------------------------------------------------------- ZONAS
// Every zone is 32 x 28 blocks of 16x16 pixels (512 x 448 px, 2x2 screens).
// The plan says what goes in each block; zona_exterior.js and zona_cueva.js draw it.

// ---------- zone plans
const ANCHO = 32, ALTO = 28;
function plano(relleno) { return Array.from({ length: ALTO }, () => new Array(ANCHO).fill(relleno)); }
function rect(z, x1, y1, x2, y2, c) { for (let y = y1; y <= y2; y++) for (let x = x1; x <= x2; x++) z[y][x] = c; }
function marco(z, c) { rect(z, 0, 0, ANCHO - 1, 0, c); rect(z, 0, ALTO - 1, ANCHO - 1, ALTO - 1, c); rect(z, 0, 0, 0, ALTO - 1, c); rect(z, ANCHO - 1, 0, ANCHO - 1, ALTO - 1, c); }
function varios(z, lista, c) { for (const [x, y] of lista) z[y][x] = c; }
// Multi-block objects: the top-left corner holds the letter and the rest '+'
function objeto(z, x, y, ancho, alto, c) { rect(z, x, y, x + ancho - 1, y + alto - 1, '+'); z[y][x] = c; }

// ZONE 0: forest (start). Path north to the village, cave in the cliff to the east.
const bosque = plano('.');
marco(bosque, 'T');
varios(bosque, [[1, 1], [2, 1], [1, 2], [30, 26], [29, 26], [30, 25], [1, 26], [2, 26], [1, 25]], 'T');
rect(bosque, 15, 0, 16, 22, '=');
rect(bosque, 22, 1, 30, 6, 'A');
rect(bosque, 15, 7, 27, 8, '=');
bosque[6][26] = 'c';
rect(bosque, 4, 10, 9, 14, 'w');
varios(bosque, [[4, 10], [9, 10], [4, 14], [9, 14]], '.');
rect(bosque, 2, 18, 14, 19, '=');
varios(bosque, [[3, 3], [7, 2], [11, 4], [19, 3], [20, 11], [24, 13], [28, 16], [12, 23], [5, 24], [26, 23], [20, 20], [9, 16], [27, 10], [3, 7], [18, 25]], 'T');
varios(bosque, [[12, 11], [22, 17], [6, 21]], 'o');
varios(bosque, [[4, 6], [18, 12], [25, 20], [10, 25], [2, 15], [29, 22], [13, 2]], '*');

// ZONE 1: village. Path south back to the forest.
const aldea = plano('.');
marco(aldea, 'T');
rect(aldea, 15, 8, 16, 27, '=');
rect(aldea, 10, 9, 21, 16, 'p');
objeto(aldea, 15, 12, 2, 2, 'F');
rect(aldea, 5, 6, 26, 7, '=');
for (const x of [4, 10, 19, 25]) objeto(aldea, x, 3, 3, 3, 'H');
rect(aldea, 4, 22, 27, 23, '=');
rect(aldea, 15, 22, 16, 27, '=');
for (const x of [4, 24]) objeto(aldea, x, 19, 3, 3, 'H');
rect(aldea, 2, 12, 7, 12, 'v');
rect(aldea, 24, 12, 29, 12, 'v');
varios(aldea, [[3, 15], [8, 25], [27, 15], [22, 25], [12, 25], [2, 9], [29, 9]], 'T');
varios(aldea, [[8, 14], [23, 10], [12, 19], [19, 19], [27, 9], [6, 25], [25, 25]], '*');

// ZONE 2: cave. Exit to the south (back to the forest).
const cueva = plano('#');
rect(cueva, 12, 18, 19, 26, ':');
rect(cueva, 15, 27, 16, 27, 'C');
rect(cueva, 14, 9, 17, 17, ':');
rect(cueva, 4, 3, 27, 9, ':');
rect(cueva, 3, 12, 9, 24, ':');
rect(cueva, 10, 15, 11, 16, ':');
rect(cueva, 22, 12, 28, 20, ':');
rect(cueva, 20, 14, 21, 15, ':');
varios(cueva, [[6, 4], [25, 4], [4, 13], [27, 19], [16, 5], [8, 23], [23, 13]], 'k');

// Blocks you can walk on (the rest are solid)
const PASABLE = new Set(['.', '*', '=', 'c', 'p', ':', 'C']);

function colisiones(z) {
  const solidos = [];
  z.forEach((fila, by) => {
    if (fila.length !== ANCHO) throw new Error(`fila ${by} mide ${fila.length}`);
    fila.forEach((ch) => solidos.push(PASABLE.has(ch) ? 0 : 1));
  });
  return Buffer.from(solidos);
}

function escribirZona(nombre, z, r) {
  guardar(`${nombre}.pic`, r.pic);
  guardar(`${nombre}.map`, r.map);
  guardar(`${nombre}.pal`, r.pal);
  guardar(`${nombre}.col`, colisiones(z));
  console.log(`  ${nombre}: ${r.numTiles} tiles, ${r.pal.length / 32} paleta(s)${r.corregidos ? `, ${r.corregidos} tiles ajustados de paleta` : ''}`);
  return r;
}

// ---------------------------------------------------------------- zones (detailed style)
const lienzoBosque = dibujarExterior(bosque);
const rBosque = escribirZona('zona0', bosque, SNES.convertirFondo(lienzoBosque, ARTE.COLORES, ARTE.PALETAS_BG, 'G0', 1));
const lienzoAldea = dibujarExterior(aldea);
const rAldea = escribirZona('zona1', aldea, SNES.convertirFondo(lienzoAldea, ARTE.COLORES, ARTE.PALETAS_BG, 'G0', 1));
const cuevaDibujada = dibujarCueva(cueva);
const rCueva = escribirZona('zona2', cueva, SNES.convertirFondo(cuevaDibujada.escena, ARTE.COLORES, cuevaDibujada.paletas, 'K', 1));
// title screen: one static illustration (256x224) on BG1
const titulo = dibujarTitulo();
const rTitulo = SNES.convertirFondo(titulo.lienzo, ARTE.COLORES, titulo.paletas, 'SK0', 1);
guardar('titulo.pic', rTitulo.pic);
guardar('titulo.map', rTitulo.map);
guardar('titulo.pal', rTitulo.pal);
console.log(`  titulo: ${rTitulo.numTiles} tiles, ${rTitulo.pal.length / 32} paletas`);
for (const [nombre, r] of [['bosque', rBosque], ['aldea', rAldea], ['cueva', rCueva], ['titulo', rTitulo]]) {
  if (r.numTiles > 1000) throw new Error(`La zona ${nombre} no cabe en la memoria de vídeo (${r.numTiles} tiles)`);
}

// ---------------------------------------------------------------- sprites
// Sheet 128 px wide (16 tiles), same layout as in VRAM:
//  - 32x32 frames: hero 0-11 and beetle 12-13. Frame k at ((k%4)*32, (k/4)*32)
//      0-2 down, 3-5 up, 6-8 side (stand, step, step), 9-11 attack down/up/side
//  - 16x16 sprites in the bottom right quarter of the first 128 rows: sword (3 directions), sparkle and hearts
//  - villagers (32x32, 2 frames each) from row 128: elder 16-17, Marta 18-19, Pip 20-21
//  - from row 160: sword at 8 angles (16x16) in frames 22-23; row 192: wind-up poses
//    24-26 (down, up, side) and dust/glints in 27; row 224: swing trail 28-30 (down, up, side)
const hoja = ARTE.lienzo(128, 256);
const pegar = (spr, x0, y0) => { for (let y = 0; y < spr.alto; y++) for (let x = 0; x < spr.ancho; x++) { const c = spr.px[y * spr.ancho + x]; if (c) ARTE.pon(hoja, x0 + x, y0 + y, c); } };
const marcos = [];
for (const dir of ['abajo', 'arriba', 'lado']) for (const paso of [0, 1, -1]) marcos.push(ARTE.heroe(dir, paso));
for (const dir of ['abajo', 'arriba', 'lado']) marcos.push(ARTE.heroe(dir, 0, true));
marcos.forEach((m, k) => pegar(m, (k % 4) * 32, Math.floor(k / 4) * 32));
pegar(ARTE.escarabajo(0), 0, 96 + 6);
pegar(ARTE.escarabajo(1), 32, 96 + 6);
pegar(ARTE.espada('abajo'), 64, 96);
pegar(ARTE.espada('arriba'), 80, 96);
pegar(ARTE.espada('lado'), 96, 96);
pegar(ARTE.destello(), 112, 96);
pegar(ARTE.corazon(2), 64, 112);
pegar(ARTE.corazon(1), 80, 112);
pegar(ARTE.corazon(0), 96, 112);
// firefly for the title screen (16x16, tile 238)
[[7, 7, 'W'], [8, 7, 'AM2'], [7, 8, 'AM2'], [8, 8, 'AM'], [6, 7, 'AM'], [9, 8, 'AM'], [7, 6, 'AM'], [8, 9, 'AM']].forEach(([x, y, c]) => ARTE.pon(hoja, 112 + x, 112 + y, c));
// sword at 8 angles: tiles 328, 330, 360, 362, 332, 334, 364, 366
[[64, 160], [80, 160], [64, 176], [80, 176], [96, 160], [112, 160], [96, 176], [112, 176]].forEach(([x, y], a) => pegar(ARTE.espadaAngulo(a), x, y));
['abajo', 'arriba', 'lado'].forEach((dir, n) => pegar(ARTE.heroe(dir, 0, 'preparar'), n * 32, 192));
pegar(ARTE.polvo(true), 96, 192); pegar(ARTE.polvo(false), 112, 192);
pegar(ARTE.brillo(true), 96, 208); pegar(ARTE.brillo(false), 112, 208);
['abajo', 'arriba', 'lado'].forEach((dir, n) => pegar(ARTE.tajo(dir), n * 32, 224));
const ALDEANOS = require('./aldeanos');
[ALDEANOS.anciano, ALDEANOS.marta, ALDEANOS.pip].forEach((fn, n) => [0, 1].forEach((f) => { const k = 16 + n * 2 + f; pegar(fn(f), (k % 4) * 32, Math.floor(k / 4) * 32); }));

const coloresDe = (x0, y0, ancho, alto) => { const s = new Set(); for (let y = y0; y < y0 + alto; y++) for (let x = x0; x < x0 + ancho; x++) { const c = hoja.px[y * 128 + x]; if (c) s.add(c); } return [...s]; };
const palHeroe = [...new Set([...coloresDe(0, 0, 128, 96), ...coloresDe(64, 96, 48, 16), ...coloresDe(64, 160, 64, 32), ...coloresDe(0, 192, 96, 32)])];
const palEscarabajo = coloresDe(0, 96, 64, 32);
const paletasSprites = [palHeroe, palEscarabajo, ARTE.UI_PAL, coloresDe(0, 128, 64, 32), coloresDe(64, 128, 64, 32), coloresDe(0, 160, 64, 32)];
const rSprites = SNES.convertirSprites(hoja, ARTE.COLORES, paletasSprites, [
  { x: 0, y: 0, ancho: 128, alto: 96, paleta: 0 },
  { x: 0, y: 96, ancho: 64, alto: 32, paleta: 1 },
  { x: 64, y: 96, ancho: 48, alto: 16, paleta: 0 },
  { x: 112, y: 96, ancho: 16, alto: 16, paleta: 2 },
  { x: 64, y: 112, ancho: 64, alto: 16, paleta: 2 },
  { x: 0, y: 128, ancho: 64, alto: 32, paleta: 3 },
  { x: 64, y: 128, ancho: 64, alto: 32, paleta: 4 },
  { x: 0, y: 160, ancho: 64, alto: 32, paleta: 5 },
  { x: 64, y: 160, ancho: 64, alto: 32, paleta: 0 },
  { x: 0, y: 192, ancho: 96, alto: 32, paleta: 0 },
  { x: 96, y: 192, ancho: 32, alto: 32, paleta: 2 },
  { x: 0, y: 224, ancho: 128, alto: 32, paleta: 2 },
]);
guardar('sprites.pic', rSprites.pic);
guardar('sprites.pal', rSprites.pal);
console.log(`  sprites: ${rSprites.numTiles} tiles, paletas de ${paletasSprites.map((p) => p.length).join(' / ')} colores`);

// ---------------------------------------------------------------- text: font, frame and dialogues
const FUENTE = require('./fuente');
const fuente = FUENTE.generarFuente();
guardar('texto.pic', fuente.pic);
// BG3 palettes (4 colors): 0 = frame (background, gold, dark), 1 = letters (background, shadow, white),
// 2 = gold letters with no background (title)
Object.assign(ARTE.COLORES, { TX_ORO_CLARO: '#f8d870', TX_FONDO: '#141c38', TX_ORO: '#d0a850', TX_OSCURO: '#060814', TX_LETRA: '#f8f4e8' });
const palTexto = Buffer.alloc(24);
[['K', 'TX_FONDO', 'TX_ORO', 'TX_OSCURO'], ['K', 'TX_FONDO', 'TX_OSCURO', 'TX_LETRA'], ['K', 'TX_FONDO', 'TX_OSCURO', 'TX_ORO_CLARO']].forEach((pal, p) => pal.forEach((c, i) => palTexto.writeUInt16LE(SNES.bgr555(ARTE.COLORES[c]), (p * 4 + i) * 2)));
guardar('texto.pal', palTexto);

// Dialogues: textos/dialogos.txt -> graficos/dialogos.bin + src/dialogos.h (names -> numbers)
const fuenteTexto = fs.readFileSync(path.join(RAIZ, 'textos', 'dialogos.txt'), 'utf8').replace(/\r/g, '');
const dialogos = [];
for (const linea of fuenteTexto.split('\n')) {
  if (linea.trim().startsWith('#')) continue;
  const m = linea.match(/^\[([A-Z0-9_]+)\]\s*$/);
  if (m) dialogos.push({ nombre: m[1], texto: '' });
  else if (dialogos.length) dialogos[dialogos.length - 1].texto += linea + '\n';
}
guardar('dialogos.bin', FUENTE.codificarDialogos(dialogos.map((d) => d.texto.trim()), fuente.indiceLetra));
let cabeceraC = '// GENERADO por herramientas/generar_graficos.js a partir de textos/dialogos.txt: no editar a mano.\n';
dialogos.forEach((d, i) => { cabeceraC += `#define DIALOGO_${d.nombre} ${i}\n`; });
cabeceraC += '\n// Text layer tiles (see herramientas/fuente.js)\n';
for (const [k, v] of Object.entries(fuente.indiceMarco)) cabeceraC += `#define TXT_${k.toUpperCase()} ${v}\n`;
cabeceraC += `
// Uppercase letters with no background: tile = TXT_TRANSPARENTES + (letter - 'A')
#define TXT_TRANSPARENTES ${fuente.baseTransparentes}
`;
fs.writeFileSync(path.join(RAIZ, 'src', 'dialogos.h'), cabeceraC);
console.log(`  texto: ${fuente.numTiles} tiles de fuente y marco, ${dialogos.length} diálogos`);

// ---------------------------------------------------------------- previews
SNES.guardarPNG(path.join(SALIDA, 'vista_zona0.png'), lienzoBosque, ARTE.COLORES, 0, 0, 512, 448, 1);
SNES.guardarPNG(path.join(SALIDA, 'vista_zona1.png'), lienzoAldea, ARTE.COLORES, 0, 0, 512, 448, 1);
SNES.guardarPNG(path.join(SALIDA, 'vista_zona2.png'), cuevaDibujada.escena, ARTE.COLORES, 0, 0, 512, 448, 1);
SNES.guardarPNG(path.join(SALIDA, 'vista_titulo.png'), titulo.lienzo, ARTE.COLORES, 0, 0, 256, 224, 3);
SNES.guardarPNG(path.join(SALIDA, 'vista_sprites.png'), hoja, ARTE.COLORES, 0, 0, 128, 256, 3, 'G2');

console.log('Gráficos generados en graficos/');
