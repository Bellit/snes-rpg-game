/*---------------------------------------------------------------------------------
    Test ROM: a small world with 3 zones (forest, village and cave).
    - D-pad: move (double tap: run). B: sword; hold B and release: spin attack.
    - A: talk to the villagers.
    - The camera follows the hero; each zone is 2x2 screens.
    - Leaving through a path or a cave mouth fades to black and changes zone.
    - Each moss beetle takes 3 hits. If one touches you, you lose half a heart.
    - Out of hearts: you start over at the beginning of the forest.
    - It starts with the title screen: Start or A to play.
---------------------------------------------------------------------------------*/
#include <snes.h>
#include "dialogos.h"
#include "efectos.h"
#include "sonido/soundbank.h"

// The soundbank takes up 2 ROM banks of 32 KB (it is registered from last to first)
extern char SOUNDBANK__0, SOUNDBANK__1;

extern char gfx_sprites, gfx_sprites_end;
extern char pal_sprites, pal_sprites_end;

extern char gfx_zona0, gfx_zona0_end, map_zona0, map_zona0_end, pal_zona0, pal_zona0_end, col_zona0;
extern char gfx_zona1, gfx_zona1_end, map_zona1, map_zona1_end, pal_zona1, pal_zona1_end, col_zona1;
extern char gfx_zona2, gfx_zona2_end, map_zona2, map_zona2_end, pal_zona2, pal_zona2_end, col_zona2;
extern char gfx_texto, gfx_texto_end, pal_texto, pal_texto_end, dialogos;
extern char gfx_titulo, gfx_titulo_end, map_titulo, map_titulo_end, pal_titulo, pal_titulo_end;

// ---------------------------------------------------------------- constants

// Zone size: 32 x 28 blocks of 16x16 px
#define BLOQUES_ANCHO 32
#define ANCHO_ZONA 512
#define ALTO_ZONA 448
#define PANTALLA_ANCHO 256
#define PANTALLA_ALTO 224

#define ZONA_BOSQUE 0
#define ZONA_ALDEA 1
#define ZONA_CUEVA 2

// Where you start (and come back to when you die)
#define INICIO_ZONA ZONA_BOSQUE
#define INICIO_X 248
#define INICIO_Y 336

// Direction the hero faces (row of frames in heroe.bmp)
#define DIR_ABAJO 0
#define DIR_ARRIBA 1
#define DIR_LADO 2

// Sprite sheet (see herramientas/generar_graficos.js).
// 32x32 frames: hero 0-11 (down, up, side x3 + attack x3) and beetle 12-13.
// 16x16 sprites: first tile of each one.
#define FOT_ATAQUE 9 // + direction (arm stretched out)
#define FOT_PREPARAR 24 // + direction (wind-up, arm raised)
#define FOT_TAJO 28 // + direction (trail of the swing, 32x32)
#define TILE_POLVO 396 // dust: big, small (+2)
#define TILE_BRILLO 428 // glint of the charge: big, small (+2)
#define FOT_ESCARABAJO 12
#define TILE_PUF 206
#define TILE_CORAZON 232 // full, half, empty (+2 each)

// Sprite palettes
#define PAL_HEROE 0
#define PAL_ENEMIGO 1
#define PAL_UI 2

// 32x32 characters are drawn shifted relative to their 16x16 collision box,
// so the feet line up with the bottom of the box
#define DESFASE_X 8
#define DESFASE_Y 14

// Sprite numbers in OAM (PVSnesLib uses the number * 4).
// Lower number = drawn on top.
#define SPR_CORAZON 0 // 3 hearts: 0, 4, 8
#define SPR_ESPADA_DELANTE 12 // sword in front of the hero (pointing down or sideways)
#define SPR_HEROE 16
#define SPR_ESPADA_DETRAS 20 // sword behind the hero (pointing up)
#define SPR_TAJO 24 // trail of the swing
#define SPR_ENEMIGO 28 // up to 4 enemies: 28, 32, 36, 40
#define SPR_POLVO 56 // 2 puffs of dust: 56, 60
#define SPR_BRILLO 64 // 2 glints of the charge: 64, 68
#define NUM_SPRITES 72 // first free slot

#define VELOCIDAD_ANIM 8
#define DURACION_ATAQUE 16 // normal attack: 4 wind-up + 8 swing + 4 follow-through
#define DURACION_GIRO 24 // spin attack: full turn, 3 frames per angle
#define CARGA_LISTA 40 // frames holding B for the charged attack
#define TOQUE_DOBLE 14 // max frames between two taps to run
#define VIDA_MAX 6 // 3 hearts, 2 points each
#define INVULNERABLE_HEROE 60
#define INVULNERABLE_ENEMIGO 20
#define EMPUJE_FRAMES 8

#define MAX_ENEMIGOS 4
#define VIDA_ENEMIGO 3
#define DISTANCIA_VISTA 80
#define REAPARICION 300 // frames until an enemy comes back

// Enemy states
#define EN_MUERTO 0
#define EN_VIVO 1
#define EN_PUF 2
#define EN_NINGUNO 3 // empty slot in this zone

const u8 cicloPasos[4] = {0, 1, 0, 2};

// Enemies in each zone (4 per zone, in pixels). x = 0 means "no enemy".
const s16 enemZonaX[12] = {
    96, 384, 128, 416, // forest
    0, 0, 0, 0,        // village (peaceful)
    128, 352, 80, 400, // cave
};
const s16 enemZonaY[12] = {
    96, 192, 352, 320,
    0, 0, 0, 0,
    80, 96, 288, 256,
};

