# Módulos

*Borrador. Falta la revisión del equipo. Las secciones de Lathi están comprobadas contra el índice y el texto de la 5.ª edición; los retos y experimentos son propuestas.*

Los módulos forman una **cadena**: cada uno hereda una intuición del anterior y deja otra para el siguiente. Una misma pieza musical, una melodía chiptune con un loop de batería, recorre todos los módulos.

```
fasores → series → transformada/DFT → filtros → muestreo → PCM → delta → codificación de línea
```

## Plantilla

Cada módulo se especifica con los mismos campos:

- **Lathi:** secciones y ecuaciones del libro que cubre.
- **Hereda / deja:** la intuición que recupera del módulo anterior y la que entrega al siguiente.
- **Fórmulas:** las que aparecen en pantalla con parámetros en vivo.
- **Experimento:** qué manipula el estudiante y qué oye.
- **Retos:** preguntas de predecir, observar y explicar.
- **Concepciones erróneas:** qué podría aprender mal el estudiante y cómo se evita.
- **Verificación:** resultados conocidos contra los que se prueba el código.

---

## 1. Complejos y fasores

- **Lathi:** sec. 2.9 (serie exponencial de Fourier) y 2.9.2 (qué significa la frecuencia negativa).
- **Hereda:** nada; es el primer módulo. **Deja:** una nota pura es un par de fasores conjugados que giran.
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
- **Hereda:** armónicos. **Deja:** el espectrograma muestra esos fasores a lo largo del tiempo.
- **Fórmulas:**
  - X(ω) = ∫ x(t) e^{−jωt} dt
  - X_k = Σ_{n=0}^{N−1} x_n e^{−j2πkn/N}
  - Resolución: Δf = f_s / N
- **Experimento:** espectrograma en vivo de la pieza, de la batería y del micrófono. Se cambia el tamaño de la ventana N para ver el compromiso entre resolución en tiempo y en frecuencia.
- **Retos:**
  - *Predecir:* si duplicas N, ¿qué pasa con la nitidez de las notas y con la del golpe del tambor?
  - *Observar:* canta una nota al micrófono. ¿Dónde aparecen sus armónicos?
  - *Explicar:* ¿por qué un golpe de tambor ocupa una franja vertical ancha?
- **Concepciones erróneas:** confundir el bin de la DFT con una frecuencia exacta; una sinusoide que no cae en un bin se reparte entre varios (fuga espectral).
- **Verificación:** la FFT coincide con la DFT directa; se cumple Parseval; una sinusoide en el bin k da un pico exactamente en k; la transformada de un pulso rectangular tiene la forma de una sinc (Lathi, sec. 3.2).

## 4. Sistemas LTI y filtros

- **Lathi:** sec. 3.3.6 (teorema de convolución), 3.4 (transmisión por un sistema LTI; 3.4.2 transmisión sin distorsión) y 3.5 (filtros ideales y prácticos).
- **Hereda:** espectro. **Deja:** filtrar es multiplicar el espectro.
- **Fórmulas:**
  - y(t) = x(t) * h(t)
  - Y(ω) = H(ω) X(ω)
- **Experimento:** ecualizador y filtro pasa bajas sobre la pieza. Se compara el filtro ideal (no causal) con uno práctico de primer o segundo orden.
- **Retos:**
  - *Predecir:* si cortas en 500 Hz, ¿qué instrumento desaparece primero, el bombo o el hi-hat?
  - *Observar:* compara el corte ideal con el práctico. ¿Cuál deja pasar más agudos?
  - *Explicar:* ¿por qué no se puede construir el filtro ideal? (Su respuesta al impulso es no causal; Lathi, sec. 3.5).
- **Concepciones erróneas:** pensar que el filtro «quita» frecuencias por completo. Un filtro práctico solo las atenúa.
- **Verificación:** para un filtro RC de primer orden, |H| = 1/√(1 + (f/f_c)²), es decir, −3 dB en f_c; la convolución en el tiempo coincide con el producto de las DFT.

## 5. Muestreo y aliasing

