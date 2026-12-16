import 'server-only';
import { cacheLife, cacheTag } from 'next/cache';
import { supabaseServidor } from './supabase';
import type { ContagemReacoes, ItemRanking, Metricas, Wrapped } from './tipos';

// Leituras e escritas do Wrapped no banco. Só rodam no servidor.

const LIMITE_RANKING = 10;

// Leitura direta do banco (sem cache): usada nas Server Actions e nas API Routes.
export async function lerWrapped(usuario: string): Promise<Wrapped | null> {
  const { data, error } = await supabaseServidor()
    .from('wrapped')
    .select('*')
    .eq('username', usuario)
    .order('year', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) throw new Error(`Erro ao ler o Wrapped: ${error.message}`);
  return data as Wrapped | null;
}

export async function contarReacoes(wrappedId: string): Promise<ContagemReacoes> {
  const { data, error } = await supabaseServidor()
    .from('reactions')
    .select('kind')
    .eq('wrapped_id', wrappedId);

  if (error) throw new Error(`Erro ao ler as reações: ${error.message}`);

  const contagem: ContagemReacoes = { fogo: 0, palmas: 0, uau: 0 };
  for (const linha of data as { kind: keyof ContagemReacoes }[]) {
    contagem[linha.kind] += 1;
  }
  return contagem;
}

// Wrapped + contagem de reações, para as páginas. Fica em cache até o updateTag('wrapped-' + usuario).
export async function buscarWrapped(
  usuario: string,
): Promise<{ wrapped: Wrapped; reacoes: ContagemReacoes } | null> {
  'use cache';
  cacheLife('hours');
  cacheTag(`wrapped-${usuario}`);

  const wrapped = await lerWrapped(usuario);
  if (!wrapped) return null;
  const reacoes = await contarReacoes(wrapped.id);
  return { wrapped, reacoes };
}

function paraItemRanking(
  linha: { username: string; year: number; data: Metricas },
  valor: number,
): ItemRanking {
  return {
    username: linha.username,
    year: linha.year,
    nome: linha.data.perfil.nome,
    avatar: linha.data.perfil.avatar,
    valor,
  };
}

export async function rankingMaisVistos(): Promise<ItemRanking[]> {
  'use cache';
  cacheLife('minutes');
  cacheTag('ranking');

  const { data, error } = await supabaseServidor()
    .from('wrapped')
    .select('username, year, data, views')
    .order('views', { ascending: false })
    .limit(LIMITE_RANKING);

  if (error) throw new Error(`Erro ao ler o ranking: ${error.message}`);
  return data.map((linha) => paraItemRanking(linha, linha.views));
}

export async function rankingMaisReagidos(): Promise<ItemRanking[]> {
  'use cache';
  cacheLife('minutes');
  cacheTag('ranking');

  const { data, error } = await supabaseServidor()
    .from('wrapped_reacoes')
    .select('username, year, data, total_reacoes')
    .order('total_reacoes', { ascending: false })
    .limit(LIMITE_RANKING);

  if (error) throw new Error(`Erro ao ler o ranking: ${error.message}`);
  return data.map((linha) => paraItemRanking(linha, linha.total_reacoes));
}

export async function salvarWrapped(usuario: string, ano: number, metricas: Metricas) {
  const { error } = await supabaseServidor()
    .from('wrapped')
    .upsert(
      { username: usuario, year: ano, data: metricas, updated_at: new Date().toISOString() },
      { onConflict: 'username,year' },
    );

  if (error) throw new Error(`Erro ao salvar o Wrapped: ${error.message}`);
}

export async function salvarReacao(wrappedId: string, tipo: keyof ContagemReacoes) {
  const { error } = await supabaseServidor()
    .from('reactions')
    .insert({ wrapped_id: wrappedId, kind: tipo });

  if (error) throw new Error(`Erro ao salvar a reação: ${error.message}`);
}

export async function registrarVisualizacao(wrappedId: string) {
  const { error } = await supabaseServidor().rpc('increment_views', { w: wrappedId });
  if (error) throw new Error(`Erro ao registrar a visualização: ${error.message}`);
}
