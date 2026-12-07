# Módulos

*Borrador. Falta la revisión del equipo. Las secciones de Lathi están comprobadas contra el índice y el texto de la 5.ª edición; los retos y experimentos son propuestas.*

Los módulos forman una **cadena**: cada uno hereda una intuición del anterior y deja otra para el siguiente. La canción que escribe el estudiante al empezar, o la partitura sugerida que elige, recorre todos los módulos (ver [narrativa.md](narrativa.md#la-canción-del-estudiante)).

```
introducción → fasores → series → transformada/DFT → filtros → muestreo → PCM → delta → codificación de línea
```

## Plantilla

Cada módulo se especifica con los mismos campos:

- **Lathi:** secciones y ecuaciones del libro que cubre.
- **Objetivos de aprendizaje:** lo que el estudiante podrá hacer al terminar el módulo (ver «Cómo se escriben los objetivos»).
- **Hereda / deja:** la intuición que recupera del módulo anterior y la que entrega al siguiente.
- **Fórmulas:** las que aparecen en pantalla con parámetros en vivo.
- **Experimento:** qué manipula el estudiante y qué oye.
- **Retos:** preguntas de predecir, observar y explicar.
- **Concepciones erróneas:** qué podría aprender mal el estudiante y cómo se evita.
- **Verificación:** resultados conocidos contra los que se prueba el código.

## Cómo se escriben los objetivos

- **Se ven o se oyen:** cada objetivo debe tener potencial de visualización o de sonido. El concepto tiene que cambiar en la gráfica o en el audio cuando el estudiante mueve algo. Lo que es solo cálculo en papel (deducir coeficientes, recitar etapas, enunciar un teorema) no es objetivo del módulo: queda para la clase y el libro, y la herramienta lo acompaña mostrando la fórmula en vivo.
- **Empiezan por un verbo observable:** predecir, identificar, comparar, construir, explicar, distinguir. No se usan «entender», «conocer», «ver» ni «familiarizarse», porque no se pueden comprobar. Cuando hace falta, el objetivo dice dónde se comprueba: en la gráfica, en el espectro o de oído.
- **Siguen la taxonomía revisada de Bloom** (Anderson y Krathwohl, 2001): recordar, comprender, aplicar, analizar, evaluar, crear. Cada módulo debe tener objetivos más allá de «recordar».
- **Se comprueban dentro del módulo:** cada objetivo tiene al menos un reto que lo evalúa, y cada reto apunta a un objetivo.
- **Se conectan con el libro:** cada objetivo corresponde a una sección de Lathi, para que lo visto en la herramienta sirva al resolver los ejercicios del curso.
- **La música va en el último objetivo:** primero el concepto y después reconocerlo en sonido real (ver [diseno.md](diseno.md), Pedagogía 7).

---

## 0. Introducción: el taller y los fundamentos

Es la llegada al taller. Tiene dos partes: el **entorno**, que prepara al estudiante para usar la herramienta, y los **fundamentos**, que dan el vocabulario que todos los módulos suponen. Debe ser corto, para llegar pronto al módulo 1.

- **Lathi:** sec. 1.1 (sistemas de comunicación), 1.2 (canal, distorsión y ruido), 1.3 (fuentes analógicas y digitales), 2.1 (tamaño de una señal: energía, potencia y valor RMS, ecs. 2.1 a 2.3), 2.2 (clasificación de señales) y 2.3 (desplazamiento, escalamiento e inversión en el tiempo).
- **Entorno.** No son objetivos de aprendizaje, pero el estudiante debe salir sabiendo hacerlo:
  - **Ajustar el volumen** con un tono de referencia, antes de oír cualquier experimento. Se recomiendan audífonos.
  - **Moverse por el taller:** menú, módulos, pasos y atajos de teclado.
  - **Usar una escena guiada:** pausar e identificar, repetir y volver a una marca.
  - **Escribir su canción** en el editor de partituras, o elegir una sugerida.
  - **Saber qué pasa con sus datos:** el progreso y la canción se guardan solo en su navegador; lo que se graba con el micrófono se procesa ahí y nunca se envía; solo se guarda si decide usarlo en su canción, y se puede borrar.
- **Objetivos de aprendizaje.** Al terminar, el estudiante podrá:
  1. Seguir en el esquema del taller el recorrido de una señal por un sistema de comunicación (fuente, transmisor, canal, receptor y destino) e identificar dónde se distorsiona o se le suma ruido.
  2. Relacionar la amplitud, la frecuencia y la fase de una sinusoide con lo que se ve en el osciloscopio y con lo que se oye.
  3. Estimar la potencia y el valor RMS de una señal a partir de la gráfica de |x(t)|² (Lathi, sec. 2.1), y relacionar una diferencia en decibelios con el cambio de volumen que se oye.
  4. Distinguir en la gráfica una señal continua de una discreta y una analógica de una digital: el viaje que hará la canción (Lathi, sec. 2.2).
  5. Predecir cómo cambian la gráfica y el sonido al desplazar, escalar o invertir una señal en el tiempo (Lathi, sec. 2.3); por ejemplo, que comprimirla la hace sonar más aguda.
  6. Identificar con un barrido de frecuencia los límites del propio oído, y explicar los avisos de «no audible» de la herramienta.
- **Hereda:** nada; es el inicio. **Deja:** una señal es una función del tiempo que se describe, se mide y se transforma; un sonido puro es una sinusoide de amplitud, frecuencia y fase dadas.
- **Fórmulas:**
  - x(t) = A cos(2πft + φ)
  - Energía: E = ∫ |x(t)|² dt. Potencia: P = (1/T) ∫_T |x(t)|² dt. Valor RMS: √P (Lathi, sec. 2.1)
  - Decibelios: 10 log₁₀(P₁/P₂)
- **Experimento:** un tono con perillas de amplitud, frecuencia y fase, que se ve en el osciloscopio del taller y se oye. Se desplaza, se estira y se invierte una señal corta. Un barrido de frecuencia muestra dónde deja de oírse.
- **Retos:**
  - *Predecir:* si duplicas la amplitud, ¿cuántos dB sube la potencia?
  - *Observar:* haz un barrido de 20 Hz a 20 kHz. ¿Dónde dejas de oírlo?
  - *Explicar:* ¿por qué cambiar la fase de un tono aislado no cambia lo que oyes?
  - *Predecir:* si reproduces una señal al doble de velocidad, ¿qué le pasa a su sonido? (No «su altura»: «alto» se reserva para la onda.)
- **Concepciones erróneas:**
  - Confundir la amplitud con el volumen percibido: la sensación crece de forma aproximadamente logarítmica y depende de la frecuencia.
  - Creer que todo lo que se grafica se puede oír.
- **Verificación:** el RMS de una sinusoide de amplitud A es A/√2; duplicar la amplitud sube la potencia en ≈ 6,02 dB; escalar el tiempo por 2 duplica la frecuencia.

## 1. Complejos y fasores

- **Lathi:** sec. 2.9 (serie exponencial de Fourier) y 2.9.2 (qué significa la frecuencia negativa).
- **Objetivos de aprendizaje.** Al terminar, el estudiante podrá:
  1. Relacionar la velocidad de giro de un fasor con la frecuencia y el periodo de la onda que proyecta (ω = 2πf = 2π/T₀).
  2. Construir una sinusoide real como la suma de dos fasores conjugados que giran en sentidos opuestos, e identificar sus dos rayas en el espectro bilateral.
  3. Predecir, sumando fasores como vectores, cuándo dos tonos de igual frecuencia se refuerzan o se cancelan, y comprobarlo de oído.
  4. Explicar con la animación por qué la frecuencia negativa es un giro en sentido contrario y no una frecuencia física.
  5. Reconocer en el giro y de oído que duplicar la frecuencia sube una octava, y ubicar las notas de la canción en el eje de frecuencia.
- **Hereda:** la sinusoide y sus tres parámetros (módulo 0). **Deja:** una nota pura es un par de fasores conjugados que giran.
- **Fórmulas:**
  - Euler: e^{jωt} = cos ωt + j sen ωt
  - cos ωt = ½(e^{jωt} + e^{−jωt})
  - Nota MIDI: f = 440 · 2^{(m−69)/12} Hz (no está en Lathi; es la afinación temperada).
- **Experimento:** un fasor gira a la frecuencia de una nota, y su proyección sobre el eje real es la onda que suena. Se suman fasores para formar intervalos y acordes; si dos están en contrafase, se cancelan.
- **Retos:**
  - *Predecir:* si subes una octava, ¿cuántas veces más rápido gira el fasor?
  - *Observar:* suma dos fasores iguales en contrafase. ¿Qué oyes?
  - *Explicar:* ¿por qué el espectro de una nota real tiene una raya en −f?
- **Concepciones erróneas:**
  - Creer que una nota es un solo fasor. Se evita mostrando siempre el par conjugado y su suma real.
  - Creer que la altura crece linealmente con la frecuencia. Se evita mostrando que una octava es ×2 y no +f.
- **Verificación:** la razón de frecuencias de una octava es exactamente 2; la contrafase da silencio, con RMS ≈ 0; el espectro bilateral de cos tiene dos rayas de ½.

## 2. Series de Fourier

- **Lathi:** sec. 2.8 (serie trigonométrica; 2.8.3 espectro; 2.8.4 simetría), 2.9 (serie exponencial) y 2.9.3 (Parseval).
- **Objetivos de aprendizaje.** Al terminar, el estudiante podrá:
  1. Construir una onda cuadrada, triangular o diente de sierra sumando armónicos, y explicar cómo cada uno acerca la suma a la forma final.
  2. Predecir qué armónicos aparecerán en el espectro a partir de la forma de la señal: su simetría (Lathi, sec. 2.8.4) y el ciclo de trabajo de un pulso.
  3. Leer los espectros de amplitud y de fase de una señal periódica, y relacionar cada raya con un fasor que gira.
  4. Estimar con Parseval (Lathi, sec. 2.9.3) cómo se reparte la potencia entre los armónicos y cuántos hacen falta para reconstruir casi toda la señal.
  5. Identificar el fenómeno de Gibbs en la suma parcial y explicar por qué no desaparece al sumar más armónicos.
  6. Relacionar el contenido armónico de una señal con el timbre que se oye.
- **Hereda:** fasores. **Deja:** el timbre es una suma de fasores armónicos.
- **Fórmulas:**
  - x(t) = Σ D_n e^{jnω₀t}
  - D_n = (1/T₀) ∫_{T₀} x(t) e^{−jnω₀t} dt
  - Parseval: P = Σ |D_n|²
- **Experimento:** construir una onda cuadrada, triangular o diente de sierra armónico por armónico, oyendo cómo cambia el timbre con cada uno. Se pueden quitar armónicos sueltos.
- **Retos:**
  - *Predecir:* ¿qué armónicos tiene la cuadrada? ¿Y la triangular?
  - *Observar:* quita los armónicos pares de la sierra. ¿A qué se parece?
  - *Explicar:* ¿por qué la triangular suena más suave que la cuadrada? (Sus armónicos decaen como 1/n² y no como 1/n).
- **Concepciones erróneas:** creer que el timbre son solo los armónicos. La envolvente, por ejemplo el ataque, también cuenta; se separa de forma explícita.
- **Verificación:**
  - Cuadrada de amplitud ±1: solo armónicos impares, con amplitud 4/(πn).
  - Triangular: solo impares, con amplitud 8/(π²n²) y signo alterno.
  - Diente de sierra: todos los armónicos, con amplitud 2/(πn).
  - La potencia calculada con Parseval coincide con la medida en el tiempo.
  - El sobrepaso de Gibbs se mantiene en ≈ 9 % del salto al aumentar n.

## 3. Transformada de Fourier y DFT (módulo central)

- **Lathi:** sec. 3.1 (transformada), 3.3 (propiedades: escalado, desplazamiento, convolución) y 3.9 (cálculo numérico: DFT, FFT, aliasing y truncamiento). El espectrograma se apoya en Smith (2007).
- **Objetivos de aprendizaje.** Al terminar, el estudiante podrá:
  1. Explicar, viendo juntarse las rayas, cómo el espectro discreto de la serie se vuelve continuo cuando el periodo T₀ crece.
  2. Predecir cómo cambia el espectro al estirar, comprimir o desplazar una señal (Lathi, sec. 3.3), con el pulso rectangular y su sinc como ejemplo.
  3. Relacionar cada bin de la DFT con su frecuencia f_k = k·f_s/N, e identificar la fuga espectral cuando un tono no cae en un bin.
  4. Explicar el compromiso entre resolución en tiempo y en frecuencia observando el espectrograma al cambiar el tamaño N de la ventana.
  5. Leer un espectrograma: identificar notas, armónicos y golpes de percusión.
- **Hereda:** armónicos. **Deja:** el espectrograma muestra esos fasores a lo largo del tiempo.
- **Fórmulas:**
  - X(ω) = ∫ x(t) e^{−jωt} dt
  - X_k = Σ_{n=0}^{N−1} x_n e^{−j2πkn/N}
  - Resolución: Δf = f_s / N
- **Experimento:** espectrograma en vivo de la canción del estudiante y del micrófono. Se cambia el tamaño de la ventana N para ver el compromiso entre resolución en tiempo y en frecuencia.
- **Retos:**
  - *Predecir:* si duplicas N, ¿qué pasa con la nitidez de las notas y con la de un golpe de percusión?
  - *Observar:* canta una nota al micrófono. ¿Dónde aparecen sus armónicos?
  - *Explicar:* ¿por qué un golpe de percusión ocupa una franja vertical ancha?
- **Concepciones erróneas:** confundir el bin de la DFT con una frecuencia exacta; una sinusoide que no cae en un bin se reparte entre varios (fuga espectral).
- **Verificación:** la FFT coincide con la DFT directa; se cumple Parseval; una sinusoide en el bin k da un pico exactamente en k; la transformada de un pulso rectangular tiene la forma de una sinc (Lathi, sec. 3.2).

## 4. Sistemas LTI y filtros

- **Lathi:** sec. 3.3.6 (teorema de convolución), 3.4 (transmisión por un sistema LTI; 3.4.2 transmisión sin distorsión) y 3.5 (filtros ideales y prácticos).
- **Objetivos de aprendizaje.** Al terminar, el estudiante podrá:
  1. Predecir el espectro de salida de un filtro multiplicando el espectro de entrada por |H(f)|, y relacionarlo con la convolución, vista como deslizar h(t) sobre x(t).
  2. Leer en la curva de magnitud la frecuencia de corte (−3 dB) y relacionarla con lo que deja de oírse.
  3. Comparar la respuesta al impulso de un filtro ideal con la de uno práctico, y explicar por qué el ideal no se puede construir (Lathi, sec. 3.5).
  4. Identificar sobre un pulso la distorsión que producen una magnitud no plana y una fase no lineal (Lathi, sec. 3.4.2).
  5. Predecir qué voces de una canción sobreviven a un filtro dado.
- **Hereda:** espectro. **Deja:** filtrar es multiplicar el espectro.
- **Fórmulas:**
  - y(t) = x(t) * h(t)
  - Y(ω) = H(ω) X(ω)
- **Experimento:** ecualizador y filtro pasa bajas sobre la canción. Se compara el filtro ideal (no causal) con uno práctico de primer o segundo orden.
- **Retos:**
  - *Predecir:* si cortas en 500 Hz, ¿qué instrumento desaparece primero, el bombo o el hi-hat?
  - *Observar:* compara el corte ideal con el práctico. ¿Cuál deja pasar más agudos?
  - *Explicar:* ¿por qué no se puede construir el filtro ideal? (Su respuesta al impulso es no causal; Lathi, sec. 3.5).
- **Concepciones erróneas:** pensar que el filtro «quita» frecuencias por completo. Un filtro práctico solo las atenúa.
- **Verificación:** para un filtro RC de primer orden, |H| = 1/√(1 + (f/f_c)²), es decir, −3 dB en f_c; la convolución en el tiempo coincide con el producto de las DFT.

## 5. Muestreo y aliasing

- **Lathi:** sec. 5.1.1 (muestreo uniforme), 5.1.2 (reconstrucción) y 5.1.3 (problemas prácticos: aliasing y filtro antialiasing).
- **Objetivos de aprendizaje.** Al terminar, el estudiante podrá:
  1. Explicar el espectro de una señal muestreada como copias del original cada f_s, e identificar la tasa mínima a la que las copias no se tocan (Nyquist).
  2. Predecir dónde aparece el alias de una componente que supera f_s/2, siguiendo cómo el espectro se pliega sobre f_s/2.
  3. Identificar en el tiempo cómo las muestras de dos frecuencias distintas pueden coincidir.
  4. Comparar el espectro con y sin filtro antialiasing, y explicar por qué el filtro va antes del muestreador.
  5. Distinguir de oído el aliasing de otras distorsiones, y predecir a qué nota se dobla una componente.
- **Hereda:** espectro y armónicos. **Deja:** lo que pasa de f_s/2 se pliega.
- **Fórmulas:**
  - f_s > 2B
  - Alias: f_a = |f − k·f_s|, con k el entero que deja f_a en [0, f_s/2].
- **Experimento:** bajar f_s mientras suena la melodía y oír las notas «dobladas» que no pertenecen a ella. Se puede activar o desactivar el filtro antialiasing.
- **Retos:**
  - *Recuperar:* ¿qué armónicos tenía la onda cuadrada? ¿Cuáles crees que se van a plegar?
  - *Predecir:* con f_s = 8 kHz, ¿dónde se oye un tono de 5 kHz?
  - *Explicar:* ¿por qué el filtro antialiasing va antes del muestreador y no después?
- **Concepciones erróneas:** creer que el aliasing es ruido. Es una señal determinista en una frecuencia predecible.
- **Verificación:** un tono de 5 kHz muestreado a 8 kHz aparece en 3 kHz; un tono por debajo de f_s/2 se reconstruye sin cambio.

## 6. PCM y cuantización

- **Lathi:** sec. 5.2.2 (cuantización, ec. 5.33) y 5.2.4 (ancho de banda y SNR de salida, ecs. 5.36 a 5.39). La regla para una sinusoide a escala completa está en Hsu (2003), prob. 5.16.
- **Objetivos de aprendizaje.** Al terminar, el estudiante podrá:
  1. Relacionar el número de bits n con los escalones que se ven en la señal cuantizada (L = 2ⁿ niveles de altura Δv; Lathi, sec. 5.2.2).
  2. Identificar el error de cuantización como una señal propia, en la gráfica y de oído.
  3. Predecir cuánto sube el piso de ruido del espectro al quitar un bit: unos 6 dB (Lathi, ecs. 5.33 y 5.38).
  4. Comparar el efecto de la cuantización sobre una señal fuerte y una débil, y explicar qué resuelve la cuantización no uniforme (Lathi, sec. 5.2.3).
  5. Distinguir el ruido de cuantización del aliasing, en el espectro y de oído.
- **Hereda:** muestreo. **Deja:** cuantizar agrega un ruido que se ve en el espectro.
- **Fórmulas:**
  - Δv = 2m_p / L, con L = 2ⁿ
  - S_o/N_o = 3L² · ⟨m²⟩ / m_p² (Lathi, ec. 5.33)
  - Cada bit suma ≈ 6 dB; para una sinusoide a escala completa, SQNR ≈ 6,02n + 1,76 dB (Hsu).
- **Experimento:** bajar de 16 a 8 y a 4 bits y oír cómo aparece el ruido de cuantización y el sonido «de consola». Se puede escuchar solo el error.
- **Retos:**
  - *Predecir:* ¿cuántos dB de SQNR pierdes al pasar de 8 a 4 bits?
  - *Observar:* escucha solo el error con 4 bits. ¿Suena a la melodía o a ruido?
  - *Explicar:* ¿por qué un sonido a bajo volumen sufre más con la cuantización? (La SNR depende de ⟨m²⟩/m_p²).
- **Concepciones erróneas:** confundir el ruido de cuantización con el aliasing. El primero se reparte por todo el espectro; el segundo aparece en frecuencias precisas.
- **Verificación:** la SQNR medida de una sinusoide a escala completa coincide con 6,02n + 1,76 dB para n de 4 a 16.

## 7. Modulación delta

- **Lathi:** sec. 5.6 (modulación delta: sobrecarga de pendiente y ruido granular, ec. 5.49).
- **Objetivos de aprendizaje.** Al terminar, el estudiante podrá:
  1. Explicar cómo la señal reconstruida sigue a la original en escalones de ±E, y cómo cada bit indica subir o bajar.
  2. Predecir dónde habrá sobrecarga comparando en la gráfica la pendiente de la señal con E·f_s (Lathi, ec. 5.49).
  3. Distinguir a la vista y de oído la sobrecarga de pendiente del ruido granular, y encontrar el E que los equilibra.
  4. Comparar el tren de bits de la modulación delta con el de PCM para la misma señal.
  5. Reconocer de oído la sobrecarga de pendiente en un sonido con ataque fuerte, como un golpe o una consonante.
- **Hereda:** PCM. **Deja:** con un solo bit por muestra, lo que importa es la pendiente.
- **Fórmulas:**
  - No hay sobrecarga si |ṁ(t)| < E·f_s.
  - Para un tono m(t) = A cos ωt: ωA < E·f_s (Lathi, ec. 5.49).
- **Experimento:** codificar con modulación delta un sonido con ataque fuerte (la voz del estudiante diciendo «pa», o una muestra de percusión) y variar el escalón E. Con E pequeño, el ataque se suaviza (sobrecarga de pendiente); con E grande, aparece ruido granular en el silencio.
- **Retos:**
  - *Predecir:* ¿qué parte del golpe sufre primero si reduces E: el ataque o la cola?
  - *Observar:* busca el E que equilibra los dos ruidos.
  - *Explicar:* ¿por qué subir f_s ayuda tanto como subir E?
- **Concepciones erróneas:** creer que un bit por muestra siempre suena peor que PCM. A f_s alta no es así.
- **Verificación:** para un tono, la sobrecarga aparece exactamente cuando ωA supera E·f_s.

## 8. Codificación de línea

- **Lathi:** sec. 6.2 (codificación de línea en banda base; 6.2.1 DEP de los códigos; 6.2.2 polar; 6.2.4 on-off; 6.2.5 bipolar; Manchester o *split-phase* en 6.2.3). Complemento: Hsu (2003), sec. 5.10.
- **Objetivos de aprendizaje.** Al terminar, el estudiante podrá:
  1. Construir la forma de onda de una secuencia de bits en on-off, polar, bipolar (AMI) y Manchester, en versiones NRZ y RZ.
  2. Comparar en la DEP de cada código su ancho de banda y su componente DC (Lathi, sec. 6.2.1).
  3. Identificar qué códigos pierden la temporización con rachas largas de ceros, y cómo el bipolar delata un error (Lathi, sec. 6.2).
  4. Relacionar la forma del pulso con la forma de la DEP; por ejemplo, el nulo en DC de Manchester.
  5. Relacionar lo que se oye de los datos codificados con la forma de su DEP.
- **Hereda:** los bits de PCM. **Deja:** los bits también tienen espectro.
- **Fórmulas:** DEP de cada código. Por ejemplo, la polar NRZ es ∝ sinc²(πfT_b), con su primer nulo en 1/T_b.
- **Experimento:** la partitura de la canción del estudiante se convierte en bits y se transmite como un tren de pulsos NRZ, RZ, bipolar o Manchester, con la tasa de bits dentro del rango audible. Se oye y se ve cómo cambia el espectro según el código.
- **Retos:**
  - *Predecir:* ¿qué código no tiene componente DC?
  - *Observar:* compara NRZ y Manchester con el mismo patrón. ¿Cuál suena más agudo?
  - *Explicar:* ¿por qué Manchester necesita el doble de ancho de banda?
- **Concepciones erróneas:** creer que el código de línea no cambia el espectro porque «son los mismos bits».
- **Verificación:** la DEP estimada coincide con la teórica de Lathi (sec. 6.2.1) para cada código; Manchester y bipolar tienen un nulo en DC.

---

## Pendientes

- [ ] Decidir qué parte de la canción del estudiante usa cada módulo.
- [ ] Ubicar en Lathi y Hsu ejercicios resueltos concretos para la verificación de cada módulo.
- [ ] Decidir si la señal propia del estudiante viaja por todos los módulos o solo por algunos.
- [ ] Revisar con el equipo que cada objetivo tenga al menos un reto que lo evalúe, y que cada reto apunte a un objetivo.
- [ ] Reordenar los experimentos para que empiecen con la señal más simple y la música llegue al final (Pedagogía 7).
- [ ] Revisar los retos con el equipo: Juan Camilo para la teoría y Andrew, como usuario cero, para la experiencia (ver [vision.md](vision.md#usuario-cero)).
