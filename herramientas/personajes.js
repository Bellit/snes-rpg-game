// Characters in the childlike style: chunky, big heads (about two heads tall), big eyes,
// flat shading and a thick outline. Each one is 16x24 inside a 32x32 frame, with its feet on
// the same row as the old art (y = 29), so the game draws them exactly where it used to.
//
// The hero's palette has to fit in 15 colors together with the sword's blade (W, C2, C1, C0):
// the tunic (xC*) and the blade are recolored by the equipment (see equipo.h).

const A = require('./arte_bosque');
const E = require('./estilo');
const { bola, caja, contorno, pon } = E;

Object.assign(A.COLORES, {
  xPi1: '#e89870', xPi2: '#ffd0a8', // skin
  xO0: '#5a2008', xO1: '#b05020', xO2: '#e89040', // chestnut hair, boots and belt
  xC0: '#106058', xC1: '#20a090', xC2: '#60e0c0', // hero's tunic (teal)
  xG1: '#20a038', xG2: '#70e060', // the green headband with the sun
  // villagers
  xB0: '#9090a8', xB1: '#f0f0f8', // white beards
  xR0: '#603018', xR1: '#985830', xR2: '#c88850', // brown robe / apron
  xY0: '#c89020', xY1: '#ffd040', xY2: '#fff0a0', // blond hair / straw hat
  xZ0: '#2048a0', xZ1: '#3878e0', xZ2: '#80b8ff', // blue shirts
  xV0: '#186828', xV1: '#30a040', xV2: '#80d860', // Marta's green dress
  xQ0: '#701810', xQ1: '#c04020', xQ2: '#f07838', // auburn hair
  xL0: '#686818', xL1: '#a8a830', xL2: '#e0e070', // Odo's oilskin
  xN0: '#2a1848', xN1: '#4a2c80', xN2: '#7048b0', xN3: '#a078e0', // Nyra's cloak
  xWh: '#ffffff', xRo: '#ff7090', // white, blush
  xE0: '#401060', xE1: '#8030b0', xE2: '#c070f0', xE3: '#f0c0ff', // beetle
});

// A 32x32 frame with the figure drawn by 'dibujar' at the offset (8, 6)
function marco(dibujar) {
  const f = A.lienzo(16, 24);
  dibujar(f);
  contorno(f);
  const l = A.lienzo(32, 32);
  A.estampar(l, f, 8, 6);
  return l;
}
const PIEL = ['xPi1', 'xPi2'];
function ojos(l, y, separados = true, alto = 3, brillo = 'xWh') { // big eyes with a shine
  for (const ex of separados ? [5, 9] : [9]) { caja(l, ex, y, ex + 2, y + alto, 'K'); pon(l, ex, y, brillo); }
}

