/**
 * Los lugares del taller del prototipo y qué escena ocurre en cada uno.
 */
import { audioTaller } from './audio';
import { franjaDelEstudiante } from './estudiante';
import { clavesDeCancion, guardarCancion, leerCancion, PARTITURAS, type EstadoEditor } from './cancion';
import Editor from './Editor.svelte';
import Fasorscopio from './Fasorscopio.svelte';
import Mezclador from './Mezclador.svelte';
import MesaDft from './MesaDft.svelte';
import BancoFiltros from './BancoFiltros.svelte';
import Muestreador from './Muestreador.svelte';
import Cuantizador from './Cuantizador.svelte';
import ModuladorDelta from './ModuladorDelta.svelte';
import CodificadorLinea from './CodificadorLinea.svelte';
import type { Escenario } from './escenario';
import MesasInstrumentos from './MesasInstrumentos.svelte';
import OsciloscopioInstrumentos from './OsciloscopioInstrumentos.svelte';
import PrimeraMesaInstrumentos from './PrimeraMesaInstrumentos.svelte';
import TelevisorInstrumentos from './TelevisorInstrumentos.svelte';
import { dibujarBanco, dibujarFilaDeMesas, dibujarMesa, dibujarSegundaMesa, dibujarTelevisorCerca, dibujarTerceraMesa, dibujarCuartaMesa, mesasDeLaFila, type EstadoBanco, type EstadoFasorscopio, type EstadoMesas, type EstadoMezclador, type EstadoDft, type EstadoFiltros, type EstadoMuestreo, type EstadoCuantizador, type EstadoDelta, type EstadoLineal, type EstadoOsciloscopio } from './taller';

/** El banco de trabajo, con la EJW-8 bajo su tela (M0-E01). */
export const BANCO: Escenario<EstadoBanco & Record<string, unknown>> = {
  stereo: { x: 100, y: 117 },
  estadoInicial: () => ({ tela: true, tapa: false, placa: false, foco: null }),
  dibujar: (p, _t, e) => dibujarBanco(p, e),
  anclas: {
    tela: { x: 944, y: 424, w: 240, h: 88 },
    'placa.zocalo': { x: 1248, y: 232, w: 112, h: 72, lado: 'abajo' },
  },
  cosas: [
    { nombre: 'Stereo, el robot del taller', x: 400, y: 468, w: 170, h: 252 },
    { nombre: 'El televisor de pruebas y su parlante', x: 64, y: 264, w: 320, h: 224 },
    { nombre: 'La nota de la fábrica', x: 672, y: 128, w: 160, h: 184 },
    { nombre: 'Una foto descolorida de la consola anterior', x: 864, y: 152, w: 152, h: 128 },
    { nombre: 'La EJW-8, la consola nueva', x: 944, y: 424, w: 240, h: 88 },
    { nombre: 'El osciloscopio y el analizador, apagados', x: 1224, y: 400, w: 288, h: 112 },
    { nombre: 'El cable del suelo (cuidado: ya hizo tropezar a Stereo)', x: 240, y: 700, w: 340, h: 70 },
  ],
  efecto(nombre, e) {
    if (nombre === 'quitar-tela') e.tela = false;
    else if (nombre === 'abrir-tapa') e.tapa = true;
  },
  mostrar(que, e) {
    e.placa = que === 'placa';
    e.foco = que === 'tablero' || que === 'foto' ? que : null;
  },
  marca(e) {
    e.foco = null;
  },
};

