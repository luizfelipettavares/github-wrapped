import { revalidateTag } from 'next/cache';
import type { NextRequest } from 'next/server';
import { lerWrapped, registrarVisualizacao } from '@/lib/wrapped';

// POST /api/wrapped/[usuario]/view: registra uma visualização (função increment_views no banco).
export async function POST(_req: NextRequest, ctx: RouteContext<'/api/wrapped/[usuario]/view'>) {
  const { usuario } = await ctx.params;
  const wrapped = await lerWrapped(usuario.toLowerCase());

  if (!wrapped) {
    return Response.json({ erro: 'Wrapped não encontrado.' }, { status: 404 });
  }

  await registrarVisualizacao(wrapped.id);

  // updateTag só existe em Server Actions; aqui o contador é atualizado em segundo plano.
  revalidateTag(`wrapped-${wrapped.username}`, 'max');
  revalidateTag('ranking', 'max');

  return Response.json({ ok: true });
}
