# Guía del proyecto — Unidad IV: Fuerza y campo magnético

## 1. Información general

- **Proyecto:** Simuladores Interactivos de Física II.
- **Universidad:** Universidad Peruana Unión (UPeU).
- **Curso:** Física II.
- **Estudiante:** Pedro Ricardo Alva Pardave.
- **GitHub:** https://github.com/kakatsumi.
- **Repositorio público:** https://github.com/kakatsumi/Fisica-II-Simuladores.
- **Ubicación:** `/home/ricardo/Documentos/Universidad/FÍSICA II/Unidad 4 - Fuerza y Campo Magnetico/`.
- **Tecnologías:** React, React DOM, Vite, JavaScript, CSS, SVG y Three.js.
- **Fecha de validación:** 3 de noviembre de 2026.

Aplicación local independiente, sin backend, base de datos, inicio de sesión ni almacenamiento de simulaciones. Los cálculos y visualizaciones funcionan sin Internet después de instalar las dependencias. El enlace a GitHub es opcional y no interviene en el funcionamiento físico. Esta entrega no genera documentos PDF, Word ni archivos multimedia.

## 2. Objetivos

**General:** relacionar el campo de imanes y corrientes con la fuerza de Lorentz y el movimiento de una partícula mediante ecuaciones, representaciones gráficas y cálculos verificables.

**Específicos:** evaluar un dipolo fuera de una región excluida; aplicar la regla de la mano derecha a un conductor; calcular el campo axial de una espira; separar fuerzas eléctrica y magnética; integrar una trayectoria real; contrastar casos circulares, helicoidales, acelerados y de cancelación; reconocer los dominios y límites numéricos de los modelos.

## 3. Funcionalidades implementadas

### A. Campo magnético de imanes

Imán de barra esquemático centrado en el origen, con S azul y N rojo. Momento dipolar configurable entre 0 y 100 A·m² y orientación entre −360° y 360° en el plano XY. El momento apunta de S a N. El punto P puede modificarse por X e Y o mediante clic en el diagrama. Se muestran componentes Bx, By, Bz, magnitud, fórmula y sustitución.

Las líneas se calculan integrando la dirección del campo del dipolo. Se pueden ocultar líneas y vectores. Se excluye r≤0.25 m, incluyendo el centro, porque el modelo ideal no representa el interior del imán. Un mensaje informa de la exclusión si P cae en esa región. La visualización del imán es 2D; no se implementó la vista 3D opcional de este módulo.

### B. Campo de corrientes

Selector entre conductor infinito sobre Z y espira circular en XY. La corriente admite valores entre −100 y 100 A y un botón invierte su signo. Para el conductor, el punto se configura mediante distancia perpendicular y ángulo, o mediante clic. Las líneas son circunferencias del campo y sus flechas invierten sentido con la corriente.

Para la espira se editan radio y coordenada axial z. El resultado es exclusivamente Bz sobre su eje. La espira se dibuja en perspectiva esquemática; no se aplica la fórmula axial fuera del eje ni se calculan allí líneas de campo. Las flechas dibujadas sobre Z muestran el sentido axial y pueden ocultarse con el control de líneas.

### C. Fuerza de Lorentz y movimiento

Se editan q, m, posición y velocidad iniciales, E y B uniformes y duración. Se muestran fuerzas eléctrica, magnética y total y aceleración, con sus tres componentes y magnitudes. La fuerza se actualiza con la velocidad actual, no permanece fija durante el movimiento.

La trayectoria se calcula con RK4 y control del paso. Hay controles de iniciar/continuar, pausar y reiniciar; tiempo físico transcurrido; posición, velocidad y rapidez; vista 3D con cámara orbital y proyección XY. Ejemplos: circular, helicoidal, eléctrico uniforme, campos cruzados sin cancelación y selector de velocidades.

El radio de referencia se muestra con E=0, B≠0 y q≠0. El selector exige campos cruzados no nulos, v perpendicular a B y cancelación de E+v×B: no basta con igualar magnitudes.

## 4. Estructura del proyecto

```text
Unidad 4 - Fuerza y Campo Magnetico/
├── index.html
├── package.json
├── package-lock.json
├── README.md
├── GUIA_DEL_PROYECTO.md
└── src/
    ├── main.jsx
    ├── style.css
    ├── physics.js
    ├── magneticFields.js
    ├── trajectory.js
    ├── MagneticView2D.jsx
    ├── MagneticView3D.jsx
    └── physics.test.js
```

