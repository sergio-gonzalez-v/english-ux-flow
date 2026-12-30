# English UX Flow

**Habla inglés en tu trabajo. Primero escuchas, después lees.**

English UX Flow es un curso de inglés para profesionales hispanohablantes con dislexia. Enseña frases cortas y reales para reuniones, entrevistas y el día a día de cada rol.

**[Abrir el curso](https://sergio-gonzalez-v.github.io/english-ux-flow/)**

## Por qué existe

En inglés, una misma letra puede sonar de muchas formas. Para una persona con dislexia, aprender con textos largos y reglas abstractas cansa y frena.

Este curso cambia el orden: el sonido va primero y el texto acompaña.

## Cómo funciona

1. **Escucha** la frase, a tu velocidad.
2. **Identifica** cómo suena y qué significa.
3. **Practica** con dos opciones, sin escribir.
4. **Domina** tus tres frases al cerrar el módulo.

## Qué incluye

- **12 perfiles profesionales** de producto, diseño, tecnología, agilidad y marketing.
- **14 módulos por ruta:** 8 comunes y 6 de tu especialidad, de unos 4 minutos cada uno.
- **240 frases de trabajo**, con audio, guía de cómo suena y traducción.
- **Tres niveles de apoyo**, según un test breve de comodidad de lectura. No es un diagnóstico médico.
- **Progreso guardado en tu navegador**, sin cuentas ni registro.

## Diseñado para leer con calma

- Letra Lexend o Atkinson Hyperlegible.
- Fondo Crema, Melocotón u Oscuro, sin blanco ni negro puros.
- Contraste de texto de 4.5:1 o más en los tres temas.
- Uso con teclado y foco siempre visible.
- Una idea por pantalla, sin temporizadores ni vidas.
- Los errores se explican con una pista, nunca con una marca roja.

El diseño toma como referencia las pautas WCAG 2.2 y la guía de estilo de la British Dyslexia Association.

## Tecnología

HTML, CSS y JavaScript, sin dependencias ni compilación. El audio usa la Web Speech API, así que la voz depende de cada dispositivo.

Para abrirlo en tu computador:

```bash
python3 -m http.server 8000
```

Después entra en `http://localhost:8000`.

| Carpeta | Contenido |
|---|---|
| `src/data/` | Perfiles, módulos comunes y rutas por rol |
| `src/styles/` | Tokens de diseño y estilos |
| `src/js/` | Navegación, audio, progreso y pantallas |

## Estado

Versión 2.3. Es un prototipo en evolución y un caso de estudio de diseño inclusivo, desde la investigación hasta el código.
