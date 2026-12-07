# Runs the automated tests of the ROM in Mesen (without a window) and shows the result.
# Uso:  powershell -ExecutionPolicy Bypass -File pruebas\ejecutar_pruebas.ps1
# Each .lua script plays automatically and returns its result as the exit code.
#
# Before each script it adds a header with:
#  - DIR: memory addresses of the game variables, read from juego.sym (so they
#    don't have to be updated by hand when the code changes)
#  - USAR_PRELUDIO(delay): presses Start on the title, waits for the game and closes the
#    intro; then sets PARTIDA_LISTA = true

$carpeta = $PSScriptRoot
$raiz = Split-Path $carpeta -Parent
$rom = Join-Path $raiz "juego.sfc"
$mesen = "D:\snesdev\mesen\Mesen.exe"

# ---- header: addresses + preamble
$lineas = @("DIR = {}")
foreach ($l in Get-Content (Join-Path $raiz "juego.sym")) {
    if ($l -match '^007e([0-9a-f]{4}) ([A-Za-z_][A-Za-z0-9_]*)$') { $lineas += "DIR.$($Matches[2]) = 0x$($Matches[1])" }
}
$lineas += @'
PARTIDA_LISTA = false
function USAR_PRELUDIO(retraso)
  local fase, t, W = 0, 0, emu.memType.snesWorkRam
  retraso = retraso or 0
  emu.addEventCallback(function()
    if PARTIDA_LISTA then return end
    if fase == 0 and t >= retraso then emu.setInput({start = true}, 0)
    elseif fase == 2 and (t % 16) < 2 then emu.setInput({a = true}, 0) end
  end, emu.eventType.inputPolled)
  emu.addEventCallback(function()
    if PARTIDA_LISTA then return end
    t = t + 1
    if fase == 0 and t > retraso and emu.readWord(DIR.heroeX, W) == 248 and emu.read(DIR.zona, W) == 0 then fase = 1; t = 0
    elseif fase == 1 and t > 150 then fase = 2; t = 0
    elseif fase == 2 and emu.read(DIR.dialogoActivo, W) == 0 then fase = 3; t = 0
    elseif fase == 3 and t > 5 then PARTIDA_LISTA = true end
  end, emu.eventType.endFrame)
end
'@
$cabecera = ($lineas -join "`n") + "`n"

