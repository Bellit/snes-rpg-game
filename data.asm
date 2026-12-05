.include "hdr.asm"

;--------------------------------------------------------------- sprites
; Common (tiles 0-383) and one set per zone (tiles 384-511, palettes 1, 3 and 4)
.section ".rodata_sprites" superfree
gfx_spr_comun:
.incbin "graficos/sprites_comun.pic"
gfx_spr_comun_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
pal_spr_comun:
.incbin "graficos/sprites_comun.pal"
pal_spr_comun_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
.ends

.section ".rodata_sprites_zonas" superfree
gfx_spr_zona0:
.incbin "graficos/sprites_zona0.pic"
gfx_spr_zona0_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
pal_spr_zona0:
.incbin "graficos/sprites_zona0.pal"
gfx_spr_zona1:
.incbin "graficos/sprites_zona1.pic"
gfx_spr_zona1_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
pal_spr_zona1:
.incbin "graficos/sprites_zona1.pal"
gfx_spr_zona2:
.incbin "graficos/sprites_zona2.pic"
gfx_spr_zona2_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
pal_spr_zona2:
.incbin "graficos/sprites_zona2.pal"
.ends

.section ".rodata_sprites_zona3" superfree
gfx_spr_zona3:
.incbin "graficos/sprites_zona3.pic"
gfx_spr_zona3_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
pal_spr_zona3:
.incbin "graficos/sprites_zona3.pal"
.ends

;--------------------------------------------------------------- zone 0
.section ".rodata_z0_gfx" superfree
gfx_zona0:
.incbin "graficos/zona0.pic"
gfx_zona0_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
.ends

.section ".rodata_z0_map" superfree
map_zona0:
.incbin "graficos/zona0.map"
map_zona0_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
pal_zona0:
.incbin "graficos/zona0.pal"
pal_zona0_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
col_zona0:
.incbin "graficos/zona0.col"
.ends

;--------------------------------------------------------------- zone 1
.section ".rodata_z1_gfx" superfree
gfx_zona1:
.incbin "graficos/zona1.pic"
gfx_zona1_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
.ends

.section ".rodata_z1_map" superfree
map_zona1:
.incbin "graficos/zona1.map"
map_zona1_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
pal_zona1:
.incbin "graficos/zona1.pal"
pal_zona1_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
col_zona1:
.incbin "graficos/zona1.col"
.ends

;--------------------------------------------------------------- zone 2
.section ".rodata_z2_gfx" superfree
gfx_zona2:
.incbin "graficos/zona2.pic"
gfx_zona2_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
.ends

.section ".rodata_z2_map" superfree
map_zona2:
.incbin "graficos/zona2.map"
map_zona2_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
pal_zona2:
.incbin "graficos/zona2.pal"
pal_zona2_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
col_zona2:
.incbin "graficos/zona2.col"
.ends

;--------------------------------------------------------------- zone 3
.section ".rodata_z3_gfx" superfree
gfx_zona3:
.incbin "graficos/zona3.pic"
gfx_zona3_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
.ends

.section ".rodata_z3_map" superfree
map_zona3:
.incbin "graficos/zona3.map"
map_zona3_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
pal_zona3:
.incbin "graficos/zona3.pal"
pal_zona3_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
col_zona3:
.incbin "graficos/zona3.col"
.ends

;--------------------------------------------------------------- text: font, frame and dialogues
.section ".rodata_texto" superfree
gfx_texto:
.incbin "graficos/texto.pic"
gfx_texto_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
pal_texto:
.incbin "graficos/texto.pal"
pal_texto_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
dialogos:
.incbin "graficos/dialogos.bin"
.ends

;--------------------------------------------------------------- title screen
.section ".rodata_titulo_gfx" superfree
gfx_titulo:
.incbin "graficos/titulo.pic"
gfx_titulo_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
.ends

