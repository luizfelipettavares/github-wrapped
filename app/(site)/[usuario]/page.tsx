import type { ReactNode } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { atualizarWrapped } from '@/lib/actions';
import { buscarPerfil } from '@/lib/github';
import { TELAS } from '@/lib/telas';
import { buscarWrapped } from '@/lib/wrapped';

// Capa: avatar, nome, ano e botão "Começar".

export default async function CapaPage({ params }: PageProps<'/[usuario]'>) {
  const usuario = (await params).usuario.toLowerCase();
  const resultado = await buscarWrapped(usuario);

  if (!resultado) {
    // Ainda não há Wrapped salvo: confere no GitHub se o usuário existe (404 → notFound()).
    const perfil = await buscarPerfil(usuario);
    if (!perfil) notFound();

    return (
      <Capa avatar={perfil.avatar_url} nome={perfil.name ?? perfil.login} login={perfil.login}>
        <p className="text-white/80">Este usuário ainda não tem Wrapped.</p>
        <form action={atualizarWrapped.bind(null, usuario)}>
          <button type="submit" className="rounded-full bg-white px-8 py-3 text-lg font-bold text-zinc-900">
            Gerar Wrapped
          </button>
        </form>
      </Capa>
    );
  }

  const { wrapped } = resultado;
  const { perfil } = wrapped.data;

  return (
    <Capa avatar={perfil.avatar} nome={perfil.nome} login={perfil.login} ano={wrapped.year}>
      <Link
        href={`/${wrapped.username}/${TELAS[0].slug}`}
        className="rounded-full bg-white px-10 py-3 text-lg font-bold text-zinc-900 transition hover:scale-105"
      >
        Começar
      </Link>
      <form action={atualizarWrapped.bind(null, wrapped.username)} className="flex flex-col items-center gap-1">
        <button type="submit" className="text-sm text-white/80 underline hover:text-white">
          Atualizar dados do GitHub
        </button>
        <span className="text-xs text-white/60">
          Atualizado em {new Date(wrapped.updated_at).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' })}
        </span>
      </form>
    </Capa>
  );
}

function Capa({
  avatar,
  nome,
  login,
  ano,
  children,
}: {
  avatar: string;
  nome: string;
  login: string;
  ano?: number;
  children: ReactNode;
}) {
  return (
    <main className="flex flex-1 items-center justify-center p-4">
      <section className="flex h-[min(88vh,780px)] w-full max-w-[440px] flex-col items-center justify-center gap-6 rounded-3xl bg-gradient-to-br from-fuchsia-600 via-violet-700 to-indigo-900 p-8 text-center shadow-2xl">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={avatar} alt={`Avatar de ${nome}`} width={128} height={128} className="h-32 w-32 rounded-full ring-4 ring-white/80" />
        <div>
          <h1 className="text-3xl font-black">{nome}</h1>
          <p className="text-white/80">@{login}</p>
        </div>
        {ano && (
          <p className="text-7xl font-black tracking-tight">
            {ano}
            <span className="block text-base font-semibold tracking-widest text-white/80">GITHUB WRAPPED</span>
          </p>
        )}
        {children}
        <Link href="/" className="text-sm text-white/70 hover:text-white">
          ← Início
        </Link>
      </section>
    </main>
  );
}
