/**
 * Puesta en escena: cómo se ve cada paso del guion (docs/guion/puesta/<escena>.md).
 *
 * El guion describe gestos y acciones en prosa, para el equipo. La puesta
 * los traduce, con los mismos identificadores, a datos que el motor usa:
 * pose y ojos de Stereo, efectos del escenario y anclas de lo que se pide.
 * Así el texto aprobado no se toca (como la carpeta voz/).
 *
 * Una línea por paso:
 *
 *   M0-E01-03  ojos: feliz, mira: frente; 50 % ojos: normal, mira: abajoIzq; 85 % ojos: tierno
 *
 * Los tramos se separan con «;». Un tramo que empieza con «N %» ocurre en ese
 * punto de la línea (de la voz, o de la duración del gesto); los demás, al
 * empezar el paso.
 */
import type { Problema } from './tipos.ts';

export const POSES = ['quieto', 'saludo', 'senala', 'senalaIzq', 'brazos', 'pecho', 'rascar', 'dedo'] as const;
export type Pose = (typeof POSES)[number];

export const OJOS = [
  'normal',
  'brillantes',
  'estrellas',
  'feliz',
  'tierno',
  'risa',
  'sorpresa',
  'duda',
  'entornados',
  'guino',
  'triste',
  'apagados',
] as const;
export type Ojos = (typeof OJOS)[number];

export const MIRADAS = ['frente', 'izq', 'der', 'arriba', 'abajo', 'arribaDer', 'abajoDer', 'abajoIzq'] as const;
export type Mirada = (typeof MIRADAS)[number];

/** Claves de una directiva y cómo se comprueba su valor. */
export const CLAVES = {
  pose: (v: string) => (POSES as readonly string[]).includes(v),
  ojos: (v: string) => (OJOS as readonly string[]).includes(v),
  mira: (v: string) => (MIRADAS as readonly string[]).includes(v),
  mejillas: (v: string) => v === 'sí' || v === 'no',
  /** Un cambio del escenario propio de la escena (quitar-tela, abrir-tapa…). */
  efecto: (v: string) => /^[a-z0-9-]+$/.test(v),
  /** Lo que se señala con el indicador en un `pedir:` de texto libre. */
  ancla: (v: string) => /^[a-z0-9_.-]+$/.test(v),
  /** Un `pedir:` que espera algo del propio motor: que el estudiante pause, o que vuelva a la banderita anterior. */
  espera: (v: string) => v === 'pausa' || v === 'marca-anterior',
  /** Qué sonido del taller toca un `sonido:` (tono-referencia, rodilla…). */
  sonido: (v: string) => /^[a-z0-9-]+$/.test(v),
  /** Quita el foco de luz de lo último que se mostró. */
  foco: (v: string) => v === 'ninguno',
} as const;
export type Clave = keyof typeof CLAVES;

export type Directiva = Partial<Record<Clave, string>>;

export interface TramoPuesta {
  /** De 0 a 1; 0 es el inicio del paso. */
  en: number;
  directiva: Directiva;
}

export interface PuestaPaso {
  id: string;
  tramos: TramoPuesta[];
  linea: number;
}

export interface ProblemaPuesta {
  linea: number;
  mensaje: string;
}

/** Lee el bloque de código de una puesta en escena. */
export function leerPuesta(markdown: string): { pasos: Map<string, PuestaPaso>; problemas: ProblemaPuesta[] } {
  const pasos = new Map<string, PuestaPaso>();
  const problemas: ProblemaPuesta[] = [];
  const lineas = markdown.split('\n');
  const apertura = lineas.findIndex((l) => l.startsWith('```'));
  if (apertura < 0) return { pasos, problemas };
  for (let k = apertura + 1; k < lineas.length && !lineas[k].startsWith('```'); k++) {
    const numero = k + 1;
    const linea = lineas[k].replace(/\s+#.*$/, '').trim();
    if (!linea || linea.startsWith('#')) continue;
    const m = linea.match(/^(M\d+-E\d+-\d+[a-z]?)\s+(.*)$/);
    if (!m) {
      problemas.push({ linea: numero, mensaje: `No empieza con un identificador: «${linea}».` });
      continue;
    }
    if (pasos.has(m[1])) problemas.push({ linea: numero, mensaje: `${m[1]} aparece dos veces.` });
    const tramos: TramoPuesta[] = [];
    for (const crudo of m[2].split(';')) {
      let tramo = crudo.trim();
      let en = 0;
      const pct = tramo.match(/^(\d+)\s*%\s*(.*)$/);
      if (pct) {
        en = Number(pct[1]) / 100;
        tramo = pct[2];
      }
      const directiva: Directiva = {};
      for (const par of tramo.split(',')) {
        const [clave, ...resto] = par.split(':');
        const c = clave.trim();
        const v = resto.join(':').trim();
        if (!(c in CLAVES)) problemas.push({ linea: numero, mensaje: `Clave desconocida «${c}» en ${m[1]}.` });
        else if (!CLAVES[c as Clave](v)) problemas.push({ linea: numero, mensaje: `Valor no válido para «${c}»: «${v}» en ${m[1]}.` });
        else directiva[c as Clave] = v;
      }
      tramos.push({ en, directiva });
    }
    pasos.set(m[1], { id: m[1], tramos: tramos.sort((a, b) => a.en - b.en), linea: numero });
  }
  return { pasos, problemas };
}

/** Comprueba una puesta contra su escena: formato, y que cada paso exista. */
export function validarPuesta(escena: { id: string; pasos: { id: string }[] }, markdown: string): Problema[] {
  const { pasos, problemas } = leerPuesta(markdown);
  const ids = new Set(escena.pasos.map((p) => p.id));
  const salida: Problema[] = problemas.map((p) => ({ nivel: 'error', escena: escena.id, linea: p.linea, mensaje: `Puesta: ${p.mensaje}` }));
  for (const p of pasos.values())
    if (!ids.has(p.id)) salida.push({ nivel: 'error', escena: escena.id, paso: p.id, linea: p.linea, mensaje: `Puesta: ${p.id} no es un paso de la escena.` });
  return salida;
}