| Archivo | Función |
| --- | --- |
| `index.html` | Documento inicial en español y raíz de React. |
| `package.json` | Dependencias y comandos del proyecto. |
| `package-lock.json` | Versiones resueltas para reproducir la instalación. |
| `main.jsx` | Módulos, estado, controles, resultados y ciclo de simulación. |
| `style.css` | Diseño violeta y adaptación de la interfaz. |
| `physics.js` | Operaciones vectoriales, formato y fuerza de Lorentz. |
| `magneticFields.js` | Dipolo, conductor, espira y líneas del dipolo. |
| `trajectory.js` | Ejemplos, validación, paso RK4 y control de precisión. |
| `MagneticView2D.jsx` | Gráficos SVG de campos y proyección de trayectoria. |
| `MagneticView3D.jsx` | Escena Three.js y cámara OrbitControls. |
| `physics.test.js` | Veintiocho pruebas automatizadas de física y validación. |

Se utiliza el Git existente de la raíz general. El `.gitignore` general excluye `node_modules/`, `dist/`, caché, archivos de entorno y temporales. La aplicación no importa código de las unidades anteriores.

## 5. Instalación y ejecución en Ubuntu

Abre una terminal con **Ctrl+Alt+T**. El entorno comprobado tiene Node.js 22.22.1 y npm 9.2.0; la compilación de esta entrega utiliza Vite 8.3.5.

```bash
cd "/home/ricardo/Documentos/Universidad/FÍSICA II/Unidad 4 - Fuerza y Campo Magnetico"
npm install
npm run dev
```

La instalación inicial necesita Internet y solo instala dependencias locales. Abre Firefox y escribe la dirección `Local` que indique Vite, normalmente `http://localhost:5173/`. Si ese puerto está ocupado se elige otro: durante esta comprobación se utilizó `http://127.0.0.1:5174/`. Mantén la terminal abierta y pulsa **Ctrl+C** para detener el servidor. No abras `index.html` directamente desde el explorador de archivos.

```bash
npm test
npm run build
npm run preview
```

Los comandos ejecutan pruebas, generan la versión de producción en `dist/` y permiten revisarla localmente, respectivamente. Abre la dirección indicada por `preview`; también se detiene con Ctrl+C. No publican una página web en Internet. Para la vista 3D se requiere WebGL2 y aceleración gráfica; si no está disponible se muestra un aviso y puede utilizarse la proyección XY.

## 6. Manual de usuario completo

### Orientación general

La cabecera identifica la unidad y el laboratorio. Selecciona **Imanes**, **Corrientes** o **Fuerza de Lorentz**. El panel de parámetros está a la izquierda en laptop y arriba en móvil. Los valores numéricos se actualizan inmediatamente al editar entradas válidas.

Todos los campos usan unidades SI: m, s, kg, C, A, T, N/C y A·m². La orientación se ingresa en grados. Los resultados usan hasta seis cifras significativas; valores menores que 0.001 o al menos 100 000 en magnitud utilizan notación científica. Por ejemplo, `2.00000 × 10^-7 T` equivale a 0.0000002 T. Se calcula internamente antes de redondear.

### Usar Imanes

1. Selecciona **Imanes**. Inicialmente |m|=1 A·m², orientación 0° y P=(1,0,0) m.
2. Modifica el momento para cambiar la intensidad del campo. La dirección de las líneas no cambia al multiplicar un momento positivo por un factor; sí cambia su magnitud.
3. Cambia el ángulo: 0° apunta en +X, 90° en +Y y 180° en −X. Los polos giran con ese momento.
4. Escribe X e Y de P entre −3 y 3 m, con z=0, o pulsa sobre el área cuadriculada del SVG.
5. Activa u oculta líneas y vectores. Las flechas indican dirección, no una escala lineal de magnitud.
6. Lee Bx, By, Bz y |B| y la sustitución del modelo dipolar.

Si P está a 0.25 m o menos del centro, aparece un error explicativo y no se muestra un campo numérico inventado. El dibujo continúa mostrando el campo de los puntos exteriores válidos. La barra está dentro de la región excluida y es una representación esquemática.

### Usar el conductor

1. Selecciona **Corrientes** y el modelo **Conductor rectilíneo largo**.
2. Introduce I con signo. I>0 sale del plano XY hacia +Z, representado por un punto ⊙; I<0 entra hacia −Z, representado por una cruz ⊗.
3. Edita r entre 0 y 3 m y el ángulo de P entre −360° y 360°. Son coordenadas polares: x=r cosφ, y=r sinφ y z=0. También puedes elegir P mediante clic en el plano.
4. Pulsa **Invertir sentido de I**: cambia el signo, el vector B y las flechas. Visto desde +Z, I positiva produce campo antihorario.
5. Consulta posición cartesiana, componentes, magnitud y fórmula.