.section ".rodata_titulo_map" superfree
map_titulo:
.incbin "graficos/titulo.map"
map_titulo_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
pal_titulo:
.incbin "graficos/titulo.pal"
pal_titulo_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
.ends

;--------------------------------------------------------------- zone 4 (episode 2)
.section ".rodata_sprites_zona4" superfree
gfx_spr_zona4:
.incbin "graficos/sprites_zona4.pic"
gfx_spr_zona4_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
pal_spr_zona4:
.incbin "graficos/sprites_zona4.pal"
.ends

.section ".rodata_z4_gfx" superfree
gfx_zona4:
.incbin "graficos/zona4.pic"
gfx_zona4_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
.ends

.section ".rodata_z4_map" superfree
map_zona4:
.incbin "graficos/zona4.map"
map_zona4_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
pal_zona4:
.incbin "graficos/zona4.pal"
pal_zona4_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
col_zona4:
.incbin "graficos/zona4.col"
.ends

;--------------------------------------------------------------- zone 5 (episode 2)
.section ".rodata_sprites_zona5" superfree
gfx_spr_zona5:
.incbin "graficos/sprites_zona5.pic"
gfx_spr_zona5_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
pal_spr_zona5:
.incbin "graficos/sprites_zona5.pal"
.ends

.section ".rodata_z5_gfx" superfree
gfx_zona5:
.incbin "graficos/zona5.pic"
gfx_zona5_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
.ends

.section ".rodata_z5_map" superfree
map_zona5:
.incbin "graficos/zona5.map"
map_zona5_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
pal_zona5:
.incbin "graficos/zona5.pal"
pal_zona5_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
col_zona5:
.incbin "graficos/zona5.col"
.ends

;--------------------------------------------------------------- zone 6 (episode 2)
.section ".rodata_sprites_zona6" superfree
gfx_spr_zona6:
.incbin "graficos/sprites_zona6.pic"
gfx_spr_zona6_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
pal_spr_zona6:
.incbin "graficos/sprites_zona6.pal"
.ends

.section ".rodata_z6_gfx" superfree
gfx_zona6:
.incbin "graficos/zona6.pic"
gfx_zona6_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
.ends

.section ".rodata_z6_map" superfree
map_zona6:
.incbin "graficos/zona6.map"
map_zona6_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
pal_zona6:
.incbin "graficos/zona6.pal"
pal_zona6_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
col_zona6:
.incbin "graficos/zona6.col"
.ends

;--------------------------------------------------------------- zone 7 (expansion of episodes 1 and 2)
.section ".rodata_sprites_zona7" superfree
gfx_spr_zona7:
.incbin "graficos/sprites_zona7.pic"
gfx_spr_zona7_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
pal_spr_zona7:
.incbin "graficos/sprites_zona7.pal"
.ends

.section ".rodata_z7_gfx" superfree
gfx_zona7:
.incbin "graficos/zona7.pic"
gfx_zona7_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
.ends

.section ".rodata_z7_map" superfree
map_zona7:
.incbin "graficos/zona7.map"
map_zona7_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
pal_zona7:
.incbin "graficos/zona7.pal"
pal_zona7_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
col_zona7:
.incbin "graficos/zona7.col"
.ends

;--------------------------------------------------------------- zone 8 (expansion of episodes 1 and 2)
.section ".rodata_sprites_zona8" superfree
gfx_spr_zona8:
.incbin "graficos/sprites_zona8.pic"
gfx_spr_zona8_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
pal_spr_zona8:
.incbin "graficos/sprites_zona8.pal"
.ends

.section ".rodata_z8_gfx" superfree
gfx_zona8:
.incbin "graficos/zona8.pic"
gfx_zona8_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
.ends

.section ".rodata_z8_map" superfree
map_zona8:
.incbin "graficos/zona8.map"
map_zona8_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
pal_zona8:
.incbin "graficos/zona8.pal"
pal_zona8_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
col_zona8:
.incbin "graficos/zona8.col"
.ends

