import type { EventoGitHub, PerfilGitHub, RepoGitHub } from './github';
import type { Metricas } from './tipos';

// Cálculo das métricas do Wrapped. Roda uma vez, ao gerar ou atualizar, e o resultado vai para o banco.

const FUSO = 'America/Sao_Paulo';

const FAIXAS = [
  { nome: 'Madrugada (0h–6h)', inicio: 0, fim: 6 },
  { nome: 'Manhã (6h–12h)', inicio: 6, fim: 12 },
  { nome: 'Tarde (12h–18h)', inicio: 12, fim: 18 },
  { nome: 'Noite (18h–24h)', inicio: 18, fim: 24 },
];

const formatoDia = new Intl.DateTimeFormat('pt-BR', { timeZone: FUSO, weekday: 'long' });
const formatoHora = new Intl.DateTimeFormat('pt-BR', { timeZone: FUSO, hour: 'numeric', hourCycle: 'h23' });

// Devolve a chave mais frequente; em empate fica a que apareceu primeiro.
function maisFrequente(contagem: Map<string, number>): string {
  let melhor = '';
  let maior = -1;
  for (const [chave, total] of contagem) {
    if (total > maior) {
      melhor = chave;
      maior = total;
    }
  }
  return melhor;
}

function calcularRitmo(eventos: EventoGitHub[]): Metricas['ritmo'] {
  if (eventos.length === 0) return null;

  const dias = new Map<string, number>();
  const faixas = new Map<string, number>();

  for (const evento of eventos) {
    const data = new Date(evento.created_at);
    const dia = formatoDia.format(data);
    const hora = Number(formatoHora.format(data));
    const faixa = FAIXAS.find((f) => hora >= f.inicio && hora < f.fim)!.nome;

    dias.set(dia, (dias.get(dia) ?? 0) + 1);
    faixas.set(faixa, (faixas.get(faixa) ?? 0) + 1);
  }

  return {
    diaSemana: maisFrequente(dias),
    faixaHorario: maisFrequente(faixas),
    totalEventos: eventos.length,
  };
}

export function calcularMetricas(
  perfil: PerfilGitHub,
  repos: RepoGitHub[],
  eventos: EventoGitHub[],
): Metricas {
  const estrelas = repos.reduce((soma, repo) => soma + repo.stargazers_count, 0);

  // Linguagem principal de cada repositório → as 5 mais usadas.
  const porLinguagem = new Map<string, number>();
  for (const repo of repos) {
    if (repo.language) {
      porLinguagem.set(repo.language, (porLinguagem.get(repo.language) ?? 0) + 1);
    }
  }
  const linguagens = [...porLinguagem.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([nome, total]) => ({ nome, repositorios: total }));

  // Repositório com mais estrelas.
  const top = [...repos].sort((a, b) => b.stargazers_count - a.stargazers_count)[0];
  const destaque = top
    ? {
        nome: top.name,
        descricao: top.description,
        url: top.html_url,
        estrelas: top.stargazers_count,
        linguagem: top.language,
      }
    : null;

  return {
    perfil: {
      login: perfil.login,
      nome: perfil.name ?? perfil.login,
      avatar: perfil.avatar_url,
      url: perfil.html_url,
    },
    numeros: {
      repositorios: perfil.public_repos,
      seguidores: perfil.followers,
      estrelas,
    },
    linguagens,
    destaque,
    ritmo: calcularRitmo(eventos),
  };
}
