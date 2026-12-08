import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { LINEAS_VOZ } from '#lib/voz/lineas.ts';
import { pasosDeEscena } from './pasos';
import { extension, formulaPip, muestrasVentana, SIN_CAMBIOS } from './pip';
import { clavesDeCancion, muestrasCancion, notaEn, PARTITURAS } from './cancion';

const docs = join(__dirname, '..', '..', '..', '..', 'docs', 'guion');
const pasos = pasosDeEscena(readFileSync(join(docs, 'm0', 'M0-E01.md'), 'utf8'), readFileSync(join(docs, 'puesta', 'M0-E01.md'), 'utf8'));

describe('M0-E01 desde el guion y su puesta', () => {
  it('trae los 26 diálogos, con el mismo texto que la voz', () => {
    const dialogos = pasos.filter((p) => p.t === 'dialogo');
    expect(dialogos).toHaveLength(26);
    const voz = new Map(LINEAS_VOZ.map((l) => [l.id, l.texto]));
    for (const d of dialogos) expect(d.texto).toBe(voz.get(d.id));
  });

  it('nombra cada banderita por lo que sigue después de ella', () => {
    expect(pasos.filter((p) => p.t === 'marca').map((p) => p.nombre)).toEqual([
      'La EJW-8, terminada pero muda',
      'La fábrica y el lanzamiento',
      'Por qué se llama Stereo',
      'La consola anterior',
      'La pregunta',
      'Final',
    ]);
  });

  it('pide la tela y aplica los efectos en orden', () => {
    const ids = pasos.map((p) => `${p.t}:${'que' in p ? p.que : 'ancla' in p ? p.ancla : ''}`);
    const pedir = ids.indexOf('pedir:tela');
    expect(pedir).toBeGreaterThan(-1);
    expect(ids.indexOf('accion:quitar-tela')).toBeGreaterThan(pedir);
    expect(ids.indexOf('accion:abrir-tapa')).toBeGreaterThan(ids.indexOf('accion:quitar-tela'));
  });

  it('lleva los ojos de cada línea y sus cambios', () => {
    const l31 = pasos.find((p) => p.id === 'M0-E01-31');
    expect(l31).toMatchObject({ ojos: 'brillantes', mira: 'frente' });
    expect(l31 && 'momentos' in l31 ? l31.momentos?.map((m) => m.en) : []).toEqual([0.35, 0.6, 0.82]);
  });
});

describe('M0-E05: retos', () => {
  const e05 = pasosDeEscena(readFileSync(join(docs, 'm0', 'M0-E05.md'), 'utf8'), readFileSync(join(docs, 'puesta', 'M0-E05.md'), 'utf8'));
  const buscar = (id: string) => e05.find((p) => p.id === id);

  it('lee opciones, la correcta y la retroalimentación de cada una', () => {
    const reto = buscar('M0-E05-29');
    expect(reto?.t).toBe('reto');
    if (reto?.t !== 'reto') return;
    expect(reto.mecanica).toBe('opcion-multiple');
    expect(reto.opciones.map((o) => [o.clave, o.correcta])).toEqual([
      ['a', true],
      ['b', false],
      ['c', false],
      ['d', false],
    ]);
    expect(reto.retro.map((r) => r.voz)).toEqual(['a', 'b', 'c', 'd'].map((c) => `M0-E05-29-retro-${c}`));
  });

  it('lee los rangos del ajuste desde la puesta y confirma con «listo»', () => {
    const reto = buscar('M0-E05-59');
    if (reto?.t !== 'reto') throw new Error('no es un reto');
    expect(reto.valor).toBe('generador.frecuencia');
    expect(reto.rangos?.[0]).toEqual({ clave: 'logrado', desde: 390, hasta: 410 });
    expect(reto.retro.map((r) => r.claves[0])).toEqual(['logrado', 'cerca', 'lejos-vuelta-muy-larga', 'lejos-vuelta-muy-corta']);
    expect(buscar('M0-E05-60')).toMatchObject({ t: 'pedir', modo: 'ajuste', ancla: 'generador.frecuencia', reto: 'M0-E05-59' });
  });

  it('pide un control hasta su meta', () => {
    expect(buscar('M0-E05-30')).toMatchObject({ t: 'pedir', modo: 'control', ancla: 'generador.frecuencia', meta: 440 });
    expect(buscar('M0-E05-51')).toMatchObject({ t: 'pedir', modo: 'control', ancla: 'generador.amplitud', meta: 0.9 });
  });
});

