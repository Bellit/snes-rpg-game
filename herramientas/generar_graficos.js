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
const { dibujarExterior, PALETAS_EXTERIOR } = require('./zona_exterior');
const { dibujarCueva } = require('./zona_cueva');
const { dibujarTitulo } = require('./titulo');
const { dibujarInterior } = require('./zona_interior');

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
rect(bosque, 6, 12, 7, 12, '.'); // an islet with an old target: only an arrow gets there
rect(bosque, 2, 18, 14, 19, '=');
varios(bosque, [[3, 3], [7, 2], [11, 4], [19, 3], [20, 11], [24, 13], [28, 16], [12, 23], [5, 24], [26, 23], [20, 20], [9, 16], [27, 10], [3, 7], [18, 25]], 'T');
varios(bosque, [[12, 11], [22, 17], [6, 21]], 'o');
varios(bosque, [[4, 6], [18, 12], [25, 20], [10, 25], [2, 15], [29, 22], [13, 2]], '*');

// ZONE 1: village. Path south back to the forest, west to the Juncal marsh.
// Buildings at the scale of the characters: houses 5x5, the inn 8x6 (Marta) and Bram's forge 6x5.
const aldea = plano('.');
marco(aldea, 'T');
rect(aldea, 3, 7, 28, 8, '='); // northern street
rect(aldea, 15, 7, 16, 27, '='); // main street, to the forest
rect(aldea, 10, 10, 21, 16, 'p');
objeto(aldea, 15, 12, 2, 2, 'F');
objeto(aldea, 12, 1, 8, 6, 'I'); // inn
objeto(aldea, 2, 2, 5, 5, 'H');
objeto(aldea, 25, 2, 5, 5, 'H');
objeto(aldea, 2, 10, 6, 5, 'S'); // blacksmith's shop
rect(aldea, 8, 13, 9, 14, '='); // from the shop to the plaza
rect(aldea, 15, 6, 16, 6, 'D'); // doors: you can go into the inn and the forge
aldea[14][4] = 'D';
rect(aldea, 4, 15, 4, 16, '=');
rect(aldea, 29, 7, 31, 8, '='); // to the east: the slope of the mountain (episode 3)
objeto(aldea, 25, 10, 5, 5, 'H');
rect(aldea, 22, 13, 24, 14, '=');
objeto(aldea, 3, 18, 5, 5, 'H');
objeto(aldea, 24, 18, 5, 5, 'H');
rect(aldea, 0, 24, 28, 25, '='); // southern street; to the west, the marsh (episode 2)
rect(aldea, 5, 23, 6, 23, '=');
rect(aldea, 26, 23, 27, 23, '=');
rect(aldea, 9, 17, 10, 17, 'v');
rect(aldea, 21, 17, 22, 17, 'v');
varios(aldea, [[9, 3], [22, 3], [10, 20], [21, 21], [12, 26], [20, 26], [29, 16], [1, 16], [8, 26]], 'T');
varios(aldea, [[11, 18], [19, 19], [23, 9], [8, 9], [13, 21], [28, 22], [2, 22], [18, 22]], '*');

// ZONE 2: cave. Exit to the south (back to the forest).
const cueva = plano('#');
rect(cueva, 12, 18, 19, 26, ':');
rect(cueva, 15, 27, 16, 27, 'C');
rect(cueva, 14, 9, 17, 17, ':');
rect(cueva, 4, 3, 27, 9, ':');
rect(cueva, 3, 12, 9, 24, ':');
rect(cueva, 10, 15, 13, 16, ':'); // passage between the west room and the central corridor
rect(cueva, 22, 12, 28, 20, ':');
rect(cueva, 18, 14, 21, 15, ':'); // passage between the east room and the central corridor
varios(cueva, [[6, 4], [25, 4], [4, 13], [27, 19], [20, 5], [8, 23], [23, 13]], 'k');
rect(cueva, 14, 12, 14, 13, '#'); // the corridor narrows where the locked door is
rect(cueva, 17, 12, 17, 13, '#');
rect(cueva, 15, 1, 16, 2, 'N'); // dark passage to the sanctuary
rect(cueva, 0, 17, 2, 18, ':'); // to the west: the crystal gallery (where the key is)
rect(cueva, 0, 17, 0, 18, 'W');

// Plan written as text (one row per string)
function deTexto(filas) {
  if (filas.length !== ALTO) throw new Error(`el plano tiene ${filas.length} filas`);
  return filas.map((f, y) => { if (f.length !== ANCHO) throw new Error(`fila ${y} mide ${f.length}`); return f.split(''); });
}

// ZONE 7: crystal gallery (cave style). A maze; the key chest is in the northern room,
// behind a crystal barrier that only opens when the three switches (NW, NE and SW rooms)
// are lit at the same time. Exit to the east, back to the cave.
const galeria = deTexto([
  '################################',
  '################################',
  '##::::::####::::::::####::::::##',
  '##::::::####::::::::####::::::##',
  '##::::::####::::::::####::::::##',
  '##::::::####::::::::####::::::##',
  '##::::::########::########::::##',
  '####::##########::##########::##',
  '####::##########::##########::##',
  '####::::::::::::::::::::####::##',
  '####::::::::::::::::::::####::##',
  '########::########::####::::::##',
  '########::########::####::::::##',
  '##::::::::####::::::::::::######',
  '##::::::::####::::::::::::######',
  '##::######::::::####::######::##',
  '##::######::::::####::######::##',
  '##::::::######::####::::::::::EE',
  '##::::::######::####::::::::::EE',
  '######::::::::::######::########',
  '######::::::::::######::########',
  '##::::::####::::::::::::::::::##',
  '##::::::####::::::::::::::::::##',
  '##::########::######::######::##',
  '##::::::::::::######::::::::::##',
  '##::::::::::::######::::::::::##',
  '################################',
  '################################',
]);
varios(galeria, [[7, 2], [24, 5], [12, 22], [29, 21], [2, 13], [21, 9]], 'k');

// ZONE 8: the Juncal marsh, between the village (east) and Lake Serene (west).
// A river splits it in two and there is only one bridge; tree walls make the path zigzag and
// brambles (cut with the sword) close the narrow gaps. Odo the fisherman lives by the pond.
const juncal = plano('.');
marco(juncal, 'T');
rect(juncal, 14, 1, 16, 26, 'w'); // river
rect(juncal, 14, 9, 16, 10, 'd'); // the only bridge
rect(juncal, 18, 21, 30, 22, 'T'); // east half: walls with alternating gaps
rect(juncal, 17, 16, 28, 17, 'T');
rect(juncal, 18, 12, 30, 13, 'T');
rect(juncal, 1, 13, 11, 14, 'T'); // west half
rect(juncal, 2, 18, 13, 19, 'T');
rect(juncal, 3, 3, 8, 6, 'w'); // Odo's pond
varios(juncal, [[3, 3], [8, 3], [3, 6], [8, 6]], '.');
rect(juncal, 24, 24, 31, 25, '='); // paths (decoration)
rect(juncal, 17, 23, 23, 24, '=');
rect(juncal, 17, 18, 17, 22, '=');
rect(juncal, 17, 18, 30, 19, '=');
rect(juncal, 29, 14, 30, 17, '=');
rect(juncal, 17, 14, 28, 15, '=');
rect(juncal, 17, 8, 17, 13, '=');
rect(juncal, 17, 9, 20, 10, '=');
rect(juncal, 10, 9, 13, 10, '=');
rect(juncal, 12, 11, 13, 17, '=');
rect(juncal, 1, 16, 11, 17, '=');
rect(juncal, 1, 18, 1, 21, '=');
rect(juncal, 0, 22, 6, 23, '=');
varios(juncal, [[22, 3], [27, 5], [20, 7], [26, 9], [29, 2], [5, 9], [9, 11], [2, 10], [11, 2], [8, 22], [11, 25], [5, 25], [20, 26], [27, 27]], 'T');
varios(juncal, [[24, 4], [3, 21], [12, 23], [25, 11], [19, 20], [9, 16]], 'o');
varios(juncal, [[19, 3], [28, 7], [6, 10], [10, 21], [3, 25], [22, 19], [26, 26]], '*');

// ZONE 4: shore of Lake Serene. Path east back to the village; Bruno's jetty.
const lago = plano('.');
marco(lago, 'T');
rect(lago, 3, 1, 22, 13, 'w');
varios(lago, [[3, 1], [22, 1], [3, 13], [22, 13], [4, 1], [21, 1]], '.');
rect(lago, 12, 8, 13, 13, 'd'); // wooden jetty
rect(lago, 12, 14, 13, 21, '=');
rect(lago, 12, 22, 31, 23, '=');
varios(lago, [[2, 15], [7, 18], [25, 10], [28, 15], [20, 18], [5, 25], [16, 26], [27, 25], [25, 3], [28, 6], [1, 1], [1, 2], [30, 1]], 'T');
varios(lago, [[17, 16], [6, 21], [24, 20], [9, 15], [29, 12]], '*');
varios(lago, [[23, 15], [4, 19]], 'o');

// ZONE 5: sunken temple (temple style). South: back to the jetty; north: the Eel's pond.
// Puzzle: the root bracelet (chest to the east) lets you push the block in the west room onto the plate,
// which opens the grille on the bridge over the water channel.
const templo = plano('#');
rect(templo, 12, 20, 19, 26, ':');
rect(templo, 15, 27, 16, 27, 'C');
rect(templo, 14, 19, 17, 19, ':');
rect(templo, 6, 12, 25, 18, ':');
rect(templo, 6, 10, 25, 11, 'w');
rect(templo, 15, 10, 16, 11, 'b');
rect(templo, 6, 3, 25, 9, ':');
rect(templo, 15, 1, 16, 2, 'N');
rect(templo, 6, 12, 10, 18, '#'); // the west part of the hall is now the puzzle room
rect(templo, 27, 12, 30, 23, ':');
rect(templo, 26, 15, 26, 16, ':');
// Puzzle room (west): three stone blocks ('B') onto the three plates ('P'). Sokoban rules:
// they're pushed, never pulled. If you get stuck, leave the room and they go back to their place.
// The generator checks with a solver that it can be solved (14 pushes at least).
const PUZLE_TEMPLO = [
  '###########',
  '#:::#:::::#',
  '#:BB:::#::#',
  '#::P::::::@',
  '#::B#:P:::#',
  '##:::::::P#',
  '#::##:#::##',
  '###########',
];
const PUZLE_Y = 12; // row of the temple where the room starts (column 0)
PUZLE_TEMPLO.forEach((f, y) => [...f].forEach((c, x) => { templo[PUZLE_Y + y][x] = c === '#' ? '#' : c === 'P' ? 'P' : ':'; }));
{
  const { resolver } = require('./sokoban');
  const solucion = resolver(PUZLE_TEMPLO);
  if (!solucion) throw new Error('templo: el puzle de las piedras no tiene solución');
  const piezas = (ch) => PUZLE_TEMPLO.flatMap((f, y) => [...f].map((c, x) => (c === ch ? [x * 16, (PUZLE_Y + y) * 16] : null)).filter(Boolean));
  const B = piezas('B'), Pl = piezas('P');
  fs.writeFileSync(path.join(RAIZ, 'src', 'puzle.h'), [
    '// GENERADO por herramientas/generar_graficos.js (PUZLE_TEMPLO): no editar a mano.',
    `// Puzzle of the temple: start of the blocks and plates, in pixels (${solucion.length} pushes at least)`,
    `const s16 bloqueIniX[3] = {${B.map((b) => b[0]).join(', ')}};`,
    `const s16 bloqueIniY[3] = {${B.map((b) => b[1]).join(', ')}};`,
    `const s16 placaX[3] = {${Pl.map((b) => b[0]).join(', ')}};`,
    `const s16 placaY[3] = {${Pl.map((b) => b[1]).join(', ')}};`,
    `#define PUZLE_X2 ${PUZLE_TEMPLO[0].length * 16} // the hero is outside the room (in the hall) when x >= this`,
    '',
  ].join(String.fromCharCode(10)));
}

