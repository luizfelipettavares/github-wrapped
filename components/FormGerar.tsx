'use client';

import { useActionState } from 'react';
import { gerarWrapped, type EstadoForm } from '@/lib/actions';

const inicial: EstadoForm = {};

export function FormGerar() {
  const [estado, acao, pendente] = useActionState(gerarWrapped, inicial);

  return (
    <form action={acao} className="flex w-full max-w-md flex-col gap-3">
      <label htmlFor="usuario" className="text-sm text-zinc-400">
        Usuário do GitHub
      </label>
      <div className="flex gap-2">
        <input
          id="usuario"
          name="usuario"
          required
          maxLength={39}
          autoComplete="off"
          placeholder="ex.: torvalds"
          className="min-w-0 flex-1 rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-3 outline-none focus:border-fuchsia-400"
        />
        <button
          type="submit"
          disabled={pendente}
          className="rounded-xl bg-fuchsia-500 px-5 py-3 font-semibold text-white transition hover:bg-fuchsia-400 disabled:opacity-60"
        >
          {pendente ? 'Gerando…' : 'Gerar Wrapped'}
        </button>
      </div>
      {estado.erro && (
        <p role="alert" className="text-sm text-red-400">
          {estado.erro}
        </p>
      )}
    </form>
  );
}
