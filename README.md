# Derkyu - Portfolio

Mi portfolio personal: proyectos, blog y experiencia, hecho con Next.js 16 y Kyu, una mascota de vóxeles, en la portada. En producción en [derkyu.com](https://derkyu.com).

## Stack

- **Framework**: Next.js 16 (App Router, compilado con webpack)
- **React**: 19.1
- **TypeScript**: v5
- **Estilos**: Tailwind CSS v4 + tw-animate-css, paleta en OKLCH
- **Animaciones**: Framer Motion 12
- **3D**: Three.js (la mascota de vóxeles) y ogl (partículas)
- **Componentes UI**: Radix UI + shadcn/ui
- **Iconos**: Lucide
- **Idiomas**: next-intl (español e inglés)
- **Analítica**: Vercel Analytics y Speed Insights

## Funcionalidades

- **Kyu**, la mascota de vóxeles: un zorro con su portátil junto al homelab, en `public/models/kyu.glb`. Entra girando, luego gira sola y se puede mover con el ratón
- **Proyectos** con página propia y modal (rutas interceptadas): al pulsar una tarjeta se abre encima; con la URL directa sale la página completa
- **Blog** con etiquetas, series, índice lateral y feed RSS en español e inglés
- **Entradas programadas**: una entrada con fecha futura no existe hasta ese día
- **Dos idiomas** sin prefijo en la ruta: `?lang=es|en` en la URL, luego la cookie y luego el idioma del navegador. `proxy.ts` pasa `?lang=` a next-intl y lo guarda en la cookie, así que cada idioma tiene su URL para Google y para compartir
- **SEO**: `sitemap.xml` con las dos versiones de cada página (hreflang), `robots.txt`, canonical por idioma e imagen para compartir de cada entrada generada en `/og`
- **Widget de Spotify** con lo que estoy escuchando en ese momento
- **Paleta de comandos** para navegar con el teclado
- **PWA**: manifest e iconos generados en el build desde `app/icon.svg`
- **Tema oscuro** por defecto y diseño mobile-first

## Páginas

| Ruta | Qué hay |
|---|---|
| `/` | Hero con Kyu, resumen y contacto |
| `/about` | Bio, contribuciones de GitHub y experiencia |
| `/works` | Proyectos destacados y el resto, por categoría |
| `/works/[slug]` | Página de un proyecto (capturas, diagramas y detalles) |
| `/blog` | Entradas publicadas, filtrables por etiqueta (`?tag=`) |
| `/blog/[slug]` | Una entrada |
| `/rss.xml` | Feed RSS (`?lang=en` para la versión en inglés) |
| `/og` | Imagen para compartir (1200×630) del blog o de una entrada: `/og?slug=honeypot&lang=es` |
| `/sitemap.xml`, `/robots.txt` | Para los buscadores |
| `/api/spotify` | Lo que suena ahora en Spotify |
| `/api/github` | Último push público (tarjeta Código) |

## Estructura

```
portfolio/
├── app/
│   ├── about/
│   ├── works/              # listado, [slug] y @modal/(.)[slug] para el modal
│   ├── blog/               # índice y [slug]
│   ├── rss.xml/            # feed RSS
│   ├── og/                 # imágenes para compartir de las entradas
│   ├── sitemap.ts, robots.ts
│   ├── api/spotify/        # endpoint del widget de Spotify
│   ├── actions/locale.ts   # cambia el idioma (cookie)
│   ├── manifest.ts         # manifest de la PWA
│   ├── icon.svg            # logo; de él salen el resto de iconos
│   └── layout.tsx, page.tsx, globals.css
├── components/
│   ├── sections/           # header, hero, footer, about y works
│   ├── blog/               # tarjetas y piezas de prosa (H2, P, Pre, Caja, Tabla…)
│   ├── providers/          # tema, animaciones y transiciones de página
│   ├── animations/ layout/ ui/
│   └── …                   # visor de vóxeles, paleta de comandos, dock, Spotify…
├── content/blog/           # el texto de cada entrada (es y en), un .tsx por entrada
├── lib/
│   ├── projects.ts         # datos de los proyectos
│   ├── blog.ts             # datos de las entradas, etiquetas, series y textos del blog
│   └── seo.ts              # URL por idioma, canonical y hreflang
├── i18n/ y messages/       # configuración y textos de next-intl
├── proxy.ts                # ?lang= → idioma de la petición y cookie
├── scripts/generar-iconos.mjs
└── public/                 # la mascota, logos y capturas de los proyectos
```

## Puesta en marcha

### Requisitos

- Node.js 20+ (la imagen Docker usa 22)
- pnpm 10

### Desarrollo

```bash
pnpm install
pnpm dev         # servidor de desarrollo en http://localhost:3000
pnpm lint        # ESLint
pnpm typecheck   # tsc --noEmit
pnpm build       # build de producción
pnpm start       # arranca el build
```

`dev` y `build` lanzan antes `scripts/generar-iconos.mjs`, que genera con sharp el favicon, el `apple-icon` y los iconos de la PWA a partir de `app/icon.svg`. Esos ficheros no se versionan; si cambias el logo, cambia solo el SVG.

### Variables de entorno

Solo las necesita el widget de Spotify; sin ellas, `/api/spotify` responde que no suena nada. Copia `.env.example` a `.env.local` y rellena `SPOTIFY_CLIENT_ID`, `SPOTIFY_CLIENT_SECRET` y `SPOTIFY_REFRESH_TOKEN`.

## Blog

Cada entrada tiene dos partes:

1. **Los datos**, en `ENTRADAS` de `lib/blog.ts`: slug, fecha (`AAAA-MM-DD`), etiquetas, serie opcional y título y entradilla en los dos idiomas.
2. **El texto**, en `content/blog/<slug>.tsx`, que exporta `es` y `en` con el índice lateral y el cuerpo escrito con las piezas de `components/blog/Prosa.tsx`. Se registra en `content/blog/index.ts`.

Los minutos de lectura no se escriben: se cuentan sobre el texto de cada idioma (200 palabras por minuto, en `content/blog/index.ts`).

Para enlazar, `<A href>` (interno con `/`, externo en pestaña nueva) y `<Ent slug>` para otra entrada: si esa entrada aún no se ha publicado, sale como texto normal y no lleva a un 404.

Las páginas del blog y el RSS son dinámicos (el idioma va por cookie), así que una entrada con fecha futura aparece sola el día de su fecha, a hora de Madrid, sin volver a desplegar. Hasta entonces da 404.

Para añadir una etiqueta o una serie, se añade en `ETIQUETAS` o `SERIES` del mismo fichero.

## Proyectos

Los datos están en `lib/projects.ts`. Los `featured` salen arriba en `/works`. Si la imagen es una captura o un diagrama (`cover: true`), en la página del proyecto se ve grande en lugar de como icono; `imageEs` es la versión con los textos en español.

## Docker

```bash
docker build -t portfolio .
docker run --rm -p 3000:3000 --env-file .env.local portfolio
```

Build multi-etapa con la salida standalone de Next.js (`NEXT_STANDALONE=1`, que en Vercel no se activa). La imagen final corre con el usuario sin privilegios `node`, no lleva código fuente ni devDependencies, e incluye healthcheck.

## CI

Usa los workflows reutilizables de [IsDerky/ci](https://github.com/IsDerky/ci). En cada push a `master` y en cada pull request pasa lint, tipos y build de producción; después construye la imagen Docker y comprueba que el contenedor arranca. Renovate mantiene las dependencias al día.

## Deploy

En producción va en [Vercel](https://vercel.com). La imagen Docker sirve para correrlo en cualquier otro sitio.

## Licencia

Portfolio personal; el código y los recursos son de Derkyu.

## Autor

**Derkyu** · Barcelona
