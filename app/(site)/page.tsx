import Link from 'next/link';
import { Suspense } from 'react';
import { FormGerar } from '@/components/FormGerar';
import { ListaRanking, ListaRankingCarregando } from '@/components/ListaRanking';
import { rankingMaisVistos } from '@/lib/wrapped';

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-12 px-6 py-16">
      <section className="flex flex-col gap-6">
        <p className="text-sm font-semibold uppercase tracking-widest text-fuchsia-400">GitHub Wrapped</p>
        <h1 className="text-4xl font-black leading-tight sm:text-5xl">
          Sua retrospectiva do GitHub, em stories.
        </h1>
        <p className="text-lg text-zinc-400">
          Digite um usuário do GitHub para ver os números, as linguagens, o repositório destaque e o ritmo dele, e
          compartilhar o resultado com um link.
        </p>
        <FormGerar />
      </section>

      <section className="flex flex-col gap-4">
        <div className="flex items-baseline justify-between">
          <h2 className="text-xl font-bold">Mais vistos</h2>
          <Link href="/ranking" className="text-sm text-fuchsia-300 hover:underline">
            Ver ranking completo →
          </Link>
        </div>
        <Suspense fallback={<ListaRankingCarregando />}>
          <ListaRanking itens={rankingMaisVistos()} unidade={['visualização', 'visualizações']} />
        </Suspense>
      </section>
    </main>
  );
}
