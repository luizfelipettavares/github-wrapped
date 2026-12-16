'use client';

import { useActionState } from 'react';
import { reagir, type EstadoForm } from '@/lib/actions';
import { REACOES } from '@/lib/telas';
import type { ContagemReacoes } from '@/lib/tipos';

const inicial: EstadoForm = {};

export function Reacoes({ usuario, contagem }: { usuario: string; contagem: ContagemReacoes }) {
  const [estado, acao, pendente] = useActionState(reagir, inicial);

  return (
    <form action={acao} className="flex flex-col items-center gap-2">
      <input type="hidden" name="usuario" value={usuario} />
      <div className="flex gap-3">
        {REACOES.map((r) => (
          <button
            key={r.tipo}
            type="submit"
            name="tipo"
            value={r.tipo}
            disabled={pendente}
            aria-label={`Reagir com ${r.rotulo}`}
            className="flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-lg transition hover:bg-white/20 disabled:opacity-60"
          >
            <span>{r.emoji}</span>
            <span className="text-sm font-semibold tabular-nums">{contagem[r.tipo]}</span>
          </button>
        ))}
      </div>
      <p className="h-5 text-sm text-white/70" aria-live="polite">
        {pendente ? 'Enviando…' : (estado.erro ?? estado.mensagem ?? '')}
      </p>
    </form>
  );
}
