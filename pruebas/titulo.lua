-- Title screen: logo, blinking text, no game behind it; Start begins the game.
local W = emu.memType.snesWorkRam
local frame, res, maxTexto, minTexto, inicio = 0, 0, 0, 99999, 0
local function bit(n, c) if c then res = res | (1 << n) end end
local function cerca(r, g, b, R, G, B) return math.abs(r - R) <= 5 and math.abs(g - G) <= 5 and math.abs(b - B) <= 5 end
local function contar(R, G, B, y0, y1)
  local buf, n = emu.getScreenBuffer(), 0
  for y = y0 or 0, (y1 or 223) do for x = 0, 255 do local c = buf[y * 256 + x + 1]; if cerca((c >> 16) & 255, (c >> 8) & 255, c & 255, R, G, B) then n = n + 1 end end end
  return n
end
local pulsar = false
emu.addEventCallback(function() if pulsar then emu.setInput({start = true}, 0) end end, emu.eventType.inputPolled)
emu.addEventCallback(function()
  frame = frame + 1
  if frame == 120 then
    bit(0, contar(247, 206, 90) > 200)          -- gold of the logo (LG3)
    bit(1, contar(231, 57, 74) == 0)            -- no hearts: the game hasn't started
    bit(2, emu.read(DIR.vida, W) == 0)            -- health still 0 (no game)
  end
  if frame >= 120 and frame <= 200 then
    local n = contar(255, 222, 115, 183, 199)   -- "PULSA START" (row 23)
    if n > maxTexto then maxTexto = n end
    if n < minTexto then minTexto = n end
  end
  if frame == 201 then bit(3, maxTexto > 30); bit(4, minTexto < 5); pulsar = true end
  if frame == 203 then pulsar = false end
  if frame > 203 and inicio == 0 and emu.readWord(DIR.heroeX, W) == 248 then inicio = frame end
  if inicio > 0 and frame == inicio + 150 then
    bit(5, emu.read(DIR.vida, W) == 6)            -- game started with full health
    bit(6, contar(231, 57, 74) > 50)            -- hearts on screen
    bit(7, contar(255, 222, 115, 183, 199) == 0) -- the title text is gone
    emu.stop(res + math.min(maxTexto, 255) * 256)
  end
  if frame > 1500 then emu.stop(res + 65536) end
end, emu.eventType.endFrame)