// ZONE 6: pond of the Lily-Pad Eel (temple style). The Dew Light on the altar; exit to the south.
const estanque = plano('#');
rect(estanque, 5, 4, 26, 23, ':');
for (const [x1, y1, x2, y2] of [[5, 4, 7, 5], [24, 4, 26, 5], [5, 22, 7, 23], [24, 22, 26, 23]]) rect(estanque, x1, y1, x2, y2, '#');
rect(estanque, 12, 10, 19, 15, 'w');
rect(estanque, 14, 4, 17, 5, 'a');
rect(estanque, 15, 24, 16, 26, ':');
rect(estanque, 15, 27, 16, 27, 'C');

// ZONE 3: sanctuary of the Amber Light (boss room). Exit to the south.
const santuario = plano('#');
rect(santuario, 6, 5, 25, 23, ':');
for (const [x1, y1, x2, y2] of [[6, 5, 8, 6], [23, 5, 25, 6], [6, 22, 8, 23], [23, 22, 25, 23], [6, 7, 6, 8], [25, 7, 25, 8], [6, 20, 6, 21], [25, 20, 25, 21]]) rect(santuario, x1, y1, x2, y2, '#');
rect(santuario, 15, 24, 16, 26, ':');
rect(santuario, 15, 27, 16, 27, 'C');
rect(santuario, 14, 5, 17, 6, 'a');
varios(santuario, [[8, 8], [23, 8], [8, 20], [23, 20]], 'k');

// ZONE 9: inside the forge. Shelves with what you can buy (back wall, left), Bram behind the
// counter (you talk to him across it) to forge, the forge and the anvil. Exit to the south.
const herreria = deTexto([
  '################################', '################################', '################################',
  '################################', '################################', '################################',
  '################################',
  '#########mmmmmmmmmmmmmm#########',
  '#########mmmmmmmmmmmmmm#########',
  '#########:eeeeeee::ff:q#########',
  '#########::::::::::::::#########',
  '#########::::::::::y:::#########',
  '#########:::::nnnn:::::#########',
  '#########::::::::::::::#########',
  '#########::::rrrrrr::::#########',
  '#########::::rrrrrr::::#########',
  '#########::::::::::::::#########',
  '#########q::::::::::::q#########',
  '#########::::::::::::::#########',
  '###############CC###############',
  '################################', '################################', '################################', '################################',
  '################################', '################################', '################################', '################################',
]);
// ZONE 10: inside the inn. Marta behind the counter, fireplace, beds, tables and a rug.
const hostalDentro = deTexto([
  '################################', '################################', '################################',
  '################################', '################################', '################################',
  '################################',
  '########mmmmmmmmmmmmmmmm########',
  '########mmmmmmmmmmmmmmmm########',
  '########:gg:::::::::h:h:########',
  '########::::::::::::h:h:########',
  '########::::::::::::::::########',
  '########:::::nnnnnn:::::########',
  '########::::::::::::::::########',
  '########:t:::rrrrrr:::q:########',
  '########:::::rrrrrr:::q:########',
  '########:t:::rrrrrr:::::########',
  '########::::::::::::::::########',
  '########::::::::::::::::########',
  '###############CC###############',
  '################################', '################################', '################################', '################################',
  '################################', '################################', '################################', '################################',
]);

// ---------------------------------------------------------------- EPISODE 3
// ZONE 11: the slope of the mountain, east of Brezal. A grove in the middle makes the path go
// around it; the ruins open in the cliff to the north.
const ladera = plano('.');
marco(ladera, 'T');
rect(ladera, 1, 1, 30, 6, 'A');
ladera[6][20] = 'c'; // entrance of the ruins
rect(ladera, 0, 7, 8, 8, '='); // from the village (west)
rect(ladera, 7, 7, 8, 18, '=');
rect(ladera, 7, 17, 24, 18, '=');
rect(ladera, 23, 9, 24, 18, '=');
rect(ladera, 19, 7, 24, 8, '=');
rect(ladera, 10, 9, 21, 15, 'T'); // the grove
rect(ladera, 26, 9, 30, 13, 'T');
varios(ladera, [[3, 12], [4, 20], [12, 22], [18, 24], [27, 20], [29, 16], [2, 25], [14, 26], [24, 25]], 'T');
varios(ladera, [[5, 10], [3, 16], [11, 20], [20, 21], [26, 23], [29, 8], [15, 8], [10, 7], [27, 15]], 'o');
varios(ladera, [[2, 9], [5, 22], [16, 20], [22, 23], [28, 18], [13, 24]], '*');

// ZONE 12: ruins of the sundial (ruins style). In the middle of the great hall, the gnomon and
// three sun stones (east = dawn, south = midday, west = sunset): struck in the order of the
// sun, its shadow opens the sun door (north). East: the room of the lantern. West: the dark gallery.
const ruinas = plano('#');
rect(ruinas, 15, 27, 16, 27, 'C');
rect(ruinas, 14, 25, 17, 26, ':');
rect(ruinas, 8, 12, 23, 24, ':');
varios(ruinas, [[10, 14], [21, 14], [10, 22], [21, 22]], '#'); // columns
rect(ruinas, 15, 9, 16, 11, ':');
rect(ruinas, 10, 3, 21, 8, ':');
rect(ruinas, 15, 1, 16, 2, 'N');
rect(ruinas, 0, 17, 7, 18, ':');
rect(ruinas, 0, 17, 0, 18, 'W');
rect(ruinas, 24, 17, 25, 18, ':');
rect(ruinas, 26, 14, 30, 22, ':');
varios(ruinas, [[11, 11], [20, 11], [12, 2], [19, 2]], 'M');

// ZONE 13: the dark gallery (ruins style, almost black without the lantern). Two rooms with
// murals and, behind a false wall that only the lantern reveals, a chest.
const oscura = plano('#');
rect(oscura, 2, 16, 30, 19, ':');
rect(oscura, 31, 17, 31, 18, 'E');
rect(oscura, 4, 5, 14, 12, ':');
rect(oscura, 8, 13, 9, 15, ':');
rect(oscura, 18, 5, 28, 12, ':');
rect(oscura, 22, 13, 23, 15, ':');
rect(oscura, 7, 4, 11, 4, 'M');
rect(oscura, 21, 4, 25, 4, 'M');
rect(oscura, 8, 20, 8, 21, ':'); // passage hidden by the false wall (8,20)
rect(oscura, 4, 22, 12, 25, ':');

// ZONE 14: hall of the Gnomon: the Sentinel, then Nyra; the Stone Light on the altar.
const salaGnomon = plano('#');
rect(salaGnomon, 6, 5, 25, 23, ':');
for (const [x1, y1, x2, y2] of [[6, 5, 8, 6], [23, 5, 25, 6], [6, 22, 8, 23], [23, 22, 25, 23]]) rect(salaGnomon, x1, y1, x2, y2, '#');
rect(salaGnomon, 15, 24, 16, 26, ':');
rect(salaGnomon, 15, 27, 16, 27, 'C');
rect(salaGnomon, 14, 5, 17, 6, 'a');
varios(salaGnomon, [[10, 4], [12, 4], [19, 4], [21, 4]], 'M');

// ---------------------------------------------------------------- EPISODE 4
rect(ladera, 24, 17, 31, 18, '='); // to the east: the mountain path

// ZONE 15: the mountain path. Two chasms ('h') cross the whole mountain: you can only jump
// them running with the wind boots (chest at the bottom). Rock goats and gusts of wind.
const sendero = plano('.');
rect(sendero, 0, 0, 31, 1, 'A'); rect(sendero, 0, 26, 31, 27, 'A');
rect(sendero, 0, 0, 0, 27, 'A'); rect(sendero, 31, 0, 31, 27, 'A');
rect(sendero, 15, 0, 16, 1, '='); // to the summit (north)
rect(sendero, 0, 23, 0, 24, '='); // from the slope (west)
rect(sendero, 1, 19, 30, 20, 'h'); // first chasm
rect(sendero, 1, 7, 30, 8, 'h'); // second chasm
rect(sendero, 1, 23, 12, 24, '='); rect(sendero, 11, 21, 12, 24, '=');
rect(sendero, 11, 9, 12, 18, '='); rect(sendero, 11, 13, 24, 14, '='); rect(sendero, 23, 9, 24, 14, '=');
rect(sendero, 15, 2, 24, 3, '='); rect(sendero, 23, 2, 24, 6, '=');
rect(sendero, 14, 15, 20, 17, 'A'); // a crag in the middle
varios(sendero, [[5, 21], [18, 24], [26, 22], [4, 11], [20, 10], [27, 16], [7, 16], [8, 4], [27, 4], [19, 5]], 'o');
varios(sendero, [[3, 25], [9, 22], [22, 22], [28, 25], [3, 10], [16, 11], [28, 12], [5, 3], [12, 5], [29, 3]], '*');

// ZONE 16: the summit of the winds: a plateau surrounded by the void. Nyra waits there.
const cumbre = plano('h');
rect(cumbre, 5, 4, 26, 24, '.');
varios(cumbre, [[5, 4], [26, 4], [5, 24], [26, 24], [6, 4], [25, 4], [5, 5], [26, 5]], 'h');
rect(cumbre, 15, 20, 16, 27, '='); // the way down (south)
varios(cumbre, [[14, 5], [17, 5], [8, 8], [23, 8], [8, 20], [23, 20]], 'o');
varios(cumbre, [[10, 12], [21, 12], [12, 17], [19, 17], [15, 9]], '*');

// ---------------------------------------------------------------- EPISODE 6: the lands of dusk
// 'Y' = shadow bridge (only there at night), 'Z' = shadow brambles (only there at night): see arte_episodio6.js

// ZONE 19: the frozen plain, beyond the Mist. A crack in the ice crosses it: only the shadow bridge
// (night) goes over it, and two lines of shadow brambles (night) close the way on each side.
const llanura = plano('.');
marco(llanura, 'T');
rect(llanura, 15, 9, 16, 26, '='); // from the Mist (south) to the crack
rect(llanura, 16, 21, 31, 22, '='); // east: Velaluna
rect(llanura, 1, 10, 30, 11, 'h'); // the crack in the ice
rect(llanura, 15, 10, 16, 11, 'Y'); // shadow bridge
rect(llanura, 1, 13, 30, 13, 'Z'); rect(llanura, 1, 8, 30, 8, 'Z'); // shadow brambles
rect(llanura, 15, 0, 16, 7, '='); // north: the crystal forest
rect(llanura, 3, 17, 7, 19, 'w'); // a frozen pond
varios(llanura, [[4, 24], [25, 25], [10, 17], [22, 4], [8, 3], [27, 17], [12, 5], [20, 18]], 'T');
varios(llanura, [[22, 16], [9, 24], [26, 5], [5, 4]], 'o');
varios(llanura, [[20, 24], [6, 15], [24, 19], [11, 2], [19, 5], [28, 24]], '*');

// ZONE 20: Velaluna, the village of the exiles (Nyra, Pip and Ilse in the plaza)
const velaluna = plano('.');
marco(velaluna, 'T');
rect(velaluna, 0, 21, 15, 22, '='); // from the plain (west)
rect(velaluna, 14, 17, 15, 22, '=');
rect(velaluna, 3, 8, 28, 9, '='); // street under the northern houses
rect(velaluna, 10, 10, 21, 17, 'p'); // plaza
objeto(velaluna, 15, 13, 2, 2, 'F'); // the frozen fountain
objeto(velaluna, 3, 3, 5, 5, 'H'); objeto(velaluna, 13, 3, 5, 5, 'H'); objeto(velaluna, 23, 3, 5, 5, 'H');
objeto(velaluna, 24, 12, 5, 5, 'H'); objeto(velaluna, 3, 11, 5, 5, 'H');
varios(velaluna, [[9, 24], [22, 24], [27, 20], [3, 19], [20, 2], [10, 2]], 'T');
varios(velaluna, [[18, 20], [6, 23], [25, 23], [12, 19]], '*');

