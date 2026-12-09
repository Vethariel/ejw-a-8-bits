---
theme: none
title: e^jω a 8 bits · El taller de Stereo
info: Presentación del proyecto final de Teoría de la Información y Sistemas de Comunicación (UNAL, 2026-II).
canvasWidth: 1280
aspectRatio: 16/9
routerMode: hash
transition: fade
fonts:
  provider: none
drawings:
  enabled: false
layout: center
class: text-center
---

<div class="papel escalon" style="width: 860px; margin: 0 auto; padding: 56px 64px 44px;">
  <h1 style="color: var(--t-tinta); text-shadow: none; font-size: 46px; margin: 0;">e<sup style="font-size: 0.55em;">jω</sup> a 8 bits</h1>
  <p class="pixel" style="color: var(--t-laton-oscuro); font-size: 16px; margin: 18px 0 34px;">El taller de Stereo</p>
  <p style="font-size: 24px; margin: 0;">Aprender teoría de la información y sistemas de comunicación <strong>oyendo</strong> lo que cada operación le hace a una señal.</p>
  <p class="pixel parpadeo" style="color: var(--t-cobre); font-size: 14px; margin: 36px 0 0;">▶ Pulsa para empezar</p>
</div>

<StereoDibujo pose="saludo" :escala="4" style="position: absolute; left: 36px; bottom: 210px;" />

<p style="margin-top: 34px; font-size: 20px; color: var(--t-papel-sombra);">Teoría de la Información y Sistemas de Comunicación · Ingeniería de Sistemas y Computación · Universidad Nacional de Colombia · 2026-II</p>

---

# El equipo

<div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 28px; margin-top: 20px;">
  <div class="papel escalon" style="min-height: 300px;">
    <span class="placa">Concepción</span>
    <h2 style="margin-top: 26px;">Daniel Alonso Gracia Pinto</h2>
    <p>Idea, diseño e implementación del taller.</p>
  </div>
  <div class="papel escalon" style="min-height: 300px;">
    <span class="placa">Teoría</span>
    <h2 style="margin-top: 26px;">Juan Camilo Vergara Tao</h2>
    <p>Marco teórico y artículo. Cuida que cada fórmula diga la verdad.</p>
  </div>
  <div class="papel escalon" style="min-height: 300px;">
    <span class="placa">Usuario cero</span>
    <h2 style="margin-top: 26px;">Andrew Nicolay Prieto Mendoza</h2>
    <p>Calidad y validación. Juega cada escena antes que nadie y dice si sirve.</p>
  </div>
</div>

---

# ¿De qué trata?

<div style="display: grid; grid-template-columns: 1.15fr 1fr; gap: 40px; align-items: start;">
  <div>
    <div style="display: flex; gap: 18px; align-items: flex-end;">
      <StereoDibujo pose="senala" :escala="3" style="flex: none;" />
      <Stereo voz="P-consola" style="flex: 1; font-size: 24px;">
        Esa del banco es la EJW-8. Está casi terminada, pero muda: le falta el chip de sonido.
      </Stereo>
    </div>
    <ul class="lista" style="margin-top: 34px;">
      <li>Eres aprendiz en un taller. Con <strong>Stereo</strong>, el robot, construyes el chip de sonido pieza por pieza.</li>
      <li>La consola tocará <strong>una canción que escribes tú</strong>.</li>
      <li>El chip <strong>es</strong> el temario: osciladores, filtros, muestreo, cuantización…</li>
    </ul>
  </div>
  <div class="fosforo escalon">
    <h2>En el mismo instante</h2>
    <ul class="lista">
      <li><span class="cian">La ecuación</span>, con sus parámetros en vivo.</li>
      <li><span class="rosa">Las gráficas</span>: la señal en el tiempo y su espectro.</li>
      <li><span class="amarillo">El sonido</span> que resulta.</li>
    </ul>
    <p class="tenue" style="font-size: 20px; margin-top: 20px;">La estética de 8 bits también es contenido: el chiptune son ondas cuadradas (Fourier), muestreo bajo (aliasing) y pocos bits (cuantización).</p>
  </div>
</div>

---

# El recorrido

<p style="margin-top: -12px;">Nueve módulos. Cada uno agrega un bloque al chip, y la canción del estudiante los atraviesa todos como una cadena de comunicación.</p>