function Ejecutar($lua) {
    $temporal = Join-Path $env:TEMP "prueba_$lua"
    [IO.File]::WriteAllText($temporal, $cabecera + [IO.File]::ReadAllText((Join-Path $carpeta $lua)))
    $p = Start-Process $mesen -ArgumentList "--testrunner", "`"$rom`"", "`"$temporal`"" -PassThru -NoNewWindow
    $null = $p.Handle
    if (-not $p.WaitForExit(240000)) { $p.Kill(); return -1 }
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

# Lets you run just one test:  ejecutar_pruebas.ps1 episodio1
$solo = $args[0]
$total = 0
function Toca($nombre) { return (-not $solo) -or ($solo -eq $nombre) }

if (Toca "titulo") {
    "Pantalla de titulo"
    $total += Mostrar (Ejecutar "titulo.lua") @("logo dorado en pantalla", "sin corazones antes de empezar", "vida a 0 antes de empezar", "PULSA START se ve", "PULSA START parpadea", "Start empieza la partida", "corazones en la partida", "el texto del titulo desaparece")
}
if (Toca "zonas") {
    "Zonas y camara"
    $total += Mostrar (Ejecutar "zonas.lua") @("inicio en el bosque con la camara bien", "pantalla encendida", "la camara hace scroll", "llega a la aldea", "aldea con plaza en pantalla", "vuelve al bosque", "entra en la cueva", "cueva con suelo en pantalla", "heroe en la entrada de la cueva")
}
if (Toca "dialogo") {
    "Dialogos"
    $total += Mostrar (Ejecutar "dialogo.lua") @("llega a la aldea", "A junto al anciano abre el dialogo", "marco dorado", "letras blancas", "el heroe no se mueve al hablar", "A pasa paginas y cierra", "la caja desaparece", "el anciano se ve")
}
if (Toca "combate") {
    "Combate y movimiento"
    $total += Mostrar (Ejecutar "combate.lua") @("enemigo en el borde izquierdo bien dibujado", "doble toque activa correr", "corriendo avanza el doble", "ataque normal: un solo golpe", "pinchazo y tajo encadenados: la espada barre al menos 3 angulos", "mantener B carga el ataque", "al soltar B hace el giro", "el giro golpea a ambos lados con 2 de dano", "la estela se ve en pantalla")
}
if (Toca "sonido") {
    "Sonido"
    $total += Mostrar (Ejecutar "sonido.lua") @("musica del titulo", "en el titulo suenan 3+ voces", "musica del bosque al empezar", "en el bosque suenan 2+ voces", "al atacar suena el efecto (voz 7)", "musica de la aldea al llegar", "en la aldea suena la musica")
}
if (Toca "episodio1") {
    "Episodio 1 completo"
    $total += Mostrar (Ejecutar "episodio1.lua") @("galeria: llave conseguida", "la puerta se abre con la llave", "contenedor de corazon: vida maxima 8", "santuario: Pip pide ayuda y empieza el jefe (musica)", "el jefe lanza esquirlas", "el Guardian se ve en pantalla", "con el pecho cerrado la espada rebota", "el Guardian cae con el pecho abierto", "Pip rescatado", "Luz de Ambar conseguida", "pantalla de FIN DEL EPISODIO", "sigue al episodio 2 (tarjeta y Brezal)", "galeria: los cristales se apagan si se acaba el tiempo", "galeria: la barrera cierra el paso y los tres cristales la abren")
}
if (Toca "episodio2") {
    "Episodio 2 completo"
    $total += Mostrar (Ejecutar "episodio2.lua") @("se elige el episodio 2 en el titulo y empieza en Brezal", "llega al lago cruzando el Juncal", "Bruno lleva al templo en barca", "brazalete de raiz conseguido", "el primer bloque se empuja", "tres bloques sobre las tres placas: la reja se abre", "aparece Nyra, se va y salen las lechuzas", "estanque: empieza la Anguila (musica)", "la Anguila escupe gotas", "la Anguila se ve en pantalla", "la Anguila cae con la cabeza fuera", "Luz de Rocio conseguida", "pantalla de FIN DEL EPISODIO 2", "Juncal: la zarza cierra el paso y la espada la corta", "Juncal: el hongo escupe esporas", "Odo: mision de las ranas y premio", "templo: la estatua se queda quieta si la miras y avanza si no")
}
if (Toca "episodio3") {
    "Episodio 3 completo"
    $total += Mostrar (Ejecutar "episodio3.lua") @("se elige el episodio 3 en el titulo y empieza en Brezal", "llega a las ruinas por la ladera", "sin linterna la galeria esta a oscuras", "linterna del Alba conseguida", "reloj de sol: en mal orden las piedras se apagan", "reloj de sol: alba, mediodia y ocaso abren la puerta del sol", "con la linterna la galeria se ve", "muro falso: pasadizo y cofre con 50 monedas", "Centinela: empieza el jefe (musica)", "el Centinela lanza piedras", "de frente la espada rebota", "por la espalda cae; aparece Nyra", "duelo con Nyra: se rinde", "Luz de Piedra conseguida", "pantalla de FIN DEL EPISODIO 3", "un golpe en el ojo deja ciego al Centinela")
}
if (Toca "tienda") {
    "Tienda, equipo y hostal"
    $total += Mostrar (Ejecutar "tienda.lua") @("la estanteria de la herreria ofrece su arma", "comprar la espada de hierro en la estanteria", "Bram forja la espada de cuarzo (con 5 cristales)", "la hoja de la espada cambia de color", "menu de equipo: cambiar de arma", "recoger una moneda", "dentro del hostal: descansar y guardar (SRAM)", "CONTINUAR en el titulo vuelve al hostal")
}
if (Toca "escudo_arco") {
    "Escudo y arco"
    $total += Mostrar (Ejecutar "escudo_arco.lua") @("una flecha cruza el estanque y acierta en la diana", "la diana da un contenedor de corazon", "el escudo alzado para al escarabajo sin herir", "sin escudo el escarabajo hiere", "corriendo con el escudo: el escarabajo sale despedido y aturdido", "comprar el escudo de roble", "comprar el arco y 20 flechas", "comprar 10 flechas; contador en el HUD", "Bram refuerza el escudo", "parada justa: la esquirla vuelve", "escudo alzado antes: la esquirla solo se para")
}
if (Toca "episodio4") {
    "Episodio 4 completo"
    $total += Mostrar (Ejecutar "episodio4.lua") @("se elige el episodio 4 en el titulo y empieza en Brezal", "llega al sendero de la montana", "botas de viento conseguidas", "andando no se cruza el abismo", "corriendo con las botas se salta el abismo", "las rachas de viento empujan al heroe", "la cabra embiste si te alineas con ella", "se salta el segundo abismo y se llega a la cumbre", "Nyra cuenta la verdad y empieza el duelo (5 de vida)", "Nyra cae al vacio", "Luz de Viento conseguida", "pantalla de FIN DEL EPISODIO 4")
}
if (Toca "episodio5") {
    "Episodio 5 completo"
    $total += Mostrar (Ejecutar "episodio5.lua") @("se elige el episodio 5 y Brezal esta congelado en luz blanca", "Tobias crea el Reflejo (6 de vida)", "el Reflejo se mueve como tu reflejo en la plaza", "la espada rebota en el Reflejo (y sale la pista)", "el Reflejo copia tu tajo", "el Reflejo copia tu giro y se queda agotado", "agotado recibe el golpe y se rompe", "Tobias se va", "el bosque tambien esta congelado", "Pip sale de la cueva", "Nyra abre la Bruma: FIN DEL EPISODIO 5")
}
if (Toca "episodio6") {
    "Episodio 6 completo"
    $total += Mostrar (Ejecutar "episodio6.lua") @("se elige el episodio 6 y empieza en la llanura helada", "sin el manto no se cambia a la noche", "llega a Velaluna", "Nyra da el manto del Ocaso", "de noche el fondo se oscurece", "de noche las zarzas de sombra cierran el paso", "de dia no hay zarzas, pero tampoco puente", "de noche se cruza el puente de sombra", "llega al bosque de cristal", "llega a la guarida del Lobo", "empieza el Lobo del Invierno Largo (6 de vida)", "de dia la espada rebota en el Lobo", "de noche la espada lo hiere", "el Lobo se calma: FIN DEL EPISODIO 6", "la embestida va a 2 pixeles por fotograma", "aturdido contra la roca, la espada entra de dia")
}
if (Toca "episodio7") {
    "Episodio 7 completo"
    $total += Mostrar (Ejecutar "episodio7.lua") @("se elige el episodio 7 y empieza en las raices", "de dia las raices dormidas cierran el paso", "de noche las raices se apartan", "de dia la espada rebota en el cristal de Marta", "de noche se rompe: Marta libre y te cura", "de dia el bloque se para en la grieta", "de noche el bloque cruza el puente hasta la placa", "la reja se abre: llega a la sala de Maren", "empieza Maren (4 de vida)", "el pilar equivocado lanza esquirlas", "de noche su pilar la delata: sale aturdida", "fuera del pilar recibe el golpe y huye trayendo el dia", "Maren cae y Nyra queda herida", "llega a los cimientos", "de dia no hay plataforma a la que saltar", "de noche se salta a la plataforma de sombra y al otro lado", "Bram libre: espada de cuarzo", "de dia las raices cierran el cofre", "de noche se abre el cofre (corazon)", "empieza Corvin (6 de vida)", "de dia te encara: el escudo para la espada", "de noche se gira despacio: por detras la espada entra", "Corvin cae: FIN DEL EPISODIO 7")
}
if (Toca "episodio8") {
    "Episodio 8 completo"
    $total += Mostrar (Ejecutar "episodio8.lua") @("se elige el episodio 8 y empieza en la torre (espada de cuarzo)", "andando, la grieta corta el paso", "corriendo con las botas se salta la grieta", "de dia el bloque se para ante el puente", "de noche cruza el puente y las zarzas lo paran", "de dia sube hasta la placa: la reja se abre", "llega a la cima", "empieza el Custodio del Alba (fase 1)", "fase 1: su sol no deja hacer de noche y la espada rebota", "tras su embestida se queda apagado: la espada entra", "fase 2: el sol se hincha", "fase 2: de dia la espada rebota", "fase 2: de noche la espada entra", "su destello trae el dia", "fase 3: solo queda Tobias, sin fuerzas", "se habla con Tobias", "el manto devuelve la luz al cielo: Brezal al amanecer", "Nyra en la plaza: FIN")
}
if (Toca "enemigos") {
    "Enemigos y arboles"
    $total += Mostrar (Ejecutar "enemigos.lua") @("dos enemigos que persiguen no se montan uno encima del otro", "un enemigo vencido no reaparece mientras sigues en la zona", "al volver a entrar en la zona los enemigos estan otra vez", "bajando hacia un arbol los pies se paran antes de la copa")
}
if (Toca "sprites") {
    "Sprites en pantalla"
    $c = Ejecutar "sprites.lua"
    $valores = @(($c -band 255), (($c -shr 8) -band 255), (($c -shr 16) -band 255), (($c -shr 24) -band 127))
    $nombres = @("piel del heroe", "caparazon del escarabajo", "corazones", "hoja de la espada al atacar")
    for ($k = 0; $k -lt 4; $k++) {
        $ok = $valores[$k] -gt 0
        if (-not $ok) { $total++ }
        Write-Host ("  {0} {1} ({2} pixeles)" -f $(if ($ok) { "OK   " } else { "FALLA" }), $nombres[$k], $valores[$k])
    }
}

""
if ($total -eq 0) { "Todas las pruebas pasan." } else { "Fallan $total comprobaciones." }
