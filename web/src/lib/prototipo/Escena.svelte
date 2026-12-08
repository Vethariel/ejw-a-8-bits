<script lang="ts">
  import { onDestroy, onMount, tick } from 'svelte';
  import { LINEAS_VOZ } from '#lib/voz/lineas.ts';
  import { urlVoz } from '#lib/voz/url.ts';
  import { audioTaller } from './audio';
  import Cuerda from './Cuerda.svelte';
  import Dialogo from './Dialogo.svelte';
  import type { Escenario, Rect } from './escenario';
  import Lienzo from './Lienzo.svelte';
  import type { Momento, Opcion, Paso, Respuesta } from './pasos';
  import type { Pincel } from './pixel';
  import { dibujarStereo, type Mirada, type Ojos, type Pose } from './stereo';
  import ManualPagina from './ManualPagina.svelte';
  import { manualEstudiante, PAGINAS } from './manual';
  import { franjaDelEstudiante } from './estudiante';
  import { hercios } from './hercios';

  // Motor de escenas del prototipo: corre los pasos de una escena del guion
  // (docs/guion/<módulo>/<escena>.md con su puesta en escena) sobre un
  // escenario del taller. Lo propio de cada lugar lo pone el escenario.
  let {
    pasos: PASOS,
    escenario,
    id,
    siguiente,
    onfin,
  }: {
    pasos: Paso[];
    escenario: Escenario;
    id: string;
    /** La escena que sigue, para el cartel final. */
    siguiente?: { id: string; titulo: string };
    onfin: () => void;
  } = $props();

  /** Las líneas que ya tienen audio generado; las demás se leen solo como texto. */
  const CON_AUDIO = new Set(LINEAS_VOZ.map((l) => l.id));

  // svelte-ignore state_referenced_locally
  const INDICES_MARCA = PASOS.flatMap((p, i) => (p.t === 'marca' ? [i] : []));

  // svelte-ignore state_referenced_locally
  let estado = $state(escenario.estadoInicial());
  let raiz: HTMLDivElement;

  // ── Stereo ────────────────────────────────────────────────────────────
  let pose = $state<Pose>('quieto');
  let ojos = $state<Ojos>('normal');
  let mirada = $state<Mirada>('frente');
  let cambio = 0;
  let mejillas = $state(false);

  // Los ojos siguen la línea: cada cambio parpadea al entrar.
  function mirar(o?: Ojos, m?: Mirada, mej?: boolean) {
    if (o && o !== ojos) {
      ojos = o;
      cambio = performance.now();
    }
    if (m) mirada = m;
    if (mej !== undefined) mejillas = mej;
  }

  // Cambios pendientes dentro de la línea o el gesto actual, según su avance.
  let momentos: Momento[] = [];
  let lineaActual: Extract<Paso, { t: 'dialogo' }> | null = null;
  const prepararLinea = (l: Extract<Paso, { t: 'dialogo' }>) => {
    lineaActual = l;
    if (l.pose) pose = l.pose;
    mirar(l.ojos, l.mira);
    momentos = [...(l.momentos ?? [])].sort((a, b) => a.en - b.en);
  };
  let inicioLinea = 0;
  let duracionEstimada = 1;
  let progresoCongelado = 0;
  function terminarLinea() {
    hablando = false;
    for (const m of momentos) mirar(m.ojos, m.mira, m.mejillas);
    momentos = [];
  }
  function progresoLinea(ahora: number): number {
    const voz = audioTaller.progresoVoz();
    if (hablando && voz !== null) return voz;
    if (pausado) return progresoCongelado;
    return Math.min(1, (ahora - inicioLinea) / duracionEstimada);
  }

  // ── Estado del guion ─────────────────────────────────────────────────
  let i = 0;
  let idDialogo = $state('');
  let texto = $state('');
  let esperando = $state(false);
  let botones = $state<string[]>([]);
  let hablando = $state(false);
  let pausado = $state(false);
  let pidiendo = $state<Extract<Paso, { t: 'pedir' }> | null>(null);
  let anotaciones = $state<{ ancla: string; texto: string }[]>([]);
  /** La última banderita alcanzada; −1 antes de la primera. */
  let seccion = $state(-1);
  let visitadas = $state(new Set<number>());
  type Reto = Extract<Paso, { t: 'reto' }>;
  // svelte-ignore state_referenced_locally
  const RETOS = new Map(PASOS.filter((p): p is Reto => p.t === 'reto').map((r) => [r.id, r]));
  /** Lo que respondió el estudiante en cada reto: la clave de la opción o del rango. */
  const respuestas = new Map<string, string>();
  /** Lo que marcó el estudiante en un reto relativo, hasta que se evalúa (M0-E10-44). */
  const marcados = new Map<string, number>();
  /** El reto cuyas opciones se muestran ahora. */
  let retoActivo = $state<Reto | null>(null);
  /** Tras la retroalimentación de un ajuste no logrado, la escena vuelve a pedirlo aquí. */
  let volverA: number | null = null;
  const OPCIONES_ELEGIBLES = new Set(['opcion-multiple', 'predecir', 'detectar-error', 'reconocer']);

  /** El valor actual de un control, tal como lo dejó el instrumento en el estado. */
  const valorDe = (ancla: string) => (estado as { controles?: Record<string, number> }).controles?.[ancla];

  /** La respuesta de Stereo a lo que eligió el estudiante. */
  const respuestaPara = (lista: Respuesta[], clave: string | undefined) => (clave ? lista.find((r) => r.claves.includes(clave)) : undefined);

  // ── Comparar A/B (M0-E08) ─────────────────────────────────────────────
  type VersionAB = { letra: 'A' | 'B'; valor: number };
  let ab = $state<{ control: string; versiones: VersionAB[]; busca: number; conValores: boolean } | null>(null);
  let abOidas = $state(new Set<string>());
  let abEligiendo = $state<Reto | null>(null);
  let abSonando = $state<string | null>(null);

  function prepararAB(reto: Reto) {
    if (!reto.ab) return;
    // Las dos versiones, en orden al azar (M0-E08-32: «Los mezclo, ¿eh?»).
    const [v1, v2] = reto.ab.valores;
    const versiones: VersionAB[] = Math.random() < 0.5 ? [{ letra: 'A', valor: v1 }, { letra: 'B', valor: v2 }] : [{ letra: 'A', valor: v2 }, { letra: 'B', valor: v1 }];
    ab = { control: reto.ab.control, versiones, busca: reto.ab.busca, conValores: false };
    abOidas = new Set();
  }

  function tocarVersion(v: VersionAB) {
    if (!ab || pausado) return;
    const controles = (estado as { controles?: Record<string, number> }).controles;
    if (controles) controles[ab.control] = v.valor;
    if (audioTaller.fuente !== 'generador') {
      audioTaller.pararTono();
      audioTaller.tocarTono(valorDe('generador.frecuencia') ?? 400, valorDe('generador.amplitud') ?? v.valor);
    }
    abSonando = v.letra;
    abOidas = new Set([...abOidas, v.letra]);
    if (pidiendo?.modo === 'ab' && abOidas.size >= 2) {
      pidiendo = null;
      ejecutar();
    }
  }

  function elegirAB(v: VersionAB) {
    if (!abEligiendo || !ab || pausado || abOidas.size < 2) return;
    respuestas.set(abEligiendo.id, v.valor === ab.busca ? 'acierto' : 'fallo');
    abEligiendo = null;
    audioTaller.clic(true);
    ejecutar();
  }

  // ── El manual ─────────────────────────────────────────────────────────
  let paginaAbierta = $state<string | null>(null);
  let manualDelEstudiante = $state(manualEstudiante.paginas.length > 0);
  let leyendoManual = $state(false);
  /** Lo que Stereo apuntó a lápiz en una página del estudiante (M0-E11-79). */
  function margenDe(pagina: string | undefined): string | undefined {
    if (pagina !== 'limites-oido') return undefined;
    const { grave, agudo } = franjaDelEstudiante();
    return `tu franja: de ${hercios(grave)} a ${hercios(agudo)}`;
  }
  /** La página que se lee del manual del estudiante. */
  let hoja = $state(0);

  /** Retos de entorno ya cumplidos (pausar, volver a una banderita): no se repiten. */
  const cumplidos = new Set<string>();
  let cuerdaResaltada = $state(false);
  let terminado = $state(false);
  let voz = $state(audioTaller.vozActiva);

  // Temporizador que respeta la pausa.
  let temporizador: { id: number; fn: () => void; fin: number; restante: number } | null = null;
  function programar(ms: number, fn: () => void) {
    cancelar();
    temporizador = { id: window.setTimeout(() => ((temporizador = null), fn()), ms), fn, fin: performance.now() + ms, restante: ms };
  }
  function cancelar() {
    if (temporizador) clearTimeout(temporizador.id);
    temporizador = null;
  }

  /** Efectos que valen en cualquier lugar del taller. */
  function efectoDelTaller(nombre: string, silencioso: boolean) {
    if (nombre === 'volumen-minimo') {
      audioTaller.perillaPrevia ??= audioTaller.perilla;
      audioTaller.fijarPerilla(0);
    }
    else if (nombre === 'calibrar') audioTaller.calibrar();
    else if (nombre === 'tapar-medidor') audioTaller.medidorTapado = true;
    else if (nombre === 'destapar-medidor') {
      audioTaller.medidorTapado = false;
      if (ab) ab.conValores = true;
    } else if (nombre === 'recoger-ab') ab = null;
    else if (nombre === 'callar' && !silencioso) audioTaller.pararTono();
    else if (nombre === 'borrar-rayita') {
      audioTaller.rayitaDb = null;
      audioTaller.marcaDb = null;
    } else if (nombre === 'marca-menos-10')
      // Una marca 10 dB por debajo del nivel de ahora (M0-E08-78), cuando el tono ya se asentó.
      setTimeout(() => {
        const nivel = audioTaller.nivelDb();
        if (Number.isFinite(nivel) && nivel > -80) audioTaller.marcaDb = nivel - 10;
      }, 400);
    else if (nombre === 'cerrar-manual') paginaAbierta = null;
    else if (nombre.startsWith('pagina-')) {
      // Una página nueva en el manual del estudiante (M0-E09-83).
      const pagina = nombre.slice('pagina-'.length);
      if (!manualEstudiante.paginas.includes(pagina)) manualEstudiante.paginas.push(pagina);
      hoja = manualEstudiante.paginas.indexOf(pagina);
      manualDelEstudiante = true;
    }
  }

  function aplicar(paso: Paso, silencioso = false) {
    switch (paso.t) {
      case 'gesto':
        if (paso.pose) pose = paso.pose;
        mirar(paso.ojos, paso.mira, paso.mejillas);
        if (silencioso) for (const m of paso.momentos ?? []) mirar(m.ojos, m.mira, m.mejillas);
        break;
      case 'dialogo':
        // Al saltar a una banderita, cada línea pasada deja los ojos como terminó.
        if (silencioso) {
          if (paso.pose) pose = paso.pose;
          mirar(paso.ojos, paso.mira);
          for (const m of paso.momentos ?? []) mirar(m.ojos, m.mira, m.mejillas);
        }
        break;
      case 'accion':
        efectoDelTaller(paso.que, silencioso);
        escenario.efecto?.(paso.que, estado);
        if (!silencioso) audioTaller.clic();
        break;
      case 'control': {
        const controles = (estado as { controles?: Record<string, number> }).controles;
        if (controles && (silencioso || paso.ms === 0)) controles[paso.ancla] = paso.valor;
        break;
      }
      case 'mostrar':
        // La cuerda, el manual y el manual del estudiante son del motor; lo demás, del escenario.
        if (paso.que === 'pasos') cuerdaResaltada = true;
        else if (paso.que === 'manual.pagina') paginaAbierta = paso.pagina ?? 'decibelios';
        else if (paso.que === 'manual-estudiante') {
          const pagina = paso.pagina ?? 'decibelios';
          if (!manualEstudiante.paginas.includes(pagina)) manualEstudiante.paginas.push(pagina);
          hoja = manualEstudiante.paginas.indexOf(pagina);
          manualDelEstudiante = true;
        } else escenario.mostrar?.(paso.que, estado);
        anotaciones = [];
        break;
      case 'anotar':
        anotaciones = [...anotaciones, { ancla: paso.ancla, texto: paso.texto }];
        break;
      case 'marca':
        escenario.marca?.(estado);
        anotaciones = [];
        cuerdaResaltada = false;
        break;
    }
  }

  const esEntorno = (p: Paso | undefined): p is Extract<Paso, { t: 'pedir' }> =>
    p?.t === 'pedir' && (p.modo === 'pausa' || p.modo === 'marca-anterior');

  /**
   * Un reto de entorno ya cumplido no se repite (M0-E03): si la línea que lo
   * pide va seguida de sus pedidos, ya cumplidos, se omite el bloque entero
   * (la línea, los pedidos y los gestos y anotaciones que van entre ellos).
   * Devuelve dónde sigue la escena, o −1 si no hay bloque que omitir.
   */
  function finDeRetoCumplido(desde: number): number {
    let ultimo = -1;
    for (let j = desde; j < PASOS.length; j++) {
      const p = PASOS[j];
      if (esEntorno(p)) {
        if (!cumplidos.has(p.id)) return -1;
        ultimo = j;
      } else if (p.t !== 'gesto' && p.t !== 'anotar' && p.t !== 'accion') break;
    }
    return ultimo < 0 ? -1 : ultimo + 1;
  }

  function ejecutar() {
    while (i < PASOS.length) {
      const paso = PASOS[i++];
      if (paso.t === 'dialogo' && esEntorno(PASOS[i])) {
        const fin = finDeRetoCumplido(i);
        if (fin >= 0) {
          i = fin;
          continue;
        }
      }
      aplicar(paso);
      switch (paso.t) {
        case 'dialogo':
          prepararLinea(paso);
          decir(paso.texto, paso.id);
          return;
        case 'control':
          if (paso.ms > 0) {
            // Stereo gira la perilla despacio (M0-E08-24): el control llega a su valor en paso.ms.
            const controles = (estado as { controles?: Record<string, number> }).controles;
            if (!controles) break;
            const desde = controles[paso.ancla] ?? paso.valor;
            const inicio = performance.now();
            const girar = (t: number) => {
              const x = Math.min(1, (t - inicio) / paso.ms);
              controles[paso.ancla] = desde + (paso.valor - desde) * x;
              if (x < 1) requestAnimationFrame(girar);
              else ejecutar();
            };
            requestAnimationFrame(girar);
            return;
          }
          break;
        case 'reto':
          if (paso.mecanica === 'comparar-ab' && paso.ab) {
            if (!ab) prepararAB(paso);
            if (respuestas.has(paso.id)) break;
            esperando = false;
            abEligiendo = paso;
            return;
          }
          // Un reto ya respondido no se vuelve a pedir al volver a una banderita.
          if (respuestas.has(paso.id) || !OPCIONES_ELEGIBLES.has(paso.mecanica) || !paso.opciones.length) break;
          esperando = false;
          retoActivo = paso;
          return;
        case 'retro': {
          const reto = RETOS.get(paso.reto);
          // Varias retroalimentaciones seguidas, las que calculó el instrumento (M0-E14-30: los errores en el orden del viaje).
          const multiples = (estado as { multiples?: Record<string, string[]> }).multiples;
          if (reto?.valor && multiples?.[reto.valor] && paso.grupo === 'retro') {
            cola = multiples[reto.valor].flatMap((c) => reto.retro.filter((r) => r.claves.includes(c)));
            if (decirDeLaCola(paso)) return;
            break;
          }
          // Una retroalimentación por ventanita, una tras otra (M0-E12-34).
          if (reto?.grupos && paso.grupo === 'retro') {
            const lista = (estado as { reconocido?: { grupo: string; claves: string[] }[] }).reconocido ?? [];
            cola = lista.flatMap(({ grupo, claves }) => claves.flatMap((c) => reto.grupos?.[grupo]?.filter((r) => r.claves.includes(c)) ?? []));
            if (decirDeLaCola(paso)) return;
            break;
          }
          // Una apuesta se compara con lo que se midió después (M0-E10-58).
          if (reto?.relativo && reto.rangos && marcados.has(reto.id)) {
            const ref = valorDe(reto.relativo);
            const v = marcados.get(reto.id)!;
            const r = ref ? reto.rangos.find((x) => v / ref >= x.desde && v / ref <= x.hasta) : undefined;
            if (r) respuestas.set(reto.id, r.clave);
          }
          const clave = respuestas.get(paso.reto);
          const r = reto && respuestaPara(paso.grupo === 'retro' ? reto.retro : reto.reaccion, clave);
          if (!reto || !r) break;
          const opcion = reto.opciones.find((o) => o.clave === clave);
          const logrado = reto.rangos ? reto.rangos[0]?.clave === clave : opcion?.correcta;
          prepararLinea({ ...paso, t: 'dialogo', texto: r.texto, ojos: paso.ojos ?? (logrado ? 'feliz' : 'tierno'), mira: paso.mira ?? 'frente' });
          // Un ajuste no logrado se puede intentar otra vez.
          // Solo si la retroalimentación sigue al pedido sin otro pedido en medio: en M0-E09 llega
          // después de mover el pip, y repetir la marca con la respuesta a la vista no tendría sentido.
          if (reto.rangos && !logrado && !reto.relativo) {
            const pedido = PASOS.findIndex((p) => p.t === 'pedir' && p.modo === 'ajuste' && p.reto === reto.id);
            const otroEnMedio = PASOS.slice(pedido + 1, i - 1).some((p) => ['pedir', 'dialogo', 'reto', 'retro', 'variante'].includes(p.t));
            if (pedido >= 0 && !otroEnMedio) volverA = pedido;
          }
          decir(r.texto, r.voz);
          return;
        }
        case 'variante': {
          // Según una decisión (M0-E13: «sugerida, con cambios»), gana el valor más preciso que tenga línea.
          const claves = paso.variable ? (escenario.variable?.(paso.variable, estado) ?? []) : [respuestas.get(paso.reto)];
          const r = claves.reduce<Respuesta | undefined>((hallada, c) => respuestaPara(paso.variantes, c) ?? hallada, undefined);
          if (!r) break;
          prepararLinea({ ...paso, t: 'dialogo', texto: r.texto });
          decir(r.texto, r.voz);
          return;
        }
        case 'gesto': {
          esperando = false;
          // Un gesto con cambios en el camino dura un poco más, para verlos.
          const dura = paso.momentos?.length ? 1200 : 500;
          momentos = [...(paso.momentos ?? [])].sort((a, b) => a.en - b.en);
          inicioLinea = performance.now();
          duracionEstimada = dura;
          programar(dura, ejecutar);
          return;
        }
        case 'accion':
          programar(400, ejecutar);
          return;
        case 'pedir':
          if (cumplidos.has(paso.id)) break;
          if (paso.salvoSonando && audioTaller.fuente === 'generador') break;
          if (paso.salvoCallado && audioTaller.fuente !== 'generador') break;
          // «Oír A y B»: hay que oír las dos otra vez.
          if (paso.modo === 'ab') abOidas = new Set();
          // Un ajuste ya logrado no se vuelve a pedir.
          if (paso.modo === 'ajuste' && paso.reto) {
            const reto = RETOS.get(paso.reto);
            if (reto?.rangos && respuestas.get(reto.id) === reto.rangos[0]?.clave) break;
          }
          esperando = false;
          pidiendo = paso;
          if (paso.modo === 'ajuste') botones = ['listo'];
          return;
        case 'esperar':
          if (paso.rotulos.length) {
            esperando = false;
            botones = paso.rotulos;
          } else if (!texto) {
            // Sin una línea a la vista (M0-E08-02, al entrar en la escena), el cuadro ofrece «Seguir».
            esperando = false;
            botones = ['seguir'];
          } else esperando = true;
          return;
        case 'sonido':
          if (paso.nombre === 'tono-referencia') audioTaller.tonoReferencia();
          else if (paso.nombre === 'rodilla') audioTaller.rodilla();
          else if (paso.nombre === 'tono-generador' && audioTaller.fuente !== 'generador') {
            audioTaller.pararTono();
            audioTaller.tocarTono(valorDe('generador.frecuencia') ?? 220, valorDe('generador.amplitud') ?? 0.5);
          } else if (paso.nombre === 'pip') {
            // El pip lo toca su botón (M0-E09-12); la escena espera a que la línea que corre termine.
            if (audioTaller.progresoVentana() === null) raiz?.querySelector<HTMLElement>('[data-ancla="generador.tocar"]')?.click();
            const p = audioTaller.progresoVentana();
            if (p !== null) {
              esperando = false;
              programar((1 - p) * 2000 + 150, ejecutar);
              return;
            }
          }
          break;
        case 'pausa':
          esperando = false;
          programar(paso.s * 1000, ejecutar);
          return;
        case 'marca': {
          seccion = INDICES_MARCA.indexOf(i - 1);
          visitadas = new Set([...visitadas, seccion]);
          break;
        }
      }
    }
    terminado = true;
    esperando = false;
  }

  /** Stereo dice una línea: su texto y, si tiene audio, su voz. */
  function decir(linea: string, vozId: string) {
    idDialogo = vozId;
    texto = linea;
    esperando = true;
    inicioLinea = performance.now();
    duracionEstimada = Math.max(1800, texto.length * 62);
    // Si el paso siguiente pide algo, el indicador sale con la frase que lo
    // pide («Anda, destápalo tú»), como en Ponder. Un «esperar» sin botones
    // es lo mismo que esperar el clic del cuadro.
    const sigue = PASOS[i];
    const omitir =
      sigue?.t === 'pedir' &&
      ((sigue.salvoSonando && audioTaller.fuente === 'generador') || (sigue.salvoCallado && audioTaller.fuente !== 'generador'));
    if (sigue?.t === 'pedir' && sigue.modo === 'ab' && !omitir) abOidas = new Set();
    if (sigue?.t === 'reto' && sigue.mecanica === 'comparar-ab' && sigue.ab && !respuestas.has(sigue.id)) {
      // La comparación sale con la línea que la presenta («Te dejo dos botones…»).
      i++;
      if (!ab) prepararAB(sigue);
      esperando = false;
      abEligiendo = sigue;
    }
    if (sigue?.t === 'pedir' && !cumplidos.has(sigue.id) && sigue.modo !== 'ajuste' && !omitir) {
      i++;
      esperando = false;
      pidiendo = sigue;
    } else if (sigue?.t === 'reto' && !respuestas.has(sigue.id) && OPCIONES_ELEGIBLES.has(sigue.mecanica) && sigue.opciones.length) {
      // La pregunta y sus opciones salen con la línea que la hace.
      i++;
      esperando = false;
      retoActivo = sigue;
    } else if (sigue?.t === 'esperar' && !sigue.rotulos.length) i++;
    hablando = false;
    if (voz && CON_AUDIO.has(vozId)) {
      hablando = true;
      audioTaller.hablar(urlVoz(vozId), terminarLinea);
    }
  }

  /** El estudiante elige una opción del reto. */
  function elegir(o: Opcion) {
    if (!retoActivo || pausado) return;
    respuestas.set(retoActivo.id, o.clave);
    retoActivo = null;
    audioTaller.clic(true);
    audioTaller.callar();
    hablando = false;
    for (const m of momentos) mirar(m.ojos, m.mira, m.mejillas);
    momentos = [];
    ejecutar();
  }

  /** Las retroalimentaciones que faltan por decir, una tras otra. */
  let cola: Respuesta[] = [];
  function decirDeLaCola(paso: Paso): boolean {
    const r = cola.shift();
    if (!r) return false;
    const logrado = r.claves.includes('acierto') || r.claves.includes('logrado');
    const base = paso.t === 'retro' ? paso : { id: r.voz };
    prepararLinea({ ...base, id: r.voz, t: 'dialogo', texto: r.texto, ojos: logrado ? 'feliz' : 'tierno', mira: 'frente' });
    decir(r.texto, r.voz);
    return true;
  }

  function avanzar() {
    if (pausado || pidiendo || retoActivo || abEligiendo || botones.length || terminado || !esperando) return;
    audioTaller.callar();
    hablando = false;
    esperando = false;
    for (const m of momentos) mirar(m.ojos, m.mira, m.mejillas);
    momentos = [];
    if (cola.length && decirDeLaCola(PASOS[i - 1])) return;
    if (volverA !== null && volverA >= 0) i = volverA;
    volverA = null;
    ejecutar();
  }

  /** Un instrumento o un ancla del lienzo avisa qué tocó el estudiante. */
  function accion(ancla: string) {
    if (!pidiendo || pausado || pidiendo.ancla !== ancla || pidiendo.modo === 'ajuste') return;
    // Un control con meta sigue solo cuando llega cerca de ella.
    if (pidiendo.modo === 'control' && pidiendo.meta !== undefined) {
      const v = valorDe(ancla);
      // 2,5 % de la meta, con un mínimo pequeño: con 0,285 de amplitud, P tiene que dar 0,04 como dice Stereo (M0-E07-58).
      const tolerancia = Math.max(Math.abs(pidiendo.meta) * 0.025, 0.005);
      if (v === undefined || Math.abs(v - pidiendo.meta) > tolerancia) return;
    }
    // Un control libre, sin meta: la escena sigue cuando el estudiante deja de moverlo un momento.
    if (pidiendo.modo === 'control' && pidiendo.meta === undefined) {
      programar(1500, () => {
        pidiendo = null;
        ejecutar();
      });
      return;
    }
    pidiendo = null;
    ejecutar();
  }

  /**
   * «Seguir sin probarlo»: un reto de entorno no se impone. Salta hasta la
   * banderita siguiente, también las líneas que solo tienen sentido si el
   * estudiante lo hizo («¡Claro! Volviste a la banderita»).
   */
  function saltarReto() {
    if (!pidiendo || !esEntorno(pidiendo)) return;
    cancelar();
    audioTaller.callar();
    audioTaller.clic(true);
    pidiendo = null;
    pausado = false;
    hablando = false;
    const marca = INDICES_MARCA.find((m) => m >= i) ?? PASOS.length - 1;
    for (let j = i; j <= marca; j++) {
      const p = PASOS[j];
      if (esEntorno(p)) cumplidos.add(p.id);
      aplicar(p, true);
    }
    i = marca + 1;
    if (PASOS[marca]?.t === 'marca') {
      seccion = INDICES_MARCA.indexOf(marca);
      visitadas = new Set([...visitadas, seccion]);
    }
    texto = '';
    ejecutar();
  }

  function pulsarBoton() {
    if (pausado) return;
    botones = [];
    audioTaller.clic(true);
    // «Listo» de un ajuste: se evalúa el control contra los rangos del reto.
    if (pidiendo?.modo === 'ajuste' && pidiendo.reto) {
      const reto = RETOS.get(pidiendo.reto);
      const v = valorDe(pidiendo.ancla);
      if (reto?.relativo && v !== undefined) {
        // Se evalúa al decir la retroalimentación, contra la medida de después.
        marcados.set(reto.id, v);
        respuestas.set(reto.id, '');
      } else {
        const rango = v === undefined ? undefined : reto?.rangos?.find((r) => v >= r.desde && v <= r.hasta);
        if (reto && rango) respuestas.set(reto.id, rango.clave);
      }
      pidiendo = null;
    }
    ejecutar();
  }

  function alternarPausa() {
    if (terminado) return;
    pausado = !pausado;
    if (pausado) {
      progresoCongelado = progresoLinea(performance.now());
      audioTaller.pausarVoz();
      if (temporizador) {
        clearTimeout(temporizador.id);
        temporizador.restante = Math.max(0, temporizador.fin - performance.now());
      }
      // «Primero, pausa la escena» (M0-E03-16): pausar era justo lo pedido, y
      // la escena sigue en pausa hasta lo siguiente que pide.
      if (pidiendo?.modo === 'pausa') {
        cumplidos.add(pidiendo.id);
        pidiendo = null;
        temporizador = null;
        ejecutar();
      }
    } else {
      inicioLinea = performance.now() - progresoCongelado * duracionEstimada;
      if (hablando) audioTaller.reanudarVoz();
      if (temporizador) {
        const { fn, restante } = temporizador;
        programar(restante, fn);
      }
    }
  }

  function repetir() {
    if (!idDialogo || pausado || !voz || !CON_AUDIO.has(idDialogo)) return;
    if (lineaActual) prepararLinea(lineaActual);
    inicioLinea = performance.now();
    hablando = true;
    audioTaller.hablar(urlVoz(idDialogo), terminarLinea);
  }

  /**
   * Volver a una banderita sigue justo después de su marca (M0-E03-21);
   * k = −1 vuelve al inicio de la escena.
   */
  function irA(k: number) {
    if (pidiendo?.modo === 'marca-anterior' && k <= seccion) cumplidos.add(pidiendo.id);
    cancelar();
    audioTaller.callar();
    audioTaller.clic(true);
    estado = escenario.estadoInicial();
    pose = 'quieto';
    ojos = 'normal';
    mirada = 'frente';
    momentos = [];
    mejillas = false;
    anotaciones = [];
    pidiendo = null;
    retoActivo = null;
    abEligiendo = null;
    ab = null;
    paginaAbierta = null;
    volverA = null;
    cola = [];
    botones = [];
    pausado = false;
    terminado = false;
    hablando = false;
    texto = '';
    cuerdaResaltada = false;
    const desde = k < 0 ? 0 : INDICES_MARCA[k] + 1;
    for (let j = 0; j < desde; j++) aplicar(PASOS[j], true);
    i = desde;
    seccion = k;
    if (k >= 0) visitadas = new Set([...visitadas, k]);
    ejecutar();
  }

  /** La banderita de atrás: la última alcanzada si ya se avanzó desde ella; si no, la anterior. */
  function anterior() {
    if (seccion < 0) irA(-1);
    else if (i > INDICES_MARCA[seccion] + 2) irA(seccion);
    else irA(seccion - 1);
  }

  function alternarVoz() {
    voz = !voz;
    audioTaller.vozActiva = voz;
    if (!voz) {
      audioTaller.callar();
      hablando = false;
    }
  }

  function teclado(e: KeyboardEvent) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    // Una perilla con el foco se queda con las flechas; Intro y Espacio siguen siendo de la escena.
    if (e.target instanceof HTMLElement && e.target.closest('[role="slider"]') && e.key.startsWith('Arrow')) return;
    switch (e.key) {
      case 'Enter':
        if (e.target instanceof HTMLButtonElement && !e.target.closest('.dialogo')) return;
        e.preventDefault();
        avanzar();
        break;
      case ' ':
        e.preventDefault();
        alternarPausa();
        break;
      case 'r':
      case 'R':
        repetir();
        break;
      case 'ArrowRight':
        e.preventDefault();
        irA(Math.min(seccion + 1, INDICES_MARCA.length - 1));
        break;
      case 'ArrowLeft':
        e.preventDefault();
        anterior();
        break;
      case 'm':
      case 'M':
        audioTaller.alternarSilencio();
        break;
      case '1':
      case '2':
      case '3':
      case '4':
        if (retoActivo) {
          const o = retoActivo.opciones[Number(e.key) - 1];
          if (o) elegir(o);
        }
        break;
    }
  }

  onMount(() => ejecutar());
  // Solo en desarrollo: lo que pide la escena, para jugarla de punta a punta en pruebas automáticas.
  if (import.meta.env.DEV)
    (window as unknown as { __ejwEscena: unknown }).__ejwEscena = {
      get pidiendo() {
        return pidiendo && { ...pidiendo, reto: pidiendo.reto ? RETOS.get(pidiendo.reto) : undefined };
      },
      get estado() {
        return estado;
      },
      get ab() {
        return ab && { ...ab, eligiendo: !!abEligiendo };
      },
      get paso() {
        return PASOS[i - 1]?.id;
      },
      get reto() {
        return retoActivo;
      },
      get pausado() {
        return pausado;
      },
    };
  onDestroy(() => {
    cancelar();
    audioTaller.callar();
    // Salir de M0-E02 sin calibrar no deja el taller en silencio: la perilla vuelve a donde estaba.
    if (audioTaller.perillaPrevia !== null) {
      audioTaller.fijarPerilla(audioTaller.perillaPrevia);
      audioTaller.perillaPrevia = null;
    }
  });

  // ── Anclas: las del lienzo vienen del escenario; las del HTML, de data-ancla ──
  function rectDe(ancla: string): Rect | null {
    const fija = escenario.anclas?.[ancla];
    if (fija) return fija;
    const el = raiz?.querySelector<HTMLElement>(`[data-ancla="${ancla}"]`);
    if (!el) return null;
    const r = raiz.getBoundingClientRect();
    const e = el.getBoundingClientRect();
    const escala = r.width / 1600;
    const lado = el.dataset.lado as Rect['lado'];
    return { x: (e.left - r.left) / escala, y: (e.top - r.top) / escala, w: e.width / escala, h: e.height / escala, lado };
  }
  let rectPedido = $state<Rect | null>(null);
  let rectsAnotacion = $state<(Rect | null)[]>([]);
  /** El texto en vivo de un ancla, si lo ofrece (data-anotacion): «½ de vuelta = 180°» (M0-E06-24). */
  let textosEnVivo = $state<(string | null)[]>([]);
  const textoEnVivo = (ancla: string) => raiz?.querySelector<HTMLElement>(`[data-ancla="${ancla}"]`)?.dataset.anotacion ?? null;
  function releerAnclas() {
    rectPedido = pidiendo ? rectDe(pidiendo.ancla) : null;
    rectsAnotacion = anotaciones.map((x) => rectDe(x.ancla));
    textosEnVivo = anotaciones.map((x) => textoEnVivo(x.ancla));
  }
  // Los instrumentos saben qué se les pide: una gráfica muestra su marcador cuando toca marcar.
  $effect(() => {
    (estado as Record<string, unknown>).pedido = pidiendo?.ancla ?? null;
  });
  $effect(() => {
    void [pidiendo, anotaciones];
    void tick().then(releerAnclas);
  });
  // Mientras hay anotaciones, siguen a su ancla: la vuelta cambia de ancho con la frecuencia.
  $effect(() => {
    if (!anotaciones.length) return;
    const id = setInterval(releerAnclas, 150);
    return () => clearInterval(id);
  });

  function dibujar(p: Pincel, t: number) {
    if (momentos.length && !pausado) {
      const avance = progresoLinea(t);
      while (momentos.length && momentos[0].en <= avance) {
        const m = momentos.shift()!;
        mirar(m.ojos, m.mira, m.mejillas);
      }
    }
    escenario.dibujar(p, t, estado);
    dibujarStereo(p, escenario.stereo.x, escenario.stereo.y, { pose, ojos, mirada, cambio, mejillas, hablando: hablando && !pausado, t: pausado ? 0 : t });
  }

  let senalada = $state<string | null>(null);
  const Instrumentos = $derived(escenario.instrumentos);
