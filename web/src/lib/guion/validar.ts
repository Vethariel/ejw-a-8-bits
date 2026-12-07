/**
 * Comprobaciones automáticas de una escena (docs/diseno.md, pendiente
 * «Formato del guion»; docs/guion.md, «Rúbrica de evaluación»).
 *
 * - error: la escena no se puede jugar o rompe una regla contable.
 * - aviso: algo que el motor no puede usar tal cual (por ejemplo, un `pedir:`
 *   en texto libre) o que conviene revisar; no impide jugar.
 */
import { nodos } from './lector.ts';
import { INSTRUCCIONES, MECANICAS, type Escena, type Nodo, type Paso, type Problema } from './tipos.ts';


/** Máximo de caracteres de un cuadro de diálogo (guion.md, regla 6). */
export const MAX_CUADRO = 140;

/** Largo máximo de cada variable dentro de un diálogo (guion.md, regla 6). */
export const LARGO_VARIABLE: Record<string, number> = {
  oido_agudo: 8, // «18,5 kHz»
  oido_grave: 8,
};

/** Largo de un texto contando cada variable por su valor más largo. */
export function largoCuadro(texto: string): number {
  return [...texto.replace(/\{([a-z_]+)\}/g, (_, v: string) => 'x'.repeat(LARGO_VARIABLE[v] ?? v.length + 2))].length;
}

const RE_ANCLA = /^[a-z0-9_]+\.[A-Za-z0-9_.]+$/;
const RE_REF = /^(M\d+-E\d+-\d+[a-z]?)$/;

/** Qué pide un `pedir:`, para que el motor sepa qué esperar. */
export type Pedido =
  | { tipo: 'clic'; ancla: string }
  | { tipo: 'control'; ancla: string; meta?: string }
  | { tipo: 'botones'; rotulos: string[] }
  | { tipo: 'reto' }
  | { tipo: 'ab' }
  | { tipo: 'marcar'; herramienta: string }
  | { tipo: 'variable' }
  | { tipo: 'libre'; texto: string };

export function clasificarPedido(valor: string): Pedido[] {
  const partes = valor.split(/;\s*/);
  return partes.map((v): Pedido => {
    let m = v.match(/^clic en ([a-z0-9_]+\.[A-Za-z0-9_.]+)$/);
    if (m) return { tipo: 'clic', ancla: m[1] };
    m = v.match(/^control ([a-z0-9_]+\.[A-Za-z0-9_.]+)\s*(.*)$/);
    if (m) return { tipo: 'control', ancla: m[1], meta: m[2] || undefined };
    const rotulos = [...v.matchAll(/«([^»]+)»/g)].map((r) => r[1]);
    if (/^(clic en|elegir|contestar con un clic:)\s*«/.test(v) && rotulos.length) return { tipo: 'botones', rotulos };
    if (/^elegir una opción$/.test(v) || /^mover los controles del reto/.test(v)) return { tipo: 'reto' };
    if (/^oír A y B/.test(v)) return { tipo: 'ab' };
    m = v.match(/^marcar en ([a-z0-9_]+)/);
    if (m) return { tipo: 'marcar', herramienta: m[1] };
    if (/^segun\s/.test(v)) return { tipo: 'variable' };
    return { tipo: 'libre', texto: v };
  });
}

/** Las anclas que nombra un paso (`anotar: x.y "…"`, `pedir: clic en x.y`, `control x.y`). */
export function anclasDe(paso: Paso): string[] {
  const v = paso.valor;
  if (paso.tipo === 'anotar') {
    const a = v.split(/\s+/)[0];
    return a ? [a] : [];
  }
  if (paso.tipo === 'pedir' || paso.tipo === 'reto') {
    const encontradas = [...v.matchAll(/(?:clic en|control|marcar en)\s+([a-z0-9_]+\.[a-z0-9_.]+)/g)].map((m) => m[1]);
    for (const n of nodos(paso.hijos)) if (n.clave === 'control' && RE_ANCLA.test(n.valor.split(/\s+/)[0])) encontradas.push(n.valor.split(/\s+/)[0]);
    return encontradas;
  }
  return [];
}