Con I≠0 se excluye r≤10⁻⁹ m como protección numérica del eje singular. Con I=0, el campo es cero incluso en el eje y no se realiza una división por r.

### Usar la espira

1. En **Corrientes**, selecciona **Espira circular · eje Z**.
2. Introduce I entre ±100 A y radio R mayor que cero y como máximo 2 m.
3. Modifica z entre −3 y 3 m. P=(0,0,z) está siempre en el eje de la espira.
4. Lee Bz, |B| y su sentido. I>0 es antihoraria vista desde +Z y produce Bz positivo sobre el eje, tanto para z positivo como negativo.

El dibujo ovalado es una perspectiva esquemática de una espira circular. Las flechas se calculan en el eje; no representan un cálculo fuera de él. Un nivel de corriente cero elimina el campo.

### Configurar Lorentz

Selecciona **Fuerza de Lorentz**. Introduce los parámetros o elige un ejemplo físico. Los campos E y B son uniformes en todo el dominio. No se utiliza el campo no uniforme de los módulos de imán o corriente para mover esta partícula: son modelos separados.

| Parámetro | Rango |
| --- | --- |
| Carga | −10 a 10 C, admite cero. |
| Masa | 10⁻³² a 100 kg, siempre positiva. |
| Posición inicial por eje | −5 a 5 m. |
| Velocidad inicial por eje | −100 a 100 m/s. |
| Campo E por componente | −100 a 100 N/C. |
| Campo B por componente | −10 a 10 T. |
| Tiempo total | Mayor que cero y como máximo 20 s. |

Los ejemplos utilizan valores de demostración para ver el movimiento en metros y segundos, no parámetros específicos de un electrón o protón. Configuraciones de frecuencia muy elevada pueden ser válidas para la fuerza instantánea y quedar fuera de la resolución temporal admitida para animar la trayectoria.

### Ejecutar y leer la trayectoria

- **Iniciar / continuar:** empieza desde el estado inicial o reanuda después de pausar. Si la trayectoria terminó o fue detenida por un límite, inicia una nueva.
- **Pausar:** conserva tiempo, posición, velocidad y recorrido.
- **Reiniciar:** borra el recorrido y vuelve a los parámetros iniciales actuales, sin recargar la página.
- Editar cualquier parámetro de la partícula o elegir un ejemplo detiene y reinicia la trayectoria.
- Cambiar de módulo mientras se ejecuta la partícula la pausa; al regresar se conserva su estado.

La línea ocre representa el recorrido calculado. Se muestran tiempo físico, pasos, posición, velocidad y rapidez actuales. La fuerza y aceleración del panel inferior utilizan la velocidad actual en la ecuación de Lorentz. El tiempo de la animación no equivale necesariamente al tiempo físico.

### Vistas de la trayectoria

En **3D**, arrastra con el botón izquierdo para girar; usa la rueda para acercar/alejar y el botón derecho para desplazar. Ejes: X rojo, Y verde, Z azul. La flecha ocre parte de la partícula e indica velocidad; E rosa y B violeta se dibujan desde el origen para indicar la dirección de los campos uniformes. No se dibujan flechas de longitud proporcional a sus magnitudes. Una flecha nula se oculta.

**Restablecer cámara** recupera la posición inicial de observación sin borrar la simulación. Elegir un ejemplo también restablece la cámara. La vista **Proyección XY** conserva las coordenadas X e Y de la trayectoria; el movimiento en Z debe consultarse en el resultado numérico o la vista 3D. Su rejilla cubre ±3 m y puede dejar fuera una proyección más extensa; la vista 3D permite alejarse y desplazar la cámara.

### Ejemplos disponibles

| Ejemplo | Configuración principal | Comportamiento |
| --- | --- | --- |
| Circular | q=m=1, r₀=(0,1,0), v₀=(1,0,0), E=0, B=(0,0,1), duración 2π s. | Círculo de radio 1 m; gira inicialmente hacia −Y. |
| Helicoidal | Como el circular con vz=0.3 m/s y duración 12 s. | Giro transversal y avance uniforme en Z. |
| Eléctrico | r₀=0, v₀=0, E=(0.5,0,0), B=0, q=m=1, duración 4 s. | Aceleración 0.5 m/s² en X. |
| Cruzados sin cancelación | r₀=0, v₀=(1,0,0), E=(0,0.5,0), B=(0,0,1), q=m=1, duración 10 s. | Fuerzas que no se anulan; movimiento curvado y deriva. |
| Selector | r₀=0, v₀=(1,0,0), E=(0,1,0), B=(0,0,1), q=m=1, duración 5 s. | F_E y F_B opuestas e iguales; trayectoria recta. |