// Exits: if the hero's feet step into the block rectangle (x1,y1)-(x2,y2)
// of zone 'salZona', they travel to zone 'salDestino' at position (salDestX, salDestY)
#define NUM_SALIDAS 4
const u8 salZona[NUM_SALIDAS] = {ZONA_BOSQUE, ZONA_BOSQUE, ZONA_ALDEA, ZONA_CUEVA};
const u8 salX1[NUM_SALIDAS] = {15, 26, 15, 15};
const u8 salY1[NUM_SALIDAS] = {0, 6, 27, 27};
const u8 salX2[NUM_SALIDAS] = {16, 26, 16, 16};
const u8 salY2[NUM_SALIDAS] = {0, 6, 27, 27};
const u8 salDestino[NUM_SALIDAS] = {ZONA_ALDEA, ZONA_CUEVA, ZONA_BOSQUE, ZONA_BOSQUE};
const s16 salDestX[NUM_SALIDAS] = {248, 248, 248, 416};
const s16 salDestY[NUM_SALIDAS] = {400, 400, 24, 112};

// ---------------------------------------------------------------- variables

u16 pad0, padAntes, padPulsado;
u16 semilla;
u8 i;

// World
u8 zona;
u8 *colZona; // collision map of the current zone (1 byte per block)
s16 camX, camY;

// Hero
s16 heroeX, heroeY;
u8 direccion, volteado, pasoIdx, contador, andando;
u8 vida, invulnerable, ataque;
u8 giro, carga, anguloEspada, inicioGiro, corriendo;
u16 teclaCarrera, ultimaTecla, toqueTiempo;
u8 polvoVida[2], polvoSig;
s16 polvoX[2], polvoY[2];
s16 empujeX, empujeY;
u8 empuje;

// Sword (when attacking)
s16 espadaX, espadaY;

// Enemies
s16 enemX[MAX_ENEMIGOS], enemY[MAX_ENEMIGOS];
s16 enemInicioX[MAX_ENEMIGOS], enemInicioY[MAX_ENEMIGOS];
u8 enemEstado[MAX_ENEMIGOS], enemVida[MAX_ENEMIGOS], enemInv[MAX_ENEMIGOS];
u8 enemDir[MAX_ENEMIGOS], enemEmpuje[MAX_ENEMIGOS], enemMira[MAX_ENEMIGOS];
s16 enemEmpX[MAX_ENEMIGOS], enemEmpY[MAX_ENEMIGOS];
u16 enemTiempo[MAX_ENEMIGOS];

// ---------------------------------------------------------------- helpers

// The sheet is 16 tiles wide: 32x32 frame k starts at
// tile (k / 4) * 64 + (k % 4) * 4
u16 tileDe(u16 k)
{
    return (k >> 2) * 64 + (k & 3) * 4;
}

u16 aleatorio(void)
{
    semilla ^= semilla << 7;
    semilla ^= semilla >> 9;
    semilla ^= semilla << 8;
    return semilla;
}

s16 absoluto(s16 v)
{
    return v < 0 ? -v : v;
}

// Is pixel (px, py) of the zone on a solid block or outside the zone?
u8 esSolido(s16 px, s16 py)
{
    if (px < 0 || py < 0 || px >= ANCHO_ZONA || py >= ALTO_ZONA)
        return 1;
    return colZona[(py >> 4) * BLOQUES_ANCHO + (px >> 4)];
}

// Check the "feet box" of a 16x16 character at position (x, y)
u8 puedeIr(s16 x, s16 y)
{
    if (esSolido(x + 4, y + 10))
        return 0;
    if (esSolido(x + 11, y + 10))
        return 0;
    if (esSolido(x + 4, y + 15))
        return 0;
    if (esSolido(x + 11, y + 15))
        return 0;
    return 1;
}

// Do two 16x16 boxes overlap, trimmed by 'margen' pixels per side?
u8 seTocan(s16 ax, s16 ay, s16 bx, s16 by, s16 margen)
{
    if (absoluto(ax - bx) >= 16 - margen * 2)
        return 0;
    if (absoluto(ay - by) >= 16 - margen * 2)
        return 0;
    return 1;
}

// The camera centers on the hero without going past the zone edges
void moverCamara(void)
{
    camX = heroeX + 8 - PANTALLA_ANCHO / 2;
    camY = heroeY + 8 - PANTALLA_ALTO / 2;
    if (camX < 0)
        camX = 0;
    if (camY < 0)
        camY = 0;
    if (camX > ANCHO_ZONA - PANTALLA_ANCHO)
        camX = ANCHO_ZONA - PANTALLA_ANCHO;
    if (camY > ALTO_ZONA - PANTALLA_ALTO)
        camY = ALTO_ZONA - PANTALLA_ALTO;
}

// ---------------------------------------------------------------- zones and enemies

// ---------------------------------------------------------------- sound
// SNESMOD: one song loaded in the sound chip + the effects (they're reloaded with every song).

u8 musicaActual;

void ponerMusica(u8 modulo)
{
    u8 n;
    if (modulo == musicaActual)
        return;
    spcStop();
    spcLoad(modulo);
    for (n = 0; n < NUM_EFECTOS; n++)
        spcLoadEffect(n);
    spcPlay(0);
    musicaActual = modulo;
}

// Plays a sound effect: pitch 4 = 16 kHz (the rate they were generated at), full volume and centered
void sfx(u8 n)
{
    spcEffect(4, n, 15 * 16 + 8);
}

void reiniciarEnemigo(u8 n)
{
    enemX[n] = enemInicioX[n];
    enemY[n] = enemInicioY[n];
    enemEstado[n] = EN_VIVO;
    enemVida[n] = VIDA_ENEMIGO;
    enemInv[n] = 0;
    enemEmpuje[n] = 0;
    enemTiempo[n] = 0;
}

