# Puesta en escena

*Prototipo. Ver [diseno.md](../../diseno.md#los-ojos-de-stereo).*

El guion de cada escena (`../m0/`, `../m1/`) describe en prosa lo que hace Stereo y lo que pasa en el taller, para que el equipo lo lea. La puesta en escena lo traduce a datos que el motor de escenas usa: la pose y los ojos de Stereo, los efectos del escenario y las anclas de lo que se le pide al estudiante. El guion sigue siendo la fuente; aquí solo se agrega cómo se ve, con los mismos identificadores, como hace la carpeta [voz/](../voz/README.md).

Un paso sin línea aquí no cambia nada de la puesta.

## Formato

Un bloque de código con una línea por paso:

```
M0-E01-31  ojos: brillantes, mira: frente; 35 % mira: izq; 60 % mira: der; 82 % ojos: estrellas
```

- **Tramos** separados por `;`. Un tramo que empieza con `N %` ocurre en ese punto del paso: de la voz, si es un diálogo, o de la duración del gesto. Los demás tramos ocurren al empezar el paso.
- **Claves** separadas por `,`. Por eso los números de la puesta llevan punto decimal (`0.285`, `390..410`), no coma.

| Clave | Valores | Qué hace |
|---|---|---|
| `pose` | `quieto`, `saludo`, `senala`, `senalaIzq`, `brazos`, `pecho`, `rascar`, `dedo` | La pose del cuerpo de Stereo |
| `ojos` | las doce expresiones de [diseno.md](../../diseno.md#los-ojos-de-stereo) | La expresión de los ojos |
| `mira` | `frente`, `izq`, `der`, `arriba`, `abajo`, `arribaDer`, `abajoDer`, `abajoIzq` | Hacia dónde mira |
| `mejillas` | `sí`, `no` | Los píxeles rosados |
| `efecto` | un nombre propio de la escena (`quitar-tela`, `abrir-tapa`), o uno del taller: `volumen-minimo`, `calibrar`, `tapar-medidor`, `destapar-medidor`, `recoger-ab`, `callar`, `borrar-rayita`, `marca-menos-10`, `cerrar-manual`. Varios en un paso, con `+` | Un cambio que el guion cuenta en prosa |
| `ancla` | un nombre del escenario (`tela`) o un control | Lo que señala el indicador en un `pedir:` de texto libre. Si es el control del reto de ajustar en curso, el pedido es ese ajuste y se confirma con «listo» (M0-E10-50: el barrido) |
| `espera` | `pausa`, `marca-anterior` | Un `pedir:` que espera algo del propio motor: que el estudiante pause la escena, o que vuelva a la banderita anterior. Son retos de entorno: cumplidos una vez, al volver a una banderita se omite el bloque entero (la línea que los pide, los pedidos y lo que va entre ellos); mientras se esperan, el estudiante puede «seguir sin probarlo», que salta hasta la banderita siguiente |
| `valor` | un ancla de control (`generador.frecuencia`) | En un reto de ajustar o marcar: el control que se evalúa. Las demás claves del tramo son las respuestas del reto con su rango, en orden, y gana la primera que se cumpla: `valor: generador.frecuencia, logrado: 390..410, cerca: 350..450, lejos-vuelta-muy-larga: ..350`. La primera es la de acertar |
| `relativo` | un ancla de control (`generador.barrido`) | Con `valor`: los rangos del reto son proporciones de ese otro control, que se mide después, y la retroalimentación se calcula cuando se dice (M0-E10-44: la apuesta frente a la medida; `cerca: 0.9..1.1`) |
| `meta` | un número, con punto decimal (`0.285`) | La meta de un `pedir:` de control que el guion da en prosa: «bajando hasta la marca de −10 dB» desde 0,9 es 0,285 |
| `fija` | `ancla=valor` (`generador.amplitud=0.45`) | Pone un control en un valor de golpe |
| `anima` | `ancla=valor` | Lleva un control a un valor en dos segundos, como Stereo girando una perilla |
| `ab` | `ancla=v1/v2` (`generador.amplitud=0.45/0.9`) | Las dos versiones de una comparación A/B; la segunda es la que se busca |
| `pagina` | `decibelios` | Qué página abre `mostrar: manual.pagina` o deja `mostrar: manual-estudiante` |
| `salvo` | `sonando`, `callado` | Omite un `pedir:` en cierta situación: con `sonando`, no pide tocar el tono si el generador ya suena (M0-E06-02); con `callado`, no pide callarlo si no suena (M0-E08-07) |
| `sonido` | `tono-referencia`, `rodilla`, `tono-generador` | Qué sonido del taller toca un `sonido:` que el guion describe en prosa |
| `foco` | `ninguno` | Apaga el foco de lo último que se mostró |

- Las líneas `# …` son títulos de sección, solo para leer.
- `mostrar:`, `anotar:`, `pausa:`, `marca:` y `esperar:` no necesitan puesta: el guion ya los dice en forma de datos. Tampoco un `pedir:` que nombra su ancla (`clic en parlante.silencio`, `control parlante.volumen`). Una marca apaga el foco de lo mostrado y las anotaciones.
- **Banderitas:** volver a una banderita sigue justo después de su marca (M0-E03-21). Por eso cada banderita se nombra por lo que viene: el título de la sección siguiente, si la marca cierra la suya; si no, el nombre de la marca. La última de una escena es «Final».

## Comprobación

`npm run guion` (en `web/`) lee cada escena y, si tiene puesta, comprueba que cada identificador exista en la escena y que cada clave y valor sean válidos.
