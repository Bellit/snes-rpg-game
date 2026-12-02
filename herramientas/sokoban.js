// Solver for the block puzzles (Sokoban rules: the hero pushes one block one step; it can't pull).
// Map: array of strings; '#' wall, 'P' plate, 'B' block, '@' hero, anything else floor.
// Returns the shortest list of pushes [{ bloque: [x, y], dx, dy }] or null if there's no solution.
function resolver(filas, maxEstados = 200000) {
  const H = filas.length, W = filas[0].length;
  let heroe, bloques = [];
  const placas = new Set();
  const muro = (x, y) => x < 0 || y < 0 || x >= W || y >= H || filas[y][x] === '#';
  filas.forEach((f, y) => [...f].forEach((c, x) => {
    if (c === 'B') bloques.push([x, y]);
    if (c === 'P') placas.add(x + ',' + y);
    if (c === '@') heroe = [x, y];
  }));
  const alcanzables = (h, b) => {
    const ocup = new Set(b.map((p) => p.join(','))), vis = new Set([h.join(',')]), cola = [h];
    while (cola.length) {
      const [x, y] = cola.shift();
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const k = (x + dx) + ',' + (y + dy);
        if (muro(x + dx, y + dy) || ocup.has(k) || vis.has(k)) continue;
        vis.add(k);
        cola.push([x + dx, y + dy]);
      }
    }
    return vis;
  };
  const clave = (alc, b) => [...alc].sort()[0] + '|' + b.map((p) => p.join(',')).sort().join(';');
  const vistos = new Set();
  let frontera = [{ h: heroe, b: bloques, camino: [] }];
  vistos.add(clave(alcanzables(heroe, bloques), bloques));
  let total = 0;
  while (frontera.length) {
    const sig = [];
    for (const { h, b, camino } of frontera) {
      if (b.every((p) => placas.has(p.join(',')))) return camino;
      const alc = alcanzables(h, b), ocup = new Set(b.map((p) => p.join(',')));
      b.forEach(([bx, by], i) => {
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          if (!alc.has((bx - dx) + ',' + (by - dy))) continue;
          const nx = bx + dx, ny = by + dy;
          if (muro(nx, ny) || ocup.has(nx + ',' + ny)) continue;
          const nb = b.map((p, j) => (j === i ? [nx, ny] : p));
          const k = clave(alcanzables([bx, by], nb), nb);
          if (vistos.has(k)) continue;
          vistos.add(k);
          sig.push({ h: [bx, by], b: nb, camino: [...camino, { bloque: [bx, by], dx, dy }] });
        }
      });
    }
    total += sig.length;
    if (total > maxEstados) return null;
    frontera = sig;
  }
  return null;
}

module.exports = { resolver };
