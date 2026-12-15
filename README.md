# SIS-CONCRET-REC · Front-end en React

Evidencia **GA7-220501096-AA4-EV03 – Componente front-end del proyecto formativo**
Aprendiz: Jesús Alberto Rojas Rangel · ADSO · Ficha 3336075

Interfaz web de SIS-CONCRET-REC construida con **React 19 + Vite**. Consume la API REST del proyecto
(repositorio `sis-concret-rec-api`, evidencia GA7-AA5-EV03) para gestionar probetas de concreto con vidrio
reciclado y sus ensayos de compresión.

![Panel principal](docs/capturas/04_panel.png)

## Funcionalidades (historias de usuario)
| HU | Pantalla | Qué hace |
|---|---|---|
| HU-01 | Login | Inicio de sesión con validación y token; cierre de sesión |
| HU-02 | Probetas | Registro con código QR armado automáticamente y área calculada en vivo |
| HU-03 | Probetas | Listado, búsqueda por código y filtro por % de vidrio |
| HU-05 | Probetas | Eliminación con confirmación |
| HU-06 | Ensayos | Registro de la fuerza máxima, cálculo de f = F/A y resultado Aprobado/Rechazado |
| HU-07 | Panel | Indicadores, gráfico de resistencia promedio vs. f'c y próximos ensayos |

## Componentes
```
src/
├── App.jsx                        Componente raíz: sesión y navegación entre páginas
├── main.jsx                       Monta la aplicación
├── index.css                      Estilos globales (variables CSS, diseño adaptable)
├── componentes/                   Componentes reutilizables
│   ├── Menu.jsx                   Menú lateral (botón “Menú” en celular)
│   ├── Campo.jsx                  Campo de formulario con etiqueta, ayuda y error
│   ├── Alerta.jsx                 Mensajes de éxito / error
│   ├── Indicador.jsx              Tarjeta de indicador
│   ├── EtiquetaEstado.jsx         Etiqueta de color por estado
│   └── GraficoResistencia.jsx     Gráfico de barras con línea de f'c
├── paginas/                       Una página por módulo
│   ├── Login.jsx · Panel.jsx · Probetas.jsx · Ensayos.jsx
├── servicios/api.js               Cliente HTTP (fetch), token y manejo de errores
└── utilidades/formato.js          Formato de fechas/números y cálculo del área
```
Hooks utilizados: `useState`, `useEffect`, `useCallback`. Eventos: `onSubmit`, `onChange`, `onClick`.

## Estándares de codificación
- Componentes en **PascalCase** (`GraficoResistencia.jsx`), funciones y variables en **camelCase** (`calcularArea`, `filtroVidrio`), constantes en **MAYÚSCULAS** (`URL_BASE`, `PORCENTAJES`).
- Un componente por archivo, props con nombres descriptivos (`alNavegar`, `alIngresar`).
- Comentarios JSDoc en cada componente y función.
- Accesibilidad: `label` en todos los campos, `aria-current`, `aria-label`, `role="alert"`.

## Cómo ejecutarlo
Requisitos: Node.js 20+ y la API PHP corriendo en `http://localhost:8000`.
```
npm install
npm run dev        # abre http://localhost:5173 (las peticiones a /api van a la API)
npm run build      # genera la versión de producción en dist/
```
Para cargar datos de ejemplo en la API: `bash docs/sembrar.sh` (usuario `jesus@unipamplona.edu.co` / `Concreto2026`).

## Pruebas
Se ejecutó una prueba integrada automatizada (Playwright) con la API real: **17 de 17 casos aprobados**
(login y validaciones, registro, duplicados, filtros, eliminación, ensayos, panel, cierre de sesión y vista móvil).

## Versionamiento
Proyecto creado con Git. Enlace del repositorio en `REPOSITORIO.txt`.