;--------------------------------------------------------------- zone 9 (inside a building)
.section ".rodata_sprites_zona9" superfree
gfx_spr_zona9:
.incbin "graficos/sprites_zona9.pic"
gfx_spr_zona9_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
pal_spr_zona9:
.incbin "graficos/sprites_zona9.pal"
.ends

.section ".rodata_z9_gfx" superfree
gfx_zona9:
.incbin "graficos/zona9.pic"
gfx_zona9_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
.ends

.section ".rodata_z9_map" superfree
map_zona9:
.incbin "graficos/zona9.map"
map_zona9_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
pal_zona9:
.incbin "graficos/zona9.pal"
pal_zona9_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
col_zona9:
.incbin "graficos/zona9.col"
.ends

;--------------------------------------------------------------- zone 10 (inside a building)
.section ".rodata_sprites_zona10" superfree
gfx_spr_zona10:
.incbin "graficos/sprites_zona10.pic"
gfx_spr_zona10_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
pal_spr_zona10:
.incbin "graficos/sprites_zona10.pal"
.ends

.section ".rodata_z10_gfx" superfree
gfx_zona10:
.incbin "graficos/zona10.pic"
gfx_zona10_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
.ends

.section ".rodata_z10_map" superfree
map_zona10:
.incbin "graficos/zona10.map"
map_zona10_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
pal_zona10:
.incbin "graficos/zona10.pal"
pal_zona10_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
col_zona10:
.incbin "graficos/zona10.col"
.ends

;--------------------------------------------------------------- zone 11 (episode 3)
.section ".rodata_sprites_zona11" superfree
gfx_spr_zona11:
.incbin "graficos/sprites_zona11.pic"
gfx_spr_zona11_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
pal_spr_zona11:
.incbin "graficos/sprites_zona11.pal"
.ends

.section ".rodata_z11_gfx" superfree
gfx_zona11:
.incbin "graficos/zona11.pic"
gfx_zona11_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
.ends

.section ".rodata_z11_map" superfree
map_zona11:
.incbin "graficos/zona11.map"
map_zona11_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
pal_zona11:
.incbin "graficos/zona11.pal"
pal_zona11_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
col_zona11:
.incbin "graficos/zona11.col"
.ends

;--------------------------------------------------------------- zone 12 (episode 3)
.section ".rodata_sprites_zona12" superfree
gfx_spr_zona12:
.incbin "graficos/sprites_zona12.pic"
gfx_spr_zona12_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
pal_spr_zona12:
.incbin "graficos/sprites_zona12.pal"
.ends

.section ".rodata_z12_gfx" superfree
gfx_zona12:
.incbin "graficos/zona12.pic"
gfx_zona12_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
.ends

.section ".rodata_z12_map" superfree
map_zona12:
.incbin "graficos/zona12.map"
map_zona12_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
pal_zona12:
.incbin "graficos/zona12.pal"
pal_zona12_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
col_zona12:
.incbin "graficos/zona12.col"
.ends

;--------------------------------------------------------------- zone 13 (episode 3)
.section ".rodata_sprites_zona13" superfree
gfx_spr_zona13:
.incbin "graficos/sprites_zona13.pic"
gfx_spr_zona13_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
pal_spr_zona13:
.incbin "graficos/sprites_zona13.pal"
.ends

.section ".rodata_z13_gfx" superfree
gfx_zona13:
.incbin "graficos/zona13.pic"
gfx_zona13_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
.ends

.section ".rodata_z13_map" superfree
map_zona13:
.incbin "graficos/zona13.map"
map_zona13_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
pal_zona13:
.incbin "graficos/zona13.pal"
pal_zona13_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
col_zona13:
.incbin "graficos/zona13.col"
.ends

;--------------------------------------------------------------- zone 14 (episode 3)
.section ".rodata_sprites_zona14" superfree
gfx_spr_zona14:
.incbin "graficos/sprites_zona14.pic"
gfx_spr_zona14_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
pal_spr_zona14:
.incbin "graficos/sprites_zona14.pal"
.ends