// ZONE 21: the forest of ice crystals. Two cracks (bridges at opposite sides) and two lines of brambles.
const cristal = plano('.');
marco(cristal, 'T');
rect(cristal, 15, 22, 16, 27, '='); // from the plain (south)
rect(cristal, 1, 20, 30, 21, 'h');
rect(cristal, 5, 20, 6, 21, 'Y'); // bridge west
rect(cristal, 1, 16, 30, 16, 'Z');
rect(cristal, 1, 11, 30, 12, 'h');
rect(cristal, 24, 11, 25, 12, 'Y'); // bridge east
rect(cristal, 1, 8, 30, 8, 'Z');
rect(cristal, 15, 0, 16, 7, '='); // north: the den of the Wolf
varios(cristal, [[3, 24], [8, 25], [22, 24], [27, 25], [10, 23], [3, 14], [9, 14], [20, 14], [27, 14], [10, 19], [20, 18], [26, 19], [4, 5], [9, 3], [21, 4], [26, 6], [12, 6], [19, 2]], 'T');
varios(cristal, [[8, 18], [18, 24], [24, 14], [13, 4], [28, 3]], '*');

// ZONE 22: the den of the Wolf of the Long Winter. To the north, the way down to the Roots of the World.
const guarida = plano('.');
marco(guarida, 'A');
rect(guarida, 0, 0, 31, 2, 'A');
guarida[2][15] = 'c';
rect(guarida, 15, 25, 16, 27, '='); // from the forest (south)
varios(guarida, [[6, 6], [25, 6], [6, 21], [25, 21]], 'o');
varios(guarida, [[10, 10], [21, 17], [12, 22], [19, 6]], '*');

// ---------------------------------------------------------------- EPISODE 7: the roots of the world
// 'R' = sleeping roots (they recoil from the lantern at night: floor only at night), 'P' = plate.
// See arte_episodio7.js. Every zone has day and night.

// ZONE 23: the luminous roots. A wall of sleeping roots closes the way (night), a line of shadow
// brambles (night) the upper hall; a block has to be pushed over a shadow bridge (night) onto the
// plate to open the grille of the north passage. Marta, frozen, at the west of the middle cavern.
const raices = plano('A');
rect(raices, 8, 20, 23, 26, '.'); // lower room (Nyra and Pip)
rect(raices, 15, 20, 16, 27, '='); // from the den of the Wolf (south)
rect(raices, 15, 19, 16, 19, 'R'); // the sleeping roots
rect(raices, 3, 9, 20, 18, '.'); // middle cavern
rect(raices, 15, 9, 16, 18, '=');
rect(raices, 21, 17, 24, 18, '.'); // to the corridor of the block
rect(raices, 22, 13, 26, 14, 'h'); rect(raices, 24, 10, 24, 17, '.'); // the corridor, over a crack
rect(raices, 24, 13, 24, 14, 'Y'); // shadow bridge
raices[10][24] = 'P'; // the plate
rect(raices, 7, 8, 24, 8, 'Z'); // shadow brambles
rect(raices, 7, 5, 24, 7, '.'); // upper hall
rect(raices, 15, 0, 16, 7, '='); // north passage (the grille at row 4)
varios(raices, [[6, 15], [11, 10], [19, 13], [10, 24], [21, 22], [9, 6], [22, 6]], 'T');
varios(raices, [[4, 17], [18, 10], [12, 25], [20, 6]], 'o');
varios(raices, [[4, 10], [13, 16], [19, 17], [9, 21], [22, 25], [12, 6], [19, 5]], '*');

// ZONE 24: the hall of Maren. Four pillars of root; she hides in one of them. North: a grille
// (open when she falls) to the foundations of the tower.
const salaMaren = plano('A');
rect(salaMaren, 4, 4, 27, 24, '.');
for (const [x1, y1, x2, y2] of [[4, 4, 6, 5], [25, 4, 27, 5], [4, 23, 6, 24], [25, 23, 27, 24]]) rect(salaMaren, x1, y1, x2, y2, 'A');
rect(salaMaren, 15, 25, 16, 27, '='); // from the roots (south)
rect(salaMaren, 15, 0, 16, 3, '='); // north (grille at row 3)
rect(salaMaren, 15, 4, 16, 24, '='); rect(salaMaren, 5, 14, 26, 14, '=');
varios(salaMaren, [[8, 9], [23, 9], [8, 19], [23, 19]], 'T'); // the pillars
varios(salaMaren, [[5, 7], [26, 7], [5, 21], [26, 21], [11, 5], [20, 5], [11, 23], [20, 23]], '*');

// ZONE 25: the foundations. A wide crack: at night a platform of shadow floats in the middle, and
// with the wind boots you jump onto it and then to the other side. Bram, frozen, up north; a chest
// behind a wall of sleeping roots.
const cimientos = plano('A');
rect(cimientos, 4, 17, 27, 25, '.'); // lower hall
rect(cimientos, 15, 17, 16, 27, '='); // from the hall of Maren (south)
rect(cimientos, 4, 15, 27, 16, 'h'); rect(cimientos, 4, 11, 27, 12, 'h'); // the crack...
rect(cimientos, 4, 13, 27, 14, 'h'); rect(cimientos, 11, 13, 20, 14, 'Y'); // ...and the platform of shadow
rect(cimientos, 4, 4, 20, 10, '.'); // upper hall
rect(cimientos, 15, 0, 16, 10, '='); // north: the base of the tower
rect(cimientos, 22, 4, 26, 8, '.'); rect(cimientos, 21, 6, 21, 7, 'R'); // alcove behind the roots (chest)
varios(cimientos, [[6, 20], [25, 20], [10, 23], [21, 24], [6, 9], [12, 5]], 'T');
varios(cimientos, [[8, 18], [23, 18], [18, 6]], 'o');
varios(cimientos, [[5, 24], [26, 24], [12, 21], [19, 19], [5, 5], [24, 5], [10, 9]], '*');

// ZONE 26: the base of the Tower of Dawn: Corvin guards its door.
const baseTorre = plano('A');
rect(baseTorre, 4, 5, 27, 25, '.');
for (const [x1, y1, x2, y2] of [[4, 5, 6, 6], [25, 5, 27, 6], [4, 24, 6, 25], [25, 24, 27, 25]]) rect(baseTorre, x1, y1, x2, y2, 'A');
rect(baseTorre, 15, 26, 16, 27, '='); // from the foundations (south)
rect(baseTorre, 9, 9, 22, 21, 'p'); // the old flagstones in front of the tower
baseTorre[4][15] = 'c'; baseTorre[4][16] = 'c'; // the door of the tower
rect(baseTorre, 15, 5, 16, 8, '=');
varios(baseTorre, [[7, 8], [24, 8], [7, 22], [24, 22]], 'T');
varios(baseTorre, [[5, 12], [26, 12], [5, 18], [26, 18], [11, 24], [20, 24]], '*');
// EPISODE 8: inside the Tower of Dawn (the climb) and its summit
const subida = plano('A');
rect(subida, 15, 22, 16, 27, '='); // from the door of the tower (south)
rect(subida, 4, 22, 27, 25, '.'); // lower hall
rect(subida, 4, 20, 27, 21, 'h'); // a crack across the whole tower: with the boots, running
rect(subida, 4, 15, 27, 19, '.'); // middle hall
rect(subida, 6, 8, 6, 14, '.'); // the narrow passage of the west...
rect(subida, 6, 12, 6, 13, 'Y'); // ...over a shadow bridge (night)...
subida[9][6] = 'Z'; // ...and through shadow brambles (day)
rect(subida, 4, 3, 27, 7, '.'); // upper hall
subida[5][6] = 'P'; // the plate
rect(subida, 15, 0, 16, 2, '='); // the stairs to the summit (the grille at row 2)
rect(subida, 15, 3, 16, 7, '=');
varios(subida, [[10, 23], [21, 23], [10, 17], [21, 17], [25, 17], [10, 5], [21, 5]], 'T'); // columns of stolen light
varios(subida, [[5, 24], [26, 24], [13, 16], [18, 18], [24, 4], [12, 6], [4, 3]], '*');
const cima = plano('w'); // the sky all around
for (let y = 0; y < 28; y++) for (let x = 0; x < 32; x++) {
  const dx = (x + 0.5 - 16) / 11.5, dy = (y + 0.5 - 14) / 10;
  if (dx * dx + dy * dy < 1) cima[y][x] = dx * dx + dy * dy < 0.42 ? 'p' : '.';
}
rect(cima, 15, 22, 16, 27, '='); // the last stairs
varios(cima, [[8, 9], [23, 9], [8, 19], [23, 19]], 'o'); // the four empty pedestals of the Lights
varios(cima, [[6, 14], [25, 14], [12, 6], [19, 6], [11, 21], [20, 21]], '*');

// Blocks you can walk on (the rest are solid)
const PASABLE = new Set(['.', '*', '=', 'c', 'p', ':', 'C', 'N', 'd', 'b', 'P', 'W', 'E', 'D', 'r']);