// ---------------------------------------------------------------- the hero (Aren)
// dir: 'abajo' | 'arriba' | 'lado' (looking right). paso: -1, 0, 1. ataque: true (blow) | 'preparar'
function heroe(dir, paso = 0, ataque = false) {
  const golpe = ataque === true, preparar = ataque === 'preparar';
  return marco((l) => {
    // legs and boots
    if (dir === 'lado') {
      for (const [x, d] of [[5, paso], [9, -paso]]) { caja(l, x + d, 18, x + d + 3, 21, 'xG1'); caja(l, x + d, 21, x + d + 4, 24, 'xO0'); } // boots pointing forward (right)
    } else {
      for (const [x, d] of [[4, paso], [9, -paso]]) { caja(l, x, 18, x + 3, 21 - Math.max(d, 0), 'xG1'); caja(l, x - 1, 21 - Math.max(d, 0), x + 3, 24 - Math.max(d, 0), 'xO0'); }
    }
    // tunic and belt
    bola(l, 8, 15.5, 5.3, 4.5, ['xC0', 'xC1', 'xC2']);
    caja(l, 3, 18, 13, 19, 'xO0'); if (dir !== 'arriba') pon(l, 8, 18, 'W');
    // arms (hands): swinging when walking, stretched in the blow, raised in the wind-up
    let manos;
    if (dir === 'abajo') manos = golpe ? [[2.5, 15], [9, 20.5]] : preparar ? [[2.5, 15], [13.5, 9]] : [[2.5, 15 + paso * 0.6], [13.5, 15 - paso * 0.6]];
    else if (dir === 'arriba') manos = golpe ? [[2.5, 15], [9, 9.5]] : preparar ? [[2.5, 15], [13, 19]] : [[2.5, 15 - paso * 0.6], [13.5, 15 + paso * 0.6]];
    else manos = golpe ? [[14.5, 14.5]] : preparar ? [[3, 11]] : [[8 + paso * 1.5, 16]];
    for (const [hx, hy] of manos) { bola(l, hx, hy - 1.5, 1.8, 2.4, ['xC0', 'xC1']); bola(l, hx, hy + 0.5, 1.5, 1.4, PIEL); }
    // head, hair and the green headband with the sun
    if (dir === 'abajo') {
      bola(l, 8, 7, 7.2, 6.4, PIEL);
      bola(l, 8, 4.5, 7.4, 4.5, ['xO0', 'xO1', 'xO2'], (x, y) => y < 6 || x < 2 || x > 13);
      caja(l, 1, 5, 15, 7, (x) => (x < 4 ? 'xG2' : 'xG1')); pon(l, 8, 5, 'W'); pon(l, 8, 6, 'W');
      ojos(l, 8, true, 3, 'W');
      pon(l, 7, 12, 'xO0'); pon(l, 8, 12, 'xO0');
    } else if (dir === 'arriba') {
      bola(l, 8, 7, 7.4, 6.6, ['xO0', 'xO1', 'xO2']);
      caja(l, 1, 5, 15, 7, (x) => (x < 4 ? 'xG2' : 'xG1'));
      caja(l, 7, 7, 10, 9, 'xG1'); caja(l, 6, 9, 8, 12, 'xG1'); caja(l, 9, 9, 11, 12, 'xG2'); // knot and tails
    } else {
      bola(l, 8, 7, 7, 6.4, PIEL);
      bola(l, 6.5, 6, 7, 6.2, ['xO0', 'xO1', 'xO2'], (x, y) => y < 6 || x < 8);
      caja(l, 1, 5, 15, 7, (x) => (x < 4 ? 'xG2' : 'xG1'));
      caja(l, 0, 7, 2, 11, 'xG1'); // tails of the headband
      ojos(l, 8, false, 3, 'W');
      pon(l, 15, 9, 'xPi2'); pon(l, 15, 10, 'xPi1'); // nose
      pon(l, 13, 12, 'xO0');
    }
  });
}

// Sword at 8 angles (16x16): 0 right, 1 down-right, 2 down... the hilt points to the hero.
// Blade W, C2, C1, C0 (recolored by the weapon); hilt in the hero's browns.
function espadaAngulo(a) {
  const l = A.lienzo(16, 16), ang = (a * Math.PI) / 4, dx = Math.cos(ang), dy = Math.sin(ang);
  for (let t = -6.5; t <= 6; t += 0.25) {
    const x = 7.5 + dx * t, y = 7.5 + dy * t;
    if (t < -3.8) pon(l, x, y, t < -6 ? 'xO2' : 'xO1'); // pommel and grip
    else if (t < -2.8) for (let k = -3; k <= 3; k += 0.5) pon(l, x - dy * k, y + dx * k, k < 0 ? 'xO2' : 'xO0'); // guard
    else { pon(l, x, y, t > 4.5 ? 'C2' : 'W'); pon(l, x - dy * 0.9, y + dx * 0.9, t > 4.5 ? 'C0' : 'C1'); }
  }
  return contorno(l);
}

// ---------------------------------------------------------------- villagers and NPCs (2 frames: still and "breathing")
const respira = (f) => (f ? 1 : 0);
function piesDe(l, color, separados = [4, 9]) { for (const x of separados) caja(l, x - 1, 21, x + 3, 24, color); }

