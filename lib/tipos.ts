// Tipos compartilhados entre servidor e cliente (sem segredos).

export type ReacaoTipo = 'fogo' | 'palmas' | 'uau';

export type Metricas = {
  perfil: {
    login: string;
    nome: string;
    avatar: string;
    url: string;
  };
  numeros: {
    repositorios: number;
    seguidores: number;
    estrelas: number;
  };
  linguagens: { nome: string; repositorios: number }[];
  destaque: {
    nome: string;
    descricao: string | null;
    url: string;
    estrelas: number;
    linguagem: string | null;
  } | null;
  ritmo: {
    diaSemana: string;
    faixaHorario: string;
    totalEventos: number;
  } | null;
};

export type Wrapped = {
  id: string;
  username: string;
  year: number;
  data: Metricas;
  views: number;
  created_at: string;
  updated_at: string;
};

export type ContagemReacoes = Record<ReacaoTipo, number>;

export type ItemRanking = {
  username: string;
  year: number;
  nome: string;
  avatar: string;
  valor: number;
};
