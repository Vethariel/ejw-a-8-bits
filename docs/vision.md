# Visión

*Borrador. Falta la revisión del equipo.*

## Qué es

*e^jω a 8 bits* es una herramienta web para aprender los temas del curso *Teoría de la Información y Sistemas de Comunicación* oyendo lo que cada operación le hace a una señal. Cada módulo une tres cosas en el mismo instante:

1. **La ecuación**, con sus parámetros en vivo.
2. **Las gráficas** de la señal en el tiempo y de su espectro.
3. **El sonido** que resulta.

Usarla debe sentirse como estar dentro de un videojuego de 8 bits, no como un curso en línea de tarjetas y formularios (ver [diseno.md](diseno.md#ambiente-se-siente-como-un-videojuego)). La estética de 8 bits también es contenido del curso. El sonido *chiptune* está hecho de ondas cuadradas y triangulares (series de Fourier), muestreo bajo (aliasing) y pocos bits (cuantización).

## Para quién

- **Usuario principal:** estudiantes del curso que ya vieron el tema en clase, o lo están viendo, y no le encuentran intuición a la fórmula.
- **Usuario secundario:** el profesor, que puede proyectar un experimento en clase.
- **Contexto de uso:** computador de escritorio o portátil, con audífonos o parlantes. No hay versión móvil.

## Qué debe lograr

Al terminar un módulo, el estudiante debe poder:

- **Predecir** qué va a oír antes de mover un parámetro, y explicar por qué con la fórmula.
- **Reconocer** el fenómeno de oído, por ejemplo saber que lo que suena es aliasing y no ruido de cuantización.
- **Conectar** el módulo con el anterior. La canción que el estudiante escribe al empezar recorre todos los módulos como si fuera una cadena de comunicación.

La herramienta **no reemplaza** la clase ni el libro: es un laboratorio que la complementa.

## Alcance

**Comprometido:** un módulo 0 de introducción y los ocho módulos, desde complejos y fasores hasta codificación de línea (ver [modulos.md](modulos.md)). El módulo central es Transformada y DFT.

**Extensiones, si alcanza el tiempo:** entropía y Huffman, capacidad de Shannon y códigos correctores (Lathi, caps. 12 y 13).

**Fuera del alcance:** validación con estudiantes (queda como protocolo propuesto), accesibilidad, cuentas de usuario y servidor.

## Restricciones

- **Sitio estático, sin servidor**, publicado en GitHub Pages. El progreso se guarda solo en el navegador.
- **Audio:** sonido sintetizado por el chip, la canción que escribe el estudiante, partituras sugeridas de dominio público y muestras con licencia libre. El equipo no graba muestras propias, porque no alcanza el tiempo. Lo que se graba con el micrófono se procesa en el navegador y nunca se envía; solo se guarda, también en el navegador, si el estudiante decide usarlo en su canción, y se puede borrar.
- **Se oye el algoritmo probado:** el audio sale del mismo código del núcleo DSP que verifican las pruebas, no de una aproximación del navegador.
- **Calendario:** el curso termina en 2026-II. La entrega final incluye el artículo y la sustentación.

## Usuario cero

Andrew Prieto es el **usuario cero**: la primera persona que recorre cada módulo como lo haría un estudiante y dice si la experiencia sirve o no. Ningún módulo se da por terminado sin pasar por él.

- **Qué observa:** si entiende el concepto sin ayuda, dónde se pierde o se aburre, si la historia ayuda o estorba, si los retos son claros y cuánto tarda.
- **Qué no es:** no reemplaza la validación pedagógica con estudiantes, que sigue fuera del alcance como protocolo propuesto. Es una prueba de uso temprana, no una medición del aprendizaje.
- **Límite:** Andrew es parte del equipo y conoce el proyecto, así que no se sorprende como un estudiante nuevo. Si es posible, se complementa con alguien de fuera del equipo que esté tomando el curso.

## Lo que el prototipo actual no cumple

*Resuelto (2026-12-07):* el aplicativo de lecciones por pantallas (barra de módulos, retos, progreso y módulo de fasores) se retiró. El taller de Stereo, que juega las escenas del guion, ocupa su lugar en la raíz del sitio. De lo anterior se conserva el núcleo DSP (`web/src/lib/dsp`) y la paleta de las pantallas de fósforo. Lo que no cumplía:

- **La interfaz parece un LMS plano.** Debe tener ambiente de videojuego, dado por la propia interfaz y no por decoración (ver [diseno.md](diseno.md#ambiente-se-siente-como-un-videojuego)).
- …

## Pendientes

- [x] Completar «Lo que el prototipo actual no cumple».
- [ ] Elegir las partituras sugeridas (ver [narrativa.md](narrativa.md#partituras-sugeridas)).
- [ ] Decidir cómo se registra cada prueba del usuario cero: qué se le pide, qué se anota y dónde.
- [ ] Confirmar si el profesor proyectando en clase es un caso de uso real; afecta tamaños y contraste.
