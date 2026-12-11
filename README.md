# Muro de gratitud · Testimonios de AcademiaQA

**Muro:** https://academiaqa.com/testimonios · también en https://simonethg.com/testimonios · **Guía para dejar tu mensaje:** [CONTRIBUTING.md](CONTRIBUTING.md)

Los mensajes de quienes vieron cursos y capacitaciones con SimonethG (Simoneth Gomez) en AcademiaQA (@SimonethG · @academia_qa). Sirve para cualquier curso o evento: se suman desde `data/cursos.json`, sin tocar código, y quien no encuentra el suyo elige «Otro» y lo escribe.

- **Muro:** el título, una línea que explica qué es, el selector de curso o evento, un botón «Dejar mi mensaje» y todos los mensajes. Se ven los que entran en la pantalla y el resto se alcanza desplazando la página (sin páginas ni flechas que escondan mensajes). En el pie hay un QR que lleva a la página de cursos de SimonethG, `https://academiaqa.com/instructor/simonethg/`.
- **Widget:** `embed.html?curso=...`, para que la página de cada curso o evento en www.simonethg.com y academiaqa.com muestre sus propios mensajes.
- **Datos abiertos:** `data/testimonios.json`, un JSON público que cualquier sitio puede leer.
- **SEO y lectura por IA:** canonical, Open Graph, Twitter Card y JSON-LD (schema.org) dentro de `index.html`, más una lista `<noscript>` con los mensajes. Ver «Buscadores y asistentes de IA».

