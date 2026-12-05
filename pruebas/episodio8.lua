-- Full episode 8: chosen on the title; inside the tower (the crack with the boots, the block over the
-- shadow bridge at night and through the brambles by day, onto the plate), the Custodian of Dawn in
-- three phases (dim after his charge by day; only at night; Tobías, to whom you talk), the cloak
-- giving the light back to the sky, Brezal at dawn and the end.
local W = emu.memType.snesWorkRam
local EV3_PLACA2, EV3_CUSTODIO = 0x40, 0x80
local frame, res, fase, t, entrada = 0, 0, 0, 0, nil
local p
local function bit(n, c) if c then res = res | (1 << n) end end
local function r8(n) return emu.read(DIR[n], W) end
local function r16(n) return emu.readWord(DIR[n], W) end
local function ev3(b) return (r16('eventos3') & b) ~= 0 end
local function ponerHeroe(x, y, dir, volteado) emu.writeWord(DIR.heroeX, x, W); emu.writeWord(DIR.heroeY, y, W); emu.write(DIR.direccion, dir, W); emu.write(DIR.volteado, volteado, W) end
local function siguiente() fase = fase + 1; t = frame end
local function cerrarDialogo(dt) if r8('dialogoActivo') == 1 then if dt % 16 < 2 then entrada = {a = true} end; return false end; return true end
local function cambiarNoche(n) if r8('noche') ~= n then entrada = {y = true} end end
local function bajoJefe() ponerHeroe(r16('jefeX') + 8, r16('jefeY') + 30, 1, 0) end
local bloqueY = function() return emu.readWord(DIR.objY + 6, W) end

