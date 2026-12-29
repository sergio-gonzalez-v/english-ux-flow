# English UX Flow · Prototipo MVP

Curso de inglés Audio-First para profesionales de UX con dislexia. HTML, CSS y JS sin compilación (D-07).

## Probar en local
El curso carga `src/data/modules.json` con `fetch`, así que necesita un servidor (abrir `index.html` con doble clic no funciona).

```bash
cd curso-ingles
python3 -m http.server 8000
```

Abre http://localhost:8000. Para probarlo en el celular, conéctalo a la misma red wifi y abre `http://<IP-de-tu-Mac>:8000` (la IP sale en Ajustes del Sistema → Red). El audio usa las voces en inglés del propio dispositivo.

## Estructura
| Ruta | Qué es |
|---|---|
| `index.html` | Entrada. Aplica fuente y tema guardados antes de pintar |
| `src/styles/tokens.css` | Tokens del sistema (3 niveles, 3 temas) |
| `src/styles/app.css` | Estilos de la app, solo con tokens |
| `src/data/modules.json` | 5 módulos, 15 tarjetas |
| `src/js/main.js` | Carga de datos y rutas por hash |
| `src/js/store.js` | Preferencias y progreso en `localStorage` |
| `src/js/speech.js` | Web Speech API (`en-US`, si no `en-GB`) |
| `src/js/ui.js` | Piezas compartidas: AccessibilityBar, chips, frase, guía fonética, botón Play |
| `src/js/views/` | Home, micro-lección (escuchar y practicar) y cierre |

## Publicar
- **GitHub Pages:** en el repositorio, *Settings → Pages → Build and deployment*: *Source* = "Deploy from a branch", rama `main`, carpeta `/ (root)`. El sitio queda en `https://<usuario>.github.io/english-ux-flow/`. `.nojekyll` evita que Pages procese los archivos.
- **Vercel:** importa el repositorio, *Framework Preset*: Other, sin comando de build.

El repositorio solo contiene la app. Las fuentes de trabajo (`00-fuentes/`, `10-discovery/`, `20-decisiones/`, `30-estado/`) quedan fuera por `.gitignore`.