.section ".rodata_z14_gfx" superfree
gfx_zona14:
.incbin "graficos/zona14.pic"
gfx_zona14_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
.ends

.section ".rodata_z14_map" superfree
map_zona14:
.incbin "graficos/zona14.map"
map_zona14_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
pal_zona14:
.incbin "graficos/zona14.pal"
pal_zona14_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
col_zona14:
.incbin "graficos/zona14.col"
.ends

;--------------------------------------------------------------- zone 15 (episode 4)
.section ".rodata_sprites_zona15" superfree
gfx_spr_zona15:
.incbin "graficos/sprites_zona15.pic"
gfx_spr_zona15_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
pal_spr_zona15:
.incbin "graficos/sprites_zona15.pal"
.ends

.section ".rodata_z15_gfx" superfree
gfx_zona15:
.incbin "graficos/zona15.pic"
gfx_zona15_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
.ends

.section ".rodata_z15_map" superfree
map_zona15:
.incbin "graficos/zona15.map"
map_zona15_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
pal_zona15:
.incbin "graficos/zona15.pal"
pal_zona15_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
col_zona15:
.incbin "graficos/zona15.col"
.ends

;--------------------------------------------------------------- zone 16 (episode 4)
.section ".rodata_sprites_zona16" superfree
gfx_spr_zona16:
.incbin "graficos/sprites_zona16.pic"
gfx_spr_zona16_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
pal_spr_zona16:
.incbin "graficos/sprites_zona16.pal"
.ends

.section ".rodata_z16_gfx" superfree
gfx_zona16:
.incbin "graficos/zona16.pic"
gfx_zona16_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
.ends

.section ".rodata_z16_map" superfree
map_zona16:
.incbin "graficos/zona16.map"
map_zona16_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
pal_zona16:
.incbin "graficos/zona16.pal"
pal_zona16_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
col_zona16:
.incbin "graficos/zona16.col"
.ends

;--------------------------------------------------------------- zone 17 (episode 5: frozen in light; graphics of zone 1)
.section ".rodata_sprites_zona17" superfree
gfx_spr_zona17:
.incbin "graficos/sprites_zona17.pic"
gfx_spr_zona17_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
pal_spr_zona17:
.incbin "graficos/sprites_zona17.pal"
.ends

.section ".rodata_z17_pal" superfree
pal_zona17:
.incbin "graficos/zona17.pal"
pal_zona17_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
.ends

;--------------------------------------------------------------- zone 18 (episode 5: frozen in light; graphics of zone 0)
.section ".rodata_sprites_zona18" superfree
gfx_spr_zona18:
.incbin "graficos/sprites_zona18.pic"
gfx_spr_zona18_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
pal_spr_zona18:
.incbin "graficos/sprites_zona18.pal"
.ends

.section ".rodata_z18_pal" superfree
pal_zona18:
.incbin "graficos/zona18.pal"
pal_zona18_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
.ends

;--------------------------------------------------------------- zone 19 (episode 6)
.section ".rodata_sprites_zona19" superfree
gfx_spr_zona19:
.incbin "graficos/sprites_zona19.pic"
gfx_spr_zona19_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
pal_spr_zona19:
.incbin "graficos/sprites_zona19.pal"
.ends

.section ".rodata_z19_gfx" superfree
gfx_zona19:
.incbin "graficos/zona19.pic"
gfx_zona19_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
.ends

.section ".rodata_z19_map" superfree
map_zona19:
.incbin "graficos/zona19.map"
map_zona19_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
pal_zona19:
.incbin "graficos/zona19.pal"
pal_zona19_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
col_zona19:
.incbin "graficos/zona19.col"
pal_zona19n:
.incbin "graficos/zona19n.pal"
.ends

