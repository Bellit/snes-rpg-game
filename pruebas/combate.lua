-- Combat and movement: screen edges, running, normal attack, charged attack.
USAR_PRELUDIO()
local W, O = emu.memType.snesWorkRam, emu.memType.snesSpriteRam
local SPR_ENEMIGO = 52 -- OAM slot of the first enemy (see SPR_ENEMIGO in main.c)
local frame, res, fase, t = 0, 0, 0, 0
local entrada, xIni, angulos, maxCarga, maxTajo, giroVisto = nil, 0, {}, 0, 0, false
local function bit(n, c) if c then res = res | (1 << n) end end
local function enemigo(n, x, y) emu.writeWord(DIR.enemX + n * 2, x, W); emu.writeWord(DIR.enemY + n * 2, y, W); emu.write(DIR.enemEstado + n, 1, W); emu.write(DIR.enemVida + n, 3, W); emu.write(DIR.enemInv + n, 0, W) end
local function quitarEnemigos() for n = 0, 3 do emu.write(DIR.enemEstado + n, 3, W) end end
local function contar(R, G, B)
  local buf, k = emu.getScreenBuffer(), 0
  for i = 1, #buf do local c = buf[i]; if math.abs(((c >> 16) & 255) - R) <= 5 and math.abs(((c >> 8) & 255) - G) <= 5 and math.abs((c & 255) - B) <= 5 then k = k + 1 end end
  return k
end

emu.addEventCallback(function() if PARTIDA_LISTA and entrada then emu.setInput(entrada, 0) end end, emu.eventType.inputPolled)
emu.addEventCallback(function()
  if not PARTIDA_LISTA then return end
  frame = frame + 1
  emu.write(DIR.invulnerable, 59, W)
  entrada = nil
  local dt = frame - t

  if fase == 0 then
    -- 1) enemy 10 px off the left edge (camera at x=128): must have the 9th bit of X set
    quitarEnemigos(); enemigo(0, 126, 330)
    if dt == 3 then
      local x9 = (emu.read(512 + (SPR_ENEMIGO >> 4), O) >> ((SPR_ENEMIGO >> 1) & 6)) & 1
      local xo = emu.read(SPR_ENEMIGO, O)
      bit(0, x9 == 1 and xo >= 244 and xo <= 248) -- (it may have taken a step: x = 246 +- 2)
      quitarEnemigos(); fase = 1; t = frame; xIni = emu.readWord(DIR.heroeX, W)
    end
  elseif fase == 1 then
    -- 2) double tap to the right and hold for 30 frames
    if dt == 1 or (dt >= 5 and dt < 35) then entrada = {right = true} end
    if dt == 20 then bit(1, emu.read(DIR.corriendo, W) == 1) end
    if dt == 36 then bit(2, emu.readWord(DIR.heroeX, W) - xIni >= 55); fase = 2; t = frame end
  elseif fase == 2 then
    -- 3) normal attack facing down with an enemy just below
    emu.write(DIR.direccion, 0, W); emu.write(DIR.volteado, 0, W)
    if dt == 2 then enemigo(0, emu.readWord(DIR.heroeX, W), emu.readWord(DIR.heroeY, W) + 20) end
    if dt == 4 then entrada = {b = true} end -- a stab, and B again: the swing follows (combo)
    if dt == 10 then entrada = {b = true} end
    if dt >= 5 and dt <= 28 then local a = emu.read(DIR.anguloEspada, W); if a ~= 255 then angulos[a] = true end end
    if dt == 34 then
      local distintos = 0; for _ in pairs(angulos) do distintos = distintos + 1 end
      bit(3, emu.read(DIR.enemVida, W) <= 2)
      bit(4, distintos >= 3)
      quitarEnemigos(); fase = 3; t = frame
    end
  elseif fase == 3 then
    -- 4) hold B for 70 frames (charge) and release with an enemy on each side
    if dt >= 2 and dt < 72 then entrada = {b = true} end
    maxCarga = math.max(maxCarga, emu.read(DIR.carga, W))
    if dt == 70 then
      local hx, hy = emu.readWord(DIR.heroeX, W), emu.readWord(DIR.heroeY, W)
      enemigo(0, hx - 20, hy); enemigo(1, hx + 20, hy)
    end
    if dt > 72 and dt < 100 then
      if emu.read(DIR.giro, W) > 0 then giroVisto = true end
      maxTajo = math.max(maxTajo, contar(255, 255, 222))
    end
    if dt == 110 then
      bit(5, maxCarga >= 40)
      bit(6, giroVisto)
      bit(7, emu.read(DIR.enemVida, W) == 1 and emu.read(DIR.enemVida + 1, W) == 1)
      bit(8, maxTajo > 10)
      emu.stop(res)
    end
  end
  if frame > 2000 then emu.stop(res + 65536) end
end, emu.eventType.endFrame)
