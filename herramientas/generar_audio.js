// Generates the music and sound effects of the game as Impulse Tracker (.it) modules.
// Uso: node herramientas/generar_audio.js   (desde la carpeta del proyecto)
// Salida: sonido/efectos.it (first: the effects), sonido/titulo.it, bosque.it, aldea.it, cueva.it, jefe.it
//         src/efectos.h (numbers of the effects for the code)
// Then smconv (in the Makefile) puts it all into the soundbank for the SNES.

const fs = require('fs');
const path = require('path');
const { escribirIT } = require('./it');

const RAIZ = path.join(__dirname, '..');
const SALIDA = path.join(RAIZ, 'sonido');
fs.mkdirSync(SALIDA, { recursive: true });

const FREC = 16000; // sample rate of the generated samples
const DO_CENTRAL = 261.63; // C-5 in IT = middle C
const TAU = Math.PI * 2;

// ---------------------------------------------------------------- synthesis
function aMuestra(valores, opciones = {}) {
  // normalizes to 8 bits with some headroom and pads to a multiple of 16 (BRR blocks)
  let max = 0; for (const v of valores) max = Math.max(max, Math.abs(v));
  const escala = (opciones.amplitud ?? 0.85) * 127 / (max || 1);
  const largo = Math.ceil(valores.length / 16) * 16;
  const datos = new Int8Array(largo);
  for (let i = 0; i < valores.length; i++) datos[i] = Math.max(-128, Math.min(127, Math.round(valores[i] * escala)));
  return datos;
}
// Instrument from a looped wave of 64 samples (one cycle)
function onda(fn, amplitud = 0.8) {
  const v = []; for (let i = 0; i < 64; i++) v.push(fn(i / 64));
  return { datos: aMuestra(v, { amplitud }), c5: DO_CENTRAL * 64, bucle: [0, 64] };
}
// Instrument from a sample with no loop, generated at FREC with its natural pitch f0
function sonido(valores, f0 = DO_CENTRAL, amplitud = 0.9) {
  return { datos: aMuestra(valores, { amplitud }), c5: (FREC * DO_CENTRAL) / f0, bucle: null };
}
function ruidoBlanco(semilla) { let s = semilla >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2147483648 - 1); }

const INSTRUMENTOS = {
  flauta: { muestra: onda((p) => Math.sin(TAU * p) + 0.22 * Math.sin(2 * TAU * p) + 0.08 * Math.sin(3 * TAU * p)), fadeout: 192 },
  pulso: { muestra: onda((p) => { const a = (p < 0.25 ? 1 : -1), b = ((p + 1 / 64) % 1 < 0.25 ? 1 : -1); return (a + b) / 2; }, 0.55), fadeout: 256 },
  cuerdas: { muestra: onda((p) => { let s = 0; for (let k = 1; k <= 7; k++) s += Math.sin(TAU * k * p) / k * (1 - k / 9); return s; }, 0.7), fadeout: 48 },
  bajo: { muestra: onda((p) => (p < 0.5 ? 4 * p - 1 : 3 - 4 * p), 0.9), fadeout: 256 },
  organo: { muestra: onda((p) => Math.sin(TAU * p) + 0.35 * Math.sin(3 * TAU * p) + 0.15 * Math.sin(5 * TAU * p), 0.7), fadeout: 40 },
  arpa: {
    fadeout: 512,
    muestra: (() => { // plucked string (Karplus-Strong)
      const N = 61, aleatorio = ruidoBlanco(7), buf = [], salida = [];
      for (let i = 0; i < N; i++) buf.push(aleatorio());
      for (let i = 0; i < 2; i++) for (let k = 0; k < N; k++) buf[k] = (buf[k] + buf[(k + 1) % N]) / 2; // softer attack
      for (let n = 0; n < FREC * 0.55; n++) {
        const k = n % N, v = buf[k];
        buf[k] = 0.996 * 0.5 * (buf[k] + buf[(k + 1) % N]);
        salida.push(v * Math.min(1, (FREC * 0.55 - n) / 800));
      }
      return { ...sonido(salida, FREC / N), c5: DO_CENTRAL * N };
    })(),
  },
  campana: {
    fadeout: 512,
    muestra: (() => { // crystal bell: inharmonic partials that die out
      const f = DO_CENTRAL * 2, v = [];
      for (let n = 0; n < FREC * 0.9; n++) {
        const t = n / FREC;
        v.push(Math.sin(TAU * f * t) * Math.exp(-t * 4) + 0.5 * Math.sin(TAU * f * 2.76 * t) * Math.exp(-t * 7) + 0.25 * Math.sin(TAU * f * 5.4 * t) * Math.exp(-t * 12));
      }
      return sonido(v, f, 0.8);
    })(),
  },
  bombo: { fadeout: 512, muestra: (() => { const v = []; let fase = 0; for (let n = 0; n < FREC * 0.22; n++) { const t = n / FREC; fase += TAU * (45 + 110 * Math.exp(-t * 30)) / FREC; v.push(Math.sin(fase) * Math.exp(-t * 14)); } return sonido(v); })() },
  caja: { fadeout: 512, muestra: (() => { const r = ruidoBlanco(3), v = []; for (let n = 0; n < FREC * 0.16; n++) { const t = n / FREC; v.push((r() * 0.8 + Math.sin(TAU * 185 * t) * 0.5) * Math.exp(-t * 22)); } return sonido(v); })() },
  charles: { fadeout: 512, muestra: (() => { const r = ruidoBlanco(5), v = []; let ant = 0; for (let n = 0; n < FREC * 0.05; n++) { const t = n / FREC, x = r(); v.push((x - ant) * Math.exp(-t * 70)); ant = x; } return sonido(v, DO_CENTRAL, 0.6); })() },
};

