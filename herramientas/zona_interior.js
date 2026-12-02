// Draws the inside of a building (512x448 px) from its plan of 32x28 blocks: the room is a
// rectangle in the middle and the rest is black. Seen from the front (3/4), like the
// outdoor zones: the back wall shows its face; the rest of the walls are dark edges.
//
// Plan letters: '#' outside (black), 'm' back wall (plaster and wainscot), ':' wooden floor,
//   'r' rug, 'C' exit (doormat, light from the door), 'e' shelf, 'n' counter (you can talk
//   across it), 'f' forge (fire), 'y' anvil, 'g' fireplace, 'h' bed (2 blocks tall),
//   'q' barrel, 't' table

const A = require('./arte_bosque');
require('./objetos_aldea'); // RT*, WA*
require('./arte_episodio1'); // GD*

Object.assign(A.COLORES, {
  MD0: '#2a1a10', MD1: '#4e3220', MD2: '#74502e', MD3: '#9a7040', MD4: '#c09460', // planks
  FG0: '#7a1c08', FG1: '#d0501a', FG2: '#f8a030', FG3: '#fff0a0', // fire
});
const PALETAS_INTERIOR = [
  ['K', 'MD0', 'MD1', 'MD2', 'MD3', 'MD4', 'WA0', 'WA1', 'WA2', 'RT0', 'RT1', 'RT2', 'RT3', 'GD2', 'E1'], // wood, plaster, cloth
  ['K', 'MD0', 'MD1', 'MD2', 'R0', 'R1', 'R2', 'R3', 'R4', 'FG0', 'FG1', 'FG2', 'FG3', 'WA0', 'WA1'], // stone, metal and fire
];

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
const tono = (rampa, v, x, y) => {
  const f = Math.min(Math.max(v, 0), 0.9999) * rampa.length + (BAYER[(y & 3) * 4 + (x & 3)] - 0.5) * 0.5;
  return rampa[Math.min(Math.max(Math.floor(f), 0), rampa.length - 1)];
};

