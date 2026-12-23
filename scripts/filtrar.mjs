// Uso: npm run filtrar            aplica a regra em content/candidatos.json
//      npm run filtrar -- --links  também confere se cada link abre
import { readFileSync, writeFileSync } from 'node:fs';
import { avaliar } from '../src/filtro.ts';
const ler = (f) => { try { return JSON.parse(readFileSync(new URL('../content/' + f, import.meta.url))); } catch (e) { if (e.code === 'ENOENT') return []; throw e; } };
const gravar = (f, v) => writeFileSync(new URL('../content/' + f, import.meta.url), JSON.stringify(v, null, 2) + '\n');
const candidatos = ler('candidatos.json');
const publicados = new Map(ler('artigos.json').map((a) => [a.id, a]));
const fila = [];
for (const a of candidatos) {
  if (process.argv.includes('--links')) {
    const abriu = await fetch(a.url, { redirect: 'follow', signal: AbortSignal.timeout(20000) }).then((r) => r.ok, () => false);
    a.conferido = { ...a.conferido, link: abriu };
  }
  const r = avaliar(a);
  console.log(r.destino.padEnd(8), r.motivo.padEnd(34), a.titulo);
  if (r.destino === 'publica') publicados.set(a.id, a);
  else publicados.delete(a.id);
  if (r.destino === 'fila') fila.push({ ...a, motivo: r.motivo });
}
gravar('artigos.json', [...publicados.values()].sort((x, y) => y.data.localeCompare(x.data)));
gravar('fila.json', fila);
console.log(`\n${publicados.size} no app, ${fila.length} na fila`);