<div style="display: grid; grid-template-columns: repeat(5, 1fr); gap: 18px; margin-top: 30px;">
  <div class="bloque"><span class="num">M0</span>Introducción</div>
  <div class="bloque"><span class="num">M1</span>Complejos y fasores</div>
  <div class="bloque"><span class="num">M2</span>Series de Fourier</div>
  <div class="bloque central"><span class="num">M3</span>Transformada y DFT</div>
  <div class="bloque"><span class="num">M4</span>Sistemas LTI y filtros</div>
  <div class="bloque"><span class="num">M5</span>Muestreo y aliasing</div>
  <div class="bloque"><span class="num">M6</span>PCM y cuantización</div>
  <div class="bloque"><span class="num">M7</span>Modulación delta</div>
  <div class="bloque"><span class="num">M8</span>Codificación de línea</div>
  <div class="bloque" style="background: transparent; box-shadow: inset 0 0 0 3px var(--t-laton-oscuro);"><span class="num">♪</span>La consola suena</div>
</div>

<p style="margin-top: 26px; font-size: 21px; color: var(--t-papel-sombra);">Sin puntos, insignias ni niveles: lo que motiva es el contenido. Si algo no se puede oír, el taller lo dice y explica por qué.</p>

---

# Por dentro

<div style="display: grid; grid-template-columns: 1.25fr 1fr; gap: 36px;">
  <div class="fosforo escalon" style="font-size: 22px;">
    <h2>La pila</h2>
    <table style="width: 100%; border-collapse: collapse;"><tbody>
      <tr><td class="cian" style="padding: 5px 18px 5px 0;">Aplicativo</td><td>SvelteKit + Svelte 5, estático</td></tr>
      <tr><td class="cian" style="padding: 5px 18px 5px 0;">Núcleo DSP</td><td>TypeScript puro, probado con Vitest</td></tr>
      <tr><td class="cian" style="padding: 5px 18px 5px 0;">Audio</td><td>Web Audio API</td></tr>
      <tr><td class="cian" style="padding: 5px 18px 5px 0;">Gráficas</td><td>Pixel art en 400×225, ampliado ×4</td></tr>
      <tr><td class="cian" style="padding: 5px 18px 5px 0;">Fórmulas</td><td>KaTeX</td></tr>
      <tr><td class="cian" style="padding: 5px 18px 5px 0;">Guion</td><td>Markdown, validado al compilar</td></tr>
      <tr><td class="cian" style="padding: 5px 18px 5px 0;">Publicación</td><td>GitHub Pages, funciona sin conexión</td></tr>
    </tbody></table>
  </div>
  <div>
    <ul class="lista">
      <li><strong>Se oye el algoritmo probado.</strong> El sonido sale del mismo código que verifican las pruebas.</li>
      <li><strong>Sin servidor.</strong> El micrófono se procesa en el navegador y nada se envía.</li>
      <li><strong>El guion se juega desde su <code>.md</code>.</strong> Cada escena, su puesta en escena y la voz de Stereo se revisan sin leer TypeScript.</li>
    </ul>
  </div>
</div>

---
layout: center
class: text-center
---

<span class="placa" style="font-size: 14px;">Inspiración</span>

<h1 style="margin-top: 32px; font-size: 40px;">Tres ideas prestadas</h1>

<div style="display: flex; gap: 26px; justify-content: center; margin-top: 18px; font-size: 24px;">
  <span class="papel escalon" style="padding: 22px 30px;">Ponder<br><span style="font-size: 18px;">enseñar con escenas</span></span>
  <span class="papel escalon" style="padding: 22px 30px;">Stitch Code<br><span style="font-size: 18px;">frases breves</span></span>
  <span class="papel escalon" style="padding: 22px 30px;">Uncover<br><span style="font-size: 18px;">técnica de guion</span></span>
</div>

---

# 1 · Ponder, del mod Create

<div style="display: grid; grid-template-columns: 1fr 330px; gap: 30px; margin-top: -8px;">
  <div>
    <div class="marco-captura">
      <img src="/img/ponder-escena.png" alt="Escena de Ponder: un carro de pórtico sobre su eje, con una anotación de una línea que apunta al eje" />
    </div>
    <div class="marco-captura" style="margin-top: 16px;">
      <img src="/img/ponder-tecla.png" alt="Inventario con el aviso «Hold [W] to Ponder» sobre un objeto" />
    </div>
    <p class="credito">Capturas: wiki de Create, «Internal — Ponder UI» (Creators-of-Create).</p>
  </div>
  <div class="papel escalon" style="font-size: 21px; padding: 26px 28px;">
    <h2>Qué se ve</h2>
    <ul class="lista">
      <li>Se abre <strong>sobre el objeto</strong>, manteniendo una tecla.</li>
      <li>Una escena <strong>viva</strong> de la máquina, no un video.</li>
      <li>Un texto de <strong>una línea</strong> que <strong>apunta</strong> a la pieza.</li>
      <li>Botones para <strong>pausar, repetir y saltar</strong> de paso.</li>
    </ul>
  </div>
