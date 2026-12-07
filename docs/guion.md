# Proceso del guion

*Borrador. Falta la revisión del equipo.*

Cómo se escribe el guion de las lecciones: lo que dice Stereo y lo que pasa en cada escena. El contenido (personajes, ritmo, equivocaciones) está en [narrativa.md](narrativa.md); este documento dice **cómo se produce** y **cómo se revisa**.

## Por qué así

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
| 2. Escaleta | Lista de escenas de un módulo, sin diálogos. Fija cuántas escenas hay | `guion/<módulo>/escaleta.md` | Equipo |
| 3. Escenas | El guion de una escena, en el formato de [narrativa.md](narrativa.md#guion) | `guion/<módulo>/<escena>.md` | Equipo y usuario cero |
| 4. Revisión | Comprobación automática y lectura del usuario cero | — | — |

Cada nivel usa como entrada lo aprobado en el anterior. El piloto es el módulo 1.

## Instrucciones del escritor

El evaluador entrega este bloque completo, sin resumirlo, en cada encargo al escritor, junto con la tarea concreta.

**Lee antes de escribir:**
- [narrativa.md](narrativa.md): sobre todo la sección **Stereo** (personalidad, cómo habla, términos por módulo, equivocaciones y manual) y **Reglas de la narrativa**.
- [modulos.md](modulos.md): los objetivos, las fórmulas y las concepciones erróneas del módulo de la tarea.
- [herramientas.md](herramientas.md): qué muestra cada herramienta y sus mecánicas de reto.
- `guion/stereo-lineas.md`, si ya existe: las líneas aprobadas son el ejemplo de la voz.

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

**Pedagogía (niveles 2 y 3):**
- [ ] Cada objetivo del módulo tiene al menos un reto, y cada reto apunta a un objetivo.
- [ ] Cada concepción errónea del módulo tiene su equivocación de Stereo con los cinco pasos y su página del manual.
- [ ] Stereo no da ninguna respuesta antes de su reto.
- [ ] Cada escena sigue el ritmo del módulo, y la canción solo suena al final.
- [ ] Los puntos de anclaje existen en la herramienta.

**Corrección técnica (niveles 2 y 3):**
- [ ] Las fórmulas y los valores coinciden con [modulos.md](modulos.md) y con Lathi.

El evaluador informa al equipo cada punto que no se cumple, con la línea o el elemento concreto. Cuando el número de escenas ya esté fijo, se escribirá un script que haga automáticamente las comprobaciones contables.

## Referencias

- Mirowski, P., Mathewson, K. W., Pittman, J., y Evans, R. (2023). Co-writing screenplays and theatre scripts with language models: An evaluation by industry professionals. *Proceedings of the 2023 CHI Conference on Human Factors in Computing Systems*. https://arxiv.org/abs/2209.14958
- Ubisoft La Forge. (2023). *The convergence of AI and creativity: Introducing Ghostwriter*. https://news.ubisoft.com/en-us/article/7Cm07zbBGy4Xml6WgYi25d/the-convergence-of-ai-and-creativity-introducing-ghostwriter
- Zhang, X., et al. (2025). *LIFEBench: Evaluating length instruction following in large language models*. https://arxiv.org/abs/2505.16234. Pendiente: verificar los autores.