void prepararEnemigos(void)
{
    u8 n, base;
    base = zona * MAX_ENEMIGOS;
    for (n = 0; n < MAX_ENEMIGOS; n++)
    {
        enemInicioX[n] = enemZonaX[base + n];
        enemInicioY[n] = enemZonaY[base + n];
        if (enemInicioX[n] == 0)
            enemEstado[n] = EN_NINGUNO;
        else
            reiniciarEnemigo(n);
    }
}

// Copy the zone's graphics, map and palette to VRAM (with the screen off)
void cargarDatosZona(void)
{
    if (zona == ZONA_BOSQUE)
    {
        bgInitTileSet(0, &gfx_zona0, &pal_zona0, 1, (&gfx_zona0_end - &gfx_zona0), (&pal_zona0_end - &pal_zona0), BG_16COLORS, 0x1000);
        bgInitMapSet(0, &map_zona0, (&map_zona0_end - &map_zona0), SC_64x64, 0x0000);
        colZona = (u8 *)&col_zona0;
    }
    else if (zona == ZONA_ALDEA)
    {
        bgInitTileSet(0, &gfx_zona1, &pal_zona1, 1, (&gfx_zona1_end - &gfx_zona1), (&pal_zona1_end - &pal_zona1), BG_16COLORS, 0x1000);
        bgInitMapSet(0, &map_zona1, (&map_zona1_end - &map_zona1), SC_64x64, 0x0000);
        colZona = (u8 *)&col_zona1;
    }
    else
    {
        bgInitTileSet(0, &gfx_zona2, &pal_zona2, 1, (&gfx_zona2_end - &gfx_zona2), (&pal_zona2_end - &pal_zona2), BG_16COLORS, 0x1000);
        bgInitMapSet(0, &map_zona2, (&map_zona2_end - &map_zona2), SC_64x64, 0x0000);
        colZona = (u8 *)&col_zona2;
    }
}

// ---------------------------------------------------------------- villagers

#define NUM_ALDEANOS 3
#define SPR_ALDEANO 44 // 44, 48, 52

// Position (collision box 16x16, like the hero), frame, palette and dialogue of each villager
const s16 aldX[NUM_ALDEANOS] = {192, 200, 304};
const s16 aldY[NUM_ALDEANOS] = {176, 112, 288};
const u8 aldFot[NUM_ALDEANOS] = {16, 18, 20};
const u8 aldPal[NUM_ALDEANOS] = {3, 4, 5};
const u8 aldDialogo[NUM_ALDEANOS] = {DIALOGO_ANCIANO, DIALOGO_MARTA, DIALOGO_PIP};

u16 reloj; // frame counter (for the villagers' breathing)

// Like puedeIr, but the hero can't walk through the villagers either
u8 puedeIrHeroe(s16 x, s16 y)
{
    u8 n;
    if (!puedeIr(x, y))
        return 0;
    if (zona != ZONA_ALDEA)
        return 1;
    for (n = 0; n < NUM_ALDEANOS; n++)
        if (seTocan(x, y, aldX[n], aldY[n], 3))
            return 0;
    return 1;
}

// Which villager is right in front of the hero? (255 = none)
u8 aldeanoDelante(void)
{
    u8 n;
    s16 px, py;
    if (zona != ZONA_ALDEA)
        return 255;
    px = heroeX + 8;
    py = heroeY + 10;
    if (direccion == DIR_ABAJO)
        py = heroeY + 24;
    else if (direccion == DIR_ARRIBA)
        py = heroeY - 6;
    else if (volteado)
        px = heroeX - 6;
    else
        px = heroeX + 22;
    for (n = 0; n < NUM_ALDEANOS; n++)
        if (px >= aldX[n] - 2 && px < aldX[n] + 18 && py >= aldY[n] - 4 && py < aldY[n] + 18)
            return n;
    return 255;
}

// ---------------------------------------------------------------- dialogue box (BG3)
// The box occupies rows 19-26 and columns 1-30 of the BG3 map. Its piece of the map
// is kept in RAM and copied to VRAM in the next VBlank whenever it changes.

#define TEXTO_MAPA 0x5800 // BG3 map in VRAM (the font goes at 0x5000)
#define CAJA_FILA 19
#define CAJA_FILAS 8
#define ENTRADA(tile, pal) ((tile) | ((pal) << 10) | 0x2000) // 0x2000 = in front of everything

u16 cajaMapa[CAJA_FILAS * 32];
u8 cajaSucia;
u8 dialogoActivo, dlgEspera, dlgCol, dlgFila, dlgTempo;
u8 *dlgTexto;

void cajaPoner(u8 x, u8 y, u16 v)
{
    cajaMapa[(y - CAJA_FILA) * 32 + x] = v;
    cajaSucia = 1;
}

void cajaLimpiarTexto(void)
{
    u8 x, y;
    for (y = CAJA_FILA + 1; y < CAJA_FILA + CAJA_FILAS - 1; y++)
        for (x = 2; x < 30; x++)
            cajaPoner(x, y, ENTRADA(TXT_RELLENO, 0));
}

void cajaDibujar(void)
{
    u8 x, y, ultima;
    ultima = CAJA_FILA + CAJA_FILAS - 1;
    for (y = CAJA_FILA; y <= ultima; y++)
        for (x = 1; x < 31; x++)
        {
            if (y == CAJA_FILA)
                cajaPoner(x, y, ENTRADA(x == 1 ? TXT_ESQUINASI : x == 30 ? TXT_ESQUINASD : TXT_ARRIBA, 0));
            else if (y == ultima)
                cajaPoner(x, y, ENTRADA(x == 1 ? TXT_ESQUINAII : x == 30 ? TXT_ESQUINAID : TXT_ABAJO, 0));
            else
                cajaPoner(x, y, ENTRADA(x == 1 ? TXT_IZQUIERDA : x == 30 ? TXT_DERECHA : TXT_RELLENO, 0));
        }
}