;--------------------------------------------------------------- zone 20 (episode 6)
.section ".rodata_sprites_zona20" superfree
gfx_spr_zona20:
.incbin "graficos/sprites_zona20.pic"
gfx_spr_zona20_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
pal_spr_zona20:
.incbin "graficos/sprites_zona20.pal"
.ends

.section ".rodata_z20_gfx" superfree
gfx_zona20:
.incbin "graficos/zona20.pic"
gfx_zona20_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
.ends

.section ".rodata_z20_map" superfree
map_zona20:
.incbin "graficos/zona20.map"
map_zona20_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
pal_zona20:
.incbin "graficos/zona20.pal"
pal_zona20_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
col_zona20:
.incbin "graficos/zona20.col"
.ends

;--------------------------------------------------------------- zone 21 (episode 6)
.section ".rodata_sprites_zona21" superfree
gfx_spr_zona21:
.incbin "graficos/sprites_zona21.pic"
gfx_spr_zona21_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
pal_spr_zona21:
.incbin "graficos/sprites_zona21.pal"
.ends

.section ".rodata_z21_gfx" superfree
gfx_zona21:
.incbin "graficos/zona21.pic"
gfx_zona21_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
.ends

.section ".rodata_z21_map" superfree
map_zona21:
.incbin "graficos/zona21.map"
map_zona21_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
pal_zona21:
.incbin "graficos/zona21.pal"
pal_zona21_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
col_zona21:
.incbin "graficos/zona21.col"
pal_zona21n:
.incbin "graficos/zona21n.pal"
.ends

;--------------------------------------------------------------- zone 22 (episode 6)
.section ".rodata_sprites_zona22" superfree
gfx_spr_zona22:
.incbin "graficos/sprites_zona22.pic"
gfx_spr_zona22_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
pal_spr_zona22:
.incbin "graficos/sprites_zona22.pal"
.ends

.section ".rodata_z22_gfx" superfree
gfx_zona22:
.incbin "graficos/zona22.pic"
gfx_zona22_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
.ends

.section ".rodata_z22_map" superfree
map_zona22:
.incbin "graficos/zona22.map"
map_zona22_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
pal_zona22:
.incbin "graficos/zona22.pal"
pal_zona22_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
col_zona22:
.incbin "graficos/zona22.col"
pal_zona22n:
.incbin "graficos/zona22n.pal"
.ends

;--------------------------------------------------------------- zone 23 (episode 7)
.section ".rodata_sprites_zona23" superfree
gfx_spr_zona23:
.incbin "graficos/sprites_zona23.pic"
gfx_spr_zona23_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
pal_spr_zona23:
.incbin "graficos/sprites_zona23.pal"
.ends

.section ".rodata_z23_gfx" superfree
gfx_zona23:
.incbin "graficos/zona23.pic"
gfx_zona23_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
.ends

.section ".rodata_z23_map" superfree
map_zona23:
.incbin "graficos/zona23.map"
map_zona23_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
pal_zona23:
.incbin "graficos/zona23.pal"
pal_zona23_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
col_zona23:
.incbin "graficos/zona23.col"
pal_zona23n:
.incbin "graficos/zona23n.pal"
.ends

;--------------------------------------------------------------- zone 24 (episode 7)
.section ".rodata_sprites_zona24" superfree
gfx_spr_zona24:
.incbin "graficos/sprites_zona24.pic"
gfx_spr_zona24_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
pal_spr_zona24:
.incbin "graficos/sprites_zona24.pal"
.ends

.section ".rodata_z24_gfx" superfree
gfx_zona24:
.incbin "graficos/zona24.pic"
gfx_zona24_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
.ends

.section ".rodata_z24_map" superfree
map_zona24:
.incbin "graficos/zona24.map"
map_zona24_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
pal_zona24:
.incbin "graficos/zona24.pal"
pal_zona24_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
col_zona24:
.incbin "graficos/zona24.col"
pal_zona24n:
.incbin "graficos/zona24n.pal"
.ends

