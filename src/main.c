/*---------------------------------------------------------------------------------
    Crónicas de Brezal - Episode 1: Awakening in the moss
    (the story is in GUION.md)

    - Title screen: Start or A to play.
    - D-pad: move (double tap: run). B: sword; hold B and release: spin attack.
    - A: talk, open chests and doors, pick up the Light.
    - Zones: forest (start), village of Brezal, crystal cave (dungeon with a key, door
      and chests) and the sanctuary of the Amber Light (the Quartz Guardian boss).
    - Out of hearts: you start over at the beginning of the forest (what you got is kept).
    - Talking to Tobías with the Amber Light ends the episode.
---------------------------------------------------------------------------------*/
#include <snes.h>
#include "dialogos.h"
#include "efectos.h"
#include "sonido/soundbank.h"

// The soundbank takes up 2 ROM banks of 32 KB (it is registered from last to first)
extern char SOUNDBANK__0, SOUNDBANK__1;

extern char gfx_spr_comun, gfx_spr_comun_end, pal_spr_comun, pal_spr_comun_end;
extern char gfx_spr_zona0, gfx_spr_zona0_end, pal_spr_zona0;
extern char gfx_spr_zona1, gfx_spr_zona1_end, pal_spr_zona1;
extern char gfx_spr_zona2, gfx_spr_zona2_end, pal_spr_zona2;
extern char gfx_spr_zona3, gfx_spr_zona3_end, pal_spr_zona3;

extern char gfx_zona0, gfx_zona0_end, map_zona0, map_zona0_end, pal_zona0, pal_zona0_end, col_zona0;
extern char gfx_zona1, gfx_zona1_end, map_zona1, map_zona1_end, pal_zona1, pal_zona1_end, col_zona1;
extern char gfx_zona2, gfx_zona2_end, map_zona2, map_zona2_end, pal_zona2, pal_zona2_end, col_zona2;
extern char gfx_zona3, gfx_zona3_end, map_zona3, map_zona3_end, pal_zona3, pal_zona3_end, col_zona3;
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
#define ZONA_SANTUARIO 3

// Where you start (and come back to when you die)
#define INICIO_ZONA ZONA_BOSQUE
#define INICIO_X 248
#define INICIO_Y 336

// Direction the hero faces
#define DIR_ABAJO 0
#define DIR_ARRIBA 1
#define DIR_LADO 2

// ---- sprites (see herramientas/generar_graficos.js)
// Common sheet (tiles 0-383): 32x32 frames and 16x16 tiles
#define FOT_ATAQUE 9 // + direction (arm stretched out)
#define FOT_PREPARAR 12 // + direction (wind-up)
#define FOT_TAJO 16 // + direction (trail of the swing)
#define TILE_PUF 204
#define TILE_CORAZON_LLENO 206
#define TILE_CORAZON_MEDIO 236
#define TILE_CORAZON_VACIO 238
#define TILE_POLVO 268 // big, small (+2)
#define TILE_BRILLO 300 // big, small (+2)
#define TILE_LUCIERNAGA 328
#define TILE_LLAVE 330
#define TILE_CORAZONCITO 360
#define TILE_CRISTAL 362
// Per-zone sheet (frames 24-31, tile 384 onwards), loaded when entering each zone
#define VRAM_SPRITES_ZONA 0x7800 // 0x6000 + 384 tiles * 16 words
#define FOT_ESCARABAJO_BOSQUE 24
#define FOT_ANCIANO 24
#define FOT_MARTA 26
#define FOT_PIP_ALDEA 28
#define FOT_MURCIELAGO 24
#define FOT_COFRE 26 // closed, open (+1)
#define FOT_PUERTA 28
#define FOT_ESCARABAJO_CUEVA 30
#define FOT_JEFE_AI 24 // top left; top right = +1
#define FOT_JEFE_BI 28 // bottom closed; open = 30
#define FOT_PIP_SANTUARIO 26
#define TILE_ESQUIRLA 396 // 2 frames (+2)

// Sprite palettes: 0 hero, 2 UI and 5 Pip are common; 1, 3 and 4 change in each zone
#define PAL_HEROE 0
#define PAL_ZONA1 1
#define PAL_UI 2
#define PAL_ZONA3 3
#define PAL_ZONA4 4
#define PAL_PIP 5

// 32x32 characters are drawn shifted relative to their 16x16 collision box
#define DESFASE_X 8
#define DESFASE_Y 14

// Sprite numbers in OAM (* 4). Lower number = drawn on top.
#define SPR_CORAZON 0 // up to 5 hearts: 0..16
#define SPR_LLAVE 20
#define SPR_ESPADA_DELANTE 24
#define SPR_HEROE 28
#define SPR_ESPADA_DETRAS 32
#define SPR_TAJO 36
#define SPR_ENEMIGO 40 // 4: 40..52
#define SPR_ALDEANO 56 // 3: 56..64
#define SPR_OBJETO 68 // 4: 68..80
#define SPR_JEFE 84 // 4 pieces: 84..96
#define SPR_ESQUIRLA 100 // 6: 100..120
#define SPR_POLVO 124 // 2: 124, 128
#define SPR_BRILLO 132 // 2: 132, 136
#define NUM_SPRITES 140
#define SPR_LUZ 40 // fireflies on the title (they use the enemy and villager slots)

// ---- hero and combat
#define VELOCIDAD_ANIM 8
#define DURACION_ATAQUE 16 // normal attack: 4 wind-up + 8 swing + 4 follow-through
#define DURACION_GIRO 24 // spin attack: full turn, 3 frames per angle
#define CARGA_LISTA 40 // frames holding B for the charged attack
#define TOQUE_DOBLE 14 // max frames between two taps to run
#define VIDA_INICIAL 6 // 3 hearts, 2 points each
#define VIDA_TOPE 10 // 5 hearts at most
#define INVULNERABLE_HEROE 60
#define INVULNERABLE_ENEMIGO 20
#define EMPUJE_FRAMES 8

// ---- enemies
#define MAX_ENEMIGOS 4
#define DISTANCIA_VISTA 80
#define REAPARICION 300 // frames until an enemy comes back
#define DURACION_PREMIO 420 // frames a heart left by an enemy lasts

#define TIPO_ESCARABAJO 0
#define TIPO_MURCIELAGO 1

#define EN_MUERTO 0
#define EN_VIVO 1
#define EN_PUF 2
#define EN_NINGUNO 3 // empty slot in this zone
#define EN_PREMIO 4 // leaves a little heart