</div>

---

# De Ponder al taller

<div style="display: grid; grid-template-columns: 1fr 1fr; gap: 34px; margin-top: 6px;">
  <div class="papel escalon" style="font-size: 22px;">
    <h2>Lo que tomamos</h2>
    <ul class="lista">
      <li>La escena <strong>simula de verdad</strong>: corre el núcleo DSP, no es un video.</li>
      <li>Todo aparece <strong>por partes</strong>, cuando el texto lo nombra.</li>
      <li>El texto <strong>apunta</strong> al término, a la raya o a la perilla.</li>
      <li><strong>Colores con significado</strong>, iguales en todo el taller.</li>
    </ul>
  </div>
  <div class="fosforo escalon">
    <h2>Lo que cambiamos</h2>
    <p style="font-size: 22px;">En Ponder el jugador mira. Aquí <strong>predice y actúa</strong>:</p>
    <div class="pixel" style="display: grid; gap: 14px; font-size: 15px; margin-top: 18px;">
      <span class="cian">1 · Mostrar</span>
      <span class="rosa">2 · Predecir</span>
      <span class="amarillo">3 · Actuar</span>
      <span class="verde">4 · Explicar la causa</span>
    </div>
    <p class="tenue" style="font-size: 19px; margin-top: 22px;">Es una referencia de interacción, no de estética.</p>
  </div>
</div>

---

# 2 · Stitch Code: frases breves

<p style="margin-top: -12px;">En Stitch Code, el tutor <strong>Hilo</strong> le habla a quien aprende a programar por primera vez. Allí descubrimos que <strong>las frases breves eran la clave</strong>.</p>

<div style="display: grid; grid-template-columns: 1fr 1.15fr; gap: 34px; margin-top: 14px; align-items: start;">
  <div class="fosforo escalon" style="font-size: 20px;">
    <div style="display: flex; gap: 26px; align-items: center; margin: 8px 0 28px 8px;">
      <img src="/img/hilo.png" alt="Hilo, el oso tutor de Stitch Code, guiñando un ojo" style="width: 110px; height: 110px; background: #fff; box-shadow: 0 0 0 4px var(--t-contorno), 0 0 0 8px var(--t-laton);" />
      <h2 style="margin: 0;">La regla de Hilo</h2>
    </div>
    <p class="cita">«Una sola idea por fragmento; máximo 120 caracteres; sin listas largas ni párrafos.»</p>
    <p class="cita">«El estudiante verá un fragmento a la vez; escribe como diálogo oral.»</p>
  </div>
  <div>
    <Stereo voz="P-cartucho" style="font-size: 24px;">
      El cartucho no guarda la onda entera: guarda muestras, o sea, fotos de su altura tomadas cada cierto tiempo fijo. ¡Clic, clic, clic!
      <span class="cuenta">132 caracteres · un cuadro</span>
    </Stereo>
    <div style="display: flex; gap: 24px; align-items: flex-end; margin-top: 22px;">
      <ul class="lista" style="flex: 1; font-size: 22px; margin: 0;">
        <li><strong>Una idea por cuadro</strong>; si necesita más, <strong>es otro paso</strong>.</li>
        <li>Pregunta <strong>antes</strong> de explicar.</li>
      </ul>
      <StereoDibujo pose="pecho" :escala="3" style="flex: none;" />
    </div>
  </div>
</div>

---

# 3 · Uncover: el guion con IA

<div style="display: grid; grid-template-columns: 1fr 1fr; gap: 34px; margin-top: -8px; align-items: start;">
  <div>
    <div class="marco-captura">
      <img src="/img/uncover-portada.png" alt="Portada de Uncover: un enano minero con linterna frente a una puerta nórdica" style="image-rendering: auto;" />
    </div>
    <p style="font-size: 21px; margin-top: 18px;">En <strong>Uncover</strong>, una mina nórdica, los diálogos del viajero los generaba una IA. Aprendimos que <strong>un guion de IA no sale bien de corrido</strong>: necesita técnica.</p>
  </div>
  <div class="papel escalon" style="font-size: 19px; padding: 26px 28px;">
    <div style="display: flex; gap: 18px; align-items: center; margin-bottom: 14px;">
      <img src="/img/uncover-viajero.png" alt="Retrato pixelado del viajero de Uncover" style="width: 76px; height: 76px; box-shadow: 0 0 0 3px var(--t-contorno);" />
      <h2 style="margin: 0;">Primero el propósito,<br>después las palabras</h2>
    </div>
    <table class="tabla-papel"><tbody>
      <tr><td>N1</td><td>Recién tiene permiso: llegar a las minas</td></tr>
      <tr><td>N3</td><td>La visión cambia; aquí empieza la aventura</td></tr>
      <tr><td>N5</td><td>Tras los espíritus: cuidar más</td></tr>
      <tr><td>N7</td><td>Cree que toca «jefe de piso»; el Excavador corrige</td></tr>
    </tbody></table>
    <p style="margin: 14px 0 0;">Esa tabla de propósitos fue el germen de nuestra <strong>escaleta</strong>.</p>
  </div>
