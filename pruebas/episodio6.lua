-- Full episode 6: chosen on the title; the frozen plain, Velaluna and the cloak of Dusk (Nyra),
-- day and night (the brambles of shadow close the way at night, the bridge of shadow only exists
-- at night), the crystal forest, the Wolf of the Long Winter (only hurt at night) and the end.
local W = emu.memType.snesWorkRam
local EV2_MANTO, EV2_LOBO = 0x2000, 0x4000
local frame, res, fase, t, entrada = 0, 0, 0, 0, nil
local brillo
local function bit(n, c) if c then res = res | (1 << n) end end
local function r8(n) return emu.read(DIR[n], W) end
local function r16(n) return emu.readWord(DIR[n], W) end
local function ponerHeroe(x, y, dir, volteado) emu.writeWord(DIR.heroeX, x, W); emu.writeWord(DIR.heroeY, y, W); emu.write(DIR.direccion, dir, W); emu.write(DIR.volteado, volteado, W) end
local function siguiente() fase = fase + 1; t = frame end
local function cerrarDialogo(dt) if r8('dialogoActivo') == 1 then if dt % 16 < 2 then entrada = {a = true} end; return false end; return true end
-- brightness of background palette 1 (sum of the components of its 15 colors)
local function brilloFondo()
  local suma = 0
  for k = 1, 15 do
    local v = emu.read(32 + k * 2, emu.memType.snesCgRam) | (emu.read(33 + k * 2, emu.memType.snesCgRam) << 8)
    suma = suma + (v & 31) + ((v >> 5) & 31) + ((v >> 10) & 31)
  end
  return suma
end