function numeroDe(id: string): [number, string] {
  const m = id.match(/-(\d+)([a-z]?)$/);
  return m ? [Number(m[1]), m[2]] : [NaN, ''];
}

/** Claves de opción de un reto («a», «b»…), si las tiene. */
function opcionesDe(reto: Paso): string[] {
  const op = reto.hijos.find((h) => h.clave === 'opciones');
  return op ? op.hijos.map((h) => h.clave) : [];
}

/** Una variante puede servir a varias opciones: «a, c, d: "…"». */
export function clavesDe(n: Nodo): string[] {
  return n.clave.split(',').map((c) => c.trim()).filter(Boolean);
}

function hijo(p: Paso, clave: string): Nodo | undefined {
  return p.hijos.find((h) => h.clave === clave);
}

export function validarEscena(e: Escena, nombreArchivo?: string): Problema[] {
  const problemas: Problema[] = [];
  const error = (mensaje: string, p?: { id?: string; linea?: number }) =>
    problemas.push({ nivel: 'error', escena: e.id, paso: p?.id, linea: p?.linea, mensaje });
  const aviso = (mensaje: string, p?: { id?: string; linea?: number }) =>
    problemas.push({ nivel: 'aviso', escena: e.id, paso: p?.id, linea: p?.linea, mensaje });

  // Escena y cabecera.
  if (!e.id) error('El título no tiene la forma «# M0-E01. Título».');
  if (nombreArchivo && e.id && !nombreArchivo.endsWith(`${e.id}.md`)) error(`El archivo ${nombreArchivo} no coincide con el título ${e.id}.`);
  for (const clave of ['escena', 'objetivos']) if (!(clave in e.cabecera)) error(`Falta «${clave}:» en la cabecera del guion.`);
  if (!e.pasos.length) error('El bloque del guion no tiene instrucciones.');

  // Identificadores: únicos, de esta escena y en orden.
  const porId = new Map<string, Paso>();
  let anterior: [number, string] = [0, ''];
  for (const p of e.pasos) {
    if (porId.has(p.id)) error(`Identificador repetido: ${p.id}.`, p);
    porId.set(p.id, p);
    if (e.id && !p.id.startsWith(`${e.id}-`)) error(`El identificador ${p.id} no es de la escena ${e.id}.`, p);
    const n = numeroDe(p.id);
    if (n[0] < anterior[0] || (n[0] === anterior[0] && n[1] <= anterior[1])) error(`${p.id} va después de un número mayor o igual: los identificadores deben crecer.`, p);
    anterior = n;
  }

  const marcas = new Set<string>();
  const textos: { texto: string; donde: { id?: string; linea?: number } }[] = [];

  for (const p of e.pasos) {
    if (!(INSTRUCCIONES as readonly string[]).includes(p.tipo)) {
      error(`Instrucción desconocida «${p.tipo}:». La lista cerrada está en narrativa.md.`, p);
      continue;
    }
    switch (p.tipo) {
      case 'dialogo': {
        const segun = p.valor.match(/^segun\s+(reto|respuesta)\s+(\S+)$/) ?? p.valor.match(/^segun\s+(\{[a-z_]+\})$/);
        if (p.citado) textos.push({ texto: p.valor, donde: p });
        else if (segun) {
          if (!p.hijos.length) error('Un «dialogo: segun …» necesita sus variantes debajo.', p);
          for (const h of p.hijos) {
            if (!h.citado) error(`La variante «${h.clave}» no es un texto entre comillas.`, { id: p.id, linea: h.linea });
            else textos.push({ texto: h.valor, donde: { id: p.id, linea: h.linea } });
          }
          if (segun[1] === 'reto' || segun[1] === 'respuesta') {
            const ref = segun[2];
            const objetivo = porId.get(ref);
            if (!RE_REF.test(ref) || !objetivo) error(`«segun ${segun[1]} ${ref}» no apunta a un paso de esta escena.`, p);
            else if (segun[1] === 'reto') {
              if (objetivo.tipo !== 'reto') error(`«segun reto ${ref}» apunta a un «${objetivo.tipo}:», no a un reto.`, p);
              const ops = opcionesDe(objetivo);
              for (const h of p.hijos)
                for (const c of clavesDe(h)) if (ops.length && !ops.includes(c)) error(`La variante «${c}» no es una opción del reto ${ref}.`, { id: p.id, linea: h.linea });
              const cubiertas = p.hijos.flatMap(clavesDe);
              for (const o of ops) if (!cubiertas.includes(o)) error(`Falta la variante para la opción «${o}» del reto ${ref}.`, p);
            }
          }
        } else error('Un diálogo es un texto entre comillas o «segun reto|respuesta <id>» o «segun {variable}».', p);
        break;
      }
      case 'reto': {
        const mecanica = p.valor.split(/\s+/)[0];
        if (!(MECANICAS as readonly string[]).includes(mecanica)) error(`Mecánica de reto desconocida: «${mecanica}».`, p);
        const pregunta = hijo(p, 'pregunta');
        if (pregunta && !pregunta.citado) aviso('La pregunta del reto no va entre comillas.', p);
        const ops = opcionesDe(p);
        for (const grupo of ['retro', 'reaccion']) {
          const g = hijo(p, grupo);
          if (!g) continue;
          for (const h of g.hijos) {
            if (h.citado) textos.push({ texto: h.valor, donde: { id: p.id, linea: h.linea } });
            for (const c of clavesDe(h)) if (ops.length && !ops.includes(c)) error(`«${grupo}: ${c}» no es una opción del reto.`, { id: p.id, linea: h.linea });
          }
          if (ops.length) for (const o of ops) if (!g.hijos.some((h) => clavesDe(h).includes(o))) error(`Falta «${grupo}» para la opción «${o}».`, p);
        }
        break;
      }
      case 'retro':
      case 'reaccion': {
        const ref = p.valor.match(/^reto\s+(\S+)$/)?.[1];
        const reto = ref ? porId.get(ref) : undefined;
        if (!ref || !reto || reto.tipo !== 'reto') error(`«${p.tipo}:» debe apuntar a un reto de esta escena («${p.tipo}: reto <id>»).`, p);
        else {
          if (e.pasos.indexOf(reto) > e.pasos.indexOf(p)) error(`El reto ${ref} va después de su «${p.tipo}:».`, p);
          if (!hijo(reto, p.tipo)) error(`El reto ${ref} no tiene «${p.tipo}:» con las respuestas por opción.`, p);
        }
        break;
      }
      case 'marca': {
        if (!/^[a-z0-9-]+$/.test(p.valor)) error(`La marca «${p.valor}» debe ser un nombre en minúsculas con guiones.`, p);
        if (marcas.has(p.valor)) error(`Marca repetida: «${p.valor}».`, p);
        marcas.add(p.valor);
        break;
      }
      case 'pausa': {
        if (!/^\d+([,.]\d+)?\s*s$/.test(p.valor)) error(`La pausa «${p.valor}» debe ser un número de segundos («2 s»).`, p);
        break;
      }
      case 'anotar': {
        const m = p.valor.match(/^(\S+)\s+"(.+)"$/);
        if (!m) error('«anotar:» lleva un ancla y un texto entre comillas: «anotar: placa.zocalo "chip de sonido"».', p);
        else {
          if (!RE_ANCLA.test(m[1])) aviso(`El ancla «${m[1]}» no tiene la forma herramienta.parte.`, p);
          textos.push({ texto: m[2], donde: p });
        }
        break;
      }
      case 'pedir': {
        for (const pedido of clasificarPedido(p.valor))
          if (pedido.tipo === 'libre') aviso(`«pedir: ${pedido.texto}» es texto libre: el motor necesitará su puesta en escena.`, p);
        break;
      }
    }
  }

  // Cada cuadro cabe en 140 caracteres, contando las variables por su valor más largo.
  for (const { texto, donde } of textos) {
    const largo = largoCuadro(texto);
    if (largo > MAX_CUADRO) error(`Cuadro de ${largo} caracteres (máximo ${MAX_CUADRO}): «${texto.slice(0, 50)}…».`, donde);
  }

  return problemas;
}