El aviso de selector verificado exige E+v×B≈0, E⊥B y v⊥B con campos y carga no nulos. Si inviertes vx a −1 en el ejemplo selector, la fuerza total pasa a +2 N en Y y deja de aparecer la verificación. Existe una tolerancia numérica, no una afirmación de igualdad exacta para cualquier valor redondeado.

### Restablecer y resolver errores

**Restablecer módulo** recupera los valores predeterminados del módulo visible. En corrientes también vuelve al conductor. En Lorentz vuelve al ejemplo circular y borra su recorrido. Los demás módulos conservan sus datos; recargar la página recupera todos los valores iniciales.

| Aviso | Acción |
| --- | --- |
| Región excluida del dipolo | Aleja P a r>0.25 m. |
| Punto sobre el conductor | Usa r>10⁻⁹ m si I≠0. |
| Radio inválido | Introduce 0<R≤2 m. |
| Masa inválida | Introduce un valor positivo dentro del rango. |
| Campo vacío o no finito | Completa los valores; se admite notación `1e-6`. |
| Paso menor que 10⁻⁹ s | Aumenta masa o reduce carga/campos; no se sustituye la trayectoria por una inventada. |
| Salida del dominio o límite de pasos | Reduce tiempo, velocidad o campos y reinicia. |
| 3D no disponible | Activa WebGL2/aceleración gráfica o consulta la proyección XY. |
| Puerto ocupado | Abre la nueva dirección impresa por Vite. |

## 7. Fundamentos físicos

El dipolo aproxima el campo exterior de un imán localizado. No representa polos magnéticos aislados ni describe el interior real de una barra; sus líneas exteriores se orientan de N a S. La exclusión evita usar su singularidad central.

Un conductor rectilíneo infinito posee simetría cilíndrica: |B| depende solo de la distancia perpendicular y su dirección es azimutal. En una espira circular la simetría sobre su eje cancela componentes transversales, dejando únicamente Bz. Fuera del eje la expresión axial no es válida.

La fuerza eléctrica puede cambiar la energía cinética. La fuerza magnética q(v×B) es perpendicular a v: por sí sola no cambia la rapidez, aunque cambia la dirección. Velocidad perpendicular a B produce giro; una componente paralela añade movimiento helicoidal. En campos cruzados puede existir cancelación, pero depende de los vectores completos.

## 8. Fórmulas, variables y unidades

```text
μ₀ = 4π × 10⁻⁷ N/A²
r = |r|; r̂ = r/r
B_dipolo = μ₀/(4πr³) [3(m·r̂)r̂ − m]
|B_conductor| = μ₀|I|/(2πρ)
B_conductor = μ₀I/(2πρ²) (−y, x, 0), ρ=√(x²+y²)
Bz_espira = μ₀ I R²/[2(R²+z²)^(3/2)]
v×B = (vyBz−vzBy, vzBx−vxBz, vxBy−vyBx)
F_E = qE; F_B = q(v×B); F = F_E+F_B; a=F/m
dr/dt = v; dv/dt = (q/m)(E+v×B)
|u| = √(ux²+uy²+uz²)
v∥ = (v·B)/|B|; v⊥ = |v×B|/|B|
r_Larmor = m v⊥/(|q| |B|), si E=0, q≠0 y B≠0
|v| = |E|/|B|, como condición de selector solo para orientación verificada
```

| Símbolo | Significado | Unidad |
| --- | --- | --- |
| B | Campo magnético | T |
| m en la fórmula dipolar | Momento dipolar magnético vectorial | A·m² |
| m en movimiento | Masa escalar de la partícula | kg |
| r, ρ, R, z | Posiciones y distancias | m |
| I | Corriente con signo | A |
| q | Carga eléctrica con signo | C |
| E | Campo eléctrico | N/C |
| v, v∥, v⊥ | Velocidad y componentes de referencia | m/s |
| F, F_E, F_B | Fuerzas | N |
| a | Aceleración | m/s² |
| t | Tiempo físico | s |

Se utiliza el valor de μ₀ solicitado por el proyecto. El punto de evaluación del dipolo se mide desde su centro, situado en el origen. El conductor está sobre Z y la espira en XY. El radio de Larmor no se usa para dibujar una curva prefabricada: solo contrasta la trayectoria integrada.