/** El banco con la tabla del editor de partituras y su tecladito (M0-E13). */
export const BANCO_EDITOR: Escenario<EstadoBanco & EstadoEditor> = {
  ...(BANCO as unknown as Escenario<EstadoBanco & EstadoEditor>),
  // La EJW-8 con la tapa cerrada; a su lado, la tela doblada.
  estadoInicial: () => ({
    tela: false,
    tapa: false,
    placa: false,
    foco: null,
    editor: false,
    tira: false,
    cancion: leerCancion() ?? { camino: null, partitura: null, notas: [] },
  }),
  efecto(nombre, e) {
    if (nombre === 'abrir-editor') e.editor = true;
    else if (nombre === 'parar-vista-previa') audioTaller.pararVentana();
    else if (nombre === 'guardar-cancion') guardarCancion(JSON.parse(JSON.stringify(e.cancion)));
    else if (nombre === 'tira') e.tira = true;
    // M0-E14: los planos de la EJW-8.
    else if (nombre === 'abrir-esquema') Object.assign(e, { esquema: true, rollo: false });
    else if (nombre.startsWith('lata-')) {
      const nuevas = nombre.slice(5).split('-');
      e.latas = [...((e.latas as string[] | undefined) ?? []), ...nuevas];
    } else if (['partitura-en-plano', 'peligros', 'siluetas', 'lapiz', 'cargable'].includes(nombre)) {
      const campo = { 'partitura-en-plano': 'partituraEnPlano', peligros: 'peligros', siluetas: 'siluetas', lapiz: 'lapiz', cargable: 'cargable' }[nombre]!;
      (e as Record<string, unknown>)[campo] = true;
    } else if (nombre === 'revelar-etiquetas') e.etiquetasReveladas = true;
    else if (nombre === 'revelar-zigzag') e.zigzagRevelado = true;
    // M0-E15: nada suena.
    else if (nombre === 'reiniciar-ejw') e.leyendo = performance.now();
    else if (nombre === 'cerrar-placa') e.placa = false;
    else if (nombre === 'primera-silueta') e.primeraSilueta = true;
  },
  mostrar(que, e) {
    BANCO.mostrar?.(que, e);
    if (que === 'esquema') Object.assign(e, { esquema: true, rollo: false });
  },
  variable: (nombre, e) => (nombre === 'cancion' ? clavesDeCancion(e.cancion) : []),
  instrumentos: Editor as unknown as Escenario<EstadoBanco & EstadoEditor>['instrumentos'],
};

/** Junto al televisor de pruebas, con el panel del parlante (M0-E02). */
export const TELEVISOR: Escenario = {
  stereo: { x: 318, y: 117 },
  estadoInicial: () => ({}),
  dibujar: (p) => dibujarTelevisorCerca(p),
  cosas: [
    { nombre: 'El televisor de pruebas', x: 168, y: 140, w: 560, h: 500 },
    { nombre: 'El parlante del televisor: todo lo del taller suena por aquí', x: 736, y: 168, w: 448, h: 472 },
    { nombre: 'Stereo, el robot del taller', x: 1272, y: 468, w: 160, h: 252 },
  ],
  instrumentos: TelevisorInstrumentos,
};

/** La fila de mesas del taller (M0-E03). */
export const MESAS: Escenario<EstadoMesas & Record<string, unknown>> = {
  stereo: { x: 112, y: 117 },
  estadoInicial: () => ({ iluminadas: null, atajos: false }),
  dibujar: (p, t, e) => dibujarFilaDeMesas(p, t, e),
  cosas: (() => {
    // Las zonas salen de la misma geometría que el dibujo (píxeles ×4).
    const m = mesasDeLaFila();
    const zona = (k: number, alto: number) => ({ x: m[k].x * 4, y: (m[k].arriba - alto) * 4, w: m[k].ancho * 4, h: (m[k].suelo - m[k].arriba + alto) * 4 });
    const tapadas = { x: m[2].x * 4, y: (m[7].arriba - 20) * 4, w: (m[7].x + m[7].ancho - m[2].x) * 4, h: (m[2].suelo - m[7].arriba + 20) * 4 };
    return [
      { nombre: 'La primera mesa: el osciloscopio y el analizador', ...zona(0, 28) },
      { nombre: 'Stereo, el robot del taller', x: 448, y: 468, w: 160, h: 252 },
      { nombre: 'Una pantalla redonda, apagada, con una cruz pintada', ...zona(1, 30) },
      { nombre: 'Mesas tapadas con telas: cada una guarda su instrumento', ...tapadas },
      { nombre: 'La mesa del fondo, la de los cables enredados', ...zona(8, 22) },
      { nombre: 'La cuerda con banderitas: cada una es un paso', x: 120, y: 70, w: 1360, h: 60 },
    ];
  })(),
  efecto(nombre, e) {
    if (nombre === 'iluminar-mesas') e.iluminadas = performance.now();
  },
  mostrar(que, e) {
    if (que === 'atajos') e.atajos = true;
  },
  instrumentos: MesasInstrumentos,
};

