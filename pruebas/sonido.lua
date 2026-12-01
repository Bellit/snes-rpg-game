-- Sound: music on the title and in each zone, voices sounding and effects when attacking.
-- The music uses voices 0-4; SNESMOD plays the effects on the last voice (7).
local W, D = emu.memType.snesWorkRam, emu.memType.spcDspRegisters
local M = {x = 0x2012, y = 0x2014, zona = 0x2009, inv = 0x201C, musica = 0x208D}
local MOD = {titulo = 1, bosque = 2, aldea = 3}
local frame, res, fase, t, entrada = 0, 0, 0, 0, nil
local maxTitulo, maxBosque, maxAldea, mAntes, mDespues = 0, 0, 0, 0, 0
local function bit(n, c) if c then res = res | (1 << n) end end
-- voices sounding: envelope (ENVX, register $x8 of each voice) above zero
local function mascara() local m = 0; for v = 0, 7 do if emu.read(v * 16 + 8, D) > 0 then m = m | (1 << v) end end; return m end
local function voces() local m, n = mascara(), 0; for v = 0, 7 do if m & (1 << v) ~= 0 then n = n + 1 end end; return n end

emu.addEventCallback(function() if entrada then emu.setInput(entrada, 0) end end, emu.eventType.inputPolled)
emu.addEventCallback(function()
  frame = frame + 1
  entrada = nil
  local dt = frame - t
  if fase == 0 then
    if frame > 60 and frame < 180 then maxTitulo = math.max(maxTitulo, voces()) end
    if frame == 180 then
      bit(0, emu.read(M.musica, W) == MOD.titulo)
      bit(1, maxTitulo >= 3)
      fase = 1; t = frame
    end
  elseif fase == 1 then
    if dt < 4 then entrada = {start = true} end
    if emu.readWord(M.x, W) == 248 then fase = 2; t = frame end
  elseif fase == 2 then
    emu.write(M.inv, 59, W)
    if dt == 150 then bit(2, emu.read(M.musica, W) == MOD.bosque) end
    if dt > 150 and dt < 200 then maxBosque = math.max(maxBosque, voces()); mAntes = mAntes | mascara() end
    if dt >= 200 and dt < 204 then entrada = {b = true} end
    if dt >= 200 and dt < 215 then mDespues = mDespues | mascara() end
    if dt == 215 then
      bit(3, maxBosque >= 2)
      bit(4, (mAntes & 128) == 0 and (mDespues & 128) ~= 0) -- voice 7: effect of the sword
      emu.writeWord(M.x, 248, W); emu.writeWord(M.y, 24, W); fase = 3; t = frame
    end
  elseif fase == 3 then
    emu.write(M.inv, 59, W)
    entrada = {up = true}
    if emu.read(M.zona, W) == 1 then fase = 4; t = frame end
  elseif fase == 4 then
    if dt > 120 then maxAldea = math.max(maxAldea, voces()) end
    if dt == 300 then
      bit(5, emu.read(M.musica, W) == MOD.aldea)
      bit(6, maxAldea >= 2)
      emu.stop(res)
    end
  end
  if frame > 3000 then emu.stop(res + 65536) end
end, emu.eventType.endFrame)
