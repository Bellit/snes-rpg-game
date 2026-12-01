-- Prelude: press Start on the title and wait for the game to start (hero at x=248 + 150 frames of fade)
local iniciado, espera = false, 0
emu.addEventCallback(function() if not iniciado then emu.setInput({start = true}, 0) end end, emu.eventType.inputPolled)
-- Are the new sprites on screen? Counts pixels of each sprite's exact colors.
local frame, res = 0, 0
local function cerca(r, g, b, R, G, B) return math.abs(r - R) <= 4 and math.abs(g - G) <= 4 and math.abs(b - B) <= 4 end
local function contar(R, G, B)
  local buf, n = emu.getScreenBuffer(), 0
  for i = 1, #buf do
    local c = buf[i]
    if cerca((c >> 16) & 255, (c >> 8) & 255, c & 255, R, G, B) then n = n + 1 end
  end
  return n
end
-- colors as the SNES shows them (5 bits per channel)
local PIEL = {214, 132, 99}     -- S1 #d08060
local CAPARAZON = {33, 90, 49}  -- M2 #245a30
local CORAZON = {231, 57, 74}   -- RC2 #e0384c
local BLANCO = {255, 255, 255}  -- W (sword blade)
local a, b, c, d = 0, 0, 0, 0
emu.addEventCallback(function()
  if frame >= 100 and frame <= 102 then emu.setInput({b = true}, 0) end
end, emu.eventType.inputPolled)
emu.addEventCallback(function()
  if not iniciado then if emu.readWord(0x2012, emu.memType.snesWorkRam) == 248 then iniciado = true end; return end
  if espera < 150 then espera = espera + 1; return end
  frame = frame + 1
  emu.write(0x201C, 59, emu.memType.snesWorkRam) -- invulnerable: no blinking
  if frame == 90 then
    a = contar(table.unpack(PIEL)); b = contar(table.unpack(CAPARAZON)); c = contar(table.unpack(CORAZON))
  end
  if frame == 105 then
    d = contar(table.unpack(BLANCO))
    emu.stop(math.min(a, 255) + math.min(b, 255) * 256 + math.min(c, 255) * 65536 + math.min(d, 127) * 16777216)
  end
end, emu.eventType.endFrame)


