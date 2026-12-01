-- Sound: music on the title and in each zone, voices sounding and effects when attacking.
-- The music uses voices 0-4; SNESMOD plays the effects on the last voice (7).
USAR_PRELUDIO(200) -- first we listen to the title for a while
local W, D = emu.memType.snesWorkRam, emu.memType.spcDspRegisters
local MOD = {titulo = 1, bosque = 2, aldea = 3}
local frame, res, fase, t, entrada = 0, 0, 0, 0, nil
local maxTitulo, maxBosque, maxAldea, mAntes, mDespues = 0, 0, 0, 0, 0
local function bit(n, c) if c then res = res | (1 << n) end end
local function mascara() local m = 0; for v = 0, 7 do if emu.read(v * 16 + 8, D) > 0 then m = m | (1 << v) end end; return m end
local function voces() local m, n = mascara(), 0; for v = 0, 7 do if m & (1 << v) ~= 0 then n = n + 1 end end; return n end

emu.addEventCallback(function() if PARTIDA_LISTA and entrada then emu.setInput(entrada, 0) end end, emu.eventType.inputPolled)
emu.addEventCallback(function()
  frame = frame + 1
  if not PARTIDA_LISTA then
    if frame > 60 and frame < 180 then maxTitulo = math.max(maxTitulo, voces()) end
    if frame == 180 then bit(0, emu.read(DIR.musicaActual, W) == MOD.titulo); bit(1, maxTitulo >= 3) end
    return
  end
  entrada = nil
  emu.write(DIR.invulnerable, 59, W)
  local dt = frame - t
  if fase == 0 then
    bit(2, emu.read(DIR.musicaActual, W) == MOD.bosque); fase = 1; t = frame
  elseif fase == 1 then
    if dt < 50 then maxBosque = math.max(maxBosque, voces()); mAntes = mAntes | mascara() end
    if dt >= 50 and dt < 54 then entrada = {b = true} end
    if dt >= 50 and dt < 65 then mDespues = mDespues | mascara() end
    if dt == 65 then
      bit(3, maxBosque >= 2)
      bit(4, (mAntes & 128) == 0 and (mDespues & 128) ~= 0) -- voice 7: effect of the sword
      emu.writeWord(DIR.heroeX, 248, W); emu.writeWord(DIR.heroeY, 24, W); fase = 2; t = frame
    end
  elseif fase == 2 then
    entrada = {up = true}
    if emu.read(DIR.zona, W) == 1 then fase = 3; t = frame end
  elseif fase == 3 then
    if dt > 120 then maxAldea = math.max(maxAldea, voces()) end
    if dt == 300 then
      bit(5, emu.read(DIR.musicaActual, W) == MOD.aldea)
      bit(6, maxAldea >= 2)
      emu.stop(res)
    end
  end
  if frame > 4000 then emu.stop(res + 65536) end
end, emu.eventType.endFrame)
