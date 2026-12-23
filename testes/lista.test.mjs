import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { avaliar, CAMPOS } from '../src/filtro.ts';
const ler = (f) => JSON.parse(readFileSync(new URL('../content/' + f, import.meta.url)));
const artigos = ler('artigos.json');
test('todo artigo publicado passa no filtro', () => {
  for (const a of artigos) assert.equal(avaliar(a).destino, 'publica', a.id);
});
test('sem id ou link repetido', () => {
  const c = ler('candidatos.json');
  assert.equal(new Set(c.map((a) => a.id)).size, c.length);
  assert.equal(new Set(c.map((a) => a.url)).size, c.length);
});
test('nenhum campo fica vazio', () => {
  for (const campo of CAMPOS) assert.ok(artigos.some((a) => a.campo === campo), campo);
});