/** La primera mesa, con el osciloscopio todavía apagado (M0-E04). */
export const PRIMERA_MESA: Escenario = {
  stereo: { x: 2, y: 117 },
  estadoInicial: () => ({ hoja: 'nada' }),
  dibujar: (p) => dibujarMesa(p, { generador: false, oscApagado: true }),
  cosas: [
    { nombre: 'El osciloscopio, apagado y recién limpio', x: 200, y: 120, w: 688, h: 480 },
    { nombre: 'El interruptor del osciloscopio', x: 792, y: 528, w: 56, h: 32 },
    { nombre: 'El parlante del televisor de pruebas', x: 1232, y: 120, w: 296, h: 480 },
    { nombre: 'La etiqueta de los atajos', x: 452, y: 612, w: 140, h: 100 },
    { nombre: 'Stereo, el robot del taller', x: 8, y: 468, w: 160, h: 252 },
  ],
  efecto(nombre, e) {
    if (nombre === 'colgar-hoja') e.hoja = 'colgada';
  },
  mostrar(que, e) {
    if (que === 'objetivos') e.hoja = 'desplegada';
  },
  instrumentos: PrimeraMesaInstrumentos as Escenario['instrumentos'],
};

/** La primera mesa en marcha: el osciloscopio y el generador (M0-E05). */
export const OSCILOSCOPIO: Escenario<EstadoOsciloscopio & Record<string, unknown>> = {
  stereo: { x: 2, y: 117 },
  estadoInicial: () => ({
    osc: false,
    formula: false,
    verPeriodo: false,
    marcaPeriodo: false,
    hoja: 'colgada',
    controles: { 'generador.frecuencia': 220, 'generador.amplitud': 0.5 },
  }),
  dibujar: (p, _t, e) => dibujarMesa(p, { oscApagado: !e.osc, analizador: !!e.analizadorMesa }),
  cosas: [
    { nombre: 'El osciloscopio: dibuja la señal mientras ocurre', x: 200, y: 120, w: 688, h: 480 },
    { nombre: 'El generador: fabrica sonidos de prueba', x: 904, y: 384, w: 296, h: 216 },
    { nombre: 'El parlante del televisor de pruebas', x: 1232, y: 120, w: 296, h: 480 },
    { nombre: 'Stereo, el robot del taller', x: 8, y: 468, w: 160, h: 252 },
  ],
  efecto(nombre, e) {
    const c = e.controles;
    if (nombre === 'encender-osc') e.osc = true;
    else if (nombre === 'ver-periodo') e.verPeriodo = true;
    else if (nombre === 'marca-periodo') e.marcaPeriodo = true;
    else if (nombre === 'destapar-fase') e.faseDestapada = true;
    else if (nombre === 'linea-cero') e.lineaCero = true;
    else if (nombre === 'sombra') e.sombra = { f: c['generador.frecuencia'], A: c['generador.amplitud'], fase: c['generador.fase'] ?? 0 };
    else if (nombre === 'fase-cero') {
      c['generador.fase'] = 0;
      e.sombra = null;
    } else if (nombre === 'media-cero') e.mediaCero = true;
    else if (nombre === 'media-cuadrado') e.mediaCuadrado = true;
    else if (nombre === 'formula-potencia') e.formulaPotencia = true;
    else if (nombre === 'formula-rms-oculto') e.formulaRms = 'oculto';
    else if (nombre === 'formula-rms') {
      e.formulaRms = 'valor';
      e.lineaRms = true;
    } else if (nombre === 'formula-rms-completo') e.formulaRms = 'completo';
    else if (nombre === 'formula-db') e.formulaDb = true;
    else if (nombre === 'rayita') {
      // La rayita del medidor y la potencia de referencia de la fórmula: el nivel de ahora,
      // medido cuando el tono ya se asentó.
      const A = c['generador.amplitud'];
      e.pRef = (A * A) / 2;
      setTimeout(() => {
        const nivel = audioTaller.nivelDb();
        if (Number.isFinite(nivel) && nivel > -80) audioTaller.rayitaDb = nivel;
      }, 400);
    } else if (nombre === 'marca-menos-10') {
      // «10 dB menos» se cuenta desde el nivel de ahora (M0-E08-78): la pizarra lo dice igual que el medidor.
      const A = c['generador.amplitud'];
      e.pRef = (A * A) / 2;
    } else if (nombre === 'tapar-medidor') e.pizarraTapada = true;
    else if (nombre === 'destapar-medidor') e.pizarraTapada = false;
    // M0-E09: la plaquita del pip.
    else if (nombre === 'enchufar-pip') {
      e.pip = true;
      Object.assign(c, { 'generador.mover': 0, 'generador.apretar': 1, 'generador.dar_vuelta': 0 });
    } else if (nombre === 'propuesta-mover') e.propuesta = { mover: 0.5, apretar: 1, vuelta: false };
    else if (nombre === 'propuesta-apretar') e.propuesta = { mover: 0, apretar: 2, vuelta: false };
    else if (nombre === 'propuesta-vuelta') e.propuesta = { mover: 0, apretar: 1, vuelta: true };
    else if (nombre === 'borrar-marca') e.marcaInstante = false;
    else if (nombre === 'desenchufar-pip') {
      // La fórmula vuelve a x(t) = A cos(2πft + φ), en silencio (M0-E09-86).
      Object.assign(e, { pip: false, lupa: false, propuesta: null, marcaInstante: false, cuadrado: false });
      Object.assign(e, { formulaPotencia: false, formulaRms: null, formulaDb: false });
      for (const k of ['generador.mover', 'generador.apretar', 'generador.dar_vuelta', 'osciloscopio.instante']) delete c[k];
    }
    // M0-E10: medir de oído con el barrido.
    else if (nombre === 'tapar-numeros') e.numerosTapados = true;
    else if (nombre === 'barrer-subir') e.direccionBarrido = 'subir';
    else if (nombre === 'barrer-bajar') e.direccionBarrido = 'bajar';
    else if (nombre === 'destapar-agudo') Object.assign(e, { numerosTapados: false, agudoVisible: true });
    else if (nombre === 'destapar-grave') Object.assign(e, { numerosTapados: false, graveVisible: true });
    else if (nombre === 'franja') e.franja = true;
    else if (nombre === 'apuntar-franja') e.hojaFranja = true;
    // M0-E11: lo que se ve y no se oye.
    else if (nombre === 'escala-lenta') e.escalaLenta = true;
    else if (nombre === 'escala-normal') e.escalaLenta = false;
    else if (nombre === 'parpadear-aviso') e.avisoParpadea = true;
    else if (nombre === 'avisos-completos') Object.assign(e, { avisosCompletos: true, avisoParpadea: false });
    else if (nombre === 'pegar-etiqueta') e.etiqueta = true;
    // M0-E12: el viaje de la canción.
    else if (nombre === 'ventanitas') {
      // Las cuatro, en desorden (M0-E12-30); el botoncito de los escaloncitos se apaga.
      const orden = ['lisa', 'puntitos-libres', 'escalera', 'puntitos-en-rayitas'].sort(() => Math.random() - 0.5);
      Object.assign(e, { ventanitas: orden, clasificacion: {}, ventanitasReveladas: false, escaloncitos: false, puntitos: false });
    } else if (nombre === 'revelar-ventanitas') e.ventanitasReveladas = true;
    else if (nombre === 'cerrar-ventanitas') Object.assign(e, { ventanitas: null, congelado: null, escaloncitos: true });
    else if (nombre === 'apagar-escalones') Object.assign(e, { escaloncitos: false, puntitos: false });
  },
  mostrar(que, e) {
    if (que === 'formula') e.formula = true;
    else if (que === 'osciloscopio.cuadrado') e.cuadrado = true;
    else if (que === 'osciloscopio.lupa') e.lupa = true;
  },
  // La esquina del osciloscopio, donde se pega la etiqueta del trato (M0-E11-91).
  anclas: { 'osciloscopio.esquina': { x: 760, y: 152, w: 96, h: 48 } },
  instrumentos: OsciloscopioInstrumentos as unknown as Escenario['instrumentos'],
};

