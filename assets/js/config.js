// Dónde vive el repo público. Si se renombra, es lo único que hay que cambiar acá.
export const REPO_URL = 'https://github.com/Simonethg/testimonios';
// Abre el editor de GitHub para crear un archivo nuevo en la carpeta del curso.
// GitHub completa el nombre (filename) y el contenido (value) del archivo.
export const crearArchivoURL = (curso, nombre, contenido) => `${REPO_URL}/new/main/data/testimonios/${encodeURIComponent(curso)}?filename=${encodeURIComponent(nombre)}&value=${encodeURIComponent(contenido)}`;
export const GUIA_URL = `${REPO_URL}/blob/main/CONTRIBUTING.md`;
// QR del pie: abre el muro de ese mismo sitio con el formulario «Dejar mi mensaje» a la vista (?dejar=1).
// Los SVG se generan con la URL de `url`; si cambia, hay que regenerarlos (ver README).
export const QR_POR_SITIO = {
  academiaqa: { img: 'assets/img/qr-muro-academiaqa.svg', texto: 'academiaqa.com/testimonios', url: 'https://academiaqa.com/testimonios/?dejar=1' },
  simonethg: { img: 'assets/img/qr-muro-simonethg.svg', texto: 'simonethg.com/testimonios', url: 'https://simonethg.com/testimonios/?dejar=1' },
};
