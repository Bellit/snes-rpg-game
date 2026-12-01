# Crónicas de Brezal

RPG de acción original para **Super Nintendo**, programado como una ROM real (`.sfc`) que funciona en emuladores y en una consola con cartucho flash. Inspirado en el estilo de los RPG de acción de 16 bits de finales de los 90.

La historia y el plan por episodios están en [GUION.md](GUION.md).

## Estado actual

- Pantalla de título con ilustración, logotipo y música.
- Tres zonas con scroll: el **bosque de musgo**, la **aldea de Brezal** y la **cueva de cristal**, con transiciones de fundido.
- Héroe de 32×32 que anda, **corre** (doble toque) y ataca con la espada: ataque normal en tres fases y **ataque giratorio cargado**.
- Enemigos (escarabajos de musgo) con persecución, retroceso y reaparición.
- Aldeanos con **diálogos** letra a letra (con tildes y ñ).
- **Música** (4 temas) y **efectos de sonido** en el chip SPC700.

## Controles

| Botón | Acción |
|---|---|
| Cruceta | Andar (doble toque y mantener: correr) |
| B | Espada (mantener y soltar: ataque giratorio) |
| A | Hablar / pasar el texto |
| Start | Empezar en el título |

## Cómo compilar

Necesitas (en Windows):

- [PVSnesLib](https://github.com/alekmaul/pvsneslib) 4.8 en `D:\snesdev\pvsneslib`
- [MSYS2](https://www.msys2.org/) en `C:\msys64` con `make` (`pacman -S make`)
- [Node.js](https://nodejs.org/) (genera los gráficos y el audio)
- [Mesen](https://www.mesen.ca/) 2 en `D:\snesdev\mesen` (para jugar y para las pruebas)

Después basta con hacer doble clic en `compilar_y_jugar.bat`: genera los gráficos y el audio, compila la ROM (`juego.sfc`) y la abre en Mesen.

> La ruta del proyecto puede tener espacios: el `.bat` compila a través de un enlace en `D:\snesdev\juego`.

## Estructura

| Carpeta / archivo | Contenido |
|---|---|
| `src/main.c` | Todo el código del juego (C para el 65816 con PVSnesLib) |
| `data.asm` | Incluye en la ROM los gráficos, textos y datos |
| `herramientas/` | Generadores en Node.js: arte (`arte_bosque.js`, `zona_*.js`, `aldeanos.js`, `titulo.js`), conversor a formato SNES (`snes.js`), fuente y textos (`fuente.js`), audio (`generar_audio.js`, `it.js`) |
| `textos/dialogos.txt` | Diálogos del juego, editables |
| `pruebas/` | Pruebas automáticas que juegan la ROM en Mesen |
| `graficos/maqueta_*.png` | Maqueta de referencia del estilo visual |

Los gráficos y el audio no se dibujan a mano: se generan con código, así que para cambiar un personaje, un mapa o una melodía se edita su generador.

## Pruebas

```powershell
powershell -ExecutionPolicy Bypass -File pruebas\ejecutar_pruebas.ps1
```

Ejecuta la ROM en Mesen sin ventana y comprueba el título, las zonas, los diálogos, el combate, el sonido y que los sprites se vean en pantalla.
