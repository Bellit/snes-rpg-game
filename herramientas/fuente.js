// Dialogue font (6x8 inside 8x8 tiles, with shadow) and text box frame.
// Text layer: BG3 in mode 1 = tiles of 4 colors (2bpp).
//   BG3 palette 0 (frame): 0 transparent, 1 background, 2 gold, 3 dark
//   BG3 palette 1 (text):  0 transparent, 1 background, 2 shadow, 3 letter
// Uppercase letters use rows 0-6; lowercase have the x-height at rows 2-6 and descenders at row 7,
// so the accents fit on top of the lowercase letters.

const G = {
  A: ['..##..', '.#..#.', '#....#', '#....#', '######', '#....#', '#....#'],
  B: ['#####.', '#....#', '#....#', '#####.', '#....#', '#....#', '#####.'],
  C: ['.####.', '#....#', '#.....', '#.....', '#.....', '#....#', '.####.'],
  D: ['####..', '#...#.', '#....#', '#....#', '#....#', '#...#.', '####..'],
  E: ['######', '#.....', '#.....', '#####.', '#.....', '#.....', '######'],
  F: ['######', '#.....', '#.....', '#####.', '#.....', '#.....', '#.....'],
  G: ['.####.', '#....#', '#.....', '#..###', '#....#', '#....#', '.####.'],
  H: ['#....#', '#....#', '#....#', '######', '#....#', '#....#', '#....#'],
  I: ['.###..', '..#...', '..#...', '..#...', '..#...', '..#...', '.###..'],
  J: ['...###', '....#.', '....#.', '....#.', '#...#.', '#...#.', '.###..'],
  K: ['#...#.', '#..#..', '#.#...', '##....', '#.#...', '#..#..', '#...#.'],
  L: ['#.....', '#.....', '#.....', '#.....', '#.....', '#.....', '######'],
  M: ['#....#', '##..##', '#.##.#', '#.##.#', '#....#', '#....#', '#....#'],
  N: ['#....#', '##...#', '#.#..#', '#..#.#', '#...##', '#....#', '#....#'],
  O: ['.####.', '#....#', '#....#', '#....#', '#....#', '#....#', '.####.'],
  P: ['#####.', '#....#', '#....#', '#####.', '#.....', '#.....', '#.....'],
  Q: ['.####.', '#....#', '#....#', '#....#', '#..#.#', '#...#.', '.###.#'],
  R: ['#####.', '#....#', '#....#', '#####.', '#..#..', '#...#.', '#....#'],
  S: ['.####.', '#....#', '#.....', '.####.', '.....#', '#....#', '.####.'],
  T: ['#####.', '..#...', '..#...', '..#...', '..#...', '..#...', '..#...'],
  U: ['#....#', '#....#', '#....#', '#....#', '#....#', '#....#', '.####.'],
  V: ['#....#', '#....#', '#....#', '#....#', '.#..#.', '.#..#.', '..##..'],
  W: ['#....#', '#....#', '#....#', '#.##.#', '#.##.#', '##..##', '#....#'],
  X: ['#....#', '.#..#.', '..##..', '..##..', '..##..', '.#..#.', '#....#'],
  Y: ['#...#.', '#...#.', '.#.#..', '..#...', '..#...', '..#...', '..#...'],
  Z: ['######', '....#.', '...#..', '..#...', '.#....', '#.....', '######'],
  a: ['......', '......', '.####.', '.....#', '.#####', '#....#', '.#####'],
  b: ['#.....', '#.....', '#####.', '#....#', '#....#', '#....#', '#####.'],
  c: ['......', '......', '.####.', '#.....', '#.....', '#.....', '.####.'],
  d: ['.....#', '.....#', '.#####', '#....#', '#....#', '#....#', '.#####'],
  e: ['......', '......', '.####.', '#....#', '######', '#.....', '.####.'],
  f: ['..###.', '.#....', '####..', '.#....', '.#....', '.#....', '.#....'],
  g: ['......', '......', '.#####', '#....#', '#....#', '.#####', '.....#', '.####.'],
  h: ['#.....', '#.....', '#####.', '#....#', '#....#', '#....#', '#....#'],
  i: ['..#...', '......', '.##...', '..#...', '..#...', '..#...', '.###..'],
  j: ['....#.', '......', '...##.', '....#.', '....#.', '....#.', '#...#.', '.###..'],
  k: ['#.....', '#.....', '#..#..', '#.#...', '##....', '#.#...', '#..#..'],
  l: ['.##...', '..#...', '..#...', '..#...', '..#...', '..#...', '.###..'],
  m: ['......', '......', '##.##.', '#.#.#.', '#.#.#.', '#.#.#.', '#.#.#.'],
  n: ['......', '......', '#####.', '#....#', '#....#', '#....#', '#....#'],
  o: ['......', '......', '.####.', '#....#', '#....#', '#....#', '.####.'],
  p: ['......', '......', '#####.', '#....#', '#....#', '#####.', '#.....', '#.....'],
  q: ['......', '......', '.#####', '#....#', '#....#', '.#####', '.....#', '.....#'],
  r: ['......', '......', '#.###.', '##....', '#.....', '#.....', '#.....'],
  s: ['......', '......', '.#####', '#.....', '.####.', '.....#', '#####.'],
  t: ['.#....', '.#....', '####..', '.#....', '.#....', '.#....', '..##..'],
  u: ['......', '......', '#....#', '#....#', '#....#', '#....#', '.#####'],
  v: ['......', '......', '#....#', '#....#', '.#..#.', '.#..#.', '..##..'],
  w: ['......', '......', '#....#', '#....#', '#.##.#', '#.##.#', '.#..#.'],
  x: ['......', '......', '#....#', '.#..#.', '..##..', '.#..#.', '#....#'],
  y: ['......', '......', '#....#', '#....#', '#....#', '.#####', '.....#', '.####.'],
  z: ['......', '......', '######', '....#.', '..##..', '.#....', '######'],
  0: ['.####.', '#...##', '#..#.#', '#.#..#', '##...#', '#....#', '.####.'],
  1: ['..#...', '.##...', '..#...', '..#...', '..#...', '..#...', '.###..'],
  2: ['.####.', '#....#', '.....#', '...##.', '.##...', '#.....', '######'],
  3: ['.####.', '#....#', '.....#', '..###.', '.....#', '#....#', '.####.'],
  4: ['...##.', '..#.#.', '.#..#.', '#...#.', '######', '....#.', '....#.'],
  5: ['######', '#.....', '#####.', '.....#', '.....#', '#....#', '.####.'],
  6: ['.####.', '#.....', '#.....', '#####.', '#....#', '#....#', '.####.'],
  7: ['######', '.....#', '....#.', '...#..', '..#...', '..#...', '..#...'],
  8: ['.####.', '#....#', '#....#', '.####.', '#....#', '#....#', '.####.'],
  9: ['.####.', '#....#', '#....#', '.#####', '.....#', '.....#', '.####.'],
  '.': ['......', '......', '......', '......', '......', '.##...', '.##...'],
  ',': ['......', '......', '......', '......', '......', '.##...', '..#...', '.#....'],
  ';': ['......', '......', '.##...', '.##...', '......', '.##...', '..#...', '.#....'],
  ':': ['......', '......', '.##...', '.##...', '......', '.##...', '.##...'],
  '!': ['.##...', '.##...', '.##...', '.##...', '.##...', '......', '.##...'],
  '¡': ['.##...', '......', '.##...', '.##...', '.##...', '.##...', '.##...'],
  '?': ['.####.', '#....#', '....#.', '...#..', '..#...', '......', '..#...'],
  '¿': ['..#...', '......', '..#...', '.#....', '#.....', '#....#', '.####.'],
  '-': ['......', '......', '......', '.####.', '......', '......', '......'],
  '>': ['.#....', '..#...', '...#..', '....#.', '...#..', '..#...', '.#....'], // menu cursor
  "'": ['..#...', '.#....', '......', '......', '......', '......', '......'],
  '"': ['.#.#..', '.#.#..', '......', '......', '......', '......', '......'],
  '(': ['...#..', '..#...', '.#....', '.#....', '.#....', '..#...', '...#..'],
  ')': ['.#....', '..#...', '...#..', '...#..', '...#..', '..#...', '.#....'],
  ' ': ['......'],
};
// Accented lowercase vowels, ñ and ü: base letter + accent on rows 0-1
const ACENTO = ['...#..', '..#...'];
const conArriba = (base, arriba) => [...arriba, ...G[base].slice(2)];
Object.assign(G, {
  'á': conArriba('a', ACENTO), 'é': conArriba('e', ACENTO), 'í': conArriba('i', ACENTO),
  'ó': conArriba('o', ACENTO), 'ú': conArriba('u', ACENTO),
  'ñ': conArriba('n', ['.##..#', '#..##.']), 'ü': conArriba('u', ['......', '.#..#.']),
});
// Uppercase letters with an accent have no room on top: written without the accent
const EQUIVALENTE = { 'Á': 'A', 'É': 'E', 'Í': 'I', 'Ó': 'O', 'Ú': 'U', 'Ñ': 'N', 'Ü': 'U', '…': '.', '«': '"', '»': '"' };

