# Diseño

*Borrador. Falta la revisión del equipo.*

Reglas que cumplen todos los módulos. La evidencia de cada regla está en [`propuesta/referencias.md`](../propuesta/referencias.md); entre paréntesis va la sección.

## Pedagogía

1. **Guiar, no dejar explorar a ciegas** (sec. 3). Cada experimento llega con retos de *predecir → observar → explicar*. Un experimento abierto sin pregunta no basta.
2. **La retroalimentación explica la causa** (sec. 4). Decir solo «correcto» o «incorrecto» no sirve: la respuesta dice por qué, con la fórmula o con lo que se oye.
3. **Cada módulo abre recuperando el anterior** (sec. 3, narrativa acumulativa). La primera pregunta se responde con algo del módulo previo, sin mirarlo.
4. **Fragmentos cortos** (sec. 3). El sonido desaparece apenas se oye, así que los audios son cortos, repetibles y se pueden comparar A/B.
5. **Fórmula junto a su efecto** (sec. 3). La ecuación, la gráfica y el sonido cambian en el mismo instante y en la misma zona de la pantalla.
6. **Cuidar las concepciones erróneas** (sec. 3). Cada analogía musical se revisa contra los errores documentados. En [modulos.md](modulos.md) cada módulo lista sus riesgos.
7. **Primero el concepto, después la música.** No se entra directamente con una pieza musical, porque una señal musical es compleja y tapa el fenómeno que se quiere enseñar. Cada módulo empieza por sus objetivos de aprendizaje y por el concepto con la señal más simple que lo muestra: un tono puro, un pulso, una cuadrada. La música llega al final, como aplicación: reconocer en sonido real lo que ya se entendió con la señal simple. La canción del estudiante se escribe al empezar el recorrido, pero como partitura; en cada módulo se oye al final.
8. **Objetivos declarados.** Cada módulo declara sus objetivos de aprendizaje al empezar, para que el estudiante sepa qué podrá hacer al terminar. Los objetivos están en [modulos.md](modulos.md).

## Modelo de lección: escenas guiadas

Las lecciones toman como modelo **Ponder**, el sistema con el que el mod Create de Minecraft enseña sus máquinas dentro del juego. Es una referencia de interacción, no de estética, y no es evidencia: se adopta porque cumple de forma concreta las reglas de pedagogía de arriba.

### Qué se toma de Ponder

Una **escena** es una simulación real con un **guion**: instrucciones que corren en orden sobre el experimento vivo. No es un video ni una animación grabada.

| Ponder | En una escena de e^jω a 8 bits | Regla |
|---|---|---|
| La escena simula la máquina de verdad | El experimento corre el núcleo DSP real; lo que se ve y se oye es el algoritmo probado | Visión, restricciones |
| La estructura aparece por partes, cuando el texto la nombra | La ecuación, las gráficas y el sonido se revelan paso a paso, no todo de una vez | Pedagogía 4 |
| El texto apunta a un punto de la escena | Cada anotación apunta al término de la ecuación, a la zona de la gráfica o a la raya del espectro de la que habla | Pedagogía 5 |
| Los colores tienen significado (entrada, salida, rápido, lento) | La paleta es semántica: un color por papel (señal original, señal procesada, error, alias…), igual en todos los módulos | Interfaz 1 |
| Indicador de acción («clic aquí», con el objeto en la mano) | Indicador sobre el control que el estudiante debe mover | Pedagogía 1 |
| Pausas explícitas entre pasos | Silencio y quietud entre pasos para mirar y oír antes del siguiente texto | Pedagogía 4 |
| Marcas de capítulo en el guion | Cada paso es un punto al que se puede volver sin repetir toda la escena | Pedagogía 4 |
| Pausar e identificar (Q) | Al pausar, pasar el cursor sobre un armónico, un alias, un bin o un símbolo dice qué es | Pedagogía 2 |
| Repetir (S) y escena anterior o siguiente (A, D) | Repetir el fragmento y navegar los pasos con el teclado | Pedagogía 4 |
| Varias escenas por objeto, de simple a avanzada | Varios pasos por módulo, que heredan del anterior | Pedagogía 3 |
| Se abre manteniendo una tecla sobre el objeto | Se puede abrir la escena de un concepto desde donde aparece; por ejemplo, desde el símbolo f_s en otro módulo | Pedagogía 3 |
| Textos de una línea, de 2 a 3 segundos | Anotaciones de una frase; si necesita más, es otro paso | Pedagogía 4 |

### Qué se cambia: de mirar a predecir

En Ponder el jugador **mira**. Aquí el estudiante debe **predecir y actuar** (Pedagogía 1), así que cada paso de una escena sigue este ciclo:

1. **Mostrar.** El guion presenta el fenómeno con anotaciones, al estilo Ponder.
2. **Predecir.** La escena se detiene y plantea un reto antes de mover el parámetro. Por ejemplo: «si bajas f_s a 8 kHz, ¿dónde se oirá el tono de 5 kHz?».
3. **Actuar.** El indicador señala el control y el estudiante lo mueve; la escena no avanza por sí sola.
4. **Explicar.** La anotación apunta a la causa en la gráfica y en la ecuación, tanto si acertó como si no (Pedagogía 2).

Después del ciclo, el estudiante puede explorar el experimento libremente antes de pasar al siguiente paso.

### Implicaciones para el código

- El guion es **declarativo**: una lista de instrucciones (mostrar, anotar, esperar, pedir acción, reto, marca de capítulo) que se puede leer y revisar sin entender el código del experimento. Así el equipo revisa el contenido de una lección sin leer TypeScript.
- Los experimentos deben exponer **puntos de anclaje** con nombre (un término de la ecuación, una raya del espectro, un control) a los que puedan apuntar las anotaciones.
- La escena se puede **pausar, repetir y saltar a una marca** sin perder el estado del experimento.
- Al volver a una marca, los retos ya resueltos aparecen resueltos y no se vuelven a pedir. El estudiante puede rehacerlos si quiere, pero no se le obliga.

