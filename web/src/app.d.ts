// Tipos globales de la aplicación (https://svelte.dev/docs/kit/types#app.d.ts).
declare global {
  interface Window {
    /** Recalcula la escala del escenario (definida en src/app.html). */
    __ejwEscenario?: () => void;
  }
  namespace App {
    interface PageState {}
  }
}

export {};