// ---------------------------------------------------------------- 2bpp tiles
function tile2bpp(pix) { // pix: 64 values 0..3
  const b = Buffer.alloc(16);
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
    const v = pix[y * 8 + x], bit = 7 - x;
    if (v & 1) b[y * 2] |= 1 << bit;
    if (v & 2) b[y * 2 + 1] |= 1 << bit;
  }
  return b;
}
function tileLetra(filas, fondo = 1) {
  const pix = new Array(64).fill(fondo), on = (x, y) => y >= 0 && y < filas.length && x >= 0 && x < 6 && filas[y][x] === '#';
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
    if (on(x - 1, y)) pix[y * 8 + x] = 3; // letter (shifted 1 px to the right)
    else if (on(x - 2, y - 1)) pix[y * 8 + x] = 2; // shadow
  }
  return tile2bpp(pix);
}

// Frame tiles: rounded corners, gold edges with a dark line inside
function tilesMarco() {
  const borde = (x, y) => { // pixel of a top-left corner
    if (x + y < 2) return 0; // rounded corner, transparent
    if (x === 0 || y === 0 || x + y === 2) return 3;
    if (x === 1 || y === 1) return 2;
    if (x === 2 || y === 2) return 3;
    return 1;
  };
  const esquina = (fx, fy) => { const p = []; for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) p.push(borde(fx ? 7 - x : x, fy ? 7 - y : y)); return tile2bpp(p); };
  const lado = (horizontal, invertido) => {
    const p = [];
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
      let d = horizontal ? y : x;
      if (invertido) d = 7 - d;
      p.push(d === 0 ? 3 : d === 1 ? 2 : d === 2 ? 3 : 1);
    }
    return tile2bpp(p);
  };
  // arrow "there's more" (small triangle pointing down)
  const flecha = []; for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
    const dentro = y >= 2 && y <= 5 && Math.abs(x - 3.5) <= (5 - y) + 0.5;
    flecha.push(dentro ? 2 : 1);
  }
  return {
    esquinaSI: esquina(false, false), esquinaSD: esquina(true, false), esquinaII: esquina(false, true), esquinaID: esquina(true, true),
    arriba: lado(true, false), abajo: lado(true, true), izquierda: lado(false, false), derecha: lado(false, true),
    relleno: tile2bpp(new Array(64).fill(1)), flecha: tile2bpp(flecha),
  };
}

