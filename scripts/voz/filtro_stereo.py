"""Filtro de voz de Stereo (versión «fuerte»).

Convierte la voz generada para Stereo en la de un robot que habla por el
parlantito de su pecho, sin que pierda la entonación (lo que la hace cálida).

Uso:
    python3 scripts/voz/filtro_stereo.py SALIDA/ ENTRADA1.mp3 [ENTRADA2.wav ...]

Lee cualquier formato que entienda ffmpeg y escribe en SALIDA/ un WAV mono de
44,1 kHz por archivo, con el mismo nombre. Necesita ffmpeg, numpy y scipy.

Cadena, en orden (cada etapa usa una idea del curso):
  1. Pasabanda de 300 Hz a 5 kHz: el parlantito del pecho (módulo 4, filtros).
  2. Modulación en anillo a 45 Hz, mezclada al 40 %: el timbre metálico
     (multiplicar por una sinusoide).
  3. Eco de 7 ms con realimentación de 0,45: la caja metálica (sistema LTI).
  4. Retención de muestra x2 y cuantización a 12 bits: textura de 8 bits
     (módulos 5 y 6).
  5. Mezcla con un 20 % de la voz limpia.
  6. Volumen: cada línea se acerca a medias (50 %) a un volumen común de
     -24,5 dB RMS, con un tope de pico de 0,95.
"""

import subprocess
import sys
from pathlib import Path

import numpy as np
from scipy.signal import butter, sosfilt

FS = 44100

# Parámetros de la versión «fuerte», elegida por el equipo (2026-12-07).
SECO = 0.2            # parte de voz limpia en la mezcla final
BANDA_HZ = (300, 5000)
ANILLO_HZ = 45
ANILLO_MEZCLA = 0.4
ECO_MS = 7
ECO_REALIMENTACION = 0.45
BITS = 12
DIEZMO = 2
PICO_MAX = 0.95      # tope de pico de la salida, por seguridad
REFERENCIA_DB = -24.5  # volumen RMS típico de las líneas de Matheus (mediana de M0-E01 a M0-E03)
ACERCAMIENTO = 0.5   # 1: conserva el volumen original; 0: todas las líneas igual


def leer(ruta: Path) -> np.ndarray:
    """Decodifica con ffmpeg a mono, 44,1 kHz, en coma flotante."""
    crudo = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", str(ruta), "-ac", "1", "-ar", str(FS),
         "-f", "s16le", "-"],
        check=True, capture_output=True,
    ).stdout
    return np.frombuffer(crudo, dtype=np.int16).astype(float)


def filtrar(x: np.ndarray, fs: int = FS) -> np.ndarray:
    # 1. Parlantito del pecho.
    y = sosfilt(butter(4, BANDA_HZ, "bandpass", fs=fs, output="sos"), x)
    # 2. Modulación en anillo suave.
    t = np.arange(len(y)) / fs
    y = (1 - ANILLO_MEZCLA) * y + ANILLO_MEZCLA * y * np.sin(2 * np.pi * ANILLO_HZ * t)
    # 3. Eco cortísimo con realimentación.
    d = int(ECO_MS * fs / 1000)
    z = y.copy()
    for i in range(d, len(z)):
        z[i] += ECO_REALIMENTACION * z[i - d]
    y = z / np.abs(z).max()
    # 4. Textura de 8 bits.
    y = np.repeat(y[::DIEZMO], DIEZMO)[: len(y)]
    q = 2 ** (BITS - 1)
    y = np.round(y * q) / q
    # 5. Mezcla con la voz limpia.
    salida = SECO * x / np.abs(x).max() + (1 - SECO) * y
    # 6. Volumen: la línea se acerca a medias a un volumen común. Una línea
    #    [whispers] 6 dB por debajo de lo normal queda 3 dB por debajo: sigue
    #    sonando más baja, pero el salto con la línea siguiente es la mitad.
    #    (Normalizar cada línea a su pico subía las suaves de 7 a 10 dB; copiar
    #    su volumen tal cual dejaba saltos bruscos entre líneas.)
    original_db = 20 * np.log10(rms(x / 32768))
    objetivo_db = REFERENCIA_DB + ACERCAMIENTO * (original_db - REFERENCIA_DB)
    salida *= 10 ** (objetivo_db / 20) / rms(salida)
    pico = np.abs(salida).max()
    if pico > PICO_MAX:
        salida *= PICO_MAX / pico
    return salida


def rms(x: np.ndarray) -> float:
    """Valor RMS de las partes con voz (ignora los silencios)."""
    voz = x[np.abs(x) > 1e-3]
    return float(np.sqrt(np.mean((voz if voz.size else x) ** 2)))


def escribir(ruta: Path, y: np.ndarray, fs: int = FS) -> None:
    from scipy.io import wavfile
    wavfile.write(ruta, fs, (y * 32767).astype(np.int16))


def main(argv: list[str]) -> None:
    if len(argv) < 3:
        sys.exit(__doc__)
    salida = Path(argv[1])
    salida.mkdir(parents=True, exist_ok=True)
    for entrada in map(Path, argv[2:]):
        destino = salida / (entrada.stem + ".wav")
        escribir(destino, filtrar(leer(entrada)))
        print(destino)


if __name__ == "__main__":
    main(sys.argv)
