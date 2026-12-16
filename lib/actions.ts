'use server';

import { updateTag } from 'next/cache';
import { redirect } from 'next/navigation';
import {
  buscarEventos,
  buscarEventosSemCache,
  buscarPerfil,
  buscarPerfilSemCache,
  buscarRepos,
  buscarReposSemCache,
} from './github';
import { calcularMetricas } from './metrics';
import { REACOES, usuarioValido } from './telas';
import type { ReacaoTipo } from './tipos';
import { lerWrapped, salvarReacao, salvarWrapped } from './wrapped';

export type EstadoForm = {
  erro?: string;
  mensagem?: string;
};

function normalizar(valor: FormDataEntryValue | null): string {
  return String(valor ?? '').trim().replace(/^@/, '').toLowerCase();
}

// Gera o Wrapped: busca no GitHub, calcula, salva no banco e redireciona para a capa.
export async function gerarWrapped(_anterior: EstadoForm, formData: FormData): Promise<EstadoForm> {
  const usuario = normalizar(formData.get('usuario'));

  if (!usuarioValido(usuario)) {
    return { erro: 'Digite um nome de usuário do GitHub válido.' };
  }

  const ano = new Date().getFullYear();
  const existente = await lerWrapped(usuario);

  // Se o Wrapped do ano já existe, só abre (poupa o limite da API do GitHub).
  if (!existente || existente.year !== ano) {
    let dados;
    try {
      const perfil = await buscarPerfil(usuario);
      if (!perfil) {
        return { erro: `O usuário "${usuario}" não existe no GitHub.` };
      }
      const [repos, eventos] = await Promise.all([buscarRepos(usuario), buscarEventos(usuario)]);
      dados = calcularMetricas(perfil, repos, eventos);
    } catch {
      // Em produção, o erro que sai de uma função com 'use cache' chega sem a mensagem original,
      // então a falha da API e o limite de requisições (403/429) caem aqui juntos.
      return {
        erro: 'Não foi possível consultar o GitHub agora (falha na API ou limite de requisições). Tente de novo em alguns minutos.',
      };
    }

    await salvarWrapped(usuario, ano, dados);
    updateTag(`wrapped-${usuario}`);
    updateTag('ranking');
  }

  redirect(`/${usuario}`);
}

// Atualizar: busca de novo no GitHub (sem cache), regrava e atualiza o que está em cache.
export async function atualizarWrapped(usuario: string): Promise<void> {
  usuario = normalizar(usuario);
  if (!usuarioValido(usuario)) throw new Error('Usuário inválido.');

  const perfil = await buscarPerfilSemCache(usuario);
  if (!perfil) throw new Error(`O usuário "${usuario}" não existe no GitHub.`);

  const [repos, eventos] = await Promise.all([
    buscarReposSemCache(usuario),
    buscarEventosSemCache(usuario),
  ]);
  await salvarWrapped(usuario, new Date().getFullYear(), calcularMetricas(perfil, repos, eventos));

  updateTag(`github-${usuario}`);
  updateTag(`wrapped-${usuario}`);
  updateTag('ranking');
}

// Reação de um visitante (fogo, palmas, uau).
export async function reagir(_anterior: EstadoForm, formData: FormData): Promise<EstadoForm> {
  const usuario = normalizar(formData.get('usuario'));
  const tipo = String(formData.get('tipo') ?? '');

  if (!usuarioValido(usuario)) return { erro: 'Usuário inválido.' };
  if (!REACOES.some((r) => r.tipo === tipo)) return { erro: 'Reação inválida.' };

  const wrapped = await lerWrapped(usuario);
  if (!wrapped) return { erro: 'Wrapped não encontrado.' };

  await salvarReacao(wrapped.id, tipo as ReacaoTipo);

  updateTag(`wrapped-${usuario}`);
  updateTag('ranking');

  return { mensagem: 'Reação registrada!' };
}
