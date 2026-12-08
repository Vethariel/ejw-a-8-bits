/**
 * Las líneas con voz de una escena (docs/guion/voz/README.md).
 *
 * Cada cuadro que dice Stereo es una línea con su identificador: el del paso
 * para un diálogo (M0-E05-24) y, para lo que depende de una opción, el del
 * paso con su grupo y su clave: M0-E05-29-retro-a, M0-E08-39-reaccion-b,
 * M0-E08-74-a (una variante «segun»), M0-E05-59-retro-logrado.
 */
import type { Escena, Nodo } from './tipos.ts';

export interface LineaDeVoz {
  id: string;
  texto: string;
  /** Si lleva una variable ({oido_agudo}…): no se puede generar de antemano. */
  variable: boolean;
}

/** Una clave de opción en forma de identificador: «lejos, vuelta muy larga (…)» → lejos-vuelta-muy-larga. */
export function claveDeVoz(clave: string): string {
  return clave
    .split('(')[0]
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export function lineasDeVoz(escena: Escena): LineaDeVoz[] {
  const lineas: LineaDeVoz[] = [];
  const agregar = (id: string, texto: string) => lineas.push({ id, texto, variable: /\{[a-z_]+\}/.test(texto) });
  const variantes = (base: string, hijos: Nodo[]) => {
    // Una opción puede agrupar otras (M0-E12-31: cada ventanita con su acierto y sus errores).
    for (const h of hijos) {
      if (h.citado) agregar(`${base}-${claveDeVoz(h.clave)}`, h.valor);
      else if (h.hijos.length) variantes(`${base}-${claveDeVoz(h.clave)}`, h.hijos);
    }
  };
  for (const p of escena.pasos) {
    if (p.tipo === 'dialogo') {
      if (p.citado) agregar(p.id, p.valor);
      else variantes(p.id, p.hijos);
    } else if (p.tipo === 'reto') {
      for (const g of p.hijos) if (g.clave === 'retro' || g.clave === 'reaccion') variantes(`${p.id}-${g.clave}`, g.hijos);
    }
  }
  return lineas;
}

/** Quita las etiquetas de interpretación («[warmly] »): queda el texto que se ve en pantalla. */
export function sinEtiquetas(texto: string): string {
  return texto
    .replace(/\[[^\]]*\]\s*/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Las filas de un archivo de voz: | ID | Texto para la voz | Caracteres |. */
export function leerArchivoDeVoz(markdown: string): Map<string, string> {
  const filas = new Map<string, string>();
  for (const m of markdown.matchAll(/^\| (M\d+-E\d+-\d+(?:-[a-z0-9-]+)?) \| (.+?) \| \d+ \|$/gm)) filas.set(m[1], m[2]);
  return filas;
}

/**
 * Compara el archivo de voz de una escena con su guion: cada fila debe ser una
 * línea de la escena y, sin etiquetas, decir exactamente lo mismo. Una fila con
 * pronunciación en IPA (/…/) no se puede comparar palabra por palabra: avisa.
 */
export function validarVoz(escena: Escena, markdown: string): { nivel: 'error' | 'aviso'; paso: string; mensaje: string }[] {
  const lineas = new Map(lineasDeVoz(escena).map((l) => [l.id, l]));
  const problemas: { nivel: 'error' | 'aviso'; paso: string; mensaje: string }[] = [];
  for (const [id, texto] of leerArchivoDeVoz(markdown)) {
    const linea = lineas.get(id);
    if (!linea) problemas.push({ nivel: 'error', paso: id, mensaje: `Voz: ${id} no es una línea de la escena.` });
    else if (/\/[^/\s][^/]*\//.test(texto)) problemas.push({ nivel: 'aviso', paso: id, mensaje: 'Voz: lleva pronunciación en IPA; comprobar a mano que dice lo mismo que el guion.' });
    else if (sinEtiquetas(texto) !== linea.texto) problemas.push({ nivel: 'error', paso: id, mensaje: `Voz: sin etiquetas no coincide con el guion. Guion: «${linea.texto.slice(0, 60)}…».` });
  }
  return problemas;
}