;--------------------------------------------------------------- zone 25 (episode 7)
.section ".rodata_sprites_zona25" superfree
gfx_spr_zona25:
.incbin "graficos/sprites_zona25.pic"
gfx_spr_zona25_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
pal_spr_zona25:
.incbin "graficos/sprites_zona25.pal"
.ends

.section ".rodata_z25_gfx" superfree
gfx_zona25:
.incbin "graficos/zona25.pic"
gfx_zona25_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
.ends

.section ".rodata_z25_map" superfree
map_zona25:
.incbin "graficos/zona25.map"
map_zona25_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
pal_zona25:
.incbin "graficos/zona25.pal"
pal_zona25_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
col_zona25:
.incbin "graficos/zona25.col"
pal_zona25n:
.incbin "graficos/zona25n.pal"
.ends

;--------------------------------------------------------------- zone 26 (episode 7)
.section ".rodata_sprites_zona26" superfree
gfx_spr_zona26:
.incbin "graficos/sprites_zona26.pic"
gfx_spr_zona26_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
pal_spr_zona26:
.incbin "graficos/sprites_zona26.pal"
.ends

.section ".rodata_z26_gfx" superfree
gfx_zona26:
.incbin "graficos/zona26.pic"
gfx_zona26_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
.ends

.section ".rodata_z26_map" superfree
map_zona26:
.incbin "graficos/zona26.map"
map_zona26_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
pal_zona26:
.incbin "graficos/zona26.pal"
pal_zona26_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
col_zona26:
.incbin "graficos/zona26.col"
pal_zona26n:
.incbin "graficos/zona26n.pal"
.ends

;--------------------------------------------------------------- zone 27 (episode 8)
.section ".rodata_sprites_zona27" superfree
gfx_spr_zona27:
.incbin "graficos/sprites_zona27.pic"
gfx_spr_zona27_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
pal_spr_zona27:
.incbin "graficos/sprites_zona27.pal"
.ends

.section ".rodata_z27_gfx" superfree
gfx_zona27:
.incbin "graficos/zona27.pic"
gfx_zona27_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
.ends

.section ".rodata_z27_map" superfree
map_zona27:
.incbin "graficos/zona27.map"
map_zona27_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
pal_zona27:
.incbin "graficos/zona27.pal"
pal_zona27_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
col_zona27:
.incbin "graficos/zona27.col"
pal_zona27n:
.incbin "graficos/zona27n.pal"
.ends

;--------------------------------------------------------------- zone 28 (episode 8)
.section ".rodata_sprites_zona28" superfree
gfx_spr_zona28:
.incbin "graficos/sprites_zona28.pic"
gfx_spr_zona28_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
pal_spr_zona28:
.incbin "graficos/sprites_zona28.pal"
.ends

.section ".rodata_z28_gfx" superfree
gfx_zona28:
.incbin "graficos/zona28.pic"
gfx_zona28_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
.ends

.section ".rodata_z28_map" superfree
map_zona28:
.incbin "graficos/zona28.map"
map_zona28_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
pal_zona28:
.incbin "graficos/zona28.pal"
pal_zona28_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
col_zona28:
.incbin "graficos/zona28.col"
pal_zona28n:
.incbin "graficos/zona28n.pal"
pal_zona28a:
.incbin "graficos/zona28a.pal"
.ends

;--------------------------------------------------------------- zone 29 (episode 8: Brezal at dawn, the map of the village)
.section ".rodata_sprites_zona29" superfree
gfx_spr_zona29:
.incbin "graficos/sprites_zona29.pic"
gfx_spr_zona29_end:
.db 0 ; (so the label never falls just past the end of a ROM bank: $10000 does not fit in 16 bits)
pal_spr_zona29:
.incbin "graficos/sprites_zona29.pal"
.ends

.section ".rodata_z29_pal" superfree
pal_zona29:
.incbin "graficos/zona29.pal"
pal_zona29_end:
.db 0
.ends
