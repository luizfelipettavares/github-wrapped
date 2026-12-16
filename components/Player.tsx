'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, type CSSProperties, type MouseEvent, type ReactNode } from 'react';
import { SEGUNDOS_POR_TELA, TELAS } from '@/lib/telas';

// Visualizações já registradas nesta aba (evita contar duas vezes a mesma abertura).
const registrados = new Set<string>();

export function Player({ children }: { children: ReactNode }) {
  const { usuario, tela } = useParams<{ usuario: string; tela: string }>();
  const router = useRouter();

  const indice = TELAS.findIndex((t) => t.slug === tela);
  const anterior = indice > 0 ? `/${usuario}/${TELAS[indice - 1].slug}` : `/${usuario}`;
  const proxima = indice >= 0 && indice < TELAS.length - 1 ? `/${usuario}/${TELAS[indice + 1].slug}` : null;

  // Registra uma visualização quando o Wrapped é aberto (API Route POST .../view).
  useEffect(() => {
    if (registrados.has(usuario)) return;
    registrados.add(usuario);
    fetch(`/api/wrapped/${usuario}/view`, { method: 'POST' }).catch(() => {});
  }, [usuario]);

  // Setas do teclado: ← volta, → avança.
  useEffect(() => {
    function aoTeclar(evento: KeyboardEvent) {
      if (evento.key === 'ArrowRight' && proxima) router.push(proxima);
      if (evento.key === 'ArrowLeft') router.push(anterior);
    }
    window.addEventListener('keydown', aoTeclar);
    return () => window.removeEventListener('keydown', aoTeclar);
  }, [router, anterior, proxima]);

  // Clique na área do story: terço esquerdo volta, o resto avança.
  // Cliques em links, botões e formulários dentro da tela não navegam.
  function aoClicar(evento: MouseEvent<HTMLDivElement>) {
    if ((evento.target as HTMLElement).closest('a, button, input, form')) return;
    const area = evento.currentTarget.getBoundingClientRect();
    const voltar = evento.clientX - area.left < area.width / 3;
    if (voltar) router.push(anterior);
    else if (proxima) router.push(proxima);
  }

  // Avanço automático: quando a animação da barra atual termina, vai para a próxima tela.
  function aoTerminarBarra() {
    if (proxima) router.push(proxima);
  }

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
                  onAnimationEnd={aoTerminarBarra}
                />
              )}
            </div>
          ))}
        </div>

        <div className="flex flex-1 cursor-pointer flex-col" onClick={aoClicar}>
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