// ---- events of the story (bits of 'eventos')
#define EV_COFRE_LLAVE 0x0001
#define EV_COFRE_CORAZON 0x0002
#define EV_PUERTA 0x0004
#define EV_JEFE 0x0008 // Quartz Guardian defeated
#define EV_PIP 0x0010 // Pip rescued (back in the village)
#define EV_LUZ_AMBAR 0x0020

// What happens when a dialogue closes
#define ACC_NADA 0
#define ACC_EMPEZAR_JEFE 1
#define ACC_PIP_SE_VA 2
#define ACC_FIN_EPISODIO 3

// ---- objects (chests, doors...)
#define MAX_OBJETOS 4
#define OBJ_NINGUNO 0
#define OBJ_COFRE 1
#define OBJ_PUERTA 2
#define OBJ_CRISTAL 3
#define OBJ_PIP 4

// ---- boss
#define JEFE_INACTIVO 0
#define JEFE_ESPERA 1 // just entered: Pip shouts for help
#define JEFE_PRESENTA 2 // Pip's dialogue on screen
#define JEFE_ANDAR 3
#define JEFE_CARGAR 4
#define JEFE_ABIERTO 5 // chest open: the only moment it takes damage
#define JEFE_MUERE 6
#define JEFE_VIDA 10
#define MAX_ESQUIRLAS 6

const u8 cicloPasos[4] = {0, 1, 0, 2};

// ---- data of each zone (4 entries per zone: forest, village, cave, sanctuary)
// Enemies: position in pixels (x = 0: no enemy) and type
const s16 enemZonaX[16] = {96, 384, 128, 416, 0, 0, 0, 0, 128, 352, 80, 400, 0, 0, 0, 0};
const s16 enemZonaY[16] = {96, 192, 352, 320, 0, 0, 0, 0, 80, 96, 288, 256, 0, 0, 0, 0};
const u8 enemZonaTipo[16] = {0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0};

// Objects: type, position (collision box) and event that marks them as used
const u8 objZonaTipo[16] = {0, 0, 0, 0, 0, 0, 0, 0, OBJ_COFRE, OBJ_COFRE, OBJ_PUERTA, 0, OBJ_CRISTAL, OBJ_PIP, 0, 0};
const s16 objZonaX[16] = {0, 0, 0, 0, 0, 0, 0, 0, 80, 416, 240, 0, 240, 192, 0, 0};
const s16 objZonaY[16] = {0, 0, 0, 0, 0, 0, 0, 0, 224, 224, 192, 0, 96, 112, 0, 0};
const u16 objZonaEvento[16] = {0, 0, 0, 0, 0, 0, 0, 0, EV_COFRE_LLAVE, EV_COFRE_CORAZON, EV_PUERTA, 0, EV_LUZ_AMBAR, EV_PIP, 0, 0};

// Exits: if the hero's feet step into the block rectangle (x1,y1)-(x2,y2)
// of zone 'salZona', they travel to zone 'salDestino' at position (salDestX, salDestY)
#define NUM_SALIDAS 6
const u8 salZona[NUM_SALIDAS] = {ZONA_BOSQUE, ZONA_BOSQUE, ZONA_ALDEA, ZONA_CUEVA, ZONA_CUEVA, ZONA_SANTUARIO};
const u8 salX1[NUM_SALIDAS] = {15, 26, 15, 15, 15, 15};
const u8 salY1[NUM_SALIDAS] = {0, 6, 27, 27, 1, 27};
const u8 salX2[NUM_SALIDAS] = {16, 26, 16, 16, 16, 16};
const u8 salY2[NUM_SALIDAS] = {0, 6, 27, 27, 1, 27};
const u8 salDestino[NUM_SALIDAS] = {ZONA_ALDEA, ZONA_CUEVA, ZONA_BOSQUE, ZONA_BOSQUE, ZONA_SANTUARIO, ZONA_CUEVA};
const s16 salDestX[NUM_SALIDAS] = {248, 248, 248, 416, 248, 248};
const s16 salDestY[NUM_SALIDAS] = {400, 400, 24, 112, 392, 44};

// ---- villagers (only in the village)
#define NUM_ALDEANOS 3
const s16 aldX[NUM_ALDEANOS] = {192, 200, 304};
const s16 aldY[NUM_ALDEANOS] = {176, 112, 288};
const u8 aldFot[NUM_ALDEANOS] = {FOT_ANCIANO, FOT_MARTA, FOT_PIP_ALDEA};
const u8 aldPal[NUM_ALDEANOS] = {PAL_ZONA3, PAL_ZONA4, PAL_PIP};

// ---- sword: 8 angles (0 right, 1 down-right, 2 down... 6 up, 7 up-right)
const u16 tileEspada[8] = {320, 322, 352, 354, 324, 326, 356, 358};
const s8 angX[8] = {14, 10, 0, -10, -14, -10, 0, 10};
const s8 angY[8] = {0, 10, 14, 10, 0, -10, -14, -10};
// Swing of the normal attack: 3 angles for each direction (down, up, right, left)
const u8 barrido[12] = {1, 2, 3, 7, 6, 5, 7, 0, 1, 5, 4, 3};
// Speed of the shards at each angle, in quarters of a pixel per frame
const s8 velX[8] = {8, 6, 0, -6, -8, -6, 0, 6};
const s8 velY[8] = {0, 6, 8, 6, 0, -6, -8, -6};

// ---------------------------------------------------------------- variables

u16 pad0, padAntes, padPulsado;
u16 semilla, reloj;
u8 i;

// World and story
u8 zona;
u8 *colZona; // collision map of the current zone (1 byte per block)
s16 camX, camY;
u16 eventos;
u8 llaves, accionPendiente, finEpisodio;

// Hero
s16 heroeX, heroeY;
u8 direccion, volteado, pasoIdx, contador, andando;
u8 vida, vidaMax, invulnerable, ataque;
u8 giro, carga, anguloEspada, inicioGiro, corriendo;
u16 teclaCarrera, ultimaTecla, toqueTiempo;
u8 polvoVida[2], polvoSig;
s16 polvoX[2], polvoY[2];
s16 empujeX, empujeY;
u8 empuje;
s16 espadaX, espadaY;

