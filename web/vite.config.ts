import { sveltekit } from '@sveltejs/kit/vite';
import adapter from '@sveltejs/adapter-static';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import { defineConfig } from 'vitest/config';

// En GitHub Pages el sitio vive en /<repositorio>. El flujo de despliegue
// pasa esa ruta en BASE_PATH; en desarrollo local se sirve en la raíz.
const base = (process.env.BASE_PATH ?? '') as '' | `/${string}`;

export default defineConfig({
  plugins: [
    sveltekit({
      // Sitio 100 % estático: todas las páginas se prerenderizan.
      adapter: adapter({ pages: 'build', assets: 'build', strict: true }),
      paths: { base },
      preprocess: [vitePreprocess()],
      // Cada componente inyecta su propio CSS. En desarrollo, con hojas aparte, a
      // veces una recarga dejaba un componente sin estilos (el del layout, que
      // escala el escenario a 1600 × 900): el taller se veía pequeño en una esquina.
      compilerOptions: { css: 'injected' },
    }),
  ],
  // El prototipo lee el guion desde ../docs (src/lib/prototipo/escenas.ts).
  server: { fs: { allow: ['..'] } },
  test: {
    include: ['src/**/*.test.ts'],
    environment: 'node',
  },
});
