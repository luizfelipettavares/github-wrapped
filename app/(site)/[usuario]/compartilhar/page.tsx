import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { CompartilharCarregando, CompartilharConteudo } from '@/components/Compartilhar';

export const metadata: Metadata = {
  title: 'Compartilhar',
};

// Página completa de "Compartilhar": abre ao acessar a URL direto ou ao recarregar.
export default function CompartilharPage({ params }: PageProps<'/[usuario]/compartilhar'>) {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-6 px-6 py-16">
      <Suspense fallback={<CompartilharCarregando />}>
        <CompartilharConteudo params={params} />
      </Suspense>
      <Link href="/" className="text-sm text-zinc-400 hover:text-white">
        ← Início
      </Link>
    </main>
  );
}
