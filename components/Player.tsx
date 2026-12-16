'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import type { CSSProperties, ReactNode } from 'react';
import { SEGUNDOS_POR_TELA, TELAS } from '@/lib/telas';

export function Player({ children }: { children: ReactNode }) {
  const { usuario, tela } = useParams<{ usuario: string; tela: string }>();

  const indice = TELAS.findIndex((t) => t.slug === tela);
  const anterior = indice > 0 ? `/${usuario}/${TELAS[indice - 1].slug}` : `/${usuario}`;
  const proxima = indice >= 0 && indice < TELAS.length - 1 ? `/${usuario}/${TELAS[indice + 1].slug}` : null;

  return (
    <main className="flex flex-1 items-center justify-center p-4">
      <div className="relative flex h-[min(88vh,780px)] w-full max-w-[440px] flex-col overflow-hidden rounded-3xl bg-zinc-900 shadow-2xl ring-1 ring-white/10">
        <div className="absolute inset-x-0 top-0 z-10 flex gap-1.5 p-3" aria-label="Progresso">
          {TELAS.map((t, i) => (
            <div key={t.slug} className="h-1 flex-1 overflow-hidden rounded-full bg-white/25">
              {i < indice && <div className="h-full w-full bg-white" />}
              {i === indice && (
                <div
                  key={tela}
                  className="barra-ativa h-full w-full bg-white"
                  style={{ '--duracao': `${SEGUNDOS_POR_TELA}s` } as CSSProperties}
                />
              )}
            </div>
          ))}
        </div>

        <div className="flex flex-1 flex-col">
          {children}
        </div>

        <nav className="flex items-center justify-between border-t border-white/10 px-4 py-3 text-sm">
          <Link href={anterior} className="rounded-lg px-3 py-1.5 hover:bg-white/10">
            ← Anterior
          </Link>
          <span className="text-white/50">
            {indice + 1} / {TELAS.length}
          </span>
          {proxima ? (
            <Link href={proxima} className="rounded-lg px-3 py-1.5 hover:bg-white/10">
              Próxima →
            </Link>
          ) : (
            <Link href="/" className="rounded-lg px-3 py-1.5 hover:bg-white/10">
              Início
            </Link>
          )}
        </nav>
      </div>
    </main>
  );
}
