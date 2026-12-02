# Renombrar el repo a `Simonethg/testimonios`

Todo el código ya apunta al nombre nuevo (`REPO_URL` en `assets/js/config.js`, README, `package.json`). Falta renombrar en GitHub. **Orden importante:** renombrar primero, subir los cambios después.

## Pasos

1. En GitHub: repo `Simonethg/testimonios-academiaqa` → **Settings → General → Repository name** → `testimonios` → *Rename*. O con la CLI: `gh repo rename testimonios --repo Simonethg/testimonios-academiaqa`.
2. GitHub **redirige** las URL del repo (`github.com/Simonethg/testimonios-academiaqa/...`) y los `git clone`, `git fetch` y `git push` hacia el nombre nuevo. Aun así, actualizar el remoto local:
   `git remote set-url origin https://github.com/Simonethg/testimonios.git`
3. **GitHub Pages cambia de URL y no redirige:** pasa de `https://simonethg.github.io/testimonios-academiaqa/` a `https://simonethg.github.io/testimonios/`. En **Settings → Pages**, la fuente sigue en «GitHub Actions». La dirección vieja deja de responder (404) cuando termine el renombrado.
4. Subir los cambios de este rediseño (después de `push-seguro-a-github` y del OK de Simoneth). La acción «Publicar en GitHub Pages» se corre sola con el push a `main`.
5. Actualizar todo lo que apunte a la URL vieja:
   - La **diapositiva 24** de la clase de cierre (captura y QR): regenerar el QR con la URL nueva (o, si la clase es antes del renombrado, hacer el renombrado después de la clase).
   - Iframes o `fetch` en otros sitios que usen `https://simonethg.github.io/testimonios-academiaqa/…` (si hay widgets en www.simonethg.com o academiaqa.com).
   - Enlaces en redes o mails.
6. Si en Settings → Branches hay una regla de protección de `main`, sigue funcionando (el nombre del check «Validar testimonios» no cambia). Los PR abiertos siguen abiertos.
7. No se borra ni se crea ningún repo: es un renombrado. No conviene volver a crear un repo con el nombre viejo, porque rompería las redirecciones.

## Qué no cambia

- El tipo de mensaje que usa el widget para ajustar la altura, `testimonios-academiaqa:altura`, se mantiene para no romper iframes ya publicados.