describe('M0-E09: el pip', () => {
  const e09 = pasosDeEscena(readFileSync(join(docs, 'm0', 'M0-E09.md'), 'utf8'), readFileSync(join(docs, 'puesta', 'M0-E09.md'), 'utf8'));
  const buscar = (id: string) => e09.find((p) => p.id === id);

  it('marca el instante en la pantalla y lo evalúa con sus cuatro rangos', () => {
    const reto = buscar('M0-E09-25');
    if (reto?.t !== 'reto') throw new Error('no es un reto');
    expect(reto.valor).toBe('osciloscopio.instante');
    expect(reto.rangos?.map((r) => r.clave)).toEqual(['logrado', 'cerca', 'lejos-antes', 'lejos-despues']);
    expect(reto.retro.map((r) => r.claves[0])).toEqual(['logrado', 'cerca', 'lejos-antes', 'lejos-despues']);
    expect(buscar('M0-E09-26')).toMatchObject({ t: 'pedir', modo: 'ajuste', ancla: 'osciloscopio.instante', reto: 'M0-E09-25' });
  });

  it('pide mover y apretar hasta su meta, y dar vuelta con un clic', () => {
    expect(buscar('M0-E09-29')).toMatchObject({ t: 'pedir', modo: 'control', ancla: 'generador.mover', meta: 0.5 });
    expect(buscar('M0-E09-43')).toMatchObject({ t: 'pedir', modo: 'control', ancla: 'generador.apretar', meta: 2 });
    expect(buscar('M0-E09-52')).toMatchObject({ t: 'pedir', modo: 'control', ancla: 'generador.apretar', meta: 0.5 });
    expect(buscar('M0-E09-67')).toMatchObject({ t: 'pedir', modo: 'clic', ancla: 'generador.dar_vuelta' });
    expect(e09.filter((p) => p.t === 'sonido').map((p) => p.id)).toEqual(['M0-E09-12', 'M0-E09-32', 'M0-E09-46', 'M0-E09-55', 'M0-E09-70']);
  });
});

describe('el pip y sus transformaciones', () => {
  it('escribe la fórmula de cada juguete y de la mezcla', () => {
    expect(formulaPip(SIN_CAMBIOS)).toBe('x(t)');
    expect(formulaPip({ mover: 0.5, apretar: 1, vuelta: false })).toBe('x(t - 0{,}5)');
    expect(formulaPip({ mover: 0, apretar: 2, vuelta: false })).toBe('x(2t)');
    expect(formulaPip({ mover: 0, apretar: 0.5, vuelta: false })).toBe('x(0{,}5t)');
    expect(formulaPip({ mover: 0, apretar: 1, vuelta: true })).toBe('x(-t)');
    expect(formulaPip({ mover: 0.3, apretar: 2, vuelta: true })).toBe('x(-2(t - 0{,}3))');
    expect(formulaPip({ mover: -0.2, apretar: 1, vuelta: false })).toBe('x(t + 0{,}2)');
  });

  it('apretar encoge el pip hacia el cero y dar vuelta lo deja antes del cero', () => {
    expect(extension({ mover: 0.5, apretar: 1, vuelta: false })).toEqual({ desde: 0.5, hasta: 0.9 });
    expect(extension({ mover: 0, apretar: 2, vuelta: false })).toEqual({ desde: 0, hasta: 0.2 });
    expect(extension({ mover: 0, apretar: 1, vuelta: true })).toEqual({ desde: -0.4, hasta: 0 });
  });

  it('suena dentro de la ventana, cuando la línea que corre pasa por él', () => {
    const fm = 8000;
    const muestras = muestrasVentana({ mover: 0.5, apretar: 1, vuelta: false }, fm);
    expect(muestras).toHaveLength(2 * fm);
    const primera = muestras.findIndex((m) => Math.abs(m) > 1e-3);
    // Medio segundo después del cero, que está a un segundo del borde.
    expect(primera / fm).toBeCloseTo(1.5, 2);
    expect(Math.max(...muestras.map(Math.abs))).toBeLessThanOrEqual(0.5);
  });
});

describe('M0-E10 y M0-E11: el oído del estudiante', () => {
  const leer = (id: string) =>
    pasosDeEscena(readFileSync(join(docs, 'm0', `${id}.md`), 'utf8'), readFileSync(join(docs, 'puesta', `${id}.md`), 'utf8'));

  it('compara la apuesta con la medida y confirma el barrido con «listo»', () => {
    const e10 = leer('M0-E10');
    const apuesta = e10.find((p) => p.id === 'M0-E10-44');
    expect(apuesta).toMatchObject({ t: 'reto', valor: 'analizador.apuesta', relativo: 'generador.barrido' });
    expect(e10.find((p) => p.id === 'M0-E10-50')).toMatchObject({ t: 'pedir', modo: 'ajuste', ancla: 'generador.barrido', reto: 'M0-E10-49' });
    expect(e10.find((p) => p.id === 'M0-E10-76')).toMatchObject({ t: 'pedir', modo: 'ajuste', ancla: 'generador.barrido', reto: 'M0-E10-75' });
  });

  it('reacciona en el momento a la opinión y la reconoce al corregirse', () => {
    const e11 = leer('M0-E11');
    const reto = e11.find((p) => p.id === 'M0-E11-15');
    if (reto?.t !== 'reto') throw new Error('no es un reto');
    expect(reto.mecanica).toBe('detectar-error');
    expect(reto.reaccion.map((r) => r.claves[0])).toEqual(['a', 'b', 'c']);
    expect(e11.find((p) => p.id === 'M0-E11-68')).toMatchObject({ t: 'variante', reto: 'M0-E11-15' });
    expect(e11.find((p) => p.id === 'M0-E11-91')).toMatchObject({ t: 'pedir', modo: 'clic', ancla: 'osciloscopio.esquina' });
  });
});

