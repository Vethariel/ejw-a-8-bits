/**
 * Service worker: guarda todo el aplicativo para que funcione sin conexión
 * después de la primera visita. SvelteKit lo registra automáticamente.
 */
import { self } from '$app/service-worker';
import { assets, immutable, prerendered } from '$app/manifest';
import { version } from '$app/env';
import { asset, resolve } from '$app/paths';

const CACHE = `ejw-${version}`;

// Los navegadores actuales usan WOFF2: no hace falta guardar TTF ni WOFF.
// La voz de Stereo (static/voz/) pesa varios megas: no se descarga al instalar,
// sino al reproducir cada línea (y desde ahí queda en la caché).
const omitir = (ruta: string) => /\.(ttf|woff)$/.test(ruta) || ruta.includes('/voz/');

const ARCHIVOS = [
  ...immutable.map(({ path }) => resolve(path)),
  ...assets.map(({ path }) => asset(path)),
  ...prerendered.map(({ path }) => resolve(path)),
].filter((ruta) => !omitir(ruta));

self.addEventListener('install', (evento) => {
  evento.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(ARCHIVOS)));
  // Sin skipWaiting: una versión nueva espera a que se cierren las pestañas
  // abiertas, para no mezclar archivos de dos versiones en una sesión.
});

self.addEventListener('activate', (evento) => {
  evento.waitUntil(
    caches
      .keys()
      .then((claves) => Promise.all(claves.filter((c) => c.startsWith('ejw-') && c !== CACHE).map((c) => caches.delete(c))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (evento) => {
  const pedido = evento.request;
  if (pedido.method !== 'GET') return;
  const url = new URL(pedido.url);
  if (url.origin !== self.location.origin) return;

  evento.respondWith(
    (async () => {
      const cache = await caches.open(CACHE);
      const guardado = await cache.match(pedido, { ignoreSearch: true });
      if (guardado) return guardado;
      try {
        const respuesta = await fetch(pedido);
        if (respuesta.ok && respuesta.type === 'basic') cache.put(pedido, respuesta.clone());
        return respuesta;
      } catch (error) {
        if (pedido.mode === 'navigate') {
          const inicio = await cache.match(resolve('/'));
          if (inicio) return inicio;
        }
        throw error;
      }
    })(),
  );
});
