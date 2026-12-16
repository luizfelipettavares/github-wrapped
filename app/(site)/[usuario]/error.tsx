'use client';

// Error boundary (o Next.js exige Client Component). Pega falhas da API do GitHub,
// inclusive limite de requisições (403/429), e do banco.
// Em produção a mensagem original do servidor não chega ao navegador (só o digest),
// por isso o texto explica as causas possíveis.
export default function ErroUsuario({ error, retry }: { error: unknown; retry: () => void }) {
  const digest = error instanceof Error && 'digest' in error ? String(error.digest) : null;

  return (
    <main className="mx-auto flex max-w-md flex-1 flex-col items-center justify-center gap-4 px-6 py-10 text-center">
      <p className="text-6xl">⚠️</p>
      <h1 className="text-2xl font-black">Não foi possível carregar este Wrapped</h1>
      <p className="text-zinc-400">
        A API do GitHub falhou ou o limite de requisições foi atingido (60 por hora sem token). Espere um pouco e
        tente de novo.
      </p>
      <button
        type="button"
        onClick={() => retry()}
        className="rounded-full bg-fuchsia-500 px-6 py-2.5 font-semibold text-white hover:bg-fuchsia-400"
      >
        Tentar de novo
      </button>
      {digest && <p className="font-mono text-xs text-zinc-600">código: {digest}</p>}
    </main>
  );
}
