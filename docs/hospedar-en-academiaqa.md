# Publicar el muro en academiaqa.com/testimonios

Estado verificado el 02/12/2026 con `curl` (solo lectura): `https://academiaqa.com/testimonios` responde 404 (la ruta está libre) y `https://www.academiaqa.com/…` redirige con 301 a `https://academiaqa.com/…`. El sitio es WordPress en Hostinger (`platform: hostinger`, `x-turbo-charged-by: LiteSpeed`), detrás de la red de Hostinger (`server: cloudflare`).

## Recomendado: carpeta estática dentro de `public_html`

El muro es HTML, CSS y JS estáticos con rutas relativas. Si existe una carpeta real `public_html/testimonios/`, el servidor la entrega antes de pasarle la petición a WordPress (las reglas de reescritura de WordPress solo actúan cuando el archivo o la carpeta no existen). Por eso:

- **No se toca el DNS.** `/testimonios` es una ruta del mismo dominio, no un subdominio nuevo. No se borra ningún registro.
- **No se activa el CDN de Hostinger.** No hace falta.
- **No se cambia WordPress**: ni plugins, ni temas, ni páginas.

### Pasos (después de que Simoneth apruebe)

1. Armar el sitio: en el repo, `npm test && npm run validar && npm run generar` y copiar `index.html embed.html CONTRIBUTING.md LICENSE LICENSE-CONTENT assets data i18n` a una carpeta `_sitio/` (es lo que ya hace la acción «Publicar en GitHub Pages»).
2. En hPanel → Archivos → Administrador de archivos, crear `public_html/testimonios/` y subir ahí el contenido de `_sitio/` (o comprimirlo en un zip y extraerlo). Alternativa: FTP o SFTP con una cuenta de Hostinger limitada a esa carpeta.
3. Verificar:
   - `curl -I https://academiaqa.com/testimonios/` responde 200 (y `/testimonios` sin barra redirige a `/testimonios/`).
   - `view-source:` muestra `<link rel="canonical">`, Open Graph y el JSON-LD.
   - El muro carga con los mensajes y el formulario funciona (usa rutas relativas, así que no depende del dominio).
4. **No crear en WordPress una página o entrada con el slug `testimonios`**: la carpeta real la taparía (o confundiría al editor).
5. Enlazarlo: agregar «Testimonios» al menú de WordPress como enlace personalizado a `/testimonios/` (un cambio de contenido que decide Simoneth, no se hace desde acá) y, si usa Yoast o Rank Math, pedir la URL en Google Search Console («Inspección de URLs» → «Solicitar indexación»), porque esas herramientas solo listan lo que está en WordPress.

### Mantener los mensajes al día

Los mensajes entran por Pull Request y GitHub Pages se actualiza solo. La copia en Hostinger hay que resubirla cuando cambien. Dos caminos, a elegir por Simoneth:

- **Manual:** repetir el paso 2 cuando se una un PR (sirve para el cierre del ciclo y poco más).
- **Automático:** sumar un job al workflow `publicar-pages.yml` que, después de armar `_sitio/`, lo suba por SFTP a `public_html/testimonios/` con una acción fijada por SHA y credenciales en *Secrets* del repo. Requiere crear una cuenta SFTP en hPanel limitada a esa carpeta. No se configura sin su OK.

### Cache

Las peticiones HTML y JSON pasan por la red de Hostinger con `cf-cache-status: BYPASS` en la home. Si algún día un archivo estático de `assets/` quedara viejo, se renombra o se purga la caché desde hPanel; no hace falta activar nada nuevo.

## Alternativas descartadas

| Opción | Por qué no |
|---|---|
| iframe de GitHub Pages dentro de una página de WordPress | Los buscadores y las IA indexan el contenido del iframe bajo otra URL: se pierde el SEO de `/testimonios`. |
| Proxy inverso a GitHub Pages | En hosting compartido no se puede configurar. |
| Subdominio `testimonios.academiaqa.com` | Requiere **agregar** un registro DNS (no borrar), pero parte la autoridad del dominio y no es la URL que se pidió. |
| Plugin de WordPress | Cambia el sitio en producción y suma una dependencia. |

## Canonical: `www` o sin `www`

`www.academiaqa.com` redirige (301) a `academiaqa.com`, y el resto del sitio (`og:url`, canonical de la home) usa `https://academiaqa.com/`. Por eso `data/sitio.json` tiene `https://academiaqa.com/testimonios` como `url_canonica`. Un canonical que apunta a una URL que redirige a otra es contradictorio para los buscadores. Si se prefiere `www`, hay que cambiarlo **en todo el sitio** (WordPress incluido); después, editar `url_canonica` y `url_organizacion` en `data/sitio.json` y correr `npm run generar`.