describe('M0-E12 a M0-E15: ventanitas, la canción, los planos y el botón', () => {
  const leer = (id: string) =>
    pasosDeEscena(readFileSync(join(docs, 'm0', `${id}.md`), 'utf8'), readFileSync(join(docs, 'puesta', `${id}.md`), 'utf8'));

  it('agrupa las retroalimentaciones de cada ventanita', () => {
    const reto = leer('M0-E12').find((p) => p.id === 'M0-E12-31');
    if (reto?.t !== 'reto') throw new Error('no es un reto');
    expect(Object.keys(reto.grupos ?? {})).toEqual(['lisa', 'puntitos-libres', 'escalera', 'puntitos-en-rayitas']);
    expect(reto.grupos?.['puntitos-libres'].map((r) => r.voz)).toContain('M0-E12-31-retro-puntitos-libres-marca-digital');
  });

  it('ramifica las líneas según {cancion} y pide el camino en el editor', () => {
    const e13 = leer('M0-E13');
    const l45 = e13.find((p) => p.id === 'M0-E13-45');
    expect(l45).toMatchObject({ t: 'variante', variable: 'cancion' });
    if (l45?.t !== 'variante') return;
    expect(l45.variantes.map((v) => v.claves[0])).toEqual(['escrita', 'sugerida-con-cambios', 'sugerida-sin-cambios']);
    expect(e13.find((p) => p.id === 'M0-E13-17')).toMatchObject({ t: 'pedir', modo: 'clic', ancla: 'editor.camino' });
    expect(e13.find((p) => p.id === 'M0-E13-36')).toMatchObject({ t: 'esperar', rotulos: ['listo'] });
  });

  it('confirma los dos retos del plano con «listo» y termina con «Empezamos»', () => {
    const e14 = leer('M0-E14');
    expect(e14.find((p) => p.id === 'M0-E14-28')).toMatchObject({ t: 'pedir', modo: 'ajuste', ancla: 'esquema.etiquetas', reto: 'M0-E14-27' });
    expect(e14.find((p) => p.id === 'M0-E14-44')).toMatchObject({ t: 'pedir', modo: 'ajuste', ancla: 'esquema.zigzag', reto: 'M0-E14-43' });
    expect(leer('M0-E15').find((p) => p.id === 'M0-E15-48')).toMatchObject({ t: 'esperar', rotulos: ['Empezamos'] });
  });
});

describe('la canción', () => {
  it('distingue la sugerida tal cual de la sugerida con cambios', () => {
    const p = PARTITURAS[0];
    const tal = { camino: 'sugerida' as const, partitura: p.id, notas: p.notas.map((n) => ({ ...n })) };
    expect(clavesDeCancion(tal)).toEqual(['sugerida', 'sugerida-sin-cambios']);
    expect(clavesDeCancion({ ...tal, notas: tal.notas.slice(1) })).toEqual(['sugerida', 'sugerida-con-cambios']);
    expect(clavesDeCancion({ camino: 'escrita', partitura: null, notas: [] })).toEqual(['escrita']);
  });

  it('las notas largas ocupan sus pasos y suenan más tiempo', () => {
    const larga = { voz: 'melodia' as const, fila: 4, paso: 2, largo: 3 };
    expect(notaEn([larga], 'melodia', 4, 4)).toBe(larga);
    expect(notaEn([larga], 'melodia', 4, 5)).toBeUndefined();
    const fm = 8000;
    const sonando = (m: Float32Array) => m.reduce((s, v) => s + (Math.abs(v) > 1e-3 ? 1 : 0), 0);
    expect(sonando(muestrasCancion([larga], fm))).toBeGreaterThan(2.5 * sonando(muestrasCancion([{ ...larga, largo: 1 }], fm)));
    const p = PARTITURAS[0];
    const alargada = p.notas.map((n, k) => (k === 0 ? { ...n, largo: 2 } : { ...n }));
    expect(clavesDeCancion({ camino: 'sugerida', partitura: p.id, notas: alargada })).toContain('sugerida-con-cambios');
  });

  it('toca una vuelta de unos 3 s sin pasarse del limitador', () => {
    const m = muestrasCancion(PARTITURAS[0].notas, 8000);
    expect(m.length / 8000).toBeCloseTo(16 * 0.19, 1);
    expect(Math.max(...m.map(Math.abs))).toBeLessThan(1);
  });
});
