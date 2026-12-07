-- Full episode 1: crystal gallery (switches, barrier, key), door, chest, sanctuary, boss, Pip, Amber Light,
-- back to Tobías and the end screen. Moves the hero by writing to RAM to save time.
USAR_PRELUDIO()
local W = emu.memType.snesWorkRam
local EV_LLAVE, EV_CORAZON, EV_PUERTA, EV_JEFE, EV_PIP, EV_LUZ = 1, 2, 4, 8, 16, 32
local MOD_TITULO, MOD_JEFE = 1, 5
local frame, res, fase, t, entrada = 0, 0, 0, 0, nil
local vioEsquirla, maxCuarzo, pausaMusica, tarjeta = false, 0, 0, false
local EV_BARRERA = 0x0800
local vioBarrera, encendido, apagado = false, false, false
local function bit(n, c) if c then res = res | (1 << n) end end
local function r8(n) return emu.read(DIR[n], W) end
local function r16(n) return emu.readWord(DIR[n], W) end
local function ponerHeroe(x, y, dir, volteado) emu.writeWord(DIR.heroeX, x, W); emu.writeWord(DIR.heroeY, y, W); emu.write(DIR.direccion, dir, W); emu.write(DIR.volteado, volteado, W) end
local function cerca(r, g, b, R, G, B) return math.abs(r - R) <= 5 and math.abs(g - G) <= 5 and math.abs(b - B) <= 5 end
local function contar(R, G, B)
  local buf, n = emu.getScreenBuffer(), 0
  for i = 1, #buf do local c = buf[i]; if cerca((c >> 16) & 255, (c >> 8) & 255, c & 255, R, G, B) then n = n + 1 end end
  return n
end
local function siguiente() fase = fase + 1; t = frame end
-- closes the open dialogue pressing A every 16 frames; returns true when there's none left
local function cerrarDialogo(dt) if r8('dialogoActivo') == 1 then if dt % 16 < 2 then entrada = {a = true} end; return false end; return true end