function dibujarInterior(plano) {
  const l = A.lienzo(512, 512, 'K');
  const en = (bx, by) => (bx < 0 || by < 0 || bx >= 32 || by >= 28 ? '#' : plano[by][bx]);
  const pon = (x, y, c) => A.pon(l, x, y, c);
  const rect = (x1, y1, x2, y2, c) => {
    for (let y = y1; y < y2; y++) for (let x = x1; x < x2; x++) { const v = typeof c === 'function' ? c(x, y) : c; if (v) pon(x, y, v); }
  };

  // floor everywhere inside (also under furniture), in horizontal planks
  const suelo = (x, y) => {
    const fila = Math.floor(y / 8), desp = (fila * 13) % 32;
    if (y % 8 === 7) return 'MD0';
    if ((x + desp) % 32 === 0) return 'MD0';
    if ((x + desp) % 32 === 16 && y % 8 === 3) return 'MD1'; // nail
    return tono(['MD1', 'MD2', 'MD3'], 0.55 + (y % 8 < 2 ? 0.2 : 0) - ((fila * 7) % 5) * 0.04, x, y);
  };
  for (let by = 0; by < 28; by++) for (let bx = 0; bx < 32; bx++) {
    const ch = plano[by][bx];
    if (ch === '#' || ch === 'm') continue;
    rect(bx * 16, by * 16, bx * 16 + 16, by * 16 + 16, suelo);
  }

  for (let by = 0; by < 28; by++) for (let bx = 0; bx < 32; bx++) {
    const ch = plano[by][bx], x0 = bx * 16, y0 = by * 16;
    if (ch === 'm') { // back wall: plaster with a beam on top and wooden wainscot at the bottom
      const arriba = en(bx, by - 1) !== 'm', abajo = en(bx, by + 1) !== 'm';
      rect(x0, y0, x0 + 16, y0 + 16, (x, y) => {
        if (arriba && y - y0 < 4) return y - y0 < 2 ? 'MD1' : 'MD0';
        if (abajo && y - y0 >= 6) return y - y0 === 6 ? 'MD3' : y - y0 === 15 ? 'MD0' : (x % 8 === 0 ? 'MD1' : 'MD2');
        if (x % 64 === 0 || x % 64 === 1) return x % 64 === 0 ? 'MD2' : 'MD1'; // posts
        return tono(['WA0', 'WA1', 'WA2'], 0.62 - ((y % 16) / 60), x, y);
      });
    } else if (ch === 'r') { // rug: red with a gold border
      rect(x0, y0, x0 + 16, y0 + 16, (x, y) => {
        const bx1 = en(bx - 1, by) !== 'r', bx2 = en(bx + 1, by) !== 'r', by1 = en(bx, by - 1) !== 'r', by2 = en(bx, by + 1) !== 'r';
        const dx = x - x0, dy = y - y0;
        if ((bx1 && dx < 2) || (bx2 && dx > 13) || (by1 && dy < 2) || (by2 && dy > 13)) return 'RT1';
        if ((bx1 && dx === 3) || (bx2 && dx === 12) || (by1 && dy === 3) || (by2 && dy === 12)) return 'GD2';
        return (x + y) % 8 === 0 ? 'RT3' : (x - y + 64) % 8 === 0 ? 'RT1' : 'RT2';
      });
    } else if (ch === 'C') { // doormat and light from the door
      rect(x0 + 2, y0 + 4, x0 + 14, y0 + 16, (x, y) => ((x + y) % 3 === 0 ? 'E1' : (y - y0) < 6 ? 'WA0' : 'WA1'));
    } else if (ch === 'e') { // shelf against the wall: frame, two boards and a few things
      rect(x0, y0 - 8, x0 + 16, y0 + 16, (x, y) => {
        const dx = x - x0, dy = y - (y0 - 8);
        if (dx === 0 || dx === 15) return 'MD1';
        if (dy === 0 || dy === 10 || dy === 22 || dy === 23) return dy === 23 ? 'MD0' : 'MD3';
        if (dy === 1 || dy === 11) return 'MD1';
        return dy < 10 ? 'MD0' : dy < 22 ? 'MD1' : 'MD0';
      });
      // jars and cloth on the lower board
      rect(x0 + 3, y0 + 8, x0 + 6, y0 + 14, (x, y) => (x === x0 + 3 ? 'WA2' : 'WA1'));
      rect(x0 + 10, y0 + 10, x0 + 14, y0 + 14, (x, y) => (y === y0 + 10 ? 'RT3' : 'RT2'));
    } else if (ch === 'n') { // counter: polished top and panelled front
      rect(x0, y0 + 2, x0 + 16, y0 + 16, (x, y) => {
        const dy = y - y0;
        if (dy < 4) return dy === 2 ? 'MD4' : 'MD3';
        if (dy === 4) return 'MD0';
        if (dy === 15) return 'MD0';
        return (x % 16 === 0 || x % 16 === 8) ? 'MD1' : 'MD2';
      });
    } else if (ch === 'f') { // forge: stone hearth with a fire
      rect(x0, y0 - 6, x0 + 16, y0 + 16, (x, y) => {
        const dx = x - x0, dy = y - (y0 - 6);
        if (dy < 6) return (dx + dy * 3) % 7 === 0 ? 'R1' : dy < 2 ? 'R4' : 'R3';
        if (dy >= 10 && dy < 19 && dx > 2 && dx < 13) { // mouth with fire
          const llama = Math.abs(dx - 7.5) + (19 - dy) * 0.9;
          return llama < 4 ? 'FG3' : llama < 6.5 ? 'FG2' : llama < 9 ? 'FG1' : 'FG0';
        }
        return (dx + Math.floor(dy / 4) * 3) % 6 === 0 || dy % 4 === 0 ? 'R1' : 'R2';
      });
    } else if (ch === 'y') { // anvil on a stump
      rect(x0 + 4, y0 + 9, x0 + 12, y0 + 16, (x, y) => (y === y0 + 15 ? 'MD0' : x < x0 + 6 ? 'MD3' : 'MD2'));
      rect(x0 + 1, y0 + 3, x0 + 15, y0 + 9, (x, y) => {
        const dy = y - y0;
        if (dy === 3) return 'R4';
        if (dy > 5 && (x < x0 + 4 || x > x0 + 11)) return null;
        return x < x0 + 5 ? 'R3' : 'R1';
      });
    } else if (ch === 'g') { // fireplace of the inn (stone, wider than tall)
      rect(x0, y0 - 6, x0 + 16, y0 + 16, (x, y) => {
        const dx = x - x0, dy = y - (y0 - 6);
        if (dy < 4) return dy < 2 ? 'R4' : 'R3';
        if (dy >= 9 && dy < 20 && dx > 1 && dx < 14) {
          const llama = Math.abs(dx - 7.5) * 0.8 + (20 - dy) * 0.8;
          return llama < 3.5 ? 'FG3' : llama < 6 ? 'FG2' : llama < 8 ? 'FG1' : 'K';
        }
        return dy % 5 === 0 || (dx + Math.floor(dy / 5) * 4) % 8 === 0 ? 'R1' : 'R2';
      });
    } else if (ch === 'h') { // bed (top block: headboard and pillow; bottom: blanket)
      const cabecera = en(bx, by - 1) !== 'h';
      rect(x0 + 1, y0, x0 + 15, y0 + 16, (x, y) => {
        const dx = x - x0, dy = y - y0;
        if (dx === 1 || dx === 14) return 'MD1';
        if (cabecera) {
          if (dy < 4) return dy === 0 ? 'MD3' : 'MD2';
          if (dy < 10) return dx > 3 && dx < 12 ? (dy === 4 ? 'WA1' : 'WA2') : 'WA1';
          return dy === 10 ? 'RT1' : 'RT2';
        }
        if (dy > 12) return dy === 15 ? 'MD0' : 'MD2';
        return (dx + dy) % 6 === 0 ? 'RT3' : dx < 4 ? 'RT1' : 'RT2';
      });
    } else if (ch === 'q') { // barrel
      rect(x0 + 2, y0 + 1, x0 + 14, y0 + 16, (x, y) => {
        const dx = x - x0, dy = y - y0;
        if ((dx < 3 || dx > 12) && (dy < 3 || dy > 13)) return null;
        if (dy === 4 || dy === 11) return 'R1';
        if (dy < 3) return dy === 1 ? 'MD3' : 'MD1';
        return dx < 5 ? 'MD3' : dx > 10 ? 'MD1' : 'MD2';
      });
    } else if (ch === 't') { // small table
      rect(x0 + 1, y0 + 3, x0 + 15, y0 + 9, (x, y) => (y === y0 + 3 ? 'MD4' : y === y0 + 8 ? 'MD0' : 'MD3'));
      rect(x0 + 3, y0 + 9, x0 + 5, y0 + 16, 'MD1'); rect(x0 + 11, y0 + 9, x0 + 13, y0 + 16, 'MD1');
      rect(x0 + 6, y0 + 1, x0 + 9, y0 + 4, (x, y) => (x === x0 + 6 ? 'WA2' : 'WA1')); // mug
    }
  }
  // the edges of the room: dark lines where the floor meets the outside
  for (let by = 0; by < 28; by++) for (let bx = 0; bx < 32; bx++) {
    if (plano[by][bx] === '#' || plano[by][bx] === 'm') continue;
    if (en(bx - 1, by) === '#') rect(bx * 16, by * 16, bx * 16 + 3, by * 16 + 16, (x) => (x === bx * 16 + 2 ? 'MD0' : 'K'));
    if (en(bx + 1, by) === '#') rect(bx * 16 + 13, by * 16, bx * 16 + 16, by * 16 + 16, (x) => (x === bx * 16 + 13 ? 'MD0' : 'K'));
    if (en(bx, by + 1) === '#' && plano[by][bx] !== 'C') rect(bx * 16, by * 16 + 13, bx * 16 + 16, by * 16 + 16, (x, y) => (y === by * 16 + 13 ? 'MD0' : 'K'));
  }
  // nulls (transparent bits of the furniture) go back to floor
  for (let i = 0; i < l.px.length; i++) if (l.px[i] === null) l.px[i] = 'MD2';
  return { escena: l, paletas: PALETAS_INTERIOR };
}

module.exports = { dibujarInterior };
