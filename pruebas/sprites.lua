-- Are the sprites on screen? Counts pixels of each one's exact colors.
USAR_PRELUDIO()
local W = emu.memType.snesWorkRam
local frame = 0
local function cerca(r, g, b, R, G, B) return math.abs(r - R) <= 4 and math.abs(g - G) <= 4 and math.abs(b - B) <= 4 end
local function contar(R, G, B)
  local buf, n = emu.getScreenBuffer(), 0
  for i = 1, #buf do local c = buf[i]; if cerca((c >> 16) & 255, (c >> 8) & 255, c & 255, R, G, B) then n = n + 1 end end
  return n
end
local a, b, c, d = 0, 0, 0, 0
emu.addEventCallback(function() if PARTIDA_LISTA and frame >= 40 and frame <= 42 then emu.setInput({b = true}, 0) end end, emu.eventType.inputPolled)
emu.addEventCallback(function()
  if not PARTIDA_LISTA then return end
  frame = frame + 1
  emu.write(DIR.invulnerable, 59, W) -- after the decrement it's 58: visible phase of the blink
  if frame == 10 then -- a beetle next to the hero (where they wander depends on the timing)
    emu.write(DIR.enemEstado, 1, W); emu.writeWord(DIR.enemX, emu.readWord(DIR.heroeX, W) + 64, W); emu.writeWord(DIR.enemY, emu.readWord(DIR.heroeY, W), W)
  end
  if frame == 30 then a = contar(255, 214, 173); b = contar(132, 49, 181); c = contar(231, 57, 74) end
  if frame == 45 then
    d = contar(255, 255, 255)
    emu.stop(math.min(a, 255) + math.min(b, 255) * 256 + math.min(c, 255) * 65536 + math.min(d, 127) * 16777216)
  end
end, emu.eventType.endFrame)
