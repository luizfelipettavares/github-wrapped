import type { NextRequest } from 'next/server';
import { buscarWrapped } from '@/lib/wrapped';

// GET /api/wrapped/[usuario]: devolve o Wrapped salvo em JSON (404 se não existir).
export async function GET(_req: NextRequest, ctx: RouteContext<'/api/wrapped/[usuario]'>) {
  const { usuario } = await ctx.params;
  const resultado = await buscarWrapped(usuario.toLowerCase());

  if (!resultado) {
    return Response.json({ erro: 'Wrapped não encontrado.' }, { status: 404 });
  }

  const { wrapped, reacoes } = resultado;
  return Response.json({ ...wrapped, reacoes });
}
