-- Dialogue with the elder: it opens with A, frame and letters on screen, the hero doesn't move,
-- A turns the pages and closes, and the box disappears.
USAR_PRELUDIO()
local W = emu.memType.snesWorkRam
local frame, fase, t, res, modo, xAntes, pulsaciones = 0, 0, 0, 0, nil, 0, 0
local function bit(n, c) if c then res = res | (1 << n) end end
local function cerca(r, g, b, R, G, B) return math.abs(r - R) <= 5 and math.abs(g - G) <= 5 and math.abs(b - B) <= 5 end
local function contar(R, G, B)
  local buf, n = emu.getScreenBuffer(), 0
  for i = 1, #buf do local c = buf[i]; if cerca((c >> 16) & 255, (c >> 8) & 255, c & 255, R, G, B) then n = n + 1 end end
  return n
end
local ORO, LETRA, BARBA = {214, 173, 82}, {255, 247, 239}, {206, 206, 214}

emu.addEventCallback(function() if PARTIDA_LISTA and modo then emu.setInput({[modo] = true}, 0) end end, emu.eventType.inputPolled)
emu.addEventCallback(function()
  if not PARTIDA_LISTA then return end
  frame = frame + 1
  emu.write(DIR.vida, 6, W); emu.write(DIR.invulnerable, 59, W)
  modo = nil
  if fase == 0 then
    emu.writeWord(DIR.heroeX, 248, W); emu.writeWord(DIR.heroeY, 24, W); fase = 1
  elseif fase == 1 then
    modo = "up"
    if emu.read(DIR.zona, W) == 1 then bit(0, true); fase = 2; t = frame end
  elseif fase == 2 and frame == t + 150 then
    emu.writeWord(DIR.heroeX, 224, W); emu.writeWord(DIR.heroeY, 200, W); emu.write(DIR.direccion, 2, W); emu.write(DIR.volteado, 1, W)
    fase = 3; t = frame
  elseif fase == 3 and frame == t + 10 then
    bit(7, contar(table.unpack(BARBA)) > 20)
    modo = "a"; fase = 4; t = frame
  elseif fase == 4 and frame == t + 2 then
    bit(1, emu.read(DIR.dialogoActivo, W) == 1)
    xAntes = emu.readWord(DIR.heroeX, W); fase = 5; t = frame
  elseif fase == 5 then
    if frame < t + 40 then modo = "right" end
    if frame == t + 120 then
      bit(2, contar(table.unpack(ORO)) > 100)
      bit(3, contar(table.unpack(LETRA)) > 50)
      bit(4, emu.readWord(DIR.heroeX, W) == xAntes)
      fase = 6; t = frame
    end
  elseif fase == 6 then
    if (frame - t) % 90 == 0 then modo = "a"; pulsaciones = pulsaciones + 1 end
    if emu.read(DIR.dialogoActivo, W) == 0 then bit(5, true); fase = 7; t = frame end
    if pulsaciones > 20 then fase = 7; t = frame end
  elseif fase == 7 and frame == t + 10 then
    bit(6, contar(table.unpack(ORO)) < 10)
    emu.stop(res + pulsaciones * 256)
  end
  if frame > 6000 then emu.stop(res + 65536) end
end, emu.eventType.endFrame)
