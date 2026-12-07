/**
 * Crea la plantilla del archivo de voz de una o varias escenas
 * (docs/guion/voz/<escena>.md), con cada línea sin etiquetas, lista para
 * agregarle las de interpretación. No toca un archivo que ya exista.
 *
 *   npm run voz:plantilla -- M0-E04 M0-E05
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { leerEscena } from '../src/lib/guion/lector.ts';
import { lineasDeVoz } from '../src/lib/guion/voz.ts';

const carpeta = join(import.meta.dirname, '..', '..', 'docs', 'guion');
const ids = process.argv.slice(2);
if (!ids.length) {
  console.error('Uso: npm run voz:plantilla -- M0-E04 [M0-E05 …]');
  process.exit(1);
}

for (const id of ids) {
  const modulo = `m${id.match(/^M(\d+)/)?.[1]}`;
  const guion = join(carpeta, modulo, `${id}.md`);
  const destino = join(carpeta, 'voz', `${id}.md`);
  if (!existsSync(guion)) {
    console.error(`${id}: no existe ${guion}`);
    continue;
  }
  if (existsSync(destino)) {
    console.log(`${id}: ya existe ${destino}; no se toca`);
    continue;
  }
  const lineas = lineasDeVoz(leerEscena(readFileSync(guion, 'utf8')));
  const conVoz = lineas.filter((l) => !l.variable);
  const soloTexto = lineas.filter((l) => l.variable);
  const total = conVoz.reduce((n, l) => n + [...l.texto].length, 0);
  const partes = [
    `# Voz de ${id}`,
    '',
    `Voz: Matheus (\`36rVQA1AOIPwpA3Hg1tC\`); modelo \`eleven_v4\`. Ver [README](README.md).`,
    '',
    '| ID | Texto para la voz | Caracteres |',
    '|---|---|---|',
    ...conVoz.map((l) => `| ${l.id} | ${l.texto} | ${[...l.texto].length} |`),
    '',
    `**Total:** ${conVoz.length} líneas, ${total} caracteres sin etiquetas.`,
  ];
  if (soloTexto.length)
    partes.push('', '## Solo texto', '', 'Llevan una variable: no se pueden generar de antemano.', '', ...soloTexto.map((l) => `- ${l.id}: «${l.texto}»`));
  writeFileSync(destino, partes.join('\n') + '\n');
  console.log(`${id}: ${conVoz.length} líneas (${total} caracteres)${soloTexto.length ? `, ${soloTexto.length} solo texto` : ''}`);
}

