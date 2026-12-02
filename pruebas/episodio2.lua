-- Full episode 2: chosen on the title; the Juncal marsh (bramble, mushroom, Odo's frog quest), lake, boatman, temple, bracelet, block puzzle
-- (pushed with the controller), Nyra, the Lily-Pad Eel, the Dew Light and the end screen.
local W = emu.memType.snesWorkRam
local EV_EPISODIO1, EV_BRAZALETE, EV_PLACA, EV_NYRA, EV_JEFE2, EV_ROCIO = 0x3F, 0x40, 0x80, 0x100, 0x200, 0x400
local MOD_JEFE = 5
local frame, res, fase, t, entrada = 0, 0, 0, 0, nil
local vioGota, maxAnguila = false, 0
local EV_MISION, EV_MISION_HECHA = 0x2000, 0x4000
local bloqueada, cortada, vioEspora = false, false, false
-- shortest solution of the temple puzzle (blocks: x, y, push direction), from herramientas/sokoban.js
EMPUJES = {{2,14,0,1},{2,15,1,0},{3,15,1,0},{4,15,1,0},{5,15,1,0},{6,15,0,1},{3,16,0,1},{3,14,0,1},{3,17,1,0},{4,17,1,0},{5,17,1,0},{6,17,1,0},{7,17,1,0},{8,17,1,0}}
local function bit(n, c) if c then res = res | (1 << n) end end
local function r8(n) return emu.read(DIR[n], W) end
local function r16(n) return emu.readWord(DIR[n], W) end
local function ponerHeroe(x, y, dir, volteado) emu.writeWord(DIR.heroeX, x, W); emu.writeWord(DIR.heroeY, y, W); emu.write(DIR.direccion, dir, W); emu.write(DIR.volteado, volteado, W) end
local function contar(R, G, B)
  local buf, n = emu.getScreenBuffer(), 0
  for i = 1, #buf do local c = buf[i]; if math.abs(((c >> 16) & 255) - R) <= 5 and math.abs(((c >> 8) & 255) - G) <= 5 and math.abs((c & 255) - B) <= 5 then n = n + 1 end end
  return n
end
local function siguiente() fase = fase + 1; t = frame end
local function cerrarDialogo(dt) if r8('dialogoActivo') == 1 then if dt % 16 < 2 then entrada = {a = true} end; return false end; return true end

emu.addEventCallback(function() if entrada then emu.setInput(entrada, 0) end end, emu.eventType.inputPolled)
emu.addEventCallback(function()
  frame = frame + 1
  entrada = nil
  local dt = frame - t
  if fase >= 2 then emu.write(DIR.invulnerable, 59, W) end

  if fase == 0 then -- title: right (episode 2) and Start
    if frame >= 200 and frame < 203 then entrada = {right = true} end -- after the title fade-in
    if frame >= 240 and frame < 244 then entrada = {start = true} end
    if frame > 244 and r8('zona') == 1 and r16('heroeX') == 248 then siguiente() end
  elseif fase == 1 then -- intro of the episode
    if dt > 150 and cerrarDialogo(dt) then
      bit(0, r8('episodio') == 2 and (r16('eventos') & EV_EPISODIO1) == EV_EPISODIO1)
      siguiente()
    end
  elseif fase == 2 then -- west of the village: to the Juncal marsh
    if dt == 1 then ponerHeroe(40, 388, 2, 1) end
    entrada = {left = true}
    if r8('zona') == 8 then fase = 200; t = frame end
  elseif fase == 200 and dt > 150 then -- the first bramble closes the gap; the sword cuts it
    if dt == 151 then ponerHeroe(272, 356, 1, 0) end
    if dt < 190 then entrada = {up = true} end
    if dt == 190 then bloqueada = r16('heroeY') >= 340 end
    if dt == 193 then entrada = {b = true} end
    if dt == 215 then cortada = emu.read(DIR.objFlag + 1, W) > 0 end
    if dt > 215 and dt < 270 then entrada = {up = true} end
    if dt == 270 then bit(13, bloqueada and cortada and r16('heroeY') < 330); fase = 201; t = frame end
  elseif fase == 201 then -- the mushroom wakes up and spits spores
    if dt == 1 then ponerHeroe(300, 232, 2, 0) end
    for n = 0, 5 do if emu.read(DIR.esqVida + n, W) > 0 then vioEspora = true end end
    if dt == 260 then bit(14, vioEspora and emu.read(DIR.enemTipo, W) == 4); fase = 202; t = frame end
  elseif fase == 202 then -- Odo asks for six frogs
    if dt == 1 then ponerHeroe(176, 116, 1, 0) end
    if dt == 3 then entrada = {a = true} end
    if dt > 5 and cerrarDialogo(dt) then fase = 203; t = frame end
  elseif fase == 203 then -- a frog right below the hero: one blow
    if dt == 1 then ponerHeroe(200, 200, 0, 0) end
    if dt < 4 then
      emu.writeWord(DIR.enemX + 4, 200, W); emu.writeWord(DIR.enemY + 4, 218, W)
      emu.write(DIR.enemEstado + 2, 1, W); emu.write(DIR.enemVida + 2, 1, W); emu.write(DIR.enemInv + 2, 0, W); emu.writeWord(DIR.enemTiempo + 4, 20, W)
    end
    if dt == 4 then entrada = {b = true} end
    if dt == 40 then misionOk = (r16('eventos') & EV_MISION) ~= 0 and r8('ranas') == 1; emu.write(DIR.ranas, 6, W); fase = 204; t = frame end
  elseif fase == 204 then -- with six frogs, Odo gives the reward
    if dt == 1 then ponerHeroe(176, 116, 1, 0) end
    if dt == 3 then entrada = {a = true} end
    if dt > 5 and cerrarDialogo(dt) then
      bit(15, misionOk and (r16('eventos') & EV_MISION_HECHA) ~= 0 and r8('vidaMax') == 10 and r16('monedas') >= 60)
      fase = 205; t = frame
    end
  elseif fase == 205 then -- west exit of the marsh: the lake
    if dt == 1 then ponerHeroe(24, 356, 2, 1) end
    entrada = {left = true}
    if r8('zona') == 4 then bit(1, true); fase = 3; t = frame end
  elseif fase == 3 and dt > 150 then -- Bruno at the end of the jetty
    ponerHeroe(200, 150, 1, 0); entrada = {a = true}; siguiente()
  elseif fase == 4 and dt > 3 then
    cerrarDialogo(dt)
    if r8('zona') == 5 then bit(2, true); siguiente() end
  elseif fase == 5 and dt > 150 then -- chest with the root bracelet
    ponerHeroe(448, 228, 1, 0); entrada = {a = true}; siguiente()
  elseif fase == 6 and dt > 3 then
    if cerrarDialogo(dt) then bit(3, (r16('eventos') & EV_BRAZALETE) ~= 0); siguiente() end
  elseif fase == 7 then -- the statue in the hall: still while you look at it, it comes when you turn round
    if dt == 1 then
      ponerHeroe(300, 240, 2, 0) -- looking right, at the statue
      emu.writeWord(DIR.enemX + 4, 380, W); emu.writeWord(DIR.enemY + 4, 240, W)
    end
    if dt == 40 then quieta = emu.readWord(DIR.enemX + 4, W) == 380; emu.write(DIR.volteado, 1, W) end -- turns round
    if dt == 80 then
      local x = emu.readWord(DIR.enemX + 4, W)
      bit(16, quieta and x < 375)
      fase = 300; t = frame; empuje = 1
    end
  elseif fase == 300 then -- the three blocks onto the three plates (the shortest solution)
    local b = EMPUJES[empuje]
    if b == nil then fase = 9; t = frame; return end
    local bx, by, dx, dy = b[1] * 16, b[2] * 16, b[3], b[4]
    if dt == 1 then
      bloque = nil
      for k = 2, 4 do if emu.readWord(DIR.objX + k * 2, W) == bx and emu.readWord(DIR.objY + k * 2, W) == by then bloque = k end end
      ponerHeroe(bx - dx * 16, by - dy * 16, dy > 0 and 0 or dy < 0 and 1 or 2, dx < 0 and 1 or 0)
    end
    if bloque and emu.readWord(DIR.objX + bloque * 2, W) == bx + dx * 16 and emu.readWord(DIR.objY + bloque * 2, W) == by + dy * 16 and r8('bloqueMovPasos') == 0 then
      if empuje == 1 then bit(4, true) end
      empuje = empuje + 1; t = frame
    elseif dt > 1 then
      entrada = dx > 0 and {right = true} or dx < 0 and {left = true} or dy > 0 and {down = true} or {up = true}
    end
    if dt > 150 or bloque == nil then fase = 9; t = frame end
  elseif fase == 9 then
    if cerrarDialogo(dt) then bit(5, (r16('eventos') & EV_PLACA) ~= 0); siguiente() end
  elseif fase == 10 then -- through the grille, to the north room: Nyra
    if dt == 1 then ponerHeroe(248, 200, 1, 0) end
    if r8('dialogoActivo') == 0 then entrada = {up = true} end
    if r8('dialogoActivo') == 1 then siguiente() end
    if dt > 400 then siguiente() end
  elseif fase == 11 then
    if cerrarDialogo(dt) then
      bit(6, (r16('eventos') & EV_NYRA) ~= 0 and emu.read(DIR.enemEstado, W) == 1) -- the first owl comes out
      siguiente()
    end
  elseif fase == 12 then -- north passage: the Eel's pond
    if dt == 1 then ponerHeroe(248, 44, 1, 0) end
    entrada = {up = true}
    if r8('zona') == 6 then siguiente() end
  elseif fase == 13 then
    if dt > 150 and cerrarDialogo(dt) then siguiente() end
  elseif fase == 14 then
    if dt == 30 then bit(7, r8('jefeEstado') == 7 and r8('musicaActual') == MOD_JEFE) end
    ponerHeroe(248, 300, 1, 0) -- below the pond
    for n = 0, 5 do if emu.read(DIR.esqVida + n, W) > 0 then vioGota = true end end
    if dt > 30 then maxAnguila = math.max(maxAnguila, contar(74, 156, 107)) end
    if dt > 450 then bit(8, vioGota); bit(9, maxAnguila > 20); siguiente() end
  elseif fase == 15 then -- head out and one point of health left: one blow from above
    if dt == 1 then
      emu.write(DIR.jefeEstado, 10, W); emu.writeWord(DIR.jefeTiempo, 0, W); emu.write(DIR.jefeVida, 1, W); emu.write(DIR.jefeInv, 0, W)
      emu.writeWord(DIR.jefeX, 232, W); emu.writeWord(DIR.jefeY, 150, W)
    end
    if dt < 5 then ponerHeroe(240, 128, 0, 0) end
    if dt == 3 then entrada = {b = true} end
    if (r16('eventos') & EV_JEFE2) ~= 0 then bit(10, true); siguiente() end
    if dt > 400 then siguiente() end
  elseif fase == 16 and dt > 10 then -- the Dew Light on the altar
    ponerHeroe(248, 100, 1, 0); entrada = {a = true}; siguiente()
  elseif fase == 17 and dt > 3 then
    if cerrarDialogo(dt) then bit(11, (r16('eventos') & EV_ROCIO) ~= 0); siguiente() end
  elseif fase == 18 then -- back: pond -> temple -> jetty -> village
    if dt == 1 then ponerHeroe(248, 420, 0, 0) end
    entrada = {down = true}
    if r8('zona') == 5 then siguiente() end
  elseif fase == 19 and dt > 150 then
    if dt == 151 then ponerHeroe(248, 420, 0, 0) end
    entrada = {down = true}
    if r8('zona') == 4 then siguiente() end
  elseif fase == 20 and dt > 150 then
    if dt == 151 then ponerHeroe(470, 352, 2, 0) end
    entrada = {right = true}
    if r8('zona') == 8 then fase = 206; t = frame end
  elseif fase == 206 and dt > 150 then -- through the marsh, back to the village
    if dt == 151 then ponerHeroe(470, 388, 2, 0) end
    entrada = {right = true}
    if r8('zona') == 1 then fase = 21; t = frame end
  elseif fase == 21 and dt > 150 then -- Tobías
    ponerHeroe(224, 200, 2, 1); entrada = {a = true}; siguiente()
  elseif fase == 22 and dt > 3 then
    if cerrarDialogo(dt) then siguiente() end
  elseif fase == 23 and dt == 200 then
    bit(12, r8('finEpisodio') == 1 and r8('episodio') == 2 and contar(255, 222, 115) > 30)
    emu.stop(res)
  end
  if frame > 16000 then emu.stop(res + 65536 + fase * 131072) end
end, emu.eventType.endFrame)
