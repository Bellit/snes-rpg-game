-- Shop, forge, equipment menu, coins and the inn: buy the iron sword, forge the quartz one,
-- change weapon with Start, pick up a coin, rest and save at Marta's inn and, after a reset,
-- CONTINUAR on the title takes you back to the inn with what you had.
USAR_PRELUDIO()
local W = emu.memType.snesWorkRam
local frame, res, fase, t, entrada = 0, 0, 0, 0, nil
local monedasAntes, guardadas = 0, 0
local function bit(n, c) if c then res = res | (1 << n) end end
local function r8(n) return emu.read(DIR[n], W) end
local function r16(n) return emu.readWord(DIR[n], W) end
local function ponerHeroe(x, y, dir, volteado) emu.writeWord(DIR.heroeX, x, W); emu.writeWord(DIR.heroeY, y, W); emu.write(DIR.direccion, dir, W); emu.write(DIR.volteado, volteado, W) end
local function siguiente() fase = fase + 1; t = frame end
local function cerrarDialogo(dt) if r8('dialogoActivo') == 1 then if dt % 16 < 2 then entrada = {a = true} end; return false end; return true end
-- color of the blade in palette 6 (CGRAM), if this version of Mesen lets us read it
local function colorHoja()
  local CG = emu.memType.snesCgRam
  if not CG then return nil end
  return emu.readWord((128 + 6 * 16 + 10) * 2, CG)
end

emu.addEventCallback(function() if PARTIDA_LISTA and entrada then emu.setInput(entrada, 0) end end, emu.eventType.inputPolled)
emu.addEventCallback(function()
  if not PARTIDA_LISTA then return end
  frame = frame + 1
  entrada = nil
  local dt = frame - t
  if fase < 10 then emu.write(DIR.invulnerable, 59, W) end

  if fase == 0 then -- from the forest to the village
    if dt == 1 then ponerHeroe(248, 24, 1, 0) end; entrada = {up = true}
    if r8('zona') == 1 then siguiente() end
  elseif fase == 1 and dt > 150 then -- Bram, in front of the forge: greeting and then the shop
    if dt == 151 then emu.writeWord(DIR.monedas, 100, W); ponerHeroe(128, 252, 1, 0) end
    if dt == 153 then entrada = {a = true} end
    if dt > 155 then
      if r8('menuActivo') == 2 then siguiente() else cerrarDialogo(dt) end
    end
    if dt > 800 then siguiente() end
  elseif fase == 2 then -- buy the iron sword (60)
    if dt == 8 then bit(0, r8('menuActivo') == 2) end
    if dt == 12 then entrada = {a = true} end
    if dt == 20 then bit(1, r8('arma') == 1 and r16('monedas') == 40); siguiente() end
  elseif fase == 3 then -- forge the quartz sword: without crystals it can't; with 5 it can
    if dt == 2 or dt == 8 then entrada = {down = true} end
    if dt == 14 then entrada = {a = true} end
    if dt == 20 then sinMateriales = r8('arma') == 1; emu.write(DIR.material + 1, 5, W) end
    if dt == 26 then entrada = {a = true} end
    if dt == 34 then bit(2, sinMateriales and r8('arma') == 2 and emu.read(DIR.material + 1, W) == 0 and r16('monedas') == 20); siguiente() end
  elseif fase == 4 then -- B closes the shop; the blade turns violet (palette 6)
    if dt == 2 then entrada = {b = true} end
    if dt == 12 then
      local c = colorHoja()
      bit(3, r8('menuActivo') == 0 and r8('equipoSucio') == 0 and (c == nil or c == 0x7fdf))
      siguiente()
    end
  elseif fase == 5 then -- Start: equipment menu; right changes the weapon (quartz -> short)
    if dt == 2 then entrada = {start = true} end
    if dt == 8 then abierto = r8('menuActivo') == 1 end
    if dt == 10 then entrada = {right = true} end
    if dt == 18 then entrada = {start = true} end
    if dt == 26 then bit(4, abierto and r8('arma') == 0 and r8('menuActivo') == 0); siguiente() end
  elseif fase == 6 then -- a coin left on the floor where the hero stands
    if dt == 1 then
      monedasAntes = r16('monedas')
      emu.writeWord(DIR.enemX, r16('heroeX'), W); emu.writeWord(DIR.enemY, r16('heroeY'), W)
      emu.write(DIR.enemPremio, 1, W); emu.writeWord(DIR.enemTiempo, 0, W); emu.write(DIR.enemEstado, 4, W)
    end
    if dt == 6 then bit(5, r16('monedas') == monedasAntes + 5 and r8('enemEstado') == 0); siguiente() end
  elseif fase == 7 then -- Marta, to her left: her words and then the inn
    if dt == 1 then emu.write(DIR.vida, 1, W); ponerHeroe(268, 116, 2, 0) end
    if dt == 3 then entrada = {a = true} end
    if dt > 5 then
      if r8('menuActivo') == 3 then siguiente() else cerrarDialogo(dt) end
    end
    if dt > 800 then siguiente() end
  elseif fase == 8 then -- "rest and save"
    if dt == 5 then entrada = {a = true} end
    if dt > 10 and cerrarDialogo(dt) and dt > 20 then
      guardadas = r16('monedas')
      bit(6, r8('vida') == r8('vidaMax') and emu.read(0, emu.memType.snesSaveRam) == 66 and emu.read(1, emu.memType.snesSaveRam) == 82)
      siguiente()
    end
  elseif fase == 9 then -- the console is switched off and on again
    emu.write(DIR.monedas, 0, W)
    emu.reset()
    siguiente()
  elseif fase == 10 then -- title: left = CONTINUAR, Start
    if dt >= 200 and dt < 203 then entrada = {left = true} end
    if dt >= 240 and dt < 244 then entrada = {start = true} end
    if dt > 250 and r8('zona') == 1 and r16('heroeY') == 120 and r16('heroeX') == 248 then
      bit(7, r16('monedas') == guardadas and r8('arma') == 0 and r8('episodio') == 1)
      emu.stop(res)
    end
    if dt > 1200 then emu.stop(res) end
  end
  if frame > 6000 then emu.stop(res + 65536 + fase * 131072) end
end, emu.eventType.endFrame)