void cajaBorrar(void)
{
    u16 k;
    for (k = 0; k < CAJA_FILAS * 32; k++)
        cajaMapa[k] = 0;
    cajaSucia = 1;
}

// dialogos.bin: table of offsets (2 bytes per dialogue) followed by the texts.
// Codes: 0 = end, 1 = next line, 2 = new page; the rest are letters of the font.
void abrirDialogo(u8 id)
{
    u8 *base;
    u16 desp;
    base = (u8 *)&dialogos;
    desp = base[id * 2] | (base[id * 2 + 1] << 8);
    dlgTexto = base + desp;
    dialogoActivo = 1;
    dlgEspera = 0;
    dlgCol = 0;
    dlgFila = 0;
    dlgTempo = 0;
    cajaDibujar();
}

// Writes the text letter by letter. A: speeds up, turns the page and closes.
void actualizarDialogo(void)
{
    u8 c;
    dlgTempo++;
    if (dlgEspera)
    {
        // blinking arrow: "press A"
        cajaPoner(29, CAJA_FILA + CAJA_FILAS - 2, ENTRADA((dlgTempo & 16) ? TXT_RELLENO : TXT_FLECHA, 0));
        if (padPulsado & KEY_A)
        {
            sfx(SFX_PAGINA);
            if (dlgEspera == 2)
            {
                cajaBorrar();
                dialogoActivo = 0;
            }
            else
            {
                cajaLimpiarTexto();
                dlgEspera = 0;
                dlgCol = 0;
                dlgFila = 0;
            }
        }
        return;
    }
    // one letter every 2 frames (every frame while A is held)
    if (!(pad0 & KEY_A) && (dlgTempo & 1))
        return;
    c = *dlgTexto;
    dlgTexto++;
    if (c == 0)
    {
        dlgEspera = 2;
        dlgTempo = 0;
    }
    else if (c == 1)
    {
        dlgFila++;
        dlgCol = 0;
    }
    else if (c == 2)
    {
        dlgEspera = 1;
        dlgTempo = 0;
    }
    else
    {
        cajaPoner(2 + dlgCol, CAJA_FILA + 1 + dlgFila * 2, ENTRADA(c, 1));
        if (!(dlgCol & 1))
            sfx(SFX_TEXTO);
        dlgCol++;
    }
}

void dibujar(void);

// Fade to black, change zone and fade back in
void cambiarZona(u8 nueva, s16 x, s16 y)
{
    setFadeEffect(FADE_OUT);
    setScreenOff();

    zona = nueva;
    ponerMusica(zona == ZONA_BOSQUE ? MOD_BOSQUE : zona == ZONA_ALDEA ? MOD_ALDEA : MOD_CUEVA);
    heroeX = x;
    heroeY = y;
    ataque = 0;
    empuje = 0;
    cargarDatosZona();
    prepararEnemigos();
    moverCamara();
    bgSetScroll(0, camX, camY);
    dibujar();

    setBrightness(0);
    WaitForVBlank();
    setFadeEffect(FADE_IN);
}

// Did the hero's feet land on an exit of this zone?
void comprobarSalidas(void)
{
    u8 n;
    s16 bx, by;
    bx = (heroeX + 8) >> 4;
    by = (heroeY + 13) >> 4;
    for (n = 0; n < NUM_SALIDAS; n++)
    {
        if (salZona[n] != zona)
            continue;
        if (bx < salX1[n] || bx > salX2[n] || by < salY1[n] || by > salY2[n])
            continue;
        cambiarZona(salDestino[n], salDestX[n], salDestY[n]);
        return;
    }
}

void reiniciarPartida(void)
{
    direccion = DIR_ABAJO;
    volteado = 0;
    vida = VIDA_MAX;
    invulnerable = 0;
    cambiarZona(INICIO_ZONA, INICIO_X, INICIO_Y);
}

// ---------------------------------------------------------------- hero

void moverHeroe(void)
{
    u16 teclas;
    u8 paso, k;

    andando = 0;

    // Knockback after taking a hit: you can't control the hero
    if (empuje)
    {
        empuje--;
        if (puedeIrHeroe(heroeX + empujeX, heroeY))
            heroeX += empujeX;
        if (puedeIrHeroe(heroeX, heroeY + empujeY))
            heroeY += empujeY;
        return;
    }

    // Talk to the villager in front (A)
    if (padPulsado & KEY_A)
    {
        i = aldeanoDelante();
        if (i != 255)
        {
            abrirDialogo(aldDialogo[i]);
            return;
        }
    }

    // B: normal attack. Holding B afterwards charges it; releasing it when charged = spin attack.
    if ((padPulsado & KEY_B) && ataque == 0 && giro == 0)
    {
        ataque = DURACION_ATAQUE;
        carga = 0;
        corriendo = 0;
        sfx(SFX_ESPADA);
    }
    if (pad0 & KEY_B)
    {
        if (ataque == 0 && giro == 0 && carga < 255)
        {
            carga++;
            if (carga == CARGA_LISTA)
                sfx(SFX_CARGA);
        }
    }
    else
    {
        if (carga >= CARGA_LISTA && giro == 0)
        {
            giro = DURACION_GIRO;
            sfx(SFX_GIRO);
            inicioGiro = direccion == DIR_ABAJO ? 2 : direccion == DIR_ARRIBA ? 6 : volteado ? 4 : 0;
        }
        carga = 0;
    }

    // You can't walk while swinging the sword
    if (ataque || giro)
        return;

    // Double tap in a direction: run (as long as you keep holding it)
    teclas = padPulsado & (KEY_UP | KEY_DOWN | KEY_LEFT | KEY_RIGHT);
    if (teclas)
    {
        if (teclas == ultimaTecla && reloj - toqueTiempo < TOQUE_DOBLE && carga == 0)
        {
            corriendo = 1;
            teclaCarrera = teclas;
        }
        ultimaTecla = teclas;
        toqueTiempo = reloj;
    }
    if (corriendo && (!(pad0 & teclaCarrera) || carga))
        corriendo = 0;
    paso = corriendo ? 2 : 1;

    for (k = 0; k < paso; k++)
    {
        if (pad0 & KEY_UP)
        {
            direccion = DIR_ARRIBA;
            volteado = 0;
            andando = 1;
            if (puedeIrHeroe(heroeX, heroeY - 1))
                heroeY--;
        }
        if (pad0 & KEY_DOWN)
        {
            direccion = DIR_ABAJO;
            volteado = 0;
            andando = 1;
            if (puedeIrHeroe(heroeX, heroeY + 1))
                heroeY++;
        }
        if (pad0 & KEY_LEFT)
        {
            direccion = DIR_LADO;
            volteado = 1;
            andando = 1;
            if (puedeIrHeroe(heroeX - 1, heroeY))
                heroeX--;
        }
        if (pad0 & KEY_RIGHT)
        {
            direccion = DIR_LADO;
            volteado = 0;
            andando = 1;
            if (puedeIrHeroe(heroeX + 1, heroeY))
                heroeX++;
        }
    }

    // Dust at the feet while running
    if (corriendo && andando && (reloj & 7) == 0)
    {
        polvoX[polvoSig] = heroeX;
        polvoY[polvoSig] = heroeY + 2;
        polvoVida[polvoSig] = 16;
        polvoSig ^= 1;
    }
}

