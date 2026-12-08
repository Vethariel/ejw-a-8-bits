# Herramientas

*Borrador. Falta la revisión del equipo.*

Este documento sirve para revisar **qué herramientas tendrá cada módulo** y para qué sirve cada una. Una herramienta es un instrumento del taller: el osciloscopio, el analizador de espectro, el muestreador… Cada una debe cumplir cuatro papeles:

1. **Aprender:** hace visible o audible un objetivo de aprendizaje durante las escenas guiadas.
2. **Retar:** permite plantear y comprobar un reto: predecir, marcar, ajustar o reconocer.
3. **Explorar:** después del módulo, el estudiante puede usarla libremente con cualquier señal.
4. **Construir el chip:** con ella el estudiante diseña o comprueba un bloque del chip de la consola, y lo que decide queda en el chip (ver [Construcción del chip](#construcción-del-chip)).

Una herramienta que no apoya ningún objetivo sobra (regla de nada decorativo). Los objetivos se citan como *módulo.número*; por ejemplo, 5.2 es el objetivo 2 del módulo de muestreo (ver [modulos.md](modulos.md)).

## Principios

- **Se acumulan.** Una herramienta aparece en el módulo donde se enseña y queda disponible en los siguientes. En la historia, el taller gana un instrumento por módulo (ver [narrativa.md](narrativa.md)).
- **Controles según el momento.** En una escena guiada solo está activo el control que pide el guion; en un reto, los que el reto necesita; en la exploración libre, todos.
- **Puntos de anclaje.** Cada herramienta nombra sus partes (una raya del espectro, un control, un término de la ecuación) para que las anotaciones y los retos puedan apuntarles.
- **Fórmula en vivo.** Cada herramienta muestra la ecuación que la gobierna con los valores actuales de sus controles. La fórmula crece con la historia: solo muestra los términos ya presentados, y cada término nuevo aparece en la fórmula cuando se presenta. Por ejemplo, el generador muestra A cos(2πft) en M0-E05, y el «+ φ» aparece en M0-E06, al destapar la tercera perilla.
- **Siempre se oye con seguridad.** Todo sonido pasa por el parlante del taller: limitador y avisos de audibilidad (ver [diseno.md](diseno.md#sonido)).

## Mecánicas de reto

Las herramientas habilitan estas formas de reto, además de la opción múltiple:

| Mecánica | Qué hace el estudiante | Ejemplo |
|---|---|---|
| **Marcar** | Pone un marcador en la gráfica donde predice que aparecerá algo, y después se revela | Marcar en el espectro dónde caerá el alias |
| **Ajustar** | Lleva un control al valor que cumple una condición | Encontrar el escalón E que equilibra los dos ruidos |
| **Comparar A/B** | Oye o ve dos versiones y dice cuál es cuál | ¿Cuál tiene 8 bits y cuál 4? |
| **Reconocer** | Oye un sonido o mira una gráfica y lo clasifica | ¿Es aliasing o ruido de cuantización? |
| **Construir** | Arma una señal o una configuración que cumpla una meta | Sumar armónicos hasta parecerse a una cuadrada |
| **Detectar el error** | Decide si Stereo tiene razón antes de que Stereo consulte su manual | «¿Stereo subió una octava?» (ver [narrativa.md](narrativa.md#las-equivocaciones-de-stereo)) |

Toda respuesta se comprueba en la propia herramienta y se explica con la causa (Pedagogía 2).

## Herramientas comunes

Están desde el módulo 0 y se usan en todo el recorrido.

### Parlante del taller

- **Qué muestra:** el nivel de salida en dBFS, el limitador y los avisos de audibilidad.
- **Controles:** volumen general, silencio y ajuste con el tono de referencia.
- **Aprender:** 0.3 (relación entre dB y volumen) y 0.6 (límites del oído).
- **Retar:** *comparar A/B* y *reconocer*, en todos los módulos.
- **Explorar:** probar cualquier señal y descubrir qué no se puede oír y por qué.
- **Construir el chip:** es la salida final de la consola: todo bloque se prueba oyéndolo aquí. Calibrarlo es la primera tarea del taller, en el módulo 0.

### Generador de señales

- **Qué muestra:** la señal elegida y su ecuación.
- **Controles:** forma (tono, pulso, cuadrada, triangular, sierra, ruido), amplitud, frecuencia, fase y ciclo de trabajo; barrido de frecuencia; desplazar, escalar e invertir en el tiempo.
- **Aprender:** 0.2, 0.5 y 0.6. Es la fuente de las señales simples con las que empieza cada módulo (Pedagogía 7).
- **Retar:** *ajustar* (por ejemplo, encontrar la frecuencia a la que deja de oírse).
- **Explorar:** es la entrada de todas las demás herramientas.
- **Nota de implementación (M0-E06):** la fase debe cambiar de forma suave, sin saltos: un salto con el tono sonando produce un chasquido, y un giro rápido cambia la nota por un instante (la desviación es Δf = (dφ/dt)/2π; un cuarto de vuelta en medio segundo la mueve 0,5 Hz). Pendiente: que Juan Camilo confirme el criterio.
- **Construir el chip:** es el banco de pruebas: produce las señales con que se mide cada bloque antes de conectarlo. No forma parte del chip.
- **Por decidir:** si el estudiante puede escribir su propia función, como pedía la propuesta.

### Osciloscopio

- **Qué muestra:** la señal en el tiempo; opcionalmente |x(t)|², sus muestras y sus niveles.
- **Controles:** escala de tiempo y de amplitud, disparo y congelar.
- **Aprender:** 0.2 a 0.5; luego 5.3, 6.1, 7.1 y 8.1, que se ven en el tiempo.
- **Retar:** *marcar* (dónde cruzará, dónde se saturará) y *comparar*.
- **Explorar:** mirar cualquier señal del taller, incluida la canción y el micrófono.
- **Nota de implementación (M0-E06):** para que la fase se vea, el eje de tiempo debe ir atado al reloj del generador, no al disparo, con una línea en el instante cero y una sombra de la onda como referencia. Un disparo normal volvería a encuadrar la onda y ocultaría el desplazamiento.
- **Nota de implementación (M0-E09):** para señales cortas, cada clic reproduce la ventana completa de la pantalla (de −1 a +1 s) con una línea que corre, para que «más tarde» y «antes» se oigan. Una lupa amplía trozos de la señal cuando sus vueltas no se distinguen a la escala de la pantalla.
- **Construir el chip:** diagnóstico en el tiempo: comprueba que cada bloque produce la forma esperada antes de darlo por bueno.

### Analizador de espectro

- **Qué muestra:** las rayas o el espectro de magnitud y de fase, en eje lineal o logarítmico, unilateral o bilateral, con las notas marcadas.
- **Controles:** escala, rango y modo bilateral.
- **Aprender:** 1.2, 2.2, 2.3 y 2.4; después 4.1, 5.1, 5.2, 6.3 y 8.2.
- **Retar:** *marcar* dónde aparecerá una raya.
- **Explorar:** ver el espectro de cualquier señal.
- **Construir el chip:** diagnóstico en frecuencia: comprueba el contenido armónico de cada canal y delata alias y ruido dentro del chip.
- **Nota:** en los módulos 0 a 2 muestra el resultado sin explicar cómo se calcula; el módulo 3 abre la caja y lo convierte en DFT.

### Editor de partituras

- **Qué muestra:** la canción del estudiante en una cuadrícula de tiempo y altura, con tres voces: melodía, bajo y percusión.
- **Controles:** dibujar, mover, alargar y borrar notas; elegir una partitura sugerida; tempo; vista previa.
- **Aprender:** 1.5 (eje de altura logarítmico, notas como frecuencias).
- **Retar:** pocos; su papel es dar la canción.
- **Explorar:** es el centro del taller libre: oír la canción con todo lo construido.
- **Construir el chip:** escribe lo que el chip va a tocar. La partitura es el programa de la consola: desde el módulo 1, cada nota se traduce en el valor que recibe el registro del oscilador.

### Esquema del chip

- **Qué muestra:** el mapa del chip y el recorrido de la señal: partitura, osciladores, canales, filtros, muestras y cinta. Cada módulo agrega un bloque.
- **Controles:** escuchar o mirar la señal en cualquier punto del recorrido, y activar o desactivar bloques.
- **Aprender:** 0.1 (bloques de un sistema de comunicación y dónde entra el ruido).
- **Retar:** *reconocer* en qué etapa se produjo una distorsión.
- **Explorar:** recorrer la canción etapa por etapa.
- **Construir el chip:** es el chip mismo. Cada módulo coloca y conecta un bloque, y el esquema muestra qué falta y qué parámetros eligió el estudiante en cada bloque.

## Herramientas por módulo

### Módulo 1 — Fasorscopio

- **Qué muestra:** uno o varios fasores girando en el plano complejo, su proyección sobre el eje real (la onda) y el par conjugado.
- **Controles:** frecuencia, amplitud y fase de cada fasor; sumar fasores; mostrar u ocultar el conjugado; cámara lenta.
- **Aprender:** 1.1 a 1.5.
- **Retar:** *marcar* dónde estará el fasor suma; *ajustar* la fase para cancelar dos tonos; *reconocer* la octava.
- **Explorar:** armar acordes, batidos e interferencias con varios fasores.
- **Construir el chip:** diseña el **oscilador**: el estudiante fija cuánto avanza la fase por ciclo de reloj para cada nota y arma la tabla de afinación del chip.
- **En el prototipo (2026-12-08, solo en el taller libre; las escenas de M1 todavía no se juegan):** [`Fasorscopio.svelte`](../web/src/lib/prototipo/Fasorscopio.svelte), en la segunda mesa.
  - **Tres fasores**, cada uno con encendido, giro (0,25 a 2000 vueltas por segundo, con casilla para el valor exacto), largo (0 a 0,5), fase (de 5° en 5°) y sentido.
  - **Botones:** conjugado, suma (flechas una tras otra y la flecha suma), lamparita lateral (sombra en el eje imaginario), cámara lenta, desde cero y parlantito.
  - **La cámara lenta** deja al fasor más rápido en media vuelta por segundo y muestra el factor («×1/880»). Por encima de unas seis vueltas por segundo en pantalla, la flecha se dibuja como un disco de luz y su sombra como una raya.
  - **La tira** está debajo de la pantalla, con el mismo eje real: arriba es ahora y hacia abajo, lo que ya pasó. Su duración es automática (dos vueltas y media del fasor más rápido) o se fija con − y +. *Pendiente:* el giro de un cuarto de vuelta para verla como el osciloscopio (M1-E04).
  - **El sonido:** cada fasor suena como un oscilador coseno y uno seno con ganancias A cos ψ y −A sen ψ. Así la fase cambia sin chasquidos y dos fasores iguales en contrafase se cancelan de verdad. Al encender el parlantito, la pantalla y el sonido arrancan juntos desde cero. «Desde cero» los vuelve a alinear si la cámara lenta los separó.
  - **El analizador** muestra una cara o dos (por omisión, dos), con el valor de cada raya. Callado, las rayas se ven tenues: es lo que sonaría.

### Módulo 2 — Mezclador de armónicos

- **Qué muestra:** la suma parcial de una serie de Fourier, cada armónico como un fasor o una sinusoide, las barras de los coeficientes y la potencia acumulada (Parseval).
- **Controles:** número de armónicos, amplitud y fase de cada uno, apagar armónicos sueltos, forma objetivo y ciclo de trabajo del pulso.
- **Aprender:** 2.1 a 2.6.
- **Retar:** *construir* una forma con el menor número de armónicos; *marcar* los armónicos que faltarán con un ciclo de 25 %; *reconocer* timbres.
- **Explorar:** inventar timbres y oírlos en la melodía de la canción.
- **Construir el chip:** diseña los **canales de pulso, triangular y de ruido**: el estudiante elige qué ciclos de trabajo ofrece el chip (y descubre por qué el de 75 % sobra, porque suena igual que el de 25 %), la forma del canal triangular y el ruido de la percusión.
- **En el prototipo (2026-12-08, solo en el taller libre; M2 todavía no tiene escenas):** [`Mezclador.svelte`](../web/src/lib/prototipo/Mezclador.svelte), en la tercera mesa, con la matemática en [`armonicos.ts`](../web/src/lib/dsp/armonicos.ts) y sus pruebas contra la verificación de [modulos.md](modulos.md).
  - **Formas:** cuadrada, triangular, sierra y pulso (de −1 a +1), y libre. La pantalla muestra dos periodos: la forma en gris y la suma parcial encima, con la opción de ver cada armónico.
  - **Barras:** Cₙ y θₙ de n = 0 a 32. Las que faltan (más allá de N o apagadas) quedan punteadas. Un clic en una barra la elige.
  - **Perillas:** armónicos (N, de 1 a 32), nota (55 a 880 Hz), ciclo de trabajo (de 2,5 % en 2,5 %: incluye 12,5, 25, 50 y 75 %), quitar los pares, y la amplitud, la fase y el encendido del armónico elegido. Mover la amplitud o la fase vuelve libre la forma.
  - **La potencia:** el panel de arriba del televisor muestra el porcentaje de la potencia de la forma que reúnen los armónicos encendidos (Parseval), con marcas en 90 y 99 %. La pizarra compara la potencia por Parseval con la medida en el tiempo. Con la serie completa hasta N, aparece la oreja de Gibbs en porcentaje del salto.
  - **El sonido:** «Tocar la nota» usa una PeriodicWave con los armónicos encendidos; el valor medio no llega al parlante, como en uno de verdad. «En la melodía» toca {cancion} con ese timbre en la melodía (el bajo y la percusión, como siempre) y se rehace si el timbre cambia mientras suena.

### Módulo 3 — Mesa de la DFT y espectrograma

- **Qué muestra:**
  - el paso de la serie a la transformada al alargar el periodo;
  - el pulso y su sinc al estirarlo o desplazarlo;
  - los bins de la DFT con su frecuencia y la fuga espectral;
  - el espectrograma en vivo.
- **Controles:** periodo, ancho y posición del pulso, tamaño N de la ventana, frecuencia del tono de prueba y fuente del espectrograma (canción, generador, micrófono o, para quien no quiera usar el micrófono, una muestra libre de voz cantada).
- **Aprender:** 3.1 a 3.5.
- **Retar:** *marcar* en qué bin caerá un tono; *ajustar* N para separar dos notas cercanas; *reconocer* eventos en un espectrograma.
- **Explorar:** el espectrograma del micrófono (o de la muestra de voz cantada): cantar, silbar o hablar y mirar.
- **Construir el chip:** no agrega un bloque: es el analizador del taller. Con él el estudiante revisa la canción canal por canal y descubre el problema de la salida al televisor, que abre el módulo 4.
- **En el prototipo (2026-12-08, solo en el taller libre; M3 todavía no tiene escenas):** [`MesaDft.svelte`](../web/src/lib/prototipo/MesaDft.svelte), en la cuarta mesa, con tres vistas en la misma pantalla y la matemática en [`transformada.ts`](../web/src/lib/dsp/transformada.ts), probada contra la verificación de [modulos.md](modulos.md).
  - **Pulso y sinc:** arriba el tren de pulsos; abajo las rayas T₀·|Dₙ| sobre la curva |X(f)| = τ|sinc(fτ)|. Perillas: periodo (de 1,25 τ a 32 τ, y al final ∞: un pulso solo, espectro continuo), ancho τ, posición t₀ y una palanca para ver la fase (desplazar cambia la fase y no el módulo). El tren se puede oír: suena a 1/T₀.
  - **Bins de la DFT:** N muestras (8 a 1024) a f_s = 8000 Hz de uno o dos tonos, y sus bins de 0 a N/2, con una línea punteada donde está de verdad cada tono. La pizarra dice Δf y en qué bin cae el tono, o entre cuáles se fuga. Tiene ventana rectangular o de Hann, y un botón «al bin» que lleva el tono al bin más cercano.
  - **Espectrograma:** desplazamiento continuo de unos 6 s. La fuente es la canción, el generador (con su perilla de tono) o el micrófono, y N va de 256 a 16 384. El eje es logarítmico (40 Hz a 12 kHz) o lineal (hasta 6 kHz). El micrófono va solo al analizador y nunca sale por el parlante. *Pendiente:* la muestra libre de voz cantada para quien no quiera usar el micrófono.

### Módulo 4 — Banco de filtros

- **Qué muestra:** la curva |H(f)| sobre el espectro de entrada y el de salida, la respuesta al impulso h(t), la convolución animada y el efecto sobre un pulso.
- **Controles:** tipo de filtro (pasa bajas, pasa altas, pasa banda, ecualizador), frecuencia de corte, orden, ideal o práctico.
- **Aprender:** 4.1 a 4.5.
- **Retar:** *marcar* el espectro de salida antes de aplicar el filtro; *ajustar* el corte para quitar una voz de la canción; *comparar* ideal y práctico.
- **Explorar:** ecualizar la canción a gusto.
- **Construir el chip:** diseña los **filtros de salida** entre el chip y el parlante del televisor: el corte que quita el chillido de los agudos sin apagar la melodía.
- **En el prototipo (2026-12-08, solo en el taller libre; M4 todavía no tiene escenas):** [`BancoFiltros.svelte`](../web/src/lib/prototipo/BancoFiltros.svelte), en la quinta mesa, con la matemática en [`filtros.ts`](../web/src/lib/dsp/filtros.ts), probada contra la verificación de [modulos.md](modulos.md). Mientras la mesa está abierta, todo lo que suena por el parlante pasa por el filtro.
  - **Prácticos:** Butterworth digitales de orden 1 a 8, en secciones de segundo orden con la transformación bilineal predistorsionada: caen −3 dB justo en f_c. El pasa banda es un pasa altas en f₁ seguido de un pasa bajas en f₂, con ancho de 0,5 a 4 octavas. Con los mismos coeficientes se oye, se dibuja |H(f)| y se calcula h[n].
  - **Ideal:** el sonido pasa por un convolucionador con la sinc recortada a 0,2 s por lado y corrida 0,2 s. Por eso el ideal suena con ese retraso, y la pizarra lo cuenta: es la forma práctica de mostrar que el ideal necesita el futuro.
  - **Ecualizador:** cinco campanas (100 Hz, 300 Hz, 1 kHz, 3 kHz y 8 kHz) de ±12 dB.
  - **Pantallas:** arriba, |H(f)| en amarillo sobre el espectro de entrada (gris) y el de salida (cian), en vivo, con marcas en 0 y −3 dB y en f_c. Abajo a la izquierda, h(t), con lo que pasa antes de t = 0 sombreado. Abajo a la derecha, un pulso que entra y el que sale, con la convolución animada (h volteada que se desliza y el área de su producto con el pulso).
  - **Fuente:** la canción o ruido blanco, y un botón «sin filtro» para comparar.

### Módulo 5 — Muestreador

- **Qué muestra:** la señal y sus muestras en el tiempo, el espectro con sus copias cada f_s, el pliegue sobre f_s/2 y la señal reconstruida.
- **Controles:** f_s, filtro antialiasing (encendido o apagado), filtro de reconstrucción y frecuencia del tono de prueba.
- **Aprender:** 5.1 a 5.5.
- **Retar:** *marcar* dónde caerá el alias; *ajustar* la f_s mínima sin aliasing; *reconocer* notas dobladas en la canción.
- **Explorar:** muestrear la canción o la voz a distintas f_s.
- **Construir el chip:** diseña el **canal de muestras**: el estudiante elige la f_s del sonido grabado según la memoria del cartucho, y si lleva filtro antialiasing.
- **En el prototipo (2026-12-08, solo en el taller libre; M5 todavía no tiene escenas):** [`Muestreador.svelte`](../web/src/lib/prototipo/Muestreador.svelte), en la sexta mesa, con la matemática en [`muestreo.ts`](../web/src/lib/dsp/muestreo.ts), probada contra la verificación de [modulos.md](modulos.md).
  - **Qué se muestrea:** un tono (100 Hz a 20 kHz), una cuadrada (armónicos impares hasta 20 kHz) o la canción, a una f_s de 1 a 48 kHz.
  - **Cómo suena:** el bucle se procesa entero: antialiasing opcional (Butterworth de orden 16 en 0,42·f_s), muestreo con retención y reconstrucción con escalones o con el mismo filtro. Un orden 8 en 0,45·f_s no bastaba: solo atenuaba 24 dB un tono de 5 kHz con f_s = 8 kHz. «Sin muestrear» compara con el original.
  - **Arriba:** la señal que llega, las muestras y lo que se reconstruye (los escalones, o la suma de sincs, que es el ideal). Con un tono por encima de f_s/2 se ve que sus muestras caen sobre una onda más lenta: el alias.
  - **Abajo:** el original en blanco, sus copias cada f_s en cian y el alias en rosa, con la banda base sombreada, el pliegue en f_s/2 y, en amarillo, la respuesta de la reconstrucción y del antialiasing. Con la canción, el espectro promedio de antes y de después de muestrear.

### Módulo 6 — Cuantizador

- **Qué muestra:** la señal cuantizada en escalones, la señal de error por separado, el piso de ruido en el espectro y la curva del cuantizador (uniforme o no uniforme).
- **Controles:** bits por muestra, nivel de la señal y tipo de cuantizador.
- **Aprender:** 6.1 a 6.5 (6.5 usa también el muestreador).
- **Retar:** *marcar* dónde quedará el piso de ruido con un bit menos; *comparar A/B* entre 8 y 4 bits; *reconocer* si es cuantización o aliasing.
- **Explorar:** bajar los bits de la canción o de la voz y escuchar solo el error.
- **Construir el chip:** fija los **bits por muestra** del canal de muestras, para que el sonido grabado quepa en el cartucho con una calidad aceptable.
- **En el prototipo (2026-12-08, solo en el taller libre; M6 todavía no tiene escenas):** [`Cuantizador.svelte`](../web/src/lib/prototipo/Cuantizador.svelte), en la séptima mesa, con la matemática en [`cuantizacion.ts`](../web/src/lib/dsp/cuantizacion.ts), probada contra la verificación de [modulos.md](modulos.md).
  - **Qué se cuantiza:** un tono (100 Hz a 5 kHz) o la canción, con 1 a 16 bits, a un nivel de 0 a −40 dB respecto de la escala completa, con escalones parejos o con la ley μ (μ = 255).
  - **Arriba:** la señal, sus escalones (con los niveles a la vista hasta 32) y, aparte, el error, agrandado lo necesario para verlo.
  - **Abajo:** la curva del cuantizador con la franja donde vive la señal (una señal débil usa pocos escalones), y el espectro de entrada y salida con la línea del piso de ruido (potencia promedio por bin, sin el tono).
  - **La pizarra:** L, Δv, la SQNR medida y, para el tono con escalones parejos, la teoría 6,02n + 1,76 dB menos lo que se bajó el nivel.
  - **Se oye** la señal cuantizada o solo el error; «sin cuantizar» compara con el original.
  - **Nota:** el tono cierra en un bucle de 1 s, así que su error es periódico y su espectro son rayas finas cada 40 Hz, no un ruido liso. La línea del piso usa la potencia promedio, que no depende de eso.

### Módulo 7 — Modulador delta

- **Qué muestra:** la señal original y la escalera reconstruida, el tren de bits debajo, y las zonas de sobrecarga y de ruido granular resaltadas.
- **Controles:** escalón E, f_s y la fuente (tono, voz o muestra con ataque fuerte).
- **Aprender:** 7.1 a 7.5.
- **Retar:** *marcar* dónde habrá sobrecarga; *ajustar* E para equilibrar los dos ruidos; *comparar* el tren de bits con el de PCM.
- **Explorar:** codificar la voz propia con un bit por muestra.
- **Construir el chip:** diseña el **canal delta** de 1 bit: el escalón E y la tasa con que la consola reproduce el sonido grabado.
- **En el prototipo (2026-12-08, solo en el taller libre; M7 todavía no tiene escenas):** [`ModuladorDelta.svelte`](../web/src/lib/prototipo/ModuladorDelta.svelte), en la octava mesa, con la matemática en [`delta.ts`](../web/src/lib/dsp/delta.ts), probada contra la verificación de [modulos.md](modulos.md).
  - **Fuentes:** un tono (A = 0,5), un golpe de percusión sintetizado (con silencio antes y después), la canción o **tu voz**: «Grabar» toma 2 s del micrófono (por ejemplo, diciendo «pa»).
  - **Perillas:** escalón E (0,002 a 0,2) y f_s del modulador (8 a 128 kHz).
  - **Arriba:** la señal, la escalera de ±E, la sobrecarga de pendiente en rosa y el ruido granular en ámbar, con el tren de bits debajo. Muestra dos vueltas del tono, o 12 ms alrededor de la pendiente más fuerte.
  - **Abajo a la izquierda:** la pendiente |ṁ(t)| contra la línea E·f_s, en rosa donde la pasa.
  - **Abajo a la derecha:** delta frente a PCM de 8 bits a la misma tasa de bits (f_s/8 muestras por segundo), con 48 bits de cada uno y la SNR de los dos.
  - **El receptor:** la escalera sostenida y filtrada sin retraso (pasa bajas de orden 4 en el menor de 8 kHz y 0,2·f_s). «Sin modular» compara con el original.

### Módulo 8 — Codificador de línea y cinta

- **Qué muestra:** la secuencia de bits y su forma de onda en cada código, la DEP de cada uno, las rachas sin transiciones y las violaciones bipolares.
- **Controles:** código, NRZ o RZ, tasa de bits audible, secuencia (la partitura del estudiante convertida en bits, o una escrita a mano) y error inyectado.
- **Aprender:** 8.1 a 8.5.
- **Retar:** *construir* la forma de onda de una secuencia; *marcar* el primer nulo de la DEP; *reconocer* un código de oído.
- **Explorar:** grabar la canción en la cinta y oírla cargar con distintos códigos.
- **Construir el chip:** diseña la **interfaz de cinta**: el código con que la consola guarda y carga la partitura del estudiante.
- **En el prototipo (2026-12-08, solo en el taller libre; M8 todavía no tiene escenas):** [`CodificadorLinea.svelte`](../web/src/lib/prototipo/CodificadorLinea.svelte), en la novena mesa, con la matemática en [`lineal.ts`](../web/src/lib/dsp/lineal.ts), probada contra la verificación de [modulos.md](modulos.md).
  - **Secuencias:** la partitura del estudiante en bits (por nota: voz 2 bits, fila 4, paso 4 y largo 2), 32 bits escritos a mano (un clic cambia cada bit) o 2048 bits al azar.
  - **Códigos:** on-off, polar, bipolar (AMI) y Manchester, en NRZ o RZ (Manchester no usa RZ), con una tasa de 100 a 4800 bits/s.
  - **Arriba:** 32 bits y su forma de onda, con las rachas sin transiciones (4 bits o más) en ámbar y las violaciones bipolares en rosa. Las flechas pasan la vista por la secuencia.
  - **El error del canal:** cambia lo que viaja en el bit 11 de la vista. En el bipolar aparece una violación; en los demás, el error pasa sin que nada lo note.
  - **Abajo a la izquierda:** la DEP estimada (periodograma promediado) contra la teórica de Lathi, con rayas en el on-off. Con la partitura no calzan del todo, porque sus bits no son al azar.
  - **Abajo a la derecha:** los mismos 16 bits en los cuatro códigos.
  - **«Oír la cinta»** toca la secuencia codificada en bucle, a la tasa elegida.

## Construcción del chip

Cada herramienta de módulo diseña un bloque del chip. Lo que el estudiante decide en ella **queda en el chip** y se oye en su canción desde ese momento hasta el final.

| Bloque del chip | Se diseña con | Lo que decide el estudiante | Cómo se comprueba que funciona |
|---|---|---|---|
| Oscilador | Fasorscopio (módulo 1) | Paso de fase por nota; tabla de afinación | La melodía de su canción suena afinada |
| Canales de pulso, triangular y ruido | Mezclador de armónicos (módulo 2) | Ciclos de trabajo, forma del triangular, ruido de percusión | Cada voz de la canción tiene su timbre |
| Filtros de salida | Banco de filtros (módulo 4) | Tipo y frecuencia de corte | La canción suena limpia en el televisor |
| Canal de muestras | Muestreador (módulo 5) | f_s y filtro antialiasing | El sonido grabado cabe en el cartucho y se reconoce |
| Cuantizador del canal de muestras | Cuantizador (módulo 6) | Bits por muestra | El sonido grabado cabe con calidad aceptable |
| Canal delta | Modulador delta (módulo 7) | Escalón E y tasa | El ataque del sonido grabado no se borra, y el canal gasta menos bits por segundo que el PCM elegido en el módulo 6 |
| Interfaz de cinta | Codificador de línea (módulo 8) | Código de línea y tasa de bits | La canción se carga desde la cinta sin errores |

Reglas:

- **Las decisiones tienen consecuencias audibles.** Si el estudiante elige una f_s que produce aliasing, su canción sonará con aliasing en los módulos siguientes. Stereo lo comenta, pero no lo corrige por él.
- **Todo se puede rediseñar.** El estudiante puede volver a un bloque, cambiar sus parámetros y oír de inmediato el efecto sobre la canción completa.
- **Un bloque funciona aunque no sea óptimo.** No hay una única respuesta correcta: la comprobación pide que cumpla su función (que la canción suene afinada, que quepa en el cartucho), no un valor exacto.
- **Si no cumple su función, no se enciende.** Cuando lo elegido no cumple el criterio del bloque (por ejemplo, un canal delta que gasta más bits por segundo que el PCM), Stereo señala el medidor sin decidir por el estudiante, y el bloque se enciende cuando se cumple la condición.
- **El esquema documenta el diseño.** Al final, el esquema del chip muestra todos los parámetros elegidos: es la ficha técnica de la consola que diseñó el estudiante.

## Matriz: herramientas por módulo

**N** = aparece por primera vez; **●** = se usa; vacío = disponible, pero el módulo no la necesita.

| Herramienta | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---|---|---|---|---|---|---|---|---|
| Parlante del taller | N | ● | ● | ● | ● | ● | ● | ● | ● |
| Generador de señales | N | ● | ● | ● | ● | ● | ● | ● |  |
| Osciloscopio | N | ● | ● |  | ● | ● | ● | ● | ● |
| Analizador de espectro | N | ● | ● | ● | ● | ● | ● |  | ● |
| Editor de partituras | N | ● |  |  |  |  |  |  | ● |
| Esquema del chip | N | ● | ● | ● | ● | ● | ● | ● | ● |
| Fasorscopio |  | N | ● |  |  |  |  |  |  |
| Mezclador de armónicos |  |  | N |  |  |  |  |  |  |
| Mesa de la DFT y espectrograma |  |  |  | N | ● | ● | ● |  | ● |
| Banco de filtros |  |  |  |  | N | ● |  |  |  |
| Muestreador |  |  |  |  |  | N | ● |  |  |
| Cuantizador |  |  |  |  |  |  | N | ● |  |
| Modulador delta |  |  |  |  |  |  |  | N |  |
| Codificador de línea y cinta |  |  |  |  |  |  |  |  | N |

## Exploración libre

Al terminar un módulo, sus herramientas quedan abiertas en el **banco libre**, sin guion ni retos:

- **Todos los controles** están activos, dentro de los límites de seguridad del parlante.
- **Cualquier fuente:** el generador, la canción del estudiante, el micrófono y las muestras libres.
- **Herramientas encadenables:** la salida de una puede entrar a otra; por ejemplo, la canción pasa por el filtro, luego por el muestreador y luego por el cuantizador. Es la cadena de comunicación armada por el propio estudiante.
- **Preguntas abiertas de Stereo:** sugerencias para explorar, sin respuesta correcta, como «¿qué pasa si muestreas la canción a 4 kHz sin filtro?».
- **Nada se pierde:** volver a un módulo no borra lo explorado.

El banco libre del módulo 8 es el **taller libre** del final de la narrativa: todas las herramientas encadenadas sobre la canción.

**En el prototipo** (decisión del 2026-12-08, pensando en la presentación): el taller libre se abre desde el menú principal en cualquier momento, sin esperar a terminar un módulo. Muestra cada herramienta ya construida en su lugar del taller, con todos sus controles y sin guion; las mesas de los módulos siguientes aparecen tapadas hasta que su herramienta exista. Ver [`libre.ts`](../web/src/lib/prototipo/libre.ts).

## Lista de revisión por módulo

Para dar por especificado un módulo:

- [ ] Cada objetivo tiene al menos una herramienta que lo hace visible o audible.
- [ ] Cada herramienta nueva apoya al menos un objetivo del módulo.
- [ ] Está claro qué bloque del chip diseña o comprueba el módulo, qué decide el estudiante y cómo se comprueba que funciona.
- [ ] Cada reto usa una mecánica que la herramienta permite comprobar.
- [ ] Hay al menos una pregunta abierta para la exploración libre.
- [ ] Los puntos de anclaje que nombra el guion existen en la herramienta.
- [ ] El usuario cero pudo usar la herramienta sin ayuda fuera de la escena guiada.

## Pendientes

- [ ] Decidir si el generador acepta funciones escritas por el estudiante.
- [ ] Bocetos de cada herramienta con su aspecto de instrumento del taller.
- [ ] Revisar con el usuario cero si el número de herramientas por pantalla es manejable.
- [ ] Definir cómo se encadenan las herramientas en el banco libre.
- [ ] Definir los criterios de «funciona» de cada bloque del chip (por ejemplo, cuánta memoria tiene el cartucho).