Inspirado en la idea de [Proof of Gratitude](https://github.com/mariaelisaaraya/Proof-of-Gratitude), de María Elisa Araya. El código de este repo es propio: no se copió código de ese proyecto.

## ¿Cómo se suma un mensaje?

Solo por **Pull Request**, con **un archivo por persona** para que no haya choques. La guía para alumnos está en [CONTRIBUTING.md](CONTRIBUTING.md).

1. La persona toca «Dejar mi mensaje», elige su curso o evento (o «Otro», y escribe cuál), completa nombre, rol actual y país y el formulario le arma el archivo `data/testimonios/<curso>/<AAAA-MM-DD>-<nombre>.json`. El botón «Preparar mi Pull Request» arma el archivo; «Dejar mi mensaje en GitHub» abre el editor de GitHub con el archivo ya completado.
2. Abre el Pull Request con la plantilla, que incluye la casilla de consentimiento.
3. La acción **Validar testimonios** (`.github/workflows/validar-testimonios.yml`) revisa cada archivo: campos, largos, que el curso esté en `data/cursos.json` (o sea «otro», con su `curso_otro`), que el país sea un código ISO válido, que la carpeta, la fecha y el id coincidan con el nombre, y que no haya email, teléfono, links ni HTML. Si el PR viene de un fork, solo puede **agregar** archivos dentro de `data/testimonios/<curso>/`.
4. Simoneth revisa el texto y lo une. **Unido = aprobado.**
5. La acción **Publicar ramas de Hostinger** (`.github/workflows/publicar-hostinger.yml`) corre `npm run generar`, que junta todos los archivos en `data/testimonios.json` y actualiza el bloque SEO de `index.html`; después arma las copias de academiaqa.com y simonethg.com con los assets versionados (`?v=<hash>`) y avisa a Hostinger. En unos minutos el mensaje aparece en https://academiaqa.com/testimonios y https://simonethg.com/testimonios, sin pasos manuales. El índice regenerado queda en las ramas de deploy; en `main` puede quedar la versión anterior hasta que alguien corra `npm run generar`.

La página y el widget, además, vuelven a validar cada entrada en el navegador y no muestran las que no cumplan las reglas o no tengan `consentimiento_publicar: true`.

## Sumar un curso o un evento

Todo sale de `data/cursos.json`: el selector del muro, el del formulario, los textos de las tarjetas, el widget y los datos para buscadores. No hay que tocar código.

1. Agrega una entrada a `data/cursos.json`:
   ```json
   {
     "id": "meetup-qa-2027",
     "tipo": "evento",
     "nombre": { "es": "Meetup QA 2027", "en": "QA Meetup 2027" },
     "nombre_corto": { "es": "Meetup QA", "en": "QA Meetup" },
     "cohorte_actual": "2027",
     "tono": 2,
     "url": "https://academiaqa.com/..."
   }
   ```
   - `tipo`: `curso` o `evento` (cambia el tipo de schema.org: `Course` o `Event`).
   - `tono` (opcional, de 0 a 3): el color de la etiqueta. Sin `tono`, se asigna según el orden.
   - `abierto: false` (opcional): deja de ofrecerlo en el formulario, pero sus mensajes siguen visibles.
   - `cohorte_actual` es opcional; sin él se guarda `general`.
   - El id `otro` está reservado.
2. Crea la carpeta `data/testimonios/meetup-qa-2027/` con un archivo vacío `.gitkeep`.
3. Corre `npm test` y `npm run validar`. El evento aparece solo en el muro, en el formulario y en el widget con `?curso=meetup-qa-2027`.

**Otro:** si el curso o evento de la persona no está en la lista, elige «Otro» y escribe cuál (de 3 a 60 caracteres, sin links, HTML, email ni teléfono). Se guarda como texto libre en `curso_otro`, con `"curso": "otro"`, en la carpeta `data/testimonios/otro/`. Cuando hay mensajes así, el muro suma la pestaña «Otro».

## Estructura

```
index.html                     Muro con las ventanas «Dejar mi mensaje» y «Privacidad»
embed.html                     Widget para insertar en otros sitios (no se indexa)
data/cursos.json               Cursos y eventos habilitados (el selector sale de acá)
data/paises.json               Códigos ISO 3166-1 de los países del formulario (los nombres salen del navegador, en español o inglés)
data/sitio.json                URL canónica, título y descripción para SEO (tema AcademiaQA)
data/sitios/                   Variantes de tema (academiaqa y simonethg); las dos copias comparten la misma canónica
data/testimonios/<curso>/      Un archivo por mensaje (lo que suman los alumnos)
data/testimonios.json          Índice público generado con npm run generar (no se edita a mano)
assets/js/validar.js           Reglas compartidas por el muro, el widget y las acciones de GitHub
assets/js/                     Resto del código (sin dependencias ni librerías externas)
assets/css/estilos.css         Estilos (modo claro y oscuro; tema AcademiaQA o SimonethG según el sitio)
assets/fonts/                  Roboto, Roboto Slab, Baloo 2, Jura y Caveat autoalojadas (licencias en la misma carpeta)
assets/img/                    Logos de AcademiaQA y de SimonethG, personaje, iconos e imagen para redes
i18n/es.json, i18n/en.json     Textos en español e inglés
docs/                          Cómo hospedarlo en academiaqa.com y simonethg.com, y cómo renombrar el repo
scripts/                       Validador, generadores del índice y del SEO, armado por sitio, y tests (Node 22, sin dependencias)
```

## Formato de cada mensaje

```json
{
  "id": "2026-12-02-ana",
  "curso": "testingai-vivo",
  "cohorte": "2026-10",
  "fecha": "2026-12-02",
  "nombre_visible": "Ana",
  "rol": "QA Engineer",
  "pais": "AR",
  "mensaje": "Hasta 280 caracteres.",
  "consentimiento_publicar": true
}
```

- `rol` (texto libre, hasta 40 caracteres) y `pais` (código ISO de 2 letras, por ejemplo `AR`) son obligatorios en los mensajes nuevos. El muro escribe el nombre del país en el idioma de la página.
- Con `"curso": "otro"` hay que agregar `"curso_otro": "Nombre escrito por la persona"`.
- Los archivos viejos con `rol_o_pais` y `clase_relacionada`, o sin `rol` o `pais`, siguen siendo válidos (la clase ya no se muestra ni se pide).
- No hay campos de email ni de teléfono, y la validación rechaza cualquier campo que no esté en esta lista.

## Correrlo en tu computadora

```bash
npm run generar                  # arma data/testimonios.json desde data/testimonios/
python3 -m http.server 8080      # o cualquier servidor estático (npm run generar reescribe el bloque SEO de index.html)
# http://localhost:8080/                              muro real
# http://localhost:8080/?curso=testingai-vivo         muro de un curso
# http://localhost:8080/embed.html?curso=carrera-qa-ia
npm test                         # tests de las reglas
npm run validar                  # valida cada archivo
```

## Publicarlo

El repo público es [`Simonethg/testimonios`](https://github.com/Simonethg/testimonios). GitHub Pages está desactivado: el muro se publica solo en academiaqa.com y simonethg.com. Si cambia el nombre del repo, hay que actualizar `REPO_URL` en `assets/js/config.js`.

Conviene activar en **Settings → Branches** la regla de `main` que pide el check «Validar testimonios» en verde antes de unir.

### academiaqa.com/testimonios y simonethg.com/testimonios (Hostinger)

El mismo repo se publica en las dos URL, con el mismo contenido y la misma canónica (`https://academiaqa.com/testimonios`). Cambia el tema: AcademiaQA en academiaqa.com y la marca personal de SimonethG (con el logo de AcademiaQA al lado) en simonethg.com. Se arma con `npm run armar -- --sitio=academiaqa` o `--sitio=simonethg` y se sube a `public_html/testimonios/` de cada sitio, sin tocar el DNS, el CDN ni WordPress. No crees una página con el slug `testimonios`, porque la carpeta real la taparía. Pasos completos en [`docs/hospedar-en-academiaqa.md`](docs/hospedar-en-academiaqa.md).

## Buscadores y asistentes de IA

`npm run generar` escribe en `index.html`, entre las marcas `seo:inicio` y `seo:fin`:

- `canonical`, Open Graph y Twitter Card, a partir de `data/sitio.json`.
- JSON-LD con la organización (`EducationalOrganization`), la página (`CollectionPage`) y, por cada curso o evento que tenga mensajes, un `Course` o `Event` con sus `Review` reales (autor, fecha y texto).
- Una lista `<noscript>` con los mensajes, para quien no ejecuta JavaScript.

Nunca se generan calificaciones: no hay `aggregateRating` ni `reviewRating`, porque el muro no tiene puntajes (un test lo verifica). Si el curso o evento no tiene mensajes, no aparece.

## Usar los mensajes en otro sitio

En los ejemplos, `BASE` es `https://academiaqa.com/testimonios`.

### Opción 1: widget con iframe (lo más simple, sirve en WordPress)

En un bloque «HTML personalizado»:

```html
<iframe
  src="https://academiaqa.com/testimonios/embed.html?curso=testingai-vivo&lang=es&tema=claro&max=6"
  title="Mensajes de alumnos de TestingAI"
  loading="lazy"
  style="width:100%;border:0;min-height:420px"
  id="testimonios-aqa"></iframe>
<script>
  // Opcional: ajusta la altura del iframe a su contenido.
  window.addEventListener('message', function (e) {
    if (e.origin !== 'https://academiaqa.com') return;
    if (e.data && e.data.tipo === 'testimonios-academiaqa:altura') {
      document.getElementById('testimonios-aqa').style.height = e.data.altura + 'px';
    }
  });
</script>
```

Parámetros de `embed.html`:

| Parámetro | Valores | Para qué |
|---|---|---|
| `curso` | `testingai-vivo`, `carrera-qa-ia` (o cualquier id de `data/cursos.json`, o `otro`) | Muestra solo ese curso. Sin `curso`, muestra todos. |
| `lang` | `es`, `en` | Idioma de los textos del widget (los mensajes quedan como los escribió cada persona). |
| `tema` | `claro`, `oscuro` | Fuerza el modo. Sin `tema`, sigue la preferencia del sistema. |
| `max` | 1 a 24 | Cuántos mensajes mostrar (los más nuevos primero). Por defecto, 6. |
| `titulo` | `0` | Oculta el título del widget. |

Si el sitio tiene una Content Security Policy, tiene que permitir `frame-src https://academiaqa.com`.

### Opción 2: leer el JSON y pintarlo con el estilo del sitio

`data/testimonios.json` es una lista con todos los mensajes publicados, los más nuevos primero, y la genera la acción de Hostinger en cada cambio de `main`:

```html
<ul id="testimonios"></ul>
<script>
  fetch('https://academiaqa.com/testimonios/data/testimonios.json')
    .then(function (r) { return r.json(); })
    .then(function (lista) {
      var ul = document.getElementById('testimonios');
      lista
        .filter(function (t) { return t.curso === 'testingai-vivo' && t.consentimiento_publicar === true; })
        .slice(0, 6)
        .forEach(function (t) {
          var li = document.createElement('li');
          var p = document.createElement('p');
          p.textContent = t.mensaje;                 // siempre textContent, nunca innerHTML
          var autor = document.createElement('strong');
          autor.textContent = t.nombre_visible + (t.rol ? ' · ' + t.rol : '');
          li.append(p, autor);
          ul.append(li);
        });
    });
</script>
```

Aunque los datos ya pasaron la validación, el sitio que los muestre tiene que usar `textContent` (o el escapado de su plantilla) y filtrar por `consentimiento_publicar`.

## Privacidad

Solo se publica lo que la persona escribe: su nombre visible, su rol actual, su país y su mensaje. No se piden emails ni teléfonos, y la validación rechaza los mensajes que los incluyan. No hay anuncios, analítica ni rastreadores: la página no hace pedidos a ningún otro sitio. Para quitar un mensaje, alcanza con un Pull Request que borre su archivo.

## Calidad

- Accesibilidad: WCAG 2.2 AA, revisada con axe en escritorio y móvil, en modo claro y oscuro, también con las ventanas abiertas. Se usa con teclado (las ventanas retienen el foco, se cierran con Escape y lo devuelven al botón) y respeta `prefers-reduced-motion`.
- Scroll normal de la página: se pintan todas las tarjetas del curso elegido y se llega a las que no entran con la rueda, el dedo o el teclado (flechas, Re Pág, Espacio). No hay paginación ni contenedores con scroll propio, así que el zoom al 200 % y el reflujo a 320 px no pierden contenido.
- QR del pie: `assets/img/qr-mis-cursos.svg` (el mismo en los tres sitios) lleva a `https://academiaqa.com/instructor/simonethg/`, la página de cursos de SimonethG. Se muestra a 111 px (37 módulos con 4 de margen, 3 px por módulo). Si cambia la URL, se regenera con: `python3 -c "import segno; segno.make('<URL>', error='l', boost_error=False).save('assets/img/qr-mis-cursos.svg', border=4, omitsize=True, xmldecl=False, nl=False)"`. Abrir el muro con `?dejar=1` sigue mostrando «¿Cómo dejo mi mensaje?», pero el QR no usa ese parámetro.
- Seguridad: Content Security Policy sin scripts en línea, todo el texto de los alumnos se pinta con `textContent`, sin dependencias externas, y las acciones de GitHub corren con permisos mínimos y fijadas por SHA.
- Idiomas: español e inglés.

## Licencia

- **Código:** MIT (`LICENSE`).
- **Textos y mensajes:** Creative Commons Atribución 4.0 Internacional, CC BY 4.0 (`LICENSE-CONTENT`). Quien suma su mensaje acepta publicarlo bajo esa licencia. Para reutilizar un mensaje en otro sitio, cita su nombre visible y el muro.
- **Fuentes:** Roboto (SIL Open Font License 1.1, `assets/fonts/OFL-Roboto.txt`), Roboto Slab (Apache 2.0, `assets/fonts/LICENSE-Apache-2.0-Roboto-Slab.txt`), y Baloo 2, Jura y Caveat (SIL Open Font License 1.1, `assets/fonts/OFL-Baloo2.txt`, `OFL-Jura.txt` y `OFL-Caveat.txt`).
- **Marca:** el nombre y el logo de AcademiaQA (`assets/img/logo-academiaqa*.png`, iconos e imagen para redes) son de AcademiaQA. El nombre, el logo, el personaje y los iconos de SimonethG son de Simoneth Gomez. Ni unos ni otros están cubiertos por la licencia MIT.
