-- Shield and bow: in the forest an arrow crosses the pond and hits the target on the islet (heart
-- container); the shield raised with R stops a beetle that you would otherwise feel; the reinforced
-- shield's bash (R + B) leaves it stunned. Then, in the forge, buy the shield, the bow and 10 arrows
-- from the shelves and have Bram reinforce the shield.
USAR_PRELUDIO()
local W = emu.memType.snesWorkRam
local ZONA_ALDEA, ZONA_HERRERIA = 1, 9
local EV_DIANA = 0x8000
local frame, res, fase, t, entrada = 0, 0, 0, 0, nil
local vidaAntes, empujado, disparo, aturdido = 0, false, false, false
local function bit(n, c) if c then res = res | (1 << n) end end
local function r8(n) return emu.read(DIR[n], W) end
local function r16(n) return emu.readWord(DIR[n], W) end
local function ponerHeroe(x, y, dir, volteado) emu.writeWord(DIR.heroeX, x, W); emu.writeWord(DIR.heroeY, y, W); emu.write(DIR.direccion, dir, W); emu.write(DIR.volteado, volteado, W) end
local function siguiente() fase = fase + 1; t = frame end
local function cerrarDialogo(dt) if r8('dialogoActivo') == 1 then if dt % 16 < 2 then entrada = {a = true} end; return false end; return true end
local function escarabajoDelante(x, y) -- the first enemy, alive, right below the hero
  emu.write(DIR.enemEstado, 1, W); emu.writeWord(DIR.enemX, x, W); emu.writeWord(DIR.enemY, y, W)
  emu.write(DIR.enemInv, 0, W); emu.write(DIR.enemEmpuje, 0, W); emu.write(DIR.enemAturdido, 0, W)
end
local function esquirla() -- a shard 60 px to the east, flying west at 2 px per frame
  emu.writeWord(DIR.esqX, 300 * 4, W); emu.writeWord(DIR.esqY, 128 * 4, W); emu.write(DIR.esqVX, 0xF8, W); emu.write(DIR.esqVY, 0, W)
  emu.write(DIR.esqDevuelta, 0, W); emu.write(DIR.esqVida, 100, W)
end
local function comprar(dt, x) -- the shelf above (x, 164): A opens it, A buys
  if dt == 1 then ponerHeroe(x, 164, 1, 0) end
  if dt == 3 or dt == 4 then entrada = {a = true} end
  if dt == 12 or dt == 13 then entrada = {a = true} end
  return dt > 16 and cerrarDialogo(dt) and dt > 20
end