function colisiones(z) {
  const solidos = [];
  z.forEach((fila, by) => {
    if (fila.length !== ANCHO) throw new Error(`fila ${by} mide ${fila.length}`);
    fila.forEach((ch) => solidos.push(PASABLE.has(ch) ? 0 : ch === 'n' ? 2 : ch === 'T' ? 3 : ch === 'h' ? 4 : ch === 'Y' || ch === 'R' ? 5 : ch === 'Z' ? 6 : ch === 'w' ? 7 : 1)); // 'R' (sleeping roots) is floor only at night, like a bridge // 5 = shadow bridge, 6 = shadow brambles (night only) // 2 = counter (you talk across it), 3 = tree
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

// ---------------------------------------------------------------- reachability
// Checks that, walking from the entrance, the important points can be reached (in blocks).
// 'cerrados' = blocks that are still closed off (for example a locked door).
function comprobarAlcance(nombre, z, inicio, objetivos, cerrados = []) {
  const bloqueado = new Set(cerrados.map(([x, y]) => x + ',' + y));
  const visto = new Set([inicio.join(',')]), cola = [inicio];
  while (cola.length) {
    const [x, y] = cola.shift();
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy, k = nx + ',' + ny;
      if (nx < 0 || ny < 0 || nx >= ANCHO || ny >= ALTO || visto.has(k) || bloqueado.has(k) || !PASABLE.has(z[ny][nx])) continue;
      visto.add(k);
      cola.push([nx, ny]);
    }
  }
  for (const [x, y, que] of objetivos) if (!visto.has(x + ',' + y)) throw new Error(`${nombre}: no se puede llegar andando a ${que} (bloque ${x}, ${y})`);
}
const PUERTA_CUEVA = [[15, 12], [16, 12]];
comprobarAlcance('cueva', cueva, [15, 25], [[0, 17, 'el paso a la galería'], [26, 15, 'el cofre del corazón'], [15, 13, 'la puerta']], PUERTA_CUEVA);
comprobarAlcance('cueva', cueva, [15, 25], [[15, 1, 'el pasillo del santuario']]);
comprobarAlcance('santuario', santuario, [15, 25], [[15, 7, 'el altar'], [15, 27, 'la salida']]);
comprobarAlcance('bosque', bosque, [15, 21], [[15, 0, 'el camino a la aldea'], [26, 6, 'la boca de la cueva']]);
comprobarAlcance('aldea', aldea, [15, 25], [[0, 24, 'el camino al Juncal'], [15, 6, 'la puerta del hostal'], [4, 14, 'la puerta de la herrería'], [12, 12, 'Tobías en la plaza'], [9, 23, 'Pip']]);
comprobarAlcance('herreria', herreria, [15, 18], [[11, 10, 'las estanterías'], [15, 13, 'el mostrador de Bram'], [15, 19, 'la salida']]);
comprobarAlcance('ladera', ladera, [1, 7], [[20, 6, 'la entrada de las ruinas']]);
comprobarAlcance('ruinas', ruinas, [15, 26], [[19, 17, 'la piedra del alba'], [15, 21, 'la piedra del mediodía'], [11, 17, 'la piedra del ocaso'], [28, 17, 'el cofre de la linterna'], [0, 17, 'la galería oscura'], [15, 12, 'la puerta del sol']], [[15, 11], [16, 11]]);
comprobarAlcance('ruinas', ruinas, [15, 26], [[15, 1, 'la sala del Gnomon']]);
comprobarAlcance('oscura', oscura, [30, 17], [[9, 5, 'el mural de los Guardianes'], [23, 5, 'el mural del sol'], [8, 19, 'el muro falso']], [[8, 20]]);
comprobarAlcance('oscura', oscura, [30, 17], [[8, 24, 'el cofre escondido']]);
comprobarAlcance('salaGnomon', salaGnomon, [15, 25], [[15, 7, 'el altar']]);
comprobarAlcance('ladera', ladera, [1, 7], [[31, 17, 'el camino a la montaña']]);
comprobarAlcance('sendero', sendero, [1, 23], [[4, 22, 'el cofre de las botas'], [10, 21, 'el borde del primer abismo']]);
{ // with the boots the chasms are jumped: treat them as floor
  const saltando = sendero.map((f) => f.map((c) => (c === 'h' ? '.' : c)));
  comprobarAlcance('sendero', saltando, [1, 23], [[27, 11, 'el cofre de monedas'], [15, 0, 'la salida a la cumbre']]);
}
comprobarAlcance('cumbre', cumbre, [15, 26], [[15, 6, 'la Luz de Viento']]);
{ // you can change between day and night anywhere: bridges and brambles count as floor
  const sinSombras = (z) => z.map((f) => f.map((c) => (c === 'Y' || c === 'Z' ? '.' : c)));
  comprobarAlcance('llanura', sinSombras(llanura), [15, 25], [[31, 21, 'Velaluna'], [15, 0, 'el bosque de cristal']]);
  comprobarAlcance('cristal', sinSombras(cristal), [15, 26], [[15, 0, 'la guarida del Lobo']]);
  for (const [n, z] of [['llanura', llanura], ['cristal', cristal]]) { // without the bridges there's no way through
    let cerrado = true;
    try { comprobarAlcance(n, z.map((f) => f.map((c) => (c === 'Z' ? '.' : c))), [15, 25], [[15, 0, '']]); cerrado = false; } catch (e) { /* ok */ }
    if (!cerrado) throw new Error(n + ': se cruza la grieta sin el puente de sombra');
  }
}
comprobarAlcance('velaluna', velaluna, [1, 21], [[12, 15, 'Nyra'], [19, 15, 'Pip'], [15, 12, 'Ilse']]);
comprobarAlcance('guarida', guarida, [15, 26], [[15, 4, 'el fondo de la guarida']]);
{ // episode 7: day and night anywhere (bridges, brambles and roots count as floor)
  const sinSombras = (z) => z.map((f) => f.map((c) => (c === 'Y' || c === 'Z' || c === 'R' ? '.' : c)));
  const deDia = (z) => z.map((f) => f.map((c) => (c === 'Z' ? '.' : c))); // by day only the brambles are gone
  const cerrado = (n, z, ini, obj, cer = []) => { try { comprobarAlcance(n, z, ini, [[...obj, '']], cer); } catch (e) { return; } throw new Error(n + ': se llega sin cambiar a la noche'); };
  const REJA_RAICES = [[15, 4], [16, 4]];
  comprobarAlcance('raices', sinSombras(raices), [15, 26], [[5, 11, 'Marta'], [24, 17, 'el bloque'], [24, 11, 'el borde de la placa'], [15, 5, 'la reja']], REJA_RAICES);
  comprobarAlcance('raices', sinSombras(raices), [15, 26], [[15, 0, 'la sala de Maren']]);
  cerrado('raices', deDia(raices), [15, 26], [15, 18]); // the sleeping roots close the way by day
  comprobarAlcance('salaMaren', salaMaren, [15, 26], [[8, 10, 'el pilar noroeste'], [23, 20, 'el pilar sureste'], [15, 4, 'la reja']], [[15, 3], [16, 3]]);
  comprobarAlcance('salaMaren', salaMaren, [15, 26], [[15, 0, 'los cimientos']]);
  comprobarAlcance('cimientos', cimientos, [15, 26], [[15, 17, 'el borde de la grieta']]);
  cerrado('cimientos', sinSombras(cimientos), [15, 26], [15, 10]); // the platform is in the middle of the crack: only jumping
  const saltando = cimientos.map((f) => f.map((c) => (c === 'h' || c === 'Y' ? '.' : c)));
  comprobarAlcance('cimientos', sinSombras(saltando), [15, 26], [[8, 7, 'Bram'], [24, 6, 'el cofre'], [15, 0, 'la base de la torre']]);
  cerrado('cimientos', deDia(saltando), [15, 26], [24, 6]); // the chest is behind the sleeping roots
  comprobarAlcance('baseTorre', baseTorre, [15, 26], [[15, 6, 'la puerta de la torre']]);
  // the tower: the crack only with the boots; then the passage needs the night (bridge) and the day (brambles)
  cerrado('subida', sinSombras(subida), [15, 26], [15, 18]);
  const saltandoT = subida.map((f) => f.map((c) => (c === 'h' ? '.' : c)));
  comprobarAlcance('subida', saltandoT, [15, 26], [[6, 17, 'el bloque'], [6, 18, 'detrás del bloque']]);
  comprobarAlcance('subida', sinSombras(saltandoT), [15, 26], [[6, 6, 'la placa'], [15, 3, 'la reja']], [[6, 17]]);
  cerrado('subida', deDia(saltandoT), [15, 26], [6, 7], [[6, 17]]);
  cerrado('subida', saltandoT.map((f) => f.map((c) => (c === 'Y' ? '.' : c))), [15, 26], [6, 7], [[6, 17]]);
  comprobarAlcance('subida', sinSombras(saltandoT), [15, 26], [[15, 0, 'la cima']]);
  comprobarAlcance('cima', cima, [15, 26], [[15, 14, 'el centro de la cima'], [8, 14, 'el oeste'], [23, 14, 'el este']]);
}
comprobarAlcance('hostal', hostalDentro, [15, 18], [[15, 13, 'el mostrador de Marta'], [15, 19, 'la salida']]);
const BARRERA = [[16, 7], [17, 7]];
comprobarAlcance('galeria', galeria, [30, 17], [[4, 3, 'el cristal noroeste'], [27, 3, 'el cristal noreste'], [3, 24, 'el cristal suroeste'], [16, 8, 'la barrera'], [27, 24, 'el cofre de monedas']], BARRERA);
comprobarAlcance('galeria', galeria, [30, 17], [[15, 3, 'el cofre de la llave']]);
const ZARZAS = [[17, 21], [17, 12], [1, 18]];
comprobarAlcance('juncal', juncal, [30, 24], [[17, 23, 'la primera zarza']], ZARZAS);
comprobarAlcance('juncal', juncal, [30, 24], [[11, 7, 'Odo'], [0, 22, 'la salida al lago'], [23, 14, 'el hongo del este'], [6, 16, 'el hongo del oeste']]);
for (const [x, y] of ZARZAS) { // each bramble really closes the way
  let cerrado = true;
  try { comprobarAlcance('juncal', juncal, [30, 24], [[0, 22, '']], [[x, y]]); cerrado = false; } catch (e) { /* ok */ }
  if (!cerrado) throw new Error(`juncal: la zarza ${x},${y} no cierra el paso`);
}
comprobarAlcance('lago', lago, [29, 22], [[12, 9, 'el barquero'], [31, 23, 'la salida al Juncal']]);
const REJA_TEMPLO = [[15, 10], [16, 10]];
comprobarAlcance('templo', templo, [15, 25], [[28, 14, 'el cofre del brazalete'], [9, 15, 'la sala del puzle'], [1, 13, 'el fondo de la sala del puzle'], [15, 12, 'la reja']], REJA_TEMPLO);
comprobarAlcance('templo', templo, [15, 25], [[15, 3, 'la sala norte'], [15, 1, 'el pasillo al estanque']]);
comprobarAlcance('estanque', estanque, [15, 25], [[15, 6, 'el altar'], [15, 9, 'el borde norte del estanque'], [15, 16, 'el borde sur del estanque'], [15, 27, 'la salida']]);

// ---------------------------------------------------------------- zones (detailed style)
const lienzoBosque = dibujarExterior(bosque);
// background palettes: the first 5 (ground, foliage, rock, flowers, water) + the ones each zone needs
const PALETAS_BASE = ARTE.PALETAS_BG.slice(0, 5);
const PALETA_MUELLE = ['W0', 'W1', 'W2', 'W3', 'T0', 'T1', 'T2', 'K', 'E1', 'E2', 'G0', 'G1', 'G2', 'G3', 'Fw'];
const rBosque = escribirZona('zona0', bosque, SNES.convertirFondo(lienzoBosque, ARTE.COLORES, PALETAS_EXTERIOR, 'xH1', 1));
const lienzoAldea = dibujarExterior(aldea);
const rAldea = escribirZona('zona1', aldea, SNES.convertirFondo(lienzoAldea, ARTE.COLORES, PALETAS_EXTERIOR, 'xH1', 1)); // + house and fountain
const cuevaDibujada = dibujarCueva(cueva);
const rCueva = escribirZona('zona2', cueva, SNES.convertirFondo(cuevaDibujada.escena, ARTE.COLORES, cuevaDibujada.paletas, 'K', 1));
const santuarioDibujado = dibujarCueva(santuario);
const rSantuario = escribirZona('zona3', santuario, SNES.convertirFondo(santuarioDibujado.escena, ARTE.COLORES, santuarioDibujado.paletas, 'K', 1));
const lienzoLago = dibujarExterior(lago);
const rLago = escribirZona('zona4', lago, SNES.convertirFondo(lienzoLago, ARTE.COLORES, PALETAS_EXTERIOR, 'xH1', 1));
const temploDibujado = dibujarCueva(templo, 'templo');
const rTemplo = escribirZona('zona5', templo, SNES.convertirFondo(temploDibujado.escena, ARTE.COLORES, temploDibujado.paletas, 'K', 1));
const galeriaDibujada = dibujarCueva(galeria);
const rGaleria = escribirZona('zona7', galeria, SNES.convertirFondo(galeriaDibujada.escena, ARTE.COLORES, galeriaDibujada.paletas, 'K', 1));
const lienzoJuncal = dibujarExterior(juncal);
const rJuncal = escribirZona('zona8', juncal, SNES.convertirFondo(lienzoJuncal, ARTE.COLORES, PALETAS_EXTERIOR, 'xH1', 1));
const herreriaDibujada = dibujarInterior(herreria);
const rHerreria = escribirZona('zona9', herreria, SNES.convertirFondo(herreriaDibujada.escena, ARTE.COLORES, herreriaDibujada.paletas, 'K', 1));
const hostalDibujado = dibujarInterior(hostalDentro);
const rHostal = escribirZona('zona10', hostalDentro, SNES.convertirFondo(hostalDibujado.escena, ARTE.COLORES, hostalDibujado.paletas, 'K', 1));
const lienzoLadera = dibujarExterior(ladera);
const rLadera = escribirZona('zona11', ladera, SNES.convertirFondo(lienzoLadera, ARTE.COLORES, PALETAS_EXTERIOR, 'xH1', 1));
const ruinasDibujadas = dibujarCueva(ruinas, 'ruinas');
const rRuinas = escribirZona('zona12', ruinas, SNES.convertirFondo(ruinasDibujadas.escena, ARTE.COLORES, ruinasDibujadas.paletas, 'K', 1));
const oscuraDibujada = dibujarCueva(oscura, 'ruinas');
const rOscura = escribirZona('zona13', oscura, SNES.convertirFondo(oscuraDibujada.escena, ARTE.COLORES, oscuraDibujada.paletas, 'K', 1));
const gnomonDibujada = dibujarCueva(salaGnomon, 'ruinas');
const rGnomon = escribirZona('zona14', salaGnomon, SNES.convertirFondo(gnomonDibujada.escena, ARTE.COLORES, gnomonDibujada.paletas, 'K', 1));
const lienzoSendero = dibujarExterior(sendero);
const rSendero = escribirZona('zona15', sendero, SNES.convertirFondo(lienzoSendero, ARTE.COLORES, PALETAS_EXTERIOR, 'xH1', 1));
const lienzoCumbre = dibujarExterior(cumbre);
const rCumbre = escribirZona('zona16', cumbre, SNES.convertirFondo(lienzoCumbre, ARTE.COLORES, PALETAS_EXTERIOR, 'xH1', 1));
const estanqueDibujado = dibujarCueva(estanque, 'templo');
const rEstanque = escribirZona('zona6', estanque, SNES.convertirFondo(estanqueDibujado.escena, ARTE.COLORES, estanqueDibujado.paletas, 'K', 1));
// EPISODE 6: winter zones (dusk colors; the plain, the forest and the den also have a night palette)
const E6 = require('./arte_episodio6');
const PALETAS_INVIERNO = [...PALETAS_EXTERIOR.slice(0, 5), PALETAS_EXTERIOR[6], E6.PALETA_SOMBRA];
function zonaInvierno(nombre, z, hielo, conNoche) {
  const lienzo = dibujarExterior(z);
  E6.sombras(lienzo, z);
  const pals = conNoche ? PALETAS_INVIERNO : PALETAS_EXTERIOR;
  const r = escribirZona(nombre, z, SNES.convertirFondo(lienzo, E6.colores('dia', hielo), pals, 'xH1', 1));
  SNES.guardarPNG(path.join(SALIDA, `vista_${nombre}.png`), lienzo, E6.colores('dia', hielo), 0, 0, 512, 448, 1);
  if (conNoche) {
    guardar(nombre + 'n.pal', SNES.convertirFondo(lienzo, E6.colores('noche', hielo), pals, 'xH1', 1).pal);
    SNES.guardarPNG(path.join(SALIDA, `vista_${nombre}_noche.png`), lienzo, E6.colores('noche', hielo), 0, 0, 512, 448, 1);
  }
  if (r.numTiles > 1000) throw new Error(`La zona ${nombre} no cabe en la memoria de vídeo`);
  return r;
}
zonaInvierno('zona19', llanura, false, true);
zonaInvierno('zona20', velaluna, false, false);
zonaInvierno('zona21', cristal, true, true);
zonaInvierno('zona22', guarida, false, true);
// EPISODE 7: the caverns of the roots (every one with day and night)
const E7 = require('./arte_episodio7');
const PALETAS_RAICES = [...PALETAS_EXTERIOR.slice(0, 5), PALETAS_EXTERIOR[6], E7.PALETA_SOMBRA];
function zonaRaices(nombre, z) {
  const lienzo = dibujarExterior(z);
  E7.raices(lienzo, z);
  const r = escribirZona(nombre, z, SNES.convertirFondo(lienzo, E7.colores('dia'), PALETAS_RAICES, 'xH1', 1));
  SNES.guardarPNG(path.join(SALIDA, `vista_${nombre}.png`), lienzo, E7.colores('dia'), 0, 0, 512, 448, 1);
  guardar(nombre + 'n.pal', SNES.convertirFondo(lienzo, E7.colores('noche'), PALETAS_RAICES, 'xH1', 1).pal);
  SNES.guardarPNG(path.join(SALIDA, `vista_${nombre}_noche.png`), lienzo, E7.colores('noche'), 0, 0, 512, 448, 1);
  if (r.numTiles > 1000) throw new Error(`La zona ${nombre} no cabe en la memoria de vídeo`);
  return r;
}
zonaRaices('zona23', raices);
zonaRaices('zona24', salaMaren);
zonaRaices('zona25', cimientos);
zonaRaices('zona26', baseTorre);
const E8 = require('./arte_episodio8');
function zonaTorre(nombre, z, alba) {
  const lienzo = dibujarExterior(z);
  E7.raices(lienzo, z);
  const r = escribirZona(nombre, z, SNES.convertirFondo(lienzo, E8.colores('dia'), PALETAS_RAICES, 'xH1', 1));
  SNES.guardarPNG(path.join(SALIDA, `vista_${nombre}.png`), lienzo, E8.colores('dia'), 0, 0, 512, 448, 1);
  guardar(nombre + 'n.pal', SNES.convertirFondo(lienzo, E8.colores('noche'), PALETAS_RAICES, 'xH1', 1).pal);
  SNES.guardarPNG(path.join(SALIDA, `vista_${nombre}_noche.png`), lienzo, E8.colores('noche'), 0, 0, 512, 448, 1);
  if (alba) { // the real dawn, at the end
    guardar(nombre + 'a.pal', SNES.convertirFondo(lienzo, E8.colores('alba'), PALETAS_RAICES, 'xH1', 1).pal);
    SNES.guardarPNG(path.join(SALIDA, `vista_${nombre}_alba.png`), lienzo, E8.colores('alba'), 0, 0, 512, 448, 1);
  }
  if (r.numTiles > 1000) throw new Error(`La zona ${nombre} no cabe en la memoria de vídeo`);
  return r;
}
zonaTorre('zona27', subida);
zonaTorre('zona28', cima, true);
// EPISODE 5: Brezal frozen in white light. Zones 17 (village) and 18 (forest) use the graphics,
// map and collisions of zones 1 and 0; only the palette changes (burnt white).
function blanquearPal(buf, f = 0.62) {
  const b = Buffer.from(buf);
  for (let k = 0; k < b.length; k += 2) {
    const v = b.readUInt16LE(k);
    const r = Math.round((v & 31) * (1 - f) + 31 * f), g = Math.round(((v >> 5) & 31) * (1 - f) + 30 * f), bl = Math.round(((v >> 10) & 31) * (1 - f) + 27 * f);
    b.writeUInt16LE(r | (g << 5) | (bl << 10), k);
  }
  return b;
}
guardar('zona17.pal', blanquearPal(rAldea.pal));
guardar('zona18.pal', blanquearPal(rBosque.pal));
// EPISODE 8, the epilogue: Brezal (zone 29 = the village again) at the first real dawn
function albaPal(buf) {
  const b = Buffer.from(buf);
  for (let k = 0; k < b.length; k += 2) {
    const v = b.readUInt16LE(k);
    const r = Math.min(31, Math.round((v & 31) * 0.86 + 4)), g = Math.min(31, Math.round(((v >> 5) & 31) * 0.82 + 3)), bl = Math.min(31, Math.round(((v >> 10) & 31) * 0.8 + 6));
    b.writeUInt16LE(r | (g << 5) | (bl << 10), k);
  }
  return b;
}
guardar('zona29.pal', albaPal(rAldea.pal));
// title screen: one static illustration (256x224) on BG1
const titulo = dibujarTitulo();
const rTitulo = SNES.convertirFondo(titulo.lienzo, ARTE.COLORES, titulo.paletas, 'SK0', 1);
guardar('titulo.pic', rTitulo.pic);
guardar('titulo.map', rTitulo.map);
guardar('titulo.pal', rTitulo.pal);
console.log(`  titulo: ${rTitulo.numTiles} tiles, ${rTitulo.pal.length / 32} paletas`);
for (const [nombre, r] of [['bosque', rBosque], ['aldea', rAldea], ['cueva', rCueva], ['santuario', rSantuario], ['lago', rLago], ['templo', rTemplo], ['estanque', rEstanque], ['galeria', rGaleria], ['juncal', rJuncal], ['herreria', rHerreria], ['hostal', rHostal], ['ladera', rLadera], ['ruinas', rRuinas], ['oscura', rOscura], ['gnomon', rGnomon], ['sendero', rSendero], ['cumbre', rCumbre], ['titulo', rTitulo]]) {
  if (r.numTiles > 1000) throw new Error(`La zona ${nombre} no cabe en la memoria de vídeo (${r.numTiles} tiles)`);
}

// ---------------------------------------------------------------- sprites
// The SNES only gives 512 sprite tiles at a time (VRAM 0x6000-0x7FFF). They're split in two:
//  - COMMON (tiles 0-383, always loaded): sheet 128x192 with the hero, sword, effects and HUD.
//  - PER ZONE (tiles 384-511, loaded when entering each zone): sheet 128x64 with enemies,
//    villagers, objects or the boss.
// 32x32 frame k is at ((k%4)*32, (k/4)*32) and starts at tile (k/4)*64 + (k%4)*4.
// The 16x16 ones ("small") take up a quarter of a 32x32 cell.
//
// COMMON:  0-2 hero down, 3-5 up, 6-8 side, 9-11 attack (down, up, side)
//          12-14 wind-up, 16-18 trail of the swing (down, up, side)
//          15 small: puf 204, full heart 206, half 236, empty 238
//          19 small: big dust 268, small 270, big glint 300, small 302
//          20-21 small: sword at 8 angles 320 322 352 354 324 326 356 358
//          22 small: firefly 328, key 330, small heart 360, Amber Light 362
// PER ZONE (frames 24-31, tile 384 onwards):
//   forest:     24-25 beetle (palette 1)
//   village:    24-25 elder (3), 26-27 Marta (4), 28-29 Pip (5)
//   cave:       24-25 bat (1), 26-27 chest closed/open (3), 28 door (3), 30-31 beetle (4)
//   sanctuary:  Guardian 64x64: closed 24 25 / 28 29, open bottom half 30 31 (1);
//               26 Pip (5); 27 small: shards 396 398 (3)
// Sprite palettes: 0 hero, 2 UI and 5 Pip are common; 1, 3 and 4 change in each zone.
const ALDEANOS = require('./aldeanos');
const PJ = require('./personajes'); // the characters in the childlike style
const E1 = require('./arte_episodio1');
function pegarEn(hoja) {
  return (spr, x0, y0) => { for (let y = 0; y < spr.alto; y++) for (let x = 0; x < spr.ancho; x++) { const c = spr.px[y * spr.ancho + x]; if (c) ARTE.pon(hoja, x0 + x, y0 + y, c); } };
}
const celda = (k) => [(k % 4) * 32, Math.floor(k / 4) * 32];
function coloresDe(hoja, x0, y0, ancho, alto) { const s = new Set(); for (let y = y0; y < y0 + alto; y++) for (let x = x0; x < x0 + ancho; x++) { const c = hoja.px[y * hoja.ancho + x]; if (c) s.add(c); } return [...s]; }

// ---- common sheet
// the enemies, bosses and objects of the older art, brighter (childlike style)
require('./arte_mejoras'); require('./arte_episodio2'); require('./arte_episodio3');
require('./estilo').avivar(['M0', 'M1', 'M2', 'M3', 'M4', 'B0', 'B1', 'B2', 'MB0', 'MB1', 'MB2', 'MB3', 'QZ0', 'QZ1', 'QZ2', 'QZ3', 'QZ4', 'RN0', 'RN1', 'RN2', 'RN3', 'LC0', 'LC1', 'LC2', 'LC3', 'AN0', 'AN1', 'AN2', 'AN3', 'AN4', 'HG0', 'HG1', 'HG2', 'HG3', 'HS0', 'HS1', 'SP0', 'SP1', 'SP2', 'NY0', 'NY1', 'NY2', 'NY3', 'T0', 'T1', 'T2']);
const hoja = ARTE.lienzo(128, 192);
const pegar = pegarEn(hoja);
const marcos = [];
for (const dir of ['abajo', 'arriba', 'lado']) for (const paso of [0, 1, -1]) marcos.push(PJ.heroe(dir, paso));
for (const dir of ['abajo', 'arriba', 'lado']) marcos.push(PJ.heroe(dir, 0, true));
marcos.forEach((m, k) => pegar(m, ...celda(k)));
['abajo', 'arriba', 'lado'].forEach((dir, n) => pegar(PJ.heroe(dir, 0, 'preparar'), ...celda(12 + n)));
// The trails of the swing fill only a band of 32x16 (down, up) or 16x32 (side) of their 32x32
// frame: they are cut into 16x16 pieces, and the room left holds the shield, the bow and the arrow.
//   256 258: trail down (from y 8 of its frame)   260 262: trail up (from y 9)
//   288 290: trail side (from x 8; top, bottom)  292 294: shield of oak (front, side)
//   264 266: arrow (right, down)                  296 298: bow (horizontal, vertical)
//   332 362: shield reinforced (front, side)
function trozoTajo(spr, x0, y0, ancho, alto) {
  for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
    if (spr.px[y * 32 + x] && (x < x0 || x >= x0 + ancho || y < y0 || y >= y0 + alto)) throw new Error('la estela se sale de su banda');
  }
  return (dx, dy, tx, ty) => { const t = ARTE.lienzo(16, 16); for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) t.px[y * 16 + x] = spr.px[(y0 + ty + y) * 32 + x0 + tx + x]; pegar(t, dx, dy); };
}
{
  const ab = trozoTajo(ARTE.tajo('abajo'), 0, 8, 32, 16); ab(0, 128, 0, 0); ab(16, 128, 16, 0);
  const ar = trozoTajo(ARTE.tajo('arriba'), 0, 9, 32, 16); ar(32, 128, 0, 0); ar(48, 128, 16, 0);
  const la = trozoTajo(ARTE.tajo('lado'), 8, 0, 16, 32); la(0, 144, 0, 0); la(16, 144, 0, 16);
}
const IC = require('./iconos'); // HUD icons and effects in the childlike style
pegar(IC.escudoFrente(), 32, 144); pegar(IC.escudoLado(), 48, 144);
pegar(IC.flecha(), 64, 128); pegar(IC.flecha(true), 80, 128); pegar(IC.arco(), 64, 144); pegar(IC.arco(true), 80, 144);
pegar(IC.destello(), 96, 96); pegar(IC.corazon(2), 112, 96); pegar(IC.corazon(1), 96, 112); pegar(IC.corazon(0), 112, 112);
pegar(IC.polvo(true), 96, 128); pegar(IC.polvo(false), 112, 128); pegar(IC.brillo(true), 96, 144); pegar(IC.brillo(false), 112, 144);
[[0, 160], [16, 160], [0, 176], [16, 176], [32, 160], [48, 160], [32, 176], [48, 176]].forEach(([x, y], a) => pegar(PJ.espadaAngulo(a), x, y));
[[7, 7, 'W'], [8, 7, 'AM2'], [7, 8, 'AM2'], [8, 8, 'AM'], [6, 7, 'AM'], [9, 8, 'AM'], [7, 6, 'AM'], [8, 9, 'AM']].forEach(([x, y, c]) => ARTE.pon(hoja, 64 + x, 160 + y, c)); // firefly
pegar(IC.llave(), 80, 160); pegar(IC.corazonPequeno(), 64, 176); pegar(IC.escudoLado(true), 80, 176); // (the Amber Light went to the sanctuary sheet)
const E2 = require('./arte_episodio2');
pegar(IC.escudoFrente(true), 96, 160); pegar(IC.brazalete(), 112, 160); // 23 small: shield reinforced 332 (the Dew Light went to the pond sheet), bracelet 334
const MEJ = require('./arte_mejoras');
pegar(IC.moneda(), 96, 176); pegar(IC.saquito(), 112, 176); // coin 364, material pouch 366

