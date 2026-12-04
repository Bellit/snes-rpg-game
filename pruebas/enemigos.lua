-- Enemies and trees: two beetles chasing the hero never pile up on each other, a defeated
-- enemy doesn't come back while you stay in the zone (it does when you come in again), and
-- walking down towards a tree the feet stop before getting into its treetop.
USAR_PRELUDIO()
local W = emu.memType.snesWorkRam
local frame, fase, t, entrada, res = 0, 0, 0, nil, 0
local encima = false
local function bit(n, c) if c then res = res | (1 << n) end end
local function r8(n) return emu.read(DIR[n], W) end
local function r16(n) return emu.readWord(DIR[n], W) end
local function ponerHeroe(x, y, dir) emu.writeWord(DIR.heroeX, x, W); emu.writeWord(DIR.heroeY, y, W); emu.write(DIR.direccion, dir, W); emu.write(DIR.volteado, 0, W) end
local function enemigo(n, x, y) emu.writeWord(DIR.enemX + n * 2, x, W); emu.writeWord(DIR.enemY + n * 2, y, W); emu.write(DIR.enemEstado + n, 1, W); emu.write(DIR.enemVida + n, 3, W); emu.write(DIR.enemInv + n, 0, W) end

emu.addEventCallback(function() if PARTIDA_LISTA and entrada then emu.setInput(entrada, 0) end end, emu.eventType.inputPolled)
emu.addEventCallback(function()
  if not PARTIDA_LISTA then return end
  frame = frame + 1; entrada = nil
  local dt = frame - t
  emu.write(DIR.invulnerable, 59, W)
  if fase == 0 then -- two beetles, 20 px apart, chasing the hero (in the forest)
    if dt == 1 then
      ponerHeroe(300, 200, 0)
      for n = 2, 3 do emu.write(DIR.enemEstado + n, 3, W) end
      enemigo(0, 230, 200); enemigo(1, 230, 220)
    end
    if dt > 1 then
      ponerHeroe(300, 200, 0)
      local dx, dy = math.abs(r16('enemX') - emu.readWord(DIR.enemX + 2, W)), math.abs(r16('enemY') - emu.readWord(DIR.enemY + 2, W))
      if dt > 20 and dx < 12 and dy < 12 then encima = true end
    end
    if dt == 240 then
      bit(0, not encima and r16('enemX') > 240) -- they came closer and didn't overlap
      fase = 1; t = frame
    end
  elseif fase == 1 then -- the first beetle is defeated: it doesn't come back while you stay
    if dt == 1 then emu.write(DIR.enemEstado, 0, W); emu.writeWord(DIR.enemTiempo, 0, W) end
    if dt == 600 then bit(1, r8('enemEstado') == 0); fase = 2; t = frame end
  elseif fase == 2 then -- out to the village and back: the enemies are there again
    if dt == 1 then ponerHeroe(248, 24, 1) end
    entrada = {up = true}
    if r8('zona') == 1 then fase = 3; t = frame end
  elseif fase == 3 and dt > 150 then
    if dt == 151 then ponerHeroe(248, 404, 0) end
    entrada = {down = true}
    if r8('zona') == 0 then fase = 4; t = frame end
  elseif fase == 4 and dt > 150 then
    bit(2, r8('enemEstado') == 1)
    fase = 5; t = frame
  elseif fase == 5 then -- above the tree of block (3, 3): walking down, the feet stop before its treetop
    if dt == 1 then ponerHeroe(48, 16, 0); for n = 0, 3 do emu.write(DIR.enemEstado + n, 3, W) end end
    if dt > 1 and dt < 50 then entrada = {down = true} end
    if dt == 55 then
      local y = r16('heroeY')
      bit(3, y >= 20 and y <= 24) -- feet (y + 15) at least 8 px above the tree (y = 48)
      emu.stop(res)
    end
  end
  if frame > 3000 then emu.stop(res + 65536 + fase * 131072) end
end, emu.eventType.endFrame)