// Enemies
s16 enemX[MAX_ENEMIGOS], enemY[MAX_ENEMIGOS];
s16 enemInicioX[MAX_ENEMIGOS], enemInicioY[MAX_ENEMIGOS];
u8 enemEstado[MAX_ENEMIGOS], enemVida[MAX_ENEMIGOS], enemInv[MAX_ENEMIGOS], enemTipo[MAX_ENEMIGOS];
u8 enemDir[MAX_ENEMIGOS], enemEmpuje[MAX_ENEMIGOS], enemMira[MAX_ENEMIGOS];
s16 enemEmpX[MAX_ENEMIGOS], enemEmpY[MAX_ENEMIGOS];
u16 enemTiempo[MAX_ENEMIGOS];
u8 fotEscarabajo, palEscarabajo; // the beetle changes frame and palette depending on the zone

// Objects of the current zone
u8 objTipo[MAX_OBJETOS];
s16 objX[MAX_OBJETOS], objY[MAX_OBJETOS];
u16 objEvento[MAX_OBJETOS];

// Boss and its shards (positions in quarters of a pixel)
s16 jefeX, jefeY;
u8 jefeEstado, jefeVida, jefeInv;
u16 jefeTiempo;
s16 esqX[MAX_ESQUIRLAS], esqY[MAX_ESQUIRLAS];
s8 esqVX[MAX_ESQUIRLAS], esqVY[MAX_ESQUIRLAS];
u8 esqVida[MAX_ESQUIRLAS];

// Sound
u8 musicaActual;

// ---------------------------------------------------------------- helpers

// 32x32 frame k starts at tile (k / 4) * 64 + (k % 4) * 4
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

// Do two 16x16 boxes overlap, trimmed by 'margen' pixels per side?
u8 seTocan(s16 ax, s16 ay, s16 bx, s16 by, s16 margen)
{
    if (absoluto(ax - bx) >= 16 - margen * 2)
        return 0;
    if (absoluto(ay - by) >= 16 - margen * 2)
        return 0;
    return 1;
}

// Direction (0..7, like the sword angles) from a vector
u8 anguloHacia(s16 dx, s16 dy)
{
    s16 ax, ay;
    ax = absoluto(dx);
    ay = absoluto(dy);
    if (ax > ay * 2)
        return dx > 0 ? 0 : 4;
    if (ay > ax * 2)
        return dy > 0 ? 2 : 6;
    if (dx > 0)
        return dy > 0 ? 1 : 7;
    return dy > 0 ? 3 : 5;
}

// ---------------------------------------------------------------- sound
// SNESMOD: one song loaded in the sound chip + the effects (they're reloaded with every song).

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

// Sound effect: pitch 3 = 12 kHz (the rate they were generated at), full volume and centered
void sfx(u8 n)
{
    spcEffect(3, n, 15 * 16 + 8);
}

// ---------------------------------------------------------------- objects and collisions

u8 objetoActivo(u8 n)
{
    if (objTipo[n] == OBJ_PUERTA)
        return !(eventos & EV_PUERTA);
    if (objTipo[n] == OBJ_CRISTAL)
        return (eventos & EV_JEFE) && !(eventos & EV_LUZ_AMBAR);
    if (objTipo[n] == OBJ_PIP)
        return !(eventos & EV_PIP);
    return objTipo[n] != OBJ_NINGUNO;
}

// Is an object in the way of the box (x1,y1)-(x2,y2)? Chests, closed doors and Pip are solid.
u8 objetoBloquea(s16 x1, s16 y1, s16 x2, s16 y2)
{
    u8 n;
    s16 ancho;
    for (n = 0; n < MAX_OBJETOS; n++)
    {
        if (objTipo[n] == OBJ_NINGUNO || objTipo[n] == OBJ_CRISTAL || !objetoActivo(n))
            continue;
        ancho = objTipo[n] == OBJ_PUERTA ? 32 : 16;
        if (x2 >= objX[n] && x1 < objX[n] + ancho && y2 >= objY[n] && y1 < objY[n] + 16)
            return 1;
    }
    return 0;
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
    if (esSolido(x + 4, y + 10) || esSolido(x + 11, y + 10) || esSolido(x + 4, y + 15) || esSolido(x + 11, y + 15))
        return 0;
    return !objetoBloquea(x + 4, y + 10, x + 11, y + 15);
}

u8 aldeanoPresente(u8 n)
{
    if (zona != ZONA_ALDEA)
        return 0;
    if (n == 2)
        return (eventos & EV_PIP) != 0; // Pip is in the cave until you rescue him
    return 1;
}