// ---------------------------------------------------------------- sword
// 8 angles: 0 right, 1 down-right, 2 down, 3 down-left, 4 left, 5 up-left, 6 up, 7 up-right.
// Tile of the sword at each angle and its position relative to the center of the hero.
const u16 tileEspada[8] = {328, 330, 360, 362, 332, 334, 364, 366};
const s8 angX[8] = {14, 10, 0, -10, -14, -10, 0, 10};
const s8 angY[8] = {0, 10, 14, 10, 0, -10, -14, -10};
// Swing of the normal attack: 3 angles for each direction (down, up, right, left)
const u8 barrido[12] = {1, 2, 3, 7, 6, 5, 7, 0, 1, 5, 4, 3};

void aplicarGolpe(u8 n, u8 danio, s16 kx, s16 ky)
{
    if (enemVida[n] <= danio)
    {
        enemVida[n] = 0;
        enemEstado[n] = EN_PUF;
        enemTiempo[n] = 0;
        sfx(SFX_MUERE);
        return;
    }
    sfx(SFX_GOLPE);
    enemVida[n] -= danio;
    enemInv[n] = INVULNERABLE_ENEMIGO;
    enemEmpuje[n] = EMPUJE_FRAMES;
    enemEmpX[n] = kx;
    enemEmpY[n] = ky;
}

// Knockback away from the hero (on the dominant axis)
void golpearDesdeHeroe(u8 n, u8 danio, s16 fuerza)
{
    s16 dx, dy;
    dx = enemX[n] - heroeX;
    dy = enemY[n] - heroeY;
    if (absoluto(dx) > absoluto(dy))
        aplicarGolpe(n, danio, dx > 0 ? fuerza : -fuerza, 0);
    else
        aplicarGolpe(n, danio, 0, dy > 0 ? fuerza : -fuerza);
}

// The tip of the sword (a 16x16 box) hits the enemies it touches
void golpearConEspada(u8 danio)
{
    u8 n;
    espadaX = heroeX + angX[anguloEspada];
    espadaY = heroeY + angY[anguloEspada];
    for (n = 0; n < MAX_ENEMIGOS; n++)
        if (enemEstado[n] == EN_VIVO && !enemInv[n] && seTocan(espadaX, espadaY, enemX[n], enemY[n], 1))
            golpearDesdeHeroe(n, danio, 3);
}

// Spin attack: hits every enemy around the hero
void golpearAlrededor(u8 danio)
{
    u8 n;
    for (n = 0; n < MAX_ENEMIGOS; n++)
        if (enemEstado[n] == EN_VIVO && !enemInv[n] && absoluto(enemX[n] - heroeX) < 30 && absoluto(enemY[n] - heroeY) < 30)
            golpearDesdeHeroe(n, danio, 4);
}

// Advances the normal attack or the spin attack by one frame
void actualizarAtaque(void)
{
    u8 t, base, a;
    anguloEspada = 255;
    if (ataque)
    {
        t = DURACION_ATAQUE - ataque;
        base = direccion == DIR_ABAJO ? 0 : direccion == DIR_ARRIBA ? 3 : volteado ? 9 : 6;
        if (t < 4)
            anguloEspada = (barrido[base] * 2 - barrido[base + 1]) & 7; // wind-up: sword back
        else if (t < 7)
            anguloEspada = barrido[base];
        else if (t < 10)
            anguloEspada = barrido[base + 1];
        else
            anguloEspada = barrido[base + 2];
        if (t >= 4 && t < 12)
            golpearConEspada(1);
        ataque--;
    }
    else if (giro)
    {
        t = DURACION_GIRO - giro;
        a = (inicioGiro + t / 3) & 7;
        anguloEspada = a;
        // the hero turns along with the sword
        if (a == 0 || a == 4)
        {
            direccion = DIR_LADO;
            volteado = a == 4;
        }
        else if (a < 4)
        {
            direccion = DIR_ABAJO;
            volteado = 0;
        }
        else
        {
            direccion = DIR_ARRIBA;
            volteado = 0;
        }
        golpearAlrededor(2);
        giro--;
    }
}