</div>

---

# La técnica, aplicada al taller

<p style="margin-top: -12px;">El guion de Stereo se escribe <strong>por niveles, no de corrido</strong>. Cada nivel se aprueba antes del siguiente.</p>

<div style="display: grid; grid-template-columns: 1fr auto 1fr auto 1fr auto 1fr; gap: 14px; margin-top: 30px;">
  <div class="bloque"><span class="num">NIVEL 1</span>La voz<span style="font-size: 16px; color: var(--t-papel-sombra);">60 líneas de referencia</span></div>
  <div class="flecha">▶</div>
  <div class="bloque central"><span class="num">NIVEL 2</span>La escaleta<span style="font-size: 16px; color: var(--t-papel-sombra);">110 escenas, sin diálogos</span></div>
  <div class="flecha">▶</div>
  <div class="bloque"><span class="num">NIVEL 3</span>Las escenas<span style="font-size: 16px; color: var(--t-papel-sombra);">una a la vez, en orden</span></div>
  <div class="flecha">▶</div>
  <div class="bloque"><span class="num">NIVEL 4</span>La revisión<span style="font-size: 16px; color: var(--t-papel-sombra);">validador y usuario cero</span></div>
</div>

<p style="margin-top: 30px; font-size: 22px;">La <strong>escaleta</strong> es la lista de toda la historia, del módulo 0 al 8: cada escena con su objetivo, su cambio emocional y lo que anuncia o cumple. Fija el rumbo antes de escribir una sola línea de diálogo.</p>

<StereoDibujo pose="dedo" :escala="3" style="position: absolute; right: 72px; bottom: 24px;" />

---

# Quien escribe no revisa

<div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 26px; margin-top: 6px;">
  <div class="fosforo escalon" style="font-size: 21px;">
    <h2>Escritor</h2>
    <p>Un <strong>subagente</strong> de Claude. Escribe una tanda de unas cinco escenas y se retira.</p>
  </div>
  <div class="fosforo escalon" style="font-size: 21px;">
    <h2 class="rosa" style="color: var(--f-rosa);">Evaluador</h2>
    <p>La sesión principal. Revisa cada escena contra la <strong>rúbrica</strong> y no reescribe: devuelve observaciones.</p>
  </div>
  <div class="fosforo escalon" style="font-size: 21px;">
    <h2 style="color: var(--f-amarillo);">Equipo</h2>
    <p>Tiene la <strong>última palabra</strong>. La IA propone; el equipo elige.</p>
  </div>
</div>

<div class="papel escalon" style="margin-top: 28px; font-size: 22px;">
  <ul class="lista" style="display: grid; grid-template-columns: 1fr 1fr; column-gap: 34px;">
    <li><strong>Bitácora de continuidad:</strong> términos, promesas, decisiones y chistes ya usados.</li>
    <li><strong>Unidades pequeñas:</strong> los textos largos se recortan; una escena a la vez.</li>
    <li><strong>27 escenas</strong> escritas y aprobadas: módulos 0 y 1.</li>
    <li><strong>Cada uso de IA</strong> queda registrado con cómo se verificó.</li>
  </ul>
</div>

---
layout: center
class: text-center
---

<Stereo voz="P-demo" style="width: 860px; margin: 0 auto; text-align: left;">
  ¡Basta de diapositivas! Vamos al taller: tengo un tono esperando en el osciloscopio.
</Stereo>

<h1 style="margin-top: 48px; font-size: 44px;">Demo</h1>

<a href="../" class="papel escalon pixel" style="display: inline-block; padding: 26px 40px; text-decoration: none; font-size: 18px; color: var(--t-cobre);">▶ Entrar al taller</a>

<p style="margin-top: 28px; font-size: 20px; color: var(--t-papel-sombra);">Con audífonos o parlantes, por favor.</p>

<StereoDibujo pose="brazos" :escala="4" style="position: absolute; left: 90px; bottom: 60px;" />
