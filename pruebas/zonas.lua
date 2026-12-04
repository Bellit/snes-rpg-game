-- Zones: forest -> village -> forest -> cave, with the camera and the screen lit.
USAR_PRELUDIO()
local W = emu.memType.snesWorkRam
local frame, modo, fase, t, res = 0, nil, 0, 0, 0
local function contar(f)
  local buf, n = emu.getScreenBuffer(), 0
  for i = 1, #buf do local c = buf[i]; if f((c >> 16) & 255, (c >> 8) & 255, c & 255) then n = n + 1 end end
  return n
end
local function iluminada() return contar(function(r, g, b) return r + g + b > 120 end) > 20000 end
local function bit(n, cond) if cond then res = res | (1 << n) end end

emu.addEventCallback(function() if PARTIDA_LISTA and modo then emu.setInput({[modo] = true}, 0) end end, emu.eventType.inputPolled)
emu.addEventCallback(function()
  if not PARTIDA_LISTA then return end
  frame = frame + 1
  emu.write(DIR.vida, 6, W); emu.write(DIR.invulnerable, 59, W)
  if fase == 0 and frame == 10 then
    bit(0, emu.read(DIR.zona, W) == 0 and emu.readWord(DIR.camX, W) == 128 and emu.readWord(DIR.camY, W) == 224)
    bit(1, iluminada())
    modo = "up"; fase = 1; t = frame
  elseif fase == 1 then
    if frame == t + 150 then bit(2, emu.readWord(DIR.camY, W) < 224 and emu.readWord(DIR.camY, W) > 0) end
    if emu.read(DIR.zona, W) == 1 then bit(3, true); fase = 2; t = frame; modo = nil end
  elseif fase == 2 and frame == t + 150 then
    bit(4, iluminada() and contar(function(r, g, b) return r > 146 and r < 166 and g > 146 and g < 166 and b > 171 and b < 191 end) > 1500)
    modo = "down"; fase = 3
  elseif fase == 3 then
    if emu.read(DIR.zona, W) == 0 then bit(5, true); fase = 4; t = frame; modo = nil end
  elseif fase == 4 and frame == t + 150 then
    emu.writeWord(DIR.heroeX, 416, W); emu.writeWord(DIR.heroeY, 112, W)
    modo = "up"; fase = 5
  elseif fase == 5 then
    if emu.read(DIR.zona, W) == 2 then bit(6, true); fase = 6; t = frame; modo = nil end
  elseif fase == 6 and frame == t + 150 then
    bit(7, iluminada() and contar(function(r, g, b) return r > 179 and r < 199 and g > 122 and g < 142 and b > 64 and b < 84 end) > 5000)
    bit(8, emu.readWord(DIR.heroeX, W) == 248 and emu.readWord(DIR.heroeY, W) == 400)
    emu.stop(res)
  end
  if frame > 3000 then emu.stop(res + 4096 + fase * 8192) end
end, emu.eventType.endFrame)
