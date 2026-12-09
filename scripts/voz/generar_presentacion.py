"""Genera la voz de Stereo de la presentación (presentacion/voz.md).

Para cada línea sin audio en presentacion/public/voz/original/ pide la voz a
ElevenLabs (misma voz y modelo que el taller), la guarda como MP3 y le pasa el
filtro de robot «fuerte» hacia presentacion/public/voz/stereo/.

Uso:
    ELEVENLABS_API_KEY=... uv run --with numpy --with scipy \
        python scripts/voz/generar_presentacion.py

No vuelve a generar una línea que ya tenga audio: para rehacerla, borre su MP3.
"""
import json
import os
import re
import subprocess
import sys
import tempfile
import urllib.request
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[2]
GUION = RAIZ / "presentacion/voz.md"
ORIGINAL = RAIZ / "presentacion/public/voz/original"
STEREO = RAIZ / "presentacion/public/voz/stereo"
FILTRO = RAIZ / "scripts/voz/filtro_stereo.py"

VOZ = "36rVQA1AOIPwpA3Hg1tC"  # Matheus (docs/guion/voz/README.md)
MODELO = "eleven_v4"


def lineas():
    texto = GUION.read_text(encoding="utf-8")
    return re.findall(r"^\| (P-[a-z0-9-]+) \| (.+?) \| \d+ \|$", texto, re.M)


def generar(clave, ident, texto):
    pedido = urllib.request.Request(
        f"https://api.elevenlabs.io/v1/text-to-speech/{VOZ}?output_format=mp3_44100_128",
        data=json.dumps({"text": texto, "model_id": MODELO}).encode(),
        headers={"xi-api-key": clave, "Content-Type": "application/json", "Accept": "audio/mpeg"},
        method="POST",
    )
    with urllib.request.urlopen(pedido) as respuesta:
        (ORIGINAL / f"{ident}.mp3").write_bytes(respuesta.read())


def filtrar(ident):
    with tempfile.TemporaryDirectory() as tmp:
        subprocess.run([sys.executable, str(FILTRO), tmp, str(ORIGINAL / f"{ident}.mp3")], check=True)
        subprocess.run(
            ["ffmpeg", "-loglevel", "error", "-y", "-i", str(Path(tmp) / f"{ident}.wav"),
             "-b:a", "128k", str(STEREO / f"{ident}.mp3")],
            check=True,
        )


def main():
    ORIGINAL.mkdir(parents=True, exist_ok=True)
    STEREO.mkdir(parents=True, exist_ok=True)
    clave = os.environ.get("ELEVENLABS_API_KEY")
    for ident, texto in lineas():
        if not (ORIGINAL / f"{ident}.mp3").exists():
            if not clave:
                sys.exit(f"Falta ELEVENLABS_API_KEY para generar {ident}.")
            print(f"Generando {ident}…")
            generar(clave, ident, texto)
        if not (STEREO / f"{ident}.mp3").exists():
            print(f"Filtrando {ident}…")
            filtrar(ident)
    print("Listo.")


if __name__ == "__main__":
    main()
