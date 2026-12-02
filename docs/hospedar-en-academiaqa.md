# Publicar el muro en academiaqa.com y en simonethg.com

El muro vive en un solo repo (`Simonethg/testimonios`) y se publica en dos URL. El contenido (mensajes, cursos, formulario) es el mismo. El diseño cambia según el sitio: AcademiaQA en `academiaqa.com/testimonios` y la marca personal de SimonethG, con el logo de AcademiaQA como cobrand, en `simonethg.com/testimonios`.

La URL canónica, para buscadores e IA, es siempre `https://academiaqa.com/testimonios`. La copia en simonethg.com no compite: apunta a esa misma canónica.

## Cómo se arma cada copia

En el repo, después de `npm test && npm run validar && npm run generar`:

```bash
npm run armar -- --sitio=academiaqa --salida=_sitio-academiaqa
npm run armar -- --sitio=simonethg --salida=_sitio-simonethg
```

Cada carpeta lleva `index.html`, `embed.html`, `assets`, `data`, `i18n`, las licencias y el `.htaccess` (bloquea `.git` y archivos ocultos, y desactiva el listado de directorios). Las rutas son relativas, así que funcionan en `/testimonios/`.

Esas carpetas se publican en ramas solo de despliegue, sin el código fuente:

- Rama `hostinger`: copia de AcademiaQA, ya publicada en `academiaqa.com/testimonios`.
- Rama `hostinger-simonethg`: copia de SimonethG, para `simonethg.com/testimonios`.

## Cómo subirlo a Hostinger

Los dos sitios están en la misma cuenta de Hostinger, en carpetas distintas del documento raíz. El muro es HTML, CSS y JS estáticos: si existe una carpeta real `public_html/testimonios/`, el servidor la entrega antes de pasarle la petición a WordPress o al sitio estático (las reglas de reescritura solo actúan cuando el archivo o la carpeta no existen). Por eso:

- **No se toca el DNS.** `/testimonios` es una ruta del mismo dominio, no un subdominio nuevo. No se borra ningún registro.
- **No se activa el CDN de Hostinger.** No hace falta.
- **No se cambia WordPress ni el resto del sitio**: ni plugins, ni temas, ni páginas, ni el menú (eso lo decide Simoneth cuando quiera).
- **No se usa `hosting_deploy` con `path`**, porque esa operación pisa el documento raíz. Se usa `hosting_git_deploy-website-repository` con `directory=testimonios` y la rama que corresponda.
- **No se borra nada** del sitio existente. La carpeta `testimonios` es nueva.

Antes de crear la carpeta, hay que comprobar que la ruta está libre: `https://dominio/testimonios/` responde 404 y no hay una página de WordPress (ni una entrada en el sitemap) con el slug `testimonios`.

| Sitio | Rama | Directorio |
|---|---|---|
| `academiaqa.com/testimonios` | `hostinger` | `testimonios` |
| `simonethg.com/testimonios` | `hostinger-simonethg` | `testimonios` |

### Mantener los mensajes al día

Los mensajes entran por Pull Request. En cada push a `main`, dos acciones de GitHub corren solas:

1. **Publicar en GitHub Pages** actualiza `https://simonethg.github.io/testimonios/` (tema AcademiaQA).
2. **Publicar ramas de Hostinger** arma las dos copias y actualiza por la fuerza las ramas `hostinger` y `hostinger-simonethg`, solo con `GITHUB_TOKEN` (`contents: write`).

Eso deja las ramas al día. Para que `academiaqa.com/testimonios` y `simonethg.com/testimonios` se actualicen solas también, hace falta un webhook de despliegue automático de Hostinger. El conector de Hostinger que usamos no expone ese webhook ni un «Get/Update Git auto-deployment settings» usable: el despliegue con `hosting_git_deploy-website-repository` es un pull a pedido. Si más adelante Hostinger da una URL de webhook (en hPanel, Git → auto-deploy), hay que guardarla como secret del repo, **nunca en el código**:

- `HOSTINGER_DEPLOY_WEBHOOK_ACADEMIAQA`
- `HOSTINGER_DEPLOY_WEBHOOK_SIMONETHG`

La acción las llama con `POST` cuando existen. Hasta entonces, después de que la acción actualice las ramas, hay que redesplegar en Hostinger (mismo comando, `directory=testimonios`, ramas `hostinger` y `hostinger-simonethg`).

### Verificación

- `curl -I https://academiaqa.com/testimonios/` y `curl -I https://simonethg.com/testimonios/` responden 200.
- El título y la bajada «Mensajes de quienes vieron cursos y capacitaciones con SimonethG» están en las dos.
- El `<link rel="canonical">` apunta a `https://academiaqa.com/testimonios` en las dos.
- `https://academiaqa.com/` y `https://simonethg.com/` siguen en 200.
- `https://dominio/testimonios/.git` responde 403 o 404.

### Cache

Si un archivo estático de `assets/` quedara viejo, se renombra o se purga la caché desde hPanel; no hace falta activar nada nuevo.

## Alternativas descartadas

| Opción | Por qué no |
|---|---|
| iframe de GitHub Pages dentro de una página de WordPress | Los buscadores y las IA indexan el contenido del iframe bajo otra URL: se pierde el SEO de `/testimonios`. |
| Proxy inverso a GitHub Pages | En hosting compartido no se puede configurar. |
| Subdominio `testimonios.academiaqa.com` | Requiere **agregar** un registro DNS (no borrar), pero parte la autoridad del dominio y no es la URL que se pidió. |
| Plugin de WordPress | Cambia el sitio en producción y suma una dependencia. |

## Canonical: `www` o sin `www`

`www.academiaqa.com` redirige (301) a `academiaqa.com`, y el resto del sitio usa `https://academiaqa.com/`. Por eso `data/sitio.json` y `data/sitios/simonethg.json` tienen `https://academiaqa.com/testimonios` como `url_canonica`. Un canonical que apunta a una URL que redirige a otra es contradictorio para los buscadores. Si se prefiere `www`, hay que cambiarlo **en todo el sitio** (WordPress incluido); después, editar `url_canonica` y `url_organizacion` en los JSON de sitio y correr `npm run generar`.