// ---------------------------------------------------------------- enemies

void moverEnemigo(u8 n)
{
    s16 dx, dy, mx, my;

    if (enemEstado[n] == EN_NINGUNO)
        return;
    if (enemEstado[n] == EN_MUERTO)
    {
        enemTiempo[n]++;
        if (enemTiempo[n] >= REAPARICION)
            reiniciarEnemigo(n);
        return;
    }
    if (enemEstado[n] == EN_PUF)
    {
        enemTiempo[n]++;
        if (enemTiempo[n] >= 16)
        {
            enemEstado[n] = EN_MUERTO;
            enemTiempo[n] = 0;
        }
        return;
    }

    enemTiempo[n]++;
    if (enemInv[n])
        enemInv[n]--;

    // Knocked back by a sword hit
    if (enemEmpuje[n])
    {
        enemEmpuje[n]--;
        if (puedeIr(enemX[n] + enemEmpX[n], enemY[n]))
            enemX[n] += enemEmpX[n];
        if (puedeIr(enemX[n], enemY[n] + enemEmpY[n]))
            enemY[n] += enemEmpY[n];
        return;
    }

    // Moves every other frame (slower than the hero)
    if (enemTiempo[n] & 1)
        return;

    mx = 0;
    my = 0;
    dx = heroeX - enemX[n];
    dy = heroeY - enemY[n];

    if (absoluto(dx) + absoluto(dy) < DISTANCIA_VISTA)
    {
        // Chase the hero
        if (dx > 0)
            mx = 1;
        else if (dx < 0)
            mx = -1;
        if (dy > 0)
            my = 1;
        else if (dy < 0)
            my = -1;
    }
    else
    {
        // Wander: change direction every so often
        if ((enemTiempo[n] & 63) == 0)
            enemDir[n] = aleatorio() & 7;
        if (enemDir[n] == 0)
            mx = 1;
        else if (enemDir[n] == 1)
            mx = -1;
        else if (enemDir[n] == 2)
            my = 1;
        else if (enemDir[n] == 3)
            my = -1;
        // 4..7: stays still
    }

    // The beetle is drawn looking left: flip it when it walks right
    if (mx > 0)
        enemMira[n] = 1;
    else if (mx < 0)
        enemMira[n] = 0;

    if (mx && puedeIr(enemX[n] + mx, enemY[n]))
        enemX[n] += mx;
    if (my && puedeIr(enemX[n], enemY[n] + my))
        enemY[n] += my;
}

// An enemy touches the hero: lose half a heart and get knocked back
void comprobarDanio(void)
{
    s16 dx, dy;

    if (invulnerable)
    {
        invulnerable--;
        return;
    }
    for (i = 0; i < MAX_ENEMIGOS; i++)
    {
        if (enemEstado[i] != EN_VIVO)
            continue;
        if (!seTocan(heroeX, heroeY, enemX[i], enemY[i], 3))
            continue;

        if (vida)
            vida--;
        sfx(SFX_DANO);
        invulnerable = INVULNERABLE_HEROE;
        ataque = 0;
        giro = 0;
        carga = 0;
        corriendo = 0;
        empuje = EMPUJE_FRAMES;
        empujeX = 0;
        empujeY = 0;
        dx = heroeX - enemX[i];
        dy = heroeY - enemY[i];
        if (absoluto(dx) > absoluto(dy))
            empujeX = dx > 0 ? 2 : -2;
        else
            empujeY = dy > 0 ? 2 : -2;
        return;
    }
}

// ---------------------------------------------------------------- drawing

// High bits of a sprite in the OAM table: 9th bit of X (needed for a negative X,
// partly off the left edge) and size. oamSetEx would clear that 9th bit and
// the sprite would show up on the right edge of the screen.
void bitsAltos(u8 id, u8 x9, u8 grande)
{
    u16 k;
    u8 desp;
    k = 512 + (id >> 4);
    desp = (id >> 1) & 6;
    oamMemory[k] = (oamMemory[k] & ~(3 << desp)) | ((x9 | (grande << 1)) << desp);
}

// Place a sprite at a world position (already on its screen corner);
// hide it if it's off screen. grande: 1 = 32x32, 0 = 16x16
void ponerSprite(u8 id, s16 x, s16 y, u8 volteo, u16 tile, u8 paleta, u8 grande)
{
    s16 sx, sy;
    sx = x - camX;
    sy = y - camY;
    if (sx <= -32 || sx >= PANTALLA_ANCHO || sy <= -32 || sy >= PANTALLA_ALTO)
    {
        oamSetVisible(id, OBJ_HIDE);
        return;
    }
    oamSet(id, sx, sy, 3, volteo, 0, tile, paleta);
    bitsAltos(id, sx < 0, grande);
}

