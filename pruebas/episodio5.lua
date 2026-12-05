-- Full episode 5: chosen on the title; Brezal frozen in white light, the Reflection of Aren (it
-- mirrors you, bounces your sword, copies your slash and your spin, and is hit only while exhausted),
-- Tobías leaves, the frozen forest, Pip and Nyra, and the end screen.
local W = emu.memType.snesWorkRam
local EV2_REFLEJO, EV2_PIP5 = 0x400, 0x800
local RF_TAJO, RF_CARGA, RF_GIRO, RF_AGOTADO = 14, 15, 16, 17
local frame, res, fase, t, entrada = 0, 0, 0, 0, nil
local vioTajo, vioCarga, vioGiro, golpe
local function bit(n, c) if c then res = res | (1 << n) end end
local function r8(n) return emu.read(DIR[n], W) end
local function r16(n) return emu.readWord(DIR[n], W) end
local function ponerHeroe(x, y, dir, volteado) emu.writeWord(DIR.heroeX, x, W); emu.writeWord(DIR.heroeY, y, W); emu.write(DIR.direccion, dir, W); emu.write(DIR.volteado, volteado, W) end
local function siguiente() fase = fase + 1; t = frame end
local function cerrarDialogo(dt) if r8('dialogoActivo') == 1 then if dt % 16 < 2 then entrada = {a = true} end; return false end; return true end
-- palette 1 of the background: burnt white (average of the components, out of 31)
local function paletaBlanca()
  local suma = 0
  for k = 1, 15 do
    local v = emu.read(32 + k * 2, emu.memType.snesCgRam) | (emu.read(33 + k * 2, emu.memType.snesCgRam) << 8)
    suma = suma + (v & 31) + ((v >> 5) & 31) + ((v >> 10) & 31)
  end
  return suma / 45 > 20
end

emu.addEventCallback(function() if entrada then emu.setInput(entrada, 0) end end, emu.eventType.inputPolled)
emu.addEventCallback(function()
  frame = frame + 1
  entrada = nil
  local dt = frame - t
  if fase >= 2 then emu.write(DIR.invulnerable, 59, W) end

  if fase == 0 then -- title: right x4 (episode 5) and Start
    for k = 0, 3 do if frame >= 200 + k * 15 and frame < 203 + k * 15 then entrada = {right = true} end end
    if frame >= 270 and frame < 274 then entrada = {start = true} end
    if frame > 274 and r8('zona') == 17 and r16('heroeX') == 192 then siguiente() end
  elseif fase == 1 then -- the intro: the four Lights, the white flash
    if dt > 150 and cerrarDialogo(dt) then bit(0, r8('episodio') == 5 and r16('eventos2') == 0x3FF and paletaBlanca()); siguiente() end
  elseif fase == 2 then -- Tobías makes the Reflection
    if dt > 5 and cerrarDialogo(dt) then bit(1, r8('jefeTipo') == 4 and r8('jefeEstado') == 3 and r8('jefeVida') == 6); siguiente() end
  elseif fase == 3 then -- it mirrors you across the plaza
    if dt == 1 then ponerHeroe(200, 232, 2, 0) end
    if dt == 90 then bit(2, math.abs(r16('jefeX') - 296) <= 2 and math.abs(r16('jefeY') - 232) <= 2); siguiente() end
  elseif fase == 4 then -- the sword bounces off (hint) and it copies the slash
    if dt == 1 then ponerHeroe(r16('jefeX') - 18, r16('jefeY'), 2, 0) end
    if dt == 3 then entrada = {b = true} end
    if r8('jefeEstado') == RF_TAJO then vioTajo = true end
    if dt > 6 and r8('dialogoActivo') == 1 then
      bit(3, r8('jefeVida') == 6)
      siguiente()
    end
    if dt > 200 then siguiente() end
  elseif fase == 5 then
    if r8('jefeEstado') == RF_TAJO then vioTajo = true end
    if cerrarDialogo(dt) and dt > 40 then bit(4, vioTajo == true); siguiente() end
  elseif fase == 6 then -- your spin, far away: it copies it and is left exhausted
    if dt == 1 then ponerHeroe(176, 176, 0, 0) end
    if dt >= 20 and dt < 90 then entrada = {b = true} end
    local e = r8('jefeEstado')
    if e == RF_CARGA then vioCarga = true end
    if e == RF_GIRO then vioGiro = true end
    if e == RF_AGOTADO then bit(5, vioCarga and vioGiro); siguiente() end
    if dt > 400 then siguiente() end
  elseif fase == 7 then -- exhausted: it takes damage; the last blow breaks it
    if dt == 1 then emu.write(DIR.jefeVida, 1, W); ponerHeroe(r16('jefeX') - 18, r16('jefeY'), 2, 0) end
    if dt == 3 then entrada = {b = true} end
    if dt == 30 then bit(6, r8('jefeEstado') == 6) end
    if r8('dialogoActivo') == 1 and dt > 30 then bit(7, (r16('eventos2') & EV2_REFLEJO) ~= 0); siguiente() end
    if dt > 300 then siguiente() end
  elseif fase == 8 then -- Tobías leaves; south, to the frozen forest
    if cerrarDialogo(dt) and dt > 5 then siguiente() end
  elseif fase == 9 then
    if dt == 1 then ponerHeroe(248, 412, 0, 0) end
    entrada = {down = true}
    if r8('zona') == 18 then siguiente() end
    if dt > 300 then siguiente() end
  elseif fase == 10 and dt > 150 then -- Pip at the cave mouth
    if dt == 151 then bit(8, r8('zona') == 18 and paletaBlanca()); ponerHeroe(352, 120, 2, 0) end
    if r8('dialogoActivo') == 1 then bit(9, (r16('eventos2') & EV2_PIP5) ~= 0); siguiente() end
    if dt > 400 then siguiente() end
  elseif fase == 11 then -- Pip, then Nyra opens the Mist
    if cerrarDialogo(dt) and dt > 5 and r8('finEpisodio') == 1 then siguiente() end
    if dt > 3000 then siguiente() end
  elseif fase == 12 and dt == 200 then
    bit(10, r8('finEpisodio') == 1 and r8('episodio') == 5)
    emu.stop(res)
  end
  if frame > 16000 then emu.stop(res + 65536 + fase * 131072) end
end, emu.eventType.endFrame)
