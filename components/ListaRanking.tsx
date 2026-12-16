import Link from 'next/link';
import { plural } from '@/lib/telas';
import type { ItemRanking } from '@/lib/tipos';

// Lista de Wrappeds (Server Component). Recebe uma promessa e espera dentro do <Suspense> da página.

export async function ListaRanking({
  itens,
  unidade,
}: {
  itens: Promise<ItemRanking[]>;
  unidade: [singular: string, pluralForma: string];
}) {
  const lista = await itens;

  if (lista.length === 0) {
    return <p className="text-sm text-zinc-400">Nenhum Wrapped gerado ainda.</p>;
  }

  return (
    <ol className="flex flex-col gap-2">
      {lista.map((item, i) => (
        <li key={`${item.username}-${item.year}`}>
          <Link
            href={`/${item.username}`}
            className="flex items-center gap-3 rounded-xl bg-zinc-900 px-4 py-3 ring-1 ring-white/5 transition hover:ring-fuchsia-400/60"
          >
            <span className="w-6 text-right font-mono text-sm text-zinc-500">{i + 1}</span>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={item.avatar} alt="" width={36} height={36} className="h-9 w-9 rounded-full" />
            <span className="min-w-0 flex-1">
              <span className="block truncate font-semibold">{item.nome}</span>
              <span className="block text-xs text-zinc-400">
                @{item.username} · {item.year}
              </span>
            </span>
            <span className="text-sm tabular-nums text-zinc-300">
              {plural(item.valor, ...unidade)}
            </span>
          </Link>
        </li>
      ))}
    </ol>
  );
}

export function ListaRankingCarregando() {
  return (
    <ol className="flex flex-col gap-2" aria-label="Carregando">
      {[0, 1, 2].map((i) => (
        <li key={i} className="h-[60px] animate-pulse rounded-xl bg-zinc-900" />
      ))}
    </ol>
  );
}