emu.addEventCallback(function() if entrada then emu.setInput(entrada, 0) end end, emu.eventType.inputPolled)
emu.addEventCallback(function()
  frame = frame + 1
  entrada = nil
  local dt = frame - t
  if fase >= 2 then emu.write(DIR.invulnerable, 59, W) end

  if fase == 0 then -- title: right x7 (episode 8) and Start
    for k = 0, 6 do if frame >= 200 + k * 15 and frame < 203 + k * 15 then entrada = {right = true} end end
    if frame >= 315 and frame < 319 then entrada = {start = true} end
    if frame > 319 and r8('zona') == 27 and r16('heroeX') == 248 then siguiente() end
  elseif fase == 1 then
    if dt > 150 and cerrarDialogo(dt) then bit(0, r8('episodio') == 8 and r16('eventos3') == 0x3F and r8('arma') == 2); siguiente() end
  elseif fase == 2 then -- walking, the crack stops you
    if dt == 1 then ponerHeroe(248, 370, 1, 0) end
    if dt > 3 and dt < 60 then entrada = {up = true} end
    if dt == 65 then bit(1, r16('heroeY') >= 330); siguiente() end
  elseif fase == 3 then -- running, with the wind boots, you jump it
    if dt == 2 then ponerHeroe(248, 390, 1, 0) end
    if dt == 8 or dt == 12 then entrada = {up = true} end
    if dt > 15 and dt < 120 and r16('heroeY') >= 300 then entrada = {up = true} end
    if dt == 125 then bit(2, r16('heroeY') < 320 and r16('heroeY') >= 230); siguiente() end
  elseif fase == 4 then -- the block: by day it stops before the bridge (there is a hole)
    if dt == 2 then ponerHeroe(96, 290, 1, 0) end
    if dt > 5 and dt < 150 then entrada = {up = true} end
    if dt == 155 then bit(3, bloqueY() == 224); siguiente() end
  elseif fase == 5 then -- at night it crosses the bridge, and the shadow brambles stop it
    if dt == 2 then cambiarNoche(1) end
    if dt > 6 and dt < 300 then entrada = {up = true} end
    if dt == 305 then bit(4, r8('noche') == 1 and bloqueY() == 160); siguiente() end
  elseif fase == 6 then -- by day the brambles are gone: up to the plate, and the grille opens
    if dt == 2 then cambiarNoche(0) end
    if dt > 6 and dt < 300 and r8('dialogoActivo') == 0 then entrada = {up = true} end
    if dt > 6 and ev3(EV3_PLACA2) and cerrarDialogo(dt) then bit(5, r8('noche') == 0 and bloqueY() == 80); siguiente() end
    if dt > 500 then siguiente() end
  elseif fase == 7 then -- north, up the stairs, to the summit
    if dt == 2 then ponerHeroe(248, 100, 1, 0) end
    if dt > 4 then entrada = {up = true} end
    if r8('zona') == 28 then bit(6, true); siguiente() end
    if dt > 400 then siguiente() end
  elseif fase == 8 and dt > 150 then -- the Custodian
    if cerrarDialogo(dt) and dt > 160 then bit(7, r8('jefeTipo') == 8 and r8('jefeEstado') == 3 and r8('jefeVida') == 9 and r8('jefePunto') == 0); siguiente() end
  elseif fase == 9 then -- phase 1: his sun doesn't let the night in, and the sword bounces off
    if dt == 2 then entrada = {y = true} end
    if dt == 10 then bajoJefe() end
    if dt == 12 then entrada = {b = true} end
    if dt == 40 then bit(8, r8('noche') == 0 and r8('jefeVida') == 9); siguiente() end
  elseif fase == 10 then -- after his charge he is left dim: the sword gets in
    if r8('jefeEstado') == 25 and not p then p = frame end
    if p and frame == p + 2 then bajoJefe() end
    if p and frame == p + 4 then entrada = {b = true} end
    if p and frame == p + 30 then bit(9, r8('jefeVida') == 6); p = nil; siguiente() end
    if dt > 900 then siguiente() end
  elseif fase == 11 then -- the last blow of phase 1: he swells (phase 2)
    if dt == 1 then emu.write(DIR.jefeVida, 3, W) end
    if r8('jefeEstado') == 25 and not p then p = frame end
    if p and frame == p + 2 then bajoJefe() end
    if p and frame == p + 4 then entrada = {b = true} end
    if p and frame > p + 20 and r8('dialogoActivo') == 1 then p = nil; siguiente() end
    if dt > 900 then siguiente() end
  elseif fase == 12 then
    if cerrarDialogo(dt) and dt > 5 then bit(10, r8('jefePunto') == 1 and r8('jefeEstado') == 3 and r8('jefeVida') == 9); siguiente() end
  elseif fase == 13 then -- phase 2: by day the sword bounces off
    if dt == 50 then bajoJefe() end
    if dt == 52 then entrada = {b = true} end
    if dt == 80 then bit(11, r8('jefeVida') == 9); siguiente() end
  elseif fase == 14 then -- at night it gets in
    if dt == 2 then cambiarNoche(1) end
    if dt == 8 then bajoJefe() end
    if dt == 10 then entrada = {b = true} end
    if dt == 40 then bit(12, r8('noche') == 1 and r8('jefeVida') == 6); siguiente() end
  elseif fase == 15 then -- his flare brings the day back
    if r8('jefeEstado') == 26 and not p then p = frame end
    if p and frame == p + 45 then bit(13, r8('noche') == 0); p = nil; siguiente() end
    if dt > 600 then siguiente() end
  elseif fase == 16 then -- the last blow, at night: only Tobías is left
    if dt == 1 then emu.write(DIR.jefeVida, 3, W) end
    if dt == 70 then cambiarNoche(1) end
    if dt == 76 then bajoJefe() end
    if dt == 78 then entrada = {b = true} end
    if dt > 90 and r8('dialogoActivo') == 1 then siguiente() end
    if dt > 400 then siguiente() end
  elseif fase == 17 then
    if cerrarDialogo(dt) and dt > 5 then bit(14, r8('jefeEstado') == 27 and r8('jefePunto') == 2 and r8('noche') == 0); siguiente() end
  elseif fase == 18 then -- you talk to him
    if dt == 2 then ponerHeroe(r16('jefeX') + 8, r16('jefeY') + 24, 1, 0) end
    if dt == 5 then entrada = {a = true} end
    if dt > 20 and cerrarDialogo(dt) then bit(15, r8('jefeEstado') == 28); siguiente() end
  elseif fase == 19 then -- the cloak gives the light back to the sky: Brezal at dawn
    if dt == 5 then entrada = {y = true} end
    if r8('zona') == 29 and r8('dialogoActivo') == 1 then p = true end
    if dt > 30 and p and cerrarDialogo(dt) then bit(16, r8('zona') == 29 and ev3(EV3_CUSTODIO)); p = nil; siguiente() end
    if dt > 30 and r8('zona') ~= 29 then cerrarDialogo(dt) end
    if dt > 1500 then siguiente() end
  elseif fase == 20 then -- Nyra, in the plaza: the end
    if dt == 2 then ponerHeroe(208, 248, 1, 0) end
    if dt == 6 then entrada = {a = true} end
    if dt > 20 and cerrarDialogo(dt) and dt > 30 then siguiente() end
    if dt > 2000 then siguiente() end
  elseif fase == 21 and dt == 200 then
    bit(17, r8('finEpisodio') == 1 and r8('episodio') == 8)
    emu.stop(res)
  end
  if frame > 25000 then emu.stop(res + (1 << 18) + fase * (1 << 24)) end
end, emu.eventType.endFrame)
