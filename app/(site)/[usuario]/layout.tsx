// Layout do usuário: recebe o slot {modal} (rota paralela @modal), onde a intercepting route
// (.)compartilhar abre "Compartilhar" por cima da tela atual.

export default function UsuarioLayout({ children, modal }: LayoutProps<'/[usuario]'>) {
  return (
    <>
      {children}
      {modal}
    </>
  );
}
