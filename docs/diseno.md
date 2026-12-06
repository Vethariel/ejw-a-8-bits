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
