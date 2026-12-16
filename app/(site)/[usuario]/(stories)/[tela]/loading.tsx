// Esqueleto exibido dentro do player enquanto a tela carrega.
export default function CarregandoTela() {
  return (
    <div className="flex flex-1 flex-col justify-center gap-4 bg-zinc-800 px-7 pt-12">
      <div className="h-4 w-32 animate-pulse rounded bg-white/20" />
      <div className="h-14 w-3/4 animate-pulse rounded bg-white/20" />
      <div className="h-14 w-2/3 animate-pulse rounded bg-white/20" />
      <div className="h-14 w-1/2 animate-pulse rounded bg-white/20" />
    </div>
  );
}