const lienzoPip = ARTE.lienzo(64, 32);
pegarEn(lienzoPip)(PJ.pip(0), 0, 0);
pegarEn(lienzoPip)(PJ.pip(1), 32, 0);
const palPip = coloresDe(lienzoPip, 0, 0, 64, 32);
const palHeroe = [...new Set([...coloresDe(hoja, 0, 0, 128, 96), ...coloresDe(hoja, 0, 96, 96, 32), ...coloresDe(hoja, 0, 160, 64, 32)])];
const paletasComunes = [palHeroe, [], ARTE.UI_PAL, [], [], palPip, [], []];
const rComun = SNES.convertirSprites(hoja, ARTE.COLORES, paletasComunes, [
  { x: 0, y: 0, ancho: 128, alto: 96, paleta: 0 },
  { x: 0, y: 96, ancho: 96, alto: 32, paleta: 0 },
  { x: 96, y: 96, ancho: 32, alto: 32, paleta: 2 },
  { x: 0, y: 128, ancho: 96, alto: 32, paleta: 2 },
  { x: 96, y: 128, ancho: 32, alto: 32, paleta: 2 },
  { x: 0, y: 160, ancho: 64, alto: 32, paleta: 0 },
  { x: 64, y: 160, ancho: 64, alto: 32, paleta: 2 },
  { x: 96, y: 160, ancho: 32, alto: 32, paleta: 2 },
]);
if (rComun.numTiles !== 384) throw new Error(`La hoja común debe tener 384 tiles (tiene ${rComun.numTiles})`);
guardar('sprites_comun.pic', rComun.pic);
guardar('sprites_comun.pal', rComun.pal);
// Equipment: the sword is drawn with palette 6 (copy of the hero's with the blade recolored)
// and the armor changes the tunic colors of palette 0. Indices and colors for main.c:
const hex555 = (c) => '0x' + SNES.bgr555(c).toString(16).padStart(4, '0');
const idx = (c) => { const i = palHeroe.indexOf(c); if (i < 0) throw new Error('el héroe no usa ' + c); return i + 1; };
const HOJAS = [['W', 'C2', 'C1', 'C0'].map((c) => ARTE.COLORES[c]), ['#f0f4f8', '#b8c4d0', '#7888a0', '#3e4a5e'], ['#fff0ff', '#e8b0f8', '#b070e0', '#6a3a98']];
const TELAS = [['xC2', 'xC1', 'xC0'].map((c) => ARTE.COLORES[c]), ['#d09868', '#985e38', '#5a361e'], ['#90d8b0', '#40957a', '#1c5048']];
const equipoH = [
  '// GENERADO por herramientas/generar_graficos.js: no editar a mano.',
  '// Colors of the equipment (see aplicarEquipo in main.c)',
  `const u8 idxHoja[4] = {${['W', 'C2', 'C1', 'C0'].map(idx).join(', ')}};`,
  `const u16 colorHoja[12] = {${HOJAS.flat().map(hex555).join(', ')}};`,
  `const u8 idxTela[3] = {${['xC2', 'xC1', 'xC0'].map(idx).join(', ')}};`,
  `const u16 colorTela[9] = {${TELAS.flat().map(hex555).join(', ')}};`,
  '',
].join('\n');
fs.writeFileSync(path.join(RAIZ, 'src', 'equipo.h'), equipoH);
console.log(`  sprites comunes: ${rComun.numTiles} tiles, paletas héroe ${palHeroe.length} / UI ${ARTE.UI_PAL.length} / Pip ${palPip.length} colores`);

