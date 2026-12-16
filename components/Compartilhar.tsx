import Link from 'next/link';
import { notFound } from 'next/navigation';
import { headers } from 'next/headers';
import type { ReactNode } from 'react';
import { buscarWrapped } from '@/lib/wrapped';

// Conteúdo de "Compartilhar", usado na página completa e no modal (intercepting route).

export async function CompartilharConteudo({
  params,
  modal = false,
}: {
  params: Promise<{ usuario: string }>;
  modal?: boolean;
}) {
  const usuario = (await params).usuario.toLowerCase();
  const resultado = await buscarWrapped(usuario);
  if (!resultado) notFound();

  const { wrapped } = resultado;
  const cabecalhos = await headers();
  const host = cabecalhos.get('x-forwarded-host') ?? cabecalhos.get('host');
  const protocolo = cabecalhos.get('x-forwarded-proto') ?? 'https';
  const link = `${protocolo}://${host}/${wrapped.username}`;

  return (
    <div className="flex flex-col gap-4">
      {modal && (
        <Link
          href={`/${wrapped.username}/resumo`}
          aria-label="Fechar"
          className="absolute right-3 top-3 rounded-lg px-2 py-1 text-zinc-400 hover:bg-white/10"
        >
          ✕
        </Link>
      )}
      <h2 className="text-2xl font-black">Compartilhar</h2>
      <p className="text-zinc-300">
        Envie o link do Wrapped {wrapped.year} de <strong>{wrapped.data.perfil.nome}</strong>:
      </p>
      <input
        readOnly
        value={link}
        aria-label="Link do Wrapped"
        className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 font-mono text-sm"
      />
      <p className="text-xs text-zinc-500">Selecione o link e copie (Ctrl+C).</p>
      <Link href={`/${wrapped.username}/resumo`} className="text-sm text-fuchsia-300 underline">
        Ver o resumo
      </Link>
    </div>
  );
}

export function CompartilharCarregando() {
  return <div className="h-48 animate-pulse rounded-xl bg-zinc-800" />;
}

// Moldura do modal (o botão de fechar é um <Link> dentro do conteúdo, sem JavaScript no cliente).
export function Modal({ children }: { children: ReactNode }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" role="dialog" aria-modal="true">
      <div className="relative w-full max-w-md rounded-2xl bg-zinc-900 p-6 ring-1 ring-white/10">{children}</div>
    </div>
  );
}
