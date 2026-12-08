import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { leerEscena, leerLista, separarComentario } from './lector.ts';
import { leerPuesta, validarPuesta } from './puesta.ts';
import { claveDeVoz, lineasDeVoz, validarVoz } from './voz.ts';
import { clasificarPedido, largoCuadro, validarEscena } from './validar.ts';

const EJEMPLO = `# M9-E01. Escena de prueba

*Aprobada por el equipo (2026-12-06).*

- **Momento:** 4. El concepto
- **Emoción:** Curiosidad → asombro

## Guion

\`\`\`
escena: prueba/ejemplo
objetivos: [2]
herramientas: [generador, osciloscopio (vista de |x(t)|²), parlante]
guion:
  # Un tono
  - M9-E01-01  dialogo: "Mira: un # que no es comentario."   # esto sí lo es
  - M9-E01-02  reto: opcion-multiple            # evalúa 0.2
      pregunta: "¿Qué pasa?"
      opciones:
        - a: "Sube"      # correcta
        - b: "Baja"
      retro:
        - a: "¡Eso!"
        - b: "Mira otra vez."
  - M9-E01-03  pedir: elegir una opción
  - M9-E01-04  retro: reto M9-E01-02
  - M9-E01-05  dialogo: segun reto M9-E01-02
      - a, b: "Gracias por opinar."
  - M9-E01-06  anotar: osciloscopio.curva "la onda"
  - M9-E01-07  pausa: 2 s
  - M9-E01-08  marca: un-tono
\`\`\`
`;

describe('lector del guion', () => {
  it('separa el comentario final sin tocar los # entre comillas', () => {
    expect(separarComentario('dialogo: "un # dentro"   # fuera')).toEqual({ codigo: 'dialogo: "un # dentro"', comentario: 'fuera' });
  });

  it('lee listas con paréntesis', () => {
    expect(leerLista('[señal, frecuencia (Hz, kHz), periodo]')).toEqual(['señal', 'frecuencia (Hz, kHz)', 'periodo']);
  });

  it('lee cabecera, secciones, pasos y retos anidados', () => {
    const e = leerEscena(EJEMPLO);
    expect(e.id).toBe('M9-E01');
    expect(e.titulo).toBe('Escena de prueba');
    expect(e.aprobada).toBe('2026-12-06');
    expect(e.cabecera.herramientas).toEqual(['generador', 'osciloscopio (vista de |x(t)|²)', 'parlante']);
    expect(e.pasos).toHaveLength(8);
    const [d, reto] = e.pasos;
    expect(d).toMatchObject({ tipo: 'dialogo', valor: 'Mira: un # que no es comentario.', citado: true, comentario: 'esto sí lo es', seccion: 'Un tono' });
    const opciones = reto.hijos.find((h) => h.clave === 'opciones')!;
    expect(opciones.hijos.map((h) => [h.clave, h.valor, h.comentario])).toEqual([
      ['a', 'Sube', 'correcta'],
      ['b', 'Baja', undefined],
    ]);
    expect(e.pasos[4].hijos[0]).toMatchObject({ clave: 'a, b', valor: 'Gracias por opinar.', citado: true });
  });

  it('valida el ejemplo sin errores', () => {
    expect(validarEscena(leerEscena(EJEMPLO)).filter((p) => p.nivel === 'error')).toEqual([]);
  });

  it('detecta cuadros largos, referencias rotas y marcas repetidas', () => {
    const largo = 'x'.repeat(141);
    const roto = EJEMPLO.replace('"Mira: un # que no es comentario."', `"${largo}"`)
      .replace('retro: reto M9-E01-02', 'retro: reto M9-E01-99')
      .replace('marca: un-tono', 'marca: Un tono');
    const errores = validarEscena(leerEscena(roto)).filter((p) => p.nivel === 'error').map((p) => p.mensaje);
    expect(errores.some((m) => m.includes('141 caracteres'))).toBe(true);
    expect(errores.some((m) => m.includes('debe apuntar a un reto'))).toBe(true);
    expect(errores.some((m) => m.includes('minúsculas con guiones'))).toBe(true);
  });

  it('cuenta las variables por su valor más largo', () => {
    expect(largoCuadro('Oyes hasta {oido_agudo}.')).toBe('Oyes hasta .'.length + 8);
  });

  it('clasifica los pedidos', () => {
    expect(clasificarPedido('clic en generador.tocar')).toEqual([{ tipo: 'clic', ancla: 'generador.tocar' }]);
    expect(clasificarPedido('control generador.frecuencia = 440')).toEqual([{ tipo: 'control', ancla: 'generador.frecuencia', meta: '= 440' }]);
    expect(clasificarPedido('elegir «Sí» o «No»')).toEqual([{ tipo: 'botones', rotulos: ['Sí', 'No'] }]);
    expect(clasificarPedido('clic en la tela')).toEqual([{ tipo: 'libre', texto: 'clic en la tela' }]);
  });
});

