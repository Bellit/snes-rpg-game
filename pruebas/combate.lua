-- Combat and movement: screen edges, running, normal attack, charged attack.
local iniciado, espera = false, 0
local W, O = emu.memType.snesWorkRam, emu.memType.snesSpriteRam
local M = {x = 0x2012, y = 0x2014, dir = 0x2016, volteado = 0x2017, inv = 0x201C, ataque = 0x201D, giro = 0x201E,
           carga = 0x201F, angulo = 0x2020, corriendo = 0x2022, eX = 0x203D, eY = 0x2045, eEst = 0x205D, eVida = 0x2061, eInv = 0x2065}
local frame, res, fase, t = 0, 0, 0, 0
local entrada, xIni, angulos, maxCarga, maxTajo, giroVisto = nil, 0, {}, 0, 0, false
local function bit(n, c) if c then res = res | (1 << n) end end
local function enemigo(n, x, y) emu.writeWord(M.eX + n * 2, x, W); emu.writeWord(M.eY + n * 2, y, W); emu.write(M.eEst + n, 1, W); emu.write(M.eVida + n, 3, W); emu.write(M.eInv + n, 0, W) end
local function quitarEnemigos() for n = 0, 3 do emu.write(M.eEst + n, 3, W) end end
local function contar(R, G, B)
  local buf, k = emu.getScreenBuffer(), 0
  for i = 1, #buf do local c = buf[i]; if math.abs(((c >> 16) & 255) - R) <= 5 and math.abs(((c >> 8) & 255) - G) <= 5 and math.abs((c & 255) - B) <= 5 then k = k + 1 end end
  return k
end

emu.addEventCallback(function()
  if not iniciado then emu.setInput({start = true}, 0) return end
  if entrada then emu.setInput(entrada, 0) end
end, emu.eventType.inputPolled)

emu.addEventCallback(function()
  if not iniciado then if emu.readWord(M.x, W) == 248 then iniciado = true end; return end
  if espera < 150 then espera = espera + 1; return end
  frame = frame + 1
  emu.write(M.inv, 59, W) -- the hero doesn't take damage during the test
  entrada = nil
  local dt = frame - t

  if fase == 0 then
    -- 1) enemy 10 px off the left edge (camera at x=128): must have the 9th bit of X set
    quitarEnemigos(); enemigo(0, 126, 330)
    if dt == 3 then
      local x9 = (emu.read(513, O) >> 6) & 1
      bit(0, x9 == 1 and emu.read(28, O) == 246)
      quitarEnemigos(); fase = 1; t = frame; xIni = emu.readWord(M.x, W)
    end
  elseif fase == 1 then
    -- 2) double tap to the right and hold for 30 frames
    if dt == 1 or (dt >= 5 and dt < 35) then entrada = {right = true} end
    if dt == 20 then bit(1, emu.read(M.corriendo, W) == 1) end
    if dt == 36 then bit(2, emu.readWord(M.x, W) - xIni >= 55); fase = 2; t = frame end
  elseif fase == 2 then
    -- 3) normal attack facing down with an enemy just below
    emu.write(M.dir, 0, W); emu.write(M.volteado, 0, W)
    if dt == 2 then enemigo(0, emu.readWord(M.x, W), emu.readWord(M.y, W) + 20) end
    if dt == 4 then entrada = {b = true} end
    if dt >= 5 and dt <= 20 then local a = emu.read(M.angulo, W); if a ~= 255 then angulos[a] = true end end
    if dt == 30 then
      local distintos = 0; for _ in pairs(angulos) do distintos = distintos + 1 end
      bit(3, emu.read(M.eVida, W) == 2)
      bit(4, distintos >= 3)
      quitarEnemigos(); fase = 3; t = frame
    end
  elseif fase == 3 then
    -- 4) hold B for 70 frames (charge) and release with an enemy on each side
    if dt >= 2 and dt < 72 then entrada = {b = true} end
    maxCarga = math.max(maxCarga, emu.read(M.carga, W))
    if dt == 70 then
      local hx, hy = emu.readWord(M.x, W), emu.readWord(M.y, W)
      enemigo(0, hx - 20, hy); enemigo(1, hx + 20, hy)
    end
    if dt > 72 and dt < 100 then
      if emu.read(M.giro, W) > 0 then giroVisto = true end
      maxTajo = math.max(maxTajo, contar(255, 255, 222)) -- AM2 #fff8d8: trail
    end
    if dt == 110 then
      bit(5, maxCarga >= 40)
      bit(6, giroVisto)
      bit(7, emu.read(M.eVida, W) == 1 and emu.read(M.eVida + 1, W) == 1)
      bit(8, maxTajo > 10)
      emu.stop(res)
    end
  end
  if frame > 2000 then emu.stop(res + 65536) end
end, emu.eventType.endFrame)
