<script setup lang="ts">
// Cuadro de diálogo de Stereo con su voz (public/voz/stereo/<voz>.mp3).
// Suena al entrar a la diapositiva y se repite con un clic en el cuadro.
// Si el audio todavía no existe, el cuadro se muestra igual, en silencio.
import { onBeforeUnmount, ref } from 'vue';
import { onSlideEnter, onSlideLeave, useNav } from '@slidev/client';

const props = defineProps<{ voz: string }>();

const { isPrintMode } = useNav();
const sonando = ref(false);
let audio: HTMLAudioElement | null = null;

function detener() {
  audio?.pause();
  audio = null;
  sonando.value = false;
}

function tocar() {
  if (isPrintMode.value) return;
  detener();
  const a = new Audio(`${import.meta.env.BASE_URL}voz/stereo/${props.voz}.mp3`);
  a.addEventListener('ended', () => (sonando.value = false));
  a.addEventListener('error', () => (sonando.value = false));
  audio = a;
  sonando.value = true;
  // El navegador puede bloquear el audio hasta la primera tecla o clic de la sesión.
  a.play().catch(() => (sonando.value = false));
}

onSlideEnter(() => setTimeout(tocar, 400));
onSlideLeave(detener);
onBeforeUnmount(detener);
</script>

<template>
  <div class="dialogo escalon" :class="{ sonando }" title="Clic para oír a Stereo" @click="tocar">
    <span class="placa">STEREO</span>
    <slot />
    <span class="seguir">▼</span>
  </div>
</template>

<style scoped>
.dialogo {
  cursor: pointer;
}
.sonando .placa {
  box-shadow:
    inset 0 2px 0 var(--t-laton-claro),
    inset 0 -2px 0 var(--t-laton-oscuro),
    0 0 0 2px var(--t-contorno),
    0 0 14px var(--t-ambar);
}
</style>