describe('voz', () => {
  it('da un identificador a cada línea, también a las de los retos', () => {
    expect(lineasDeVoz(leerEscena(EJEMPLO)).map((l) => l.id)).toEqual(['M9-E01-01', 'M9-E01-02-retro-a', 'M9-E01-02-retro-b', 'M9-E01-05-a-b']);
    expect(claveDeVoz('lejos, vuelta muy larga (menos de 350 Hz)')).toBe('lejos-vuelta-muy-larga');
  });

  it('encuentra las retroalimentaciones agrupadas por opción', () => {
    const anidado = EJEMPLO.replace(
      '        - a: "¡Eso!"\n        - b: "Mira otra vez."',
      '        - lisa:\n            - acierto: "¡Eso!"\n            - marca discreta (confunde): "Mira otra vez."',
    );
    expect(lineasDeVoz(leerEscena(anidado)).map((l) => l.id)).toEqual([
      'M9-E01-01',
      'M9-E01-02-retro-lisa-acierto',
      'M9-E01-02-retro-lisa-marca-discreta',
      'M9-E01-05-a-b',
    ]);
  });

  it('exige que la voz, sin etiquetas, diga lo mismo que el guion', () => {
    const e = leerEscena(EJEMPLO);
    const bien = '| M9-E01-02-retro-a | [excited] ¡Eso! | 16 |';
    const mal = '| M9-E01-02-retro-b | [gently] Mira de nuevo. | 23 |';
    expect(validarVoz(e, bien)).toEqual([]);
    expect(validarVoz(e, mal)[0].nivel).toBe('error');
  });
});

describe('puesta en escena', () => {
  it('lee tramos y momentos', () => {
    const { pasos, problemas } = leerPuesta('```\nM9-E01-01  pose: saludo, ojos: feliz; 50 % mira: izq, mejillas: sí\n```');
    expect(problemas).toEqual([]);
    expect(pasos.get('M9-E01-01')?.tramos).toEqual([
      { en: 0, directiva: { pose: 'saludo', ojos: 'feliz' } },
      { en: 0.5, directiva: { mira: 'izq', mejillas: 'sí' } },
    ]);
  });

  it('rechaza claves y valores desconocidos, y pasos que no existen', () => {
    const md = '```\nM9-E01-01  ojos: bizcos, sombrero: sí\nM9-E01-99  pose: quieto\n```';
    const mensajes = validarPuesta({ id: 'M9-E01', pasos: [{ id: 'M9-E01-01' }] }, md).map((p) => p.mensaje);
    expect(mensajes).toHaveLength(3);
  });
});

describe('las escenas del repositorio', () => {
  const carpeta = join(__dirname, '..', '..', '..', '..', 'docs', 'guion');
  const archivos = readdirSync(carpeta)
    .filter((d) => /^m\d+$/.test(d))
    .flatMap((d) => readdirSync(join(carpeta, d)).filter((f) => /^M\d+-E\d+\.md$/.test(f)).map((f) => join(carpeta, d, f)));

  it('existen', () => {
    expect(archivos.length).toBeGreaterThan(0);
  });

  for (const archivo of archivos) {
    it(`${archivo.split('/').pop()} no tiene errores`, () => {
      const escena = leerEscena(readFileSync(archivo, 'utf8'), archivo);
      expect(validarEscena(escena, archivo).filter((p) => p.nivel === 'error')).toEqual([]);
      const puesta = join(carpeta, 'puesta', `${escena.id}.md`);
      if (existsSync(puesta)) expect(validarPuesta(escena, readFileSync(puesta, 'utf8'))).toEqual([]);
      const voz = join(carpeta, 'voz', `${escena.id}.md`);
      if (existsSync(voz)) expect(validarVoz(escena, readFileSync(voz, 'utf8')).filter((p) => p.nivel === 'error')).toEqual([]);
    });
  }
});
