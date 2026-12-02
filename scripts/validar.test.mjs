// Tests de las reglas (particiones de equivalencia y valores límite). Correr: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import { validarTestimonio, validarLista, publicables, limpiarTexto, LIMITES } from '../assets/js/validar.js';

const ctx = { cursos: ['testingai-vivo', 'carrera-qa-ia'], paises: ['AR', 'MX', 'ES'], hoy: '2026-11-23' };
const base = () => ({
  id: 'ana-clase-08', curso: 'testingai-vivo', cohorte: '2026-10', fecha: '2026-11-23',
  nombre_visible: 'Ana', rol: 'QA Engineer', pais: 'AR',
  mensaje: 'Aprendí a investigar un bug con SQL.', consentimiento_publicar: true,
});

test('entrada correcta pasa', () => assert.deepEqual(validarTestimonio(base(), ctx), []));
test('mensaje de 280 pasa y de 281 no', () => {
  assert.deepEqual(validarTestimonio({ ...base(), mensaje: 'a'.repeat(LIMITES.mensajeMax) }, ctx), []);
  assert.equal(validarTestimonio({ ...base(), mensaje: 'a'.repeat(LIMITES.mensajeMax + 1) }, ctx).length, 1);
});
test('mensaje de 9 no pasa y de 10 sí', () => {
  assert.equal(validarTestimonio({ ...base(), mensaje: 'a'.repeat(9) }, ctx).length, 1);
  assert.deepEqual(validarTestimonio({ ...base(), mensaje: 'a'.repeat(10) }, ctx), []);
});
test('sin consentimiento no se publica', () => {
  assert.ok(validarTestimonio({ ...base(), consentimiento_publicar: false }, ctx).length);
  assert.equal(publicables([{ ...base(), consentimiento_publicar: false }], ctx).length, 0);
});
test('rechaza email, teléfono, links y HTML', () => {
  for (const m of ['escribime a ana@mail.com ya', 'llamame al +54 11 5555 5555', 'mirá https://x.com/a', 'hola <img src=x onerror=alert(1)>']) {
    assert.ok(validarTestimonio({ ...base(), mensaje: m }, ctx).length, m);
  }
});
test('rechaza campos extra, curso desconocido y fecha futura', () => {
  assert.ok(validarTestimonio({ ...base(), email: 'x' }, ctx).length);
  assert.ok(validarTestimonio({ ...base(), curso: 'otro' }, ctx).length);
  assert.ok(validarTestimonio({ ...base(), fecha: '2026-11-24' }, ctx).length);
  assert.ok(validarTestimonio({ ...base(), fecha: '2026-02-30' }, ctx).length);
});
test('país: código ISO conocido pasa; minúsculas, desconocido o nombre completo no', () => {
  assert.deepEqual(validarTestimonio({ ...base(), pais: 'MX' }, ctx), []);
  for (const p of ['ar', 'ZZ', 'Argentina', '']) assert.ok(validarTestimonio({ ...base(), pais: p }, ctx).length, p);
});
test('rol: texto libre de hasta 40; 41 no pasa; sin links ni email', () => {
  assert.deepEqual(validarTestimonio({ ...base(), rol: 'a'.repeat(LIMITES.rolMax) }, ctx), []);
  assert.equal(validarTestimonio({ ...base(), rol: 'a'.repeat(LIMITES.rolMax + 1) }, ctx).length, 1);
  assert.ok(validarTestimonio({ ...base(), rol: 'qa@mail.com' }, ctx).length);
});

test('el país es obligatorio en el formato nuevo; un rol ausente se admite', () => {
  const { rol, ...sinRol } = base();
  const { pais, ...sinPais } = base();
  assert.deepEqual(validarTestimonio(sinRol, ctx), [], 'sin rol, con país, sigue siendo válido');
  assert.ok(validarTestimonio(sinPais, ctx).some((e) => e.startsWith('pais:')), 'falta pais');
  assert.ok(validarTestimonio({ ...base(), rol: '' }, ctx).length, 'rol vacío');
});
test('archivo viejo sin rol ni país sigue siendo válido', () => {
  const { rol, pais, ...resto } = base();
  assert.deepEqual(validarTestimonio(resto, ctx), []);
});
test('formato viejo (rol_o_pais y clase_relacionada) sigue siendo válido', () => {
  const { rol, pais, ...resto } = base();
  assert.deepEqual(validarTestimonio({ ...resto, rol_o_pais: 'QA · Argentina', clase_relacionada: 'clase-08' }, ctx), []);
  assert.ok(validarTestimonio({ ...resto, clase_relacionada: 'Clase 8!' }, ctx).length);
});
test('curso «otro»: exige curso_otro (3 a 60), sin links ni HTML ni espacios de más', () => {
  const otro = { ...base(), curso: 'otro', curso_otro: 'Meetup QA Rosario' };
  assert.deepEqual(validarTestimonio(otro, ctx), []);
  const { curso_otro, ...sin } = otro;
  assert.ok(validarTestimonio(sin, ctx).length, 'falta curso_otro');
  for (const v of ['ab', 'a'.repeat(LIMITES.otroMax + 1), 'https://x.com', 'Meetup <b>', ' Meetup', 'Meetup  QA', 'a@b.com']) {
    assert.ok(validarTestimonio({ ...otro, curso_otro: v }, ctx).length, v);
  }
  assert.deepEqual(validarTestimonio({ ...otro, curso_otro: 'a'.repeat(LIMITES.otroMax) }, ctx), []);
});
test('curso_otro con un curso de la lista no se permite', () => assert.ok(validarTestimonio({ ...base(), curso_otro: 'Otro curso' }, ctx).length));
test('limpiarTexto saca caracteres de control y espacios repetidos', () => {
  assert.equal(limpiarTexto('  Meetup\u0000  QA\n\tRosario \u200b'), 'Meetup QA Rosario');
});
test('ids repetidos se marcan', () => assert.equal(validarLista([base(), base()], ctx).length, 1));
test('archivo que no es lista', () => assert.equal(validarLista({}, ctx).length, 1));

import { validarRuta } from '../assets/js/validar.js';
const ruta = 'data/testimonios/testingai-vivo/2026-11-23-ana.json';
const conRuta = () => ({ ...base(), id: '2026-11-23-ana' });
test('ruta correcta pasa', () => assert.deepEqual(validarRuta(ruta, conRuta()), []));
test('carpeta distinta del curso falla', () => assert.ok(validarRuta('data/testimonios/carrera-qa-ia/2026-11-23-ana.json', conRuta()).length));
test('id distinto del nombre de archivo falla', () => assert.ok(validarRuta(ruta, base()).length));
test('fecha del nombre distinta del campo falla', () => assert.ok(validarRuta('data/testimonios/testingai-vivo/2026-11-22-ana.json', { ...conRuta(), id: '2026-11-22-ana' }).length));
test('ruta fuera de data/testimonios falla', () => {
  assert.ok(validarRuta('data/otro/2026-11-23-ana.json', conRuta()).length);
  assert.ok(validarRuta('data/testimonios/testingai-vivo/../../index.html', conRuta()).length);
});
