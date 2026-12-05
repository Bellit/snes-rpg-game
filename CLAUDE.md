# Crónicas de Brezal

SNES action RPG (a real ROM with PVSnesLib). Answer Daniel in Spanish (Castilian).

- **Before working**, load the project skill `brezal` (`.claude/skills/brezal/SKILL.md`): it has the code map, the recipes, the SNES limits and the known pitfalls.
- Story and plan by episode: `GUION.md`. Episodes 1 to 7 done; next: episode 8 (the climb of the Tower of Dawn and the final boss, the Custodio del Alba, in 3 phases).
- Compile: `node herramientas/generar_graficos.js && node herramientas/generar_audio.js`, then `C:/msys64/usr/bin/bash.exe -lc "export OS=Windows_NT PVSNESLIB_HOME=/d/snesdev/pvsneslib; cd /d/snesdev/juego && make"`.
- Tests (all of them must pass before committing): `powershell -ExecutionPolicy Bypass -File pruebas/ejecutar_pruebas.ps1`.
- Commit in Spanish and `git push` to github.com/Bellit/snes-rpg-game.
