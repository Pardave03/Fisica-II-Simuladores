# Simuladores Interactivos de Física II

Cuatro aplicaciones web independientes para explorar los temas de Física II con visualizaciones interactivas: campo y potencial eléctricos, capacitores y dieléctricos, circuitos de corriente continua y campo magnético.

Universidad Peruana Unión (UPeU) · Física II
Desarrollador original: Pedro Ricardo Alva Pardave · Repositorio: [Pardave03/Fisica-II-Simuladores](https://github.com/Pardave03/Fisica-II-Simuladores)

## Unidades

| Unidad | Tema | Carpeta | Estado |
| --- | --- | --- | --- |
| 1 | Electricidad, Campo Eléctrico y Potencial Eléctrico | `Unidad 1 - Electricidad y Campo Electrico/` | Implementada; revisión específica en Firefox pendiente |
| 2 | Capacitores y Dieléctricos | `Unidad 2 - Capacitores y Dielectricos/` | Implementada; verificación visual pendiente |
| 3 | Corriente Eléctrica y Ley de Ohm | `Unidad 3 - Corriente Electrica y Ley de Ohm/` | Implementada; 24 pruebas automáticas aprobadas |
| 4 | Fuerza y Campo Magnético | `Unidad 4 - Fuerza y Campo Magnetico/` | Implementada; 28 pruebas automáticas aprobadas |

Cada unidad es una aplicación independiente con su propio `package.json`, y su guía (`GUIA_DEL_PROYECTO.md`) detalla las verificaciones realizadas y las limitaciones del modelo.

## Tecnologías

- React 19 y Vite 8
- JavaScript y CSS
- SVG y Canvas 2D para las gráficas
- Three.js (solo en las unidades 1 y 4, para la vista 3D)
- Pruebas con el test runner de Node.js (`node --test`)

No usan backend, base de datos ni servicios externos durante la ejecución.

## Estructura del repositorio

```text
Fisica-II-Simuladores/
├── AGENTS.md
├── Unidad 1 - Electricidad y Campo Electrico/
│   ├── src/                 # main.jsx, physics.js, View2D.jsx, View3D.jsx, trajectory.js, contours.js, pruebas
│   ├── index.html
│   ├── package.json
│   └── GUIA_DEL_PROYECTO.md
├── Unidad 1 - Electricidad Campo Electrico y Potencial Electrico/
│   └── README.md            # Carpeta inicial que enlaza a la aplicación de la Unidad 1
├── Unidad 2 - Capacitores y Dielectricos/
│   ├── src/                 # main.jsx, physics.js, pruebas
│   └── ...
├── Unidad 3 - Corriente Electrica y Ley de Ohm/
│   ├── src/                 # main.jsx, physics.js, CircuitDiagram.jsx, pruebas
│   └── ...
└── Unidad 4 - Fuerza y Campo Magnetico/
    ├── src/                 # physics.js, magneticFields.js, trajectory.js, MagneticView2D.jsx, MagneticView3D.jsx, pruebas
    └── ...
```

## Requisitos

- Node.js compatible con Vite 8. El proyecto se comprobó con Node.js 22.22.1.
- npm
- Para la vista 3D (unidades 1 y 4): navegador con WebGL2 y aceleración gráfica.

## Instalación

```bash
git clone https://github.com/Pardave03/Fisica-II-Simuladores.git
cd Fisica-II-Simuladores
```

Cada unidad se instala por separado. No hay variables de entorno que configurar.

## Cómo ejecutar una unidad

Desde la carpeta de la unidad elegida:

```bash
cd "Unidad 1 - Electricidad y Campo Electrico"
npm install
npm run dev        # Servidor de desarrollo; abre la dirección que indique Vite
```

Otros comandos disponibles en cada unidad:

```bash
npm test           # Pruebas automáticas
npm run build      # Compilación de producción
npm run preview    # Sirve el build generado
```

Para detener el servidor de desarrollo, usa Ctrl+C.

## Funcionalidades por unidad

- **Unidad 1 – Electricidad y campo/potencial eléctrico:** hasta 10 cargas editables, cuatro ejemplos, cálculo de campo y potencial por superposición, vista 2D (Canvas) y 3D (Three.js), equipotenciales y trayectoria de una partícula con RK4.
- **Unidad 2 – Capacitores y dieléctricos:** simulador de capacitores con dieléctricos (ver `GUIA_DEL_PROYECTO.md` de la unidad para el alcance exacto; por completar en este README).
- **Unidad 3 – Corriente y Ley de Ohm:** selección de la incógnita de la Ley de Ohm, circuitos en serie, paralelo y mixtos (R1 en serie con un grupo paralelo), diagramas SVG, resultados por resistencia y sustituciones de fórmulas.
- **Unidad 4 – Fuerza y campo magnético:** dipolo magnético con líneas de campo, campo de conductor infinito, campo axial de una espira, fuerza de Lorentz con trayectorias RK4, ejemplos circulares, helicoidales y de campos cruzados, vista 3D y proyección XY.

## Autor

**Pardave03**

Desarrollador original indicado en el proyecto: Pedro Ricardo Alva Pardave.
