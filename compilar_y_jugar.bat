@echo off
rem Genera graficos, compila la ROM y la abre en Mesen.
rem Herramientas en D:\snesdev (PVSnesLib + Mesen) y C:\msys64 (make).

setlocal
set PROYECTO=%~dp0
set ENLACE=D:\snesdev\juego

rem La ruta del proyecto tiene espacios: compilamos a traves de un enlace sin espacios
if not exist "%ENLACE%" mklink /J "%ENLACE%" "%PROYECTO:~0,-1%" >nul

echo === Generando graficos ===
node "%PROYECTO%herramientas\generar_graficos.js" || goto error

echo === Generando musica y efectos ===
node "%PROYECTO%herramientas\generar_audio.js" || goto error

echo === Compilando ===
C:\msys64\usr\bin\bash.exe -lc "export PVSNESLIB_HOME=/d/snesdev/pvsneslib; cd /d/snesdev/juego && make" || goto error

echo === Abriendo Mesen ===
start "" "D:\snesdev\mesen\Mesen.exe" "%PROYECTO%juego.sfc"
exit /b 0

:error
echo.
echo *** Algo ha fallado. Revisa los mensajes de arriba. ***
pause
exit /b 1