void dibujar(void)
{
    u16 f;
    u8 n, id;

    // Hero: blinks while invulnerable
    if (invulnerable && (invulnerable & 4))
        oamSetVisible(SPR_HEROE, OBJ_HIDE);
    else
    {
        if (giro)
            f = FOT_ATAQUE + direccion;
        else if (ataque)
            f = (DURACION_ATAQUE - ataque < 4 ? FOT_PREPARAR : FOT_ATAQUE) + direccion;
        else
            f = direccion * 3 + cicloPasos[pasoIdx];
        ponerSprite(SPR_HEROE, heroeX - DESFASE_X, heroeY - DESFASE_Y, volteado, tileDe(f), PAL_HEROE, OBJ_LARGE);
    }

    // Sword: in front of the hero or behind it (when it points up)
    oamSetVisible(SPR_ESPADA_DELANTE, OBJ_HIDE);
    oamSetVisible(SPR_ESPADA_DETRAS, OBJ_HIDE);
    if (anguloEspada != 255)
        ponerSprite(anguloEspada >= 5 ? SPR_ESPADA_DETRAS : SPR_ESPADA_DELANTE,
                    heroeX + angX[anguloEspada], heroeY + angY[anguloEspada] - 6, 0, tileEspada[anguloEspada], PAL_HEROE, OBJ_SMALL);

    // Trail of the swing (normal attack) or of the spin (when passing through the 4 main directions)
    f = 255;
    if (ataque && DURACION_ATAQUE - ataque >= 4 && DURACION_ATAQUE - ataque < 10)
        f = direccion;
    else if (giro && !(anguloEspada & 1))
        f = direccion;
    if (f != 255)
    {
        n = (f == DIR_LADO) ? (volteado ? 4 : 0) : (f == DIR_ABAJO ? 2 : 6);
        ponerSprite(SPR_TAJO, heroeX + 8 + angX[n] - 16, heroeY + 2 + angY[n] - 16, f == DIR_LADO && volteado,
                    tileDe(FOT_TAJO + f), PAL_UI, OBJ_LARGE);
    }
    else
        oamSetVisible(SPR_TAJO, OBJ_HIDE);

    // Dust from running
    for (n = 0; n < 2; n++)
    {
        id = SPR_POLVO + n * 4;
        if (polvoVida[n])
        {
            polvoVida[n]--;
            ponerSprite(id, polvoX[n], polvoY[n] - (16 - polvoVida[n]) / 4, 0, TILE_POLVO + (polvoVida[n] < 8 ? 2 : 0), PAL_UI, OBJ_SMALL);
        }
        else
            oamSetVisible(id, OBJ_HIDE);
    }

    // Charge: a glint at the hand while charging; two glints spinning when it's ready
    for (n = 0; n < 2; n++)
    {
        id = SPR_BRILLO + n * 4;
        if (carga >= CARGA_LISTA)
        {
            f = ((reloj >> 2) + n * 4) & 7;
            ponerSprite(id, heroeX + angX[f], heroeY + angY[f] - 6, 0, TILE_BRILLO + ((reloj & 8) ? 2 : 0), PAL_UI, OBJ_SMALL);
        }
        else if (carga > 12 && n == 0 && (reloj & 4))
            ponerSprite(id, heroeX + 8 + (volteado ? -10 : 6), heroeY - 2, 0, TILE_BRILLO + 2, PAL_UI, OBJ_SMALL);
        else
            oamSetVisible(id, OBJ_HIDE);
    }

    // Enemies
    for (n = 0; n < MAX_ENEMIGOS; n++)
    {
        id = SPR_ENEMIGO + n * 4;
        if (enemEstado[n] == EN_MUERTO || enemEstado[n] == EN_NINGUNO || (enemInv[n] & 2))
        {
            oamSetVisible(id, OBJ_HIDE);
            continue;
        }
        if (enemEstado[n] == EN_PUF)
            ponerSprite(id, enemX[n], enemY[n], 0, TILE_PUF, PAL_UI, OBJ_SMALL);
        else
            ponerSprite(id, enemX[n] - DESFASE_X, enemY[n] - DESFASE_Y, enemMira[n],
                        tileDe(FOT_ESCARABAJO + ((enemTiempo[n] >> 3) & 1)), PAL_ENEMIGO, OBJ_LARGE);
    }

    // Villagers (only in the village); they breathe at different rhythms
    for (n = 0; n < NUM_ALDEANOS; n++)
    {
        id = SPR_ALDEANO + n * 4;
        if (zona != ZONA_ALDEA)
            oamSetVisible(id, OBJ_HIDE);
        else
            ponerSprite(id, aldX[n] - DESFASE_X, aldY[n] - DESFASE_Y, 0,
                        tileDe(aldFot[n] + (((reloj + n * 23) >> 5) & 1)), aldPal[n], OBJ_LARGE);
    }

    // Hearts (fixed on screen): 2 health points each
    for (n = 0; n < 3; n++)
    {
        if (vida >= n * 2 + 2)
            f = TILE_CORAZON;
        else if (vida == n * 2 + 1)
            f = TILE_CORAZON + 2;
        else
            f = TILE_CORAZON + 4;
        oamSet(SPR_CORAZON + n * 4, 6 + n * 15, 4, 3, 0, 0, f, PAL_UI);
    }
}

// ---------------------------------------------------------------- title screen

#define TILE_LUCIERNAGA 238
#define NUM_LUCES 6
#define SPR_LUZ 28 // uses the enemy and villager slots (they're not on screen here)

s16 luzX[NUM_LUCES], luzY[NUM_LUCES];
const char textoStart[] = "PULSA START";

// Writes (or erases) "PULSA START" in gold letters with no background, on the text layer
void textoTitulo(u8 visible)
{
    u8 k, c;
    for (k = 0; k < 11; k++)
    {
        c = textoStart[k];
        if (visible && c != ' ')
            cajaPoner(10 + k, 23, ENTRADA(TXT_TRANSPARENTES + (c - 'A'), 2));
        else
            cajaPoner(10 + k, 23, 0);
    }
}

// Fireflies: they float slowly upwards, swaying and twinkling
void moverLuces(u16 t)
{
    u8 n, id;
    u16 v;
    s16 x;
    for (n = 0; n < NUM_LUCES; n++)
    {
        id = SPR_LUZ + n * 4;
        if (((t + n) & 3) == 0)
            luzY[n]--;
        if (luzY[n] < 70)
            luzY[n] = 210;
        v = (t >> 2) + n * 13;
        x = luzX[n] + ((v & 16) ? 15 - (v & 15) : (v & 15)) - 8;
        if (((t + n * 11) & 63) < 10)
            oamSetVisible(id, OBJ_HIDE);
        else
        {
            oamSet(id, x, luzY[n], 3, 0, 0, TILE_LUCIERNAGA, PAL_UI);
            oamSetEx(id, OBJ_SMALL, OBJ_SHOW);
        }
    }
}