emu.addEventCallback(function() if PARTIDA_LISTA and entrada then emu.setInput(entrada, 0) end end, emu.eventType.inputPolled)
emu.addEventCallback(function()
  if not PARTIDA_LISTA then return end
  frame = frame + 1
  entrada = nil
  local dt = frame - t
  if fase ~= 2 then emu.write(DIR.invulnerable, 59, W) end

  if fase == 0 then -- the bow, from the shore of the pond, facing the islet
    if dt == 1 then emu.write(DIR.extras, 5, W); emu.write(DIR.flechas, 20, W); ponerHeroe(104, 244, 1, 0) end
    if dt == 4 or dt == 5 then entrada = {l = true} end
    if dt > 5 and r8('flechaVida') > 0 and dt % 4 == 0 then -- in flight, drawn with the arrow tile (264: needs the 9th bit)
      local o = emu.memType.snesSpriteRam
      if emu.read(168 + 2, o) == 10 and (emu.read(168 + 3, o) & 1) == 1 then disparo = true end
    end
    if dt > 6 and r8('dialogoActivo') == 1 then
      bit(0, disparo and r8('flechas') == 19)
      bit(1, (r16('eventos') & EV_DIANA) ~= 0)
      siguiente()
    end
    if dt > 200 then siguiente() end
  elseif fase == 1 then
    if cerrarDialogo(dt) and dt > 5 then siguiente() end
  elseif fase == 2 then -- a beetle runs into the raised shield: no harm, and it bounces off
    if dt == 1 then emu.write(DIR.invulnerable, 0, W); ponerHeroe(248, 150, 0, 0); vidaAntes = r8('vida') end
    if dt >= 2 and dt < 40 then entrada = {r = true} end
    if dt == 4 then escarabajoDelante(248, 162) end
    if dt > 4 and dt < 40 and r8('enemEmpuje') > 0 then empujado = true end
    if dt == 40 then bit(2, empujado and r8('vida') == vidaAntes) end
    if dt == 44 then escarabajoDelante(248, 162) end -- without the shield it hurts
    if dt == 70 then bit(3, r8('vida') < vidaAntes); emu.write(DIR.vida, vidaAntes, W); siguiente() end
  elseif fase == 3 then -- running with the shield into a beetle: it's knocked away, stunned
    if dt == 1 then emu.write(DIR.extras, 7, W); ponerHeroe(240, 120, 2, 0) end
    if dt == 3 then escarabajoDelante(300, 120) end
    if dt == 4 or dt == 5 then entrada = {right = true} end
    if dt >= 8 and dt < 40 then entrada = {right = true} end
    if dt > 8 and dt < 45 and r8('enemAturdido') > 0 then aturdido = true end
    if dt == 45 then bit(4, aturdido and r8('corriendo') == 0) end
    -- a shard flying at you: the shield raised just in time sends it back
    if dt == 50 then emu.write(DIR.enemEstado, 3, W); ponerHeroe(240, 120, 2, 0) end
    if dt == 52 then esquirla() end
    if dt >= 66 and dt < 82 then entrada = {r = true} end
    if dt == 82 then local vx = emu.read(DIR.esqVX, W); bit(9, emu.read(DIR.esqDevuelta, W) == 1 and vx > 0 and vx < 128) end
    -- raised long before, it only stops it
    if dt == 86 then emu.write(DIR.esqVida, 0, W); ponerHeroe(240, 120, 2, 0) end
    if dt == 90 then esquirla() end
    if dt >= 86 and dt < 120 then entrada = {r = true} end
    if dt == 120 then bit(10, emu.read(DIR.esqVida, W) == 0 and emu.read(DIR.esqDevuelta, W) == 0); siguiente() end
  elseif fase == 4 then -- without anything, to the village
    if dt == 1 then emu.write(DIR.extras, 0, W); emu.write(DIR.flechas, 0, W); ponerHeroe(248, 24, 1, 0) end
    entrada = {up = true}
    if r8('zona') == ZONA_ALDEA then siguiente() end
  elseif fase == 5 and dt > 150 then -- into the forge
    if dt == 151 then ponerHeroe(64, 250, 1, 0) end; entrada = {up = true}
    if r8('zona') == ZONA_HERRERIA then siguiente() end
  elseif fase == 6 and dt > 150 then -- the oak shield, 40 coins
    if dt == 151 then emu.writeWord(DIR.monedas, 200, W) end
    if comprar(dt - 151, 224) then bit(5, (r8('extras') & 1) ~= 0 and r16('monedas') == 160); siguiente() end
  elseif fase == 7 then -- the bow and 20 arrows, 50 coins
    if comprar(dt, 256) then bit(6, (r8('extras') & 4) ~= 0 and r8('flechas') == 20 and r16('monedas') == 110); siguiente() end
  elseif fase == 8 then -- 10 more arrows, 10 coins; their counter on the HUD
    if comprar(dt, 176) then
      bit(7, r8('flechas') == 30 and r16('monedas') == 100 and emu.readWord(DIR.hudMapa + 44, W) ~= 0)
      siguiente()
    end
  elseif fase == 9 then -- Bram reinforces the shield (3 shells, 2 crystals, 30 coins)
    if dt == 1 then emu.write(DIR.material, 3, W); emu.write(DIR.material + 1, 2, W); ponerHeroe(248, 212, 1, 0) end
    if dt == 3 or dt == 4 then entrada = {a = true} end
    if dt > 5 then
      if r8('menuActivo') == 2 then siguiente() else cerrarDialogo(dt) end
    end
    if dt > 800 then siguiente() end
  elseif fase == 10 then
    if dt == 8 then entrada = {down = true} end
    if dt == 14 then entrada = {down = true} end
    if dt == 20 then entrada = {a = true} end
    if dt > 24 and cerrarDialogo(dt) and dt > 40 then
      bit(8, (r8('extras') & 2) ~= 0 and r16('monedas') == 70 and r8('material') == 0 and emu.read(DIR.material + 1, W) == 0)
      emu.stop(res)
    end
    if dt > 600 then emu.stop(res) end
  end
  if frame > 6000 then emu.stop(res + (1 << 20) + fase * (1 << 24)) end
end, emu.eventType.endFrame)
