-- Full episode 4: chosen on the title; to the mountain path, the wind boots, the chasms
-- (walking you can't; running you jump), the gusts of wind, a goat charging, the last duel with
-- Nyra on the summit, the Wind Light and the end screen.
local W = emu.memType.snesWorkRam
local EV2_BOTAS, EV2_NYRA4, EV2_LUZ = 0x40, 0x80, 0x100
local frame, res, fase, t, entrada = 0, 0, 0, 0, nil
local function bit(n, c) if c then res = res | (1 << n) end end
local function r8(n) return emu.read(DIR[n], W) end
local function r16(n) return emu.readWord(DIR[n], W) end
local function ponerHeroe(x, y, dir, volteado) emu.writeWord(DIR.heroeX, x, W); emu.writeWord(DIR.heroeY, y, W); emu.write(DIR.direccion, dir, W); emu.write(DIR.volteado, volteado, W) end
local function siguiente() fase = fase + 1; t = frame end
local function cerrarDialogo(dt) if r8('dialogoActivo') == 1 then if dt % 16 < 2 then entrada = {a = true} end; return false end; return true end
-- double tap up and hold: run up (towards a chasm)
local function correrArriba(dt) if dt == 2 or (dt >= 6 and dt < 70) then entrada = {up = true} end end
local function sinCabras() for n = 0, 3 do emu.write(DIR.enemEstado + n, 3, W) end end

emu.addEventCallback(function() if entrada then emu.setInput(entrada, 0) end end, emu.eventType.inputPolled)
emu.addEventCallback(function()
  frame = frame + 1
  entrada = nil
  local dt = frame - t
  if fase >= 2 then emu.write(DIR.invulnerable, 59, W) end

  if fase == 0 then -- title: right x3 (episode 4) and Start
    if (frame >= 200 and frame < 203) or (frame >= 215 and frame < 218) or (frame >= 230 and frame < 233) then entrada = {right = true} end
    if frame >= 255 and frame < 259 then entrada = {start = true} end
    if frame > 259 and r8('zona') == 1 and r16('heroeX') == 248 then siguiente() end
  elseif fase == 1 then
    if dt > 150 and cerrarDialogo(dt) then bit(0, r8('episodio') == 4 and r16('eventos2') == 0x3F); siguiente() end
  elseif fase == 2 then -- east of the village, the slope, and east again: the mountain path
    if dt == 1 then ponerHeroe(470, 116, 2, 0) end
    entrada = {right = true}
    if r8('zona') == 11 then siguiente() end
  elseif fase == 3 and dt > 150 then
    if dt == 151 then ponerHeroe(470, 276, 2, 0) end
    entrada = {right = true}
    if r8('zona') == 15 then bit(1, true); siguiente() end
  elseif fase == 4 and dt > 150 then -- the wind boots, in the chest at the bottom
    if dt == 151 then sinCabras(); ponerHeroe(64, 372, 1, 0) end
    if dt == 153 then entrada = {a = true} end
    if dt > 155 and cerrarDialogo(dt) then bit(2, (r16('eventos2') & EV2_BOTAS) ~= 0); siguiente() end
  elseif fase == 5 then -- walking you can't cross the chasm...
    if dt == 1 then sinCabras(); ponerHeroe(184, 340, 1, 0) end
    if dt > 1 and dt < 50 then entrada = {up = true} end
    if dt == 55 then bit(3, r16('heroeY') >= 322); siguiente() end
  elseif fase == 6 then -- ...running, you jump it
    if dt == 1 then ponerHeroe(184, 330, 1, 0) end
    correrArriba(dt)
    if dt == 80 then bit(4, r16('heroeY') <= 284 and r8('salto') == 0); siguiente() end
  elseif fase == 7 then -- a gust of wind pushes you to the east
    if dt == 1 then sinCabras(); ponerHeroe(300, 200, 0, 0) end
    if r8('vientoActivo') == 1 and not xViento then xViento = r16('heroeX'); tViento = frame end
    if xViento and frame == tViento + 20 then bit(5, r16('heroeX') > xViento); siguiente() end
    if dt > 400 then siguiente() end
  elseif fase == 8 then -- a goat in line with the hero charges
    if dt == 1 then
      sinCabras(); ponerHeroe(330, 200, 2, 1)
      emu.writeWord(DIR.enemX, 230, W); emu.writeWord(DIR.enemY, 200, W); emu.write(DIR.enemEstado, 1, W); emu.write(DIR.enemDir, 0, W)
    end
    local d = r8('enemDir')
    if dt > 2 and d >= 1 and d <= 4 then carga = true end
    if dt == 40 then bit(6, carga == true); siguiente() end
  elseif fase == 9 then -- the second chasm, running, and up to the summit
    if dt == 1 then sinCabras(); ponerHeroe(184, 136, 1, 0) end
    correrArriba(dt)
    if dt == 80 then bit(7, r16('heroeY') <= 92); ponerHeroe(248, 60, 1, 0) end
    if dt > 80 then entrada = {up = true} end
    if r8('zona') == 16 then siguiente() end
  elseif fase == 10 then -- Nyra tells the truth; then the duel: one blow when she shows up
    if dt > 150 and cerrarDialogo(dt) then bit(8, r8('jefeTipo') == 3 and r8('jefeVida') == 5); siguiente() end
  elseif fase == 11 then
    if dt == 1 then emu.write(DIR.jefeVida, 1, W) end
    if r8('jefeEstado') == 13 and not golpe then golpe = frame; ponerHeroe(r16('jefeX'), r16('jefeY') - 20, 0, 0) end
    if golpe and frame == golpe + 2 then entrada = {b = true} end
    if r8('dialogoActivo') == 1 and dt > 30 then siguiente() end
    if dt > 600 then siguiente() end
  elseif fase == 12 then -- she falls into the void
    if cerrarDialogo(dt) and dt > 5 then bit(9, (r16('eventos2') & EV2_NYRA4) ~= 0); siguiente() end
  elseif fase == 13 and dt > 10 then -- the Wind Light
    ponerHeroe(248, 116, 1, 0); entrada = {a = true}; siguiente()
  elseif fase == 14 and dt > 3 then
    if cerrarDialogo(dt) then bit(10, (r16('eventos2') & EV2_LUZ) ~= 0); siguiente() end
  elseif fase == 15 then -- back: summit -> path -> slope -> village
    if dt == 1 then ponerHeroe(248, 420, 0, 0) end
    entrada = {down = true}
    if r8('zona') == 15 then siguiente() end
  elseif fase == 16 and dt > 150 then
    if dt == 151 then sinCabras(); ponerHeroe(24, 372, 2, 1) end
    entrada = {left = true}
    if r8('zona') == 11 then siguiente() end
  elseif fase == 17 and dt > 150 then
    if dt == 151 then ponerHeroe(24, 116, 2, 1) end
    entrada = {left = true}
    if r8('zona') == 1 then siguiente() end
  elseif fase == 18 and dt > 150 then -- Tobías
    ponerHeroe(224, 200, 2, 1); entrada = {a = true}; siguiente()
  elseif fase == 19 and dt > 3 then
    if cerrarDialogo(dt) then siguiente() end
  elseif fase == 20 and dt == 200 then
    bit(11, r8('finEpisodio') == 1 and r8('episodio') == 4)
    emu.stop(res)
  end
  if frame > 16000 then emu.stop(res + 65536 + fase * 131072) end
end, emu.eventType.endFrame)
