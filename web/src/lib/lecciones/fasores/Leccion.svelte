<script lang="ts">
  import Leccion from '../../leccion/Leccion.svelte';
  import Paso from '../../leccion/Paso.svelte';
  import Pantalla from '../../leccion/Pantalla.svelte';
  import Reto from '../../componentes/Reto.svelte';
  import Fasores from '../../experimentos/Fasores.svelte';
  import { m, mb } from '../../matematicas';
</script>

<!--
  Módulo 1 · Complejos y fasores.
  Cada <Paso> aparece en la barra de pasos; cada <Pantalla> debe caber sin
  desplazamiento. Fórmulas en el marcado: {@html m`…`} en línea y {@html mb`…`}
  en bloque. Dentro de los textos de un <Reto> (cadenas JS) se usa $…$.
-->
<Leccion id="fasores">
  <Paso titulo="Una nota es un vector que gira">
    {#snippet experimento()}
      <Fasores preset="la440" titulo="Experimento 1 · El La4 como fasor" />
    {/snippet}

    <Pantalla>
      <p>La identidad de Euler une la exponencial compleja con las funciones trigonométricas:</p>
      {@html mb`e^{j\theta} = \cos\theta + j\,\sin\theta`}
      <p>
        Si el ángulo crece con el tiempo, {@html m`\theta = \omega t`}, el número {@html m`e^{j\omega t}`} recorre la circunferencia
        unitaria con velocidad angular {@html m`\omega = 2\pi f`} rad/s. Ese vector giratorio es un <strong>fasor</strong>, y su
        sombra sobre el eje real, {@html m`\cos\omega t`}, es una sinusoide. Con {@html m`f = 440`} Hz, esa sombra es el La con el que
        se afinan las orquestas.
      </p>
      <p>
        Pulsa <strong>Escuchar</strong>. El fasor de la pantalla gira 880 veces más lento que el que oyes: a 440
        vueltas por segundo no se vería nada. La gráfica del tiempo muestra 10 ms reales de la señal, y el cursor
        avanza al mismo ritmo lento que el fasor.
      </p>
    </Pantalla>
  </Paso>

  <Paso titulo="Octavas: el oído escucha razones">
    {#snippet experimento()}
      <Fasores
        preset="octava"
        requiere="fasores-octava"
        presets={['la440', 'octava']}
        titulo="Experimento 2 · La4 y La5"
      />
    {/snippet}

    <Pantalla>
      <p>En afinación temperada, la nota MIDI {@html m`m`} tiene frecuencia</p>
      {@html mb`f = 440 \cdot 2^{(m-69)/12}\ \text{Hz},`}
      <p>de modo que cada semitono multiplica la frecuencia por {@html m`2^{1/12} \approx 1{,}0595`}.</p>
      <Reto
        id="fasores-octava"
        tipo="predecir"
        pregunta="El La5 está 12 semitonos (una octava) por encima del La4. ¿Qué le pasa a la velocidad de giro del fasor?"
        opciones={[
          {
            texto: 'Se duplica.',
            correcta: true,
            retro: 'Doce semitonos multiplican la frecuencia por $2^{12/12} = 2$: el La5 suena a 880 Hz y su fasor gira el doble de rápido. El oído percibe la altura por razones de frecuencia, no por diferencias. Por eso todas las octavas «suenan a la misma nota».',
          },
          {
            texto: 'Aumenta en 12 Hz.',
            retro: 'Los semitonos no suman una cantidad fija de hertz: multiplican la frecuencia por $2^{1/12}$. Doce de ellos la multiplican por $2$, así que se pasa de 440 Hz a 880 Hz, no a 452 Hz.',
          },
          {
            texto: 'Aumenta un poco, en un doceavo.',
            retro: 'Cada semitono multiplica por $2^{1/12}$, y los factores se componen: doce semitonos dan $\\left(2^{1/12}\\right)^{12} = 2$. La velocidad se duplica.',
          },
          {
            texto: 'No cambia: solo cambia el timbre.',
            retro: 'La altura de una nota pura es su frecuencia, y la frecuencia es la velocidad de giro del fasor, $\\omega = 2\\pi f$. Si la nota sube, el fasor gira más rápido. El timbre depende de los armónicos, que verás en el módulo 2.',
          },
        ]}
      />
    </Pantalla>

    <Pantalla>
      <p>
        En los 10 ms de la gráfica el La4 completa 4,4 ciclos y el La5, 8,8. Fíjate también en la suma (la curva
        blanca): se repite exactamente cada 2,27 ms, el periodo del La4, porque el periodo del La5 cabe justo dos veces
        en él. Cambia las notas para comparar otros intervalos.
      </p>
      <Reto
        id="fasores-mi5"
        tipo="predecir"
        pregunta={String.raw`¿Cuál es la frecuencia del Mi5 (nota MIDI 76)? Usa $f = 440 \cdot 2^{(m-69)/12}$.`}
        numerica={{
          valor: 659.26,
          tolerancia: 0.5,
          unidad: 'Hz',
          retroCorrecta:
            '$440 \\cdot 2^{7/12} \\approx 659{,}26$ Hz. Siete semitonos por encima del La4 forman una quinta, cuya razón es casi $3/2$ (eso daría $660$ Hz). Compruébalo en el experimento: elige Mi5 y mira la frecuencia.',
          retroIncorrecta:
            'Del La4 (MIDI 69) al Mi5 (MIDI 76) hay 7 semitonos, así que $f = 440 \\cdot 2^{7/12} \\approx 440 \\cdot 1{,}4983 \\approx 659{,}26$ Hz. Puedes comprobarlo en el experimento: elige Mi5 y mira la frecuencia.',
        }}
      />
    </Pantalla>
  </Paso>

  <Paso titulo="Una nota real son dos fasores">
    {#snippet experimento()}
      <Fasores
        preset="la440"
        vista="par"
        cambiarVista
        presets={['la440', 'acorde']}
        titulo="Experimento 3 · El par conjugado"
      />
    {/snippet}

    <Pantalla>
      <p>
        Un fasor es un número complejo, pero lo que sale del parlante es una señal real. Euler resuelve el problema:
        si al fasor se le suma su conjugado, que gira en sentido contrario, la parte imaginaria se cancela:
      </p>
      {@html mb`\cos\omega t = \tfrac{1}{2}\left(e^{j\omega t} + e^{-j\omega t}\right)`}
      <p>
        Por eso el espectro de una nota pura tiene <strong>dos</strong> líneas, en {@html m`+f`} y en {@html m`-f`}, cada una con la mitad
        de la amplitud. La frecuencia negativa no es un sonido distinto: es el fasor que gira en sentido horario.
      </p>
      <p>
        Cambia entre las dos vistas del experimento. En la vista de par conjugado, la punta de la segunda flecha
        siempre cae sobre el eje real: esa es la señal que oyes.
      </p>
    </Pantalla>

    <Pantalla>
      <Reto
        id="fasores-negativa"
        tipo="explicar"
        pregunta={String.raw`¿Por qué el espectro bilateral de un La4 puro tiene una línea en $-440$ Hz, si nadie puede oír una frecuencia negativa?`}
        opciones={[
          {
            texto: 'Porque la señal real $\\cos\\omega t$ es la suma de dos fasores que giran en sentidos opuestos, $e^{j\\omega t}$ y $e^{-j\\omega t}$.',
            correcta: true,
            retro: 'La línea en $-440$ Hz es el fasor que gira en sentido horario. Juntos forman una señal real, y lo que se oye es una sola nota de 440 Hz. Por eso cada línea mide $A/2$: entre las dos suman la amplitud $A$.',
          },
          {
            texto: 'Porque el parlante produce un segundo tono, más grave, que no alcanzamos a oír.',
            retro: 'No hay un segundo tono: el parlante solo reproduce $\\cos\\omega t$. La línea en $-440$ Hz es parte de la descripción matemática de esa única nota: el fasor conjugado que gira en sentido contrario.',
          },
          {
            texto: 'Es un error numérico de la FFT.',
            retro: 'Aquí el espectro se calcula analíticamente, sin FFT, y la línea aparece igual, porque $\\cos\\omega t = \\tfrac{1}{2}(e^{j\\omega t} + e^{-j\\omega t})$ tiene dos términos. En el módulo 3 verás que la FFT también la muestra.',
          },
          {
            texto: 'Representa el eco de la nota, que llega con retraso.',
            retro: 'Un retraso cambia la fase, no el signo de la frecuencia. La línea en $-440$ Hz existe para cualquier sinusoide real, haya eco o no: es el fasor conjugado.',
          },
        ]}
      />
    </Pantalla>
  </Paso>

  <Paso titulo="Sumar fasores forma acordes">
    {#snippet experimento()}
      <Fasores
        preset="contrafase"
        requiere="fasores-contrafase"
        presets={['contrafase', 'acorde', 'octava']}
        titulo="Experimento 4 · Acordes y cancelación"
      />
    {/snippet}

    <Pantalla>
      <p>
        La suma de exponenciales es lineal, así que un acorde es la suma de sus fasores. En el plano complejo las
        flechas se encadenan, punta con cola, y la sombra de la última punta es la señal que oyes.
      </p>
      <Reto
        id="fasores-contrafase"
        tipo="predecir"
        pregunta={String.raw`Dos fasores con la misma nota (La4) y la misma amplitud, uno con fase $\varphi = 0$ y otro con $\varphi = \pi$ (180°). ¿Qué vas a oír?`}
        opciones={[
          {
            texto: 'Silencio.',
            correcta: true,
            retro: '$\\cos\\theta + \\cos(\\theta + \\pi) = \\cos\\theta - \\cos\\theta = 0$. Las dos flechas apuntan siempre en sentidos opuestos y su suma es cero en todo instante. En eso se basa la cancelación activa de ruido de algunos audífonos.',
          },
          {
            texto: 'El La4 al doble de volumen.',
            retro: 'Eso pasaría con la misma fase: $\\cos\\theta + \\cos\\theta = 2\\cos\\theta$. Con $\\varphi = \\pi$ las flechas son opuestas, porque $\\cos(\\theta + \\pi) = -\\cos\\theta$, y se cancelan.',
          },
          {
            texto: 'El La5, una octava arriba.',
            retro: 'La fase no cambia la frecuencia: ambos fasores giran 440 veces por segundo. Solo cambia hacia dónde apuntan, y con $\\pi$ de diferencia apuntan en sentidos opuestos, así que la suma es cero.',
          },
          {
            texto: 'El mismo La4 que con un solo fasor, porque el oído no percibe la fase.',
            retro: 'El oído es poco sensible a la fase de una nota aislada, pero aquí lo que importa es la fase relativa entre las dos: decide si las ondas se suman o se restan. Con $\\pi$ de diferencia se restan por completo.',
          },
        ]}
      />
    </Pantalla>

    <Pantalla>
      <p>
        Mueve la fase de la segunda nota de 180° a 0° y escucha cómo pasa del silencio al doble de amplitud. En el
        espectro, las dos líneas de igual frecuencia se suman como números complejos: en contrafase desaparecen. Después
        prueba el acorde de Do mayor y arma el tuyo.
      </p>
      <p>
        Cuando tengas una combinación que te guste, pulsa <strong>Guardar como mi señal</strong>. Esa será la pieza que
        vas a transformar en los siguientes módulos: le darás timbre, la muestrearás, la cuantizarás y la convertirás
        en pulsos. Siempre la tendrás a mano en la barra lateral.
      </p>
    </Pantalla>
  </Paso>
</Leccion>
