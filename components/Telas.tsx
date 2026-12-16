import type { ReactNode } from 'react';
import Link from 'next/link';
import { Reacoes } from './Reacoes';
import { plural, type TelaSlug } from '@/lib/telas';
import type { ContagemReacoes, Wrapped } from '@/lib/tipos';

// Conteúdo de cada tela da retrospectiva (Server Components: só leem o que veio do banco).

const fundo: Record<TelaSlug, string> = {
  numeros: 'from-fuchsia-600 to-indigo-700',
  linguagens: 'from-emerald-500 to-teal-800',
  destaque: 'from-amber-500 to-rose-700',
  ritmo: 'from-sky-500 to-violet-800',
  resumo: 'from-rose-500 to-fuchsia-800',
};

const numero = new Intl.NumberFormat('pt-BR');

function Moldura({ tela, children }: { tela: TelaSlug; children: ReactNode }) {
  return (
    <section className={`flex flex-1 flex-col justify-center gap-6 bg-gradient-to-br px-7 pb-6 pt-12 ${fundo[tela]}`}>
      {children}
    </section>
  );
}

function Numeros({ wrapped }: { wrapped: Wrapped }) {
  const { numeros } = wrapped.data;
  const itens = [
    { rotulo: 'repositórios públicos', valor: numeros.repositorios },
    { rotulo: 'seguidores', valor: numeros.seguidores },
    { rotulo: 'estrelas recebidas', valor: numeros.estrelas },
  ];
  return (
    <Moldura tela="numeros">
      <h2 className="text-sm font-semibold uppercase tracking-widest text-white/80">Números de {wrapped.year}</h2>
      <ul className="flex flex-col gap-5">
        {itens.map((item) => (
          <li key={item.rotulo}>
            <p className="text-6xl font-black tabular-nums">{numero.format(item.valor)}</p>
            <p className="text-lg text-white/85">{item.rotulo}</p>
          </li>
        ))}
      </ul>
    </Moldura>
  );
}

function Linguagens({ wrapped }: { wrapped: Wrapped }) {
  const { linguagens } = wrapped.data;
  const maior = linguagens[0]?.repositorios ?? 1;
  return (
    <Moldura tela="linguagens">
      <h2 className="text-sm font-semibold uppercase tracking-widest text-white/80">Linguagens</h2>
      {linguagens.length === 0 ? (
        <p className="text-2xl font-bold">Nenhum repositório com linguagem definida.</p>
      ) : (
        <>
          <p className="text-3xl font-black leading-tight">
            Sua linguagem principal é <span className="underline decoration-4">{linguagens[0].nome}</span>
          </p>
          <ol className="flex flex-col gap-3">
            {linguagens.map((l, i) => (
              <li key={l.nome}>
                <div className="flex justify-between text-sm font-semibold">
                  <span>
                    {i + 1}. {l.nome}
                  </span>
                  <span>
                    {l.repositorios} {l.repositorios === 1 ? 'repositório' : 'repositórios'}
                  </span>
                </div>
                <div className="mt-1 h-2 rounded-full bg-white/20">
                  <div className="h-full rounded-full bg-white" style={{ width: `${(l.repositorios / maior) * 100}%` }} />
                </div>
              </li>
            ))}
          </ol>
          <p className="text-xs text-white/70">Pela linguagem principal de cada repositório público.</p>
        </>
      )}
    </Moldura>
  );
}

function Destaque({ wrapped }: { wrapped: Wrapped }) {
  const { destaque } = wrapped.data;
  return (
    <Moldura tela="destaque">
      <h2 className="text-sm font-semibold uppercase tracking-widest text-white/80">Repositório destaque</h2>
      {!destaque ? (
        <p className="text-2xl font-bold">Nenhum repositório público ainda.</p>
      ) : (
        <>
          <p className="break-words text-4xl font-black">{destaque.nome}</p>
          <p className="text-5xl font-black tabular-nums">
            ★ {numero.format(destaque.estrelas)}
          </p>
          {destaque.descricao && <p className="text-lg text-white/90">{destaque.descricao}</p>}
          {destaque.linguagem && <p className="text-sm text-white/80">{destaque.linguagem}</p>}
          <a
            href={destaque.url}
            target="_blank"
            rel="noreferrer"
            className="self-start rounded-full bg-white px-5 py-2 font-semibold text-zinc-900"
          >
            Ver no GitHub
          </a>
        </>
      )}
    </Moldura>
  );
}

