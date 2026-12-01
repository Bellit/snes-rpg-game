// Writes Impulse Tracker (.it) modules, the format that SNESMOD (the audio
// driver of PVSnesLib) converts for the SNES sound chip.
//
// Modulo = { nombre, tempo, velocidad, instrumentos: [{ nombre, muestra, fadeout }], patrones: [filas], orden: [n...] }
//   muestra = { datos: Int8Array, c5: rate for C-5, bucle: [start, end] | null, volumen: 0..64 }
//   patron = array of rows; each row = array per channel of { nota, instr, vol } | null
//   nota: MIDI number (60 = middle C = C-5 in IT), 'off' (release) or 'corte' (cut)

const NOTA_OFF = 255, NOTA_CORTE = 254;

function texto(buf, off, s, largo) { Buffer.from(s.slice(0, largo), 'latin1').copy(buf, off); }

function cabeceraInstrumento(ins, numMuestra) {
  const b = Buffer.alloc(554);
  b.write('IMPI', 0);
  texto(b, 0x04, ins.nombre.toLowerCase(), 12);
  b[0x11] = 0; // NNA: cut
  b.writeUInt16LE(ins.fadeout ?? 256, 0x14);
  b[0x17] = 60; // pitch-pan center
  b[0x18] = 128; // global volume
  b[0x19] = 32 | 128; // default pan (not used)
  b.writeUInt16LE(0x0214, 0x1c);
  b[0x1e] = 1;
  texto(b, 0x20, ins.nombre, 26);
  for (let n = 0; n < 120; n++) { b[0x40 + n * 2] = n; b[0x40 + n * 2 + 1] = numMuestra; }
  // envelopes off (the decay comes in the sample itself or with the note off + fadeout)
  return b;
}

function cabeceraMuestra(m, nombre, punteroDatos) {
  const b = Buffer.alloc(80);
  b.write('IMPS', 0);
  texto(b, 0x04, nombre.toLowerCase(), 12);
  b[0x11] = 64;
  b[0x12] = 1 | (m.bucle ? 16 : 0); // sample present (8 bits) + loop
  b[0x13] = m.volumen ?? 64;
  texto(b, 0x14, nombre, 26);
  b[0x2e] = 1; // signed
  b[0x2f] = 32;
  b.writeUInt32LE(m.datos.length, 0x30);
  b.writeUInt32LE(m.bucle ? m.bucle[0] : 0, 0x34);
  b.writeUInt32LE(m.bucle ? m.bucle[1] : 0, 0x38);
  b.writeUInt32LE(Math.round(m.c5), 0x3c);
  b.writeUInt32LE(punteroDatos, 0x48);
  return b;
}

function empaquetarPatron(filas) {
  const datos = [];
  for (const fila of filas) {
    fila.forEach((ev, canal) => {
      if (!ev) return;
      let mascara = 0;
      const resto = [];
      if (ev.nota !== undefined) { mascara |= 1; resto.push(ev.nota === 'off' ? NOTA_OFF : ev.nota === 'corte' ? NOTA_CORTE : ev.nota); }
      if (ev.instr !== undefined) { mascara |= 2; resto.push(ev.instr); }
      if (ev.vol !== undefined) { mascara |= 4; resto.push(Math.max(0, Math.min(64, Math.round(ev.vol)))); }
      if (!mascara) return;
      datos.push((canal + 1) | 0x80, mascara, ...resto);
    });
    datos.push(0);
  }
  const b = Buffer.alloc(8 + datos.length);
  b.writeUInt16LE(datos.length, 0);
  b.writeUInt16LE(filas.length, 2);
  Buffer.from(datos).copy(b, 8);
  return b;
}

function escribirIT(mod) {
  const ordenes = [...mod.orden, 255];
  const nIns = mod.instrumentos.length, nPat = mod.patrones.length;
  const cab = Buffer.alloc(0xc0);
  cab.write('IMPM', 0);
  texto(cab, 0x04, mod.nombre, 26);
  cab[0x1e] = 4; cab[0x1f] = 16;
  cab.writeUInt16LE(ordenes.length, 0x20);
  cab.writeUInt16LE(nIns, 0x22);
  cab.writeUInt16LE(nIns, 0x24); // one sample per instrument
  cab.writeUInt16LE(nPat, 0x26);
  cab.writeUInt16LE(0x0214, 0x28);
  cab.writeUInt16LE(0x0214, 0x2a);
  cab.writeUInt16LE(0x0d, 0x2c); // stereo + instruments + linear slides
  cab[0x30] = 128; cab[0x31] = 48;
  cab[0x32] = mod.velocidad ?? 6; cab[0x33] = mod.tempo ?? 125; cab[0x34] = 128;
  for (let c = 0; c < 64; c++) { cab[0x40 + c] = c < 8 ? 32 : 32 | 128; cab[0x80 + c] = 64; }

  const tablaLargo = ordenes.length + nIns * 4 * 2 + nPat * 4;
  let pos = 0xc0 + tablaLargo;
  const partes = [], ptrIns = [], ptrMue = [], ptrPat = [];
  mod.instrumentos.forEach((ins, i) => { ptrIns.push(pos); const b = cabeceraInstrumento(ins, i + 1); partes.push(b); pos += b.length; });
  const cabMuestras = [];
  mod.instrumentos.forEach(() => { ptrMue.push(pos); pos += 80; });
  const patrones = mod.patrones.map(empaquetarPatron);
  patrones.forEach((p) => { ptrPat.push(pos); pos += p.length; });
  // sample data at the end
  const datosMuestras = [];
  mod.instrumentos.forEach((ins) => { cabMuestras.push(cabeceraMuestra(ins.muestra, ins.nombre, pos)); const d = Buffer.from(Int8Array.from(ins.muestra.datos).buffer); datosMuestras.push(d); pos += d.length; });

  const tabla = Buffer.alloc(tablaLargo);
  let t = 0;
  ordenes.forEach((o) => { tabla[t++] = o; });
  for (const p of [...ptrIns, ...ptrMue, ...ptrPat]) { tabla.writeUInt32LE(p, t); t += 4; }
  return Buffer.concat([cab, tabla, ...partes, ...cabMuestras, ...patrones, ...datosMuestras]);
}

module.exports = { escribirIT };
