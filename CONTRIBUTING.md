# Cómo dejar tu mensaje en el muro de gratitud

Si pasaste por un curso o un evento de AcademiaQA, puedes dejar en pocas líneas qué te llevas. Cada mensaje es **un archivo nuevo** que sumas con un **Pull Request** en GitHub: Simoneth lo revisa y, cuando lo une, tu mensaje aparece en el muro. Desde el navegador no hace falta instalar nada.

De paso, practicas algo que en QA se usa todos los días: proponer un cambio, pasar una validación automática y esperar la revisión.

## 1. Arma tu archivo

Lo más fácil es tocar «Dejar mi mensaje» en el muro: eliges tu curso o evento, completas el formulario (todos los campos son obligatorios) y tocas «Preparar mi Pull Request». El formulario no envía nada: te da el nombre del archivo y su contenido. El botón «Dejar mi mensaje en GitHub» abre GitHub con el archivo nuevo ya completado. En GitHub, escribe un título corto como «Agrego mi mensaje al muro», deja marcada la opción «Create a new branch» y toca «Propose changes».

Si tu curso o evento no está en la lista, elige **Otro** y escribe cuál es en el campo que aparece (obligatorio, de 3 a 60 caracteres, sin links).

Si prefieres hacerlo a mano, el archivo va en la carpeta de tu curso o evento (o en `otro`):

```
data/testimonios/<curso>/<AAAA-MM-DD>-<tu-nombre>.json
```

Por ejemplo, `data/testimonios/testingai-vivo/2026-12-02-ana.json`, con este contenido:

```json
{
  "id": "2026-12-02-ana",
  "curso": "testingai-vivo",
  "cohorte": "2026-10",
  "fecha": "2026-12-02",
  "nombre_visible": "Ana",
  "rol": "QA Engineer",
  "pais": "AR",
  "mensaje": "Qué te llevas del curso, en 280 caracteres o menos.",
  "consentimiento_publicar": true
}
```

| Campo | ¿Es obligatorio? | Qué va |
|---|---|---|
| `id` | Sí | El nombre del archivo sin `.json`. |
| `curso` | Sí | El id de tu curso o evento, que está en `data/cursos.json` (por ejemplo `testingai-vivo` o `carrera-qa-ia`), o `otro`. Tiene que coincidir con la carpeta. |
| `curso_otro` | Solo con `"curso": "otro"` | El nombre de tu curso o evento, de 3 a 60 caracteres, sin links, HTML, email ni teléfono. |
| `cohorte` | Sí | La cohorte del curso (por ejemplo `2026-10`, o `asincronica`). Con `otro`, usa `general`. |
| `fecha` | Sí | La fecha de hoy, en formato `AAAA-MM-DD`. Tiene que coincidir con el comienzo del nombre del archivo. |
| `nombre_visible` | Sí | Cómo quieres aparecer: tu nombre, tu nombre y la inicial del apellido o un apodo. Hasta 40 caracteres. |
| `rol` | Sí (en mensajes nuevos) | Tu rol actual, en texto libre. Hasta 40 caracteres. Los archivos viejos sin este campo siguen siendo válidos. |
| `pais` | Sí (en mensajes nuevos) | Tu país, con su código de 2 letras en mayúscula (ISO 3166-1), por ejemplo `AR`, `MX` o `ES`. La lista está en `data/paises.json`. Los archivos viejos sin este campo siguen siendo válidos. |
| `mensaje` | Sí | Entre 10 y 280 caracteres. Sin email, teléfono, links ni los signos `<` y `>`. |
| `consentimiento_publicar` | Sí | Tiene que ser `true`: aceptas que tu mensaje se publique bajo la licencia CC BY 4.0. Sin eso, no se publica. |

## 2. Crea el archivo y el Pull Request

1. En GitHub, entra a la carpeta `data/testimonios/` y después a la de tu curso o evento. Toca **Add file → Create new file**. Como no tienes permiso para guardar directo, GitHub te ofrece crear tu propia copia del proyecto (un *fork*): acepta.
2. Escribe el nombre del archivo y pega el contenido.
3. Abajo de todo, elige «Create a new branch for this commit and start a pull request» y confirma.
4. Completa la plantilla del Pull Request y marca las casillas, incluida la de consentimiento.

Agrega **solo tu archivo nuevo**. Si el Pull Request cambia o borra otros archivos, la validación lo rechaza. Como cada persona suma su propio archivo, no hay choques entre Pull Requests.

## 3. Validación y revisión

El check «Validar testimonios» revisa tu archivo. Si sale en rojo, abre el detalle: dice qué corregir. Corrígelo en el mismo Pull Request y se vuelve a correr.

Simoneth revisa cada mensaje. Si lo aprueba, lo une y tu mensaje aparece en el muro y en las páginas de los cursos y eventos donde se muestra. Si hay que ajustar algo, te lo comenta en el Pull Request.

## Para probar en tu computadora (opcional)

Si clonaste el repo y tienes Node 22:

```bash
npm test          # tests de las reglas
npm run validar   # valida cada archivo de data/testimonios/
npm run generar   # arma data/testimonios.json para ver el muro con tu mensaje
```

`npm run generar` también reescribe el bloque SEO de `index.html`. Si lo corres solo para probar, no subas ese cambio en tu Pull Request: la validación rechaza cualquier archivo fuera de `data/testimonios/`.

## Licencia

Tu mensaje se publica bajo la licencia Creative Commons Atribución 4.0 (CC BY 4.0): cualquiera puede mostrarlo citando tu nombre visible. El código del muro es MIT.

## Privacidad

Solo se publica lo que escribes en tu archivo. No pongas email, teléfono ni otros datos de contacto: la validación los rechaza. Tu usuario de GitHub queda visible en el Pull Request. Si más adelante quieres que se quite tu mensaje, abre un Pull Request que borre tu archivo o escríbele a Simoneth por sus redes.
