# Runs the automated tests of the ROM in Mesen (without a window) and shows the result.
# Uso:  powershell -ExecutionPolicy Bypass -File pruebas\ejecutar_pruebas.ps1
# Each .lua script plays automatically and returns its result as the exit code.

$carpeta = $PSScriptRoot
$rom = Join-Path (Split-Path $carpeta -Parent) "juego.sfc"
$mesen = "D:\snesdev\mesen\Mesen.exe"

function Ejecutar($lua) {
    $p = Start-Process $mesen -ArgumentList "--testrunner", "`"$rom`"", "`"$(Join-Path $carpeta $lua)`"" -PassThru -NoNewWindow
    $null = $p.Handle
    if (-not $p.WaitForExit(180000)) { $p.Kill(); return -1 }
    return $p.ExitCode
}
function Mostrar($c, $nombres) {
    $fallos = 0
    for ($k = 0; $k -lt $nombres.Count; $k++) {
        $ok = ($c -ge 0) -and ($c -band (1 -shl $k))
        if (-not $ok) { $fallos++ }
        Write-Host ("  {0} {1}" -f $(if ($ok) { "OK   " } else { "FALLA" }), $nombres[$k])
    }
    return $fallos
}

$total = 0
"Pantalla de titulo"
$total += Mostrar (Ejecutar "titulo.lua") @("logo dorado en pantalla", "sin corazones antes de empezar", "vida a 0 antes de empezar", "PULSA START se ve", "PULSA START parpadea", "Start empieza la partida", "corazones en la partida", "el texto del titulo desaparece")
"Zonas y camara"
$total += Mostrar (Ejecutar "zonas.lua") @("inicio en el bosque con la camara bien", "pantalla encendida", "la camara hace scroll", "llega a la aldea", "aldea con plaza en pantalla", "vuelve al bosque", "entra en la cueva", "cueva con suelo en pantalla", "heroe en la entrada de la cueva")
"Dialogos"
$total += Mostrar (Ejecutar "dialogo.lua") @("llega a la aldea", "A junto al anciano abre el dialogo", "marco dorado", "letras blancas", "el heroe no se mueve al hablar", "A pasa paginas y cierra", "la caja desaparece", "el anciano se ve")
"Combate y movimiento"
$total += Mostrar (Ejecutar "combate.lua") @("enemigo en el borde izquierdo bien dibujado", "doble toque activa correr", "corriendo avanza el doble", "ataque normal: un solo golpe", "la espada barre al menos 3 angulos", "mantener B carga el ataque", "al soltar B hace el giro", "el giro golpea a ambos lados con 2 de dano", "la estela se ve en pantalla")
"Sonido"
$total += Mostrar (Ejecutar "sonido.lua") @("musica del titulo", "en el titulo suenan 3+ voces", "musica del bosque al empezar", "en el bosque suenan 2+ voces", "al atacar suena el efecto (voz 7)", "musica de la aldea al llegar", "en la aldea suena la musica")
"Sprites en pantalla"
$c = Ejecutar "sprites.lua"
$valores = @(($c -band 255), (($c -shr 8) -band 255), (($c -shr 16) -band 255), (($c -shr 24) -band 127))
$nombres = @("piel del heroe", "caparazon del escarabajo", "corazones", "hoja de la espada al atacar")
for ($k = 0; $k -lt 4; $k++) {
    $ok = $valores[$k] -gt 0
    if (-not $ok) { $total++ }
    "  {0} {1} ({2} pixeles)" -f $(if ($ok) { "OK   " } else { "FALLA" }), $nombres[$k], $valores[$k]
}

""
if ($total -eq 0) { "Todas las pruebas pasan." } else { "Fallan $total comprobaciones." }