// ---- per-zone sheets (128x64): frames 24-31 -> cells 0-7 of the sheet
const hojasZona = [];
function hojaZona(nombre, colocar, regiones) {
  const h = ARTE.lienzo(128, 64), p = pegarEn(h);
  const enCelda = (k, spr, dy = 0) => { const [x, y] = celda(k - 24); p(spr, x, y + dy); };
  colocar(enCelda, p);
  // palettes 1, 3 and 4 with the colors of their regions (palette 5 = common Pip)
  const paletas = [[], [], ARTE.UI_PAL, [], [], palPip, [], []];
  for (const r of regiones) if (r.paleta !== 5) paletas[r.paleta] = [...new Set([...paletas[r.paleta], ...coloresDe(h, r.x, r.y, r.ancho, r.alto)])];
  const res = SNES.convertirSprites(h, ARTE.COLORES, paletas, regiones);
  const pal = Buffer.concat([res.pal.slice(32, 64), res.pal.slice(96, 128), res.pal.slice(128, 160)]);
  guardar(`sprites_${nombre}.pic`, res.pic);
  guardar(`sprites_${nombre}.pal`, pal);
  console.log(`  sprites ${nombre}: ${res.numTiles} tiles, paletas 1/3/4 de ${[1, 3, 4].map((n) => paletas[n].length).join(' / ')} colores`);
  hojasZona.push([nombre, h]);
}
const R = (k, paleta, ancho = 32, alto = 32) => { const [x, y] = celda(k - 24); return { x, y, ancho, alto, paleta }; };
hojaZona('zona0', (c, p) => { c(24, PJ.escarabajo(0)); c(25, PJ.escarabajo(1)); p(IC.diana(), 64, 0); p(IC.diana(true), 80, 0); }, [R(24, 1, 64), { x: 64, y: 0, ancho: 32, alto: 16, paleta: 3 }]); // target 392, hit 394
hojaZona('zona1', (c) => {
  c(24, PJ.anciano(0)); c(25, PJ.anciano(1)); c(26, PJ.marta(0)); c(27, PJ.marta(1)); c(28, PJ.pip(0)); c(29, PJ.pip(1));
  c(30, PJ.bram(0)); c(31, PJ.bram(1));
}, [R(24, 3, 64), R(26, 4, 64), R(28, 5, 64), R(30, 3, 64)]);
hojaZona('zona2', (c) => {
  c(24, E1.murcielago(0)); c(25, E1.murcielago(1)); c(26, E1.cofre(false)); c(27, E1.cofre(true)); c(28, E1.puerta());
  c(30, PJ.escarabajo(0)); c(31, PJ.escarabajo(1));
}, [R(24, 1, 64), R(26, 3, 64), R(28, 3), R(30, 4, 64)]);
hojaZona('zona3', (c, p) => {
  const cerrado = E1.guardian(false), abierto = E1.guardian(true);
  p(cerrado, 0, 0); // frames 24 25 / 28 29
  const mitadAbajo = ARTE.lienzo(64, 32);
  for (let y = 0; y < 32; y++) for (let x = 0; x < 64; x++) mitadAbajo.px[y * 64 + x] = abierto.px[(y + 32) * 64 + x];
  p(mitadAbajo, 64, 32); // frames 30 31
  c(26, PJ.pip(0));
  p(E1.esquirla(0), 96, 0); p(E1.esquirla(1), 112, 0); p(IC.cristalAmbar(), 96, 16); // the Amber Light 428
}, [{ x: 0, y: 0, ancho: 64, alto: 64, paleta: 1 }, { x: 64, y: 32, ancho: 64, alto: 32, paleta: 1 }, R(26, 5), { x: 96, y: 0, ancho: 32, alto: 32, paleta: 3 }]);
//   lake:     24-25 frog (1), 26-27 Bruno the boatman (3)
//   temple:   24-25 owl (1), 26-27 chest (3), 28 grille (3), 29 block (3), 30-31 Nyra (4)
//   pond:     24 eel head closed, 25 open, 28 neck (1); 26 small: drop 392 394, ripple 424 426 (3)
hojaZona('zona4', (c) => { c(24, E2.rana(0), 3); c(25, E2.rana(1), 3); c(26, PJ.barquero(0)); c(27, PJ.barquero(1)); }, [R(24, 1, 64), R(26, 3, 64)]);
hojaZona('zona5', (c) => {
  c(24, E2.lechuza(0)); c(25, E2.lechuza(1)); c(26, E1.cofre(false)); c(27, E1.cofre(true)); c(28, E2.reja()); c(29, E2.bloque()); c(30, PJ.nyra(0)); c(31, MEJ.estatua());
}, [R(24, 1, 64), R(26, 3, 64), R(28, 3, 64), R(30, 4), R(31, 1)]); // 31: stone statue (Nyra has 1 frame)
//   gallery:  24-25 bat (1), 26-27 chest (3), 28 small: switch off 448, on 450 (1), 29 barrier (1), 30-31 beetle (4)
//   marsh:    24-25 frog (1), 26-27 mushroom (4), 28-29 Odo (3), 30 small: bramble 456 (1), spore 458 488 (4)
hojaZona('zona7', (c, p) => {
  c(24, E1.murcielago(0)); c(25, E1.murcielago(1)); c(26, E1.cofre(false)); c(27, E1.cofre(true));
  p(MEJ.interruptor(false), 0, 32); p(MEJ.interruptor(true), 16, 32); c(29, MEJ.barrera());
  c(30, PJ.escarabajo(0)); c(31, PJ.escarabajo(1));
}, [R(24, 1, 64), R(26, 3, 64), R(28, 1, 64), R(30, 4, 64)]);
hojaZona('zona8', (c, p) => {
  c(24, E2.rana(0), 3); c(25, E2.rana(1), 3); c(26, MEJ.hongo(0)); c(27, MEJ.hongo(1)); c(28, PJ.odo(0)); c(29, PJ.odo(1));
  p(MEJ.zarza(), 64, 32); p(MEJ.espora(0), 80, 32); p(MEJ.espora(1), 64, 48);
}, [R(24, 1, 64), R(26, 4, 64), R(28, 3, 64), { x: 64, y: 32, ancho: 16, alto: 16, paleta: 1 }, { x: 80, y: 32, ancho: 16, alto: 16, paleta: 4 }, { x: 64, y: 48, ancho: 16, alto: 16, paleta: 4 }]);
//   forge:    24 small: iron sword 384, leather armor 386 (1); 30-31 Bram (3)
//   inn:      26-27 Marta (4)
hojaZona('zona9', (c, p) => { p(MEJ.iconoEspada(), 0, 0); p(MEJ.iconoCota(), 16, 0); p(IC.escudoFrente(), 0, 16); p(IC.arco(true), 16, 16); p(IC.flecha(), 32, 0); c(30, PJ.bram(0)); c(31, PJ.bram(1)); }, [{ x: 0, y: 0, ancho: 32, alto: 16, paleta: 1 }, { x: 0, y: 16, ancho: 32, alto: 16, paleta: 4 }, { x: 32, y: 0, ancho: 16, alto: 16, paleta: 4 }, R(30, 3, 64)]); // shelves: 384 386 (1), shield 416, bow 418, arrows 388 (4)
hojaZona('zona10', (c) => { c(26, PJ.marta(0)); c(27, PJ.marta(1)); }, [R(26, 4, 64)]);
//   slope:    24-25 beetle (1), 31 sandstone statue (3)
//   ruins:    24 gnomon (1), 25 small: sun stone off 388, lit 390, shadow 420 (1), 26-27 chest (3), 28 sun door (1), 31 statue (1)
//   dark:     24-25 bat (1), 26-27 chest (3), 28 false wall (4)
//   gnomon:   Sentinel 64x64 24 25 / 28 29 (1); 26 small: eye 392 (3), orb 394 424 (4), stone 426 (3); 27 Nyra (4)
const E3 = require('./arte_episodio3');
//   path:     24-25 rock goat (1), 26-27 chest (3), 28 small: wind 448 450 (4)
//   summit:   26 small: orb 394 424 (4), Wind Light 426 (3); 27 Nyra (4); 28 small: wind 448 450 (1)
hojaZona('zona15', (c, p) => { c(24, PJ.cabra(0)); c(25, PJ.cabra(1)); c(26, E1.cofre(false)); c(27, E1.cofre(true)); p(PJ.racha(0), 0, 32); p(PJ.racha(1), 16, 32); },
  [R(24, 1, 64), R(26, 3, 64), { x: 0, y: 32, ancho: 32, alto: 16, paleta: 4 }]);