## 9. Arquitectura del software

React mantiene el módulo seleccionado, configuraciones independientes y estado de simulación. Los campos conservan su texto para permitir vaciar y corregir entradas. Se convierten a números solo después de validar. Los resultados utilizan funciones físicas separadas de los componentes visuales.

`MagneticView2D` genera SVG según el modelo: líneas del dipolo, circunferencias del conductor, esquema axial de espira o proyección de puntos calculados. El punto elegido en el SVG se transforma a coordenadas físicas; el dibujo no determina los valores del campo.

Three.js se carga bajo demanda. La escena mantiene geometría y objetos persistentes: se actualiza el búfer de trayectoria, la esfera de partícula y las flechas, evitando reconstruirlos por fotograma. La cámara se restablece sin recrear el contexto WebGL. Al desmontar se liberan controles, geometrías, materiales y renderizador.

El avance físico se organiza mediante `requestAnimationFrame`, con un máximo de 16 avances y un presupuesto de cálculo de 10 ms por fotograma, además del tiempo de representación. No depende de la frecuencia de pantalla para elegir el paso físico. No existen servicios externos necesarios durante la ejecución.

## 10. Algoritmos utilizados

### Campos

Dipolo: validar vectores → calcular r y rechazar región excluida → normalizar r → calcular m·r̂ → aplicar la expresión vectorial → verificar resultados finitos.

Conductor: validar I y punto → si I=0 devolver campo nulo sin dividir → calcular ρ → rechazar eje numérico → evaluar componentes azimutales con signo de I.

Espira: validar I, R y z → exigir R>0 → aplicar únicamente la expresión axial → devolver (0,0,Bz) y su magnitud. La interfaz limita R a 2 m y |z| a 3 m.

### Líneas de campo del dipolo

Se utilizan 16 semillas a 0.28 m del centro. Desde cada semilla se integra la dirección normalizada B/|B| en ambos sentidos mediante el método de punto medio, con paso espacial de 0.025 m. Se invierte el recorrido hacia atrás para unirlo al recorrido hacia delante con orientación física coherente. Se detiene por región excluida, campo nulo, dominio ±3 m o 700 pasos por sentido. Las flechas se obtienen del campo evaluado, no de una forma decorativa.

Las circunferencias del conductor proceden de su simetría exacta y las flechas son tangentes con el signo de I. Las flechas de la espira se limitan al eje.

### Lorentz y selector

Validar carga, masa y tres vectores → calcular producto cruz → F_E=qE → F_B=q(v×B) → sumar F → dividir por masa positiva → verificar resultados finitos. La dirección y magnitud de los campos no se sustituyen por valores ficticios si hay error.

El selector comprueba E⊥B y v⊥B con tolerancia relativa 10⁻¹⁰, y |E+v×B|≤10⁻⁹ max(|E|,|v×B|). Requiere campos, velocidad y carga no nulos. La velocidad de referencia E/B aparece como cancelación verificada solo cuando se cumplen esas comprobaciones.

### Integración

```text
estado = [x,y,z,vx,vy,vz]
derivada = [vx,vy,vz,ax,ay,az]
k1 = derivada(estado)
k2 = derivada(estado + dt*k1/2)
k3 = derivada(estado + dt*k2/2)
k4 = derivada(estado + dt*k3)
siguiente = estado + dt*(k1+2*k2+2*k3+k4)/6
```

El paso inicial es min(0.01 s, tiempo restante, 0.025/ω), con ω=|q||B|/m cuando es no nula. Se compara un paso completo con dos medios pasos. Si max(|s_medio−s_completo|/(1+|s_medio|))>10⁻⁸ o el desplazamiento supera 0.05 m, se divide dt entre dos y se vuelve a intentar. Se acepta el resultado de los dos medios pasos.

Hasta 18 intentos por avance; paso mínimo 10⁻⁹ s; 20 000 pasos como máximo; posiciones finales dentro de ±20 m por eje; rapidez no superior a 10⁵ m/s. Una salida del dominio produce mensaje de parada. No se suavizan las ecuaciones para forzar una animación. El final temporal admite diferencia residual ≤10⁻¹² s.

## 11. Pruebas y validación

### Automatizadas

Se ejecutaron `npm test` y `node src/physics.test.js`: **28 casos aprobados, cero fallidos**. El comando directo permite ver cada caso en este entorno, donde el ejecutor de `npm test` resume el archivo como una unidad.

