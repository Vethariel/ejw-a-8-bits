# Voz de Stereo

*Voz aprobada por el equipo (2026-12-07): Matheus con el filtro de robot «fuerte».*

Texto para generar la voz de Stereo con ElevenLabs, escena por escena. El guion de cada escena (`../m0/`, `../m1/`) sigue siendo la fuente: aquí solo se agregan etiquetas de interpretación.

## Convención

- **Voz:** Matheus, `36rVQA1AOIPwpA3Hg1tC` (voz profesional de la biblioteca; etiqueta de idioma: portugués). **Modelo:** `eleven_v4`.
- **Una fila por cuadro de diálogo**, con el mismo identificador del guion. Cada fila se genera como un audio aparte, con nombre `M0-E01-03.mp3`.
- **Retroalimentaciones, reacciones y variantes** llevan el identificador del paso con su grupo y su clave: `M0-E05-29-retro-a`, `M0-E08-39-reaccion-b`, `M0-E08-74-a` (una variante `segun`), `M0-E05-59-retro-logrado` (una clave de texto libre, abreviada).
- **Plantilla:** `npm run voz:plantilla -- M0-E09` (en `web/`) crea el archivo de una escena con todas sus líneas sin etiquetas, y aparte las que llevan variables. No toca un archivo que ya exista.
- **Comprobación:** `npm run guion` exige que cada fila, sin etiquetas, diga exactamente lo que dice el guion. Si el guion cambia, la voz desactualizada aparece como error.
- **Etiquetas entre corchetes, en inglés**, justo antes de las palabras que colorean: `[excited]`, `[warmly]`, `[softly]`, `[whispers]`, `[sad]`, `[sighs]`, `[chuckles]`, `[pause]`… Una etiqueta vale hasta la siguiente. Describen cómo se dice la línea, no lo que hace Stereo.
- **Las etiquetas no se muestran en pantalla.** Al quitarlas, el texto debe quedar idéntico al del guion; si el guion cambia, este archivo se corrige.
- **Volumen de la voz:** cinco etiquetas bajan la voz en `eleven_v4`: `[softly]` y `[whispers]` mucho; `[dreamy]`, `[wistfully]` y `[nostalgic]`, unos 3,5 dB, con un tono íntimo que no le va a Stereo (prueba del 2026-12-07, abajo). `[softly]` y `[whispers]` se reservan para cuando Stereo de verdad baja la voz (el secreto de M0-E01). `[dreamy]` y `[wistfully]` no se usan: suenan suaves e íntimas, con un tono que no le va a Stereo. Para un tono tierno, emotivo o triste se usan etiquetas que no bajan el volumen: `[warmly]`, `[gently]`, `[hopeful]`, `[sad]`.
- **Líneas suaves:** `[nostalgic]` baja un poco la voz sin el tono íntimo, y se usa solo si la línea cumple al menos una de estas condiciones: Stereo confiesa algo de sí mismo (su sueño, su pasado, un límite suyo); habla para sí, sin pedir ni explicar nada al estudiante; o el guion la deja caer en un silencio (una pausa, un gesto quieto, los ojos que se apagan). Nunca en instrucciones, explicaciones, retroalimentaciones ni pedidos. El filtro reduce a la mitad la diferencia de volumen con las vecinas. Hoy: M0-E01-38 y 47, M0-E11-83 y 84, M0-E15-20. Una sola etiqueta de volumen por línea, y nunca se pasa de `[softly]` o `[whispers]` a `[excited]` dentro de la misma línea: cada línea se genera por separado y el salto se nota.
- **Velocidad:** `eleven_v4` no tiene control de velocidad. El ritmo se da con `[pause]`, puntos suspensivos y comas.
- **Pronunciación:** si la voz lee mal una palabra, se reemplaza aquí por su IPA entre barras (por ejemplo, `/ˈesteɾeo/`), nunca en el guion.
  Probado en `eleven_v4` (2026-12-09): Matheus leía «cartucho» como «cartujo», y con `/kaɾˈtut͡ʃo/` lo dice bien (`presentacion/voz.md`).
- **Líneas con variables** (`{oido_agudo}`…): no se pueden generar de antemano. Por eso el guion no pone el valor de una variable en lo que dice Stereo (regla 16 de [guion.md](../../guion.md)); si alguna se cuela, queda solo como texto.

## Filtro de robot

La voz generada se pasa por el filtro «fuerte» de Stereo, elegido por el equipo: [`scripts/voz/filtro_stereo.py`](../../../scripts/voz/filtro_stereo.py). Parlantito del pecho (pasabanda de 300 Hz a 5 kHz), modulación en anillo a 45 Hz al 40 %, eco metálico de 7 ms, textura de 12 bits y un 20 % de voz limpia.

```
python3 scripts/voz/filtro_stereo.py salida/ M0-E01-03.mp3 M0-E01-04.mp3
```

Necesita ffmpeg, numpy y scipy. Cuando la aplicación reproduzca la voz, el mismo filtro se puede pasar a un AudioWorklet para aplicarlo en vivo.

Volumen: cada línea se acerca a medias a un volumen común (−24,5 dB RMS, la mediana de las líneas de Matheus). Una línea susurrada 6 dB por debajo queda 3 dB por debajo: sigue sonando más baja, pero el salto con la línea siguiente es la mitad. Dos versiones anteriores fallaban: normalizar cada línea a su pico subía las suaves de 7 a 10 dB, y copiar el volumen original tal cual dejaba saltos bruscos entre líneas.