function anciano(f = 0) { // Tobías: bald, long white beard, brown robe and a staff
  const d = respira(f);
  return marco((l) => {
    piesDe(l, 'xO0');
    bola(l, 8, 16.5, 6.2, 6.5, ['xR0', 'xR1', 'xR2']);
    caja(l, 3, 18, 13, 19, 'xY0');
    for (const hx of [2.5, 13.5]) bola(l, hx, 17, 1.5, 1.4, PIEL);
    caja(l, 14, 3 + d, 16, 24, (x, y) => (y < 5 + d ? 'xO2' : x === 14 ? 'xO2' : 'xO1')); // staff
    bola(l, 8, 7.5 + d, 6.8, 6.4, PIEL);
    bola(l, 8, 12.5 + d, 5.6, 5, ['xB0', 'xB1'], (x, y) => y >= 10 + d); // beard
    bola(l, 2, 8 + d, 1.4, 2.4, ['xB0', 'xB1']); bola(l, 14, 8 + d, 1.4, 2.4, ['xB0', 'xB1']); // white tufts
    caja(l, 4, 6 + d, 7, 7 + d, 'xB1'); caja(l, 9, 6 + d, 12, 7 + d, 'xB1'); // eyebrows
    for (const ex of [5, 10]) caja(l, ex, 8 + d, ex + 1, 10 + d, 'K');
    pon(l, 6, 3 + d, 'xWh'); pon(l, 7, 3 + d, 'xWh'); // shine on the bald head
  });
}
function marta(f = 0) { // auburn bun, green dress, white apron
  const d = respira(f);
  return marco((l) => {
    piesDe(l, 'xR0');
    bola(l, 8, 17.5, 6.4, 5.8, ['xV0', 'xV1', 'xV2']);
    bola(l, 8, 17.5, 3.2, 4.8, ['xB0', 'xB1']); // apron
    for (const hx of [2.5, 13.5]) bola(l, hx, 16.5, 1.5, 1.4, PIEL);
    bola(l, 8, 7.5 + d, 6.8, 6.4, PIEL);
    bola(l, 8, 5 + d, 7.2, 4.6, ['xQ0', 'xQ1', 'xQ2'], (x, y) => y < 6 + d || x < 2 || x > 13);
    bola(l, 8, 0.8 + d, 3, 2.4, ['xQ0', 'xQ1', 'xQ2']); // bun
    ojos(l, 8 + d);
    pon(l, 3, 11 + d, 'xRo'); pon(l, 13, 11 + d, 'xRo');
    pon(l, 7, 12 + d, 'xPi1'); pon(l, 8, 12 + d, 'xPi1');
  });
}
function pip(f = 0) { // blond and messy, blue shirt, shorts
  const d = respira(f);
  return marco((l) => {
    caja(l, 5, 19, 7, 21, 'xPi2'); caja(l, 9, 19, 11, 21, 'xPi2'); piesDe(l, 'xR0', [5, 9]);
    bola(l, 8, 17.5, 4.6, 2, ['xR0', 'xR1']); // shorts
    bola(l, 8, 15, 4.8, 3.6, ['xZ0', 'xZ1', 'xZ2']);
    for (const hx of [2.8, 13.2]) bola(l, hx, 16, 1.4, 1.4, PIEL);
    bola(l, 8, 8 + d, 7, 6.6, PIEL);
    bola(l, 8, 5 + d, 7.4, 4.4, ['xY0', 'xY1', 'xY2'], (x, y) => y < 6 + d || x < 2 || x > 13);
    for (const [x, y] of [[3, 0], [7, -1], [11, 0]]) bola(l, x + 0.5, y + 1.8 + d, 1.7, 1.8, ['xY0', 'xY1', 'xY2']);
    ojos(l, 8 + d, true, 4);
    pon(l, 3, 11 + d, 'xRo'); pon(l, 13, 11 + d, 'xRo');
    pon(l, 7, 13 + d, 'xPi1'); pon(l, 8, 13 + d, 'xPi1'); pon(l, 9, 12 + d, 'xPi1');
  });
}
function bram(f = 0) { // big blacksmith: dark beard, leather apron, hammer
  const d = respira(f);
  return marco((l) => {
    piesDe(l, 'xO0', [4, 9]);
    bola(l, 8, 16.5, 7, 6, ['xB0', 'xB1']); // shirt
    bola(l, 8, 17.5, 4.6, 5, ['xR0', 'xR1', 'xR2']); // apron
    for (const hx of [1.5, 14.5]) bola(l, hx, 16, 2, 2.4, PIEL); // big hands
    caja(l, 13, 9 + d, 15, 18, 'xO1'); caja(l, 11, 8 + d, 16, 11 + d, (x) => (x < 13 ? 'xP2' : 'xP1')); // hammer
    bola(l, 8, 7.5 + d, 6.8, 6.4, PIEL);
    bola(l, 8, 2.5 + d, 6, 2.2, ['xO0', 'xO1'], (x, y) => y < 4 + d); // short hair
    bola(l, 8, 12 + d, 5.4, 3.6, ['xO0', 'xO1'], (x, y) => y >= 11 + d); // beard
    caja(l, 4, 6 + d, 7, 7 + d, 'xO0'); caja(l, 9, 6 + d, 12, 7 + d, 'xO0');
    for (const ex of [5, 10]) caja(l, ex, 8 + d, ex + 1, 10 + d, 'K');
  });
}
function odo(f = 0) { // fisherman: yellow oilskin and hat, grey beard, rod
  const d = respira(f);
  return marco((l) => {
    piesDe(l, 'xO0');
    bola(l, 8, 16.5, 6.4, 6.2, ['xL0', 'xL1', 'xL2']);
    for (const hx of [2.5, 13.5]) bola(l, hx, 16.5, 1.5, 1.4, PIEL);
    for (let k = 0; k < 18; k++) pon(l, 14 + Math.floor(k / 6), 19 - k, 'xO1'); // rod
    bola(l, 8, 8.5 + d, 6.6, 6, PIEL);
    bola(l, 8, 12.5 + d, 4.6, 3, ['xB0', 'xB1'], (x, y) => y >= 12 + d);
    caja(l, 0, 4 + d, 16, 6 + d, (x) => (x < 4 ? 'xL2' : 'xL1')); // brim
    bola(l, 8, 3 + d, 5, 3, ['xL0', 'xL1', 'xL2'], (x, y) => y < 5 + d);
    for (const ex of [5, 10]) caja(l, ex, 8 + d, ex + 1, 10 + d, 'K');
  });
}
function barquero(f = 0) { // Bruno: straw hat, blue shirt, grey beard
  const d = respira(f);
  return marco((l) => {
    piesDe(l, 'xR0');
    bola(l, 8, 18.5, 4.6, 3.4, ['xR0', 'xR1']);
    bola(l, 8, 15, 6, 4.4, ['xZ0', 'xZ1', 'xZ2']);
    for (const hx of [2, 14]) bola(l, hx, 16, 1.5, 1.4, PIEL);
    bola(l, 8, 8.5 + d, 6.6, 6, PIEL);
    bola(l, 8, 12.5 + d, 4.6, 3, ['xB0', 'xB1'], (x, y) => y >= 12 + d);
    caja(l, 0, 4 + d, 16, 6 + d, (x) => (x < 4 ? 'xY2' : 'xY1'));
    bola(l, 8, 3 + d, 5, 3, ['xY0', 'xY1', 'xY2'], (x, y) => y < 5 + d);
    caja(l, 3, 4 + d, 13, 5 + d, 'xR0'); // hat band
    for (const ex of [5, 10]) caja(l, ex, 8 + d, ex + 1, 10 + d, 'K');
  });
}
function nyra(f = 0) { // the Lady of Dusk: violet hooded cloak, silver hair, golden eyes
  const v = f ? 1 : 0;
  return marco((l) => {
    bola(l, 8, 16, 7 + v, 8, ['xN0', 'xN1', 'xN2', 'xN3'], (x, y) => y < 24 - ((x + v) % 3 === 0 ? 1 : 0));
    for (let y = 12; y < 23; y++) pon(l, 8, y, y % 3 ? 'xN0' : 'xY1'); // trim
    bola(l, 8, 7.5, 7.2, 7, ['xN0', 'xN1', 'xN2', 'xN3']); // hood
    bola(l, 8, 9, 4.8, 4.6, PIEL); // face in the hood
    caja(l, 3, 8, 4, 13, 'xB1'); caja(l, 12, 8, 13, 13, 'xB1'); // silver hair
    for (const ex of [6, 9]) { caja(l, ex, 9, ex + 1, 11, 'xY1'); }
    pon(l, 7, 12, 'xPi1'); pon(l, 8, 12, 'xPi1');
  });
}