// Like puedeIr, but the hero can't walk through the villagers either
u8 puedeIrHeroe(s16 x, s16 y)
{
    u8 n;
    if (!puedeIr(x, y))
        return 0;
    for (n = 0; n < NUM_ALDEANOS; n++)
        if (aldeanoPresente(n) && seTocan(x, y, aldX[n], aldY[n], 3))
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

void ejecutarAccion(void);

void cajaPoner(u8 x, u8 y, u16 v)
{
    cajaMapa[(y - CAJA_FILA) * 32 + x] = v;
    cajaSucia = 1;
}

void cajaSubir(void)
{
    dmaCopyVram((u8 *)cajaMapa, TEXTO_MAPA + CAJA_FILA * 32, CAJA_FILAS * 32 * 2);
    cajaSucia = 0;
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

// Text in gold uppercase letters with no background (rows 19-26): letters, digits and spaces
void escribirTexto(u8 x, u8 y, const char *s)
{
    u8 c;
    while (*s)
    {
        c = *s;
        if (c >= 'A' && c <= 'Z')
            cajaPoner(x, y, ENTRADA(TXT_TRANSPARENTES + (c - 'A'), 2));
        else if (c >= '0' && c <= '9')
            cajaPoner(x, y, ENTRADA(TXT_TRANSPARENTES + 26 + (c - '0'), 2));
        else
            cajaPoner(x, y, 0);
        x++;
        s++;
    }
}

// dialogos.bin: table of offsets (2 bytes per dialogue) followed by the texts.
// Codes: 0 = end, 1 = next line, 2 = new page; the rest are letters of the font.
// 'accion' runs when the dialogue closes.
void abrirDialogo(u8 id, u8 accion)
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
    accionPendiente = accion;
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
                ejecutarAccion();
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

// ---------------------------------------------------------------- zones

void reiniciarEnemigo(u8 n)
{
    enemX[n] = enemInicioX[n];
    enemY[n] = enemInicioY[n];
    enemEstado[n] = EN_VIVO;
    enemVida[n] = enemTipo[n] == TIPO_MURCIELAGO ? 2 : 3;
    enemInv[n] = 0;
    enemEmpuje[n] = 0;
    enemTiempo[n] = 0;
}

void prepararZona(void)
{
    u8 n, base;
    base = zona * 4;
    for (n = 0; n < MAX_ENEMIGOS; n++)
    {
        enemInicioX[n] = enemZonaX[base + n];
        enemInicioY[n] = enemZonaY[base + n];
        enemTipo[n] = enemZonaTipo[base + n];
        if (enemInicioX[n] == 0)
            enemEstado[n] = EN_NINGUNO;
        else
            reiniciarEnemigo(n);
    }
    for (n = 0; n < MAX_OBJETOS; n++)
    {
        objTipo[n] = objZonaTipo[base + n];
        objX[n] = objZonaX[base + n];
        objY[n] = objZonaY[base + n];
        objEvento[n] = objZonaEvento[base + n];
    }
    fotEscarabajo = zona == ZONA_CUEVA ? FOT_ESCARABAJO_CUEVA : FOT_ESCARABAJO_BOSQUE;
    palEscarabajo = zona == ZONA_CUEVA ? PAL_ZONA4 : PAL_ZONA1;

    // the Quartz Guardian waits in the sanctuary until you beat it
    for (n = 0; n < MAX_ESQUIRLAS; n++)
        esqVida[n] = 0;
    jefeEstado = JEFE_INACTIVO;
    if (zona == ZONA_SANTUARIO && !(eventos & EV_JEFE))
    {
        jefeEstado = JEFE_ESPERA;
        jefeX = 224;
        jefeY = 200;
        jefeVida = JEFE_VIDA;
        jefeInv = 0;
        jefeTiempo = 0;
    }
}

// Sprites of the zone: tiles 384-511 and palettes 1, 3 and 4
void cargarSpritesZona(u8 *gfx, u16 tam, u8 *pal)
{
    dmaCopyVram(gfx, VRAM_SPRITES_ZONA, tam);
    dmaCopyCGram(pal, 128 + 16, 32);
    dmaCopyCGram(pal + 32, 128 + 48, 32);
    dmaCopyCGram(pal + 64, 128 + 64, 32);
}

// Copy the zone's graphics, map, palette and sprites to VRAM (with the screen off)
void cargarDatosZona(void)
{
    if (zona == ZONA_BOSQUE)
    {
        bgInitTileSet(0, &gfx_zona0, &pal_zona0, 1, (&gfx_zona0_end - &gfx_zona0), (&pal_zona0_end - &pal_zona0), BG_16COLORS, 0x1000);
        bgInitMapSet(0, &map_zona0, (&map_zona0_end - &map_zona0), SC_64x64, 0x0000);
        cargarSpritesZona(&gfx_spr_zona0, (&gfx_spr_zona0_end - &gfx_spr_zona0), &pal_spr_zona0);
        colZona = (u8 *)&col_zona0;
    }
    else if (zona == ZONA_ALDEA)
    {
        bgInitTileSet(0, &gfx_zona1, &pal_zona1, 1, (&gfx_zona1_end - &gfx_zona1), (&pal_zona1_end - &pal_zona1), BG_16COLORS, 0x1000);
        bgInitMapSet(0, &map_zona1, (&map_zona1_end - &map_zona1), SC_64x64, 0x0000);
        cargarSpritesZona(&gfx_spr_zona1, (&gfx_spr_zona1_end - &gfx_spr_zona1), &pal_spr_zona1);
        colZona = (u8 *)&col_zona1;
    }
    else if (zona == ZONA_CUEVA)
    {
        bgInitTileSet(0, &gfx_zona2, &pal_zona2, 1, (&gfx_zona2_end - &gfx_zona2), (&pal_zona2_end - &pal_zona2), BG_16COLORS, 0x1000);
        bgInitMapSet(0, &map_zona2, (&map_zona2_end - &map_zona2), SC_64x64, 0x0000);
        cargarSpritesZona(&gfx_spr_zona2, (&gfx_spr_zona2_end - &gfx_spr_zona2), &pal_spr_zona2);
        colZona = (u8 *)&col_zona2;
    }
    else
    {
        bgInitTileSet(0, &gfx_zona3, &pal_zona3, 1, (&gfx_zona3_end - &gfx_zona3), (&pal_zona3_end - &pal_zona3), BG_16COLORS, 0x1000);
        bgInitMapSet(0, &map_zona3, (&map_zona3_end - &map_zona3), SC_64x64, 0x0000);
        cargarSpritesZona(&gfx_spr_zona3, (&gfx_spr_zona3_end - &gfx_spr_zona3), &pal_spr_zona3);
        colZona = (u8 *)&col_zona3;
    }
}

void dibujar(void);

// Fade to black, change zone and fade back in
void cambiarZona(u8 nueva, s16 x, s16 y)
{
    setFadeEffect(FADE_OUT);
    setScreenOff();

    zona = nueva;
    // the music is loaded now, with the screen black (it pauses the game for almost a second);
    // in the sanctuary, if the Guardian is still alive, its music is already playing
    if (zona == ZONA_SANTUARIO && !(eventos & EV_JEFE))
        ponerMusica(MOD_JEFE);
    else
        ponerMusica(zona == ZONA_BOSQUE ? MOD_BOSQUE : zona == ZONA_ALDEA ? MOD_ALDEA : MOD_CUEVA);
    heroeX = x;
    heroeY = y;
    ataque = 0;
    giro = 0;
    carga = 0;
    empuje = 0;
    corriendo = 0;
    cargarDatosZona();
    prepararZona();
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

// Back to the beginning of the forest with full health (the story so far is kept)
void reiniciarPartida(void)
{
    direccion = DIR_ABAJO;
    volteado = 0;
    vida = vidaMax;
    invulnerable = 0;
    cambiarZona(INICIO_ZONA, INICIO_X, INICIO_Y);
}

void nuevaPartida(void)
{
    eventos = 0;
    llaves = 0;
    vidaMax = VIDA_INICIAL;
    finEpisodio = 0;
    dialogoActivo = 0;
    reiniciarPartida();
    abrirDialogo(DIALOGO_INTRO, ACC_NADA);
}

// ---------------------------------------------------------------- talking and objects

// The point right in front of the hero (where they are looking)
void puntoDelante(s16 *px, s16 *py)
{
    *px = heroeX + 8;
    *py = heroeY + 10;
    if (direccion == DIR_ABAJO)
        *py = heroeY + 24;
    else if (direccion == DIR_ARRIBA)
        *py = heroeY - 6;
    else if (volteado)
        *px = heroeX - 6;
    else
        *px = heroeX + 22;
}

void hablarConAldeano(u8 n)
{
    if (n == 0) // Tobías
    {
        if (eventos & EV_LUZ_AMBAR)
            abrirDialogo(DIALOGO_TOBIAS_FIN, ACC_FIN_EPISODIO);
        else
            abrirDialogo(DIALOGO_TOBIAS_1, ACC_NADA);
    }
    else if (n == 1) // Marta
        abrirDialogo((eventos & EV_PIP) ? DIALOGO_MARTA_2 : DIALOGO_MARTA_1, ACC_NADA);
    else
        abrirDialogo(DIALOGO_PIP_ALDEA, ACC_NADA);
}

void usarObjeto(u8 n)
{
    if (objTipo[n] == OBJ_COFRE)
    {
        if (eventos & objEvento[n])
            return; // already open
        eventos |= objEvento[n];
        sfx(SFX_COFRE);
        if (objEvento[n] == EV_COFRE_LLAVE)
        {
            llaves++;
            abrirDialogo(DIALOGO_LLAVE, ACC_NADA);
        }
        else
        {
            if (vidaMax < VIDA_TOPE)
                vidaMax += 2;
            vida = vidaMax;
            abrirDialogo(DIALOGO_CORAZON, ACC_NADA);
        }
    }
    else if (objTipo[n] == OBJ_PUERTA)
    {
        if (llaves)
        {
            llaves--;
            eventos |= EV_PUERTA;
            sfx(SFX_PUERTA);
            abrirDialogo(DIALOGO_PUERTA_ABIERTA, ACC_NADA);
        }
        else
            abrirDialogo(DIALOGO_PUERTA_CERRADA, ACC_NADA);
    }
    else if (objTipo[n] == OBJ_CRISTAL)
    {
        eventos |= EV_LUZ_AMBAR;
        sfx(SFX_INICIO);
        abrirDialogo(DIALOGO_CRISTAL, ACC_NADA);
    }
    else if (objTipo[n] == OBJ_PIP)
        abrirDialogo(DIALOGO_PIP_SOCORRO, ACC_NADA);
}

// A: talk to the villager or use the object in front. Returns 1 if something happened.
u8 interactuar(void)
{
    u8 n;
    s16 px, py, ancho;
    puntoDelante(&px, &py);
    for (n = 0; n < NUM_ALDEANOS; n++)
        if (aldeanoPresente(n) && px >= aldX[n] - 2 && px < aldX[n] + 18 && py >= aldY[n] - 4 && py < aldY[n] + 18)
        {
            hablarConAldeano(n);
            return 1;
        }
    for (n = 0; n < MAX_OBJETOS; n++)
    {
        if (objTipo[n] == OBJ_NINGUNO || !objetoActivo(n))
            continue;
        ancho = objTipo[n] == OBJ_PUERTA || objTipo[n] == OBJ_CRISTAL ? 32 : 16;
        if (px >= objX[n] - 4 && px < objX[n] + ancho + 4 && py >= objY[n] - 6 && py < objY[n] + 22)
        {
            usarObjeto(n);
            return 1;
        }
    }
    return 0;
}

void ejecutarAccion(void)
{
    u8 accion;
    accion = accionPendiente;
    accionPendiente = ACC_NADA;
    if (accion == ACC_EMPEZAR_JEFE)
    {
        jefeEstado = JEFE_ANDAR;
        jefeTiempo = 0;
    }
    else if (accion == ACC_PIP_SE_VA)
        eventos |= EV_PIP; // Pip runs back home
    else if (accion == ACC_FIN_EPISODIO)
        finEpisodio = 1;
}

// ---------------------------------------------------------------- hero

// The hero takes a hit coming from (ox, oy): half a heart and knockback
void herirHeroe(s16 ox, s16 oy)
{
    s16 dx, dy;
    if (invulnerable || jefeEstado == JEFE_MUERE)
        return;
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
    dx = heroeX - ox;
    dy = heroeY - oy;
    if (absoluto(dx) > absoluto(dy))
        empujeX = dx > 0 ? 2 : -2;
    else
        empujeY = dy > 0 ? 2 : -2;
}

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

    // A: talk or use what's in front
    if ((padPulsado & KEY_A) && ataque == 0 && giro == 0 && interactuar())
        return;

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

// ---------------------------------------------------------------- hits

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

u8 jefeEnCombate(void)
{
    return jefeEstado == JEFE_ANDAR || jefeEstado == JEFE_CARGAR || jefeEstado == JEFE_ABIERTO;
}

// The Guardian only takes damage with its chest open; otherwise the sword bounces off the quartz
void golpearJefe(u8 danio)
{
    u8 n;
    if (jefeInv)
        return;
    if (jefeEstado != JEFE_ABIERTO)
    {
        sfx(SFX_TINTINEO);
        jefeInv = 12;
        return;
    }
    if (jefeVida <= danio)
    {
        jefeVida = 0;
        jefeEstado = JEFE_MUERE;
        jefeTiempo = 0;
        for (n = 0; n < MAX_ESQUIRLAS; n++)
            esqVida[n] = 0;
        spcStop();
        musicaActual = 255;
        sfx(SFX_JEFE_MUERE);
        return;
    }
    jefeVida -= danio;
    jefeInv = 24;
    sfx(SFX_GOLPE);
}

// The tip of the sword (a 16x16 box) hits the enemies (and the boss) it touches
void golpearConEspada(u8 danio)
{
    u8 n;
    espadaX = heroeX + angX[anguloEspada];
    espadaY = heroeY + angY[anguloEspada];
    for (n = 0; n < MAX_ENEMIGOS; n++)
        if (enemEstado[n] == EN_VIVO && !enemInv[n] && seTocan(espadaX, espadaY, enemX[n], enemY[n], 1))
            golpearDesdeHeroe(n, danio, 3);
    if (jefeEnCombate() && espadaX + 16 > jefeX - 4 && espadaX < jefeX + 36 && espadaY + 16 > jefeY - 12 && espadaY < jefeY + 32)
        golpearJefe(danio);
}

// Spin attack: hits every enemy around the hero
void golpearAlrededor(u8 danio)
{
    u8 n;
    for (n = 0; n < MAX_ENEMIGOS; n++)
        if (enemEstado[n] == EN_VIVO && !enemInv[n] && absoluto(enemX[n] - heroeX) < 30 && absoluto(enemY[n] - heroeY) < 30)
            golpearDesdeHeroe(n, danio, 4);
    if (jefeEnCombate() && absoluto(jefeX + 8 - heroeX) < 40 && absoluto(jefeY + 8 - heroeY) < 40)
        golpearJefe(danio);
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
    enemTiempo[n]++;
    if (enemEstado[n] == EN_MUERTO)
    {
        if (enemTiempo[n] >= REAPARICION)
            reiniciarEnemigo(n);
        return;
    }
    if (enemEstado[n] == EN_PUF)
    {
        // when the sparkle ends, sometimes a little heart is left behind
        if (enemTiempo[n] >= 16)
        {
            enemEstado[n] = (aleatorio() & 3) == 0 ? EN_PREMIO : EN_MUERTO;
            enemTiempo[n] = 0;
        }
        return;
    }
    if (enemEstado[n] == EN_PREMIO)
    {
        if (seTocan(heroeX, heroeY, enemX[n], enemY[n], 2))
        {
            vida += 2;
            if (vida > vidaMax)
                vida = vidaMax;
            sfx(SFX_CURAR);
            enemEstado[n] = EN_MUERTO;
            enemTiempo[n] = 0;
        }
        else if (enemTiempo[n] >= DURACION_PREMIO)
        {
            enemEstado[n] = EN_MUERTO;
            enemTiempo[n] = 0;
        }
        return;
    }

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

    // Beetles move every other frame; bats every frame, zigzagging
    if (enemTipo[n] == TIPO_ESCARABAJO && (enemTiempo[n] & 1))
        return;

    mx = 0;
    my = 0;
    dx = heroeX - enemX[n];
    dy = heroeY - enemY[n];

    if (absoluto(dx) + absoluto(dy) < (enemTipo[n] == TIPO_MURCIELAGO ? 110 : DISTANCIA_VISTA))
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
        if (enemTipo[n] == TIPO_MURCIELAGO)
        {
            if ((enemTiempo[n] >> 3) & 1)
                mx = 0;
            else
                my = 0;
        }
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

// Contact with enemies, the boss and its shards
void comprobarDanio(void)
{
    u8 n;
    if (invulnerable)
    {
        invulnerable--;
        return;
    }
    for (n = 0; n < MAX_ENEMIGOS; n++)
        if (enemEstado[n] == EN_VIVO && seTocan(heroeX, heroeY, enemX[n], enemY[n], 3))
        {
            herirHeroe(enemX[n], enemY[n]);
            return;
        }
    if (jefeEnCombate() && heroeX + 12 > jefeX && heroeX < jefeX + 28 && heroeY + 12 > jefeY && heroeY < jefeY + 28)
    {
        herirHeroe(jefeX + 8, jefeY + 8);
        return;
    }
    for (n = 0; n < MAX_ESQUIRLAS; n++)
        if (esqVida[n] && absoluto((esqX[n] >> 2) - (heroeX + 8)) < 9 && absoluto((esqY[n] >> 2) - (heroeY + 8)) < 9)
        {
            esqVida[n] = 0;
            herirHeroe((esqX[n] >> 2) - 8, (esqY[n] >> 2) - 8);
            return;
        }
}

// ---------------------------------------------------------------- the Quartz Guardian

void lanzarEsquirlas(void)
{
    u8 n, k, a;
    s16 cx, cy;
    cx = jefeX + 16;
    cy = jefeY + 8;
    a = anguloHacia(heroeX + 8 - cx, heroeY + 8 - cy);
    k = 0;
    for (n = 0; n < MAX_ESQUIRLAS && k < 3; n++)
    {
        if (esqVida[n])
            continue;
        esqX[n] = cx << 2;
        esqY[n] = cy << 2;
        esqVX[n] = velX[(a + 7 + k) & 7]; // fan: one angle to each side
        esqVY[n] = velY[(a + 7 + k) & 7];
        esqVida[n] = 150;
        k++;
    }
    sfx(SFX_ESQUIRLA);
}

void actualizarJefe(void)
{
    u8 n;
    s16 dx, dy;

    // the shards move in a straight line until they hit a wall
    for (n = 0; n < MAX_ESQUIRLAS; n++)
    {
        if (!esqVida[n])
            continue;
        esqVida[n]--;
        esqX[n] += esqVX[n];
        esqY[n] += esqVY[n];
        if (esSolido(esqX[n] >> 2, esqY[n] >> 2))
            esqVida[n] = 0;
    }

    if (jefeInv)
        jefeInv--;
    jefeTiempo++;

    if (jefeEstado == JEFE_ESPERA)
    {
        // just entered: Pip shouts for help and the Guardian wakes up when the dialogue closes
        jefeEstado = JEFE_PRESENTA;
        abrirDialogo(DIALOGO_PIP_SOCORRO, ACC_EMPEZAR_JEFE);
    }
    else if (jefeEstado == JEFE_ANDAR)
    {
        // walks slowly towards the hero
        if (jefeTiempo & 1)
        {
            dx = heroeX - (jefeX + 8);
            dy = heroeY - (jefeY + 8);
            if (dx > 2 && jefeX < 352)
                jefeX++;
            else if (dx < -2 && jefeX > 112)
                jefeX--;
            if (dy > 2 && jefeY < 312)
                jefeY++;
            else if (dy < -2 && jefeY > 120)
                jefeY--;
        }
        if (jefeTiempo >= 130)
        {
            jefeEstado = JEFE_CARGAR;
            jefeTiempo = 0;
        }
    }
    else if (jefeEstado == JEFE_CARGAR)
    {
        // shakes before throwing the shards
        if (jefeTiempo >= 40)
        {
            lanzarEsquirlas();
            jefeEstado = JEFE_ABIERTO;
            jefeTiempo = 0;
        }
    }
    else if (jefeEstado == JEFE_ABIERTO)
    {
        // it opens its chest to cool down: the moment to hit it
        if (jefeTiempo >= 110)
        {
            jefeEstado = JEFE_ANDAR;
            jefeTiempo = 0;
        }
    }
    else if (jefeEstado == JEFE_MUERE)
    {
        if (jefeTiempo >= 100)
        {
            jefeEstado = JEFE_INACTIVO;
            eventos |= EV_JEFE; // silence until you leave the sanctuary
            abrirDialogo(DIALOGO_PIP_RESCATE, ACC_PIP_SE_VA);
        }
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

// Sprite at a SCREEN position (HUD, title)
void ponerSpritePantalla(u8 id, s16 sx, s16 sy, u16 tile, u8 paleta, u8 grande)
{
    oamSet(id, sx, sy, 3, 0, 0, tile, paleta);
    bitsAltos(id, sx < 0, grande);
}

// Sprite at a WORLD position (already on its screen corner); hidden if it's off screen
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

void dibujarJefe(void)
{
    u8 n, abierto;
    s16 x, y;
    if (jefeEstado == JEFE_INACTIVO || (jefeInv & 2) || (jefeEstado == JEFE_MUERE && (jefeTiempo & 4)))
    {
        for (n = 0; n < 4; n++)
            oamSetVisible(SPR_JEFE + n * 4, OBJ_HIDE);
    }
    else
    {
        x = jefeX - 16;
        y = jefeY - 28;
        if (jefeEstado == JEFE_CARGAR)
            x += (jefeTiempo & 2) ? 1 : -1; // shakes
        abierto = jefeEstado == JEFE_ABIERTO || jefeEstado == JEFE_MUERE;
        ponerSprite(SPR_JEFE, x, y, 0, tileDe(FOT_JEFE_AI), PAL_ZONA1, OBJ_LARGE);
        ponerSprite(SPR_JEFE + 4, x + 32, y, 0, tileDe(FOT_JEFE_AI + 1), PAL_ZONA1, OBJ_LARGE);
        ponerSprite(SPR_JEFE + 8, x, y + 32, 0, tileDe(abierto ? FOT_JEFE_BI + 2 : FOT_JEFE_BI), PAL_ZONA1, OBJ_LARGE);
        ponerSprite(SPR_JEFE + 12, x + 32, y + 32, 0, tileDe(abierto ? FOT_JEFE_BI + 3 : FOT_JEFE_BI + 1), PAL_ZONA1, OBJ_LARGE);
    }
    // shards in flight; when it dies the slots are used for the sparkles of the shatter
    for (n = 0; n < MAX_ESQUIRLAS; n++)
    {
        if (jefeEstado == JEFE_MUERE && jefeTiempo < 90)
            ponerSprite(SPR_ESQUIRLA + n * 4, jefeX + 8 + angX[(n + (jefeTiempo >> 3)) & 7] * 2 - 8 + ((jefeTiempo * (n + 3)) & 15) - 8,
                        jefeY + angY[(n * 3 + (jefeTiempo >> 3)) & 7] * 2 - 8, 0, TILE_PUF, PAL_UI, OBJ_SMALL);
        else if (esqVida[n])
            ponerSprite(SPR_ESQUIRLA + n * 4, (esqX[n] >> 2) - 8, (esqY[n] >> 2) - 8, 0, TILE_ESQUIRLA + ((reloj & 4) ? 2 : 0), PAL_ZONA3, OBJ_SMALL);
        else
            oamSetVisible(SPR_ESQUIRLA + n * 4, OBJ_HIDE);
    }
}

void dibujarObjetos(void)
{
    u8 n, id;
    s16 bote;
    for (n = 0; n < MAX_OBJETOS; n++)
    {
        id = SPR_OBJETO + n * 4;
        if (objTipo[n] == OBJ_NINGUNO || !objetoActivo(n))
        {
            oamSetVisible(id, OBJ_HIDE);
            continue;
        }
        if (objTipo[n] == OBJ_COFRE)
            ponerSprite(id, objX[n] - DESFASE_X, objY[n] - DESFASE_Y, 0, tileDe(FOT_COFRE + ((eventos & objEvento[n]) ? 1 : 0)), PAL_ZONA3, OBJ_LARGE);
        else if (objTipo[n] == OBJ_PUERTA)
            ponerSprite(id, objX[n], objY[n] - 16, 0, tileDe(FOT_PUERTA), PAL_ZONA3, OBJ_LARGE);
        else if (objTipo[n] == OBJ_CRISTAL)
        {
            bote = ((reloj >> 4) & 1) ? 1 : 0; // floats over the altar
            ponerSprite(id, objX[n] + 8, objY[n] - 18 - bote, 0, TILE_CRISTAL, PAL_UI, OBJ_SMALL);
        }
        else if (objTipo[n] == OBJ_PIP)
            ponerSprite(id, objX[n] - DESFASE_X, objY[n] - DESFASE_Y, 0, tileDe(FOT_PIP_SANTUARIO), PAL_PIP, OBJ_LARGE);
    }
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

    // Enemies (and the little hearts they leave)
    for (n = 0; n < MAX_ENEMIGOS; n++)
    {
        id = SPR_ENEMIGO + n * 4;
        if (enemEstado[n] == EN_MUERTO || enemEstado[n] == EN_NINGUNO || (enemInv[n] & 2))
            oamSetVisible(id, OBJ_HIDE);
        else if (enemEstado[n] == EN_PUF)
            ponerSprite(id, enemX[n], enemY[n], 0, TILE_PUF, PAL_UI, OBJ_SMALL);
        else if (enemEstado[n] == EN_PREMIO)
        {
            if (enemTiempo[n] > DURACION_PREMIO - 100 && (reloj & 4)) // blinks before vanishing
                oamSetVisible(id, OBJ_HIDE);
            else
                ponerSprite(id, enemX[n], enemY[n], 0, TILE_CORAZONCITO, PAL_UI, OBJ_SMALL);
        }
        else if (enemTipo[n] == TIPO_MURCIELAGO)
            ponerSprite(id, enemX[n] - DESFASE_X, enemY[n] - DESFASE_Y - 4, 0, tileDe(FOT_MURCIELAGO + ((enemTiempo[n] >> 2) & 1)), PAL_ZONA1, OBJ_LARGE);
        else
            ponerSprite(id, enemX[n] - DESFASE_X, enemY[n] - DESFASE_Y, enemMira[n], tileDe(fotEscarabajo + ((enemTiempo[n] >> 3) & 1)), palEscarabajo, OBJ_LARGE);
    }

    // Villagers (only in the village); they breathe at different rhythms
    for (n = 0; n < NUM_ALDEANOS; n++)
    {
        id = SPR_ALDEANO + n * 4;
        if (!aldeanoPresente(n))
            oamSetVisible(id, OBJ_HIDE);
        else
            ponerSprite(id, aldX[n] - DESFASE_X, aldY[n] - DESFASE_Y, 0,
                        tileDe(aldFot[n] + (((reloj + n * 23) >> 5) & 1)), aldPal[n], OBJ_LARGE);
    }

    dibujarObjetos();
    dibujarJefe();

    // HUD: hearts (2 health points each) and keys
    for (n = 0; n < 5; n++)
    {
        id = SPR_CORAZON + n * 4;
        if (n * 2 >= vidaMax)
            oamSetVisible(id, OBJ_HIDE);
        else
            ponerSpritePantalla(id, 6 + n * 15, 4, vida >= n * 2 + 2 ? TILE_CORAZON_LLENO : vida == n * 2 + 1 ? TILE_CORAZON_MEDIO : TILE_CORAZON_VACIO, PAL_UI, OBJ_SMALL);
    }
    if (llaves)
        ponerSpritePantalla(SPR_LLAVE, 6, 20, TILE_LLAVE, PAL_UI, OBJ_SMALL);
    else
        oamSetVisible(SPR_LLAVE, OBJ_HIDE);
}

void ocultarSprites(void)
{
    u8 n;
    for (n = 0; n < NUM_SPRITES; n += 4)
        oamSetVisible(n, OBJ_HIDE);
}

// ---------------------------------------------------------------- title and end screens

#define NUM_LUCES 6
s16 luzX[NUM_LUCES], luzY[NUM_LUCES];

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
            ponerSpritePantalla(id, x, luzY[n], TILE_LUCIERNAGA, PAL_UI, OBJ_SMALL);
    }
}

// Reads the controller; returns when Start or A is pressed
u8 leerMando(void)
{
    pad0 = padsCurrent(0);
    padPulsado = pad0 & ~padAntes;
    padAntes = pad0;
    return (padPulsado & (KEY_START | KEY_A)) != 0;
}

// Title: sunset illustration, gold logo and "PULSA START" blinking.
// Returns when Start or A is pressed, with the screen already black.
void pantallaTitulo(void)
{
    u8 n;
    u16 t;

    setScreenOff();
    ponerMusica(MOD_TITULO);
    bgSetEnable(0);
    bgInitTileSet(0, &gfx_titulo, &pal_titulo, 1, (&gfx_titulo_end - &gfx_titulo), (&pal_titulo_end - &pal_titulo), BG_16COLORS, 0x1000);
    bgInitMapSet(0, &map_titulo, (&map_titulo_end - &map_titulo), SC_64x64, 0x0000);
    bgSetScroll(0, 0, 0);
    ocultarSprites();
    for (n = 0; n < NUM_LUCES; n++)
    {
        luzX[n] = 24 + n * 40;
        luzY[n] = 120 + (n * 37) % 90;
    }
    cajaBorrar();
    escribirTexto(10, 23, "PULSA START");
    cajaSubir();
    moverLuces(0);

    setBrightness(0);
    WaitForVBlank();
    setFadeEffect(FADE_IN);

    t = 0;
    while (1)
    {
        if (cajaSucia)
            cajaSubir();
        t++;
        if ((t & 31) == 0)
            escribirTexto(10, 23, (t & 32) ? "           " : "PULSA START");
        moverLuces(t);
        spcProcess();
        if (leerMando())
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
    ocultarSprites();
    cajaBorrar();
    cajaSubir();
    padAntes = pad0; // so the A that started the game doesn't count as "talk"
}

// End of the episode: text on black, until Start is pressed
void pantallaFin(void)
{
    setFadeEffect(FADE_OUT);
    setScreenOff();
    ocultarSprites();
    bgSetDisable(0);
    ponerMusica(MOD_TITULO);
    cajaBorrar();
    escribirTexto(7, 21, "FIN DEL EPISODIO 1");
    escribirTexto(11, 23, "CONTINUARA");
    cajaSubir();
    setBrightness(0);
    WaitForVBlank();
    setFadeEffect(FADE_IN);
    padAntes = 0xFFFF; // the button has to be released first
    while (1)
    {
        spcProcess();
        if (leerMando())
            break;
        WaitForVBlank();
    }
    setFadeEffect(FADE_OUT);
    setScreenOff();
    cajaBorrar();
    cajaSubir();
}

// ---------------------------------------------------------------- game

// The game until the episode ends
void bucleJuego(void)
{
    while (!finEpisodio)
    {
        // Right after VBlank: move the background to where the camera is
        bgSetScroll(0, camX, camY);
        if (cajaSucia)
            cajaSubir();
        reloj++;
        leerMando();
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
        if (jefeEstado != JEFE_INACTIVO)
            actualizarJefe();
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
        else if (!dialogoActivo)
            comprobarSalidas();

        WaitForVBlank();
    }
}

int main(void)
{
    // VRAM: zone map 0x0000, zone tiles 0x1000, font 0x5000, text map 0x5800, sprites 0x6000
    dmaClearVram();

    // Sound: start the SPC700 driver and say where the soundbank is
    spcBoot();
    spcSetBank(&SOUNDBANK__1);
    spcSetBank(&SOUNDBANK__0);
    musicaActual = 255;

    // Text layer (BG3): 4-color font and frame, palettes at colors 0-11
    bgInitTileSet(2, &gfx_texto, &pal_texto, 0, (&gfx_texto_end - &gfx_texto), (&pal_texto_end - &pal_texto), BG_4COLORS, 0x5000);
    bgSetMapPtr(2, TEXTO_MAPA, SC_32x32);

    // Common sprites (tiles 0-383) and their palettes; each zone loads the rest
    oamInitGfxSet(&gfx_spr_comun, (&gfx_spr_comun_end - &gfx_spr_comun), &pal_spr_comun, (&pal_spr_comun_end - &pal_spr_comun), 0, 0x6000, OBJ_SIZE16_L32);
    for (i = 0; i < NUM_SPRITES; i += 4)
    {
        oamSet(i, 0, 0, 3, 0, 0, 0, 0);
        oamSetEx(i, OBJ_SMALL, OBJ_HIDE);
    }

    setMode(BG_MODE1, BG3_MODE1_PRIORITY_HIGH);
    bgSetDisable(1);

    semilla = 0xACE1;
    while (1)
    {
        pantallaTitulo();
        nuevaPartida();
        bucleJuego();
        pantallaFin();
    }
    return 0;
}
