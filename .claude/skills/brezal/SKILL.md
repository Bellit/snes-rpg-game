---
name: brezal
description: Development manual for Crónicas de Brezal (SNES ROM with PVSnesLib). Read it before touching code, graphics, maps, dialogues, music or tests of this project; it includes recipes for adding zones, enemies, objects, bosses, songs and episodes, the SNES limits and the known pitfalls.
---

# Crónicas de Brezal: development manual

An original action RPG for Super Nintendo (a real ROM, `juego.sfc`, 512 KB). The story and the plan of 8 episodes are in `GUION.md`; all 8 episodes are done (episodes 1-3 expanded: crystal gallery, the Juncal marsh, Odo's quest, shop/forge, equipment, inn with saved game). Repository: github.com/Bellit/snes-rpg-game (branch `main`).

## Workflow

1. Change the generators (`herramientas/*.js`), the texts (`textos/dialogos.txt`) or `src/main.c`.
2. Generate and compile:
   ```sh
   node herramientas/generar_graficos.js && node herramientas/generar_audio.js
   C:/msys64/usr/bin/bash.exe -lc "export OS=Windows_NT PVSNESLIB_HOME=/d/snesdev/pvsneslib; cd /d/snesdev/juego && make"
   ```
   (or `compilar_y_jugar.bat`, which does the same and opens Mesen). `OS=Windows_NT` is required from Bash: without it the linkfile gets `/d/...` paths and wlalink fails. It builds through the junction `D:\snesdev\juego` because the real path has spaces (`CURDIR := .` in the Makefile).
3. Tests: `powershell -ExecutionPolicy Bypass -File pruebas/ejecutar_pruebas.ps1 [titulo|zonas|dialogo|combate|sonido|episodio1|episodio2|episodio3|episodio4|episodio5|episodio6|episodio7|episodio8|escudo_arco|enemigos|sprites|tienda]`. Everything has to pass before committing.
4. Commit with a message in Spanish, ending in `Co-Authored-By`, and `git push`.

Tools outside the repo: PVSnesLib 4.8 `D:\snesdev\pvsneslib`, Mesen 2 `D:\snesdev\mesen`, make in `C:\msys64`. Nothing is drawn by hand: graphics and audio come out of the generators; what's generated isn't uploaded (see `.gitignore`).

## Visual style

Childlike style (approved prototype: `graficos/maqueta_infantil.png`, from `herramientas/maqueta_infantil.js`): saturated colors, thick black outlines, flat shading in 2-3 bands lit from the top left, round shapes, chunky characters about two heads tall with big eyes. Original art only: the style of the 16-bit adventures, never their characters or assets.
- `estilo.js`: the colors (prefix `x`), helpers (`bola`, `caja`, `contorno`) and the outdoor props and buildings; `avivar()` brightens colors of the older art.
- `personajes.js`: the hero (all frames), the sword, villagers, NPCs and the beetle (16x24 inside 32x32 frames, feet at y = 29).
- `iconos.js`: HUD icons, drops and effects (only the UI palette colors). `titulo.js`: the title illustration (flat sky bands, outlined hills and trees).
- `zona_exterior.js` has its own 7 palettes (`PALETAS_EXTERIOR`); the caves, temple and ruins are flat with outlines; `personaje()` (arte_bosque) no longer dithers.
- The hero palette is full (15): skin xPi*, browns xO*, tunic xC* (recolored by the armor), headband xG*, blade W/C2/C1/C0 (recolored by the weapon).

## Map of the code

| File | What it holds |
|---|---|
| `src/main.c` | The whole game. Sections: constants and per-zone tables, sound, objects/collisions, dialogue box + menu text + HUD (BG3), equipment and saved game (SRAM), menus (equipment, shop/forge, inn), zones, talking/objects, hero, hits, enemies, bosses (Guardian and Eel) + projectiles, drawing, title/title cards/end, game loop |
| `herramientas/arte_mejoras.js` | Buildings (house 80x80, inn 128x96, shop 96x80), Bram, Odo, mushroom, spore, bramble, crystal switch, barrier, coin, pouch |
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

Outdoors: `.` grass, `*` flowers, `=` path, `w` water, `o` rock, `T` tree, `A` cliff, `c` cave mouth, `p` plaza, `v` fence, `H` house 5x5, `I` inn 8x6, `S` shop 6x5, `F` fountain 2x2, `+` covered, `d` jetty/bridge.
Interiors: `#` wall, `:` floor, `k` crystal, `C` exit (light), `N` dark passage (north), `W`/`E` dark side passage (west/east), `a` altar, `w` water, `b` bridge, `P` plate.
A plan can also be written as 28 strings of 32 letters with `deTexto([...])` (the gallery is).

Zones: 0 forest, 1 village, 2 cave, 3 sanctuary, 4 lake, 5 temple, 6 pond, 7 crystal gallery (ep 1, west of the cave), 8 Juncal marsh (ep 2, between village and lake), 9 inside the forge, 10 inside the inn, 11 slope (ep 3, east of the village), 12 ruins of the sundial, 13 dark gallery, 14 hall of the Gnomon, 15 mountain path (ep 4, east of the slope), 16 summit of the winds, 17 Brezal frozen and 18 forest frozen (ep 5: they reuse the graphics, map and collisions of zones 1 and 0 with a burnt-white palette `zona17/18.pal` from `blanquearPal`; only sprites and palette in data.asm).
**Episode 5**: `JEFE_REFLEJO` (`actualizarReflejo`): it walks to your mirror image (x = 496 - heroeX, inside the plaza), copies a slash (`RF_TAJO`, 8 frames later) or a spin (`RF_CARGA`, `RF_GIRO`), and only takes damage in `RF_AGOTADO`. It is drawn with the hero's common frames and palette 1 of the zone 17 sheet = the hero's colors in the same order, turned into light (patched after `hojaZona`). Frozen villagers are `OBJ_CONGELADO`. The ending in zone 18 is triggered from `bucleJuego` (EV2_PIP5, EV2_FIN5).
Zones 19 frozen plain, 20 Velaluna, 21 crystal forest, 22 den of the Wolf (ep 6), drawn by `zonaInvierno` (generator) with the winter colors of `arte_episodio6.js`.
**Episode 6, day and night**: with the cloak (EV2_MANTO), X / Y flip `noche` in zones 19, 21 and 22 (every zone starts at dusk). The background palette is swapped by DMA at the top of the loop (`paletaSucia`; `palDia`/`palNoche`/`palTam` set in `cargarDatosZona`; the night palettes are `zonaNn.pal`). Plan letters 'Y' shadow bridge (collision 5: floor only at night) and 'Z' shadow brambles (collision 6: solid only at night): those zones use a RAM copy of the collision map (`colNoche`), rewritten by `prepararColNoche` on each change (`ponerNoche`), so `esSolido` stays as cheap as before (an extra check there made the ruins lag and lose a one-frame A press). They use the 7th BG palette (`PALETA_SOMBRA`), whose day colors equal their surroundings, so they appear only at night (winter zones with night drop the blue-roof palette to make room). The toggle is refused if the hero would end up inside something. `TIPO_LOBO` sleeps at night and `TIPO_ESPIRITU` only exists at night (`enemDormido`). `JEFE_LOBO`: vulnerable at night or while dazed (`LB_ATURDIDO`, after a charge into the rock); it stalks slower than the hero and holds back while he is invulnerable; its howl (`LB_AULLA`) brings the day back. Villagers of Velaluna are `OBJ_HABITANTE` (habFot/habPal). eventos2 is full (EV2_EPISODIO6 = 0x7FFF).
Zones 23 roots, 24 hall of Maren, 25 foundations, 26 base of the tower (ep 7), drawn by `zonaRaices` with the cavern colors of `arte_episodio7.js` (`colores(dia|noche)`). All of them have day and night: `zonaConNoche()` = 19, 21 and every zone >= 22.
**Episode 7**: events in `eventos3` (EV3_PLACA, MARTA, MAREN, BRAM, CORVIN, COFRE); `tieneEv`/`ponerEv` use it for zones >= 23. Saved game format 3 (24 bytes, eventos3 in 21-22); format 2 still loads (eventos3 = 0). Plan letters 'R' sleeping roots (collision 5 like the shadow bridge: floor only at night; drawn with the SR* colors of the shadow palette) and 'P' plate. Frozen villagers (`OBJ_CONGELADO`) are freed by the sword only at night; freed ones have no sprite (sprite palettes 1/3/4 are full) and leave after their dialogue. `JEFE_MAREN` (MR_OCULTA/MR_FUERA): hides in one of 4 pillars (`pilarX/Y`); by day every pillar glows, at night only hers; a wrong pillar throws shards, hers knocks her out, a hit outside makes her flee (`marenHuye`) and brings the day back. `JEFE_CORVIN`: shield (`escudoDX/DY`), `ladoCorvin`; turns to face you every 12 frames by day and a quarter turn every 80 at night; vulnerable when the hero is not on his shield side; his shout (CV_GRITO) brings the day back.
**Shield and bow**: `extras` (EXTRA_ESCUDO 1, EXTRA_ESCUDO2 2, EXTRA_ARCO 4) and `flechas` (MAX_FLECHAS 50); starting directly at episode 5+ gives shield, bow and 20 arrows (8: reinforced). The shield has its own sprite (SPR_ESCUDO_DELANTE 24 in front, SPR_ESCUDO_DETRAS 176 behind when facing up; the key HUD moved to 180) on the left arm, drawn always (also during attacks). R held = `escudoArriba` (slow steps, no sword; `escudoFrames` counts how long: up to PARADA_FRAMES a shard is sent back, `esqDevuelta[]`, and `devueltaGolpea` hurts enemies/boss). Running with the shield = `escudoCarga`: `embestirEnemigo` (knocked away, `enemAturdido[]` 60, reinforced 120; stunned enemies neither move nor hurt, and take +1 damage) and `embestirJefe` (bounce; reinforced turns Corvin). `deFrente` decides what the shield covers; `comprobarDanio` runs the shield even while invulnerable (`inv` only skips the harm). Sword: B = `pinchazo` (DURACION_PINCHAZO 12, `alcancePinchazo[]`, a 3 px step, `golpearEn` at `espadaX/Y`), B again during it = `comboPedido` → the swing starts without wind-up; hold = spin. The drawing uses `espadaX/Y` for every attack. Facing down the swing goes from your left to your right (right hand; `barrido`, `preparar`). L = bow pose (`arcoTiempo` = ARCO_TIEMPO; the arrow is drawn nocked at `flechaPuestaX/Y`, only its tip past the bow) and at ARCO_SUELTA `dispararFlecha` lets it go from there; `moverFlecha` moves it 4 px/frame and hits enemies, bosses (not Maren) and objects (target, switch, bramble, sun stone) through `tocarObjeto`. Shop items 4 shield, 5 bow, 6 arrows (shelves, `iconoEstante`), 7 reinforced shield (forge, `forjaItem`). `OBJ_DIANA` on the forest islet (EV_DIANA 0x8000: heart container). Drop `PREMIO_FLECHAS` only if you have the bow. The sword wind-up angles are in `preparar[]`; `graficos/vista_equipo.png` composes every pose with the offsets read from main.c (`angX/angY/espadaDY`). Test: `escudo_arco`.
Zones 27 inside the tower, 28 summit (ep 8), drawn by `zonaTorre` with the colors of `arte_episodio8.js` (`colores(dia|noche|alba)`; on the summit the water letter is the sky). Zone 28 has a third palette `zona28a.pal` (the real dawn). Zone 29 is the village again (graphics, map and collisions of zone 1) with the dawn palette `zona29.pal` (`albaPal`): no night there (`zonaConNoche` stops at 28).
**Episode 8**: EV3_PLACA2 (block of the tower on its plate, `PLACA_TORRE_X/Y`) and EV3_CUSTODIO; EV3_EPISODIO7 = 0x3F. `JEFE_CUSTODIO` (64x64, drawn like the Guardian) with the phase in `jefePunto`: 0 by day (the cloak is refused and the night is undone; vulnerable only in CU_CANSADO, after CU_CARGA), 1 only at night (CU_DESTELLO brings the day back), 2 CU_RENDIDO: it never dies (`golpearJefe` changes phase instead). In CU_RENDIDO `interactuar` talks to Tobías (ACC_HABLADO → CU_HABLADO); then X/Y start CU_AMANECER (the Lights rise in the shard slots, `palDia` switches to `pal_zona28a`) and ACC_EPILOGO moves to zone 29. The epilogue NPCs are `OBJ_HABITANTE` (habFot/habPal 3 Marta, 4 Bram); Nyra ends the game (ACC_FIN_EPISODIO); `pantallaFin` writes FIN / GRACIAS POR JUGAR after the last episode.
In data.asm every `_end:` label is followed by `.db 0`: a label just past the end of a ROM bank ($10000) breaks the 16-bit size computations in main.c.
**Episode 4**: chasms are 'h' (collision 4): with the wind boots (EV2_BOTAS) and running, `intentarSaltar` jumps 48 px if the landing is solid (`salto`, drawn in an arc with a shadow). Gusts (`vientoActivo`, every 300 frames for 90) push the hero EAST in zones 15-16 (west is the exit: it blew you out of the zone); streaks drawn with the villagers' slots. Rock goats (`TIPO_CABRA`): `enemDir` 0 graze, 1-4 charge, 5 dizzy. Nyra on the summit: `NYRA_VIDA_CUMBRE`, 3 orbs, ends with EV2_NYRA4 and the Wind Light (zone tile 426, like the Stone Light).
Ruins style: `dibujarCueva(plano, 'ruinas')` (sandstone, straight walls); 'M' = wall with a mural. Art of episode 3 in `arte_episodio3.js`.
**Episode 3 events** are bits of `eventos2` (EV2_*); the objects of zones 11+ use them through `tieneEv`/`ponerEv`. The chest code checks the zone before the event value (EV2 bits collide with EV ones). Saved game format 2 (22 bytes).
Dark zone: `cambiarZona` leaves brightness 4 in the dark gallery without the lantern. Sundial: `OBJ_PIEDRA_SOL` (objEvento = turn), `relojPaso`, shadow drawn by `dibujarSombra` with the projectile slots. Bosses: `JEFE_CENTINELA` (`jefeDir`, `ladoDelHeroe`: only from behind; a blow on the eye side blinds it `CENTINELA_CIEGO` frames, `jefeCiego`) and `JEFE_NYRA` (states `NY_*`, `empezarNyra`).
Interiors (`zona_interior.js`): '#' black, 'm' back wall, ':' planks, 'r' rug, 'C' exit, 'e' shelf, 'n' counter (collision 2: `interactuar` talks across it), 'f' forge, 'y' anvil, 'g' fireplace, 'h' bed, 'q' barrel, 't' table. Village doors are 'D' (passable) on the building's bottom row, with an exit in `sal*`.
Villagers have a zone (`aldZona`): Marta lives in the inn and Bram in the forge, behind their counters. Shelves are `OBJ_ESTANTE` (objEvento = shop item) → `MENU_COMPRA`; Bram only forges (`MENU_TIENDA`, items 2-3).
Temple puzzle: `PUZLE_TEMPLO` in the generator (Sokoban, checked with `herramientas/sokoban.js`, which also gives the shortest solution used by the test); it writes `src/puzle.h` (blocks 2-4 and plates). `reiniciarPuzle` puts the blocks back when the hero leaves the room. Statues (`TIPO_ESTATUA`) use `heroeMira`.
Walkable ones are in `PASABLE` (generator). Collisions come out of the plan (`zonaN.col`).

## SNES limits (don't go past them)

- **BG tiles** per zone ≤ ~1000 (the generator checks it). **BG palettes**: up to 7 per zone, from palette 1 (colors 0-7 are the BG3 text). Each 8x8 tile uses a single palette of 15 colors; outdoor zones use the 5 base ones + extras (village: house and fountain; lake: jetty).
- **VRAM**: map 0x0000, BG tiles 0x1000, font 0x5000, text map 0x5800, sprites 0x6000-0x7FFF.
- **Sprites**: 512 tiles in total. Common 0-383 (hero, sword, effects, HUD; palettes 0 hero, 2 UI, 5 Pip) + per zone 384-511 = frames 24-31 (palettes 1, 3, 4), loaded in `cargarDatosZona`. Frame k starts at tile `(k/4)*64 + (k%4)*4`. The exact layout is commented at the top of the sprites section in the generator.
- **OAM slots** (`SPR_*` in main.c): hearts 0-20 (6), shield in front 24 (key 180, shield behind 176), bracelet 28, coin HUD 32, sword 36/44 (also the shield and the bow, never at the same time), hero 40, trail 48 + 164 (two 16x16 pieces), arrow 168, arrow HUD 172, enemies 52-64, villagers 68-80 (4), objects 84-104 (6), boss 108-120, shards/drops 124-144, dust 148-152, glints 156-160. The combat test reads the first enemy slot (52).
- **Sprite palettes**: 0 hero (its tunic colors change with the armor), 2 UI, 5 Pip, 6 = hero's palette with the blade of the equipped sword (the sword is drawn with it); 1/3/4 per zone. The generator writes `src/equipo.h` (indices and colors).
- **Common small tiles**: coin 364, pouch 366. Trail pieces: down 256/258, up 260/262, side 288/290 (cut by `trozoTajo`, which throws if a trail leaves its band). Shield of oak 292 (front) 294 (side), reinforced 332/362; arrow 264 (right) 266 (down); bow 296 (across) 298 (upright). The common sheet is full (384): the Amber Light lives in the zone 3 sheet (tile 428) and the Dew Light in the zone 6 sheet (396, palette 4). Temple: Nyra 30 (1 frame), statue 31. Forge: shelf icons 384/386, Bram 30-31. Inn: Marta 26-27. Gallery: switch 448 (+2 lit), barrier frame 29, beetle 30. Marsh: frog 24, mushroom 26, Odo 28, bramble 456, spore 458/488.
- **HUD**: hearts and coin icon are sprites; the coin digits are gold letters on BG3 row 1 (`hudMapa`, uploaded with `hudSubir`). Clear it with `hudBorrar` on title/end screens.
- **SRAM**: 2 KB (`CARTRIDGETYPE 02`, `SRAMSIZE 01` in the Makefile). `guardarPartida`/`hayPartida`/`cargarPartida`: "BR", version and checksum. Format 4 = 26 bytes (`extras` in 23, `flechas` in 24); formats 3 (24) and 2 (22) still load.
- **Sound**: each song + effects ≤ ~58 KB of SPC (`smconv -V` shows it). Effects at 12 kHz (`spcEffect(3, …)`). Music voices 0-4, effects on voice 7.
- **ROM**: 1 MB (`ROMBANKS := 32`, `ROMSIZE := 0A`). When it fills up the link fails with "No room for section ... in ROM bank 0": go up to 2 MB.

## Recipes

**New dialogue**: section `[NAME]` in `textos/dialogos.txt` → constant `DIALOGO_NAME`. Line wrapping is automatic (28 columns, 3 lines/page); a blank line = new page. `abrirDialogo(DIALOGO_X, ACC_Y)`; the action runs when it closes (`ejecutarAccion`).

**New zone** (number N):
1. Plan in the generator (`plano`, `rect`, `marco`, `varios`, `objeto`), `comprobarAlcance(...)` to its key points, conversion with `escribirZona('zonaN', ...)`, sprite sheet with `hojaZona('zonaN', ...)` and preview.
2. `data.asm`: sections `gfx_zonaN`, `map/pal/col_zonaN` and `gfx/pal_spr_zonaN`. Makefile: add N to the `foreach` of `GRAFICOS`.
3. `main.c`: `extern`s, `#define ZONA_X N`, branch in `cargarDatosZona`, music in `cambiarZona`, 4 entries in the `enemZona*` and `objZona*` tables (index `zona*4+n`), exits in `sal*` (and raise `NUM_SALIDAS`).

**New enemy**: art in the generator (32x32 frames in the zone sheet), `TIPO_X`, behaviour in `moverEnemigo`, drawing in `dibujar()`, health in `reiniciarEnemigo`.

**New object**: `OBJ_X`, visibility in `objetoActivo`, width in `anchoObjeto` (16 or 32), action with A in `usarObjeto`, with the sword in `tocarObjeto`, drawing in `dibujarObjetos`. 6 objects per zone (tables `objZona*`, index `zona*6+n`); `objFlag[n]` is per-visit state (switch lit, bramble cut). Story events: bits `EV_*` of `eventos` (u16): only 0x8000 is free; for more, add a second variable (and save it).

**Economy and equipment**: drops in `moverEnemigo` (EN_PUF → `enemPremio`), `recogerPremio`; material of each enemy type in `materialDe`, contact damage in `danioDe`. Shop items in `textoTienda/precioTienda/recetaTienda` (coins + 4 materials). Weapons/armors: bits in `armas`/`armaduras`, equipped `arma`/`armadura`; after changing them call `prepararEquipo()`. Sword damage = `arma+1` (spin +2); armor: -1 to hits of 2+, the shell armor +1 heart (`vidaTotal()`).

**Menus** (inside the text box, the game stops): `abrirMenu(MENU_*)`, `dibujarMenu`, `actualizarMenu`. Text with `escribirCaja`/`escribirNumero` (font of the dialogues; `letraTile` comes from `dialogos.h`). From a dialogue: actions `ACC_TIENDA`, `ACC_HOSTAL`.

**New boss**: `jefeTipo` + states (see the Guardian and `actualizarAnguila`), `prepararZona` sets it up if its `EV_JEFEn` isn't there, `golpearJefe` decides when it's vulnerable, `dibujarJefe` draws it, the music is loaded in `cambiarZona` (with the screen black).

**New song or effect**: in `generar_audio.js` (`cancion({...})` or `EFECTOS`), add the `.it` to the output list and to `AUDIOFILES` in the Makefile. The soundbank banks are registered on their own.

**New episode**: raise `ULTIMO_EPISODIO`, branch in `fijarInicio` and `empezarEpisodio` (also what you carry when starting directly: `EV_EPISODIOn`, coins, life) (start point, intro), dialogues by episode in `hablarConAldeano`, title card in `tarjetaEpisodio`, episode select in `pantallaTitulo`, `EV_EPISODIOn` to start directly, and a `pruebas/episodioN.lua` test that plays it through.

## Known pitfalls

- Don't use `oamSetEx` on sprites with X < 0: it clears the 9th bit and they show up on the right edge. Use `ponerSprite` / `ponerSpritePantalla` (`bitsAltos`).
- `spcLoad` pauses the game ~1 s: load music only with the screen black (`cambiarZona`, title).
- **The frame budget is tight** (tcc generates slow 65816 code). A room with many objects plus moving enemies made the loop skip frames, and then one-frame button presses get lost. What helped: `calcularSolidos` works out once per frame which objects are active/solid (`objActivo`, `objSolido`); object drawing is table-driven (`objTile/objPal/objGrande/objDX/objDY`) instead of a chain of ifs; enemies collide only with the map (`puedeIrEnemigo`); `ocultar` skips sprites already hidden; read arrays into a local before comparing many times. To profile, put Mesen exec callbacks on function addresses from `juego.sym` and read `emu.getState()['ppu.scanline']` (the logic must end before line 225).
- Sprites are written straight into `oamMemory` (`escribirOAM`, hide = y 224 in `ocultar`): never call oamSet/oamSetVisible in the game loop. The HUD sprites are only redrawn when they change (`dibujarHUD`, `hudFijo = 0` forces it). Profiling scripts with exact cycles: Mesen `emu.getState()['cpu.cycleCount']` in exec callbacks.
- Collision map values: 0 floor, 1 solid, 2 counter, 3 tree, 7 water (solid for walking; arrows fly over it, they only stop at 1 and 3) (the feet stop `MARGEN_ARBOL` px above a tree so they don't get into its treetop; `arbolDebajo`).
- Enemies: `enemigoPuede` = map collision + `chocaConOtro` (no piling up); each one aims at the hero plus `desvioX/Y[n]` and starts its cycle out of step (`reiniciarEnemigo`). Defeated enemies only come back when you enter the zone again.
- tcc miscompiled `a = x != 0 && f(n);` followed by `(!a || ...) ? 0 : g(n)`: write that kind of boolean logic with plain ifs.
- **CGRAM only accepts writes in VBlank** (or with the screen off), and VBlank is short: C loops there arrive too late and the colors are silently lost. Compute palettes outside (`prepararEquipo`) and only DMA at the very top of the loop (`subirEquipo`, before anything else).
- In the generators, coordinates have to be integers (`pon` already rounds); a fractional y shifts the pixel half a screen.
- `pruebas`: the addresses come from `juego.sym` (`DIR.var`); `USAR_PRELUDIO()` presses Start and closes the intro. Teleport the hero only on the first frame of each phase. Wait ~150 frames after a zone change (fade) and ~200 on the title before pressing. Keep the hero safe by writing `invulnerable = 59`. Look at the screen with `emu.getScreenBuffer()`, not just RAM. Return the results as the exit code (`emu.stop`); Lua io isn't allowed. `emu.reset()` works (SRAM survives: used to test CONTINUAR). CGRAM can be read with `emu.memType.snesCgRam`, SRAM with `snesSaveRam`.
- If a dialogue doesn't compile: the font only has the characters in `fuente.js` (accented capitals have no accent on screen; `«»` → `"`). Menu lines: at most 27 letters from column 3.
- Inside `node -e`, paths like `/tmp/x` aren't translated: use `$(cygpath -m /tmp/x)`. There's no Python.
- Commands with `$@`/`$$` inside a heredoc can trip Claude Code's safety check: use the editing tools or a script file.
