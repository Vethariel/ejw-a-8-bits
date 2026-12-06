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

Referencias de Ponder: [wiki de Create, «Internal — Ponder UI»](https://github.com/Creators-of-Create/Create/wiki/Internal---Ponder-UI) (cómo se escribe un guion), [Ponder for KubeJS](https://kubejs.com/wiki/addons/ponder-for-kubejs) (instrucciones de texto, indicadores y marcas de capítulo) y [Another Create Wiki, «Ponder Index»](https://project-vyre.github.io/another-create-wiki/docs/wiki_content/home_ponder) (controles del jugador).

## Interfaz

1. **Nada decorativo junto a la gráfica o la ecuación** (sec. 4). El estilo 8-bit se aplica a los objetos que enseñan: la señal, el espectro, el fasor.
2. **Sin gamificación** (sec. 4). No hay puntos, insignias, niveles ni rachas. El progreso solo indica qué se ha visto.
3. **Escenario fijo.** El aplicativo ocupa toda la ventana y no se desplaza; su tamaño lógico mínimo es 1600×900. Si un contenido no cabe, se divide en otra pantalla.
4. **Ejes honestos.** La frecuencia se puede ver en escala logarítmica con las notas marcadas, porque el oído percibe la altura de forma logarítmica.

**Por decidir:** paleta, tipografías y la composición de la pantalla. Conviene definirlas aquí con un boceto antes de volver a programar.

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
3. **El sonido nunca arranca solo.** Siempre lo inicia una acción del estudiante.

## Pendientes

- [ ] Paleta, tipografías y composición de la pantalla.
- [ ] Umbrales numéricos de audibilidad: fracción de energía y nivel mínimo en dBFS (pendiente desde `referencias.md`).
- [ ] Cómo se ve y se oye la comparación A/B.
- [ ] Atajos de teclado de las escenas (pausar e identificar, repetir, paso anterior y siguiente) y cómo se abre una escena desde un símbolo.
- [ ] Formato del guion de una escena y lista cerrada de instrucciones.
- [ ] Paleta semántica: qué color corresponde a cada papel de una señal.
- [ ] Ponder está pensado para Minecraft: hay que confirmar que el ciclo mostrar, predecir, actuar y explicar no se vuelve lento para quien ya domina el tema. Por ejemplo, podría permitirse saltar el «mostrar».
