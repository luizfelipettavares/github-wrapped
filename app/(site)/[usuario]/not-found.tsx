import Link from 'next/link';

// Usuário inexistente no GitHub (404 da API) ou sem Wrapped salvo.
export default function UsuarioNaoEncontrado() {
  return (
    <main className="mx-auto flex max-w-md flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
      <p className="text-6xl">🔍</p>
      <h1 className="text-3xl font-black">Usuário não encontrado</h1>
      <p className="text-zinc-400">
        Este usuário não existe no GitHub ou ainda não tem um Wrapped gerado.
      </p>
      <Link href="/" className="rounded-full bg-fuchsia-500 px-6 py-2.5 font-semibold text-white hover:bg-fuchsia-400">
        Gerar um Wrapped
      </Link>
    </main>
  );
}