// Round beetle with big eyes (16x14), looking left, in a 32x32 frame with its feet at y = 29
function escarabajo(f = 0) {
  const b = A.lienzo(16, 14);
  for (const x of [3, 7, 11]) { pon(b, x + f, 12, 'K'); pon(b, x + 1 - f, 13, 'K'); } // legs
  bola(b, 8.5, 7, 7, 5.6, ['xE0', 'xE1', 'xE2', 'xE3']);
  for (let y = 2; y < 12; y++) pon(b, 9, y, 'xE0'); // line between the wing cases
  bola(b, 3.5, 8.5, 3.2, 3, PIEL); // face
  caja(b, 2, 7, 3, 9, 'K'); caja(b, 4, 7, 5, 9, 'K'); pon(b, 2, 7, 'xWh'); pon(b, 4, 7, 'xWh');
  pon(b, 1, 3, 'K'); pon(b, 2, 4, 'K'); pon(b, 0, 2, 'xE2'); // antenna
  pon(b, 12, 4, 'xE3'); pon(b, 13, 5, 'xE3');
  contorno(b);
  const l = A.lienzo(32, 32);
  A.estampar(l, b, 8, 16);
  return l;
}

module.exports = { escarabajo, heroe, espadaAngulo, anciano, marta, pip, bram, odo, barquero, nyra };

