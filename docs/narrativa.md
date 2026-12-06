# Narrativa

*Borrador. Falta la revisión del equipo. El nombre de la consola es provisional.*

La narrativa es el guion que une los módulos: da a cada concepto un **para qué** dentro de una historia, para que el recorrido se sienta como un juego y no como una lista de temas. No reemplaza a los objetivos de aprendizaje ([modulos.md](modulos.md)) ni a las reglas de diseño ([diseno.md](diseno.md)); está a su servicio.

## Premisa

> Eres aprendiz en un pequeño taller que está terminando una consola de 8 bits. Todo está listo menos el chip de sonido. Con Stereo, el robot del taller que ayudó a diseñar los chips de las consolas anteriores, lo construyes pieza por pieza hasta que la consola toque la canción de su juego de lanzamiento: una canción que escribes tú.

La idea central es que **el chip de sonido de una consola de 8 bits es el temario del curso**: osciladores, timbres, filtros, muestreo, cuantización y modulación delta están dentro de chips reales de la época (ver [Por qué el chip](#por-qué-el-chip)). Construir el chip es aprender el curso.

## Mundo

- **El taller:** el lugar donde transcurre todo. Tiene un banco de trabajo, el prototipo de la consola, un televisor de pruebas con su parlante, un osciloscopio y un analizador de espectro. El menú principal es el taller y cada módulo es una mesa o un instrumento.
- **La consola:** provisionalmente **EJW-8**. Es inventada: no copia el nombre, la forma ni el aspecto de ninguna consola real. Su chip se comporta como los de la época.
- **El chip de sonido:** un esquema que empieza vacío y se va llenando. Es el mapa del progreso: cada módulo agrega un bloque que queda conectado y funcionando.
- **La canción:** la pieza del juego de lanzamiento. La escribe el propio estudiante al llegar, o elige una partitura sugerida (ver [La canción del estudiante](#la-canción-del-estudiante)). Es el hilo conductor del proyecto: existe como partitura desde el principio, pero la consola no la puede tocar hasta que el chip esté listo. Cada módulo le agrega una capa.

## Personajes

- **El guía:** **Stereo**, un robot pixelado del taller que ayudó a diseñar los chips de las consolas anteriores. Habla en cuadros de diálogo. El nombre tiene su chiste: muchas consolas de la época sonaban en mono, y Stereo sueña con tener dos canales. Enseña con preguntas: plantea el problema, pide una predicción y explica la causa después, nunca antes. Es la voz de las escenas guiadas.
- **El aprendiz:** el estudiante. No tiene nombre ni diálogo propio; actúa a través de los experimentos y los retos.

## Arco

1. **Llegada (módulo 0).** La consola está en el banco, muda. Stereo enseña el taller, ajusta con el estudiante el volumen del parlante de pruebas y le muestra en el osciloscopio qué es un tono. Luego pregunta qué va a tocar el juego, y el estudiante escribe su canción en el editor de partituras o elige una sugerida. Al final le muestra el esquema vacío del chip y el recorrido que hará la canción: la consola no puede tocarla todavía.
2. **Construcción (módulos 1 a 8).** Cada módulo resuelve un problema del taller y agrega un bloque al chip. La canción gana una capa al final de cada uno.
3. **Lanzamiento.** La consola completa toca la canción de principio a fin: osciladores, timbres, filtros, el sonido grabado del juego y la canción cargada desde la cinta. El aprendiz puede ver el recorrido de la señal por todo el chip.
4. **Taller libre.** Con el chip terminado, el estudiante vuelve al editor y oye su canción con todo lo que construyó: puede cambiar notas, timbres, filtros, f_s y bits. Es el «hacer algo propio» que promete el nombre.

Las extensiones encajan como epílogo: comprimir la canción para que quepa en el cartucho (entropía y Huffman), cuánto cabe en la cinta (capacidad de Shannon) y cómo sobrevivir a una cinta rayada (códigos correctores).

## Ritmo de un módulo

Cada módulo sigue el mismo ritmo, para que el estudiante sepa dónde está:

| Momento | Qué pasa | Regla |
|---|---|---|
| 1. El pedido | Stereo plantea el problema del taller en dos o tres líneas. Se oye el problema: silencio, un sonido sin carácter, un golpe borroso. | Gancho breve; todavía no es la música |
| 2. Objetivos | Se muestran los objetivos de aprendizaje del módulo. | Pedagogía 8 |
| 3. Recuerdo | Stereo pregunta algo del módulo anterior; se responde sin mirar. | Pedagogía 3 |
| 4. El concepto | Escenas guiadas con la señal más simple: mostrar, predecir, actuar, explicar. | Pedagogía 7; modelo de escenas |
| 5. La pieza | El estudiante ajusta el bloque del chip con lo aprendido; los retos evalúan los objetivos. | Pedagogía 1 |
| 6. La canción | La canción suena con la nueva capa. Es la recompensa: oír y reconocer en música lo que se entendió. | Pedagogía 7; sin gamificación |
| 7. El cabo suelto | Algo nuevo falla o falta, y abre el módulo siguiente. | Narrativa acumulativa |

## Módulo por módulo

| # | Módulo | El pedido | Bloque del chip | La canción gana | Cabo suelto |
|---|---|---|---|---|---|
| 0 | Introducción | «Bienvenido al taller. ¿Qué va a tocar el juego?» | **Esquema del chip** vacío y el recorrido que hará la canción: partitura, chip, salida, televisor | La partitura existe, pero nada suena | «La consola está muda.» |
| 1 | Complejos y fasores | «La consola no tiene voz.» | **Oscilador:** un registro de fase que gira; su velocidad es la nota. Tabla de afinación. | La melodía, con tonos puros | «Suena a diapasón: no tiene carácter.» |
| 2 | Series de Fourier | «Dale timbre.» | **Canales de pulso** con ciclo de trabajo de 12,5 %, 25 % y 50 %, y **canal triangular** | La melodía con timbre de chip, el bajo y la percusión del canal de ruido | «¿Qué tiene este sonido por dentro? A oído no basta.» |
| 3 | Transformada y DFT | «Necesitamos ver el sonido.» | **Analizador de espectro** del taller | Se ve la canción entera en el espectrograma, canal por canal | «El televisor la deforma: chilla en los agudos.» |
| 4 | Sistemas LTI y filtros | «Arregla la salida al televisor.» | **Filtros de salida** entre el chip y el parlante | La canción suena limpia en el televisor | «El juego necesita un sonido grabado, como una voz que diga su nombre.» |
| 5 | Muestreo y aliasing | «Mete el sonido grabado en el cartucho.» | **Canal de muestras:** elegir f_s con poca memoria | El sonido grabado, con su f_s | «Aun así no cabe en el cartucho.» |
| 6 | PCM y cuantización | «Usa menos bits por muestra.» | **Cuantizador:** de 16 a 8 y a 4 bits | El sonido grabado cabe, con su timbre de consola | «Todavía es grande. ¿Y con un solo bit?» |
| 7 | Modulación delta | «Un bit por muestra.» | **Canal delta** de 1 bit para el sonido grabado | La canción completa en la consola | «Hay que guardarla en cinta para enviarla.» |
| 8 | Codificación de línea | «Graba la canción en cinta.» | **Interfaz de cinta:** la partitura del estudiante, convertida en bits, viaja como un tren de pulsos | Se oye su propia canción cargando como datos, y la consola la toca desde la cinta | Lanzamiento |

Los momentos con música (columna «La canción gana») van siempre al final del módulo, después del concepto con la señal simple.

El **sonido grabado** de los módulos 5 a 7 es la voz del estudiante por micrófono, que se procesa en el navegador y no se guarda ni se envía, o una muestra con licencia libre. Las consolas de la época usaban su canal de muestras justo para voces y golpes de percusión. Para la modulación delta conviene un sonido con ataque fuerte: una consonante como «pa» o un golpe.

## La canción del estudiante

Al llegar al taller, el estudiante escribe la canción que va a tocar la consola. Así la canción es suya desde el principio, y cada módulo la hace sonar mejor.

- **Editor de partituras:** una cuadrícula en la que se dibujan notas con el ratón, con el tiempo en horizontal y la altura en vertical. Las notas se pueden mover, alargar y borrar. Tiene el aspecto de una herramienta del taller, no de un programa de música moderno.
- **Voces:** tres filas que corresponden a los canales del chip: melodía (pulso), bajo (triangular) y percusión (ruido). Cada voz sonará con su canal cuando el chip lo tenga.
- **Corta y en bucle:** de dos a cuatro compases, para que se oiga completa en pocos segundos (Pedagogía 4).
- **Partituras sugeridas:** si el estudiante no quiere componer, elige una partitura y la usa tal cual o la edita.
- **Vista previa:** mientras escribe, la oye con un teclado de pruebas del taller de sonido simple. El timbre de chip llega con los módulos.
- **Se guarda** en el navegador y acompaña al estudiante por todos los módulos. Es la «señal propia» de la propuesta.

Además, el editor ya enseña: el eje vertical es logarítmico (una octava mide siempre lo mismo), y cada nota es un número MIDI que el módulo 1 convierte en frecuencia.

### Partituras sugeridas

Melodías reconocibles, muchas de ellas memes, que sean de **dominio público**: compositores fallecidos hace más de 80 años y transcritas de la partitura original, no de un arreglo moderno. Una canción de meme con derechos vigentes no se puede incluir, aunque sea un fragmento. Candidatas:

| Melodía | Compositor | Por qué se reconoce |
|---|---|---|
| En la gruta del rey de la montaña | Grieg (1875) | Meme de tensión que acelera |
| Korobéiniki | Canción popular rusa (s. XIX) | Melodía muy conocida; se usa la canción popular, sin asociarla a ningún juego |
| Tocata y fuga en re menor | Atribuida a J. S. Bach | Meme de terror o de villano |
| Marcha fúnebre (Sonata n.º 2) | Chopin (1839) | Meme de derrota dramática |
| Galop infernal («can-can») | Offenbach (1858) | Meme de caos y fiesta |
| Para Elisa | Beethoven | Tono de espera y de camión de helados |
| Obertura de Guillermo Tell (final) | Rossini (1829) | Meme de persecución o carrera |
| Marcha turca | Mozart | Meme de apuro |
| Himno de la alegría | Beethoven (1824) | Melodía de escalas, fácil de editar |

**Por decidir:** la lista final, comprobando para cada una que la versión transcrita sea de dominio público.

## Reglas de la narrativa

1. **La historia sirve al concepto.** Si una línea de diálogo no plantea el problema, no pide una predicción ni explica una causa, sobra. Es la regla de nada decorativo en la zona de estudio, aplicada al texto.
2. **Diálogos cortos:** una o dos líneas por cuadro, al ritmo de las escenas guiadas.
3. **Stereo nunca da la respuesta antes del reto.** Primero pregunta, después explica.
4. **La historia no bloquea el contenido.** Hay un orden recomendado, pero todos los módulos están abiertos desde el principio y la historia se puede saltar al repasar. No hay niveles que se desbloquean (Interfaz 2).
5. **La recompensa es oír**, nunca puntos: cada módulo termina con la canción sonando mejor.
6. **Ficción honesta:** la consola y los personajes son inventados, pero todo lo técnico es real. El chip se comporta como los de la época, y la física y las matemáticas son las del libro.
7. **Nada de propiedad ajena:** no se usan nombres, personajes, logotipos, música ni el aspecto de consolas o juegos reales. Las referencias históricas, si aparecen, se presentan como datos.

## Por qué el chip

Los chips de sonido de las consolas y computadores de 8 bits implementan casi todo el temario. Datos verificados (fuentes al final):

| En los chips reales | Concepto | Módulo |
|---|---|---|
| El oscilador es un contador que avanza un paso fijo por ciclo de reloj; el valor del paso fija la nota. | Fasor: la fase crece a velocidad constante ω | 1 |
| Los canales de pulso tienen ciclo de trabajo de 12,5 %, 25 %, 50 % o 75 %. El de 75 % es el de 25 % invertido, así que suena igual. | Coeficientes de Fourier: un pulso de ciclo d tiene armónicos con amplitud ∝ \|sen(πnd)\|/n; con d = 50 % faltan los pares, con 25 % faltan los múltiplos de 4. | 2 |
| El canal triangular recorre una secuencia de 32 pasos con valores de 4 bits (de 15 a 0 y de vuelta a 15) y no tiene control de volumen. | Serie de la triangular; se oye escalonada, lo que anticipa la cuantización | 2 y 6 |
| El canal de ruido es un registro de desplazamiento con realimentación (LFSR) de 15 bits. En su modo corto la secuencia dura 93 o 31 pasos y el ruido se vuelve tonal. | Espectro: ruido ancho frente a un tono con armónicos | 3 |
| Algunos chips de computador pasaban cada voz por un filtro analógico pasa bajas, pasa banda o pasa altas, con corte y resonancia controlados digitalmente. | Respuesta en frecuencia H(f) | 4 |
| Un canal de forma de onda de otra consola portátil reproduce una tabla de 32 muestras de 4 bits en bucle. | Muestreo y cuantización | 5 y 6 |
| El canal de muestras de una consola de sobremesa reproduce audio con **modulación delta de 1 bit**: cada bit sube o baja en 2 un contador de 7 bits, a una de 16 tasas, de ≈ 4,2 kHz a ≈ 33,1 kHz. Se usaba sobre todo para percusión y voces. | Modulación delta, sobrecarga de pendiente | 7 |
| Los computadores de la época guardaban programas en casetes de audio convirtiendo los bits en tonos. El estándar de Kansas City usa cuatro ciclos de 1200 Hz para un 0 y ocho de 2400 Hz para un 1, a 300 bit/s. | Los bits como señal con espectro; códigos de línea | 8 |

Nota sobre el módulo 8: los casetes usaban tonos (FSK), que es modulación con portadora; el módulo enseña códigos en banda base (NRZ, RZ, bipolar, Manchester). La historia usa la cinta como motivo, y la interfaz de cinta de la EJW-8 usa un código de línea en banda base audible.

## Guion

El guion de cada escena se escribe como una lista de instrucciones (ver [diseno.md](diseno.md#modelo-de-lección-escenas-guiadas)). Ejemplo para el primer paso del módulo 1; el formato definitivo está por decidir:

```
escena: fasores/el-oscilador
objetivos: [1]
guion:
  - dialogo: "La consola está muda. Todo sonido empieza por algo que gira."
  - mostrar: fasor            # aparece el fasor quieto
  - mostrar: proyeccion       # su sombra sobre el eje real
  - dialogo: "Si lo hago girar una vuelta por segundo, ¿cuántas veces sube y baja la sombra?"
  - reto: predecir
      opciones: ["una vez por segundo", "dos veces por segundo", "nunca"]
  - accion: girar fasor a 1 Hz
  - esperar: 2 s
  - anotar: proyeccion "una vuelta = un ciclo"
  - dialogo: "Ahora tú: hazlo girar 440 veces por segundo."
  - pedir: control frecuencia = 440
  - sonido: tono                # se oye por primera vez
  - anotar: ecuacion.omega "ω = 2π · 440"
  - marca: oscilador
```

## Pendientes

- [ ] Nombre definitivo de la consola y del chip, y el aspecto de Stereo.
- [ ] Transcribir las partituras sugeridas y decidir qué capa de la canción gana cada módulo.
- [ ] Elegir las muestras con licencia libre (por ejemplo, CC0) para quien no quiera usar el micrófono.
- [ ] Diseñar el editor de partituras dentro del tiempo disponible: es una pieza nueva de alcance, así que hay que mantenerlo mínimo.
- [ ] Escribir el guion completo de cada módulo, amarrado a sus objetivos.
- [ ] Época y tono del mundo: años ochenta ficticios u otra ambientación.
- [ ] Confirmar con el usuario cero que el ritmo de siete momentos no alarga demasiado un módulo.

## Fuentes de los datos del chip

- NESdev Wiki: [APU Pulse](https://www.nesdev.org/wiki/APU_Pulse), [APU Triangle](https://www.nesdev.org/wiki/APU_Triangle), [APU Noise](https://www.nesdev.org/wiki/APU_Noise), [APU DMC](https://www.nesdev.org/wiki/APU_DMC).
- [MOS Technology 6581 (Wikipedia)](https://en.wikipedia.org/wiki/MOS_Technology_6581): voces, formas de onda y filtro.
- [Gameboy sound hardware (gbdev wiki)](https://gbdev.gg8.se/wiki/articles/Gameboy_sound_hardware): canal de forma de onda.
- [Kansas City standard (Wikipedia)](https://en.wikipedia.org/wiki/Kansas_City_standard): datos en casete.
