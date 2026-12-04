# Portafolio de PolloDEV

Portafolio bilingüe de aplicaciones de escritorio, IA local, herramientas y juegos. La portada en español vive en `/` y la de inglés en `/en/`. El sitio usa React, TypeScript y Vite. La compilación genera el HTML de ambas portadas y de cada ficha, además del mapa del sitio y una página 404.

## Desarrollo local

Usa Node.js 24, la misma versión principal que usa GitHub Actions. Desde la raíz del repositorio ejecuta:

```sh
npm ci
npm run dev -- --host 127.0.0.1 --port 5186
```

Abre [la vista previa](http://localhost:5186/). Al guardar un cambio se actualiza la pestaña. Para revisar el sitio estático, ejecuta `npm run build` y luego `npm run preview`. El HTML, los metadatos por idioma y el sitemap se generan durante la compilación.

## Editar proyectos y traducciones

1. Edita `projects` en `src/content.ts`. Cada ficha contiene los textos cortos y largos en español e inglés, las tecnologías, el estado y los enlaces públicos. La primera entrada es el proyecto principal. Conserva el identificador de las fichas publicadas para que sigan funcionando los enlaces guardados.
2. Guarda la captura WebP en `public/media/`. Registra sus dimensiones en `mediaSize` y añade un pie de foto en ambos idiomas. Para una galería, agrega sus imágenes a `gallery`.
3. Verifica la versión y cualquier enlace de descarga contra el repositorio público. En DevPulse, distingue la beta para Apple Silicon del instalador experimental de Windows. En 3DS Chess, diferencia las pruebas de escritorio y emulación de la validación en consola física.
4. Revisa ambas versiones de la ficha, incluida una recarga directa de la URL. Al compilar se añaden las nuevas fichas a las rutas, los enlaces de idioma y el sitemap.

Los textos generales de la portada y los controles están en `src/site.tsx` y `src/content.ts`. Los colores, la tipografía, las medidas y las reglas de movimiento están en `src/styles.css`.

### Procedencia de las imágenes

| Proyecto | Material |
| --- | --- |
| [DevPulse](https://github.com/Perrodevs/devpulse) | Capturas públicas de Repository Intelligence, Analytics y el informe de IA. |
| [Continuum](https://github.com/Perrodevs/Continuum) | Captura de la aplicación en su documentación pública. |
| [3DS Chess](https://github.com/Perrodevs/3ds-chess) | Tablero y partida del renderizador de pruebas de la RC2. |
| [MacBrain](https://github.com/Perrodevs/MacBrain) | Captura de la tabla de comandos de la sección «Interfaz» del README. |
| [PolloUILib](https://github.com/Perrodevs/PolloUILib) | Captura del ejemplo «Crear una ventana» del README. |

La portada utiliza una composición abstracta original en `public/art/fold.webp`. La imagen para compartir es `public/art/social.jpg` de 1200 × 630 px. Su composición editable está en `scripts/social.svg` y referencia el mismo WebP. La fuente Geist se sirve desde `public/fonts/`, junto con su licencia SIL Open Font License 1.1.

## Actualizar «30 días, 30 proyectos»

La fuente del reto es [data/challenge.json del perfil](https://github.com/Perrodevs/Perrodevs/blob/main/data/challenge.json). Para publicar un día nuevo, añade allí una entrada con `day`, `name`, la URL de la publicación en `release` y su fecha `published` en formato AAAA-MM-DD. Cada día tiene un número único del 1 al 30.

Ejecuta `npm run sync:challenge` para refrescar la copia de desarrollo. Cada `npm run build` también la actualiza y valida el formato. Si GitHub está fuera de línea, la compilación usa la última copia válida de `src/generated/challenge.json` e informa de ello. Un archivo remoto con una estructura inválida detiene la compilación. La cuadrícula, la lista de publicaciones y el progreso se generan desde esa copia. El navegador recibe el resultado sin consultar GitHub.

## Verificación del rediseño

El 3 de diciembre de 2026 se comprobó la compilación estática en 12 rutas con Chromium y WebKit, a 1440, 1280, 768 y 390 px, además del perfil simulado de iPhone 15. Se revisaron las imágenes, los destinos internos, nueve enlaces a GitHub, el menú móvil, el teclado, la preferencia de idioma, el movimiento reducido y el estado HTTP 404. Axe no detectó infracciones en las reglas WCAG A/AA examinadas en las 12 rutas de escritorio.

Lighthouse 13.7.0 midió la portada en español servida localmente desde la compilación de producción. Estas cifras corresponden a una ejecución por perfil con la configuración de escritorio y móvil simulada de Lighthouse.

| Perfil | Rendimiento | Accesibilidad | Buenas prácticas | SEO | Contenido principal visible (LCP) | Cambios de diseño (CLS) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Móvil | 100 | 100 | 100 | 100 | 1.8 s | 0 |
| Escritorio | 100 | 100 | 100 | 100 | 0.5 s | 0 |

## Publicación

GitHub Pages sirve el contenido de `dist/` en [perrodevs.github.io](https://perrodevs.github.io/). El flujo `.github/workflows/pages.yml` instala dependencias con `npm ci`, compila y despliega tras un push a `main` o al ejecutarlo manualmente. El rediseño se revisa en la rama `codex/portfolio-2`. La integración y el despliegue requieren la aprobación de Pollitopio.

## Midnight Coding

El catálogo consulta los repositorios públicos de Perrodevs durante la compilación. GitHub Pages lo vuelve a compilar diariamente. Para refrescarlo en desarrollo ejecuta `npm run sync:catalog`. La última copia válida está en `src/generated/catalog.json`. Las exclusiones, prioridades, capturas y tecnologías verificadas están en `catalog.config.json`. Un repositorio nuevo aparece automáticamente con su lenguaje, temas, licencia y publicación pública disponible. El catálogo y el calendario del reto se administran por separado.