| Prueba | Entradas | Esperado | Obtenido | Estado |
| --- | --- | --- | --- | --- |
| 01 · Dipolo axial | m=(1,0,0), P=(1,0,0) | B=(2×10⁻⁷,0,0) T | Coincide | Aprobada |
| 02 · Dipolo ecuatorial | m=(1,0,0), P=(0,1,0) | B=(−10⁻⁷,0,0) T | Coincide | Aprobada |
| 03 · Exclusión | P=0, r=0.1 y r=0.25 m | Error | Error en los tres casos | Aprobada |
| 04 · Conductor | I=5 A, P=(1,0,0) | B=(0,10⁻⁶,0) T | Coincide | Aprobada |
| 05 · Inversión | I=−5 A, mismo punto | By=−10⁻⁶ T | Coincide | Aprobada |
| 06 · Espira central | I=5 A, R=0.5 m, z=0 | Bz=μ₀×5 | 6.283185…×10⁻⁶ T | Aprobada |
| 07 · Espira axial | I=5 A, R=z=0.5 m | Bz=μ₀I/(2^(5/2)R) | 2.221441…×10⁻⁶ T | Aprobada |
| 08 · Producto cruz | x×y y x×z | +z y −y | Coincide | Aprobada |
| 09 · Perpendicularidad | q=2, v=(3,−1,2), B=(1,2,3) | F_B·v=0 | Cero dentro de tolerancia | Aprobada |
| 10 · Paralelos | v=(0,0,3), B=(0,0,2) | F_B=0 | Coincide | Aprobada |
| 11 · Eléctrica | q=−2, E=(1,2,3) | F_E=(−2,−4,−6) N | Coincide | Aprobada |
| 12 · Lorentz | q=2, m=4, E=(1,2,0), v=x, B=z | F=(2,2,0) N; a=(0.5,0.5,0) | Coincide | Aprobada |
| 13 · Circular | Ejemplo circular, t=π/2 | r=(1,0,0), v=(0,−1,0) | Coincide dentro de tolerancia | Aprobada |
| 14 · Hélice | Ejemplo helicoidal, t=2π | r=(0,1,0.6π), vz=0.3 | Coincide dentro de tolerancia | Aprobada |
| 15 · Eléctrico | Ejemplo eléctrico, t=4 s | x=4 m y vx=2 m/s | Coincide | Aprobada |
| 16 · Cancelación | E=y, B=z, v=x, q=m=1, t=2 | F=0, posición (2,0,0) | Coincide; selector verificado | Aprobada |
| 17 · Signo de carga | q=±1, circular, t=0.2 | q positiva baja de y=1; negativa sube | Ambas desigualdades y velocidades opuestas | Aprobada |
| 18 · Masa | 0 y −1 kg | Error | Rechazo en fuerza y configuración | Aprobada |
| 19 · Entradas | Vacío, NaN, infinito, texto, null, false, datos incompletos y R=0 | Error | Rechazo en los casos probados | Aprobada |
| 20 · Estabilidad | Circular durante 20 s | Rapidez 1, x=sin20, y=cos20 | Coincide dentro de tolerancia | Aprobada |
| 21 · Orientación incorrecta | E=y, B=z, v=−x | F=(0,2,0); no selector | Coincide | Aprobada |
| 22 · Eje del conductor | P=(0,0,5), I=1; P=0, I=0 | Error; campo nulo | Coincide | Aprobada |
| 23 · Neutra | q=0, t=1, r₀=(0,1,0), v=x | Posición (1,1,0), v=x | Coincide | Aprobada |
| 24 · Paradas | Masa 10⁻³²; salida desde x=20 con vx=100 | Paso insuficiente; salida del dominio | Ambos mensajes de parada | Aprobada |
| 25 · Líneas | Dipolo m=(1,0,0) | Tangentes alineadas con B, coseno>0.99 | Más de 20 segmentos comprobados cumplen | Aprobada |
| 26 · Larmor | q=m=1, B=z, v=(1,0,0.3), E=0 | Radio 1 m, v∥=0.3, v⊥=1 | Coincide | Aprobada |
| 27 · Simetría de espira | z=±1; I=±5, R=0.5 | Simetría en z y cambio de signo con I | Coincide | Aprobada |
| 28 · Formato/rangos | NaN, infinito, tiempo/campos/velocidad/carga fuera de rango | Guion y mensajes de error | Coincide | Aprobada |

Las comparaciones generales admiten tol×max(10⁻⁶,|esperado|), con tol=10⁻⁹ salvo indicación. Para un cuarto de giro se usa tol=10⁻⁴, que admite 10⁻⁴ en componentes de orden uno y 10⁻¹⁰ cerca de cero. Para la hélice se usa 10⁻³ y para la prueba de 20 s 10⁻⁷. Estas tolerancias consideran acumulación de error y componentes analíticamente nulas, conservando exigencias inferiores a la resolución visual de la escena.