/** La segunda mesa: el fasorscopio, con el analizador y el parlante al lado (M1). */
export const SEGUNDA_MESA: Escenario<EstadoFasorscopio & Record<string, unknown>> = {
  stereo: { x: 2, y: 117 },
  estadoInicial: () => ({
    fasores: [
      { encendido: true, f: 1, A: 0.3, fase: 0, horario: false },
      { encendido: false, f: 2, A: 0.2, fase: 0, horario: false },
      { encendido: false, f: 3, A: 0.15, fase: 0, horario: false },
    ],
    elegido: 0,
    conjugado: false,
    suma: false,
    lateral: false,
    lenta: false,
    bilateral: true,
    controles: {},
  }),
  dibujar: (p) => dibujarSegundaMesa(p),
  cosas: [
    { nombre: 'El fasorscopio: la pantalla redonda y su tira', x: 208, y: 48, w: 448, h: 552 },
    { nombre: 'El tablero de los fasores, con su pizarra', x: 664, y: 48, w: 536, h: 552 },
    { nombre: 'El analizador y el parlante del televisor de pruebas', x: 1216, y: 112, w: 320, h: 488 },
    { nombre: 'Stereo, el robot del taller', x: 8, y: 468, w: 160, h: 252 },
  ],
  instrumentos: Fasorscopio as unknown as Escenario['instrumentos'],
};

