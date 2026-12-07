/**
 * Lector del guion: convierte el Markdown de una escena en su modelo.
 *
 * El bloque de código de «## Guion» parece YAML pero no lo es: cada
 * instrucción empieza con su identificador, los comentarios van tras «#» y
 * algunas claves son texto libre («lejos, vuelta muy larga (menos de 350 Hz)»).
 * Por eso se lee por líneas y por sangría, sin un lector de YAML.
 */
import type { Escena, Nodo, Paso } from './tipos.ts';

const RE_PASO = /^(\s*)- (M\d+-E\d+-\d+[a-z]?)\s+([a-z][a-z-]*):\s?(.*)$/;

/** Separa el comentario final («# …») de una línea, respetando las comillas. */
export function separarComentario(linea: string): { codigo: string; comentario?: string } {
  let enComillas = false;
  for (let i = 0; i < linea.length; i++) {
    const c = linea[i];
    if (c === '"') enComillas = !enComillas;
    else if (c === '#' && !enComillas && (i === 0 || /\s/.test(linea[i - 1]))) {
      return { codigo: linea.slice(0, i).trimEnd(), comentario: linea.slice(i + 1).trim() || undefined };
    }
  }
  return { codigo: linea.trimEnd() };
}

/** Quita las comillas de un valor «"…"» si las tiene. */
function desentrecomillar(v: string): { valor: string; citado: boolean } {
  const t = v.trim();
  if (t.length >= 2 && t.startsWith('"') && t.endsWith('"')) return { valor: t.slice(1, -1), citado: true };
  return { valor: t, citado: false };
}

/** Parte «clave: valor» en el primer «:» que no esté entre comillas. */
function partirClave(texto: string): { clave: string; resto: string } | null {
  let enComillas = false;
  for (let i = 0; i < texto.length; i++) {
    const c = texto[i];
    if (c === '"') enComillas = !enComillas;
    else if (c === ':' && !enComillas && (i + 1 === texto.length || texto[i + 1] === ' ')) {
      return { clave: texto.slice(0, i).trim(), resto: texto.slice(i + 1) };
    }
  }
  return null;
}

/** Lista «[a, b (c, d), e]» separada por comas fuera de paréntesis. */
export function leerLista(v: string): string[] {
  const t = v.trim();
  if (!t.startsWith('[') || !t.endsWith(']')) return [t];
  const dentro = t.slice(1, -1);
  const partes: string[] = [];
  let nivel = 0;
  let actual = '';
  for (const c of dentro) {
    if (c === '(') nivel++;
    if (c === ')') nivel--;
    if (c === ',' && nivel === 0) {
      partes.push(actual.trim());
      actual = '';
    } else actual += c;
  }
  if (actual.trim()) partes.push(actual.trim());
  return partes;
}

interface LineaHija {
  sangria: number;
  texto: string;
  comentario?: string;
  numero: number;
}

/** Arma el árbol de nodos a partir de líneas sangradas. */
function arbol(lineas: LineaHija[]): Nodo[] {
  const raiz: Nodo[] = [];
  const pila: { sangria: number; hijos: Nodo[] }[] = [{ sangria: -1, hijos: raiz }];
  for (const l of lineas) {
    let texto = l.texto;
    let item = false;
    const sangria = l.sangria;
    if (texto.startsWith('- ')) {
      item = true;
      texto = texto.slice(2);
    }
    const partes = partirClave(texto);
    const nodo: Nodo = partes
      ? { clave: partes.clave, ...desentrecomillar(partes.resto), item, comentario: l.comentario, hijos: [], linea: l.numero }
      : { clave: '', ...desentrecomillar(texto), item, comentario: l.comentario, hijos: [], linea: l.numero };
    while (pila.length > 1 && pila[pila.length - 1].sangria >= sangria) pila.pop();
    pila[pila.length - 1].hijos.push(nodo);
    pila.push({ sangria, hijos: nodo.hijos });
  }
  return raiz;
}

/** Lee el Markdown de una escena. */
export function leerEscena(markdown: string, archivo = ''): Escena {
  const lineas = markdown.split('\n');
  const titulo = lineas.find((l) => l.startsWith('# ')) ?? '';
  const mt = titulo.match(/^# (M\d+-E\d+)\.\s*(.*)$/);
  const escena: Escena = {
    id: mt?.[1] ?? '',
    titulo: mt?.[2] ?? titulo.slice(2),
    archivo,
    cabecera: {},
    pasos: [],
  };
  const aprobada = markdown.match(/\*Aprobada[^(]*\((\d{4}-\d{2}-\d{2})\)/);
  if (aprobada) escena.aprobada = aprobada[1];
  escena.momento = markdown.match(/^- \*\*Momento:\*\* (.*)$/m)?.[1];
  escena.emocion = markdown.match(/^- \*\*Emoción:\*\* (.*)$/m)?.[1];

  // El bloque de código que sigue a «## Guion».
  const inicioSeccion = lineas.findIndex((l) => /^## Guion\s*$/.test(l));
  const apertura = lineas.findIndex((l, i) => i > inicioSeccion && l.startsWith('```'));
  if (inicioSeccion < 0 || apertura < 0) return escena;
  const cierre = lineas.findIndex((l, i) => i > apertura && l.startsWith('```'));
  const bloque = lineas.slice(apertura + 1, cierre < 0 ? undefined : cierre);

  let enGuion = false;
  let seccion: string | undefined;
  let actual: Paso | null = null;
  let hijas: LineaHija[] = [];
  const cerrarPaso = () => {
    if (actual) {
      actual.hijos = arbol(hijas);
      escena.pasos.push(actual);
    }
    actual = null;
    hijas = [];
  };

  bloque.forEach((linea, k) => {
    const numero = apertura + 2 + k; // línea del archivo, contando desde 1
    if (!linea.trim()) return;
    if (!enGuion) {
      const { codigo } = separarComentario(linea);
      const partes = partirClave(codigo);
      if (!partes) return;
      if (partes.clave === 'guion') {
        enGuion = true;
        return;
      }
      const v = partes.resto.trim();
      escena.cabecera[partes.clave] = v.startsWith('[') ? leerLista(v) : desentrecomillar(v).valor;
      return;
    }
    const m = linea.match(RE_PASO);
    if (m) {
      cerrarPaso();
      const { codigo, comentario } = separarComentario(m[4]);
      actual = {
        id: m[2],
        tipo: m[3],
        ...desentrecomillar(codigo),
        comentario,
        seccion,
        hijos: [],
        linea: numero,
      };
      return;
    }
    const sangria = linea.length - linea.trimStart().length;
    const sinSangria = linea.trim();
    if (sinSangria.startsWith('#')) {
      // Un comentario de sección va a la sangría de las instrucciones.
      if (sangria <= 2) {
        cerrarPaso();
        seccion = sinSangria.replace(/^#\s*/, '');
      }
      return;
    }
    if (actual) {
      const { codigo, comentario } = separarComentario(sinSangria);
      if (codigo) hijas.push({ sangria, texto: codigo, comentario, numero });
    }
  });
  cerrarPaso();
  return escena;
}

/** Recorre todos los nodos de un paso, en profundidad. */
export function* nodos(lista: Nodo[]): Generator<Nodo> {
  for (const n of lista) {
    yield n;
    yield* nodos(n.hijos);
  }
}
