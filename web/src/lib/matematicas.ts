import katex from 'katex';

/**
 * Fórmulas en el marcado de las lecciones, como plantillas etiquetadas:
 *
 *   <p>Con {@html m`f = 440`} Hz…</p>      en línea
 *   {@html mb`e^{j\theta} = \cos\theta`}   en bloque
 *
 * Reciben el texto crudo (las barras invertidas y las llaves llegan tal cual),
 * así que el archivo sigue siendo Svelte válido para el editor y svelte-check.
 * Una fórmula inválida lanza un error, y el sitio no compila al prerenderizar.
 */
export function m(partes: TemplateStringsArray, ...valores: unknown[]): string {
  return katex.renderToString(String.raw(partes, ...valores), { throwOnError: true, strict: false });
}

export function mb(partes: TemplateStringsArray, ...valores: unknown[]): string {
  return katex.renderToString(String.raw(partes, ...valores), { displayMode: true, throwOnError: true, strict: false });
}

function escaparHTML(texto: string): string {
  return texto.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

/**
 * Convierte texto con fórmulas entre $…$ en HTML, renderizando las
 * fórmulas con KaTeX. El resto del texto se escapa.
 */
export function conMatematicas(texto: string): string {
  return texto
    .split(/(\$[^$]+\$)/g)
    .map((parte) =>
      parte.startsWith('$') && parte.endsWith('$') && parte.length > 2
        ? katex.renderToString(parte.slice(1, -1), { throwOnError: false })
        : escaparHTML(parte),
    )
    .join('');
}

/** Número con coma decimal, para fórmulas en LaTeX: 261.63 → 261{,}63. */
export function numeroTex(x: number, decimales = 2): string {
  return x.toFixed(decimales).replace('.', '{,}');
}

/** Número con coma decimal para texto: 261.63 → "261,63". */
export function numero(x: number, decimales = 2): string {
  return x.toFixed(decimales).replace('.', ',');
}