// ---------------------------------------------------------------- whole set
// Tile 0 = transparent (empty layer). Frame tiles go first, then the letters.
const ORDEN_MARCO = ['esquinaSI', 'arriba', 'esquinaSD', 'izquierda', 'relleno', 'derecha', 'esquinaII', 'abajo', 'esquinaID', 'flecha'];
const CARACTERES = Object.keys(G);

function generarFuente() {
  const marco = tilesMarco();
  // uppercase letters with no background (transparent), for text on top of illustrations
  const MAYUSCULAS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'.split(''); // + digits
  const tiles = [tile2bpp(new Array(64).fill(0)), ...ORDEN_MARCO.map((k) => marco[k]), ...CARACTERES.map((c) => tileLetra(G[c])), ...MAYUSCULAS.map((c) => tileLetra(G[c], 0))];
  const indiceMarco = Object.fromEntries(ORDEN_MARCO.map((k, i) => [k, i + 1]));
  const indiceLetra = Object.fromEntries(CARACTERES.map((c, i) => [c, i + 1 + ORDEN_MARCO.length]));
  const baseTransparentes = 1 + ORDEN_MARCO.length + CARACTERES.length;
  return { pic: Buffer.concat(tiles), indiceMarco, indiceLetra, baseTransparentes, numTiles: tiles.length };
}

// ---------------------------------------------------------------- dialogues
// Control codes in the encoded text:
const FIN = 0, SALTO = 1, PAGINA = 2;
const COLUMNAS = 28, LINEAS = 3;

// Turns a text into bytes: words wrap at 28 columns, a new page every 3 lines.
// In the text: a blank line (or "/") forces a new page.
function codificar(texto, indiceLetra) {
  const paginas = texto.split(/\n\s*\n|\s*\/\s*/).map((p) => p.replace(/\s+/g, ' ').trim()).filter(Boolean);
  const bytes = [];
  paginas.forEach((pagina, np) => {
    const lineas = [''];
    for (const palabra of pagina.split(' ')) {
      if (palabra.length > COLUMNAS) throw new Error(`Palabra demasiado larga: ${palabra}`);
      const actual = lineas[lineas.length - 1];
      if (!actual.length) lineas[lineas.length - 1] = palabra;
      else if (actual.length + 1 + palabra.length <= COLUMNAS) lineas[lineas.length - 1] += ' ' + palabra;
      else lineas.push(palabra);
    }
    lineas.forEach((linea, nl) => {
      if (nl > 0 && nl % LINEAS === 0) bytes.push(PAGINA);
      else if (nl > 0) bytes.push(SALTO);
      for (const ch of linea) {
        const c = EQUIVALENTE[ch] || ch;
        if (!indiceLetra[c]) throw new Error(`La fuente no tiene el carácter "${ch}"`);
        bytes.push(indiceLetra[c]);
      }
    });
    if (np < paginas.length - 1) bytes.push(PAGINA);
  });
  bytes.push(FIN);
  return bytes;
}

// File with all the dialogues: table of offsets (2 bytes each) + texts
function codificarDialogos(textos, indiceLetra) {
  const cuerpos = textos.map((t) => codificar(t, indiceLetra));
  const tabla = Buffer.alloc(textos.length * 2), partes = [];
  let desplazamiento = tabla.length;
  cuerpos.forEach((c, i) => { tabla.writeUInt16LE(desplazamiento, i * 2); partes.push(Buffer.from(c)); desplazamiento += c.length; });
  return Buffer.concat([tabla, ...partes]);
}

module.exports = { generarFuente, codificarDialogos, COLUMNAS, LINEAS, GLIFOS: G };
