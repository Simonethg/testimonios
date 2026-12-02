// Tests de los datos para buscadores e IA (JSON-LD, canonical, Open Graph). Correr: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { construirJsonLd, aplicar } from './generar-seo.mjs';
import { leerJSON, raiz } from './datos.mjs';

const sitio = await leerJSON('data/sitio.json');
const cursos = await leerJSON('data/cursos.json');
const msg = (extra = {}) => ({
  id: '2026-12-02-ana', curso: 'testingai-vivo', cohorte: '2026-10', fecha: '2026-12-02',
  nombre_visible: 'Ana', rol: 'QA', pais: 'AR', mensaje: 'Aprendí a revisar con criterio lo que propone la IA.', consentimiento_publicar: true, ...extra,
});

test('sin mensajes no hay reseñas ni cursos inventados', () => {
  const g = construirJsonLd(sitio, cursos, [])['@graph'];
  assert.deepEqual(g.map((n) => n['@type']), ['EducationalOrganization', ['WebPage', 'CollectionPage']]);
});
test('con mensajes: una reseña por mensaje, colgada de su curso, sin calificaciones', () => {
  const json = construirJsonLd(sitio, cursos, [msg(), msg({ id: 'x', curso: 'carrera-qa-ia', nombre_visible: 'Luis' })], { AR: 'Argentina' });
  const texto = JSON.stringify(json);
  assert.ok(!/aggregateRating|reviewRating|ratingValue/.test(texto), 'nunca se inventan calificaciones');
  const cursosLd = json['@graph'].filter((n) => n['@type'] === 'Course');
  assert.equal(cursosLd.length, 2);
  assert.equal(cursosLd[0].review[0].author.name, 'Ana');
  assert.equal(cursosLd[0].review[0].author.homeLocation.name, 'Argentina');
});
test('un curso sin mensajes no aparece', () => {
  const g = construirJsonLd(sitio, cursos, [msg()])['@graph'];
  assert.equal(g.filter((n) => n['@type'] === 'Course').length, 1);
});
test('un evento se publica como Event', () => {
  const evento = [...cursos, { id: 'meetup', tipo: 'evento', nombre: { es: 'Meetup QA', en: 'QA Meetup' } }];
  const g = construirJsonLd(sitio, evento, [msg({ curso: 'meetup' })])['@graph'];
  assert.equal(g.filter((n) => n['@type'] === 'Event').length, 1);
});
test('el texto de un alumno no puede cerrar el script ni el HTML', async () => {
  const html = await readFile(new URL('index.html', raiz), 'utf8');
  const salida = aplicar(html, sitio, cursos, [msg({ mensaje: 'hola </script><img src=x onerror=alert(1)>' })], { AR: 'Argentina' });
  const ld = salida.slice(salida.indexOf('application/ld+json'), salida.indexOf('<!-- seo:fin -->'));
  assert.ok(!ld.includes('</script><img'));
  assert.ok(!salida.includes('<img src=x'));
});
test('mensajes de «otro» llevan el nombre escrito como itemReviewed, sin calificaciones', () => {
  const g = construirJsonLd(sitio, cursos, [msg({ curso: 'otro', curso_otro: 'Meetup QA Rosario' }), msg({ id: 'y', curso: 'otro', curso_otro: 'Meetup QA Rosario' })])['@graph'];
  const o = g.filter((n) => n['@type'] === 'Review');
  assert.equal(o.length, 2);
  assert.equal(o[0].itemReviewed.name, 'Meetup QA Rosario');
  assert.ok(!/Rating/.test(JSON.stringify(g)));
});
test('index.html está al día con data/ (canonical, og:url y JSON-LD generados)', async () => {
  const html = await readFile(new URL('index.html', raiz), 'utf8');
  const mensajes = await leerJSON('data/testimonios.json');
  const codigos = await leerJSON('data/paises.json');
  const dn = new Intl.DisplayNames('es', { type: 'region' });
  const esperado = aplicar(html, sitio, cursos, mensajes, Object.fromEntries(codigos.map((c) => [c, dn.of(c)])));
  assert.equal(html, esperado, 'corre npm run generar');
  assert.match(html, new RegExp(`<link rel="canonical" href="${sitio.url_canonica}">`));
  assert.match(html, new RegExp(`<meta property="og:url" content="${sitio.url_canonica}">`));
});
test('data/cursos.json: ids únicos, tipo válido, tono 0 a 3 y nombres en es y en', () => {
  const ids = new Set();
  for (const c of cursos) {
    assert.ok(/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(c.id), c.id);
    assert.notEqual(c.id, 'otro', '«otro» está reservado para el campo de texto libre');
    assert.ok(!ids.has(c.id)); ids.add(c.id);
    assert.ok(['curso', 'evento'].includes(c.tipo), `${c.id}: tipo`);
    if ('tono' in c) assert.ok(Number.isInteger(c.tono) && c.tono >= 0 && c.tono <= 3, `${c.id}: tono`);
    assert.ok(c.nombre.es && c.nombre.en, `${c.id}: nombre es/en`);
  }
});
