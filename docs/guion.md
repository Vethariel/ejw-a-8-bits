# Proceso del guion

*Borrador. Falta la revisión del equipo.*

Cómo se escribe el guion de las lecciones: lo que dice Stereo y lo que pasa en cada escena. El contenido (personajes, ritmo, equivocaciones) está en [narrativa.md](narrativa.md); este documento dice **cómo se produce** y **cómo se revisa**.

## Por qué así

- **De inicio a fin, no por situaciones.** La historia es lineal (ver [narrativa.md](narrativa.md#conflicto-y-emoción)): cada escena se apoya en lo que ya se dijo, en los términos ya presentados, en las decisiones del estudiante y en las promesas abiertas. Por eso las escenas se escriben en orden, desde el módulo 0, y nunca se salta adelante. Escribir líneas sueltas sirvió para encontrar la voz de Stereo, pero no da coherencia ni emoción: las dos dependen de lo que pasó antes.
- **Por niveles, no de corrido.** Primero la voz, después la lista de escenas y al final los diálogos. Generar por niveles da historias más coherentes que generarlo todo de una vez (Mirowski et al., Dramatron).
- **La IA propone, el equipo elige.** El escritor entrega variantes y el equipo escoge y pule, como en la herramienta Ghostwriter de Ubisoft.
- **Unidades pequeñas.** Los modelos de lenguaje tienden a recortar los textos largos: entregan resúmenes o esquemas en vez del texto completo, y se equivocan más al final de las respuestas largas. Por eso se escribe una escena a la vez.
- **Quien escribe no revisa.** Un modelo juzga mal la consistencia de su propio texto. Por eso el escritor y el evaluador son agentes distintos, y la última palabra la tiene el equipo.

## Roles

| Rol | Quién | Qué hace |
|---|---|---|
| **Escritor** | Un subagente de Claude, con las [instrucciones del escritor](#instrucciones-del-escritor) | Escribe el nivel pedido siguiendo las reglas, y nada más |
| **Evaluador** | La sesión principal de Claude | Revisa la entrega contra la [rúbrica](#rúbrica-de-evaluación). No reescribe: devuelve las observaciones al escritor hasta que cumpla |
| **Equipo** | Daniel (dirección), Juan Camilo (teoría) | Aprueba cada nivel antes de pasar al siguiente |
| **Usuario cero** | Andrew | Lee y juega las escenas terminadas, y dice si sirven |

## Niveles

| Nivel | Qué se produce | Archivo | Lo aprueba |
|---|---|---|---|
| 1. Voz | Líneas de referencia de Stereo: frases aprobadas como «así suena» | `guion/stereo-lineas.md` | Equipo |
| 2. Escaleta | La lista de escenas de **toda la historia**, del módulo 0 al 8 y en orden, sin diálogos. Cada escena tiene su momento del ritmo, su objetivo, su cambio emocional, sus decisiones y lo que anuncia o cumple. Fija cuántas escenas hay | `guion/escaleta.md` | Equipo |
| 3. Escenas | El guion de una escena, en el formato de [narrativa.md](narrativa.md#guion). Se escriben **en orden**, una a la vez | `guion/<módulo>/<escena>.md` | Equipo y usuario cero |
| 4. Revisión | Comprobación automática y lectura del usuario cero | — | — |

Cada nivel usa como entrada lo aprobado en el anterior.

**Punto de control:** al terminar las escenas del módulo 0, y antes de escribir el módulo 1, el usuario cero (Andrew) recorre el módulo 0 completo. Lo que diga sobre el ritmo, el largo y la claridad ajusta el proceso antes de multiplicarlo por los demás módulos. Las escenas se escriben desde la primera del módulo 0 hasta la última del módulo 8. Una escena se escribe solo cuando la anterior está aprobada, porque la siguiente depende de ella.

## Bitácora de continuidad

`guion/bitacora.md` guarda el estado de la historia hasta la última escena aprobada. El escritor la lee antes de cada escena y propone sus cambios al entregar; el evaluador los aplica cuando la escena se aprueba. Registra:

- **Términos presentados:** qué término, en qué escena y con qué explicación simple.
- **Hechos establecidos:** lo que ya se dijo del taller, de la consola, de Stereo y del chip.
- **Estado del chip:** qué bloques están terminados.
- **Decisiones del estudiante:** cada una como variable con nombre, por ejemplo `{fs_muestras}`, y en qué escena se tomó.
- **Promesas abiertas:** lo anunciado que todavía no se ha cumplido, como el sueño de los dos canales.
- **Equivocaciones y chistes ya usados:** para recordarlos sin repetirlos.
- **Curva emocional:** el estado en que terminó la última escena.

Para conservar la voz, las escenas consecutivas las escribe, cuando se puede, la misma sesión del escritor, que también lee siempre la bitácora.

### Trabajo por tandas

Un escritor escribe una **tanda** de unas cinco escenas seguidas y después se retira. Así lee las reglas y la bitácora una sola vez por tanda, conserva la voz entre escenas y puede corregir sin releer.

1. **Partir el módulo por momentos.** Las tandas siguen los momentos de la escaleta. Los momentos clave (completar un bloque, un cabo suelto, el desenlace) van al principio de una tanda o en una tanda corta, para que el escritor no llegue a ellos con el contexto cargado.
2. **Bitácora de la tanda.** El escritor anota en `guion/tanda.md` lo que cada escena suya agrega (términos, hechos, promesas, chistes, emoción final) y la usa para las escenas siguientes. La bitácora oficial no cambia hasta que el equipo aprueba.
3. **Evaluación por escena, conforme llegan.** El escritor escribe una escena y sigue con la siguiente; el evaluador revisa cada escena apenas está en el archivo. Si encuentra algo grave (física, canon, un momento clave comprimido), detiene al escritor antes de que siga construyendo encima.
4. **Aprobación por tanda.** El equipo aprueba la tanda con las observaciones del evaluador por escena. El evaluador aplica los detalles menores (una palabra repetida, un cuadro largo). Lo que cambie la historia vuelve al escritor, porque puede afectar las escenas siguientes.
5. **Cierre.** Con la tanda aprobada, el evaluador pasa `guion/tanda.md` a la bitácora oficial, borra el archivo y hace el commit. El escritor se retira y la tanda siguiente la empieza un escritor nuevo.

## Instrucciones del escritor

El evaluador entrega este bloque completo, sin resumirlo, en cada encargo al escritor, junto con la tarea concreta.

**Lee antes de escribir** (solo lo necesario: leer el guion entero desde el inicio gasta mucho y no hace falta, porque la bitácora ya guarda lo que pasó):
- `guion/bitacora.md`, completa: es la memoria de la historia.
- `guion/escaleta.md`, solo las entradas de la escena que toca y de la siguiente (y de una escena posterior si la tarea dice que se recuerda allí).
- Las **una o dos últimas escenas aprobadas**, para la voz y para empalmar el comienzo. Una escena anterior se abre solo si la bitácora no basta para un dato concreto, y se busca ese dato, no se lee entera.
- [narrativa.md](narrativa.md), solo las secciones **Stereo** (personalidad, cómo habla, términos por módulo, equivocaciones y manual), **Conflicto y emoción** y **Reglas de la narrativa**.
- [modulos.md](modulos.md), solo el módulo de la tarea.
- [herramientas.md](herramientas.md), solo las herramientas de la escena y sus mecánicas de reto.
- `guion/stereo-lineas.md`: las líneas marcadas «excelente» y «valido» son el ejemplo de la voz; las que tienen un comentario muestran lo que no se hace.

**Voz de Stereo:**
1. Geek, entusiasta, amable, paciente y amigable. Nunca se burla de nadie.
2. Explica con palabras claras y ejemplos concretos. Un término técnico aparece la primera vez con su explicación simple; después se usa sin explicar.
3. Solo usa términos de los módulos que el estudiante ya vio, según la tabla de términos por módulo.
4. Habla de lo que se ve o se oye en la herramienta.
5. Pregunta antes de explicar. Nunca da la respuesta antes del reto.
6. Una idea por cuadro de diálogo, de 140 caracteres como máximo.
7. Se equivoca solo en las concepciones erróneas documentadas del módulo, y siempre corrige en la misma escena con su manual.
8. Trata al estudiante de tú, en español neutro, sin marcas de género: «te doy la bienvenida», no «bienvenido».
9. Stereo no usa adjetivos con género para sí: «¡qué despiste el mío!», no «estoy confundido».
10. Nada de nombres, personajes, frases ni música de juegos o consolas reales.

**Completitud:**
11. Entrega **todo** lo pedido: el número exacto de elementos, escenas o líneas. No resumas, no fusiones y no omitas nada.
12. Si algo te parece que sobra o está mal planteado, entrégalo igual y anótalo aparte en una sección «Observaciones del escritor».
13. No cambies ni elimines texto aprobado. Si propones cambiarlo, hazlo en «Observaciones del escritor».

**Formato:**
14. Usa el formato que pide la tarea. Cada elemento lleva un identificador único.
15. Al final, incluye una tabla de autocomprobación: cuántos elementos se pidieron y cuántos entregaste, por categoría.

**Continuidad y emoción:**
16. Escribe la escena como continuación de la anterior: no vuelvas a presentar lo ya presentado, usa los términos que ya se explicaron y menciona por su variable las decisiones que tomó el estudiante. **En lo que dice Stereo no va el valor de una variable** ({oido_agudo}, una cifra que elige el estudiante): la voz se graba antes de que juegue, y ese cuadro quedaría mudo. Stereo señala dónde se ve («esa marca», «tu franja») y la variable va en las acciones y en lo que muestra la pantalla. Una variable de camino, como {cancion}, sí puede ramificar el diálogo con `segun`, porque cada rama se graba aparte.
17. Cada escena cambia la emoción: entra en el estado que dice la escaleta y sale en el siguiente. Si la escena termina un bloque del chip, sigue los cinco pasos de «La emoción de completar un bloque».
18. No contradigas la bitácora. Si algo nuevo se anuncia, regístralo como promesa abierta; si se cumple una promesa, márcala como cumplida.
19. Al final de la entrega incluye una sección «Cambios a la bitácora» con lo que la escena agrega.

**Naturalidad y emoción** (de la evaluación del equipo a las líneas de referencia):
20. **Los momentos clave no se comprimen.** Una revelación, el sueño de Stereo, terminar un bloque o un cabo suelto con carga emocional ocupan los cuadros que necesiten, con pausas y reacciones. Un momento así resumido en un cuadro es un defecto, aunque quepa en 140 caracteres. La regla 6 dice una idea por cuadro, no un cuadro por momento.
21. **Nada de cierres típicos de IA:** eslóganes («…nunca falla»), antítesis de remate («una curva, no un muro»), moralejas («así se trabaja en el taller») ni frases que resumen lo que ya se vio. Termina con algo concreto: un gesto, una pregunta o lo que pasa a continuación.
22. **Que el final de un cuadro tenga personalidad.** No cierres con pura información de presentación («…el robot que ayudó a diseñar los chips»); deja la exposición en medio y termina con algo vivo.
23. **Después de un error, nada que pueda leerse como sarcasmo.** Nada de exclamaciones de elogio («¡qué buena apuesta!»). Reconoce el razonamiento con calma y concreción: qué tenía de sensato la idea.
24. **Stereo habla dentro del mundo.** Sin etiquetas de la interfaz al inicio de una frase («Banco libre:»); lo que la pantalla ya dice, Stereo no lo anuncia como un rótulo.
25. **Variar cómo se responde a un error.** No empieces siempre igual («Tiene sentido…, pero…», «Tiene su lógica…»). A veces se reconoce la idea, a veces se va directo a lo que muestra la pantalla o el sonido, a veces se pregunta. Nunca uses la misma fórmula en dos retroalimentaciones seguidas.
26. **Lo largo es para la emoción, no para las herramientas.** Explicar cómo funciona una herramienta o un control toma uno o dos cuadros; lo demás lo enseña la pantalla y el estudiante al usarla. Las escenas se alargan solo en los momentos de importancia emocional: un descubrimiento, una equivocación de Stereo, terminar un bloque, una revelación. Explicar por mucho tiempo las herramientas es contraproducente.

## Rúbrica de evaluación

El evaluador revisa cada entrega con esta lista. Una entrega pasa solo si cumple todos los puntos que aplican al nivel.

**Completitud (todos los niveles):**
- [ ] El número de elementos entregados coincide con el pedido, contado por el evaluador y no tomado de la autocomprobación del escritor.
- [ ] No hay elementos fusionados, resumidos ni reemplazados por un esquema.
- [ ] Nada aprobado antes fue cambiado o eliminado.

**Voz (niveles 1 y 3):**
- [ ] Ningún cuadro supera los 140 caracteres.
- [ ] No aparece ningún término de un módulo posterior al de la línea.
- [ ] Cada término nuevo aparece con su explicación simple la primera vez.
- [ ] No hay marcas de género hacia el estudiante ni para Stereo.
- [ ] El tono es amable y claro; ninguna línea es burlona, condescendiente o puro tecnicismo.
- [ ] Ningún momento clave está comprimido en un solo cuadro (regla 20).
- [ ] No hay cierres típicos de IA, finales planos, elogios que suenen a sarcasmo ni etiquetas de la interfaz en el diálogo (reglas 21 a 24).
- [ ] Las retroalimentaciones de los errores no repiten la misma fórmula de entrada (regla 25).
- [ ] Ninguna explicación de una herramienta pasa de dos cuadros seguidos; los tramos largos son de importancia emocional (regla 26).

**Pedagogía (niveles 2 y 3):**
- [ ] Cada objetivo del módulo tiene al menos un reto, y cada reto apunta a un objetivo.
- [ ] Cada concepción errónea del módulo tiene su equivocación de Stereo con los cinco pasos y su página del manual.
- [ ] Stereo no da ninguna respuesta antes de su reto.
- [ ] En las equivocaciones, la opinión del estudiante recibe una reacción inmediata de Stereo que no resuelve, y el cierre reconoce lo que opinó; ninguna retroalimentación diferida depende del manual.
- [ ] Cada escena sigue el ritmo del módulo, y la canción solo suena al final.
- [ ] Los puntos de anclaje existen en la herramienta.

**Continuidad y emoción (niveles 2 y 3):**
- [ ] Ningún término se usa antes de la escena donde se presenta, según la bitácora.
- [ ] La escena no contradice ningún hecho de la bitácora, y las decisiones del estudiante se nombran con su variable; ningún cuadro de diálogo dice el valor de una variable.
- [ ] La emoción de entrada y la de salida coinciden con la escaleta y con la curva emocional de [narrativa.md](narrativa.md#curva-emocional).
- [ ] Si la escena completa un bloque, están los cinco pasos y el cabo suelto no tapa el logro.
- [ ] Las promesas nuevas quedaron registradas, y las cumplidas, marcadas.

**Corrección técnica (niveles 2 y 3):**
- [ ] Las fórmulas y los valores coinciden con [modulos.md](modulos.md) y con Lathi.

El evaluador informa al equipo cada punto que no se cumple, con la línea o el elemento concreto. Las comprobaciones contables las hace `npm run guion` (en `web/`): identificadores, instrucciones, cuadros de 140 caracteres, referencias entre retos y variantes, marcas y pausas. El evaluador lo corre en cada entrega; una escena con errores no pasa.

## Referencias

- Mirowski, P., Mathewson, K. W., Pittman, J., y Evans, R. (2023). Co-writing screenplays and theatre scripts with language models: An evaluation by industry professionals. *Proceedings of the 2023 CHI Conference on Human Factors in Computing Systems*. https://arxiv.org/abs/2209.14958
- Ubisoft La Forge. (2023). *The convergence of AI and creativity: Introducing Ghostwriter*. https://news.ubisoft.com/en-us/article/7Cm07zbBGy4Xml6WgYi25d/the-convergence-of-ai-and-creativity-introducing-ghostwriter
- Zhang, X., et al. (2025). *LIFEBench: Evaluating length instruction following in large language models*. https://arxiv.org/abs/2505.16234. Pendiente: verificar los autores.