## Audios

En [`web/static/voz/`](../../../web/static/voz/), un archivo por línea, con el identificador del guion (`M0-E01-03.mp3`):

- `original/`: la voz tal como la generó ElevenLabs (MP3, 128 kbps). Se guarda porque es lo que tiene la licencia y porque no se podría regenerar si la voz deja de estar disponible.
- `stereo/`: la misma línea con el filtro de robot (MP3, 128 kbps).

Generados el 2026-12-07 y el 2026-12-08, una toma por línea: **el módulo 0 está completo** (M0-E01 a M0-E15), 443 líneas y 52 minutos de voz. M0-E11-71 en adelante y M0-E12 a M0-E15 se generaron el 2026-12-08 con el plan Creator.

## Prueba de etiquetas (2026-12-07)

La misma línea con cada etiqueta y sin ninguna, voz Matheus, `eleven_v4`, una toma. Volumen medio de la voz original, antes del filtro.

| Etiqueta | M0-E13-58 «El día que las tres suenen desde aquí dentro…» | Al oído |
|---|---|---|
| ninguna | 2,72 s · −25,8 dB | |
| `[hopeful]` | 2,88 s · −25,4 dB | La mejor: emotiva, sin bajar el volumen |
| `[dreamy]` | 3,20 s · −29,2 dB | Más alegre, pero más baja |
| `[wistfully]` | 3,12 s · −29,6 dB | Suave e íntima: no le va a Stereo |
| `[nostalgic]` | 2,96 s · −29,3 dB | Baja la voz como las dos anteriores |

En M0-E12-31-retro-puntitos-libres-acierto, `[impressed]` (−26,5 dB) y `[amazed]` (−25,7 dB) suenan casi igual y no bajan la voz. En M0-E15-46, `[hopeful]` (−25,0 dB) quedó aprobada.

M0-E01-47 (`[nostalgic]`) se conserva. M0-E01-38 se regeneró con `[nostalgic]` en lugar de `[wistfully]`.

## Licencia

Cuenta en plan Starter (de pago): lo generado durante la suscripción tiene licencia comercial y se puede publicar sin atribución, siempre que el modelo no esté marcado como Beta. Si la dueña o el dueño de la voz deja de compartirla, lo ya generado se conserva, pero no se puede regenerar ni corregir una línea.

**Decisión del equipo (2026-12-07):** se da por cubierta la licencia de uso de la voz con la licencia de la cuenta de ElevenLabs.

## Consumo

ElevenLabs cobra por carácter enviado, etiquetas incluidas.

| Escena | Líneas | Caracteres sin etiquetas | Con etiquetas |
|---|---|---|---|
| M0-E01 | 26 | 2662 | 3018 |
| M0-E02 | 13 | 1384 | 1484 |
| M0-E03 | 19 | 1923 | 2059 |
| **Total generado** | **58** | **5969** | **6561** |

Preparadas con etiquetas el 2026-12-07; generadas ese mismo día de M0-E04 a M0-E11-68-c (unos 37 300 créditos del mes, con las pruebas de etiquetas) y el 2026-12-08 el resto, de M0-E11-71 a M0-E15 (16 402 créditos del plan Creator):

| Escena | Líneas | Caracteres sin etiquetas | Con etiquetas |
|---|---|---|---|
| M0-E04 | 5 | 482 | 573 |
| M0-E05 | 32 | 3342 | 3752 |
| M0-E06 | 18 | 1872 | 2098 |
| M0-E07 | 37 | 4189 | 4583 |
| M0-E08 | 43 | 4131 | 4761 |
| M0-E09 | 38 | 3886 | 4461 |
| M0-E10 | 43 | 4691 | 5289 |
| M0-E11 | 50 | 5139 | 6021 |
| M0-E12 | 35 | 3646 | 4127 |
| M0-E13 | 29 | 3117 | 3584 |
| M0-E14 | 40 | 4499 | 5140 |
| M0-E15 | 15 | 1199 | 1451 |
| **Total** | **385** | **40 193** | **45 840** |

M0-E09 a M0-E15 se etiquetaron el 2026-12-07. Ninguna queda solo como texto: las 11 líneas de M0-E10 y M0-E11 que decían {oido_agudo} u {oido_grave} se reescribieron para señalar la marca o la franja en pantalla (regla 16 de [guion.md](../../guion.md)).

Las etiquetas suman cerca de un 10 %.

**Lo que falta de los módulos 0 y 1** (M0-E04 a M1-E12), contado con el lector del guion el 2026-12-07:

| Qué | Líneas | Caracteres | Con etiquetas (~10 %) |
|---|---|---|---|
| Diálogo principal | 517 | 47 165 | unos 51 900 |
| Retroalimentaciones, reacciones y variantes de los retos | 170 | 17 861 | unos 19 600 |
| Líneas con variables | 11 | 1311 | reescritas sin la cifra (2026-12-07): ya se generan |
| **Total a generar** | **687** | **65 026** | **unos 71 500** |

El plan Starter da 38 567 caracteres al mes.

**Decisiones del equipo (2026-12-07):**
- **Se generan también las retroalimentaciones**, las reacciones y las variantes de los retos: cada estudiante oye solo la de la opción que eligió, pero todas llevan voz.
- **El presupuesto lo decide Daniel.** Lo previsto era seguir con el plan Starter y subir de plan cuando se acabaran los créditos. El 2026-12-08 la cuenta pasó al plan Creator (121 634 créditos al mes).