// ---------------------------------------------------------------- music: notes and chords
const SEMITONO = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
function nota(txt) { // "C#5", "Bb3" -> MIDI
  const m = /^([A-G])([#b]?)(-?\d)$/.exec(txt);
  if (!m) throw new Error(`Nota no válida: ${txt}`);
  return SEMITONO[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (parseInt(m[3], 10) + 1) * 12;
}
function acorde(nombre) { // "Am", "Bb", "C7", "F#m" -> [root, third, fifth(, seventh)] as semitones
  const m = /^([A-G][#b]?)(m?)(7?)$/.exec(nombre);
  const raiz = nota(m[1] + '0') - 12;
  const tonos = [0, m[2] ? 3 : 4, 7];
  if (m[3]) tonos.push(10);
  return tonos.map((t) => raiz + t);
}

// Text track: "A4:6 D5:2 - :4 | ..." -> [{fila, nota, dur}]. '-' = rest. Each bar has to add up to filasCompas.
function leerPista(texto, filasCompas, transporte = 0) {
  const eventos = [];
  let fila = 0;
  texto.split('|').forEach((compas, nc) => {
    let suma = 0;
    for (const tok of compas.trim().split(/\s+/).filter(Boolean)) {
      const [n, d] = tok.split(':');
      const dur = parseInt(d, 10);
      if (n !== '-') eventos.push({ fila: fila + suma, nota: nota(n) + transporte, dur });
      suma += dur;
    }
    if (suma !== filasCompas) throw new Error(`El compás ${nc + 1} suma ${suma} filas (deberían ser ${filasCompas}): ${compas}`);
    fila += suma;
  });
  return eventos;
}
// Arpeggio: for each bar, chord tones following a pattern of [tone, octave]
function arpegio(acordes, filasCompas, patron, filasNota, octava) {
  const ev = [];
  acordes.forEach((a, c) => {
    const tonos = acorde(a);
    for (let f = 0, i = 0; f < filasCompas; f += filasNota, i++) {
      const [t, o] = patron[i % patron.length];
      ev.push({ fila: c * filasCompas + f, nota: tonos[t] + (octava + o + 1) * 12, dur: filasNota });
    }
  });
  return ev;
}
// A chord tone held for the whole bar (pads)
function sostenido(acordes, filasCompas, tono, octava, compases = 1) {
  const ev = [];
  for (let c = 0; c < acordes.length; c += compases) ev.push({ fila: c * filasCompas, nota: acorde(acordes[c])[tono] + (octava + 1) * 12, dur: filasCompas * compases });
  return ev;
}
// Drums: one string per bar, one letter per row (K bass drum, S snare, H hi-hat, . nothing)
function bateria(compases) {
  const ev = [];
  let fila = 0;
  for (const c of compases) { [...c].forEach((ch, i) => { if (ch !== '.') ev.push({ fila: fila + i, golpe: ch, dur: 1 }); }); fila += c.length; }
  return ev;
}
const GOLPES = { K: 'bombo', S: 'caja', H: 'charles' };

// Builds the module: each track goes on its own channel
function cancion({ nombre, tempo, filasCompas, compases, filasPatron, pistas }) {
  const nombresIns = [];
  const indiceIns = (n) => { if (!nombresIns.includes(n)) nombresIns.push(n); return nombresIns.indexOf(n) + 1; };
  const totalFilas = filasCompas * compases;
  const filas = Array.from({ length: totalFilas }, () => []);
  pistas.forEach((p, canal) => {
    for (const ev of p.eventos) {
      if (ev.fila >= totalFilas) continue;
      const instr = indiceIns(ev.golpe ? GOLPES[ev.golpe] : p.instr);
      const vol = ev.golpe ? (p.volGolpe?.[ev.golpe] ?? p.vol) : p.vol;
      filas[ev.fila][canal] = { nota: ev.golpe ? 60 : ev.nota, instr, vol };
      // release the note at the end if nothing comes right after (looped instruments)
      const fin = ev.fila + ev.dur;
      if (p.soltar && fin < totalFilas && !p.eventos.some((o) => o.fila === fin)) filas[fin][canal] = filas[fin][canal] || { nota: 'off' };
    }
  });
  const patrones = [];
  for (let f = 0; f < totalFilas; f += filasPatron) patrones.push(filas.slice(f, f + filasPatron).map((fila) => { const r = []; for (let c = 0; c < pistas.length; c++) r.push(fila[c] || null); return r; }));
  return escribirIT({
    nombre, tempo, velocidad: 6,
    instrumentos: nombresIns.map((n) => ({ nombre: n, muestra: INSTRUMENTOS[n].muestra, fadeout: INSTRUMENTOS[n].fadeout })),
    patrones, orden: patrones.map((_, i) => i),
  });
}

// ---------------------------------------------------------------- the songs
const ARPA_TITULO = [[0, 0], [2, 0], [0, 1], [1, 1], [2, 1], [1, 1], [0, 1], [2, 0]];

// Title: D minor, calm and epic. Flute over harp, strings and bass.
const acTitulo = ['Dm', 'Bb', 'F', 'C', 'Dm', 'Bb', 'Gm', 'A', 'Bb', 'C', 'Dm', 'Bb', 'Gm', 'A', 'Dm', 'Dm'];
const titulo = cancion({
  nombre: 'Cronicas de Brezal', tempo: 84, filasCompas: 16, compases: 16, filasPatron: 64,
  pistas: [
    { instr: 'flauta', vol: 46, soltar: true, eventos: leerPista(`
      A4:6 D5:2 F5:4 E5:4 | D5:8 C5:4 Bb4:4 | A4:8 C5:4 F5:4 | E5:12 -:4 |
      A5:6 G5:2 F5:4 E5:4 | F5:6 D5:2 Bb4:8 | G4:4 Bb4:4 D5:4 G5:4 | E5:12 C#5:4 |
      D5:6 F5:2 Bb5:8 | A5:4 G5:4 E5:8 | F5:6 E5:2 D5:4 A4:4 | Bb4:4 D5:4 F5:8 |
      G5:6 F5:2 E5:4 D5:4 | C#5:8 E5:4 A5:4 | D5:12 F5:2 E5:2 | D5:16`, 16) },
    { instr: 'arpa', vol: 34, eventos: arpegio(acTitulo, 16, ARPA_TITULO, 2, 3) },
    { instr: 'cuerdas', vol: 20, soltar: true, eventos: sostenido(acTitulo, 16, 1, 4) },
    { instr: 'cuerdas', vol: 16, soltar: true, eventos: sostenido(acTitulo, 16, 2, 3) },
    { instr: 'bajo', vol: 40, soltar: true, eventos: acTitulo.flatMap((a, c) => [{ fila: c * 16, nota: acorde(a)[0] + 36, dur: 8 }, { fila: c * 16 + 8, nota: acorde(a)[2] + 36, dur: 8 }]) },
  ],
});

// Forest: A minor, adventurous. Pulse lead, harp, bass in eighths and drums.
const acBosque = ['Am', 'F', 'C', 'G', 'Am', 'F', 'G', 'E', 'F', 'G', 'Em', 'Am', 'F', 'G', 'C', 'E'];
const ritmo = 'K.H.S.H.K.H.S.H.', redoble = 'K.H.S.H.K.S.S.SS';
const bosque = cancion({
  nombre: 'El bosque de musgo', tempo: 112, filasCompas: 16, compases: 16, filasPatron: 64,
  pistas: [
    { instr: 'pulso', vol: 38, soltar: true, eventos: leerPista(`
      E5:3 A5:3 B5:2 C6:4 B5:4 | A5:6 G5:2 F5:4 E5:4 | G5:3 E5:3 C5:2 E5:4 G5:4 | D5:8 -:4 D5:2 E5:2 |
      E5:3 A5:3 B5:2 C6:4 D6:4 | E6:6 D6:2 C6:4 A5:4 | B5:4 G5:4 A5:2 B5:2 D6:4 | B5:12 G#5:4 |
      C6:4 A5:4 F5:8 | B5:4 D6:4 G5:8 | E5:3 G5:3 B5:2 E6:8 | C6:6 B5:2 A5:8 |
      A5:4 G5:4 F5:4 A5:4 | G5:4 F5:4 E5:4 D5:4 | E5:6 G5:2 C6:8 | B5:8 G#5:4 E5:4`, 16, -12) },
    { instr: 'arpa', vol: 30, eventos: arpegio(acBosque, 16, [[0, 0], [2, 0], [0, 1], [2, 0]], 2, 4) },
    { instr: 'cuerdas', vol: 18, soltar: true, eventos: sostenido(acBosque, 16, 1, 4) },
    { instr: 'bajo', vol: 44, soltar: true, eventos: acBosque.flatMap((a, c) => [0, 0, 0, 0, 0, 0, 2, 0].map((t, i) => ({ fila: c * 16 + i * 2, nota: acorde(a)[t] + (i === 7 ? 48 : 36), dur: 2 }))) },
    { vol: 40, volGolpe: { K: 48, S: 36, H: 18 }, eventos: bateria(acBosque.map((_, c) => (c % 8 === 7 ? redoble : ritmo))) },
  ],
});

// Village: F major in 3/4 (waltz), cozy. Flute, bass on beat 1 and harp on beats 2 and 3.
const acAldea = ['F', 'Bb', 'C', 'F', 'Dm', 'Gm', 'C', 'C7', 'F', 'Bb', 'F', 'Dm', 'Bb', 'C', 'F', 'F'];
const aldea = cancion({
  nombre: 'La aldea de Brezal', tempo: 96, filasCompas: 12, compases: 16, filasPatron: 48,
  pistas: [
    { instr: 'flauta', vol: 44, soltar: true, eventos: leerPista(`
      C5:4 F5:4 A5:4 | Bb5:6 A5:2 G5:4 | G5:4 E5:4 C5:4 | F5:12 |
      D5:4 F5:4 A5:4 | Bb5:6 A5:2 G5:4 | E5:4 G5:4 Bb5:4 | A5:8 G5:4 |
      A5:4 C6:4 A5:4 | G5:4 Bb5:4 D6:4 | C6:6 Bb5:2 A5:4 | F5:8 A5:4 |
      G5:4 F5:4 D5:4 | E5:4 G5:4 C6:4 | A5:6 G5:2 E5:4 | F5:12`, 12, -12) },
    { instr: 'bajo', vol: 42, soltar: true, eventos: acAldea.map((a, c) => ({ fila: c * 12, nota: acorde(a)[0] + 36, dur: 4 })) },
    { instr: 'arpa', vol: 26, eventos: acAldea.flatMap((a, c) => [4, 8].map((f) => ({ fila: c * 12 + f, nota: acorde(a)[1] + 60, dur: 4 }))) },
    { instr: 'arpa', vol: 24, eventos: acAldea.flatMap((a, c) => [4, 8].map((f) => ({ fila: c * 12 + f, nota: acorde(a)[2] + 60, dur: 4 }))) },
    { vol: 20, volGolpe: { K: 30, H: 14 }, eventos: bateria(acAldea.map(() => 'K...H...H...')) },
  ],
});

// Cave: E minor, dark and calm. Low drones, crystal bells with echo and drops.
const acCueva = ['Em', 'Em', 'C', 'C', 'Am', 'Am', 'B', 'B', 'Em', 'Em', 'C', 'C', 'Am', 'Am', 'B', 'B'];
const campanas = leerPista(`
  E5:8 B5:8 | -:8 G5:4 F#5:4 | E5:16 | -:16 | C6:8 B5:4 G5:4 | E5:8 -:8 | A5:4 B5:4 C6:8 | B5:8 F#5:8 |
  E6:8 D6:4 B5:4 | G5:8 -:8 | E5:4 G5:4 B5:4 E6:4 | D6:16 | C6:8 B5:4 A5:4 | G5:8 E5:8 | F#5:8 B4:8 | -:16`, 16);
const cueva = cancion({
  nombre: 'La cueva de cristal', tempo: 70, filasCompas: 16, compases: 16, filasPatron: 64,
  pistas: [
    { instr: 'cuerdas', vol: 24, soltar: true, eventos: sostenido(acCueva, 16, 0, 2, 2) },
    { instr: 'organo', vol: 14, soltar: true, eventos: sostenido(acCueva, 16, 2, 3, 2) },
    { instr: 'campana', vol: 42, eventos: campanas },
    { instr: 'campana', vol: 14, eventos: campanas.map((e) => ({ ...e, fila: e.fila + 3 })) }, // echo
    { instr: 'arpa', vol: 16, eventos: leerPista(`
      -:12 B6:4 | -:16 | -:16 | -:6 E7:2 -:8 | -:16 | -:10 G6:2 -:4 | -:16 | -:16 |
      -:4 B6:2 -:10 | -:16 | -:16 | -:8 E7:2 -:6 | -:16 | -:16 | -:2 F#6:2 -:12 | -:16`, 16) },
  ],
});

// Boss: E minor, fast and tense. Pulse lead, driving bass, organ, harp and drums.
const acJefe = ['Em', 'Em', 'C', 'D', 'Em', 'Em', 'Am', 'B'];
const jefe = cancion({
  nombre: 'El Guardian de Cuarzo', tempo: 140, filasCompas: 16, compases: 8, filasPatron: 64,
  pistas: [
    { instr: 'pulso', vol: 36, soltar: true, eventos: leerPista(`
      E5:2 E5:2 G5:2 E5:2 B5:4 A5:2 G5:2 | F#5:4 G5:2 F#5:2 E5:8 | E5:2 E5:2 G5:2 E5:2 C6:4 B5:2 A5:2 | B5:4 A5:4 F#5:8 |
      E6:4 D6:2 B5:2 G5:4 B5:4 | E6:4 D6:2 B5:2 E5:8 | A5:2 B5:2 C6:4 E6:4 C6:4 | B5:4 D#6:4 F#6:4 B5:4`, 16, -12) },
    { instr: 'bajo', vol: 46, soltar: true, eventos: acJefe.flatMap((a, c) => [0, 0, 12, 0, 0, 12, 7, 12].map((d, i) => ({ fila: c * 16 + i * 2, nota: acorde(a)[0] + 36 + d, dur: 2 }))) },
    { instr: 'organo', vol: 16, soltar: true, eventos: sostenido(acJefe, 16, 2, 3) },
    { instr: 'arpa', vol: 22, eventos: arpegio(acJefe, 16, [[0, 1], [1, 1], [2, 1], [1, 1]], 2, 4) },
    { vol: 40, volGolpe: { K: 50, S: 38, H: 16 }, eventos: bateria(acJefe.map((_, c) => (c === 7 ? 'K.S.S.SSK.S.SSSS' : 'K.HKS.H.K.HKS.HS'))) },
  ],
});

// Lake Serene: D major, calm. Flute over harp arpeggios in sixteenths (like water).
const acLago = ['D', 'Bm', 'G', 'A', 'D', 'F#m', 'G', 'A', 'Bm', 'G', 'D', 'A', 'Bm', 'Em', 'G', 'A'];
const lago = cancion({
  nombre: 'El Lago Sereno', tempo: 88, filasCompas: 16, compases: 16, filasPatron: 64,
  pistas: [
    { instr: 'flauta', vol: 44, soltar: true, eventos: leerPista(`
      F#5:6 A5:2 D6:4 C#6:4 | B5:8 A5:4 F#5:4 | G5:6 B5:2 D6:4 B5:4 | A5:12 -:4 |
      F#5:6 A5:2 D6:4 E6:4 | C#6:8 A5:4 F#5:4 | B5:4 A5:4 G5:4 B5:4 | A5:16 |
      D6:6 C#6:2 B5:4 F#5:4 | G5:8 B5:4 D6:4 | F#6:6 E6:2 D6:8 | C#6:4 E6:4 A5:8 |
      B5:6 C#6:2 D6:4 B5:4 | G5:4 B5:4 E6:8 | D6:4 B5:4 G5:4 B5:4 | A5:12 C#6:4`, 16, -12) },
    { instr: 'arpa', vol: 26, eventos: arpegio(acLago, 16, [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [0, 1], [2, 0], [1, 0]], 2, 3) },
    { instr: 'cuerdas', vol: 16, soltar: true, eventos: sostenido(acLago, 16, 1, 4) },
    { instr: 'bajo', vol: 34, soltar: true, eventos: acLago.flatMap((a, c) => [{ fila: c * 16, nota: acorde(a)[0] + 36, dur: 8 }, { fila: c * 16 + 8, nota: acorde(a)[2] + 36, dur: 8 }]) },
  ],
});

// Sunken temple: A minor, mysterious. Organ drones, crystal bells with echo and drips.
const acTemplo = ['Am', 'Am', 'F', 'F', 'Dm', 'Dm', 'E', 'E', 'Am', 'Am', 'F', 'F', 'Dm', 'Dm', 'E', 'E'];
const campanasTemplo = leerPista(`
  A5:8 E5:8 | -:8 F5:4 E5:4 | C6:8 A5:8 | -:16 | D6:8 C6:4 A5:4 | F5:8 -:8 | G#5:4 B5:4 E6:8 | D6:8 B5:8 |
  A5:4 C6:4 E6:8 | D6:8 C6:8 | F6:8 E6:4 C6:4 | A5:16 | D6:6 E6:2 F6:8 | E6:8 D6:8 | B5:8 G#5:8 | A5:16`, 16);
const templo = cancion({
  nombre: 'El templo hundido', tempo: 76, filasCompas: 16, compases: 16, filasPatron: 64,
  pistas: [
    { instr: 'organo', vol: 20, soltar: true, eventos: sostenido(acTemplo, 16, 0, 2, 2) },
    { instr: 'cuerdas', vol: 14, soltar: true, eventos: sostenido(acTemplo, 16, 2, 3, 2) },
    { instr: 'campana', vol: 40, eventos: campanasTemplo },
    { instr: 'campana', vol: 13, eventos: campanasTemplo.map((e) => ({ ...e, fila: e.fila + 3 })) }, // echo
    { instr: 'arpa', vol: 15, eventos: leerPista(`
      -:10 A6:2 -:4 | -:16 | -:4 E7:2 -:10 | -:16 | -:16 | -:12 C7:2 -:2 | -:16 | -:6 B6:2 -:8 |
      -:16 | -:2 E7:2 -:12 | -:16 | -:16 | -:8 A6:2 -:6 | -:16 | -:14 G#6:2 | -:16`, 16) },
  ],
});

// ---------------------------------------------------------------- sound effects
// Each effect is a sample of the module efectos.it (the first in the soundbank).
// They're generated at 12 kHz (they take up less space in the sound chip) and the code plays them
// with spcEffect(3, number, volume*16+pan): pitch 3 = 12 kHz.
const FREC_EF = 12000;
function efecto(dur, fn, amplitud = 0.9) { const v = []; for (let n = 0; n < FREC_EF * dur; n++) v.push(fn(n / FREC_EF, n)); return sonido(v, DO_CENTRAL, amplitud); }
const rEf = ruidoBlanco(11);
let filtro = 0;
const pasaBajos = (x, c) => (filtro += (x - filtro) * c);
const cuadrada = (f, t) => (Math.sin(TAU * f * t) >= 0 ? 1 : -1);
const EFECTOS = {
  ESPADA: efecto(0.16, (t) => { const c = 0.05 + 0.5 * Math.sin(Math.PI * t / 0.16); return pasaBajos(rEf(), c) * Math.sin(Math.PI * t / 0.16); }),
  GOLPE: efecto(0.13, (t) => (t < 0.02 ? rEf() : 0) + Math.sin(TAU * (60 + 90 * Math.exp(-t * 40)) * t) * Math.exp(-t * 25)),
  GIRO: efecto(0.42, (t) => { const c = 0.08 + 0.4 * Math.abs(Math.sin(TAU * 4.5 * t)); return pasaBajos(rEf(), c) * Math.sin(Math.PI * t / 0.42); }),
  CARGA: efecto(0.36, (t) => Math.sin(TAU * 1318.5 * t) * Math.exp(-t * 14) + (t > 0.09 ? Math.sin(TAU * 1975.5 * (t - 0.09)) * Math.exp(-(t - 0.09) * 12) : 0), 0.7),
  DANO: efecto(0.25, (t) => cuadrada(300 * Math.exp(-t * 4), t) * Math.exp(-t * 6) * 0.8, 0.75),
  MUERE: efecto(0.36, (t) => rEf() * Math.exp(-t * 18) * 0.7 + cuadrada(900 * Math.exp(-t * 5), t) * Math.exp(-t * 7) * 0.5, 0.8),
  TEXTO: efecto(0.03, (t) => cuadrada(1250, t) * (1 - t / 0.03), 0.35),
  PAGINA: efecto(0.09, (t) => cuadrada(t < 0.045 ? 880 : 1320, t) * (1 - (t % 0.045) / 0.06), 0.45),
  INICIO: efecto(0.7, (t) => { const k = Math.min(3, Math.floor(t / 0.1)), f = [1046.5, 1318.5, 1568, 2093][k], u = t - k * 0.1; return Math.sin(TAU * f * t) * Math.exp(-u * (k === 3 ? 4 : 18)); }, 0.75),
  COFRE: efecto(0.55, (t) => { const k = Math.min(4, Math.floor(t / 0.06)), f = [784, 1046.5, 1318.5, 1568, 2093][k], u = t - k * 0.06; return (Math.sin(TAU * f * t) + 0.3 * Math.sin(TAU * f * 2 * t)) * Math.exp(-u * (k === 4 ? 5 : 20)); }, 0.75),
  CURAR: efecto(0.18, (t) => Math.sin(TAU * (t < 0.07 ? 1318.5 : 1975.5) * t) * Math.exp(-(t % 0.07) * 18), 0.7),
  PUERTA: efecto(0.42, (t) => Math.sin(TAU * 70 * t) * Math.exp(-t * 20) + pasaBajos(rEf(), 0.05 + 0.1 * Math.sin(TAU * 6 * t) ** 2) * 1.5 * Math.min(1, t * 10) * Math.exp(-t * 4), 0.8),
  TINTINEO: efecto(0.14, (t) => (Math.sin(TAU * 2480 * t) + 0.7 * Math.sin(TAU * 3710 * t)) * Math.exp(-t * 30), 0.6),
  ESQUIRLA: efecto(0.16, (t) => { const x = rEf(); const v = x - filtro; filtro = x; return v * Math.sin(Math.PI * t / 0.16) * 0.8 + Math.sin(TAU * (1800 - 4000 * t) * t) * 0.3 * Math.exp(-t * 15); }, 0.6),
  MONEDA: efecto(0.16, (t) => (t < 0.05 ? Math.sin(TAU * 1975.5 * t) : Math.sin(TAU * 2637 * t)) * Math.exp(-(t < 0.05 ? t : t - 0.05) * 14), 0.6),
  JEFE_MUERE: efecto(0.8, (t) => rEf() * Math.exp(-t * 3.5) * 0.8 + Math.sin(TAU * (90 * Math.exp(-t * 1.5)) * t) * Math.exp(-t * 2) * 0.6 + (t < 0.5 ? Math.sin(TAU * 2480 * t) * Math.exp(-(t % 0.12) * 25) * 0.3 : 0), 0.9),
};
const nombresEf = Object.keys(EFECTOS);
const efectos = escribirIT({
  nombre: 'efectos', tempo: 125, velocidad: 6,
  instrumentos: nombresEf.map((n) => ({ nombre: n.toLowerCase(), muestra: EFECTOS[n], fadeout: 512 })),
  patrones: [Array.from({ length: 64 }, () => [null])], orden: [0],
});

// ---------------------------------------------------------------- output
for (const [nombre, datos] of [['efectos', efectos], ['titulo', titulo], ['bosque', bosque], ['aldea', aldea], ['cueva', cueva], ['jefe', jefe], ['lago', lago], ['templo', templo]]) {
  fs.writeFileSync(path.join(SALIDA, `${nombre}.it`), datos);
  console.log(`  ${nombre}.it: ${(datos.length / 1024).toFixed(1)} KB`);
}
let h = '// GENERADO por herramientas/generar_audio.js: no editar a mano.\n// Sound effects (samples of sonido/efectos.it)\n';
nombresEf.forEach((n, i) => { h += `#define SFX_${n} ${i}\n`; });
h += `#define NUM_EFECTOS ${nombresEf.length}\n`;
fs.writeFileSync(path.join(RAIZ, 'src', 'efectos.h'), h);
console.log('Audio generado en sonido/');
