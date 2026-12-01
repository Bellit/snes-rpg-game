-- Prelude: press Start on the title and wait for the game to start (hero at x=248 + 150 frames of fade)
local iniciado, espera = false, 0
emu.addEventCallback(function() if not iniciado then emu.setInput({start = true}, 0) end end, emu.eventType.inputPolled)
-- Zone test: forest -> village -> forest -> cave. Results as bits in the exit code.
local W = emu.memType.snesWorkRam
local A = {zona = 0x2009, camX = 0x200E, camY = 0x2010, x = 0x2012, y = 0x2014, inv = 0x201C, vida = 0x201B}
local frame, modo, fase, t, res = 0, nil, 0, 0, 0

local function rd(a) return emu.read(a, W) end
local function rw(a) return emu.readWord(a, W) end
local function contar(f)
  local buf, n = emu.getScreenBuffer(), 0
  for i = 1, #buf do
    local c = buf[i]
    if f((c >> 16) & 255, (c >> 8) & 255, c & 255) then n = n + 1 end
  end
  return n
end
local function iluminada() return contar(function(r, g, b) return r + g + b > 120 end) > 20000 end
local function bit(n, cond) if cond then res = res | (1 << n) end end

emu.addEventCallback(function()
  if modo then emu.setInput({[modo] = true}, 0) end
end, emu.eventType.inputPolled)

emu.addEventCallback(function()
  if not iniciado then if emu.readWord(0x2012, emu.memType.snesWorkRam) == 248 then iniciado = true end; return end
  if espera < 150 then espera = espera + 1; return end
  frame = frame + 1
  -- the hero must not die during the test
  emu.write(A.vida, 6, W)
  emu.write(A.inv, 30, W)

  if fase == 0 and frame == 60 then
    bit(0, rd(A.zona) == 0 and rw(A.camX) == 128 and rw(A.camY) == 224)
    bit(1, iluminada())
    modo = "up"; fase = 1; t = frame
  elseif fase == 1 then
    if frame == t + 150 then bit(2, rw(A.camY) < 224 and rw(A.camY) > 0) end
    if rd(A.zona) == 1 then bit(3, true); fase = 2; t = frame; modo = nil end
  elseif fase == 2 and frame == t + 90 then
    bit(4, iluminada() and contar(function(r, g, b) return r > 122 and r < 142 and g > 116 and g < 136 and b > 104 and b < 124 end) > 1500)
    modo = "down"; fase = 3
  elseif fase == 3 then
    if rd(A.zona) == 0 then bit(5, true); fase = 4; t = frame; modo = nil end
  elseif fase == 4 and frame == t + 90 then
    emu.writeWord(A.x, 416, W); emu.writeWord(A.y, 112, W)
    modo = "up"; fase = 5
  elseif fase == 5 then
    if rd(A.zona) == 2 then bit(6, true); fase = 6; t = frame; modo = nil end
  elseif fase == 6 and frame == t + 90 then
    bit(7, iluminada() and contar(function(r, g, b) return r > 70 and r < 110 and g > 55 and g < 85 and b > 30 and b < 65 end) > 5000)
    bit(8, rw(A.x) == 248 and rw(A.y) == 400)
    emu.stop(res)
  end
  if frame > 3000 then emu.stop(res + 4096 + fase * 8192) end
end, emu.eventType.endFrame)