emu.addEventCallback(function() if PARTIDA_LISTA and entrada then emu.setInput(entrada, 0) end end, emu.eventType.inputPolled)
emu.addEventCallback(function()
  if not PARTIDA_LISTA then return end
  frame = frame + 1
  entrada = nil
  local dt = frame - t
  if fase < 20 or fase >= 100 then emu.write(DIR.invulnerable, 59, W) end -- the hero doesn't die during the test

  if fase == 0 then -- to the cave: from the forest, up to the cave mouth
    if dt == 1 then ponerHeroe(416, 112, 1, 0) end; entrada = {up = true}
    if r8('zona') == 2 then siguiente() end
  elseif fase == 1 and dt > 150 then -- west passage of the cave: the crystal gallery
    if dt == 151 then ponerHeroe(40, 276, 2, 1) end; entrada = {left = true}
    if r8('zona') == 7 then fase = 100; t = frame end
  elseif fase == 100 and dt > 150 then -- the barrier blocks the key room
    ponerHeroe(264, 132, 1, 0); entrada = {a = true}; fase = 101; t = frame
  elseif fase == 101 and dt > 3 then
    if r8('dialogoActivo') == 1 and dt == 4 then vioBarrera = (r16('eventos') & EV_BARRERA) == 0 end
    if cerrarDialogo(dt) then fase = 102; t = frame end
  elseif fase == 102 then -- one switch lights up... and goes out when the time runs out
    if dt == 1 then ponerHeroe(64, 66, 1, 0) end
    if dt == 3 or dt == 4 then entrada = {b = true} end -- (two frames: the first one after the teleport can be slow)
    if dt == 30 then
      encendido = emu.read(DIR.objFlag, W) == 1 and r16('tiempoInterruptores') > 0
      emu.writeWord(DIR.tiempoInterruptores, 2, W); fase = 103; t = frame
    end
  elseif fase == 103 then
    if r8('dialogoActivo') == 1 and not apagado then apagado = emu.read(DIR.objFlag, W) == 0 end
    if dt > 5 and cerrarDialogo(dt) then bit(12, encendido and apagado); fase = 104; t = frame end
  elseif fase == 104 then -- the three switches in a row: the barrier opens
    if dt == 1 then ponerHeroe(64, 66, 1, 0) elseif dt == 40 then ponerHeroe(432, 66, 1, 0) elseif dt == 80 then ponerHeroe(48, 402, 1, 0) end
    if dt == 3 or dt == 4 or dt == 43 or dt == 44 or dt == 83 or dt == 84 then entrada = {b = true} end
    if dt > 83 and r8('dialogoActivo') == 1 then
      bit(13, vioBarrera and (r16('eventos') & EV_BARRERA) ~= 0)
      fase = 105; t = frame
    end
    if dt > 300 then fase = 105; t = frame end
  elseif fase == 105 then
    if cerrarDialogo(dt) then fase = 106; t = frame end
  elseif fase == 106 and dt > 10 then -- chest with the key, in the north room
    ponerHeroe(248, 68, 1, 0); entrada = {a = true}; fase = 107; t = frame
  elseif fase == 107 and dt > 3 then
    if cerrarDialogo(dt) then bit(0, (r16('eventos') & EV_LLAVE) ~= 0 and r8('llaves') == 1); fase = 108; t = frame end
  elseif fase == 108 then -- back to the cave through the east passage
    if dt == 1 then ponerHeroe(456, 276, 2, 0) end; entrada = {right = true}
    if r8('zona') == 2 then fase = 109; t = frame end
  elseif fase == 109 and dt > 150 then
    fase = 3; t = frame
  elseif fase == 3 and dt > 10 then -- locked door (240,192): A with the key
    ponerHeroe(248, 214, 1, 0); entrada = {a = true}; siguiente()
  elseif fase == 4 and dt > 3 then
    if cerrarDialogo(dt) then bit(1, (r16('eventos') & EV_PUERTA) ~= 0 and r8('llaves') == 0); siguiente() end
  elseif fase == 5 and dt > 10 then -- heart chest (416,224)
    ponerHeroe(416, 244, 1, 0); entrada = {a = true}; siguiente()
  elseif fase == 6 and dt > 3 then
    if cerrarDialogo(dt) then bit(2, r8('vidaMax') == 8); siguiente() end
  elseif fase == 7 and dt > 10 then -- to the sanctuary through the northern passage
    if dt == 11 then ponerHeroe(248, 40, 1, 0) end; entrada = {up = true}
    if r8('zona') == 3 then siguiente() end
  elseif fase == 8 then -- Pip shouts for help: close the dialogue and the Guardian wakes up
    if dt > 150 and cerrarDialogo(dt) then pausaMusica = frame; fase = 80 end
  elseif fase == 80 then -- loading the boss song pauses the game for a moment
    if r8('jefeEstado') == 3 then
      pausaMusica = frame - pausaMusica
      bit(3, r8('musicaActual') == MOD_JEFE)
      fase = 9; t = frame
    end
  elseif fase == 9 then -- let it fight for a while: it has to throw shards
    ponerHeroe(380, 330, 0, 0)
    for n = 0, 5 do if emu.read(DIR.esqVida + n, W) > 0 then vioEsquirla = true end end
    if dt > 60 then maxCuarzo = math.max(maxCuarzo, contar(239, 222, 255)) end
    if dt > 260 then bit(4, vioEsquirla); bit(5, maxCuarzo > 100); siguiente() end
  elseif fase == 10 then -- with the chest closed the sword bounces off (it doesn't lose health)
    emu.write(DIR.jefeEstado, 3, W); emu.writeWord(DIR.jefeTiempo, 0, W); emu.write(DIR.jefeInv, 0, W)
    ponerHeroe(r16('jefeX') + 8, r16('jefeY') + 36, 1, 0)
    if dt == 2 then entrada = {b = true} end
    if dt == 25 then bit(6, r8('jefeVida') == 10); siguiente() end
  elseif fase == 11 then -- chest open and one point of health left: one blow knocks it down
    if dt == 1 then emu.write(DIR.jefeEstado, 5, W); emu.writeWord(DIR.jefeTiempo, 0, W); emu.write(DIR.jefeVida, 1, W); emu.write(DIR.jefeInv, 0, W) end
    if dt < 5 then ponerHeroe(r16('jefeX') + 8, r16('jefeY') + 36, 1, 0) end
    if dt == 3 then entrada = {b = true} end
    if r8('dialogoActivo') == 1 and dt > 20 then bit(7, (r16('eventos') & EV_JEFE) ~= 0); siguiente() end
    if dt > 400 then siguiente() end
  elseif fase == 12 then -- Pip's thanks; when it closes, Pip goes home
    if cerrarDialogo(dt) then bit(8, (r16('eventos') & EV_PIP) ~= 0); siguiente() end
  elseif fase == 13 and dt > 10 then -- the Amber Light on the altar
    ponerHeroe(248, 116, 1, 0); entrada = {a = true}; siguiente()
  elseif fase == 14 and dt > 3 then
    if cerrarDialogo(dt) then bit(9, (r16('eventos') & EV_LUZ) ~= 0); siguiente() end
  elseif fase == 15 then -- back: sanctuary -> cave -> forest -> village
    if dt == 1 then ponerHeroe(248, 420, 0, 0) end; entrada = {down = true}
    if r8('zona') == 2 then siguiente() end
  elseif fase == 16 and dt > 150 then
    if dt == 151 then ponerHeroe(248, 420, 0, 0) end; entrada = {down = true}
    if r8('zona') == 0 then siguiente() end
  elseif fase == 17 and dt > 150 then
    if dt == 151 then ponerHeroe(248, 24, 1, 0) end; entrada = {up = true}
    if r8('zona') == 1 then siguiente() end
  elseif fase == 18 and dt > 150 then -- talk to Tobías (to his right, looking left)
    ponerHeroe(224, 200, 2, 1); entrada = {a = true}; siguiente()
  elseif fase == 19 and dt > 3 then
    if cerrarDialogo(dt) then siguiente() end
  elseif fase == 20 and dt == 200 then -- end screen: gold text on black
    bit(10, r8('finEpisodio') == 1 and contar(255, 222, 115) > 30)
    siguiente()
  elseif fase == 21 then -- Start: the "EPISODIO 2" title card and it carries on in Brezal
    if dt >= 30 and dt < 34 then entrada = {start = true} end -- on the end screen you have to release it first
    if dt == 120 then tarjeta = contar(255, 222, 115) > 30 end
    if dt == 600 then
      bit(11, tarjeta and r8('episodio') == 2 and r8('zona') == 1 and r8('vidaMax') == 8)
      emu.stop(res)
    end
  end
  if frame > 12000 then emu.stop(res + 65536 + fase * 131072) end
end, emu.eventType.endFrame)