/** La tercera mesa: el mezclador de armónicos, con la potencia y el parlante al lado (M2). */
export const TERCERA_MESA: Escenario<EstadoMezclador & Record<string, unknown>> = {
  stereo: { x: 2, y: 117 },
  estadoInicial: () => ({
    forma: 'cuadrada',
    N: 5,
    ciclo: 0.25,
    f0: 220,
    libres: Array.from({ length: 33 }, () => ({ C: 0, theta: 0 })),
    apagados: [],
    quitarPares: false,
    verArmonicos: false,
    elegido: 1,
    controles: {},
  }),
  dibujar: (p) => dibujarTerceraMesa(p),
  cosas: [
    { nombre: 'El mezclador: la suma de armónicos y sus barras', x: 200, y: 48, w: 560, h: 552 },
    { nombre: 'El tablero del mezclador, con su pizarra', x: 776, y: 48, w: 424, h: 552 },
    { nombre: 'La potencia reunida y el parlante del televisor de pruebas', x: 1216, y: 112, w: 320, h: 488 },
    { nombre: 'Stereo, el robot del taller', x: 8, y: 468, w: 160, h: 252 },
  ],
  instrumentos: Mezclador as unknown as Escenario['instrumentos'],
};

/** La cuarta mesa: la mesa de la DFT, con su pizarra y el parlante al lado (M3). */
export const CUARTA_MESA: Escenario<EstadoDft & Record<string, unknown>> = {
  stereo: { x: 2, y: 117 },
  estadoInicial: () => ({
    modo: 'pulso',
    pulso: { razon: 4, tau: 1, t0: 0, fase: false },
    bins: { f: 1000, N: 32, segundo: false, f2: 1100, hann: false },
    espectro: { fuente: 'cancion', N: 2048, f: 440, log: true },
    controles: {},
  }),
  dibujar: (p) => dibujarCuartaMesa(p),
  cosas: [
    { nombre: 'La mesa de la DFT: arriba el tiempo, abajo la frecuencia', x: 136, y: 48, w: 816, h: 552 },
    { nombre: 'El tablero de perillas de la mesa', x: 960, y: 48, w: 256, h: 552 },
    { nombre: 'La pizarra y el parlante del televisor de pruebas', x: 1224, y: 112, w: 312, h: 488 },
    { nombre: 'Stereo, el robot del taller', x: 8, y: 468, w: 160, h: 252 },
  ],
  instrumentos: MesaDft as unknown as Escenario['instrumentos'],
};

/** La quinta mesa: el banco de filtros, con su pizarra y el parlante al lado (M4). */
export const QUINTA_MESA: Escenario<EstadoFiltros & Record<string, unknown>> = {
  stereo: { x: 2, y: 117 },
  estadoInicial: () => ({
    tipo: 'pasa-bajas',
    fc: 1000,
    orden: 2,
    octavas: 2,
    ideal: false,
    eq: [0, 0, 0, 0, 0],
    fuente: 'cancion',
    puente: false,
    convolucion: false,
    controles: {},
  }),
  // La misma disposición que la mesa de la DFT: pantalla grande, tablero angosto y televisor.
  dibujar: (p) => dibujarCuartaMesa(p),
  cosas: [
    { nombre: 'El banco de filtros: arriba la frecuencia, abajo el tiempo', x: 136, y: 48, w: 816, h: 552 },
    { nombre: 'El tablero de perillas del banco', x: 960, y: 48, w: 256, h: 552 },
    { nombre: 'La pizarra y el parlante del televisor de pruebas', x: 1224, y: 112, w: 312, h: 488 },
    { nombre: 'Stereo, el robot del taller', x: 8, y: 468, w: 160, h: 252 },
  ],
  instrumentos: BancoFiltros as unknown as Escenario['instrumentos'],
};

