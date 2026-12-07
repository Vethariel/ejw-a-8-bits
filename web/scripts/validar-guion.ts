/**
 * Comprueba todas las escenas de docs/guion/ (docs/diseno.md, «Formato del guion»).
 *
 *   npm run guion              errores, y cuántos avisos hay
 *   npm run guion -- --avisos  también cada aviso
 *   npm run guion -- --anclas  inventario de anclas por herramienta
 *
 * Si una escena tiene puesta en escena (docs/guion/puesta/<escena>.md) o voz
 * (docs/guion/voz/<escena>.md), también las comprueba: la voz, sin etiquetas,
 * tiene que decir exactamente lo que dice el guion.
 *
 * Termina con código 1 si alguna escena tiene errores.
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { anclasDe, validarEscena } from '../src/lib/guion/validar.ts';
import { leerEscena } from '../src/lib/guion/lector.ts';
import { leerPuesta, validarPuesta } from '../src/lib/guion/puesta.ts';
import { validarVoz } from '../src/lib/guion/voz.ts';
import type { Problema } from '../src/lib/guion/tipos.ts';

const raiz = join(import.meta.dirname, '..', '..');
const carpeta = join(raiz, 'docs', 'guion');
const archivos = readdirSync(carpeta, { withFileTypes: true })
  .filter((d) => d.isDirectory() && /^m\d+$/.test(d.name))
  .flatMap((d) => readdirSync(join(carpeta, d.name)).filter((f) => /^M\d+-E\d+\.md$/.test(f)).map((f) => join(carpeta, d.name, f)))
  .sort();

const verAvisos = process.argv.includes('--avisos');
const verAnclas = process.argv.includes('--anclas');

let errores = 0;
let avisos = 0;
let pasos = 0;
let puestas = 0;
let voces = 0;
const anclas = new Map<string, Set<string>>();

for (const archivo of archivos) {
  const escena = leerEscena(readFileSync(archivo, 'utf8'), relative(raiz, archivo));
  pasos += escena.pasos.length;
  let problemas: Problema[] = validarEscena(escena, archivo);
  const puesta = join(carpeta, 'puesta', `${escena.id}.md`);
  if (existsSync(puesta)) {
    const md = readFileSync(puesta, 'utf8');
    problemas.push(...validarPuesta(escena, md));
    // Un `pedir:` de texto libre queda resuelto si la puesta le da su ancla.
    const conAncla = new Set([...leerPuesta(md).pasos.values()].filter((p) => p.tramos.some((t) => t.directiva.ancla || t.directiva.espera)).map((p) => p.id));
    problemas = problemas.filter((p) => !(p.nivel === 'aviso' && p.paso && conAncla.has(p.paso) && p.mensaje.includes('texto libre')));
    puestas++;
  }
  const voz = join(carpeta, 'voz', `${escena.id}.md`);
  if (existsSync(voz)) {
    problemas.push(...validarVoz(escena, readFileSync(voz, 'utf8')).map((p) => ({ ...p, escena: escena.id })));
    voces++;
  }
  for (const p of escena.pasos)
    for (const a of anclasDe(p)) {
      const [h] = a.split('.');
      if (!anclas.has(h)) anclas.set(h, new Set());
      anclas.get(h)!.add(a);
    }
  const e = problemas.filter((p) => p.nivel === 'error');
  const a = problemas.filter((p) => p.nivel === 'aviso');
  errores += e.length;
  avisos += a.length;
  const mostrar = verAvisos ? problemas : e;
  if (!mostrar.length) continue;
  console.log(`\n${relative(raiz, archivo)}`);
  for (const p of mostrar) console.log(`  ${p.nivel === 'error' ? 'ERROR' : 'aviso'}  ${p.paso ?? ''}${p.linea ? ` (línea ${p.linea})` : ''}  ${p.mensaje}`);
}

if (verAnclas) {
  console.log('\nAnclas por herramienta:');
  for (const [h, lista] of [...anclas].sort()) console.log(`  ${h}: ${[...lista].sort().join(', ')}`);
}

console.log(`\n${archivos.length} escenas (${puestas} con puesta en escena, ${voces} con voz), ${pasos} instrucciones: ${errores} errores, ${avisos} avisos.`);
process.exit(errores ? 1 : 0);
