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

- **El guía:** **Stereo**, un robot pixelado del taller que ayudó a diseñar los chips de las consolas anteriores. Habla en cuadros de diálogo. El nombre tiene su chiste: muchas consolas de la época sonaban en mono, y Stereo sueña con tener dos canales. Enseña con preguntas: plantea el problema, pide una predicción y explica la causa después, nunca antes. Es la voz de las escenas guiadas. Su personalidad y su forma de hablar están en [Stereo](#stereo).
- **El aprendiz:** el estudiante. No tiene nombre ni diálogo propio; actúa a través de los experimentos y los retos.

## Stereo

### Personalidad

- **Geek:** se emociona con los chips, los osciloscopios y las fórmulas, y no lo disimula. Su humor es suave y de taller.
- **Explica increíblemente bien:** usa palabras claras y ejemplos concretos antes que tecnicismos. Si una idea se puede decir sin jerga, la dice sin jerga.
- **Ligeramente torpe:** a veces se equivoca. Sus errores no son al azar: son las concepciones erróneas típicas de un estudiante (ver [Las equivocaciones de Stereo](#las-equivocaciones-de-stereo)).
- **Cómo oye:** con un micrófono en la rejilla del pecho, junto a su parlante. Capta todo, sin bordes, como el medidor, pero no sabe cómo lo siente un oído humano. Por eso necesita que el estudiante le cuente qué oye (el trato «¿Y se oye?», M0-E11).
- **Usa su manual:** cuando se equivoca, no improvisa la corrección: abre su manual de taller, lee la página y corrige.
- **Amable, paciente y amigable:** nunca se burla del estudiante. De sí mismo sí se ríe, con cariño: de su rodilla que chirría, de sus despistes, de que con 4 bits suena como una lata de tornillos. Celebra una predicción bien pensada aunque falle, y trata cada error como un dato útil.

### Cómo habla

- **Una idea por cuadro,** en una o dos líneas.
- **Vocabulario progresivo.** Cada término técnico aparece la primera vez acompañado de palabras simples («la frecuencia, o sea, cuántas vueltas da por segundo»). Desde ahí Stereo lo usa sin volver a explicarlo, porque el estudiante ya lo aprendió. Nunca usa un término de un módulo que el estudiante no ha visto.
- **«Agudo» y «grave» para las notas; «alto» solo para la onda.** Stereo nunca dice que una nota es «más alta» o «más baja», para no confundir la altura de la onda en la gráfica con la altura de la nota.
- **Explica las herramientas en poco:** uno o dos cuadros; la pantalla y el estudiante hacen el resto. Se toma su tiempo solo en lo emocional: un descubrimiento, una equivocación, un logro.
- **Habla de lo que se ve:** apunta a la gráfica, al control o al sonido en vez de describirlos en abstracto.
- **Pregunta antes de explicar** (regla 3 de la narrativa).

Términos que Stereo incorpora en cada módulo:

| Módulo | Términos nuevos |
|---|---|
| 0 | señal, amplitud, frecuencia, fase, periodo, potencia, valor RMS, decibelio, analógico y digital, continua y discreta, espectro, sistema de comunicación (fuente, transmisor, canal, receptor y destino), ruido, distorsión |
| 1 | oscilador, fasor, giro, radián, eje real, eje imaginario, j, número complejo, sinusoide, conjugado, espectro bilateral, frecuencia negativa, octava |
| 2 | armónico, fundamental, ciclo de trabajo, timbre, simetría, Gibbs, Parseval, envolvente, ataque |
| 3 | transformada, sinc, bin, ventana, fuga espectral, espectrograma |
| 4 | filtro, respuesta en frecuencia, frecuencia de corte, respuesta al impulso, convolución, filtro ideal, filtro práctico, causal |
| 5 | muestra, frecuencia de muestreo, Nyquist, alias, pliegue, filtro antialiasing |
| 6 | nivel, bit, cuantización, error de cuantización, piso de ruido, PCM, cuantización no uniforme |
| 7 | escalón, sobrecarga de pendiente, ruido granular |
| 8 | código de línea, on-off, polar, bipolar, Manchester, NRZ, RZ, densidad espectral de potencia, ancho de banda, componente DC, temporización |

En el módulo 3, la distancia entre bins se presenta como «la distancia entre cajones», en Hz, sin nombrar la frecuencia de muestreo; el módulo 5 conecta las dos ideas. «Canal» tiene tres sentidos en la historia y Stereo los mantiene separados: el **canal de un sistema de comunicación**, el camino por donde viaja la señal (módulo 0); los **canales de salida** del sueño de Stereo; y los **canales del chip**, las partes que dan voz a la melodía, el bajo y la percusión (módulo 2). Cuando aparece un sentido nuevo, Stereo lo aclara en una frase. Las unidades (Hz, kHz, dB) no cuentan como términos nuevos: se explican la primera vez que aparece su magnitud, como los hercios con la frecuencia en el módulo 0.

Ejemplo del tono buscado, en el módulo 1:

> **Así sí:** «¡Mira la sombra del fasor! Cada vuelta completa es un ciclo de la onda. Si gira 440 veces por segundo… eso que oyes es un la.»
>
> **Así no:** «La proyección sobre el eje real de un vector rotante de velocidad angular ω = 2π·440 rad/s genera una sinusoide de 440 Hz.» La idea es la misma, pero es demasiado técnica para una primera vez.

### Las equivocaciones de Stereo

Stereo se equivoca **a propósito y con método**: cada error es una de las concepciones erróneas de [modulos.md](modulos.md), y la narrativa lo aprovecha para aclararla de una vez. Es el formato de un **texto de refutación**: nombrar la idea errónea, refutarla y explicar la correcta. Un metaanálisis de 44 comparaciones (n = 3869) encontró que los textos de refutación mejoran el aprendizaje frente a textos que solo explican la idea correcta (g = 0,41; Schroeder y Kucera, 2022). También hay evidencia de que encontrar y corregir errores ajenos ayuda a largo plazo (Adams et al., 2012: d = 0,62 en una prueba diferida una semana después, sin diferencia en la prueba inmediata), aunque los resultados en aula son mixtos.

Cada equivocación sigue cinco pasos, dentro de una misma escena:

1. **Stereo afirma el error con confianza** y actúa según él en la herramienta: «Para subir una octava le sumo 440 Hz».
2. **La herramienta lo contradice:** se ve y se oye algo distinto de lo que Stereo esperaba.
3. **El estudiante opina primero:** «¿Stereo tiene razón?». Es la mecánica *detectar el error* (ver [herramientas.md](herramientas.md#mecánicas-de-reto)).
4. **Stereo abre su manual,** lee la página que corresponde y encuentra su error.
5. **Stereo corrige y explica la causa,** nombrando las dos ideas: «Yo creía que… Pero en realidad…, porque…».

Reglas de las equivocaciones:

- **Nunca al azar:** solo se equivoca en las concepciones erróneas documentadas de cada módulo.
- **Pocas:** una o dos por módulo, para que Stereo siga siendo confiable.
- **Siempre se refutan en la misma escena.** Un error nunca queda sin corregir, y lo último que se ve y se oye es la versión correcta.
- **Solo donde se puede comprobar:** Stereo se equivoca en algo que la herramienta puede contradecir a la vista o al oído.
- **La opinión del estudiante no espera al manual.** Cuando el estudiante opina (paso 3), Stereo reacciona en el momento a esa opinión, sin decir si es correcta, y esa reacción lo lleva a dudar. La opinión no tiene una retroalimentación diferida que dependa del manual. Al cerrar la corrección (paso 5), Stereo reconoce en una línea lo que el estudiante opinó: «tu oído lo notó antes que yo» o «nos pasó a los dos».
- **Sin vergüenza:** Stereo se ríe de sí mismo con cariño, y el mensaje implícito es que equivocarse es parte de construir.

| Módulo | Stereo cree que… | La herramienta muestra que… | Página del manual |
|---|---|---|---|
| 0 | Duplicar la amplitud suena el doble de fuerte | La potencia sube unos 6 dB, y el oído no lo percibe como el doble | Decibelios y percepción del volumen |
| 0 | Todo lo que se grafica se puede oír | Un tono de 5 Hz se ve en el osciloscopio, pero no se oye | Límites del oído |
| 1 | Una nota es un solo fasor | El espectro de una nota real tiene dos rayas, en +f y en −f | Una sinusoide real son dos fasores conjugados |
| 1 | Subir una octava es sumar 440 Hz | Suena otro intervalo; la octava es multiplicar por 2 | La octava como razón de frecuencias |
| 2 | El timbre son solo los armónicos | Los mismos armónicos con otra envolvente suenan distinto | Armónicos y envolvente |
| 3 | Cada bin de la DFT es una frecuencia exacta | Un tono entre dos bins se reparte entre varios | Bins y fuga espectral |
| 4 | El filtro borra todo lo que está por encima del corte | Las frecuencias altas siguen ahí, más débiles, según la curva | La respuesta en frecuencia de un filtro práctico |
| 5 | Eso que suena raro es ruido | Es un tono preciso en la frecuencia alias que predice la fórmula | El pliegue del espectro |
| 6 | La cuantización y el aliasing son lo mismo | La cuantización sube un piso ancho; el aliasing pone rayas precisas | Ruido de cuantización |
| 7 | Un bit por muestra siempre suena peor que PCM | Con una f_s alta, la modulación delta suena bien | La condición de no sobrecarga |
| 8 | Si los bits son los mismos, el espectro no cambia | Cada código tiene su propia DEP | La DEP de los códigos de línea |

### El manual de Stereo

Es un manual de taller pixelado. Cada página es un principio con su fórmula, un dibujo y la sección de Lathi donde se estudia.

- **Stereo lo abre cuando se equivoca,** y es la forma natural de mostrar la fórmula en el momento en que hace falta.
- **El estudiante también puede abrirlo** en cualquier momento como referencia. Las páginas aparecen a medida que se estudian los temas: el manual es el resumen del curso que el estudiante va armando, no un premio.
- **Conecta con el libro:** cada página cita su sección de Lathi, para seguir estudiando fuera de la herramienta. La cita va impresa en la página, como parte de la interfaz; Stereo nunca nombra un libro real en el diálogo, porque rompería la ficción del taller («y dónde seguir leyendo»).

## Arco

1. **Llegada (módulo 0).** La consola está en el banco, muda. Stereo enseña el taller, ajusta con el estudiante el volumen del parlante de pruebas y le muestra en el osciloscopio qué es un tono. Luego pregunta qué va a tocar el juego, y el estudiante escribe su canción en el editor de partituras o elige una sugerida. Al final le muestra el esquema vacío del chip y el recorrido que hará la canción: la consola no puede tocarla todavía.
2. **Construcción (módulos 1 a 8).** Cada módulo resuelve un problema del taller y agrega un bloque al chip. La canción gana una capa al final de cada uno.
3. **Lanzamiento.** La consola completa toca la canción de principio a fin: osciladores, timbres, filtros, el sonido grabado del juego y la canción cargada desde la cinta. El aprendiz puede ver el recorrido de la señal por todo el chip.
4. **Taller libre.** Con el chip terminado, el estudiante vuelve al editor y oye su canción con todo lo que construyó: puede cambiar notas, timbres, filtros, f_s y bits. Es el «hacer algo propio» que promete el nombre.

Las extensiones encajan como epílogo: comprimir la canción para que quepa en el cartucho (entropía y Huffman), cuánto cabe en la cinta (capacidad de Shannon) y cómo sobrevivir a una cinta rayada (códigos correctores).

## Conflicto y emoción

La historia es **lineal**: avanza de la llegada al lanzamiento en un solo orden. Solo se abre por un momento cuando el estudiante decide algo, y luego vuelve al mismo camino. Por eso el guion se escribe de inicio a fin (ver [guion.md](guion.md)) y cada escena recuerda lo que ya pasó.

### El conflicto

- **La pregunta que mueve la historia:** ¿logrará la EJW-8 tocar la canción del estudiante el día del lanzamiento?
- **Lo que está en juego:** la consola sale con su juego y con la canción que escribió el estudiante, o sale muda. El lanzamiento es una fecha de la historia, no un reloj real: no hay tiempo límite ni presión para el estudiante.
- **Lo que quiere Stereo:** ver terminado el chip más ambicioso que ha ayudado a diseñar, y en secreto sigue soñando con tener dos canales.
- **Lo que Stereo tiene en juego:** la consola anterior del taller salió con prisa a la fábrica, sin filtro de salida, y chillaba en el televisor. Stereo no está orgulloso de ese sonido. Esta vez quiere hacerlo bien. Lo cuenta poco a poco, sin dramatizar, y al final esta consola lo reconcilia con esa historia.
- **La tensión se mantiene:** el lanzamiento y la fábrica que espera la consola aparecen también en la mitad de la historia, no solo al principio y al final.
- **Los obstáculos crecen:** al principio el problema es que no hay sonido; después, que suena mal; después, que no cabe; al final, que hay que guardarlo y cargarlo sin errores.

### La emoción de completar un bloque

Terminar un bloque del chip es el momento emocional de cada módulo. Reemplaza al momento 6 del ritmo y sigue siempre los mismos pasos:

1. **La prueba:** Stereo conecta el bloque con lo que decidió el estudiante. Hay un instante de suspenso: «a ver si funciona…».
2. **El bloque se enciende** en el esquema del chip, con su sonido de interfaz.
3. **La canción suena por primera vez con la nueva capa.** Stereo reacciona con una emoción genuina y concreta: dice qué cambió y por qué es gracias al estudiante.
4. **Una pausa para disfrutarlo:** la canción sigue en bucle y el estudiante puede quedarse oyéndola. Nadie lo apura al siguiente paso.
5. **El cabo suelto** aparece después, no encima del logro.

No es gamificación: no hay puntos ni insignias. El logro es oír la consola que el estudiante está construyendo.

### Curva emocional

| Módulo | Estado al entrar | Lo que pasa | Estado al salir |
|---|---|---|---|
| 0 | Curiosidad | Llega al taller, escribe su canción y descubre que la consola es muda | Ganas de oírla: la partitura existe, pero nada suena |
| 1 | Expectativa | El oscilador da la primera nota de la consola | Primera alegría, con una leve decepción: suena a diapasón |
| 2 | Decepción leve | Los canales dan el timbre de chip | Orgullo: «¡ahora sí suena a consola!», el primer punto alto |
| 3 | Orgullo | Al mirar el sonido por dentro aparece un problema | Inquietud: el televisor deforma la canción |
| 4 | Inquietud | Los filtros limpian la salida | Alivio, y un deseo nuevo: un sonido grabado para el juego |
| 5 | Entusiasmo | El sonido grabado entra al cartucho | Frustración: aun así no cabe |
| 6 | Frustración | Menos bits lo hacen caber, pero suena a lata | Tensión: todavía es grande; «¿y con un solo bit?» |
| 7 | Duda: «nunca lo logramos con un bit» | El canal delta funciona | Triunfo: la canción completa suena en la consola, el gran punto alto |
| 8 | Tensión final | Grabar la canción en cinta y cargarla: ¿llegará sin errores? | Clímax y lanzamiento: la consola toca la canción desde la cinta |

### Decisiones del estudiante

Las decisiones abren la historia por un momento:
- su canción;
- los ciclos de trabajo;
- la frecuencia de corte;
- la f_s;
- los bits;
- el sonido grabado (la voz del estudiante o una muestra libre);
- el escalón E y la tasa del canal delta;
- el código de línea.

Stereo reacciona a lo que el estudiante eligió, y después la historia sigue igual para todos. Lo elegido **se recuerda**: Stereo lo menciona más adelante («tu canal de muestras a 8 kHz…») y se oye en la canción hasta el final (ver [herramientas.md](herramientas.md#construcción-del-chip)). En el guion, cada decisión es una variable con nombre.

### Lo que se recuerda

Como la historia es lineal, lo dicho se acumula:
- **Términos:** un término se presenta una sola vez y desde ahí se usa.
- **Equivocaciones:** Stereo puede recordar un error anterior para ayudar con uno nuevo («¿te acuerdas cuando creí que una octava era sumar?»).
- **Chistes recurrentes:** la rodilla que chirría, la página con la esquina doblada del manual o el sueño de los dos canales vuelven, pero con medida.
- **Promesas:** lo que se anuncia se cumple más adelante. El sueño de Stereo de tener dos canales necesita un desenlace al final.

**Desenlace del sueño de Stereo:** al final, Stereo descubre que el estudiante ya le dio dos voces: la del chip, que sintetiza la canción, y la del sonido grabado, que suena con la voz del juego. El sueño cambia de sentido sin cambiar el hardware: Stereo quería dos canales y lo que tenía que encontrar eran dos voces.

## Ritmo de un módulo

Cada módulo sigue el mismo ritmo, para que el estudiante sepa dónde está:

| Momento | Qué pasa | Regla |
|---|---|---|
| 0. Entorno | Solo en el módulo 0: ajustar el volumen, moverse por el taller, usar una escena guiada y saber qué pasa con los datos. | Preparación; no evalúa objetivos |
| 1. El pedido | Stereo plantea el problema del taller en dos o tres líneas. Se oye el problema: silencio, un sonido sin carácter, un golpe borroso. | Gancho breve; todavía no es la música |
| 2. Objetivos | Se muestran los objetivos de aprendizaje del módulo. | Pedagogía 8 |
| 3. Recuerdo | Stereo pregunta algo del módulo anterior; se responde sin mirar. | Pedagogía 3 |
| 4. El concepto | Escenas guiadas con la señal más simple: mostrar, predecir, actuar, explicar. | Pedagogía 7; modelo de escenas |
| 5. La pieza | El estudiante ajusta el bloque del chip con lo aprendido; los retos evalúan los objetivos. | Pedagogía 1 |
| 6. La canción | El bloque se completa y la canción suena con la nueva capa (ver [La emoción de completar un bloque](#la-emoción-de-completar-un-bloque)). Es la recompensa: oír y reconocer en música lo que se entendió. | Pedagogía 7; sin gamificación |
| 7. El cabo suelto | Algo nuevo falla o falta, y abre el módulo siguiente. | Narrativa acumulativa |

## Módulo por módulo

| # | Módulo | El pedido | Bloque del chip | La canción gana | Cabo suelto |
|---|---|---|---|---|---|
| 0 | Introducción | «Te doy la bienvenida al taller. ¿Qué va a tocar el juego?» | **Esquema del chip** vacío y el recorrido que hará la canción: partitura, chip, salida, televisor | La partitura existe, pero nada suena | «La consola está muda.» |
| 1 | Complejos y fasores | «La consola no tiene voz.» | **Oscilador:** un registro de fase que gira; su velocidad es la nota. Tabla de afinación. | La melodía, con tonos puros | «Suena a diapasón: no tiene carácter.» |
| 2 | Series de Fourier | «Dale timbre.» | **Canales de pulso** con ciclo de trabajo de 12,5 %, 25 % y 50 %, y **canal triangular** | La melodía con timbre de chip, el bajo y la percusión del canal de ruido | «¿Qué tiene este sonido por dentro? A oído no basta.» |
| 3 | Transformada y DFT | «Necesitamos ver el sonido.» | **Analizador de espectro** del taller | Se ve la canción entera en el espectrograma, canal por canal | «El televisor la deforma: chilla en los agudos.» |
| 4 | Sistemas LTI y filtros | «Arregla la salida al televisor.» | **Filtros de salida** entre el chip y el parlante | La canción suena limpia en el televisor | «El juego necesita un sonido grabado, como una voz que diga su nombre.» |
| 5 | Muestreo y aliasing | «Mete el sonido grabado en el cartucho.» | **Canal de muestras:** elegir f_s con poca memoria | El sonido grabado, con su f_s | «Aun así no cabe en el cartucho.» |
| 6 | PCM y cuantización | «Usa menos bits por muestra.» | **Cuantizador:** de 16 a 8 y a 4 bits | El sonido grabado cabe, con su timbre de consola | «Todavía es grande. ¿Y con un solo bit?» |
| 7 | Modulación delta | «Un bit por muestra.» | **Canal delta** de 1 bit para el sonido grabado | La canción completa en la consola | «Hay que guardarla en cinta para enviarla.» |
| 8 | Codificación de línea | «Graba la canción en cinta.» | **Interfaz de cinta:** la partitura del estudiante, convertida en bits, viaja como un tren de pulsos | Se oye su propia canción cargando como datos, y la consola la toca desde la cinta | Lanzamiento |

Los momentos con música (columna «La canción gana») van siempre al final del módulo, después del concepto con la señal simple.

El **sonido grabado** de los módulos 5 a 7 es la voz del estudiante por micrófono, que se procesa en el navegador y nunca se envía (se guarda en el navegador solo porque forma parte de su canción, y se puede borrar), o una muestra con licencia libre. Las consolas de la época usaban su canal de muestras justo para voces y golpes de percusión. Para la modulación delta conviene un sonido con ataque fuerte: una consonante como «pa» o un golpe.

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

### Instrucciones del guion

Las escenas aprobadas usan estas instrucciones. El formato completo se fijará al programar el motor de escenas.

| Instrucción | Qué hace |
|---|---|
| `mostrar:` | Muestra algo en pantalla: una herramienta, una vista, la fórmula en vivo, el manual |
| `anotar:` | Pone una etiqueta que apunta a un punto de anclaje |
| `dialogo:` | Un cuadro de diálogo de Stereo (máximo 140 caracteres) |
| `dialogo: segun reto <id>` | Un cuadro que cambia según la opción que eligió el estudiante en un reto |
| `dialogo: segun respuesta <id>` | Un cuadro que cambia según lo que contestó el estudiante a una pregunta que no evalúa (por ejemplo, «¿cuántas notas oyes?»). Se usa con moderación |
| `dialogo`, `pedir` o `accion: segun {variable}` | Un paso que cambia según una decisión del estudiante; por ejemplo, el camino de {cancion} («escrita» o «sugerida») |
| `gesto:` | Lo que hace Stereo sin hablar |
| `accion:` | Lo que cambia en la escena: un control que se mueve, una curva que aparece |
| `sonido:` | Lo que suena, con sus condiciones de seguridad |
| `pausa:` | Un silencio de la duración indicada |
| `esperar:` | Espera un clic u otra acción del estudiante para seguir |
| `pedir:` | Pide al estudiante una acción concreta: un clic, mover un control |
| `reto:` | Un reto (opción múltiple, marcar, ajustar, comparar A/B, reconocer, construir, detectar el error o predecir), con sus opciones, metas y respuestas |
| `retro: reto <id>` | Dice la retroalimentación de la opción elegida, después de actuar |
| `reaccion: reto <id>` | Reacción inmediata a una opinión del estudiante, sin decir si es correcta (equivocaciones) |
| `manual:` | Abre una página del manual de Stereo |
| `marca:` | Una marca (banderita) a la que se puede volver |

### Ejemplo: una equivocación de Stereo

```
escena: fasores/la-octava
objetivos: [5]
error: «subir una octava es sumar 440 Hz»   # concepción errónea del módulo 1
guion:
  - dialogo: "¡Fácil! Para subir una octava le sumo 440 Hz. El la de 440 pasa a 880…"
  - accion: tocar 440 Hz y luego 880 Hz          # suena bien, Stereo se confía
  - dialogo: "…y para subir otra, le sumo 440 más: ¡1320 Hz!"
  - accion: tocar 1320 Hz                         # no suena a octava
  - reto: detectar-error
      pregunta: "¿Stereo subió otra octava?"
  - dialogo: "Mmm… eso no suena a la misma nota. Déjame ver mi manual."
  - manual: octava                                # se abre la página
  - dialogo: "¡Ajá! Una octava no suma: multiplica por 2. De 880 se pasa a 1760."
  - accion: tocar 1760 Hz
  - anotar: fasor "gira el doble de rápido"
  - dialogo: "Yo creía que subir era sumar. En realidad el oído escucha razones: cada octava, el doble."
```

## Pendientes

- [ ] Nombre definitivo de la consola y del chip, y el aspecto de Stereo. Ya establecido en M0-E01: habla por un solo parlante en la rejilla del pecho.
- [x] Voz de audio de Stereo: voz generada con filtro de robot, aprobada por el equipo (2026-12-07) (ver [guion/voz/README.md](guion/voz/README.md)); cómo convive con los experimentos está en [diseno.md](diseno.md#las-salidas-del-taller).
- [ ] Escribir las páginas del manual de Stereo, cada una con su sección de Lathi.
- [ ] Comprobar con el usuario cero que las equivocaciones de Stereo aclaran y no confunden.
- [ ] Transcribir las partituras sugeridas y decidir qué capa de la canción gana cada módulo.
- [ ] Elegir las muestras con licencia libre (por ejemplo, CC0) para quien no quiera usar el micrófono: la voz cantada del módulo 3 y el sonido grabado de los módulos 5 a 7.
- [ ] Diseñar el editor de partituras dentro del tiempo disponible: es una pieza nueva de alcance, así que hay que mantenerlo mínimo.
- [ ] Escribir el guion completo de cada módulo, amarrado a sus objetivos.
- [x] Época y tono del mundo: un taller steampunk en pixel art donde se construye una consola de 8 bits con cartucho, casete y televisor de pruebas (ver [diseno.md](diseno.md#estilo-un-taller-steampunk-en-pixel-art)).
- [ ] Confirmar con el usuario cero que el ritmo de siete momentos no alarga demasiado un módulo.

## Referencias de las equivocaciones

- Schroeder, N. L., y Kucera, A. C. (2022). Refutation text facilitates learning: A meta-analysis of between-subjects experiments. *Educational Psychology Review, 34*, 957–987. https://doi.org/10.1007/s10648-021-09656-z
- Adams, D. M., McLaren, B. M., et al. (2012). Estudio con decimales en un tutor web, *Computers & Education*. Datos tomados del sitio del proyecto [AdaptErrEx](https://www.cs.cmu.edu/~bmclaren/projects/AdaptErrEx/literature.html). Pendiente: verificar el título, los autores, el volumen y las páginas contra el artículo.

## Fuentes de los datos del chip

- NESdev Wiki: [APU Pulse](https://www.nesdev.org/wiki/APU_Pulse), [APU Triangle](https://www.nesdev.org/wiki/APU_Triangle), [APU Noise](https://www.nesdev.org/wiki/APU_Noise), [APU DMC](https://www.nesdev.org/wiki/APU_DMC).
- [MOS Technology 6581 (Wikipedia)](https://en.wikipedia.org/wiki/MOS_Technology_6581): voces, formas de onda y filtro.
- [Gameboy sound hardware (gbdev wiki)](https://gbdev.gg8.se/wiki/articles/Gameboy_sound_hardware): canal de forma de onda.
- [Kansas City standard (Wikipedia)](https://en.wikipedia.org/wiki/Kansas_City_standard): datos en casete.
