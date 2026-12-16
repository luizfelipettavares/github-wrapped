import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { TelaConteudo } from '@/components/Telas';
import { TELAS, telaValida } from '@/lib/telas';
import { buscarWrapped } from '@/lib/wrapped';

export async function generateMetadata({ params }: PageProps<'/[usuario]/[tela]'>): Promise<Metadata> {
  const { usuario, tela } = await params;
  const titulo = TELAS.find((t) => t.slug === tela)?.titulo ?? 'Wrapped';
  return { title: `${titulo} · @${usuario.toLowerCase()}` };
}

// Uma tela da retrospectiva. Lê as métricas já salvas no banco (não chama o GitHub).
export default async function TelaPage({ params }: PageProps<'/[usuario]/[tela]'>) {
  const { usuario, tela } = await params;
  if (!telaValida(tela)) notFound();

  const resultado = await buscarWrapped(usuario.toLowerCase());
  if (!resultado) notFound();

  return <TelaConteudo tela={tela} wrapped={resultado.wrapped} reacoes={resultado.reacoes} />;
}
