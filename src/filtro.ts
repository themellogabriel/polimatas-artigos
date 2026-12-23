// Regra do filtro. O app e o script do agente usam este mesmo arquivo.
export const CAMPOS = ['Filosofia e IA', 'Mente e IA', 'Psicologia e IA', 'Comunidade e IA', 'Comunidade', 'Conexão Animal e Pessoa', 'Tecnologia Futurística', 'IA e Princípios Bíblicos', 'Investimentos e Dinheiro'] as const;
export type Campo = (typeof CAMPOS)[number];
export type Marca = 'tese' | 'ressalva' | 'criterio';
export type Trecho = { t: string; m?: Marca };
export type Artigo = {
  id: string; titulo: string; autor: string; fonte: string; data: string; idioma: string; url: string;
  campo: Campo; minutos: number; pdf?: boolean;
  tipo?: 'cientifico'; // revista acadêmica com revisão por pares; sem o campo, é ensaio
  intro: Trecho[][]; pontos: string[];
  tese: { frase: string; contra: string };
  notas: { tese: number; autor: number; durabilidade: number; conversa: number; pratica: number };
  conferido: { link: boolean; autor: boolean; data: boolean; gratis: boolean };
  propaganda?: boolean; duvida?: string;
};
export const DATA_MINIMA = '2025-10-01';
export const PUBLICA = 11;
export const FILA = 10;
export function nota(a: Artigo): number {
  const n = a.notas;
  return n.tese * 2 + n.autor * 2 + n.durabilidade + n.conversa + n.pratica;
}
export function avaliar(a: Artigo): { destino: 'publica' | 'fila' | 'fora'; motivo: string } {
  const fora = (motivo: string) => ({ destino: 'fora' as const, motivo });
  const faltando = ['id', 'titulo', 'autor', 'fonte', 'data', 'url', 'campo'].filter((k) => !(a as any)?.[k]);
  if (faltando.length) return fora('falta ' + faltando.join(', '));
  if (!CAMPOS.includes(a.campo)) return fora('campo desconhecido');
  if (!/^https:\/\//.test(a.url)) return fora('link sem https');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(a.data) || a.data < DATA_MINIMA) return fora('data antes de outubro de 2025 ou inválida');
  if (a.propaganda) return fora('propaganda ou venda de curso');
  if (!a.notas || Object.values(a.notas).some((v) => ![0, 1, 2].includes(v)) || Object.keys(a.notas).length !== 5) return fora('notas devem ser 0, 1 ou 2');
  if (!a.conferido?.gratis) return fora('não abre de graça');
  if (!Array.isArray(a.intro) || !Array.isArray(a.pontos) || !a.tese?.frase || !(a.minutos > 0)) return fora('incompleto para mostrar no app');
  if (!a.intro.every((p) => Array.isArray(p) && p.every((t) => typeof t?.t === 'string')) || !a.pontos.every((p) => typeof p === 'string')) return fora('texto de apresentação mal formado');
  const total = nota(a);
  if (total < FILA) return fora(`nota ${total}, abaixo de ${FILA}`);
  const semConferir = !a.conferido.link || !a.conferido.autor || !a.conferido.data;
  if (semConferir) return { destino: 'fila', motivo: 'link, autor ou data sem conferir' };
  if (a.duvida) return { destino: 'fila', motivo: a.duvida };
  if (total < PUBLICA) return { destino: 'fila', motivo: `nota ${total}` };
  return { destino: 'publica', motivo: `nota ${total}` };
}