/** La sexta mesa: el muestreador, con su pizarra y el parlante al lado (M5). */
export const SEXTA_MESA: Escenario<EstadoMuestreo & Record<string, unknown>> = {
  stereo: { x: 2, y: 117 },
  estadoInicial: () => ({ fuente: 'tono', fs: 8000, f: 1000, antialias: false, reconstruccion: 'filtro', puente: false, controles: {} }),
  dibujar: (p) => dibujarCuartaMesa(p),
  cosas: [
    { nombre: 'El muestreador: arriba el tiempo, abajo el espectro y sus copias', x: 136, y: 48, w: 816, h: 552 },
    { nombre: 'El tablero de perillas del muestreador', x: 960, y: 48, w: 256, h: 552 },
    { nombre: 'La pizarra y el parlante del televisor de pruebas', x: 1224, y: 112, w: 312, h: 488 },
    { nombre: 'Stereo, el robot del taller', x: 8, y: 468, w: 160, h: 252 },
  ],
  instrumentos: Muestreador as unknown as Escenario['instrumentos'],
};

/** La séptima mesa: el cuantizador, con su pizarra y el parlante al lado (M6). */
export const SEPTIMA_MESA: Escenario<EstadoCuantizador & Record<string, unknown>> = {
  stereo: { x: 2, y: 117 },
  estadoInicial: () => ({ fuente: 'tono', bits: 4, nivel: 0, tipo: 'uniforme', f: 440, soloError: false, puente: false, controles: {} }),
  dibujar: (p) => dibujarCuartaMesa(p),
  cosas: [
    { nombre: 'El cuantizador: arriba los escalones y el error, abajo la curva y el espectro', x: 136, y: 48, w: 816, h: 552 },
    { nombre: 'El tablero de perillas del cuantizador', x: 960, y: 48, w: 256, h: 552 },
    { nombre: 'La pizarra y el parlante del televisor de pruebas', x: 1224, y: 112, w: 312, h: 488 },
    { nombre: 'Stereo, el robot del taller', x: 8, y: 468, w: 160, h: 252 },
  ],
  instrumentos: Cuantizador as unknown as Escenario['instrumentos'],
};

/** La octava mesa: el modulador delta, con su pizarra y el parlante al lado (M7). */
export const OCTAVA_MESA: Escenario<EstadoDelta & Record<string, unknown>> = {
  stereo: { x: 2, y: 117 },
  estadoInicial: () => ({ fuente: 'tono', E: 0.03, fs: 32000, f: 440, puente: false, controles: {} }),
  dibujar: (p) => dibujarCuartaMesa(p),
  cosas: [
    { nombre: 'El modulador delta: la escalera, los bits, la pendiente y PCM', x: 136, y: 48, w: 816, h: 552 },
    { nombre: 'El tablero de perillas del modulador', x: 960, y: 48, w: 256, h: 552 },
    { nombre: 'La pizarra y el parlante del televisor de pruebas', x: 1224, y: 112, w: 312, h: 488 },
    { nombre: 'Stereo, el robot del taller', x: 8, y: 468, w: 160, h: 252 },
  ],
  instrumentos: ModuladorDelta as unknown as Escenario['instrumentos'],
};

/** La novena mesa: el codificador de línea y la cinta, con su pizarra y el parlante al lado (M8). */
export const NOVENA_MESA: Escenario<EstadoLineal & Record<string, unknown>> = {
  stereo: { x: 2, y: 117 },
  estadoInicial: () => ({
    codigo: 'polar',
    rz: false,
    tasa: 1200,
    secuencia: 'partitura',
    mano: [1, 0, 1, 1, 0, 0, 0, 0, 0, 0, 1, 0, 1, 1, 1, 1, 1, 1, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 1],
    error: false,
    desde: 0,
    controles: {},
  }),
  dibujar: (p) => dibujarCuartaMesa(p),
  cosas: [
    { nombre: 'El codificador de línea: los bits, su forma de onda y su DEP', x: 136, y: 48, w: 816, h: 552 },
    { nombre: 'El tablero de perillas del codificador', x: 960, y: 48, w: 256, h: 552 },
    { nombre: 'La pizarra y el parlante del televisor de pruebas', x: 1224, y: 112, w: 312, h: 488 },
    { nombre: 'Stereo, el robot del taller', x: 8, y: 468, w: 160, h: 252 },
  ],
  instrumentos: CodificadorLinea as unknown as Escenario['instrumentos'],
};