Una medición adicional a 20 s y 2000 pasos obtuvo x=0.9129452506845863, y=0.40808206190861135, error absoluto en X≈4.30×10⁻¹¹ m, en Y≈9.52×10⁻¹¹ m y error en rapidez≈4.37×10⁻¹³ m/s. Corresponde a ese caso de referencia y no garantiza ese error en cualquier configuración. La conservación de rapidez comprueba que el campo magnético no introduce energía apreciable en esa integración.

### Comprobaciones técnicas e interacción

`npm run build` terminó correctamente con Vite 8.3.5. Three.js se carga en un módulo diferido de alrededor de 508 kB minificado, por lo que Vite emite un aviso de tamaño; no impide la compilación. `npm run dev` inició correctamente y la aplicación se abrió en el navegador integrado de Codex.

Se comprobaron: cambio del momento de 1 a 2 A·m² y duplicación del campo axial; rechazo del centro del dipolo; conductor de ±5 A y cambio de By entre ±10⁻⁶ T; singularidad del conductor; caso I=0 en el eje sin división; espira central y z=0.5 m; carga de la vista 3D; cambio a proyección XY; inicio, pausa y reinicio; selector verificado y orientación incorrecta; masa cero con error; y finalización circular/helicoidal a 0.5 s. La interfaz mostró:

- Circular: posición (0.479426,0.877583,0) m y velocidad (0.877583,−0.479426,0) m/s.
- Helicoidal: posición (0.479426,0.877583,0.15) m y vz=0.3 m/s.
- Pausa: se conservó el estado a t=0.16 s; reiniciar devolvió t=0, posición y velocidad iniciales.

Se enviaron acciones de giro y zoom de cámara con la simulación pausada y no se registraron errores de consola. Se comprobó la distribución en laptop (1366×900) y móvil (390×844), sin desbordamiento horizontal de la página en los estados medidos. Los SVG conservan desplazamiento interno para no comprimir sus etiquetas.

La automatización del navegador tuvo tiempos de espera en algunas acciones; se confirmaron sus estados mediante lecturas posteriores y se utilizaron controles nativos cuando fue necesario. Se optimizó el renderizado y el restablecimiento de cámara para mantener objetos persistentes y no recrear el contexto WebGL al cambiar ejemplos.

**Pendientes de verificación:** revisión específica en Firefox/Ubuntu del equipo de entrega y revisión visual detallada por el usuario. No se generaron ni se atribuyen capturas de pantalla, videos o pruebas visuales por imágenes. Estas comprobaciones de interacción se distinguen de las 28 pruebas automatizadas.

## 12. Ejemplos prácticos verificables

### Dipolo

m=(1,0,0) A·m² y P=(1,0,0) m: r=1, r̂=x y m·r̂=1. B=10⁻⁷[3x−x]=(2×10⁻⁷,0,0) T. En P=(0,1,0), el producto escalar es cero y B=(−10⁻⁷,0,0) T.

### Conductor

I=5 A y r=1 m: |B|=(4π×10⁻⁷×5)/(2π×1)=10⁻⁶ T. En el punto (1,0,0), el vector apunta en +Y. Con I=−5 A apunta en −Y.

### Espira

I=5 A, R=0.5 m: en el centro Bz=μ₀I/(2R)=6.283185307×10⁻⁶ T. En z=0.5 m, Bz≈2.221441469×10⁻⁶ T. Bx=By=0 porque la evaluación es axial.

### Circular y hélice

Con q=m=1, B=z, E=0, r₀=(0,1,0) y v₀=x: r_Larmor=1 m y solución r(t)=(sin t, cos t, 0). A t=π/2 llega a (1,0,0). Agregar vz=0.3 produce r(t)=(sin t,cos t,0.3t), una hélice. El código obtiene los puntos por integración, no dibuja estas expresiones como animación.

### Eléctrico y selector

Con q=m=1, E=(0.5,0,0), B=0, posición y velocidad iniciales cero: a=0.5 m/s², x(t)=0.25t² y vx(t)=0.5t. A los 4 s: x=4 m y vx=2 m/s.

Para E=(0,1,0), B=(0,0,1), v=(1,0,0): v×B=(0,−1,0), F_E=(0,1,0) N y F_B=(0,−1,0) N. La fuerza total se anula. Invertir v conserva su magnitud E/B=1 pero hace que las fuerzas se sumen: F=(0,2,0) N.

