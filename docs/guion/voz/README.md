# Voz de Stereo

*Borrador de prueba.*

Texto para generar la voz de Stereo con ElevenLabs, escena por escena. El guion de cada escena (`../m0/`, `../m1/`) sigue siendo la fuente: aquí solo se agregan etiquetas de interpretación.

## Convención

- **Voz:** Matheus, `36rVQA1AOIPwpA3Hg1tC` (voz profesional de la biblioteca; etiqueta de idioma: portugués). **Modelo:** `eleven_v4`.
- **Una fila por cuadro de diálogo**, con el mismo identificador del guion. Cada fila se genera como un audio aparte, con nombre `M0-E01-03.mp3`.
- **Etiquetas entre corchetes, en inglés**, justo antes de las palabras que colorean: `[excited]`, `[warmly]`, `[softly]`, `[whispers]`, `[sad]`, `[sighs]`, `[chuckles]`, `[pause]`… Una etiqueta vale hasta la siguiente. Describen cómo se dice la línea, no lo que hace Stereo.
- **Las etiquetas no se muestran en pantalla.** Al quitarlas, el texto debe quedar idéntico al del guion; si el guion cambia, este archivo se corrige.
- **Velocidad:** `eleven_v4` no tiene control de velocidad. El ritmo se da con `[pause]`, puntos suspensivos y comas.
- **Pronunciación:** si la voz lee mal una palabra, se reemplaza aquí por su IPA entre barras (por ejemplo, `/ˈesteɾeo/`), nunca en el guion.
- **Líneas con variables** (`{cancion}`, `{oido_agudo}`…): no se pueden generar de antemano; quedan solo como texto, salvo que se decida otra cosa.

## Filtro de robot

La voz generada se pasa por el filtro «fuerte» de Stereo, elegido por el equipo: [`scripts/voz/filtro_stereo.py`](../../../scripts/voz/filtro_stereo.py). Parlantito del pecho (pasabanda de 300 Hz a 5 kHz), modulación en anillo a 45 Hz al 40 %, eco metálico de 7 ms, textura de 12 bits y un 20 % de voz limpia.

```
python3 scripts/voz/filtro_stereo.py salida/ M0-E01-03.mp3 M0-E01-04.mp3
```

Necesita ffmpeg, numpy y scipy. Cuando la aplicación reproduzca la voz, el mismo filtro se puede pasar a un AudioWorklet para aplicarlo en vivo.

## Licencia

Cuenta en plan Starter (de pago): lo generado durante la suscripción tiene licencia comercial y se puede publicar sin atribución, siempre que el modelo no esté marcado como Beta. Antes de publicar, comprobar en la ficha de la voz su período de aviso (si la dueña o el dueño deja de compartirla, lo ya generado se conserva, pero no se puede regenerar).

## Consumo

ElevenLabs cobra por carácter enviado, etiquetas incluidas.

| Escena | Líneas | Caracteres sin etiquetas | Con etiquetas |
|---|---|---|---|
| M0-E01 | 26 | 2662 | 3021 |
| M0-E02 | 13 | 1384 | 1484 |
| M0-E03 | 19 | 1923 | 2059 |
| **Total** | **58** | **5969** | **6564** |

Las etiquetas suman cerca de un 10 %. Con esa proporción, los módulos 0 y 1 completos (unos 76 000 caracteres contando las retroalimentaciones de los retos, o 57 000 sin ellas) pedirían unos **84 000 caracteres** (63 000 sin retroalimentaciones) por pasada, sin contar repeticiones. El plan Starter da 38 567 caracteres al mes.
