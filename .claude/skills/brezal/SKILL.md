---
name: brezal
description: Development manual for Crónicas de Brezal (SNES ROM with PVSnesLib). Read it before touching code, graphics, maps, dialogues, music or tests of this project; it includes recipes for adding zones, enemies, objects, bosses, songs and episodes, the SNES limits and the known pitfalls.
---

# Crónicas de Brezal: development manual

An original action RPG for Super Nintendo (a real ROM, `juego.sfc`, 512 KB). The story and the plan of 8 episodes are in `GUION.md`; episodes 1 and 2 are done. Repository: github.com/Bellit/snes-rpg-game (branch `main`).

## Workflow

1. Change the generators (`herramientas/*.js`), the texts (`textos/dialogos.txt`) or `src/main.c`.
2. Generate and compile:
   ```sh
   node herramientas/generar_graficos.js && node herramientas/generar_audio.js
   C:/msys64/usr/bin/bash.exe -lc "export OS=Windows_NT PVSNESLIB_HOME=/d/snesdev/pvsneslib; cd /d/snesdev/juego && make"
   ```
   (or `compilar_y_jugar.bat`, which does the same and opens Mesen). `OS=Windows_NT` is required from Bash: without it the linkfile gets `/d/...` paths and wlalink fails. It builds through the junction `D:\snesdev\juego` because the real path has spaces (`CURDIR := .` in the Makefile).
3. Tests: `powershell -ExecutionPolicy Bypass -File pruebas/ejecutar_pruebas.ps1 [titulo|zonas|dialogo|combate|sonido|episodio1|episodio2|sprites]`. Everything has to pass before committing.
4. Commit with a message in Spanish, ending in `Co-Authored-By`, and `git push`.

Tools outside the repo: PVSnesLib 4.8 `D:\snesdev\pvsneslib`, Mesen 2 `D:\snesdev\mesen`, make in `C:\msys64`. Nothing is drawn by hand: graphics and audio come out of the generators; what's generated isn't uploaded (see `.gitignore`).

## Map of the code

| File | What it holds |
|---|---|
| `src/main.c` | The whole game. Sections: constants and per-zone tables, sound, objects/collisions, dialogue box (BG3), zones, talking/objects, hero, hits, enemies, bosses (Guardian and Eel), drawing, title/title cards/end, game loop |
| `herramientas/generar_graficos.js` | Zone plans (32x28 letters), reachability checks, conversion of zones, sprites (common + per zone), font and dialogues, previews `graficos/vista_*.png` |
| `herramientas/arte_bosque.js` | Base colors (`COLORES`), textures, `personaje()` renderer (parts with lighting), hero, beetle, icons |
| `zona_exterior.js` / `zona_cueva.js` | Renderers: outdoors (forest, village, lake) and interiors (`dibujarCueva(plano, 'cueva' \| 'templo')`) |
| `arte_episodio1.js`, `arte_episodio2.js`, `aldeanos.js`, `objetos_aldea.js`, `titulo.js` | Art for each piece |
| `snes.js` | Converter to SNES (4bpp tiles, 64x64 map, BGR555 palettes, sprite sheets) and `guardarPNG` |
| `fuente.js` | 6x8 font with Spanish characters, box frame, dialogue encoding |
| `generar_audio.js` + `it.js` | Synthesis of instruments/effects, songs written as text (`"A4:6 D5:2"` = note:rows), `.it` writer |
| `bancos_sonido.sh` | Generates `src/bancos_sonido.h` (soundbank banks) from the Makefile |
| `pruebas/*.lua` + `ejecutar_pruebas.ps1` | Tests in Mesen |

## Plan letters (32x28 blocks of 16 px)

Outdoors: `.` grass, `*` flowers, `=` path, `w` water, `o` rock, `T` tree, `A` cliff, `c` cave mouth, `p` plaza, `v` fence, `H` house 3x3, `F` fountain 2x2, `+` covered, `d` jetty.
Interiors: `#` wall, `:` floor, `k` crystal, `C` exit (light), `N` dark passage, `a` altar, `w` water, `b` bridge, `P` plate.
Walkable ones are in `PASABLE` (generator). Collisions come out of the plan (`zonaN.col`).

## SNES limits (don't go past them)