## 13. Limitaciones

- Dipolo ideal exterior, imán esquemático y región excluida elegida para evitar el uso del modelo interior. No se modelan materiales ferromagnéticos, histéresis ni distribución real de magnetización.
- Imán solo en 2D y momento restringido a XY. La vista 3D opcional del imán no se implementó; la trayectoria sí dispone de 3D real.
- Conductor ideal infinito; no hay extremos ni radio físico del alambre. El umbral de 10⁻⁹ m es una exclusión numérica.
- Espira ideal con evaluación únicamente axial; no hay campo completo fuera del eje ni integración general de Biot–Savart.
- Lorentz con campos uniformes independientes de los otros módulos. Partícula de prueba clásica, sin reacción sobre campos, radiación, relatividad, rozamiento ni colisiones.
- Rango espacial y temporal acotado, paso mínimo y límite de pasos; una configuración extrema puede detenerse antes del tiempo solicitado. Esto se comunica como parada, no como solución completa.
- Las longitudes de flechas y densidad de líneas priorizan legibilidad y no expresan una escala proporcional de magnitudes.
- Proyección XY con dominio gráfico ±3 m; trayectorias fuera de ese marco deben consultarse numéricamente o con cámara 3D.
- WebGL2 y aceleración gráfica necesarios para 3D; rendimiento dependiente del equipo. Se usa resolución de píxel 1 y geometría persistente para reducir carga.
- No se guardan configuraciones al recargar ni se exportan datos. No se identificaron errores físicos en las pruebas realizadas; queda pendiente verificar específicamente Firefox.

## 14. Guion textual para video de cinco a diez minutos

Propuesta de aproximadamente ocho minutos; no se genera video:

1. **0:00–0:45:** presentar UPeU, curso, estudiante y tres módulos.
2. **0:45–2:15:** dipolo con m=1 y P=(1,0); mostrar 2×10⁻⁷ T, duplicar momento y girar orientación. Explicar exclusión central.
3. **2:15–3:30:** conductor de 5 A a 1 m; invertir corriente y explicar regla de mano derecha.
4. **3:30–4:15:** espira de radio 0.5 m y corriente 5 A; comparar centro y z=0.5 m, aclarando dominio axial.
5. **4:15–5:45:** ejemplo circular en 3D, fuerza perpendicular, radio de 1 m y cambio de signo de carga. Pausar y reiniciar.
6. **5:45–6:45:** ejemplo helicoidal y eléctrico; señalar componente paralela y aceleración.
7. **6:45–7:30:** selector; invertir vx para demostrar que las magnitudes no bastan.
8. **7:30–8:00:** mencionar 28 pruebas, límites del modelo y acceso al repositorio.

## 15. Guía para presentación

Propuesta de ocho diapositivas o temas, sin generar archivos de presentación:

1. Portada: universidad, curso, estudiante y Unidad IV.
2. Objetivos y organización en tres módulos.
3. Dipolo ideal, ecuación y región excluida.
4. Conductor y espira: fórmulas, simetrías y regla de mano derecha.
5. Lorentz: producto cruz y separación de fuerzas.
6. Movimiento circular, helicoidal, eléctrico y selector.
7. Arquitectura, RK4, tolerancias y pruebas realmente ejecutadas.
8. Limitaciones, conclusiones y enlace al repositorio.

## 16. Información de GitHub

Repositorio existente: https://github.com/kakatsumi/Fisica-II-Simuladores.

Carpeta exacta: `Unidad 4 - Fuerza y Campo Magnetico/`. La guía está en `Unidad 4 - Fuerza y Campo Magnetico/GUIA_DEL_PROYECTO.md`. Se utiliza un único repositorio y se conserva su visibilidad pública. La entrega solo añade o actualiza la Unidad IV y el README principal; no incorpora documentos locales no versionados de otras unidades.

Para descargar, usa **Code → Download ZIP** y extrae el archivo o ejecuta:

```bash
git clone https://github.com/kakatsumi/Fisica-II-Simuladores.git
cd "Fisica-II-Simuladores/Unidad 4 - Fuerza y Campo Magnetico"
npm install
npm run dev
```

Para reproducir la aplicación conserva `src/`, `index.html`, `package.json` y `package-lock.json`. No se suben `node_modules/`, `dist/`, caché, archivos de entorno ni credenciales; se reconstruyen las dependencias y la compilación con los comandos indicados. La publicación de código en GitHub no equivale a alojar la aplicación como página web pública.