- **Lathi:** sec. 5.1.1 (muestreo uniforme), 5.1.2 (reconstrucción) y 5.1.3 (problemas prácticos: aliasing y filtro antialiasing).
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
- **Hereda:** muestreo. **Deja:** cuantizar agrega un ruido que se ve en el espectro.
- **Fórmulas:**
  - Δv = 2m_p / L, con L = 2ⁿ
  - S_o/N_o = 3L² · ⟨m²⟩ / m_p² (Lathi, ec. 5.33)
  - Cada bit suma ≈ 6 dB; para una sinusoide a escala completa, SQNR ≈ 6,02n + 1,76 dB (Hsu).
- **Experimento:** bajar de 16 a 8 y a 4 bits y oír cómo aparece el ruido de cuantización y el sonido «de consola». Se puede escuchar solo el error.
- **Retos:**
  - *Predecir:* ¿cuántos dB de SQNR pierdes al pasar de 8 a 4 bits?
  - *Observar:* escucha solo el error con 4 bits. ¿Suena a la melodía o a ruido?
  - *Explicar:* ¿por qué una pieza a bajo volumen sufre más con la cuantización? (La SNR depende de ⟨m²⟩/m_p²).
- **Concepciones erróneas:** confundir el ruido de cuantización con el aliasing. El primero se reparte por todo el espectro; el segundo aparece en frecuencias precisas.
- **Verificación:** la SQNR medida de una sinusoide a escala completa coincide con 6,02n + 1,76 dB para n de 4 a 16.

## 7. Modulación delta

- **Lathi:** sec. 5.6 (modulación delta: sobrecarga de pendiente y ruido granular, ec. 5.49).
- **Hereda:** PCM. **Deja:** con un solo bit por muestra, lo que importa es la pendiente.
- **Fórmulas:**
  - No hay sobrecarga si |ṁ(t)| < E·f_s.
  - Para un tono m(t) = A cos ωt: ωA < E·f_s (Lathi, ec. 5.49).
- **Experimento:** codificar el golpe de un tambor con modulación delta y variar el escalón E. Con E pequeño, el ataque se suaviza (sobrecarga de pendiente); con E grande, aparece ruido granular en el silencio.
- **Retos:**
  - *Predecir:* ¿qué parte del golpe sufre primero si reduces E: el ataque o la cola?
  - *Observar:* busca el E que equilibra los dos ruidos.
  - *Explicar:* ¿por qué subir f_s ayuda tanto como subir E?
- **Concepciones erróneas:** creer que un bit por muestra siempre suena peor que PCM. A f_s alta no es así.
- **Verificación:** para un tono, la sobrecarga aparece exactamente cuando ωA supera E·f_s.

## 8. Codificación de línea

- **Lathi:** sec. 6.2 (codificación de línea en banda base; 6.2.1 DEP de los códigos; 6.2.2 polar; 6.2.4 on-off; 6.2.5 bipolar; Manchester o *split-phase* en 6.2.3). Complemento: Hsu (2003), sec. 5.10.
- **Hereda:** los bits de PCM. **Deja:** los bits también tienen espectro.
- **Fórmulas:** DEP de cada código. Por ejemplo, la polar NRZ es ∝ sinc²(πfT_b), con su primer nulo en 1/T_b.
- **Experimento:** un patrón rítmico de batería se convierte en bits y se transmite como un tren de pulsos NRZ, RZ, bipolar o Manchester, con la tasa de bits dentro del rango audible. Se oye y se ve cómo cambia el espectro según el código.
- **Retos:**
  - *Predecir:* ¿qué código no tiene componente DC?
  - *Observar:* compara NRZ y Manchester con el mismo patrón. ¿Cuál suena más agudo?
  - *Explicar:* ¿por qué Manchester necesita el doble de ancho de banda?
- **Concepciones erróneas:** creer que el código de línea no cambia el espectro porque «son los mismos bits».
- **Verificación:** la DEP estimada coincide con la teórica de Lathi (sec. 6.2.1) para cada código; Manchester y bipolar tienen un nulo en DC.

---

## Pendientes

- [ ] Elegir la pieza musical del hilo conductor y decidir qué parte usa cada módulo.
- [ ] Ubicar en Lathi y Hsu ejercicios resueltos concretos para la verificación de cada módulo.
- [ ] Decidir si la señal propia del estudiante viaja por todos los módulos o solo por algunos.
- [ ] Revisar los retos con el equipo: Juan Camilo para la teoría y Andrew para la verificación.
