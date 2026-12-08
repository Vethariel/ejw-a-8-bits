/**
 * El taller libre (herramientas.md, «Explorar»): las herramientas ya
 * presentadas, cada una en su lugar del taller y con todo destapado, sin
 * guion. Las mesas de los módulos siguientes se listan tapadas hasta que su
 * herramienta exista.
 */
import { leerCancion, PARTITURAS } from './cancion';
import type { Escenario, EstadoEscenario } from './escenario';
import { BANCO_EDITOR, OSCILOSCOPIO, SEGUNDA_MESA, TERCERA_MESA, CUARTA_MESA, QUINTA_MESA, SEXTA_MESA, SEPTIMA_MESA, OCTAVA_MESA, NOVENA_MESA } from './escenarios';
import { franjaDelEstudiante } from './estudiante';

export interface EstacionLibre {
  id: string;
  nombre: string;
  detalle: string;
  escenario: Escenario<never>;
  estado: () => EstadoEscenario;
  /** Si lo que se hace aquí cambia la canción del estudiante y hay que guardarla. */
  guardaCancion?: boolean;
}

/** La canción del estudiante o, si todavía no tiene, la primera sugerida. */
function cancion() {
  const c = leerCancion();
  if (c?.notas.length) return c;
  return { camino: 'sugerida' as const, partitura: PARTITURAS[0].id, notas: PARTITURAS[0].notas.map((n) => ({ ...n })) };
}

export const ESTACIONES_LIBRES: EstacionLibre[] = [
  {
    id: 'mesa',
    nombre: 'Generador y osciloscopio',
    detalle: 'El generador, el osciloscopio, el analizador y el parlante, con todos sus controles.',
    escenario: OSCILOSCOPIO as unknown as Escenario<never>,
    estado: () => {
      const e = OSCILOSCOPIO.estadoInicial();
      const { grave, agudo } = franjaDelEstudiante();
      Object.assign(e, { osc: true, formula: true, verPeriodo: true, faseDestapada: true, hoja: 'nada', libre: true });
      Object.assign(e, { analizadorMesa: true, analizador: true, barrido: true, rangoAmplio: true, avisos: true, avisosCompletos: true });
      Object.assign(e, { oidoGrave: grave, oidoAgudo: agudo, agudoVisible: true, graveVisible: true, franja: true });
      Object.assign(e.controles, { 'generador.frecuencia': 440, 'generador.amplitud': 0.5, 'generador.fase': 0 });
      return e;
    },
  },
  {
    id: 'editor',
    nombre: 'Editor de partituras',
    detalle: 'La canción del juego: escribir notas, elegir una partitura sugerida y oírla.',
    escenario: BANCO_EDITOR as unknown as Escenario<never>,
    estado: () => ({ ...BANCO_EDITOR.estadoInicial(), editor: true, cancion: cancion() }),
    guardaCancion: true,
  },
  {
    id: 'esquema',
    nombre: 'Esquema del chip',
    detalle: 'Los planos de la EJW-8: el viaje de la canción y los bloques del chip que faltan.',
    escenario: BANCO_EDITOR as unknown as Escenario<never>,
    estado: () => ({
      ...BANCO_EDITOR.estadoInicial(),
      editor: true,
      esquema: true,
      partituraEnPlano: true,
      siluetas: true,
      latas: ['fuente', 'destino', 'transmisor', 'receptor', 'canal'],
      peligros: true,
      etiquetas: { partitura: 'fuente', chip: 'transmisor', cable: 'canal', parlante: 'receptor', oreja: 'destino' },
      etiquetasReveladas: true,
      zigzag: ['cable', 'parlante'],
      zigzagRevelado: true,
      cancion: cancion(),
    }),
  },
  {
    id: 'fasorscopio',
    nombre: 'Fasorscopio',
    detalle: 'Hasta tres fasores girando: su sombra en el eje real, el par conjugado, la suma, la cámara lenta y su espectro de dos caras.',
    escenario: SEGUNDA_MESA as unknown as Escenario<never>,
    estado: () => ({ ...SEGUNDA_MESA.estadoInicial(), libre: true }),
  },
  {
    id: 'mezclador',
    nombre: 'Mezclador de armónicos',
    detalle: 'La cuadrada, la triangular, la sierra y el pulso armónico por armónico: sus barras, la potencia (Parseval), la oreja de Gibbs y el timbre en la melodía.',
    escenario: TERCERA_MESA as unknown as Escenario<never>,
    estado: () => ({ ...TERCERA_MESA.estadoInicial(), libre: true }),
  },
  {
    id: 'dft',
    nombre: 'Mesa de la DFT',
    detalle: 'El pulso y su sinc al alargar el periodo, los bins de la DFT y la fuga, y el espectrograma en vivo de la canción, el generador o el micrófono.',
    escenario: CUARTA_MESA as unknown as Escenario<never>,
    estado: () => ({ ...CUARTA_MESA.estadoInicial(), libre: true }),
  },
  {
    id: 'filtros',
    nombre: 'Banco de filtros',
    detalle: 'Pasa bajas, pasa altas, pasa banda y ecualizador sobre la canción o ruido: |H(f)| sobre los espectros, h(t), ideal contra práctico y la convolución con un pulso.',
    escenario: QUINTA_MESA as unknown as Escenario<never>,
    estado: () => ({ ...QUINTA_MESA.estadoInicial(), libre: true }),
  },
  {
    id: 'muestreador',
    nombre: 'Muestreador',
    detalle: 'Un tono, una cuadrada o la canción muestreados a cualquier f_s: las muestras, las copias del espectro, el pliegue en f_s/2, el antialiasing y la reconstrucción.',
    escenario: SEXTA_MESA as unknown as Escenario<never>,
    estado: () => ({ ...SEXTA_MESA.estadoInicial(), libre: true }),
  },
  {
    id: 'cuantizador',
    nombre: 'Cuantizador',
    detalle: 'Un tono o la canción con menos bits: los escalones, el error aparte (y solo el error al oído), la curva uniforme o con la ley μ y el piso de ruido.',
    escenario: SEPTIMA_MESA as unknown as Escenario<never>,
    estado: () => ({ ...SEPTIMA_MESA.estadoInicial(), libre: true }),
  },
  {
    id: 'delta',
    nombre: 'Modulador delta',
    detalle: 'Un tono, un golpe, la canción o tu voz con un bit por muestra: la escalera de ±E, la sobrecarga de pendiente, el ruido granular y el tren de bits frente a PCM.',
    escenario: OCTAVA_MESA as unknown as Escenario<never>,
    estado: () => ({ ...OCTAVA_MESA.estadoInicial(), libre: true }),
  },
  {
    id: 'lineal',
    nombre: 'Codificador de línea',
    detalle: 'La partitura en bits, codificada en on-off, polar, bipolar o Manchester (NRZ o RZ): su forma de onda, su DEP, las rachas sin transiciones, las violaciones bipolares y la cinta sonando.',
    escenario: NOVENA_MESA as unknown as Escenario<never>,
    estado: () => ({ ...NOVENA_MESA.estadoInicial(), libre: true }),
  },
];

/** Las mesas que siguen tapadas: una por módulo, con su herramienta (herramientas.md). */
export const MESAS_TAPADAS: { modulo: number; nombre: string }[] = [
];