emu.addEventCallback(function() if entrada then emu.setInput(entrada, 0) end end, emu.eventType.inputPolled)
emu.addEventCallback(function()
  frame = frame + 1
  entrada = nil
  local dt = frame - t
  if fase >= 2 then emu.write(DIR.invulnerable, 59, W) end

  if fase == 0 then -- title: right x5 (episode 6) and Start
    for k = 0, 4 do if frame >= 200 + k * 15 and frame < 203 + k * 15 then entrada = {right = true} end end
    if frame >= 285 and frame < 289 then entrada = {start = true} end
    if frame > 289 and r8('zona') == 19 and r16('heroeX') == 248 then siguiente() end
  elseif fase == 1 then
    if dt > 150 and cerrarDialogo(dt) then bit(0, r8('episodio') == 6 and r16('eventos2') == 0x1FFF); siguiente() end
  elseif fase == 2 then -- without the cloak, Y does nothing
    if dt == 5 then entrada = {y = true} end
    if dt == 10 then bit(1, r8('noche') == 0); siguiente() end
  elseif fase == 3 then -- east, to Velaluna
    if dt == 1 then ponerHeroe(470, 340, 2, 0) end
    entrada = {right = true}
    if r8('zona') == 20 then bit(2, true); siguiente() end
    if dt > 300 then siguiente() end
  elseif fase == 4 and dt > 150 then -- Nyra gives you the cloak
    if dt == 151 then ponerHeroe(192, 246, 1, 0) end
    if dt == 153 then entrada = {a = true} end
    if dt > 158 and cerrarDialogo(dt) then bit(3, (r16('eventos2') & EV2_MANTO) ~= 0); siguiente() end
  elseif fase == 5 then -- back to the plain
    if dt == 1 then ponerHeroe(24, 340, 2, 1) end
    entrada = {left = true}
    if r8('zona') == 19 then siguiente() end
    if dt > 300 then siguiente() end
  elseif fase == 6 and dt > 150 then -- night: the palette goes dark and the brambles close the way
    if dt == 151 then ponerHeroe(248, 240, 1, 0); brillo = brilloFondo() end
    if dt == 153 then entrada = {y = true} end
    if dt == 160 then bit(4, r8('noche') == 1 and brilloFondo() < brillo * 0.7) end
    if dt > 160 and dt < 200 then entrada = {up = true} end
    if dt == 205 then bit(5, r16('heroeY') >= 212); siguiente() end
  elseif fase == 7 then -- day: the brambles are gone, but so is the bridge
    if dt == 3 then entrada = {y = true} end
    if dt > 8 and dt < 70 then entrada = {up = true} end
    if dt == 75 then bit(6, r8('noche') == 0 and r16('heroeY') <= 200 and r16('heroeY') >= 178); siguiente() end
  elseif fase == 8 then -- night again: over the bridge, up to the next brambles
    if dt == 3 then entrada = {y = true} end
    if dt > 8 and dt < 80 then entrada = {up = true} end
    if dt == 85 then bit(7, r8('noche') == 1 and r16('heroeY') >= 130 and r16('heroeY') < 160); siguiente() end
  elseif fase == 9 then -- day, and north to the crystal forest
    if dt == 3 then entrada = {y = true} end
    if dt > 8 then entrada = {up = true} end
    if r8('zona') == 21 then bit(8, true); siguiente() end
    if dt > 400 then siguiente() end
  elseif fase == 10 and dt > 150 then -- through the forest (its puzzles are checked by the generator) to the den
    if dt == 151 then ponerHeroe(248, 40, 1, 0) end
    entrada = {up = true}
    if r8('zona') == 22 then bit(9, true); siguiente() end
    if dt > 500 then siguiente() end
  elseif fase == 11 and dt > 150 then -- the Wolf
    if cerrarDialogo(dt) and dt > 160 then bit(10, r8('jefeTipo') == 5 and r8('jefeEstado') == 3 and r8('jefeVida') == 6); siguiente() end
  elseif fase == 12 then -- by day the sword bounces off its frost
    if dt == 1 then ponerHeroe(r16('jefeX') - 22, r16('jefeY') + 4, 2, 0) end
    if dt == 3 then entrada = {b = true} end
    if dt == 40 then bit(11, r8('jefeVida') == 6) end
    -- the charge goes at 2 px per frame (it can be dodged)
    if dt == 41 then emu.writeWord(DIR.jefeX, 200, W); emu.writeWord(DIR.jefeY, 200, W); ponerHeroe(400, 208, 2, 0); emu.write(DIR.jefeEstado, 18, W); emu.writeWord(DIR.jefeTiempo, 39, W) end
    if dt == 53 then local d = r16('jefeX') - 200; bit(14, r8('jefeEstado') == 19 and d >= 16 and d <= 24) end
    -- dazed against the rock, the sword gets in even by day
    if dt == 60 then emu.write(DIR.jefeEstado, 20, W); emu.writeWord(DIR.jefeTiempo, 0, W); ponerHeroe(r16('jefeX') - 22, r16('jefeY') + 4, 2, 0) end
    if dt == 63 then entrada = {b = true} end
    if dt == 95 then bit(15, r8('noche') == 0 and r8('jefeVida') == 5); siguiente() end
  elseif fase == 13 then -- at night it gets in
    if dt == 3 then entrada = {y = true} end
    if dt == 10 then emu.write(DIR.jefeVida, 1, W); ponerHeroe(r16('jefeX') - 22, r16('jefeY') + 4, 2, 0) end
    if dt == 12 then entrada = {b = true} end
    if dt == 40 then bit(12, r8('noche') == 1 and r8('jefeEstado') == 6); siguiente() end
  elseif fase == 14 then -- it lies down; the way to the Roots; end of the episode
    if r8('dialogoActivo') == 1 then siguiente() end
    if dt > 300 then siguiente() end
  elseif fase == 15 then
    if cerrarDialogo(dt) and dt > 5 and r8('finEpisodio') == 1 then siguiente() end
    if dt > 3000 then siguiente() end
  elseif fase == 16 and dt == 200 then
    bit(13, (r16('eventos2') & EV2_LOBO) ~= 0 and r8('finEpisodio') == 1 and r8('episodio') == 6)
    emu.stop(res)
  end
  if frame > 16000 then emu.stop(res + 65536 + fase * 131072) end
end, emu.eventType.endFrame)