/** El mismo lugar, con el estado en que lo dejó la escena anterior. */
function continuando<E extends Record<string, unknown>>(escenario: Escenario<E>, cambios: (e: E) => void): Escenario {
  return {
    ...escenario,
    estadoInicial: () => {
      const e = escenario.estadoInicial();
      cambios(e);
      return e;
    },
  } as unknown as Escenario;
}

/** Dónde ocurre cada escena del prototipo, en orden. */
export const ESCENAS: { id: string; titulo: string; escenario: Escenario }[] = [
  { id: 'M0-E01', titulo: 'La consola muda', escenario: BANCO as unknown as Escenario },
  { id: 'M0-E02', titulo: 'El parlante de pruebas', escenario: TELEVISOR },
  { id: 'M0-E03', titulo: 'Un paseo por el taller', escenario: MESAS as unknown as Escenario },
  { id: 'M0-E04', titulo: 'Lo que vas a poder hacer', escenario: PRIMERA_MESA },
  { id: 'M0-E05', titulo: 'Un tono en el osciloscopio', escenario: OSCILOSCOPIO as unknown as Escenario },
  {
    id: 'M0-E06',
    titulo: 'La fase que no se oye',
    // M0-E05 termina con el osciloscopio encendido, la fórmula a la vista y el tono en la marca: unos 400 Hz, amplitud 0,9.
    escenario: continuando(OSCILOSCOPIO, (e) => {
      e.osc = true;
      e.formula = true;
      e.verPeriodo = true;
      e.controles['generador.frecuencia'] = 400;
      e.controles['generador.amplitud'] = 0.9;
      e.controles['generador.fase'] = 0;
    }),
  },
  {
    id: 'M0-E07',
    titulo: 'Cuánta potencia lleva',
    // M0-E06 termina con la fase destapada y de vuelta en cero, a 400 Hz y amplitud 0,9.
    escenario: continuando(OSCILOSCOPIO, (e) => {
      e.osc = true;
      e.formula = true;
      e.verPeriodo = true;
      e.faseDestapada = true;
      e.controles['generador.frecuencia'] = 400;
      e.controles['generador.amplitud'] = 0.9;
      e.controles['generador.fase'] = 0;
      e.controles['osciloscopio.cuadrado'] = 0.85;
    }),
  },
  {
    id: 'M0-E08',
    titulo: 'El doble de fuerte',
    // M0-E07 termina con la onda, |x(t)|² y la fórmula completa (P, valor RMS y dB), a 400 Hz y amplitud 0,9.
    escenario: continuando(OSCILOSCOPIO, (e) => {
      e.osc = true;
      e.formula = true;
      e.verPeriodo = true;
      e.faseDestapada = true;
      e.cuadrado = true;
      e.formulaPotencia = true;
      e.formulaRms = 'completo';
      e.formulaDb = true;
      e.pRef = 0.405;
      e.controles['generador.frecuencia'] = 400;
      e.controles['generador.amplitud'] = 0.9;
      e.controles['generador.fase'] = 0;
    }),
  },
  {
    id: 'M0-E09',
    titulo: 'Estirar, mover, dar vuelta',
    // M0-E08 termina con la fórmula completa y el tono 10 dB más bajo: 400 Hz, amplitud 0,285.
    escenario: continuando(OSCILOSCOPIO, (e) => {
      e.osc = true;
      e.formula = true;
      e.verPeriodo = true;
      e.faseDestapada = true;
      e.cuadrado = true;
      e.formulaPotencia = true;
      e.formulaRms = 'completo';
      e.formulaDb = true;
      e.pRef = 0.405;
      e.controles['generador.frecuencia'] = 400;
      e.controles['generador.amplitud'] = 0.285;
      e.controles['generador.fase'] = 0;
    }),
  },
  {
    id: 'M0-E10',
    titulo: 'El barrido',
    // M0-E09 termina con la plaquita guardada, el tono callado a 400 Hz y unos 0,28, y el analizador apagado.
    escenario: continuando(OSCILOSCOPIO, (e) => {
      Object.assign(e, { osc: true, formula: true, verPeriodo: true, faseDestapada: true });
      Object.assign(e, { analizadorMesa: true, analizador: false, barrido: true, rangoAmplio: true });
      e.controles['generador.frecuencia'] = 400;
      e.controles['generador.amplitud'] = 0.285;
      e.controles['generador.fase'] = 0;
    }),
  },
  {
    id: 'M0-E11',
    titulo: 'Lo que se ve y no se oye',
    // M0-E10 termina con la franja sombreada en el analizador y el tono callado, a 0,3,
    // en la frecuencia donde lo dejó el barrido. Sin barrido, la franja va de 20 Hz a 20 kHz.
    escenario: continuando(OSCILOSCOPIO, (e) => {
      const { grave, agudo } = franjaDelEstudiante();
      Object.assign(e, { osc: true, formula: true, verPeriodo: true, faseDestapada: true });
      Object.assign(e, { analizadorMesa: true, analizador: true, barrido: true, rangoAmplio: true, avisos: true });
      Object.assign(e, { oidoGrave: grave, oidoAgudo: agudo, agudoVisible: true, graveVisible: true, franja: true, hojaFranja: true });
      e.controles['generador.frecuencia'] = grave;
      e.controles['generador.amplitud'] = 0.3;
      e.controles['generador.fase'] = 0;
    }),
  },
  {
    id: 'M0-E12',
    titulo: 'El viaje de la canción',
    // M0-E11 termina con la etiqueta «¿Y se oye?» pegada, los avisos a la vista y el tono callado a 400 Hz y 0,3.
    escenario: continuando(OSCILOSCOPIO, (e) => {
      const { grave, agudo } = franjaDelEstudiante();
      Object.assign(e, { osc: true, formula: true, verPeriodo: true, faseDestapada: true, alturaGrande: true });
      Object.assign(e, { analizadorMesa: true, analizador: true, barrido: true, rangoAmplio: true, avisos: true, avisosCompletos: true, etiqueta: true });
      Object.assign(e, { oidoGrave: grave, oidoAgudo: agudo, agudoVisible: true, graveVisible: true, franja: true, hojaFranja: true });
      e.controles['generador.frecuencia'] = 400;
      e.controles['generador.amplitud'] = 0.3;
      e.controles['generador.fase'] = 0;
    }),
  },
  { id: 'M0-E13', titulo: 'La canción del juego', escenario: BANCO_EDITOR as unknown as Escenario },
  {
    id: 'M0-E14',
    titulo: 'El esquema vacío',
    // M0-E13 termina con la tabla del editor callada junto a la consola, la tira clavada en el tablero y Stereo con el rollo de los planos.
    escenario: continuando(BANCO_EDITOR as unknown as Escenario<EstadoBanco & EstadoEditor>, (e) => {
      Object.assign(e, { editor: true, tira: true, rollo: true });
      // Sin canción guardada (se entró directo a esta escena), el plano lleva la primera partitura sugerida.
      if (!e.cancion.notas.length) e.cancion = { camino: 'sugerida', partitura: PARTITURAS[0].id, notas: PARTITURAS[0].notas.map((n) => ({ ...n })) };
    }),
  },
  {
    id: 'M0-E15',
    titulo: 'Nada suena',
    // M0-E14 termina con los planos abiertos, el lápiz junto a la primera silueta, {cancion} cargada y la consola girada hacia ti.
    escenario: continuando(BANCO_EDITOR as unknown as Escenario<EstadoBanco & EstadoEditor>, (e) => {
      Object.assign(e, { editor: true, tira: true, esquema: true, partituraEnPlano: true, lapiz: true, cargable: true, cargada: true, girada: true });
      Object.assign(e, { latas: ['fuente', 'destino', 'transmisor', 'receptor', 'canal'], peligros: true, etiquetasReveladas: true, zigzagRevelado: true });
      e.etiquetas = { partitura: 'fuente', chip: 'transmisor', cable: 'canal', parlante: 'receptor', oreja: 'destino' };
      if (!e.cancion.notas.length) e.cancion = { camino: 'sugerida', partitura: PARTITURAS[0].id, notas: PARTITURAS[0].notas.map((n) => ({ ...n })) };
    }),
  },
];
