"""Genera web/src/lib/voz/lineas.ts a partir de docs/guion/voz/M*.md.

Una entrada por línea con audio en web/static/voz/: identificador, escena y
texto tal como se ve en pantalla (sin etiquetas de voz).

Uso: python3 scripts/voz/generar_lista.py
"""
import json
import re
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[2]
VOZ = RAIZ / "docs/guion/voz"
AUDIO = RAIZ / "web/static/voz/original"
SALIDA = RAIZ / "web/src/lib/voz/lineas.ts"

lineas = []
for archivo in sorted(VOZ.glob("M*.md")):
    for m in re.finditer(r"^\| (M\d-E\d+-\d+(?:-[a-z0-9-]+)?) \| (.+?) \| \d+ \|$", archivo.read_text(encoding="utf-8"), re.M):
        ident, texto = m.group(1), m.group(2)
        if not (AUDIO / f"{ident}.mp3").exists():
            continue
        limpio = re.sub(r"\[[^\]]*\]\s*", "", texto).strip()
        lineas.append({"id": ident, "escena": re.match(r"M\d-E\d+", ident).group(0), "texto": limpio})

SALIDA.write_text(
    "// Generado por scripts/voz/generar_lista.py. No editar a mano.\n"
    "export interface LineaVoz {\n  id: string;\n  escena: string;\n  texto: string;\n}\n\n"
    f"export const LINEAS_VOZ: LineaVoz[] = {json.dumps(lineas, ensure_ascii=False, indent=2)};\n",
    encoding="utf-8",
)
print(f"{len(lineas)} líneas en {SALIDA.relative_to(RAIZ)}")
