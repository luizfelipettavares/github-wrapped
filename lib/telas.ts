// Ordem e nomes das telas da retrospectiva (usado no servidor e no player).

export const TELAS = [
  { slug: 'numeros', titulo: 'Números do ano' },
  { slug: 'linguagens', titulo: 'Linguagens' },
  { slug: 'destaque', titulo: 'Repositório destaque' },
  { slug: 'ritmo', titulo: 'Ritmo' },
  { slug: 'resumo', titulo: 'Resumo' },
] as const;

export type TelaSlug = (typeof TELAS)[number]['slug'];

// Tempo de cada tela no avanço automático do player ([N] segundos no enunciado).
export const SEGUNDOS_POR_TELA = 7;

export function telaValida(slug: string): slug is TelaSlug {
  return TELAS.some((t) => t.slug === slug);
}

export const REACOES = [
  { tipo: 'fogo', emoji: '🔥', rotulo: 'Fogo' },
  { tipo: 'palmas', emoji: '👏', rotulo: 'Palmas' },
  { tipo: 'uau', emoji: '😮', rotulo: 'Uau' },
] as const;

// Regra de nome de usuário do GitHub: até 39 caracteres, letras, números e
// hífens simples, sem começar nem terminar com hífen.
const USUARIO_REGEX = /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i;

export function usuarioValido(usuario: string): boolean {
  return USUARIO_REGEX.test(usuario);
}

// "1 reação", "2 reações".
export function plural(total: number, singular: string, pluralForma: string): string {
  return `${new Intl.NumberFormat('pt-BR').format(total)} ${total === 1 ? singular : pluralForma}`;
}