hojaZona('zona16', (c, p) => { p(E3.orbe(0), 80, 0); p(E3.orbe(1), 64, 16); p(PJ.luzViento(), 80, 16); c(27, PJ.nyra(0)); p(PJ.racha(0), 0, 32); p(PJ.racha(1), 16, 32); },
  [{ x: 80, y: 0, ancho: 16, alto: 16, paleta: 4 }, { x: 64, y: 16, ancho: 16, alto: 16, paleta: 4 }, { x: 80, y: 16, ancho: 16, alto: 16, paleta: 3 }, R(27, 4), { x: 0, y: 32, ancho: 32, alto: 16, paleta: 1 }]);
//   frozen village: 24-25 Tobías (3), 26 Marta frozen, 27 Bram frozen (4); palette 1 = the hero in light (the Reflection)
//   frozen forest:  26 Pip (5), 30 Nyra (4)
const luminancia = (hex) => (parseInt(hex.slice(1, 3), 16) * 0.3 + parseInt(hex.slice(3, 5), 16) * 0.59 + parseInt(hex.slice(5, 7), 16) * 0.11) / 255;
Object.assign(ARTE.COLORES, { BL0: '#7c88a8', BL1: '#b8c4dc', BL2: '#e0e6f2', BL3: '#fcfcff' });
const congelar = (spr) => ({ ...spr, px: spr.px.map((c) => { if (!c) return c; const l = luminancia(ARTE.COLORES[c]); return l < 0.25 ? 'BL0' : l < 0.5 ? 'BL1' : l < 0.75 ? 'BL2' : 'BL3'; }) });
hojaZona('zona17', (c) => { c(24, PJ.anciano(0)); c(25, PJ.anciano(1)); c(26, congelar(PJ.marta(0))); c(27, congelar(PJ.bram(0))); }, [R(24, 3, 64), R(26, 4, 64)]);
{ // palette 1: the hero's colors (same order) turned into light: dark gold outlines, cream and white
  const f = path.join(SALIDA, 'sprites_zona17.pal'), pal = fs.readFileSync(f);
  const mezcla = (a, b, t) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
  pal.fill(0, 0, 32);
  palHeroe.forEach((c, i) => pal.writeUInt16LE(SNES.bgr555(mezcla('#a87c20', '#fffbea', Math.pow(luminancia(ARTE.COLORES[c]), 0.6))), (i + 1) * 2));
  fs.writeFileSync(f, pal);
}
hojaZona('zona18', (c) => { c(26, PJ.pip(0)); c(30, PJ.nyra(0)); }, [R(26, 5), R(30, 4)]);
//   plain and crystal forest: 24-25 frost wolf (1), 26-27 spirit of stolen light (4)
//   Velaluna: 24 Nyra (4), 25 Pip (5), 26-27 Ilse (3)
//   den: the Wolf 64x64 24 25 / 28 29, howling top half 26 27 (1); 30 small: ice shards 456 458 (3)
for (const z of ['zona19', 'zona21']) hojaZona(z, (c) => { c(24, E6.lobo(0)); c(25, E6.lobo(1)); c(26, E6.espiritu(0)); c(27, E6.espiritu(1)); }, [R(24, 1, 64), R(26, 4, 64)]);
hojaZona('zona20', (c) => { c(24, PJ.nyra(0)); c(25, PJ.pip(0)); c(26, E6.ilse(PJ.marta(0))); c(27, E6.ilse(PJ.marta(1))); }, [R(24, 4), R(25, 5), R(26, 3, 64)]);
hojaZona('zona22', (c, p) => {
  p(E6.loboGrande(false), 0, 0);
  const aullido = E6.loboGrande(true), mitad = ARTE.lienzo(64, 32);
  for (let y = 0; y < 32; y++) for (let x = 0; x < 64; x++) mitad.px[y * 64 + x] = aullido.px[y * 64 + x];
  p(mitad, 64, 0);
  p(E1.esquirla(0), 64, 32); p(E1.esquirla(1), 80, 32);
}, [{ x: 0, y: 0, ancho: 128, alto: 32, paleta: 1 }, { x: 0, y: 32, ancho: 64, alto: 32, paleta: 1 }, { x: 64, y: 32, ancho: 32, alto: 16, paleta: 3 }]);
//   roots:        24 Nyra (4), 25 Pip (5), 26 Marta frozen (4), 27 Marta (3), 28 grille, 29 block (3), 30-31 beetle (1)
//   hall of Maren: 24 Nyra (4), 25 Pip (5), 26-27 Maren (1), 28 grille (3), 29 small: shards 452 454 (3), glow 484 486 (1)
//   foundations:  24-25 bat (1), 26-27 chest (3), 30 Bram frozen (4), 31 Bram (3)
//   base of the tower: 24-25 Corvin (1), 26 small: shield 392 (1), 28 small: shards 448 450 (3)
{
  const E7 = require('./arte_episodio7');
  hojaZona('zona23', (c) => {
    c(24, PJ.nyra(0)); c(25, PJ.pip(0)); c(26, congelar(PJ.marta(0)));
    c(28, E2.reja()); c(29, E2.bloque()); c(30, PJ.escarabajo(0)); c(31, PJ.escarabajo(1));
  }, [R(24, 4), R(25, 5), R(26, 4), R(28, 3, 64), R(30, 1, 64)]);
  hojaZona('zona24', (c, p) => {
    c(24, PJ.nyra(0)); c(25, PJ.pip(0)); c(26, E7.maren(0)); c(27, E7.maren(1)); c(28, E2.reja());
    p(E1.esquirla(0), 32, 32); p(E1.esquirla(1), 48, 32); p(E7.resplandor(0), 32, 48); p(E7.resplandor(1), 48, 48);
  }, [R(24, 4), R(25, 5), R(26, 1, 64), R(28, 3), { x: 32, y: 32, ancho: 32, alto: 16, paleta: 3 }, { x: 32, y: 48, ancho: 32, alto: 16, paleta: 1 }]);
  hojaZona('zona25', (c) => {
    c(24, E1.murcielago(0)); c(25, E1.murcielago(1)); c(26, E1.cofre(false)); c(27, E1.cofre(true));
    c(30, congelar(PJ.bram(0)));
  }, [R(24, 1, 64), R(26, 3, 64), R(30, 4)]);
  hojaZona('zona26', (c, p) => {
    c(24, E7.corvin(0)); c(25, E7.corvin(1)); p(E7.escudo(), 64, 0);
    p(E1.esquirla(0), 0, 32); p(E1.esquirla(1), 16, 32);
  }, [R(24, 1, 64), { x: 64, y: 0, ancho: 16, alto: 16, paleta: 1 }, { x: 0, y: 32, ancho: 32, alto: 16, paleta: 3 }]);
}
//   tower:    26-27 spirit (4), 28 grille (3), 29 block (3)
//   summit:   24 25 / 28 29 the Custodian (1), 26 Tobías (3), 27 small: shards 396 398 (3), 30 small: the Lights 456 458 488 490 (4)
//   epilogue: 24 Nyra (4), 25 Pip (5), 26-27 Marta (1), 28-29 Bram (3)
{
  const E8 = require('./arte_episodio8');
  hojaZona('zona27', (c) => { c(26, E6.espiritu(0)); c(27, E6.espiritu(1)); c(28, E2.reja()); c(29, E2.bloque()); }, [R(26, 4, 64), R(28, 3, 64)]);
  hojaZona('zona28', (c, p) => {
    p(E8.custodio(0), 0, 0); c(26, E8.tobiasRendido());
    p(E1.esquirla(0), 96, 0); p(E1.esquirla(1), 112, 0);
    p(E8.luz(0), 64, 32); p(E8.luz(1), 80, 32); p(E8.luz(2), 64, 48); p(E8.luz(3), 80, 48);
  }, [{ x: 0, y: 0, ancho: 64, alto: 64, paleta: 1 }, R(26, 3), { x: 96, y: 0, ancho: 32, alto: 16, paleta: 3 }, { x: 64, y: 32, ancho: 32, alto: 32, paleta: 4 }]);
  hojaZona('zona29', (c) => {
    c(24, PJ.nyra(0)); c(25, PJ.pip(0)); c(26, PJ.marta(0)); c(27, PJ.marta(1)); c(28, PJ.bram(0)); c(29, PJ.bram(1));
  }, [R(24, 4), R(25, 5), R(26, 1, 64), R(28, 3, 64)]);
}
hojaZona('zona11', (c) => { c(24, PJ.escarabajo(0)); c(25, PJ.escarabajo(1)); c(31, MEJ.estatua(true)); }, [R(24, 1, 64), R(31, 3)]);
hojaZona('zona12', (c, p) => {
  c(24, E3.gnomon()); p(E3.piedraSol(false), 32, 0); p(E3.piedraSol(true), 48, 0); p(E3.sombra(), 32, 16);
  c(26, E1.cofre(false)); c(27, E1.cofre(true)); c(28, E3.puertaSol()); c(31, MEJ.estatua(true));
}, [R(24, 1, 64), R(26, 3, 64), R(28, 1), R(31, 1)]);
hojaZona('zona13', (c) => { c(24, E1.murcielago(0)); c(25, E1.murcielago(1)); c(26, E1.cofre(false)); c(27, E1.cofre(true)); c(28, E3.muroFalso()); }, [R(24, 1, 64), R(26, 3, 64), R(28, 4)]);
hojaZona('zona14', (c, p) => {
  p(E3.centinela(), 0, 0); // frames 24 25 / 28 29
  p(E3.ojoCentinela(), 64, 0); p(E3.orbe(0), 80, 0); p(E3.orbe(1), 64, 16); p(E1.esquirla(0), 80, 16);
  c(27, PJ.nyra(0));
}, [{ x: 0, y: 0, ancho: 64, alto: 64, paleta: 1 }, { x: 64, y: 0, ancho: 16, alto: 16, paleta: 3 }, { x: 80, y: 0, ancho: 16, alto: 16, paleta: 4 }, { x: 64, y: 16, ancho: 16, alto: 16, paleta: 4 }, { x: 80, y: 16, ancho: 16, alto: 16, paleta: 3 }, R(27, 4)]);
hojaZona('zona6', (c, p) => {
  c(24, E2.anguilaCabeza(false)); c(25, E2.anguilaCabeza(true)); c(28, E2.anguilaCuello());
  p(E2.gota(0), 64, 0); p(E2.gota(1), 80, 0); p(E2.onda(0), 64, 16); p(E2.onda(1), 80, 16); p(IC.cristalRocio(), 96, 0); // the Dew Light 396
}, [R(24, 1, 64), R(28, 1), { x: 64, y: 0, ancho: 32, alto: 32, paleta: 3 }, { x: 96, y: 0, ancho: 16, alto: 16, paleta: 4 }]);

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
{ const t = []; for (let c = 32; c < 128; c++) { const ch = String.fromCharCode(c); t.push(fuente.indiceLetra[ch] || fuente.indiceLetra[' ']); } cabeceraC += `
// Font tile of each ASCII character (32..127), for the menus
const u8 letraTile[96] = {${t.join(', ')}};
`; }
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
SNES.guardarPNG(path.join(SALIDA, 'vista_zona3.png'), santuarioDibujado.escena, ARTE.COLORES, 0, 0, 512, 448, 1);
SNES.guardarPNG(path.join(SALIDA, 'vista_zona4.png'), lienzoLago, ARTE.COLORES, 0, 0, 512, 448, 1);
SNES.guardarPNG(path.join(SALIDA, 'vista_zona5.png'), temploDibujado.escena, ARTE.COLORES, 0, 0, 512, 448, 1);
SNES.guardarPNG(path.join(SALIDA, 'vista_zona6.png'), estanqueDibujado.escena, ARTE.COLORES, 0, 0, 512, 448, 1);
SNES.guardarPNG(path.join(SALIDA, 'vista_zona7.png'), galeriaDibujada.escena, ARTE.COLORES, 0, 0, 512, 448, 1);
SNES.guardarPNG(path.join(SALIDA, 'vista_zona8.png'), lienzoJuncal, ARTE.COLORES, 0, 0, 512, 448, 1);
SNES.guardarPNG(path.join(SALIDA, 'vista_zona9.png'), herreriaDibujada.escena, ARTE.COLORES, 0, 0, 512, 448, 1);
SNES.guardarPNG(path.join(SALIDA, 'vista_zona10.png'), hostalDibujado.escena, ARTE.COLORES, 0, 0, 512, 448, 1);
for (const [k, lz] of [[11, lienzoLadera], [12, ruinasDibujadas.escena], [13, oscuraDibujada.escena], [14, gnomonDibujada.escena]]) SNES.guardarPNG(path.join(SALIDA, `vista_zona${k}.png`), lz, ARTE.COLORES, 0, 0, 512, 448, 1);
SNES.guardarPNG(path.join(SALIDA, 'vista_zona15.png'), lienzoSendero, ARTE.COLORES, 0, 0, 512, 448, 1);
SNES.guardarPNG(path.join(SALIDA, 'vista_zona16.png'), lienzoCumbre, ARTE.COLORES, 0, 0, 512, 448, 1);
SNES.guardarPNG(path.join(SALIDA, 'vista_titulo.png'), titulo.lienzo, ARTE.COLORES, 0, 0, 256, 224, 3);
SNES.guardarPNG(path.join(SALIDA, 'vista_sprites.png'), hoja, ARTE.COLORES, 0, 0, 128, 192, 3, 'G2');
// Preview of the hero with the sword (swing and spin), the shield and the bow, placed with the
// same offsets as dibujar() in main.c (to fine-tune how the sword sits in the hand)
{
  // the sword offsets are read from main.c, so this preview follows any change there
  const leer = (n, k = 8) => fs.readFileSync(path.join(__dirname, '..', 'src', 'main.c'), 'utf8').match(new RegExp(n + '\\[' + k + '\\] = \\{([^}]*)\\}'))[1].split(',').map(Number);
  const angX = leer('angX'), angY = leer('angY');
  const espadaDY = leer('espadaDY');
  const barrido = leer('barrido', 12), preparar = leer('preparar', 4);
  const alcance = leer('alcancePinchazo', 'DURACION_PINCHAZO');
  const tileEspada = [320, 322, 352, 354, 324, 326, 356, 358];
  const CW = 64, CH = 72, HX = 24, HY = 32;
  const filas = [];
  // a sprite: tile of the common sheet, size, flip (1 horizontal, 2 vertical), order (lower = on top)
  const spr = (tile, x, y, tam, volteo, orden) => ({ tile, x, y, tam, volteo, orden });
  const heroe = (f, volteado) => spr(Math.floor(f / 4) * 64 + (f % 4) * 4, HX - 8, HY - 14, 32, volteado ? 1 : 0, 40);
  const espadaEn = (a, x, y) => spr(tileEspada[a], x, y + espadaDY[a], 16, 0, a >= 5 ? 44 : 36);
  const espada = (a) => espadaEn(a, HX + angX[a], HY + angY[a]);
  // the shield on the left arm (as in dibujar): in front (slot 24) or behind (176)
  const escudo = (dir, vol, alzado) => {
    if (dir === 0) return spr(292, HX + (alzado ? 0 : 7), HY + (alzado ? 1 : -2), 16, 0, 24);
    if (dir === 1) return spr(292, HX + (alzado ? 0 : -7), HY - (alzado ? 15 : 4), 16, 0, 176);
    const x = alzado ? 8 : 2;
    return spr(294, HX + (vol ? -x : x), HY - 2, 16, vol, 24);
  };
  const tajo = (dir, volteado) => {
    const n = dir === 2 ? (volteado ? 4 : 0) : dir === 0 ? 2 : 6;
    const x = HX + 8 + angX[n] - 16, y = HY + 2 + angY[n] - 16;
    if (dir === 2) return [spr(288, x + 8, y, 16, volteado, 48), spr(290, x + 8, y + 16, 16, volteado, 164)];
    const d = dir === 0 ? 8 : 9, t = dir === 0 ? 256 : 260;
    return [spr(t, x, y + d, 16, 0, 48), spr(t + 2, x + 16, y + d, 16, 0, 164)];
  };
  const dirs = [[0, 0], [1, 0], [2, 0], [2, 1]]; // down, up, right, left
  for (const [dir, vol] of dirs) {
    const base = dir === 0 ? 0 : dir === 1 ? 3 : vol ? 9 : 6;
    const fila = [];
    // the swing (the second blow of the combo; on its own it starts with the wind-up)
    for (const t of [0, 5, 8, 11]) {
      const a = t < 4 ? preparar[base / 3] : t < 7 ? barrido[base] : t < 10 ? barrido[base + 1] : barrido[base + 2];
      const c = [heroe((t < 4 ? 12 : 9) + dir, vol), espada(a), escudo(dir, vol, false)];
      if (t >= 4 && t < 10) c.push(...tajo(dir, vol));
      fila.push(c);
    }
    // the stab: pulled back and thrust
    for (const t of [0, 4]) {
      const d = alcance[t], a = dir === 0 ? 2 : dir === 1 ? 6 : vol ? 4 : 0;
      const x = dir === 0 ? HX - 4 : dir === 1 ? HX + 4 : HX + (vol ? -d : d), y = dir === 0 ? HY + d : dir === 1 ? HY - d : HY;
      fila.push([heroe((t < 2 ? 12 : 9) + dir, vol), espadaEn(a, x, y), escudo(dir, vol, false)]);
    }
    // the shield raised (R, or running), and the bow
    fila.push([heroe(dir * 3, vol), escudo(dir, vol, true)]);
    const c = [heroe(9 + dir, vol), escudo(dir, vol, false)];
    if (dir === 0) c.push(spr(296, HX, HY + 4, 16, 0, 36), spr(266, HX + 1, HY + 5, 16, 0, 168));
    else if (dir === 1) c.push(spr(296, HX, HY - 17, 16, 2, 44), spr(266, HX + 1, HY - 17, 16, 2, 168));
    else c.push(spr(298, HX + (vol ? -9 : 9), HY - 3, 16, vol, 36), spr(264, HX + (vol ? -10 : 10), HY - 3, 16, vol, 168));
    fila.push(c);
    filas.push(fila);
  }
  // the spin: the 8 angles, with the hero turned as in actualizarAtaque
  const giro = [];
  for (let a = 0; a < 8; a++) {
    const dir = (a === 0 || a === 4) ? 2 : a < 4 ? 0 : 1;
    const c = [heroe(9 + dir, a === 4), espada(a), escudo(dir, a === 4, false)];
    if (!(a & 1)) c.push(...tajo(dir, a === 4));
    giro.push(c);
  }
  filas.push(giro);
  const ancho = 8 * CW, alto = filas.length * CH;
  const vista = ARTE.lienzo(ancho, alto);
  for (let y = 0; y < alto; y++) for (let x = 0; x < ancho; x++) vista.px[y * ancho + x] = ((x >> 3) + (y >> 3)) & 1 ? 'G3' : 'G2';
  filas.forEach((fila, fy) => fila.forEach((celdaSpr, fx) => {
    const ox = fx * CW, oy = fy * CH;
    for (let k = ox; k < ox + CW; k++) ARTE.pon(vista, k, oy + HY + 15, 'G1'); // the ground line, under the feet
    [...celdaSpr].sort((a, b) => b.orden - a.orden).forEach((s) => {
      const sx = (s.tile % 16) * 8, sy = Math.floor(s.tile / 16) * 8;
      for (let y = 0; y < s.tam; y++) for (let x = 0; x < s.tam; x++) {
        const lx = s.volteo & 1 ? s.tam - 1 - x : x, ly = s.volteo & 2 ? s.tam - 1 - y : y;
        const c = hoja.px[(sy + ly) * 128 + sx + lx];
        const px = ox + s.x + x, py = oy + s.y + y;
        if (c && px >= ox && px < ox + CW && py >= oy && py < oy + CH) vista.px[py * ancho + px] = c;
      }
    });
  }));
  SNES.guardarPNG(path.join(SALIDA, 'vista_equipo.png'), vista, ARTE.COLORES, 0, 0, ancho, alto, 3);
  if (process.env.ZOOM) SNES.guardarPNG(process.env.ZOOM, vista, ARTE.COLORES, (+process.env.ZOOM_COL || 0) * CW, 0, 4 * CW, alto, 5);
}
for (const [nombre, h] of hojasZona) SNES.guardarPNG(path.join(SALIDA, `vista_sprites_${nombre}.png`), h, ARTE.COLORES, 0, 0, 128, 64, 3, 'G2');

console.log('Gráficos generados en graficos/');
