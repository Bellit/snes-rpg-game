.include "hdr.asm"

;--------------------------------------------------------------- sprites
.section ".rodata_sprites" superfree

gfx_sprites:
.incbin "graficos/sprites.pic"
gfx_sprites_end:

pal_sprites:
.incbin "graficos/sprites.pal"
pal_sprites_end:

.ends

;--------------------------------------------------------------- zone 0: forest
.section ".rodata_z0_gfx" superfree
gfx_zona0:
.incbin "graficos/zona0.pic"
gfx_zona0_end:
.ends

.section ".rodata_z0_map" superfree
map_zona0:
.incbin "graficos/zona0.map"
map_zona0_end:
pal_zona0:
.incbin "graficos/zona0.pal"
pal_zona0_end:
col_zona0:
.incbin "graficos/zona0.col"
.ends

;--------------------------------------------------------------- zone 1: village
.section ".rodata_z1_gfx" superfree
gfx_zona1:
.incbin "graficos/zona1.pic"
gfx_zona1_end:
.ends

.section ".rodata_z1_map" superfree
map_zona1:
.incbin "graficos/zona1.map"
map_zona1_end:
pal_zona1:
.incbin "graficos/zona1.pal"
pal_zona1_end:
col_zona1:
.incbin "graficos/zona1.col"
.ends

;--------------------------------------------------------------- zone 2: cave
.section ".rodata_z2_gfx" superfree
gfx_zona2:
.incbin "graficos/zona2.pic"
gfx_zona2_end:
.ends

.section ".rodata_z2_map" superfree
map_zona2:
.incbin "graficos/zona2.map"
map_zona2_end:
pal_zona2:
.incbin "graficos/zona2.pal"
pal_zona2_end:
col_zona2:
.incbin "graficos/zona2.col"
.ends

;--------------------------------------------------------------- text: font, frame and dialogues
.section ".rodata_texto" superfree
gfx_texto:
.incbin "graficos/texto.pic"
gfx_texto_end:
pal_texto:
.incbin "graficos/texto.pal"
pal_texto_end:
dialogos:
.incbin "graficos/dialogos.bin"
.ends

;--------------------------------------------------------------- title screen
.section ".rodata_titulo_gfx" superfree
gfx_titulo:
.incbin "graficos/titulo.pic"
gfx_titulo_end:
.ends

.section ".rodata_titulo_map" superfree
map_titulo:
.incbin "graficos/titulo.map"
map_titulo_end:
pal_titulo:
.incbin "graficos/titulo.pal"
pal_titulo_end:
.ends