function Ritmo({ wrapped }: { wrapped: Wrapped }) {
  const { ritmo } = wrapped.data;
  return (
    <Moldura tela="ritmo">
      <h2 className="text-sm font-semibold uppercase tracking-widest text-white/80">Ritmo</h2>
      {!ritmo ? (
        <p className="text-2xl font-bold">Nenhuma atividade pública nos últimos 30 dias.</p>
      ) : (
        <>
          <div>
            <p className="text-lg text-white/85">Dia com mais atividade</p>
            <p className="text-5xl font-black capitalize">{ritmo.diaSemana}</p>
          </div>
          <div>
            <p className="text-lg text-white/85">Faixa de horário favorita</p>
            <p className="text-4xl font-black">{ritmo.faixaHorario}</p>
          </div>
          <p className="text-sm text-white/80">Com base em {ritmo.totalEventos} eventos públicos.</p>
        </>
      )}
      <p className="rounded-xl bg-black/25 p-3 text-xs text-white/85">
        A API de eventos do GitHub só devolve os últimos 30 dias de atividade (até 300 eventos), então esta tela mostra o
        ritmo recente, não o do ano todo. Horários no fuso de Brasília.
      </p>
    </Moldura>
  );
}

function Resumo({ wrapped, reacoes }: { wrapped: Wrapped; reacoes: ContagemReacoes }) {
  const { perfil, numeros, linguagens, destaque, ritmo } = wrapped.data;
  const totalReacoes = reacoes.fogo + reacoes.palmas + reacoes.uau;
  return (
    <Moldura tela="resumo">
      <div className="rounded-3xl bg-black/30 p-5 ring-1 ring-white/20">
        <div className="flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={perfil.avatar} alt="" width={56} height={56} className="h-14 w-14 rounded-full" />
          <div>
            <p className="text-xl font-black">{perfil.nome}</p>
            <p className="text-sm text-white/75">
              @{perfil.login} · Wrapped {wrapped.year}
            </p>
          </div>
        </div>
        <dl className="mt-5 grid grid-cols-2 gap-4 text-sm">
          <div>
            <dt className="text-white/70">Repositórios</dt>
            <dd className="text-2xl font-black tabular-nums">{numero.format(numeros.repositorios)}</dd>
          </div>
          <div>
            <dt className="text-white/70">Estrelas</dt>
            <dd className="text-2xl font-black tabular-nums">{numero.format(numeros.estrelas)}</dd>
          </div>
          <div>
            <dt className="text-white/70">Linguagem</dt>
            <dd className="text-lg font-bold">{linguagens[0]?.nome ?? '—'}</dd>
          </div>
          <div>
            <dt className="text-white/70">Destaque</dt>
            <dd className="truncate text-lg font-bold">{destaque?.nome ?? '—'}</dd>
          </div>
          <div className="col-span-2">
            <dt className="text-white/70">Ritmo (últimos 30 dias)</dt>
            <dd className="text-lg font-bold capitalize">
              {ritmo ? `${ritmo.diaSemana}, ${ritmo.faixaHorario.split(' ')[0].toLowerCase()}` : '—'}
            </dd>
          </div>
        </dl>
        <p className="mt-4 text-sm text-white/80">
          {plural(wrapped.views, 'visualização', 'visualizações')} · {plural(totalReacoes, 'reação', 'reações')}
        </p>
      </div>

      <Reacoes usuario={wrapped.username} contagem={reacoes} />

      <Link
        href={`/${wrapped.username}/compartilhar`}
        className="self-center rounded-full bg-white px-6 py-2.5 font-semibold text-zinc-900"
      >
        Compartilhar
      </Link>
    </Moldura>
  );
}

export function TelaConteudo({
  tela,
  wrapped,
  reacoes,
}: {
  tela: TelaSlug;
  wrapped: Wrapped;
  reacoes: ContagemReacoes;
}) {
  switch (tela) {
    case 'numeros':
      return <Numeros wrapped={wrapped} />;
    case 'linguagens':
      return <Linguagens wrapped={wrapped} />;
    case 'destaque':
      return <Destaque wrapped={wrapped} />;
    case 'ritmo':
      return <Ritmo wrapped={wrapped} />;
    case 'resumo':
      return <Resumo wrapped={wrapped} reacoes={reacoes} />;
  }
}