// Title: sunset illustration, gold logo and "PULSA START" blinking.
// Returns when Start or A is pressed, with the screen already black.
void pantallaTitulo(void)
{
    u8 n;
    u16 t;

    setScreenOff();
    ponerMusica(MOD_TITULO);
    bgInitTileSet(0, &gfx_titulo, &pal_titulo, 1, (&gfx_titulo_end - &gfx_titulo), (&pal_titulo_end - &pal_titulo), BG_16COLORS, 0x1000);
    bgInitMapSet(0, &map_titulo, (&map_titulo_end - &map_titulo), SC_64x64, 0x0000);
    bgSetScroll(0, 0, 0);
    for (n = 0; n < NUM_SPRITES; n += 4)
        oamSetVisible(n, OBJ_HIDE);
    for (n = 0; n < NUM_LUCES; n++)
    {
        luzX[n] = 24 + n * 40;
        luzY[n] = 120 + (n * 37) % 90;
    }
    cajaBorrar();
    textoTitulo(1);
    dmaCopyVram((u8 *)cajaMapa, TEXTO_MAPA + CAJA_FILA * 32, CAJA_FILAS * 32 * 2);
    cajaSucia = 0;
    moverLuces(0);

    setBrightness(0);
    WaitForVBlank();
    setFadeEffect(FADE_IN);

    t = 0;
    while (1)
    {
        if (cajaSucia)
        {
            dmaCopyVram((u8 *)cajaMapa, TEXTO_MAPA + CAJA_FILA * 32, CAJA_FILAS * 32 * 2);
            cajaSucia = 0;
        }
        pad0 = padsCurrent(0);
        padPulsado = pad0 & ~padAntes;
        padAntes = pad0;
        t++;
        if ((t & 31) == 0)
            textoTitulo((t & 32) == 0);
        moverLuces(t);
        spcProcess();
        if (padPulsado & (KEY_START | KEY_A))
            break;
        WaitForVBlank();
    }

    // start sound (we let it play for a moment), fade to black and erase the title text
    sfx(SFX_INICIO);
    for (n = 0; n < 20; n++)
    {
        spcProcess();
        WaitForVBlank();
    }
    setFadeEffect(FADE_OUT);
    setScreenOff();
    cajaBorrar();
    dmaCopyVram((u8 *)cajaMapa, TEXTO_MAPA + CAJA_FILA * 32, CAJA_FILAS * 32 * 2);
    cajaSucia = 0;
    padAntes = pad0; // so the A that started the game doesn't count as "talk"
}

// ---------------------------------------------------------------- main

int main(void)
{
    // VRAM: zone map 0x0000, zone tiles 0x1000, font 0x5000, text map 0x5800, sprites 0x6000
    dmaClearVram();

    // Sound: start the SPC700 driver and say where the soundbank is
    spcBoot();
    spcSetBank(&SOUNDBANK__1);
    spcSetBank(&SOUNDBANK__0);
    musicaActual = 255;

    // Text layer (BG3): 4-color font and frame, palettes at colors 0-7
    bgInitTileSet(2, &gfx_texto, &pal_texto, 0, (&gfx_texto_end - &gfx_texto), (&pal_texto_end - &pal_texto), BG_4COLORS, 0x5000);
    bgSetMapPtr(2, TEXTO_MAPA, SC_32x32);

    // Sprites: 16x16 small, 32x32 large, 6 palettes
    oamInitGfxSet(&gfx_sprites, (&gfx_sprites_end - &gfx_sprites), &pal_sprites, (&pal_sprites_end - &pal_sprites), 0, 0x6000, OBJ_SIZE16_L32);

    for (i = 0; i < NUM_SPRITES; i += 4)
    {
        oamSet(i, 0, 0, 3, 0, 0, 0, 0);
        oamSetEx(i, OBJ_SMALL, OBJ_HIDE);
    }
    for (i = SPR_CORAZON; i < SPR_CORAZON + 12; i += 4)
        oamSetVisible(i, OBJ_SHOW);

    setMode(BG_MODE1, BG3_MODE1_PRIORITY_HIGH);
    bgSetDisable(1);

    semilla = 0xACE1;
    pantallaTitulo();
    reiniciarPartida();

    while (1)
    {
        // Right after VBlank: move the background to where the camera is
        bgSetScroll(0, camX, camY);
        if (cajaSucia)
        {
            dmaCopyVram((u8 *)cajaMapa, TEXTO_MAPA + CAJA_FILA * 32, CAJA_FILAS * 32 * 2);
            cajaSucia = 0;
        }
        reloj++;

        pad0 = padsCurrent(0);
        padPulsado = pad0 & ~padAntes;
        padAntes = pad0;
        aleatorio();
        spcProcess();

        // While someone is talking the game stops
        if (dialogoActivo)
        {
            actualizarDialogo();
            dibujar();
            WaitForVBlank();
            continue;
        }

        moverHeroe();

        actualizarAtaque();

        for (i = 0; i < MAX_ENEMIGOS; i++)
            moverEnemigo(i);

        comprobarDanio();

        // Walking animation
        if (andando)
        {
            contador++;
            if (contador >= (corriendo ? VELOCIDAD_ANIM / 2 : VELOCIDAD_ANIM))
            {
                contador = 0;
                pasoIdx = (pasoIdx + 1) & 3;
            }
        }
        else
        {
            contador = 0;
            pasoIdx = 0;
        }

        moverCamara();
        dibujar();

        if (vida == 0)
            reiniciarPartida();
        else
            comprobarSalidas();

        WaitForVBlank();
    }
    return 0;
}
