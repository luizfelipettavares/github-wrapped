import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { ListaRanking, ListaRankingCarregando } from '@/components/ListaRanking';
import { rankingMaisReagidos, rankingMaisVistos } from '@/lib/wrapped';

export const metadata: Metadata = {
  title: 'Ranking',
};

export default function RankingPage() {
  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-10 px-6 py-16">
      <div className="flex flex-col gap-2">
        <Link href="/" className="text-sm text-fuchsia-300 hover:underline">
          ← Início
        </Link>
        <h1 className="text-4xl font-black">Ranking</h1>
      </div>

      <div className="grid gap-10 md:grid-cols-2">
        {/* Dois <Suspense> independentes: cada lista aparece quando fica pronta. */}
        <section className="flex flex-col gap-4">
          <h2 className="text-xl font-bold">Mais vistos</h2>
          <Suspense fallback={<ListaRankingCarregando />}>
            <ListaRanking itens={rankingMaisVistos()} unidade={['visualização', 'visualizações']} />
          </Suspense>
        </section>

        <section className="flex flex-col gap-4">
          <h2 className="text-xl font-bold">Mais reagidos</h2>
          <Suspense fallback={<ListaRankingCarregando />}>
            <ListaRanking itens={rankingMaisReagidos()} unidade={['reação', 'reações']} />
          </Suspense>
        </section>
      </div>
    </main>
  );
}