- **BG tiles** per zone ≤ ~1000 (the generator checks it). **BG palettes**: up to 7 per zone, from palette 1 (colors 0-7 are the BG3 text). Each 8x8 tile uses a single palette of 15 colors; outdoor zones use the 5 base ones + extras (village: house and fountain; lake: jetty).
- **VRAM**: map 0x0000, BG tiles 0x1000, font 0x5000, text map 0x5800, sprites 0x6000-0x7FFF.
- **Sprites**: 512 tiles in total. Common 0-383 (hero, sword, effects, HUD; palettes 0 hero, 2 UI, 5 Pip) + per zone 384-511 = frames 24-31 (palettes 1, 3, 4), loaded in `cargarDatosZona`. Frame k starts at tile `(k/4)*64 + (k%4)*4`. The exact layout is commented at the top of the sprites section in the generator.
- **OAM slots** (`SPR_*` in main.c): hearts 0-16, key 20, sword 24/32, hero 28, trail 36, enemies 40-52, villagers 56-64, objects 68-80, boss 84-96, shards/drops 100-120, dust 124-128, glints 132-136, HUD 140.
- **Sound**: each song + effects ≤ ~58 KB of SPC (`smconv -V` shows it). Effects at 12 kHz (`spcEffect(3, …)`). Music voices 0-4, effects on voice 7.
- **ROM**: 512 KB (`ROMBANKS := 16` in the Makefile). If it fills up, go up to 1 MB.

## Recipes

**New dialogue**: section `[NAME]` in `textos/dialogos.txt` → constant `DIALOGO_NAME`. Line wrapping is automatic (28 columns, 3 lines/page); a blank line = new page. `abrirDialogo(DIALOGO_X, ACC_Y)`; the action runs when it closes (`ejecutarAccion`).

**New zone** (number N):
1. Plan in the generator (`plano`, `rect`, `marco`, `varios`, `objeto`), `comprobarAlcance(...)` to its key points, conversion with `escribirZona('zonaN', ...)`, sprite sheet with `hojaZona('zonaN', ...)` and preview.
2. `data.asm`: sections `gfx_zonaN`, `map/pal/col_zonaN` and `gfx/pal_spr_zonaN`. Makefile: add N to the `foreach` of `GRAFICOS`.
3. `main.c`: `extern`s, `#define ZONA_X N`, branch in `cargarDatosZona`, music in `cambiarZona`, 4 entries in the `enemZona*` and `objZona*` tables (index `zona*4+n`), exits in `sal*` (and raise `NUM_SALIDAS`).

**New enemy**: art in the generator (32x32 frames in the zone sheet), `TIPO_X`, behaviour in `moverEnemigo`, drawing in `dibujar()`, health in `reiniciarEnemigo`.

**New object**: `OBJ_X`, visibility in `objetoActivo`, solidity in `objetoBloquea` (width 16 or 32), action in `usarObjeto`, drawing in `dibujarObjetos`. Story events: bits `EV_*` of `eventos` (u16; free from 0x0800).

**New boss**: `jefeTipo` + states (see the Guardian and `actualizarAnguila`), `prepararZona` sets it up if its `EV_JEFEn` isn't there, `golpearJefe` decides when it's vulnerable, `dibujarJefe` draws it, the music is loaded in `cambiarZona` (with the screen black).

**New song or effect**: in `generar_audio.js` (`cancion({...})` or `EFECTOS`), add the `.it` to the output list and to `AUDIOFILES` in the Makefile. The soundbank banks are registered on their own.

**New episode**: raise `ULTIMO_EPISODIO`, branch in `empezarEpisodio` (start point, intro), dialogues by episode in `hablarConAldeano`, title card in `tarjetaEpisodio`, episode select in `pantallaTitulo`, `EV_EPISODIOn` to start directly, and a `pruebas/episodioN.lua` test that plays it through.

## Known pitfalls

- Don't use `oamSetEx` on sprites with X < 0: it clears the 9th bit and they show up on the right edge. Use `ponerSprite` / `ponerSpritePantalla` (`bitsAltos`).
- `spcLoad` pauses the game ~1 s: load music only with the screen black (`cambiarZona`, title).
- In the generators, coordinates have to be integers (`pon` already rounds); a fractional y shifts the pixel half a screen.
- `pruebas`: the addresses come from `juego.sym` (`DIR.var`); `USAR_PRELUDIO()` presses Start and closes the intro. Teleport the hero only on the first frame of each phase. Wait ~150 frames after a zone change (fade) and ~200 on the title before pressing. Keep the hero safe by writing `invulnerable = 59`. Look at the screen with `emu.getScreenBuffer()`, not just RAM. Return the results as the exit code (`emu.stop`); Lua io isn't allowed.
- If a dialogue doesn't compile: the font only has the characters in `fuente.js` (accented capitals have no accent on screen; `«»` → `"`).
- Commands with `$@`/`$$` inside a heredoc can trip Claude Code's safety check: use the editing tools or a script file.
