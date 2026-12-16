import 'server-only';
import { cacheLife, cacheTag } from 'next/cache';

// Chamadas à API REST do GitHub. Só rodam no servidor: o token nunca vai para o navegador.

const API = 'https://api.github.com';

export type PerfilGitHub = {
  login: string;
  name: string | null;
  avatar_url: string;
  html_url: string;
  followers: number;
  public_repos: number;
};

export type RepoGitHub = {
  name: string;
  description: string | null;
  html_url: string;
  stargazers_count: number;
  language: string | null;
};

export type EventoGitHub = {
  type: string;
  created_at: string;
};

// Erro de falha ou limite de requisições da API (403/429). Ele sobe até o error.tsx.
export class ErroGitHub extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
    this.name = 'ErroGitHub';
  }
}

async function chamarGitHub<T>(caminho: string): Promise<T | null> {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
  };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }

  const resposta = await fetch(`${API}${caminho}`, { headers });

  if (resposta.status === 404) return null;

  if (resposta.status === 403 || resposta.status === 429) {
    throw new ErroGitHub(
      'Limite de requisições da API do GitHub atingido. Tente de novo mais tarde.',
      resposta.status,
    );
  }

  if (!resposta.ok) {
    throw new ErroGitHub(`A API do GitHub respondeu ${resposta.status}.`, resposta.status);
  }

  return (await resposta.json()) as T;
}

// ---- Versões sem cache (usadas pelo botão Atualizar, que precisa de dados novos) ----

export async function buscarPerfilSemCache(usuario: string) {
  return chamarGitHub<PerfilGitHub>(`/users/${encodeURIComponent(usuario)}`);
}

export async function buscarReposSemCache(usuario: string) {
  const repos: RepoGitHub[] = [];
  // per_page=100; segue as páginas para somar as estrelas de todos os repositórios.
  for (let pagina = 1; pagina <= 10; pagina++) {
    const lote = await chamarGitHub<RepoGitHub[]>(
      `/users/${encodeURIComponent(usuario)}/repos?per_page=100&page=${pagina}`,
    );
    if (!lote) break;
    repos.push(...lote);
    if (lote.length < 100) break;
  }
  return repos;
}

export async function buscarEventosSemCache(usuario: string) {
  const eventos: EventoGitHub[] = [];
  // A API de eventos devolve no máximo 300 eventos (3 páginas de 100) dos últimos 30 dias.
  for (let pagina = 1; pagina <= 3; pagina++) {
    const lote = await chamarGitHub<EventoGitHub[]>(
      `/users/${encodeURIComponent(usuario)}/events/public?per_page=100&page=${pagina}`,
    );
    if (!lote) break;
    eventos.push(...lote);
    if (lote.length < 100) break;
  }
  return eventos;
}

// ---- Versões com cache ('use cache' + cacheLife + cacheTag) ----

export async function buscarPerfil(usuario: string) {
  'use cache';
  cacheLife('hours');
  cacheTag(`github-${usuario}`);
  return buscarPerfilSemCache(usuario);
}

export async function buscarRepos(usuario: string) {
  'use cache';
  cacheLife('hours');
  cacheTag(`github-${usuario}`);
  return buscarReposSemCache(usuario);
}

export async function buscarEventos(usuario: string) {
  'use cache';
  cacheLife('hours');
  cacheTag(`github-${usuario}`);
  return buscarEventosSemCache(usuario);
}
