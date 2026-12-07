-- Full episode 3: chosen on the title; the slope, the ruins, the dark gallery (dark without the
-- lantern, lit with it), the sundial (wrong order and right order), the false wall, the Sentinel
-- (bounces from the front, falls from behind), the duel with Nyra, the Stone Light and the end screen.
local W = emu.memType.snesWorkRam
local EV_EPISODIO2 = 0x1FFF
local EV2_LINTERNA, EV2_RELOJ, EV2_JEFE3, EV2_NYRA2, EV2_LUZ, EV2_COFRE = 1, 2, 4, 8, 16, 32
local MOD_JEFE = 5
local frame, res, fase, t, entrada = 0, 0, 0, 0, nil
local luzOscura, luzLinterna, vioPiedra, monedasAntes = 0, 0, false, 0
local function bit(n, c) if c then res = res | (1 << n) end end
local function r8(n) return emu.read(DIR[n], W) end
local function r16(n) return emu.readWord(DIR[n], W) end
local function ponerHeroe(x, y, dir, volteado) emu.writeWord(DIR.heroeX, x, W); emu.writeWord(DIR.heroeY, y, W); emu.write(DIR.direccion, dir, W); emu.write(DIR.volteado, volteado, W) end
local function siguiente() fase = fase + 1; t = frame end
local function cerrarDialogo(dt) if r8('dialogoActivo') == 1 then if dt % 16 < 2 then entrada = {a = true} end; return false end; return true end
-- average brightness of the screen (0..765)
local function luz()
  local buf, suma = emu.getScreenBuffer(), 0
  for i = 1, #buf, 7 do local c = buf[i]; suma = suma + ((c >> 16) & 255) + ((c >> 8) & 255) + (c & 255) end
  return suma / (#buf / 7)
end
-- strike the sun stone n (object 1, 2, 3) from below
local function golpearPiedra(n, dt)
  if dt == 1 then ponerHeroe(emu.readWord(DIR.objX + n * 2, W), emu.readWord(DIR.objY + n * 2, W) + 18, 1, 0) end
  if dt == 3 or dt == 4 then entrada = {b = true} end -- (two frames: the first one after the teleport can be slow)
end

emu.addEventCallback(function() if entrada then emu.setInput(entrada, 0) end end, emu.eventType.inputPolled)
emu.addEventCallback(function()
  frame = frame + 1
  entrada = nil
  local dt = frame - t
  if fase >= 2 then emu.write(DIR.invulnerable, 59, W) end

  if fase == 0 then -- title: right, right (episode 3) and Start
    if (frame >= 200 and frame < 203) or (frame >= 215 and frame < 218) then entrada = {right = true} end
    if frame >= 240 and frame < 244 then entrada = {start = true} end
    if frame > 244 and r8('zona') == 1 and r16('heroeX') == 248 then siguiente() end
  elseif fase == 1 then
    if dt > 150 and cerrarDialogo(dt) then
      bit(0, r8('episodio') == 3 and r16('eventos') == EV_EPISODIO2 and r16('eventos2') == 0)
      siguiente()
    end
  elseif fase == 2 then -- east of the village: the slope
    if dt == 1 then ponerHeroe(470, 116, 2, 0) end
    entrada = {right = true}
    if r8('zona') == 11 then siguiente() end
  elseif fase == 3 and dt > 150 then -- up to the entrance of the ruins
    if dt == 151 then ponerHeroe(320, 116, 1, 0) end
    entrada = {up = true}
    if r8('zona') == 12 then bit(1, true); siguiente() end
  elseif fase == 4 and dt > 150 then -- west: the dark gallery, without the lantern
    if dt == 151 then luzRuinas = luz(); ponerHeroe(24, 276, 2, 1) end
    entrada = {left = true}
    if r8('zona') == 13 then siguiente() end
  elseif fase == 5 then
    if dt == 160 then luzOscura = luz() end
    if dt == 165 then ponerHeroe(456, 276, 2, 0) end
    if dt > 165 then entrada = {right = true} end
    if dt > 165 and r8('zona') == 12 then bit(2, luzOscura < luzRuinas * 0.5); siguiente() end
  elseif fase == 6 and dt > 150 then -- the lantern, in the east room
    if dt == 151 then ponerHeroe(448, 292, 1, 0) end
    if dt >= 153 and dt <= 154 then entrada = {a = true} end -- (two frames: the first one after the teleport can be slow)
    if dt > 155 and cerrarDialogo(dt) then bit(3, (r16('eventos2') & EV2_LINTERNA) ~= 0 and r8('llaves') == 0); siguiente() end -- the lantern, not a key
  elseif fase == 7 then -- sundial: the sunset stone first is wrong: they all go out
    golpearPiedra(3, dt)
    if dt == 30 then bit(4, emu.read(DIR.objFlag + 3, W) == 0 and r8('relojPaso') == 0); siguiente() end
  elseif fase == 8 then -- dawn (east), midday (south), sunset (west): the sun door opens
    if dt <= 30 then golpearPiedra(1, dt) elseif dt <= 60 then golpearPiedra(2, dt - 30) elseif dt <= 90 then golpearPiedra(3, dt - 60) end
    if dt > 90 and cerrarDialogo(dt) and dt > 100 then bit(5, (r16('eventos2') & EV2_RELOJ) ~= 0); siguiente() end
  elseif fase == 9 then -- the dark gallery again, now lit
    if dt == 1 then ponerHeroe(24, 276, 2, 1) end
    entrada = {left = true}
    if r8('zona') == 13 then siguiente() end
  elseif fase == 10 then
    if dt == 160 then luzLinterna = luz() end
    if dt == 165 then monedasAntes = r16('monedas'); ponerHeroe(128, 300, 0, 0) end -- the false wall is gone: down
    if dt > 165 and dt < 220 then entrada = {down = true} end
    if dt == 222 then pasa = r16('heroeY') > 330; ponerHeroe(128, 404, 1, 0) end
    if dt == 224 then entrada = {a = true} end
    if dt > 226 and cerrarDialogo(dt) then
      bit(6, luzLinterna > luzOscura * 2)
      bit(7, pasa and (r16('eventos2') & EV2_COFRE) ~= 0 and r16('monedas') == monedasAntes + 50)
      siguiente()
    end
  elseif fase == 11 then -- back to the ruins and north, through the sun door
    if dt == 1 then ponerHeroe(456, 276, 2, 0) end
    entrada = {right = true}
    if r8('zona') == 12 then siguiente() end
  elseif fase == 12 and dt > 150 then
    if dt == 151 then ponerHeroe(248, 60, 1, 0) end
    entrada = {up = true}
    if r8('zona') == 14 then siguiente() end
  elseif fase == 13 then -- the Sentinel wakes up
    if dt > 150 and cerrarDialogo(dt) then siguiente() end
  elseif fase == 14 then
    if dt == 20 then bit(8, r8('jefeEstado') == 3 and r8('musicaActual') == MOD_JEFE) end
    ponerHeroe(380, 330, 0, 0)
    for n = 0, 5 do if emu.read(DIR.esqVida + n, W) > 0 then vioPiedra = true end end
    if dt > 260 then bit(9, vioPiedra); siguiente() end
  elseif fase == 15 then -- from the front (it looks down, the hero below): no damage, but a blow in the eye blinds it
    emu.write(DIR.jefeDir, 0, W); emu.writeWord(DIR.jefeTiempo, 1, W); emu.write(DIR.jefeInv, 0, W)
    ponerHeroe(r16('jefeX') + 8, r16('jefeY') + 40, 1, 0)
    if dt == 2 then entrada = {b = true} end
    if dt == 25 then bit(10, r8('jefeVida') == 10); bit(15, r8('jefeCiego') > 0); siguiente() end
  elseif fase == 16 then -- from behind (above it), one blow with one point of health left
    if dt == 1 then emu.write(DIR.jefeVida, 1, W) end
    if dt < 6 then emu.write(DIR.jefeDir, 0, W); emu.writeWord(DIR.jefeTiempo, 1, W); emu.write(DIR.jefeInv, 0, W); ponerHeroe(r16('jefeX') + 8, r16('jefeY') - 30, 0, 0) end
    if dt == 3 then entrada = {b = true} end
    if r8('dialogoActivo') == 1 and dt > 20 then bit(11, (r16('eventos2') & EV2_JEFE3) ~= 0 and r8('jefeTipo') == 3); siguiente() end
    if dt > 400 then siguiente() end
  elseif fase == 17 then -- Nyra begs; then the duel: one blow when she shows up
    if cerrarDialogo(dt) and dt > 5 then siguiente() end
  elseif fase == 18 then
    if dt == 1 then emu.write(DIR.jefeVida, 1, W) end
    if r8('jefeEstado') == 13 and not golpeNyra then
      golpeNyra = frame
      ponerHeroe(r16('jefeX'), r16('jefeY') - 20, 0, 0)
    end
    if golpeNyra and frame == golpeNyra + 2 then entrada = {b = true} end
    if r8('dialogoActivo') == 1 and dt > 30 then siguiente() end
    if dt > 600 then siguiente() end
  elseif fase == 19 then -- she gives up and leaves
    if cerrarDialogo(dt) and dt > 5 then bit(12, (r16('eventos2') & EV2_NYRA2) ~= 0); siguiente() end
  elseif fase == 20 and dt > 10 then -- the Stone Light on the altar
    ponerHeroe(248, 116, 1, 0); entrada = {a = true}; siguiente()
  elseif fase == 21 and dt > 3 then
    if cerrarDialogo(dt) then bit(13, (r16('eventos2') & EV2_LUZ) ~= 0); siguiente() end
  elseif fase == 22 then -- back: hall -> ruins -> slope -> village
    if dt == 1 then ponerHeroe(248, 420, 0, 0) end
    entrada = {down = true}
    if r8('zona') == 12 then siguiente() end
  elseif fase == 23 and dt > 150 then
    if dt == 151 then ponerHeroe(248, 420, 0, 0) end
    entrada = {down = true}
    if r8('zona') == 11 then siguiente() end
  elseif fase == 24 and dt > 150 then
    if dt == 151 then ponerHeroe(24, 116, 2, 1) end
    entrada = {left = true}
    if r8('zona') == 1 then siguiente() end
  elseif fase == 25 and dt > 150 then -- Tobías
    ponerHeroe(224, 200, 2, 1); entrada = {a = true}; siguiente()
  elseif fase == 26 and dt > 3 then
    if cerrarDialogo(dt) then siguiente() end
  elseif fase == 27 and dt == 200 then
    bit(14, r8('finEpisodio') == 1 and r8('episodio') == 3)
    emu.stop(res)
  end
  if frame > 16000 then emu.stop(res + 65536 + fase * 131072) end
end, emu.eventType.endFrame)