// ---------------------------------------------------------------- episode 4
Object.assign(A.COLORES, {
  xK0: '#707088', xK1: '#c8c8d8', xK2: '#f8f8ff', // goat fur
  xK3: '#a07040', xK4: '#e0b070', // horns
  xVi: '#e8fcff', xVj: '#90d8f0', // wind
});
// Rock goat (side view, looking left): white fur, curved horns. f = 1: charging (head down)
function cabra(f = 0) {
  const b = A.lienzo(20, 18);
  const baja = f ? 2 : 0;
  for (const [x, d] of [[6, 0], [9, 1], [13, 0], [16, 1]]) caja(b, x + (f ? d : 0), 13, x + 2 + (f ? d : 0), 18, 'xK0'); // legs
  bola(b, 12, 10, 7, 4.6, ['xK0', 'xK1', 'xK2']); // body
  bola(b, 4.5, 7 + baja, 3.6, 3.4, ['xK0', 'xK1', 'xK2']); // head
  caja(b, 2, 10 + baja, 5, 12 + baja, 'xK1'); // beard
  bola(b, 6.5, 3 + baja, 2.4, 2.8, ['xK3', 'xK4'], (x, y) => y < 4 + baja || x > 7); // horn
  pon(b, 3, 6 + baja, 'K'); pon(b, 3, 5 + baja, 'xWh'); // eye
  pon(b, 19, 8, 'xK1'); pon(b, 19, 9, 'xK0'); // tail
  contorno(b);
  const l = A.lienzo(32, 32);
  A.estampar(l, b, 6, 12);
  return l;
}
// A streak of wind (16x16) and the Wind Light (16x16)
function racha(f = 0) {
  const l = A.lienzo(16, 16);
  for (let x = 1; x < 15; x++) pon(l, x, 6 + (f ? 1 : 0), x > 11 ? 'xVj' : 'xVi');
  for (let x = 3; x < 11; x++) pon(l, x, 10 - (f ? 1 : 0), x > 8 ? 'xVj' : 'xVi');
  return l;
}
function luzViento() {
  const l = A.lienzo(16, 16);
  const filas = ['...##...', '..####..', '.######.', '########', '########', '.######.', '..####..', '...##...', '...##...'];
  filas.forEach((f, y) => [...f].forEach((c, x) => { if (c === '#') pon(l, 4 + x, 2 + y, x < 3 ? 'xVi' : x < 5 ? 'xVj' : 'xG1'); }));
  pon(l, 6, 4, 'xWh');
  return contorno(l);
}
module.exports.cabra = cabra;
module.exports.racha = racha;
module.exports.luzViento = luzViento;
