#!/bin/sh
# Generates src/bancos_sonido.h from the soundbank.asm that smconv makes.
# Uso: sh herramientas/bancos_sonido.sh sonido/soundbank.asm src/bancos_sonido.h
# The soundbank takes up one or more 32 KB banks (SOUNDBANK__0, SOUNDBANK__1...) and they
# have to be registered with spcSetBank from last to first.
entrada="$1"
salida="$2"
etiquetas=$(grep -o '^SOUNDBANK__[0-9]*' "$entrada")
{
  echo "// GENERADO por herramientas/bancos_sonido.sh a partir de $entrada: no editar a mano."
  for b in $etiquetas; do echo "extern char $b;"; done
  echo "#define REGISTRAR_SOUNDBANK() \\"
  echo "    { \\"
  for b in $(echo "$etiquetas" | sort -r); do echo "        spcSetBank(&$b); \\"; done
  echo "    }"
} > "$salida"