Referencias de Ponder: [wiki de Create, «Internal — Ponder UI»](https://github.com/Creators-of-Create/Create/wiki/Internal---Ponder-UI) (cómo se escribe un guion), [Ponder for KubeJS](https://kubejs.com/wiki/addons/ponder-for-kubejs) (instrucciones de texto, indicadores y marcas de capítulo) y [Another Create Wiki, «Ponder Index»](https://project-vyre.github.io/another-create-wiki/docs/wiki_content/home_ponder) (controles del jugador).

## Interfaz

### Ambiente: se siente como un videojuego

La interfaz **no es un LMS plano** de tarjetas, listas y botones de formulario. Debe sentirse como estar dentro del taller de Stereo, en un videojuego de 8 bits. El ambiente lo da la propia interfaz, no la decoración agregada: el marco, los menús, la navegación, las transiciones y el sonido de los controles.

Esto no contradice la evidencia, porque se separan dos zonas:

- **El marco**, todo lo que rodea al experimento: menú de módulos, barra de pasos, paneles, cuadros de diálogo, transiciones entre pantallas. Aquí vive el ambiente de juego. El diseño emocional mejora la comprensión (sec. 4, Brom et al.).
- **La zona de estudio**, donde están la ecuación, las gráficas y el experimento. Aquí no va nada que no enseñe, porque los detalles atractivos e irrelevantes empeoran el aprendizaje (sec. 4, Sundararajan y Adesope).

### Estilo: un taller steampunk en pixel art

El taller tiene un acabado **steampunk**, dibujado en pixel art de 8 bits. Las dos zonas tienen dos materiales distintos:

- **El marco es el taller.** Madera del banco; latón y cobre en marcos, remaches, perillas y medidores de aguja; tuberías y engranajes en los bordes. Papel amarillento y lápiz para los planos, la hoja de taller y las etiquetas; la tela, el trapito y la caja de los tornillos. La luz es cálida, ámbar: es la misma luz con la que se enciende un bloque del chip en los planos (M1-E11).
- **La zona de estudio son las pantallas de los instrumentos.** El osciloscopio, el analizador y el fasorscopio son pantallas de fósforo sobre fondo oscuro, dentro de un marco de latón. Adentro solo va lo que enseña: trazas, rayas, la ecuación en vivo y las anotaciones. La paleta semántica vive solo aquí. La paleta actual del prototipo (fondo oscuro y trazas de colores vivos, `web/src/lib/graficas/paleta.ts`) encaja como fósforo y se conserva para las pantallas.

El **marco de latón de cada pantalla es la frontera** entre las dos zonas: hasta el marco hay ambiente; adentro, nada decorativo (Interfaz 1).

Límites del estilo:

- **Nada se mueve junto a una gráfica.** Los engranajes, el vapor o las agujas decorativas están quietos mientras hay un experimento en pantalla. El marco solo se anima en las transiciones y en los momentos de la historia (un bloque que se enciende, un gesto de Stereo).
- **El steampunk es el acabado, no la técnica.** Lo que se construye sigue siendo una consola de 8 bits con su cartucho, su casete y su televisor de pruebas, y el chip se comporta como los de la época (narrativa, regla 6). Ningún instrumento hace algo físicamente distinto por ser de latón.
- **Legibilidad primero.** El texto de los diálogos y de la ecuación usa la fuente de lectura (Atkinson Hyperlegible) sobre un fondo liso, papel u oscuro; la fuente pixel queda para títulos y rótulos cortos.
- **Nada de aspecto ajeno.** El taller no imita el aspecto de ningún juego, consola o franquicia steampunk real (narrativa, regla 7).

### Navegación

- **Pantalla de inicio:** «Pulsa para empezar». Ese primer clic habilita el sonido (ver [Sonido](#sonido), regla 4).
- **El menú es el taller:** una fila de mesas, una por módulo, cada una con su instrumento (M0-E03). Ninguna tiene candado; el orden recomendado se ve en la fila, «como los pisos de una torre». Se recorre con el ratón o con el teclado.
- **El progreso son los planos de la EJW-8** (M0-E14): un papel amarillento dibujado a lápiz, con una silueta por bloque. Una silueta vacía tiene su «?»; al encenderse se llena de luz cálida, el estudiante borra el «?» con la goma y se ilumina su hilo en la cinta de cables hacia el zócalo (M1-E11). No hay otro indicador de progreso (Interfaz 2).
- **Transiciones** cortas entre mesas y pasos, que no hagan esperar.
- **Controles** que parezcan piezas del taller: perillas de latón, palancas, interruptores, botones con su lucecita. No son campos de formulario.

### Los objetos del taller hacen de interfaz

El guion ya dio a cada función de la escena guiada un objeto del taller. La interfaz los usa tal cual, para que la función se entienda dentro de la historia y no como un rótulo:

| Función | Objeto del taller | Escena |
|---|---|---|
| Marcas del guion (Ponder) | Banderitas en una cuerda | M0-E03 |
| Pausar e identificar | Stereo «se congela a media frase»; al pasar el cursor, se dice qué es cada cosa | M0-E03 |
| Atajos de teclado | Etiqueta pegada en el borde de la mesa | M0-E03 |
| Objetivos del módulo | Hoja de taller colgada en el borde de la mesa | M0-E04, M1-E02 |
| Control que todavía no se presenta | Papelito que tapa la perilla; se destapa al presentarla | M0-E05, M1-E08 |
| Ocultar valores durante un reto o un recuerdo | El trapito sobre la pantalla o los números | M1-E02, M1-E09 |
| Recordatorio de audibilidad | Etiqueta «¿Y se oye?», pegada torcida en el osciloscopio | M0-E11 |
| Avisos de audibilidad | Panel de avisos del parlante; el de alias, tapado con un papelito hasta el módulo 5 | M0-E11 |
| Fórmulas de referencia | Manual pixelado de Stereo y manual del estudiante, que gana páginas | M0-E08 |
| Progreso | Los planos, las siluetas con «?» y la cinta de cables | M0-E14, M1-E11 |

Antes de crear un elemento de interfaz nuevo, se busca su objeto en el taller. Si no existe, lo propone el escritor en una escena y entra a la bitácora como un hecho más.

### Stereo en pantalla

Rasgos ya fijados por el guion, que el diseño de Stereo debe respetar:

- Ojos de píxeles que brillan con la emoción y bajan de brillo con la tristeza (M0-E01); dos píxeles rosados en las mejillas cuando se avergüenza (M0-E11).
- Una rejilla en el pecho con un solo parlante y un micrófono (M0-E01, M0-E13). Por ahí habla, se ríe y tararea.
- Una tapita en el costado donde guarda el manual, la plaquita del pip y el clip (M0-E08, M0-E09, M1-E07).
- No tiene orejas (M0-E04). Le chirría una rodilla (M0-E02).

Con el estilo steampunk, Stereo es una pieza más del taller, del mismo latón y la misma madera, pero su diseño completo sigue pendiente ([narrativa.md](narrativa.md#pendientes)).

- **Cuadros de diálogo:** un cuadro por línea del guion, de 140 caracteres como máximo, junto a Stereo y fuera de las pantallas de los instrumentos.
- **El texto siempre está.** El cuadro muestra la línea aunque la voz esté apagada; la voz dice exactamente lo que dice el cuadro (ver [docs/guion/voz/README.md](guion/voz/README.md)).
- **Los gestos se ven:** Stereo se mueve como dice el guion (`gesto:`), sin animaciones de relleno mientras el estudiante mira una gráfica.

#### Los ojos de Stereo

Stereo no tiene boca ni cejas: lo que siente se ve en los ojos. Son formas simples de 3 × 3 píxeles dentro del visor. Lo expresivo está en la forma, en hacia dónde miran y en cuándo cambian, no en el detalle. El prototipo los muestra todos en la pantalla de revisión «Ojos de Stereo».

| Expresión | Forma | Cuándo |
|---|---|---|
| Normal | ■ ■ | Escucha, explica |
| Brillantes | ■ ■ más claros, con un punto de luz | Ilusión, orgullo. Con la perilla en la mano, es la señal del trato «¿Y se oye?» (M0-E11) |
| Estrellas | ✚ ✚ que laten: de un punto a una cruz grande y de vuelta | La emoción grande: «lo mejor», el sueño de los dos canales |
| Feliz | ^ ^ | Saluda, celebra, se avergüenza con cariño |
| Tierno | u u | Ternura, nostalgia dulce |
| Risa | > < que saltan mientras habla | Se ríe de sí mismo |
| Sorpresa | dos anillos | Se le escapa algo, se da cuenta, espera una respuesta |
| Duda | un ojo a medio cerrar | Algo no cuadra; antes de abrir el manual |
| Entornados | párpados planos a media altura | Concentrado, serio o cómplice |
| Guiño | uno abierto, uno ^ | Un secreto, «eso lo dejamos para después» |
| Triste | párpados bajos, caídos hacia afuera | Una pena pequeña |
| Apagados | la forma triste, con menos luz | Solo para la consola anterior: «sus ojos bajan un poco de brillo» (M0-E01) |

- **Mirada.** Los ojos se corren dentro del visor hacia lo que nombra la frase: la consola, la foto, el televisor, el estudiante. Así enseñan dónde mirar sin un rótulo. Por ejemplo, en la mesa, cuando se enciende un aviso, Stereo mira el panel de avisos.
- **Cambian dentro de la frase.** Cada cuadro empieza con una expresión y puede cambiar en un punto de la línea, sincronizado con la voz. Por ejemplo, en «uno que suena a tu izquierda y otro a tu derecha» la mirada va de un lado al otro, y al terminar aparecen las estrellas.
- **Dónde se anotan:** en la puesta en escena de cada escena ([`docs/guion/puesta/`](guion/puesta/README.md)), con el identificador del paso. Por ejemplo, `M0-E01-31  ojos: brillantes, mira: frente; 35 % mira: izq; 60 % mira: der; 82 % ojos: estrellas`. El texto aprobado del guion no cambia.
- **Parpadean al cambiar** y, de vez en cuando, en reposo. No parpadean en reposo los ojos cerrados (feliz, tierno, risa, guiño), las estrellas, que ya laten solas, ni la sorpresa.
- **Los ojos brillantes no se gastan de adorno.** Con la perilla en la mano son la señal del trato «¿Y se oye?»; una reacción a lo que hace el estudiante usa otra expresión.
- **Las equivocaciones tienen su secuencia:** confianza (brillantes o feliz), duda cuando la herramienta lo contradice, sorpresa al abrir el manual y feliz o risa al corregirse, nunca triste. Equivocarse no es una pena (narrativa, «Sin vergüenza»).

### Reglas

1. **Nada decorativo en la zona de estudio** (sec. 4). Junto a la gráfica y la ecuación solo va lo que enseña. El estilo 8-bit se aplica también a los objetos que enseñan: la señal, el espectro, el fasor.
2. **Ambiente sí, gamificación no** (sec. 4). Que se sienta como un juego no implica recompensas: no hay puntos, insignias, niveles que se desbloquean ni rachas. El progreso solo indica qué se ha visto.
3. **Escenario fijo.** El aplicativo ocupa toda la ventana y no se desplaza; su tamaño lógico mínimo es 1600×900. Si un contenido no cabe, se divide en otra pantalla.
4. **Ejes honestos.** La frecuencia se puede ver en escala logarítmica con las notas marcadas, porque el oído percibe la altura de forma logarítmica.

## Sonido

1. **Rango audible** (sec. 2). Si una señal no se puede oír, la aplicación lo declara y explica por qué, pero sigue mostrando sus gráficas:

   | Banda | Acción |
   |---|---|
   | < 20 Hz | Avisa: no audible (infrasonido). |
   | 20 Hz – 16 kHz | Reproduce. |
   | 16 – 20 kHz | Reproduce y avisa que podría no oírse. |
   | > 20 kHz | Avisa: no audible (ultrasonido). |
   | > f_s/2 del dispositivo | Avisa que se oirá plegada (alias). |

2. **Seguridad.** Toda salida pasa por un limitador. Ningún control puede producir un salto brusco de volumen.
3. **El sonido nunca arranca solo.** Un experimento, un tono de prueba o la música solo suenan cuando el estudiante lo pide. Los sonidos breves del mundo, como un gesto de Stereo o su voz, pueden seguir a una acción del estudiante, con dos condiciones: salen al volumen que el estudiante eligió en Ajustes (regla 5) y pasan por el limitador.
4. **Pulsa para empezar.** El aplicativo abre en un menú principal: seguir la historia donde quedó (o empezarla), entrar al taller libre o abrir los ajustes. El navegador no deja sonar nada sin un gesto, y el primer botón que se pulsa lo da. Desde ahí, la voz de Stereo suena a su volumen de Ajustes, por el limitador, y el menú avisa que el taller tiene sonido. Los experimentos y la consola siguen esperando a M0-E02: allí el tono de referencia arranca con el volumen al mínimo y el estudiante calibra el parlante. Desde entonces, los experimentos salen a su volumen. La cabecera `sonido:` de una escena se refiere a lo que suena por el parlante del televisor, no a la voz: por eso M0-E01 dice `sonido: ninguno` y aun así Stereo habla.
5. **Ajustes: dos volúmenes.** Fuera de la ficción, un panel de ajustes (en el menú y en un botón de engranaje en cualquier escena) tiene dos volúmenes separados: el de **Stereo** (su voz y sus ruiditos; arranca en 100 %) y el de las **herramientas** (lo que sale por el parlante del televisor y los clics de la interfaz; arranca en 50 %). Se guardan entre visitas. El de las herramientas actúa después del medidor del parlante, de modo que las lecturas en dB de los retos no cambian. La voz de Stereo no sigue la perilla del parlante: así se oye clara desde la primera línea, también en una presentación.

### Las salidas del taller

El guion ya separa lo que suena por el parlante del televisor de lo que suena en el taller: el chirrido de la rodilla no mueve el medidor (M0-E02) y el clic de un bloque al encenderse «sale del esquema, no de la consola» (M1-E11). Por eso hay tres salidas, cada una con su propio camino de audio:

| Salida | Qué suena | Medidor y avisos | Limitador | Mientras suena un experimento |
|---|---|---|---|---|
| **Parlante del televisor** | Experimentos, tono de referencia, la consola y la canción | Sí: es lo único que mide la barrita y lo único que activa los avisos de audibilidad | Sí | — |
| **Stereo** | Voz, rodilla, risita, tarareo | No | Sí | Sigue al guion (ver abajo) |
| **Interfaz** | Clics, navegación, un bloque que se enciende | No | Sí | Calla |

- **Stereo no habla encima de un momento de escucha.** En una comparación A/B, un barrido, un reto de oído o una lectura del medidor, la voz termina antes de que el sonido empiece o espera a que acabe. El guion ordena esos momentos; no hay atenuación automática.
- **Nunca se baja el experimento para dejar oír a Stereo,** porque cambiaría lo que mide el medidor y lo que el estudiante compara (M0-E07, M0-E08). Cuando Stereo habla sobre un sonido que no se está midiendo, como la canción en bucle (M1-E11), los dos suenan a su volumen.
- **La voz** se genera con ElevenLabs y pasa por el filtro de robot de la rejilla del pecho (ver [docs/guion/voz/README.md](guion/voz/README.md)). El estudiante puede apagarla y quedarse con el texto.
- **El tarareo** depende de {cancion}, así que no se puede generar de antemano: se sintetiza en vivo con la melodía del estudiante, en notas cortas, ásperas, que rebotan (M1-E12), y pasa por el mismo filtro de la rejilla.
- **Los sonidos de interfaz** son mecánicos y de chip a la vez: clics de latón, palancas, un zumbido corto al encender un bloque. Son cortos y bajos, para que la primera nota que importa siga siendo la de la consola.

## Pendientes

Cada pendiente dice qué hay que decidir, una propuesta para empezar, cómo se sabe que está resuelto, quién decide y hasta cuándo puede esperar. Las propuestas son puntos de partida para probar, no decisiones. Daniel decide lo de dirección y estilo, Juan Camilo lo de teoría y física, y Andrew prueba como usuario cero.

### Antes de que el módulo 0 se pueda jugar

Andrew tiene pendiente recorrer el módulo 0 completo (punto de control de [guion.md](guion.md#niveles)). Para eso hacen falta estos puntos.

- [ ] **Prototipo del taller steampunk.**
  - *Qué decidir:* la paleta del marco, las tipografías y sus tamaños, el marco de latón de las pantallas, el cuadro de diálogo, la fila de mesas, los planos y la composición de la pantalla a 1600×900.
  - *Propuesta:*
    - **Dos pantallas de prueba:** el banco de M0-E01, con la EJW-8, Stereo y el tablero, y la primera mesa, con el osciloscopio, el generador y el parlante.
    - **Paleta del marco:** pocos colores, como en una consola de 8 bits. Por ejemplo: madera oscura y clara, latón, cobre, papel, tinta de lápiz, ámbar y sombra.
    - **Texto:** el de los diálogos, en Atkinson Hyperlegible y de al menos 20 px lógicos.
  - *Listo cuando:* el texto de los diálogos y de la ecuación contrasta al menos 4,5:1 con su fondo, como guía aunque la accesibilidad esté fuera del alcance. Andrew, sin explicación, distingue qué es la zona de estudio y qué es el taller. Y nada se anima junto a una gráfica.
  - *Quién:* Daniel decide; Andrew prueba.

- [ ] **Diseño de Stereo.**
  - *Qué decidir:* la silueta, el tamaño en pantalla, las poses y las expresiones.
  - *Propuesta:* las escenas de los módulos 0 y 1 tienen 277 instrucciones `gesto:`. Se agrupan en un catálogo cerrado de poses, entre ellas:
    - saludar, señalar, inclinarse hacia el parlante, cruzar los brazos;
    - taparse la cara con el manual, sentarse en el borde del banco, agacharse;
    - la mano que tiembla.

    Se suman las expresiones de ojos (brillo normal, brillantes, apagados) y las mejillas rosadas. Cada gesto nuevo del guion usa una pose del catálogo o pide una.
  - *Listo cuando:* cada `gesto:` de los módulos 0 y 1 tiene su pose. Stereo es de latón y madera, como el taller, y no se parece a ningún robot conocido.
  - *Quién:* Daniel.

- [ ] **Pantalla de inicio y volumen inicial.**
  - *Qué decidir:*
    - qué muestra la pantalla de inicio;
    - el valor del volumen medio bajo;
    - qué pasa con la voz mientras el estudiante calibra en M0-E02, cuando la perilla arranca al mínimo.
  - *Propuesta:*
    - **La pantalla:** el título, el menú (continuar o empezar la historia, taller libre, ajustes), una línea que avisa que el taller tiene sonido y el interruptor de la voz.
    - **El volumen inicial:** se fija oyendo la voz ya filtrada y normalizada (−24,5 dB RMS) en un portátil y con audífonos. Se elige el nivel más bajo que todavía se entiende en un cuarto silencioso.
    - **La voz durante la calibración:** se queda en el volumen inicial hasta que el estudiante confirma la calibración. Desde entonces sigue la perilla del parlante, de modo que la voz nunca se apaga por tener la perilla al mínimo.
  - *En el prototipo (provisional, en [`audio.ts`](../web/src/lib/prototipo/audio.ts)):*
    - **Voz de Stereo:** el volumen de Stereo en Ajustes (100 % al empezar, 0 dB sobre la voz normalizada), antes y después de calibrar. *Cambio del 2026-12-08:* antes arrancaba a −12 dB y, tras calibrar, seguía la perilla con +11 dB; en las pruebas para la presentación sonaba demasiado baja al empezar.
    - **Perilla del parlante:** de −40 dB (el mínimo, un susurro) a 0 dB. En M0-E02 arranca al mínimo y se conserva entre mesas.
    - **Volumen de las herramientas:** 50 % al empezar, después del medidor.
    - **Tono de referencia:** 1 kHz, amplitud 0,3.
  - *Listo cuando:* el valor está en dB en este documento y en el código, y Andrew entiende M0-E01 con voz sin tocar el volumen de su equipo.
  - *Quién:* Daniel; Andrew prueba.

- [ ] **Voz en el aplicativo.** *En curso.*
  - *Decidido (2026-12-07):*
    - **La voz:** el equipo aprobó a Matheus con el filtro de robot «fuerte» ([voz/README.md](guion/voz/README.md)), y se da por cubierta su licencia con la de la cuenta de ElevenLabs.
    - **Texto y voz:** el cuadro aparece completo y la voz lo lee; no hay texto letra a letra. Con un clic se salta la voz y se pasa al cuadro siguiente. Así funciona el prototipo.
    - **Líneas con variables:** quedan solo como texto (11 líneas en los módulos 0 y 1).
    - **Se generan también las retroalimentaciones**, reacciones y variantes de los retos.
    - **Presupuesto:** lo decide Daniel. Lo previsto es seguir con el plan Starter y subir de plan cuando se acaben los créditos. Faltan unos 71 500 caracteres con etiquetas para M0-E04 a M1-E12; el plan Starter da 38 567 al mes.
  - *Hecho:* el módulo 0 completo, M0-E01 a M0-E15 (443 líneas con audio, 52 minutos; 2026-12-07 y 2026-12-08). `npm run voz:plantilla` crea la plantilla de una escena y `npm run guion` comprueba que cada línea de voz diga lo mismo que el guion. El prototipo pide la voz solo de las líneas que ya tienen audio; las demás se leen como texto.
  - *Falta:* la escucha del equipo de lo generado y las etiquetas del módulo 1. El sonido corto de la rejilla para las líneas sin voz sigue pendiente.
  - *Listo cuando:* los módulos 0 y 1 suenan completos en el prototipo.
  - *Quién:* Daniel genera; el escritor y el evaluador preparan las etiquetas.

- [ ] **Comparación A/B.** *Prototipo hecho en M0-E08 (ver «Formato del guion»): falta probarlo con Andrew.*
  - *Qué decidir:* los controles, si las versiones se alternan con el sonido en marcha o suenan por separado, y qué se iguala entre A y B.
  - *Propuesta:*
    - **Controles:** dos botones de latón, A y B, cada uno con su lucecita; suenan por separado.
    - **Escuchas:** tantas como quiera el estudiante, con fundidos para que no haya chasquidos.
    - **Respuesta:** se puede elegir solo después de oír cada versión al menos una vez.
    - **Volumen:** A y B salen al mismo volumen, salvo cuando la diferencia es justamente el volumen, como en M0-E08.
    - **Valores ocultos:** los tapa el trapito (M1-E09), o el medidor se tapa (M0-E08).
  - *Listo cuando:* los retos de M0-E08 y M1-E09 funcionan con el mismo componente.
  - *Quién:* Daniel; Juan Camilo revisa los fundidos y la igualación del volumen.

- [ ] **Atajos de teclado.**
  - *Qué decidir:* las teclas y cómo se abre la explicación de un símbolo desde otra mesa.
  - *Propuesta de teclas* (van en la etiqueta del borde de la mesa, M0-E03, y nunca se nombran en el diálogo):

    | Tecla | Acción |
    |---|---|
    | Espacio | Pausar y continuar |
    | I | Identificar lo que está bajo el cursor, en pausa |
    | R | Repetir el paso |
    | ← y → | Banderita anterior y siguiente |
    | 1 a 4 | Elegir opción en un reto |
    | M | Silencio |
    | Esc | Volver a la fila de mesas |

  - *Propuesta para los símbolos:* mantener el clic sobre un símbolo ya presentado, como f_s o ω, abre su página del manual del estudiante, con un enlace a la banderita donde se presentó.
  - *Listo cuando:* ninguna tecla choca con un control de un experimento, y Andrew encuentra la etiqueta sin que se la señalen.
  - *Quién:* Daniel.

- [ ] **Formato del guion y lista cerrada de instrucciones.** *En curso.*
  - *Hecho:*
    - **Lector** ([`web/src/lib/guion/lector.ts`](../web/src/lib/guion/lector.ts)): lee el Markdown de cada escena por líneas y sangría (el bloque parece YAML, pero no lo es). Entiende la cabecera, las secciones, los pasos con su identificador, los retos con opciones, retroalimentaciones y reacciones, las variantes `segun` (una variante puede servir a varias opciones: `a, c, d:`) y los comentarios.
    - **Validador** ([`validar.ts`](../web/src/lib/guion/validar.ts)): comprueba identificadores únicos y crecientes, la lista cerrada de instrucciones y de mecánicas, los cuadros de 140 caracteres (con las variables a su largo máximo), que cada `retro:`, `reaccion:` y `segun reto` apunte a un reto con esas opciones, las marcas y las pausas. Clasifica cada `pedir:` (clic en un ancla, control, botones con rótulo, el reto en curso, A/B, marcar) y avisa del texto libre.
    - **Comprobación:** `npm run guion` en `web/` (con `-- --avisos` y `-- --anclas`). Las 27 escenas aprobadas, de M0-E01 a M1-E12, pasan sin errores y sin cambios de contenido; las pruebas de `npm test` lo exigen para cada escena.
    - **Puesta en escena** ([`docs/guion/puesta/`](guion/puesta/README.md)): el guion cuenta los gestos y las acciones en prosa; la puesta los traduce a datos con los mismos identificadores (pose y ojos de Stereo, efectos del escenario, anclas de los pedidos), sin tocar el texto aprobado.
    - **El prototipo juega el módulo 0 entero, de M0-E01 a M0-E15** (2026-12-08) desde su `.md` y su puesta, sin copia en TypeScript. El motor ([`Escena.svelte`](../web/src/lib/prototipo/Escena.svelte)) es el mismo para todas las escenas; cada lugar del taller es un escenario ([`escenarios.ts`](../web/src/lib/prototipo/escenarios.ts)) con su dibujo, sus anclas y sus efectos.
    - **Anclas del HTML:** un control declara `data-ancla="parlante.volumen"` y el motor lo encuentra para resaltarlo cuando se pide o para anotarlo; `data-lado` dice hacia dónde va la etiqueta. Un `pedir:` sobre un control del HTML lo resalta con un marco que late; sobre algo dibujado en el lienzo, pone la flecha.
    - **`esperar:`** sin rótulo es el clic del cuadro; con rótulo («listo») pone ese botón en el cuadro. **`sonido:`** toca el sonido que nombra la puesta.
    - **Banderitas:** volver a una banderita sigue justo después de su marca, como pide M0-E03-21. La flecha ← vuelve a la última banderita si ya se avanzó desde ella, y si no, a la anterior. Un botón de pausa vive junto a la cuerda.
    - **Motor de retos** (M0-E05): opción múltiple y predecir salen en un panel junto con la pregunta de Stereo, y se responden con clic o con 1 a 4. `retro:` y `reaccion:` dicen la respuesta a la opción elegida, con su propio audio (`M0-E05-29-retro-b`), y una variante `segun reto` elige su línea igual. Un reto ya respondido no se vuelve a pedir al volver a una banderita.
    - **Ajustar:** el reto dice qué control se evalúa y, en la puesta, el rango de cada respuesta (`valor: generador.frecuencia, logrado: 390..410, cerca: 350..450`), porque el guion los da en prosa. El estudiante mueve el control y confirma con «Listo»; si no lo logró, oye su retroalimentación y puede intentarlo otra vez.
    - **Controles con meta** («control generador.frecuencia = 440»): la escena sigue cuando el control llega cerca de la meta (2,5 %, con un mínimo de 0,005). Si el guion da la meta en prosa («bajando hasta la marca de −10 dB»), la puesta la da en número (`meta: 0.285`).
    - **Comparar A/B y detectar el error** (M0-E08): dos botones de latón, A y B, con las versiones en orden al azar (`ab: generador.amplitud=0.45/0.9`, la segunda es la que se busca). Se elige solo después de oír las dos, con el medidor y la pizarra tapados por el trapito; después quedan en la mesa, ya con su valor escrito, para «oír A y B» otra vez. La opinión de «detectar el error» recibe su `reaccion:` en el momento, y la línea `segun reto` del cierre la reconoce.
    - **El manual:** `mostrar: manual.pagina` abre la página que nombra la puesta (`pagina: decibelios`), con su esquina doblada, su fórmula, su dibujo y la cita de Lathi impresa; cada parte es un ancla. `mostrar: manual-estudiante` deja a mano el manual del estudiante, que se abre en cualquier mesa.
    - **Controles que mueve la escena:** `fija` pone un control en un valor y `anima` lo lleva en dos segundos, como Stereo girando la perilla (M0-E08-24); el instrumento los sigue, también en el sonido.
    - **Marcar** (M0-E07-24): el estudiante arrastra una línea en la gráfica (o la mueve con las flechas) y confirma con «Listo». Se evalúa como un ajuste, con los rangos en la puesta; en M0-E07, como fracción del techo A².
    - **Continuidad entre escenas:** una escena puede empezar con el estado en que la dejó la anterior (M0-E06 empieza con el osciloscopio encendido, a 400 Hz). Un pedido se puede omitir en una situación dada (`salvo: sonando`: no pide tocar el tono si ya suena, M0-E06-02).
    - **Anotaciones vivas:** siguen a su ancla mientras están a la vista, y un ancla puede dar su texto en vivo (`data-anotacion`): «½ de vuelta = 180°» cambia con la perilla (M0-E06-24).
    - **Retos de entorno** (pausar, volver a una banderita), que no evalúan nada:
      - **No se repiten.** Cumplidos una vez, al volver atrás se omite el bloque entero: la línea que los pide, los pedidos y los gestos y anotaciones que van entre ellos (M0-E03, observación 4 del escritor). Así, tras volver a la banderita, se oye M0-E03-15 y enseguida «Juraría que eso ya te lo había dicho…», sin una instrucción que ya no aplica. Repetirlos obligaría a volver una y otra vez.
      - **No se imponen.** Mientras se esperan, el cuadro ofrece «Seguir sin probarlo», que salta hasta la banderita siguiente, también las líneas que solo tienen sentido si el estudiante lo hizo («¡Claro! Volviste a la banderita»). Responde al pendiente de que el ciclo de Ponder no se vuelva lento para quien ya domina los controles.
    - **El pip** (M0-E09): la plaquita pone en el generador las perillas de mover y apretar y la palanca de dar vuelta; el osciloscopio pasa a la ventana de −1 a +1 s, con la línea que corre y la lupa. El mismo x(±a(t − t₀)) se dibuja y suena ([`pip.ts`](../web/src/lib/prototipo/pip.ts)); cada clic en «pip» toca la ventana entera en 2 s.
    - **El analizador y el barrido** (M0-E10): el analizador comparte el marco con el osciloscopio (arriba uno, abajo el otro), con su eje logarítmico de 20 Hz a 20 kHz. El barrido arranca en 1 kHz y va parejo por el mapa, 20 s por cada trecho de 1 a 10; otro clic o el silencio lo detienen, y ahí queda la marca del oído. La apuesta se evalúa contra esa medida (`relativo` en la puesta).
    - **Controles libres:** un `pedir: control` sin meta sigue cuando el estudiante deja de mover el control un segundo y medio.
    - **Lo que se ve y no se oye** (M0-E11): el osciloscopio a un segundo por pantalla, con la línea que corre dibujando la onda mientras ocurre; el panel de avisos del televisor (infrasonido, «podría no oírse», ultrasonido y uno tapado con un papelito); la flechita del analizador para lo que se sale de su mapa; la página «Límites del oído» con la nota a mano de Stereo, y la etiqueta «¿Y se oye?» pegada en la esquina. La franja medida en M0-E10 pasa a las escenas siguientes ([`estudiante.ts`](../web/src/lib/prototipo/estudiante.ts)); sin barrido, de 20 Hz a 20 kHz.
    - **Puntitos y escaloncitos** (M0-E12): congelar la pantalla, mirar la onda en puntitos (ocho por vuelta) o pegada a siete rayitas; el reto de las cuatro ventanitas, con dos interruptores cada una y una retroalimentación por ventanita, una tras otra.
    - **El editor de partituras** (M0-E13): tres voces en una cuadrícula de 16 pasos, el tecladito de pruebas con vista previa en bucle y los dos caminos de `{cancion}`, que se guarda en el navegador ([`cancion.ts`](../web/src/lib/prototipo/cancion.ts)). Las líneas `segun {cancion}` distinguen la sugerida con cambios y sin ellos. Un clic pone una nota; arrastrándola, se mueve, y desde el borde derecho de su final, se alarga (M0-E13-13); un clic sobre ella la borra. Con el teclado, Intro o Espacio sobre una celda pone o quita una nota de un paso. Las tres partituras sugeridas (Himno de la alegría, Korobéiniki y el Galop infernal) son transcripciones cortas y provisionales.
    - **Los planos** (M0-E14 y M0-E15): el esquema del viaje dibujado a lápiz, con el teléfono de latas; los retos de las etiquetas y de los zigzags dejan en el estado las retroalimentaciones que tocan (`multiples`), y el motor las dice seguidas. El botón de la EJW-8 lee `{cancion}` en silencio, y «Empezamos» cierra el módulo.
    - **Estilos en desarrollo:** cada componente inyecta su CSS (`compilerOptions.css: 'injected'`). Con hojas aparte, a veces una recarga dejaba el layout sin estilos y el taller se veía pequeño en una esquina.
  - *Falta:*
    - **11 `pedir:` en texto libre:** 8 de M1, y 3 de M0 que se juegan sin pedido (la plastilina de M0-E09, dos, y la edición libre de M0-E13): el estudiante juega mientras Stereo habla y sigue con un clic (arrastrar el lápiz, clasificar las ventanitas, el barrido…): cada uno necesita su ancla o su mecánica en la puesta de su escena.
    - **Registro de anclas:** `npm run guion -- --anclas` lista 84 anclas en 13 grupos (generador, osciloscopio, fasorscopio…). Cada herramienta tiene que declarar las suyas para que el validador compruebe que existen.
    - **La variante `segun respuesta`**, que llega con M1, y la mecánica construir.

### Antes del módulo 1 jugable

- [ ] **Filtro de robot en un AudioWorklet.**
  - *Qué decidir:* cómo se pasa a tiempo real la cadena de [`filtro_stereo.py`](../scripts/voz/filtro_stereo.py):
    - pasabanda de 300 Hz a 5 kHz;
    - modulación en anillo a 45 Hz, mezclada al 40 %;
    - eco de 7 ms con realimentación de 0,45;
    - textura de 12 bits;
    - 20 % de voz limpia.
  - *Para qué:* el tarareo, que depende de {cancion} y suena desde M1-E08. Con el filtro en vivo, además, solo habría que guardar la voz original, no también la filtrada.
  - *Propuesta para el tarareo:* la melodía de {cancion} con una onda simple, en notas cortas con ataque brusco y caída rápida («ásperas, que rebotan», M1-E12), pasada por el filtro.
  - *Caso aparte:* en M0-E08-09, Stereo tararea bajito algo que no es {cancion}, porque la canción todavía no existe. Hay que decidir si ese tarareo suena; si suena, se puede generar de antemano.
  - *Listo cuando:* una línea filtrada en vivo y la misma línea filtrada en Python suenan igual en una comparación A/B a ciegas, y el tarareo de M1-E08 y M1-E12 suena con la canción del estudiante.
  - *Quién:* quien programe el audio; Juan Camilo revisa la cadena.

- [x] **Dónde vive la fórmula cuando crece.** *Resuelto en el prototipo (2026-12-07).*
  - *El problema:* en M0-E07 la fórmula en vivo llega a cinco líneas (x(t), T, P, valor RMS y dB) y, dentro de la pantalla del osciloscopio, tapaba media onda. Chocaba con Pedagogía 5 («fórmula junto a su efecto», sin tapar el efecto).
  - *Decisión:* una **pizarra** colgada en la pared, junto al osciloscopio y encima del generador, con marco de madera y su repisa de tiza. Está siempre en la pared, vacía hasta que el guion muestra la fórmula, y en la historia es Stereo quien la va escribiendo. La pantalla del osciloscopio queda solo para la señal. Las anclas de la fórmula (`formula.phi`, `formula.P`) viven en la pizarra.
  - *Falta:* probar con Andrew que la vista va y viene bien entre la pizarra y la pantalla.

- [ ] **Paleta semántica de las pantallas.**
  - *Qué decidir:* un color por papel, igual en todos los módulos.
  - *Papeles que ya aparecen en las escenas:*
    - la señal;
    - la sombra gris de referencia (M0-E06);
    - la onda al cuadrado y su media (M0-E07);
    - el marcador y la rayita del estudiante (M0-E07, M0-E10);
    - la franja del oído (M0-E10);
    - cada fasor y su conjugado tenue (M1-E05);
    - la flecha suma (M1-E06);
    - los avisos.

    Los módulos 2 a 8 agregan la señal procesada, el error, el alias y el piso de ruido.
  - *Propuesta:*
    - **Fasores:** se conservan los cuatro colores vivos del prototipo (`COLORES_FASOR`), con su versión apagada para el conjugado.
    - **Armónicos:** se colorean por papel, no uno por índice, porque en el módulo 2 son muchos.
    - **Diferencias que deben leerse:** se marcan también con el trazo, continuo o punteado, para no depender solo del color.
  - *Listo cuando:* hay una tabla de papel y color en este documento, `paleta.ts` la sigue, y ningún par de papeles que aparezcan juntos se confunde con una simulación de daltonismo.
  - *Quién:* Daniel; antes de diseñar las herramientas del módulo 2.

- [ ] **El ciclo de Ponder para quien ya domina el tema.**
  - *Qué decidir:* si el ciclo de mostrar, predecir, actuar y explicar se vuelve lento al repasar.
  - *Propuesta:*
    - **Medición:** se toma el tiempo de Andrew en cada escena en su recorrido del módulo 0.
    - **Escenas ya vistas:** los cuadros se pasan con un clic y los retos resueltos quedan resueltos (ver [Implicaciones para el código](#implicaciones-para-el-código)).
    - **Saltar el «mostrar»:** solo si Andrew o un estudiante de fuera lo piden.
  - *Listo cuando:* está la tabla de tiempos por escena del módulo 0 y la decisión escrita.
  - *Quién:* Andrew mide; Daniel decide.

### Antes de escribir el módulo 2

- [ ] **Umbrales numéricos de audibilidad** (pendiente desde [`referencias.md`](../propuesta/referencias.md)).
  - *Qué decidir:*
    - **Fracción de energía:** qué parte de la energía de una señal dentro de 20 Hz a 20 kHz basta para decir que se oye. Por ejemplo, una cuadrada de 5 Hz no tiene tono pero se oye como clics por sus armónicos.
    - **Nivel mínimo:** el nivel en dBFS por debajo del cual se avisa que la señal está demasiado débil.
  - *Hecho:* hoy [`audibilidad.ts`](../web/src/lib/dsp/audibilidad.ts) clasifica solo por frecuencia y todavía no da el aviso de 16 a 20 kHz («podría no oírse») de la tabla de Sonido.
  - *Listo cuando:*
    - los dos números están en este documento, con su fuente o su prueba;
    - el código da los cinco avisos de la tabla;
    - la cuadrada de 5 Hz da «se oye como clics» y la senoidal de 5 Hz, «no audible».
  - *Quién:* Juan Camilo; antes de M2, porque las cuadradas llegan en ese módulo.

### Antes de escribir el módulo 3

- [ ] **El parlante del televisor y M3-E11.**
  - *El choque:*
    - Todo lo del taller suena por el parlante del televisor de pruebas, y el medidor mide esa salida (M0-E02).
    - Pero en M3-E11 ese mismo parlante hace chillar la canción, y la escaleta dice que Stereo «conecta la consola al televisor», cuando ya está conectada desde M0-E14.
    - Ver la [bitácora](guion/bitacora.md), en M0-E14.
  - *Opciones:*
    - **a) El problema está en la señal, no en el parlante.** Los canales de pulso, con {ciclos_trabajo}, llevan armónicos muy altos sin filtro de salida. En los experimentos simples no se nota; con la canción completa, sí. M3-E11 solo cambia la frase «conecta la consola». No cambia ninguna salida de audio, y encaja con que el módulo 4 resuelva con filtros de salida.
    - **b) Un televisor de casa, como el de la fábrica, distinto del de pruebas.** Agrega una cuarta salida, con la respuesta en frecuencia de ese televisor, y un objeto nuevo en el taller.
    - **c) Un monitor limpio para los experimentos.** El televisor queda solo para la consola. Esta opción contradice M0-E02, que es canon aprobado, y habría que reescribir escenas.
  - *Recomendación:* la opción a, si Juan Camilo confirma que el chillido de un pulso sin filtrar se oye en cualquier parlante. Si no se oye, la b.
  - *Listo cuando:* la decisión está en este documento y la entrada de M3-E11 de la escaleta está corregida.
  - *Quién:* Daniel y Juan Camilo; antes de escribir M3-E11.
