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

La portada interactiva se edita en `src/desktop.tsx` y `src/desktop.css`. El paisaje de `src/art/` y los íconos PNG se adaptaron de [RetroOS](https://github.com/Perrodevs/RetroOS) con licencia MIT en `public/retro/LICENSE.txt`. Pixelify Sans se sirve localmente con su licencia OFL. Inicio permite volver a la vista clásica con `?classic`. Los enlaces `#projects`, `#about`, `#challenge` y `#terminal` abren sus ventanas directamente. La imagen para compartir es `public/art/social.jpg` de 1200 × 630 px. Su composición editable está en `scripts/social.svg` y referencia el mismo WebP. La fuente Geist se sirve desde `public/fonts/`, junto con su licencia SIL Open Font License 1.1.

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

## poshoOS

El botón de encendido abre el diagnóstico, la presentación y el acceso de invitado. El alias es opcional. No crea una cuenta. Inicio reúne las ventanas que declara `src/system.ts`. Los enlaces como `/#room`, `/en/#music` y `/#monitor` abren una ventana sin pasar por el arranque. Arrastra el título a un lado para acoplar una ventana y usa la esquina inferior derecha para cambiar el tamaño.

- El escritorio guarda el alias, ajustes, misiones y récord en `posho-v2` dentro de localStorage. El idioma usa `pollodev-language`. Los archivos de audio y el editor viven en memoria.
- El catálogo y los eventos recientes provienen de GitHub durante la compilación. El monitor usa las últimas 52 semanas completas de datos disponibles en el calendario público, en bloques de siete días. Se conserva la copia anterior ante fallos de sincronización. RetroHub carga el README público al solicitarlo.
- El editor usa un iframe sin acceso al origen del escritorio. No es una máquina virtual ni limita el consumo de CPU. Usa únicamente código propio. Las demos se cargan bajo demanda. FlyScope y NEXUS abren su sitio por separado.
- Pixel FM usa el reproductor y las tres composiciones de la copia local de RetroOS de poshoDEV, bajo la licencia de public/retro/LICENSE.txt. Los controles y la salida de audio están adaptados al escritorio.
- Las misiones de visitante se consultan en Logros. Hay fondos adicionales al cumplir tres y siete. El protector aparece a los dos minutos de inactividad fuera del arranque y las demos.

### Encuentro secreto

En la terminal, `pio` invoca a Mega Poshito. La nave dispara automáticamente. Usa A/D, las flechas, el mouse o un dedo para apuntar y esquivar. Espacio activa el escudo durante 1.2 segundos y tarda cuatro segundos en recargar desde la activación. P pausa y Esc regresa a la terminal. Al pasar de fase recuperas un corazón, hasta cinco. La victoria añade una insignia extra sin cambiar los requisitos de las siete misiones.

El combate se simula en `src/duel.ts` y se dibuja en `src/boss.tsx`. Ejecuta `node --test tests/duel.test.mjs` con Node 24 para comprobar victoria, derrota y recarga del escudo.

## The Corruption

Inicio abre la campaña, Arcade II, la PC 3D y Pixel Plaza. También funcionan los enlaces directos en español e inglés. El recorrido de la campaña es opcional. Los efectos de corrupción son visuales y se desactivan con `repair`. Los ajustes y las victorias se guardan en este navegador. Se puede jugar sin entrar a la plaza.

El asistente Pío clasifica la intención con un modelo bayesiano pequeño y recupera fragmentos del catálogo con pesos TF-IDF. No descarga un modelo ni envía las preguntas. El simulador ESP32 representa señales, botones y la pantalla de forma visual. No ejecuta firmware. La PC 3D utiliza perspectiva CSS y carga la portada anterior del mismo sitio.

### Pixel Plaza en local

Con Node 24 o posterior, usa `npm run dev -- --host 127.0.0.1` o `npm run preview -- --host 127.0.0.1` después de compilar. Abre dos pestañas en `/#plaza` y pulsa Conectar en ambas. El middleware de Vite comparte la plaza entre clientes del mismo servidor. Los datos de prueba automatizados usan una base separada.

- Las sesiones reciben un alias aleatorio. La presencia indica sesiones conectadas voluntariamente, no visitantes únicos. La coordenada horizontal se actualiza aproximadamente cada segundo. Una sesión sin actividad de red caduca tras 15 segundos.
- El mural, los mensajes, las cápsulas y los récords enviados se guardan en `~/.local/share/posho-plaza/plaza.sqlite`. Las cápsulas se ocultan a los visitantes hasta la fecha escogida y requieren aprobación. El administrador puede leerlas durante la revisión.
- Lista los pendientes con `node server/moderate.mjs`. Usa `node server/moderate.mjs approve ID` o `node server/moderate.mjs reject ID` para cada mensaje ficticio o real. El mural se comparte sin revisión previa y el marcador acepta puntuaciones declaradas por el cliente.
- GitHub Pages solo sirve archivos estáticos. Para una plaza pública haría falta alojar el API y su almacenamiento, adaptar controles de abuso y moderación, y validar las partidas en el servidor para una clasificación competitiva. No expongas el servidor de desarrollo.

Ejecuta `node --test tests/*.test.mjs` para probar los combates y la plaza.