</script>

<svelte:window onkeydown={teclado} />

<div class="escena" class:pausado bind:this={raiz}>
  <Lienzo {dibujar} />

  {#if Instrumentos}
    <Instrumentos onaccion={accion} {estado} />
  {/if}

  <Cuerda
    marcas={INDICES_MARCA.map((idx, k) => ({ nombre: (PASOS[idx] as { nombre: string }).nombre, pasada: visitadas.has(k) }))}
    actual={seccion}
    resaltada={cuerdaResaltada}
    onir={irA}
  />
  <button
    type="button"
    class="boton-laton boton-pausa"
    data-ancla="pasos.pausa"
    aria-pressed={pausado}
    onclick={alternarPausa}
    title="Pausar (Espacio)"
    aria-label={pausado ? 'Seguir (Espacio)' : 'Pausar (Espacio)'}>{pausado ? '▶' : '❚❚'}</button
  >

  {#each anotaciones as a, k (a.ancla + a.texto)}
    {@const r = rectsAnotacion[k]}
    {#if r}
      {@const lado = r.lado ?? 'arriba'}
      {#if lado === 'izq' || lado === 'der'}
        {@const y = r.y + r.h / 2}
        <span class="anotacion-linea horizontal" style:left="{lado === 'izq' ? r.x - 56 : r.x + r.w}px" style:top="{y - 2}px"></span>
        <span class="papelito anotacion {lado}" style:left="{lado === 'izq' ? r.x - 56 : r.x + r.w + 56}px" style:top="{y}px">{textosEnVivo[k] ?? a.texto}</span>
      {:else}
        {@const abajo = lado === 'abajo'}
        <span class="anotacion-linea" style:left="{r.x + r.w / 2 - 2}px" style:top="{abajo ? r.y + r.h : r.y - 56}px"></span>
        <span class="papelito anotacion" style:left="{r.x + r.w / 2}px" style:top="{abajo ? r.y + r.h + 56 : r.y - 56}px" class:abajo>{textosEnVivo[k] ?? a.texto}</span>
      {/if}
    {/if}
  {/each}

  {#if pidiendo && rectPedido}
    {@const r = rectPedido}
    {#if escenario.anclas?.[pidiendo.ancla]}
      <button
        type="button"
        class="ancla-lienzo"
        style:left="{r.x}px"
        style:top="{r.y}px"
        style:width="{r.w}px"
        style:height="{r.h}px"
        onclick={() => pidiendo && accion(pidiendo.ancla)}
        aria-label={pidiendo.pista ?? pidiendo.ancla}
      ></button>
    {/if}
    {#if escenario.anclas?.[pidiendo.ancla]}
      <span class="indicador" style:left="{r.x + r.w / 2}px" style:top="{r.y - 44}px" aria-hidden="true">▼</span>
    {:else}
      <!-- Un control del HTML se resalta en su sitio: una flecha taparía a sus vecinos. -->
      <span class="resalte" style:left="{r.x - 6}px" style:top="{r.y - 6}px" style:width="{r.w + 12}px" style:height="{r.h + 12}px" aria-hidden="true"></span>
    {/if}
    {#if pidiendo.pista}
      <span class="papelito pista" style:left="{r.x + r.w / 2}px" style:top="{r.y - 92}px">{pidiendo.pista}</span>
    {/if}
  {/if}

  {#if pausado}
    {#each escenario.cosas as c (c.nombre)}
      <!-- svelte-ignore a11y_no_static_element_interactions -->
      <div
        class="cosa"
        style:left="{c.x}px"
        style:top="{c.y}px"
        style:width="{c.w}px"
        style:height="{c.h}px"
        onpointerenter={() => (senalada = c.nombre)}
        onpointerleave={() => (senalada = null)}
      ></div>
    {/each}
    <div class="aviso-pausa placa">Stereo se congeló · pasa el cursor por el taller</div>
    {#if senalada}
      <div class="identifica papelito">{senalada}</div>
    {/if}
  {/if}

  {#if retoActivo}
    <div class="reto papel-laton escalon" role="group" aria-label="Elige una opción">
      {#if retoActivo.pregunta}<p class="pregunta">{retoActivo.pregunta}</p>{/if}
      <div class="opciones">
        {#each retoActivo.opciones as o, k (o.clave)}
          <button type="button" class="opcion" onclick={() => elegir(o)} disabled={pausado}>
            <span class="letra placa">{k + 1}</span>
            <span>{o.texto}</span>
          </button>
        {/each}
      </div>
    </div>
  {/if}

  {#if ab}
    <div class="ab papel-laton escalon" role="group" aria-label="Comparar A y B">
      <div class="ab-botones">
        {#each ab.versiones as v (v.letra)}
          <button type="button" class="boton-laton" aria-pressed={abSonando === v.letra} onclick={() => tocarVersion(v)} disabled={pausado}>
            <span class="lucecita ambar" class:encendida={abSonando === v.letra}></span>▶ {v.letra}{#if ab.conValores}&nbsp;· {v.valor.toLocaleString('es-CO')}{/if}
          </button>
        {/each}
      </div>
      {#if abEligiendo}
        <p class="ab-pregunta">{abEligiendo.pregunta ?? '¿Cuál es?'}</p>
        <div class="ab-botones">
          {#each ab.versiones as v (v.letra)}
            <button type="button" class="opcion" onclick={() => elegirAB(v)} disabled={pausado || abOidas.size < 2}>Es la {v.letra}</button>
          {/each}
        </div>
        {#if abOidas.size < 2}<p class="ab-pista">Oye las dos primero.</p>{/if}
      {/if}
    </div>
  {/if}

  {#if paginaAbierta && PAGINAS[paginaAbierta]}
    <ManualPagina pagina={PAGINAS[paginaAbierta]} />
  {/if}
  {#if manualDelEstudiante}
    <button type="button" class="manual-estudiante" data-ancla="manual.estudiante" onclick={() => (leyendoManual = true)} title="Tu manual">
      <span class="tapa-libro"></span>
      <span>Tu manual</span>
    </button>
    {#if leyendoManual}
      {@const total = manualEstudiante.paginas.length}
      <ManualPagina
        pagina={PAGINAS[manualEstudiante.paginas[hoja % Math.max(1, total)] ?? 'decibelios']}
        doblada={false}
        oncerrar={() => (leyendoManual = false)}
        onpasar={total > 1 ? () => (hoja = (hoja + 1) % total) : undefined}
        margen={margenDe(manualEstudiante.paginas[hoja % Math.max(1, total)])}
      />
    {/if}
  {/if}

  <Dialogo
    {texto}
    {esperando}
    {hablando}
    {pausado}
    {voz}
    sinVoz={!!idDialogo && !CON_AUDIO.has(idDialogo)}
    {botones}
    onboton={pulsarBoton}
    saltar={!!pidiendo && esEntorno(pidiendo)}
    onsaltar={saltarReto}
    onavanzar={avanzar}
    onvoz={alternarVoz}
  />

  {#if terminado}
    <div class="fin papel-laton escalon">
      {#if siguiente}
        <p>Fin de {id}. Sigue en {siguiente.id}, «{siguiente.titulo}».</p>
        <button type="button" class="boton-laton" onclick={onfin}>Seguir</button>
      {:else}
        <p>Fin de {id}: aquí termina el módulo 0 del prototipo.</p>
        <button type="button" class="boton-laton" onclick={onfin}>Volver al inicio</button>
      {/if}
    </div>
  {/if}
</div>

<style>
  .escena {
    position: absolute;
    inset: 0;
  }
  .pausado :global(canvas) {
    filter: saturate(0.55) brightness(0.9);
  }
  .ab {
    position: absolute;
    left: 190px;
    top: 600px;
    width: 400px;
    padding: 16px 20px 14px;
    display: grid;
    gap: 8px;
    z-index: 6;
  }
  .ab-botones {
    display: flex;
    gap: 12px;
  }
  .ab-pregunta {
    margin: 4px 0 0;
    font-size: 16px;
    font-weight: 700;
  }
  .ab-pista {
    margin: 0;
    font-size: 14px;
    opacity: 0.75;
  }
  .ab .opcion {
    flex: 1;
    justify-content: center;
  }
  .manual-estudiante {
    position: absolute;
    left: 24px;
    top: 760px;
    display: grid;
    justify-items: center;
    gap: 4px;
    border: 0;
    background: none;
    color: var(--t-papel);
    font: inherit;
    font-size: 13px;
    font-weight: 700;
    text-shadow: 2px 2px 0 #1a0f0a;
    cursor: pointer;
    z-index: 4;
  }
  .tapa-libro {
    width: 56px;
    height: 70px;
    background: #8a3a2a;
    box-shadow:
      inset 6px 0 0 #6a2a1c,
      inset 0 0 0 3px #c9a03a,
      0 0 0 2px #2a1a10,
      4px 4px 0 2px rgb(0 0 0 / 0.35);
  }
  .reto {
    position: absolute;
    left: 600px;
    bottom: 176px;
    width: 984px;
    padding: 22px 26px 18px;
    z-index: 6;
  }
  .pregunta {
    margin: 0 0 12px;
    font-size: 21px;
    font-weight: 700;
  }
  .opciones {
    display: grid;
    gap: 8px;
  }
  .opcion {
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 8px 12px;
    border: 0;
    background: rgb(196 176 136 / 0.35);
    color: var(--t-tinta);
    font: inherit;
    font-size: 18px;
    text-align: left;
    cursor: pointer;
  }
  .opcion:hover {
    background: rgb(201 160 58 / 0.4);
  }
  .letra {
    flex: none;
    font-size: 11px;
  }
  .boton-pausa {
    position: absolute;
    left: 36px;
    top: 60px;
    min-width: 52px;
    justify-content: center;
    font-size: 14px;
    z-index: 6;
  }
  .ancla-lienzo {
    position: absolute;
    background: none;
    cursor: pointer;
  }
  .indicador {
    position: absolute;
    transform: translateX(-50%);
    font-size: 36px;
    line-height: 1;
    color: var(--t-ambar-claro);
    text-shadow:
      3px 3px 0 #2a1a10,
      0 0 12px var(--t-ambar);
    pointer-events: none;
    animation: rebote 0.8s steps(2) infinite;
    z-index: 4;
  }
  .resalte {
    position: absolute;
    border: 4px solid var(--t-ambar-claro);
    box-shadow:
      0 0 0 2px #2a1a10,
      0 0 16px var(--t-ambar);
    pointer-events: none;
    animation: latido 0.8s steps(2) infinite;
    z-index: 4;
  }
  @keyframes latido {
    50% {
      border-color: var(--t-ambar);
      box-shadow:
        0 0 0 2px #2a1a10,
        0 0 4px var(--t-ambar);
    }
  }
  .pista {
    position: absolute;
    transform: translateX(-50%) rotate(-2deg);
    padding: 4px 10px;
    font-size: 16px;
    white-space: nowrap;
    pointer-events: none;
    z-index: 4;
  }
  @keyframes rebote {
    50% {
      transform: translate(-50%, 8px);
    }
  }
  .anotacion-linea {
    position: absolute;
    width: 4px;
    height: 56px;
    background: var(--t-ambar-claro);
    box-shadow: 0 0 0 2px #2a1a10;
    pointer-events: none;
    z-index: 3;
  }
  .anotacion {
    position: absolute;
    transform: translate(-50%, -100%);
    padding: 4px 12px;
    font-size: 18px;
    font-weight: 700;
    white-space: nowrap;
    pointer-events: none;
    z-index: 3;
  }
  .anotacion.abajo {
    transform: translateX(-50%);
  }
  .anotacion-linea.horizontal {
    width: 56px;
    height: 4px;
  }
  .anotacion.izq {
    transform: translate(-100%, -50%);
  }
  .anotacion.der {
    transform: translate(0, -50%);
  }
  .cosa {
    position: absolute;
    cursor: help;
    z-index: 5;
  }
  .cosa:hover {
    outline: 4px dashed var(--t-ambar-claro);
    outline-offset: 2px;
  }
  .aviso-pausa {
    position: absolute;
    left: 50%;
    top: 250px;
    transform: translateX(-50%);
    z-index: 6;
  }
  .identifica {
    position: absolute;
    left: 50%;
    top: 292px;
    transform: translateX(-50%);
    padding: 6px 14px;
    font-size: 20px;
    font-weight: 700;
    z-index: 6;
  }
  .fin {
    position: absolute;
    left: 50%;
    top: 300px;
    transform: translateX(-50%);
    padding: 36px 40px 32px;
    text-align: center;
    font-size: 22px;
    z-index: 7;
  }
  .fin p {
    margin: 0 0 20px;
  }
</style>
