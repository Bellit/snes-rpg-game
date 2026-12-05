-- Full episode 7: chosen on the title; the luminous roots (sleeping roots that only let you through
-- at night, Marta frozen, the block over the shadow bridge onto the plate), Maren in her pillars,
-- the platform of shadow over the crack (wind boots, at night), Bram, the chest behind the roots,
-- Corvin and his shield, and the end.
local W = emu.memType.snesWorkRam
local EV3_PLACA, EV3_MARTA, EV3_MAREN, EV3_BRAM, EV3_CORVIN, EV3_COFRE = 1, 2, 4, 8, 16, 32
local pilarX, pilarY = {128, 368, 128, 368}, {144, 144, 304, 304}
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

emu.addEventCallback(function() if entrada then emu.setInput(entrada, 0) end end, emu.eventType.inputPolled)
emu.addEventCallback(function()
  frame = frame + 1
  entrada = nil
  local dt = frame - t
  if fase >= 2 then emu.write(DIR.invulnerable, 59, W) end

  if fase == 0 then -- title: right x6 (episode 7) and Start
    for k = 0, 5 do if frame >= 200 + k * 15 and frame < 203 + k * 15 then entrada = {right = true} end end
    if frame >= 300 and frame < 304 then entrada = {start = true} end
    if frame > 304 and r8('zona') == 23 and r16('heroeX') == 248 then siguiente() end
  elseif fase == 1 then
    if dt > 150 and cerrarDialogo(dt) then bit(0, r8('episodio') == 7 and r16('eventos2') == 0x7FFF and r16('eventos3') == 0); siguiente() end
  elseif fase == 2 then -- by day the sleeping roots close the way
    if dt == 1 then ponerHeroe(248, 340, 1, 0) end
    if dt > 3 and dt < 60 then entrada = {up = true} end
    if dt == 65 then bit(1, r8('noche') == 0 and r16('heroeY') >= 310); siguiente() end
  elseif fase == 3 then -- at night they let you through
    if dt == 2 then cambiarNoche(1) end
    if dt > 6 and dt < 70 then entrada = {up = true} end
    if dt == 75 then bit(2, r8('noche') == 1 and r16('heroeY') < 290); siguiente() end
  elseif fase == 4 then -- Marta: by day the sword bounces off her crystal
    if dt == 2 then cambiarNoche(0) end
    if dt == 5 then ponerHeroe(100, 176, 2, 1); emu.write(DIR.vida, 2, W) end
    if dt == 8 then entrada = {b = true} end
    if dt == 40 then bit(3, not ev3(EV3_MARTA)); siguiente() end
  elseif fase == 5 then -- at night it breaks: Marta heals you
    if dt == 2 then cambiarNoche(1) end
    if dt == 6 then entrada = {b = true} end
    if dt > 20 and cerrarDialogo(dt) then bit(4, ev3(EV3_MARTA) and r8('vida') == r8('vidaMax')); siguiente() end
  elseif fase == 6 then -- the block: by day it stops at the crack (the bridge isn't there)
    if dt == 2 then cambiarNoche(0) end
    if dt == 5 then ponerHeroe(384, 272, 1, 0) end
    if dt > 8 and dt < 140 then entrada = {up = true} end
    if dt == 145 then bit(5, emu.readWord(DIR.objY + 6, W) == 240); siguiente() end
  elseif fase == 7 then -- at night it goes over the bridge and onto the plate: the grille opens
    if dt == 2 then cambiarNoche(1) end
    if dt > 6 and dt < 300 and r8('dialogoActivo') == 0 then entrada = {up = true} end
    if dt > 6 and ev3(EV3_PLACA) and cerrarDialogo(dt) then bit(6, emu.readWord(DIR.objY + 6, W) == 160); siguiente() end
    if dt > 400 then siguiente() end
  elseif fase == 8 then -- by day (no brambles) north, through the grille, to the hall of Maren
    if dt == 2 then cambiarNoche(0) end
    if dt == 5 then ponerHeroe(248, 200, 1, 0) end
    if dt > 8 then entrada = {up = true} end
    if r8('zona') == 24 then bit(7, true); siguiente() end
    if dt > 400 then siguiente() end
  elseif fase == 9 and dt > 150 then -- Maren
    if cerrarDialogo(dt) and dt > 160 then bit(8, r8('jefeTipo') == 6 and r8('jefeEstado') == 21 and r8('jefeVida') == 4); siguiente() end
  elseif fase == 10 then -- the wrong pillar: she throws her shards
    if dt == 1 then ponerHeroe(350, 144, 2, 0) end
    if dt == 3 then entrada = {b = true} end
    if dt == 12 then
      local hay = false
      for k = 0, 5 do if emu.read(DIR.esqVida + k, W) > 0 then hay = true end end
      bit(9, r8('jefePunto') == 0 and r8('jefeEstado') == 21 and hay)
    end
    if dt == 50 then siguiente() end
  elseif fase == 11 then -- at night only her pillar shines: a blow knocks her out
    if dt == 2 then cambiarNoche(1) end
    if dt == 5 then p = r8('jefePunto') + 1; ponerHeroe(pilarX[p] - 18, pilarY[p], 2, 0) end
    if dt == 7 then entrada = {b = true} end
    if dt == 30 then bit(10, r8('jefeEstado') == 22); siguiente() end
  elseif fase == 12 then -- out of her pillar she takes the blow, and flees calling the day back
    if dt == 1 then ponerHeroe(pilarX[p] - 18, pilarY[p] + 18, 2, 0) end
    if dt == 3 then entrada = {b = true} end
    if dt == 30 then bit(11, r8('jefeVida') == 3 and r8('jefeEstado') == 21 and r8('noche') == 0); siguiente() end
  elseif fase == 13 then -- the last blow: Maren falls and Nyra gets hurt
    if dt == 1 then emu.write(DIR.jefeVida, 1, W) end
    if dt == 3 then cambiarNoche(1) end
    if dt == 8 then p = r8('jefePunto') + 1; ponerHeroe(pilarX[p] - 18, pilarY[p], 2, 0) end
    if dt == 10 then entrada = {b = true} end
    if dt == 40 then ponerHeroe(pilarX[p] - 18, pilarY[p] + 18, 2, 0) end
    if dt == 42 then entrada = {b = true} end
    if dt > 60 and r8('dialogoActivo') == 1 then siguiente() end
    if dt > 400 then siguiente() end
  elseif fase == 14 then
    if cerrarDialogo(dt) and dt > 5 then bit(12, ev3(EV3_MAREN)); siguiente() end
  elseif fase == 15 then -- north, to the foundations
    if dt == 1 then ponerHeroe(248, 100, 1, 0) end
    if dt > 3 then entrada = {up = true} end
    if r8('zona') == 25 then bit(13, true); siguiente() end
    if dt > 300 then siguiente() end
  elseif fase == 16 and dt > 150 then -- by day there's nothing to jump onto
    if dt == 151 then ponerHeroe(248, 280, 1, 0) end
    if dt == 154 or dt == 158 then entrada = {up = true} end
    if dt > 161 and dt < 230 then entrada = {up = true} end
    if dt == 235 then bit(14, r16('heroeY') >= 260); siguiente() end
  elseif fase == 17 then -- at night: running, onto the platform of shadow and to the other side
    if dt == 2 then cambiarNoche(1) end
    if dt == 8 or dt == 12 then entrada = {up = true} end
    if dt > 15 and dt < 160 and r16('heroeY') >= 150 then entrada = {up = true} end
    if dt == 165 then bit(15, r8('zona') == 25 and r16('heroeY') < 170); siguiente() end
  elseif fase == 18 then -- Bram: at night his crystal breaks and he gives you the quartz sword
    if dt == 1 then ponerHeroe(128, 134, 1, 0) end
    if dt == 3 then entrada = {b = true} end
    if dt > 20 and cerrarDialogo(dt) then bit(16, ev3(EV3_BRAM) and (r8('armas') & 4) ~= 0 and r8('arma') == 2); siguiente() end
  elseif fase == 19 then -- by day the sleeping roots close the alcove of the chest
    if dt == 2 then cambiarNoche(0) end
    if dt == 5 then ponerHeroe(300, 96, 2, 0) end
    if dt > 8 and dt < 60 then entrada = {right = true} end
    if dt == 65 then bit(17, r16('heroeX') <= 324); siguiente() end
  elseif fase == 20 then -- at night they recoil: the chest (a heart)
    if dt == 2 then cambiarNoche(1) end
    if dt > 6 and dt < 80 then entrada = {right = true} end
    if dt == 85 then entrada = {a = true} end
    if dt > 95 and cerrarDialogo(dt) then bit(18, ev3(EV3_COFRE)); siguiente() end
  elseif fase == 21 then -- north, to the base of the tower
    if dt == 1 then ponerHeroe(248, 60, 1, 0) end
    if dt > 3 then entrada = {up = true} end
    if r8('zona') == 26 then siguiente() end
    if dt > 300 then siguiente() end
  elseif fase == 22 and dt > 150 then -- Corvin
    if cerrarDialogo(dt) and dt > 160 then bit(19, r8('jefeTipo') == 7 and r8('jefeEstado') == 3 and r8('jefeVida') == 6); siguiente() end
  elseif fase == 23 then -- by day he faces you: the shield stops the sword
    if dt == 1 then ponerHeroe(r16('jefeX'), r16('jefeY') + 18, 1, 0) end
    if dt == 20 then entrada = {b = true} end
    if dt == 50 then bit(20, r8('jefeVida') == 6 and r8('jefeDir') == 0); siguiente() end
  elseif fase == 24 then -- at night he turns slowly: from behind the sword gets in
    if dt == 2 then cambiarNoche(1) end
    if dt == 6 then ponerHeroe(r16('jefeX'), r16('jefeY') - 18, 0, 0) end
    if dt == 8 then entrada = {b = true} end
    if dt == 40 then bit(21, r8('jefeVida') < 6); siguiente() end
  elseif fase == 25 then -- the last blow: the door of the tower; end of the episode
    if dt == 1 then emu.write(DIR.jefeVida, 1, W) end
    if dt == 3 then cambiarNoche(1) end
    if dt == 8 then
      local d = r8('jefeDir') -- stand on the opposite side of the shield
      if d == 0 then ponerHeroe(r16('jefeX'), r16('jefeY') - 18, 0, 0)
      elseif d == 2 then ponerHeroe(r16('jefeX'), r16('jefeY') + 18, 1, 0)
      elseif d == 1 then ponerHeroe(r16('jefeX') + 18, r16('jefeY'), 2, 1)
      else ponerHeroe(r16('jefeX') - 18, r16('jefeY'), 2, 0) end
    end
    if dt == 10 then entrada = {b = true} end
    if dt > 30 and r8('dialogoActivo') == 1 then siguiente() end
    if dt > 400 then siguiente() end
  elseif fase == 26 then
    if cerrarDialogo(dt) and dt > 5 and r8('finEpisodio') == 1 then siguiente() end
    if dt > 3000 then siguiente() end
  elseif fase == 27 and dt == 200 then
    bit(22, ev3(EV3_CORVIN) and r8('finEpisodio') == 1 and r8('episodio') == 7)
    emu.stop(res)
  end
  if frame > 20000 then emu.stop(res + (1 << 23) + fase * (1 << 24)) end
end, emu.eventType.endFrame)
